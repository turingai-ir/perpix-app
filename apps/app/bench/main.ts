import { ALL_FORMATS, BlobSource, Input, VideoSampleSink } from "mediabunny";
import { decodeAll } from "./decode-worker";

const out = document.getElementById("out") as HTMLPreElement;
const fileInput = document.getElementById("file") as HTMLInputElement;
const results: Record<string, unknown> = {};
const show = () => (out.textContent = JSON.stringify(results, null, 2));
const file = () => {
  const f = fileInput.files?.[0];
  if (!f) throw new Error("pick a video first");
  return f;
};
const pct = (a: number[], p: number) => {
  const s = [...a].sort((x, y) => x - y);
  return s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? 0;
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const callWorker = <T>(msg: unknown): Promise<T> =>
  new Promise((resolve, reject) => {
    const w = new Worker(new URL("./decode-worker.ts", import.meta.url), {
      type: "module",
    });
    w.onmessage = (e) => {
      w.terminate();
      e.data.ok ? resolve(e.data.result) : reject(new Error(e.data.error));
    };
    w.onerror = (e) => {
      w.terminate();
      reject(new Error(e.message));
    };
    w.postMessage(msg);
  });
const openSink = async (f: Blob) => {
  const input = new Input({ source: new BlobSource(f), formats: ALL_FORMATS });
  const track = await input.getPrimaryVideoTrack();
  if (!track) throw new Error("no video track");
  return { input, track, sink: new VideoSampleSink(track) };
};

const tests: Record<string, () => Promise<unknown>> = {
  async caps() {
    const cfgs = [
      ["h264", "avc1.640028"],
      ["hevc", "hvc1.1.6.L93.B0"],
      ["vp9", "vp09.00.10.08"],
      ["av1", "av01.0.05M.08"],
    ];
    const codecs: Record<string, unknown> = {};
    for (const [name, codec] of cfgs) {
      for (const hw of ["prefer-hardware", "prefer-software"] as const) {
        try {
          const r = await VideoDecoder.isConfigSupported({
            codec: codec!,
            hardwareAcceleration: hw,
            codedWidth: 1920,
            codedHeight: 1080,
          });
          codecs[`${name}/${hw}`] = r.supported;
        } catch (e) {
          codecs[`${name}/${hw}`] = String(e);
        }
      }
    }
    const c = document.createElement("canvas");
    const nav = navigator as Navigator & {
      deviceMemory?: number;
      gpu?: unknown;
    };
    return {
      ua: navigator.userAgent,
      cores: navigator.hardwareConcurrency,
      deviceMemory: nav.deviceMemory ?? null,
      dpr: devicePixelRatio,
      webgl2Main: !!c.getContext("webgl2"),
      webgpu: !!nav.gpu,
      rVFC: "requestVideoFrameCallback" in HTMLVideoElement.prototype,
      opfs: !!navigator.storage?.getDirectory,
      audioWorklet: typeof AudioWorkletNode !== "undefined",
      crossOriginIsolated,
      ...(await callWorker<object>({ kind: "gl" })),
      codecs,
    };
  },

  async decode() {
    const f = file();
    const main = await decodeAll(f, 120);
    const worker = await callWorker<unknown>({
      kind: "decode",
      file: f,
      maxFrames: 120,
    });
    return { main, worker };
  },

  async concurrent() {
    const f = file();
    const rows: Record<string, unknown> = {};
    for (const n of [1, 2, 3, 4, 6, 8]) {
      const t0 = performance.now();
      const settled = await Promise.allSettled(
        Array.from({ length: n }, async () => {
          const { input, sink } = await openSink(f);
          let k = 0;
          for await (const s of sink.samples()) {
            s.close();
            if (++k >= 40) break;
          }
          input.dispose();
          return k;
        }),
      );
      const ok = settled.filter((s) => s.status === "fulfilled").length;
      rows[`n=${n}`] = {
        ok,
        failed: settled
          .filter((s) => s.status === "rejected")
          .map((s) => String((s as PromiseRejectedResult).reason))
          .slice(0, 2),
        totalMs: Math.round(performance.now() - t0),
      };
      if (ok < n) break;
    }
    return rows;
  },

  async upload() {
    const f = file();
    const { input, sink } = await openSink(f);
    const frames: VideoFrame[] = [];
    for await (const s of sink.samples()) {
      frames.push(s.toVideoFrame());
      s.close();
      if (frames.length >= 30) break;
    }
    input.dispose();
    const w = frames[0]!.displayWidth,
      h = frames[0]!.displayHeight;
    const c2 = new OffscreenCanvas(w, h).getContext("2d")!;
    const glc = new OffscreenCanvas(w, h);
    const gl = glc.getContext("webgl2")!;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const time = async (fn: (fr: VideoFrame) => void | Promise<void>) => {
      const ms: number[] = [];
      for (const fr of frames) {
        const t = performance.now();
        await fn(fr);
        gl.finish();
        ms.push(performance.now() - t);
      }
      return { p50: +pct(ms, 0.5).toFixed(2), p95: +pct(ms, 0.95).toFixed(2) };
    };
    const res = {
      size: `${w}x${h}`,
      drawImage2D: await time((fr) => c2.drawImage(fr, 0, 0)),
      texImage2D_VideoFrame: await time((fr) =>
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fr),
      ),
      createImageBitmap_then_tex: await time(async (fr) => {
        const b = await createImageBitmap(fr);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
        b.close();
      }),
      note: "texImage2D_VideoFrame p50 near drawImage2D means likely GPU path; several x larger means CPU copy",
    };
    frames.forEach((x) => x.close());
    return res;
  },

  /**
   * The R8 gate: what a whole preview frame costs on a visible canvas at rAF pace. WebGL2 = upload the video
   * frame as a texture, upload a caption canvas as a second texture, draw both as quads. 2D = drawImage of
   * both. Reports the time the main thread spends per frame and how many rAF frames were late.
   */
  async pipeline() {
    const f = file();
    const { input, sink } = await openSink(f);
    const frames: VideoFrame[] = [];
    for await (const s of sink.samples()) {
      frames.push(s.toVideoFrame());
      s.close();
      if (frames.length >= 30) break;
    }
    input.dispose();
    const w = frames[0]!.displayWidth,
      h = frames[0]!.displayHeight;
    const scale = Math.min(1, 1280 / Math.max(w, h));
    const cw = Math.round(w * scale),
      ch = Math.round(h * scale);

    const caption = document.createElement("canvas");
    caption.width = cw;
    caption.height = ch;
    const cctx = caption.getContext("2d")!;
    cctx.font = `${Math.round(ch / 14)}px sans-serif`;
    cctx.fillStyle = "#fff";
    cctx.fillText("سلام دنیا پرپیکس", cw / 10, ch * 0.8);

    const makeCanvas = () => {
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      c.style.maxWidth = "100%";
      document.body.appendChild(c);
      return c;
    };
    const run = async (draw: (frame: VideoFrame) => void) => {
      const cpu: number[] = [],
        gaps: number[] = [];
      let last = 0,
        i = 0;
      await new Promise<void>((resolve) => {
        const tick = (now: number) => {
          if (last) gaps.push(now - last);
          last = now;
          const t = performance.now();
          draw(frames[i++ % frames.length]!);
          cpu.push(performance.now() - t);
          if (i < 180) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
      const late = gaps.filter((g) => g > 20).length;
      return {
        cpuP50: +pct(cpu, 0.5).toFixed(2),
        cpuP95: +pct(cpu, 0.95).toFixed(2),
        gapP95: +pct(gaps, 0.95).toFixed(1),
        lateFrames: late,
        of: gaps.length,
      };
    };

    const c2 = makeCanvas();
    const ctx2 = c2.getContext("2d")!;
    const r2d = await run((fr) => {
      ctx2.drawImage(fr, 0, 0, cw, ch);
      ctx2.drawImage(caption, 0, 0);
    });

    const cg = makeCanvas();
    const gl = cg.getContext("webgl2", {
      premultipliedAlpha: true,
      alpha: false,
    })!;
    const prog = gl.createProgram()!;
    const shader = (type: number, src: string) => {
      const x = gl.createShader(type)!;
      gl.shaderSource(x, src);
      gl.compileShader(x);
      gl.attachShader(prog, x);
    };
    shader(
      gl.VERTEX_SHADER,
      "#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}",
    );
    shader(
      gl.FRAGMENT_SHADER,
      "#version 300 es\nprecision mediump float;uniform sampler2D t;in vec2 uv;out vec4 o;void main(){o=texture(t,uv);}",
    );
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = () => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const tVideo = tex(),
      tCaption = tex();
    gl.viewport(0, 0, cw, ch);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const rGl = await run((fr) => {
      gl.bindTexture(gl.TEXTURE_2D, tVideo);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindTexture(gl.TEXTURE_2D, tCaption);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        caption,
      );
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    });
    // Pixi: the same two textures, updated every frame, drawn by its renderer.
    const { Application, ImageSource, Sprite, Texture } =
      await import("pixi.js");
    const cp = makeCanvas();
    const app = new Application();
    await app.init({
      canvas: cp,
      width: cw,
      height: ch,
      preference: "webgl",
      autoStart: false,
      antialias: false,
      resolution: 1,
    });
    const videoSource = new ImageSource({ resource: frames[0]! });
    const captionSource = new ImageSource({ resource: caption });
    const videoSprite = new Sprite(new Texture({ source: videoSource }));
    const captionSprite = new Sprite(new Texture({ source: captionSource }));
    videoSprite.width = cw;
    videoSprite.height = ch;
    app.stage.addChild(videoSprite, captionSprite);
    const rPixi = await run((fr) => {
      videoSource.resource = fr;
      videoSource.update();
      captionSource.update();
      app.renderer.render(app.stage);
    });
    app.destroy(false, { children: true });
    cp.remove();
    c2.remove();
    cg.remove();
    frames.forEach((x) => x.close());
    return {
      canvas: `${cw}x${ch}`,
      canvas2d: r2d,
      webgl2: rGl,
      pixi: rPixi,
      note: "The caption texture is uploaded every frame (worst case: a caption that changes each frame). Compare cpuP95 and lateFrames; WebGL only wins if lateFrames is lower AND cpu is not several x higher.",
    };
  },

  async opfs() {
    const f = file();
    const v = document.getElementById("v") as HTMLVideoElement;
    const play = async (blob: Blob) => {
      const url = URL.createObjectURL(blob);
      v.src = url;
      v.hidden = false;
      let cb = 0;
      const loop = () => {
        cb++;
        v.requestVideoFrameCallback(loop);
      };
      v.requestVideoFrameCallback(loop);
      const t0 = performance.now();
      try {
        await v.play();
      } catch (e) {
        return { error: String(e) };
      }
      await sleep(5000);
      const q = v.getVideoPlaybackQuality();
      const r = {
        callbacksIn5s: cb,
        dropped: q.droppedVideoFrames,
        total: q.totalVideoFrames,
        readyState: v.readyState,
        startMs: Math.round(performance.now() - t0),
      };
      v.pause();
      v.removeAttribute("src");
      v.load();
      v.hidden = true;
      URL.revokeObjectURL(url);
      return r;
    };
    const direct = await play(f);
    let opfs: unknown;
    try {
      const root = await navigator.storage.getDirectory();
      const fh = await root.getFileHandle("bench.bin", { create: true });
      const wr = await (
        fh as unknown as {
          createWritable: () => Promise<
            WritableStream & {
              write: (b: Blob) => Promise<void>;
              close: () => Promise<void>;
            }
          >;
        }
      ).createWritable();
      await wr.write(f);
      await wr.close();
      opfs = await play(await fh.getFile());
      await root.removeEntry("bench.bin");
    } catch (e) {
      opfs = { error: String(e) };
    }
    return { directFile: direct, opfsFile: opfs };
  },

  async persian() {
    const text = "سلام دنیا؛ این یک متن آزمایشی فارسی است ۱۲۳";
    const font = "48px sans-serif";
    const bmp = await callWorker<ImageBitmap>({ kind: "persian", text, font });
    const mainC = new OffscreenCanvas(600, 120);
    const g = mainC.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, 600, 120);
    g.fillStyle = "#000";
    g.font = font;
    g.direction = "rtl";
    g.textAlign = "right";
    g.fillText(text, 580, 80);
    const wc = new OffscreenCanvas(600, 120);
    const wg = wc.getContext("2d")!;
    wg.drawImage(bmp, 0, 0);
    const a = g.getImageData(0, 0, 600, 120).data,
      b = wg.getImageData(0, 0, 600, 120).data;
    let diff = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
    const box = document.getElementById("persian")!;
    box.replaceChildren();
    for (const [label, src] of [
      ["main", mainC],
      ["worker", wc],
    ] as const) {
      const cv = document.createElement("canvas");
      cv.width = 600;
      cv.height = 120;
      cv.getContext("2d")!.drawImage(src, 0, 0);
      box.append(label + ":", cv);
    }
    return {
      differingBytes: diff,
      note: "0 = identical shaping. Also look at both canvases: letters must be joined, right-to-left.",
    };
  },

  async background() {
    const f = file();
    const { input, sink } = await openSink(f);
    const log: string[] = [];
    const t0 = performance.now();
    const stamp = (s: string) =>
      log.push(`${Math.round(performance.now() - t0)}ms ${s}`);
    const onVis = () => stamp(`visibility=${document.visibilityState}`);
    document.addEventListener("visibilitychange", onVis);
    alert(
      "Tap OK, then switch to another app for ~15 seconds and come back. The test keeps decoding slowly for 40s.",
    );
    let frames = 0,
      errors = 0;
    try {
      for await (const s of sink.samples()) {
        s.close();
        frames++;
        if (frames % 20 === 0) stamp(`frame ${frames}`);
        await sleep(100);
        if (performance.now() - t0 > 40000) break;
      }
      stamp("finished without error");
    } catch (e) {
      errors++;
      stamp(`ERROR ${String(e)}`);
    }
    document.removeEventListener("visibilitychange", onVis);
    input.dispose();
    return { frames, errors, log };
  },
};

document
  .querySelectorAll<HTMLButtonElement>("button[data-t]")
  .forEach((btn) => {
    btn.onclick = async () => {
      const name = btn.dataset.t!;
      btn.disabled = true;
      results[name] = "running...";
      show();
      try {
        results[name] = await tests[name]!();
      } catch (e) {
        results[name] = { error: String(e) };
      }
      btn.disabled = false;
      show();
    };
  });
(document.getElementById("copy") as HTMLButtonElement).onclick = () =>
  navigator.clipboard.writeText(out.textContent ?? "");
