/* global AudioWorkletProcessor, registerProcessor, currentTime, sampleRate */

/**
 * Real-time audio output processor running on the browser's audio thread.
 * Receives mixed stereo PCM Float32 chunks from `audio.worker.ts` via a transferred MessagePort
 * and reads them with zero allocations inside `process()`.
 */
class StudioAudioOutputProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    const capacity = Math.max(1, Math.floor(sampleRate * 6));
    this.capacity = capacity;
    this.left = new Float32Array(capacity);
    this.right = new Float32Array(capacity);
    this.readIndex = 0;
    this.writeIndex = 0;
    this.count = 0;
    this.generation = 0;
    this.started = false;
    this.fadeRemaining = 0;
    this.fadeTotal = Math.max(1, Math.round(sampleRate * 0.005));
    this.consumedSinceReport = 0;
    this.reportThreshold = Math.max(1024, Math.round(sampleRate * 0.12));
    this.workerPort = null;

    this.port.onmessage = (event) => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === "connect" && msg.port) {
        this.attachWorkerPort(msg.port);
      } else if (msg.type === "reset") {
        this.reset(msg.generation);
      } else if (msg.type === "chunk") {
        this.enqueue(msg);
      }
    };
  }

  attachWorkerPort(port) {
    if (this.workerPort) this.workerPort.onmessage = null;
    this.workerPort = port;
    port.onmessage = (event) => {
      const msg = event.data;
      if (!msg) return;
      if (msg.type === "chunk") this.enqueue(msg);
    };
  }

  reset(generation) {
    this.generation = generation;
    this.readIndex = 0;
    this.writeIndex = 0;
    this.count = 0;
    this.started = false;
    this.fadeRemaining = this.fadeTotal;
    this.consumedSinceReport = 0;
  }

  enqueue(msg) {
    if (msg.generation !== this.generation) return;
    const srcLeft = msg.left;
    const srcRight = msg.right;
    const frames = Math.min(
      srcLeft.length,
      srcRight.length,
      this.capacity - this.count,
    );
    if (frames <= 0) return;
    const first = Math.min(frames, this.capacity - this.writeIndex);
    this.left.set(srcLeft.subarray(0, first), this.writeIndex);
    this.right.set(srcRight.subarray(0, first), this.writeIndex);
    const rest = frames - first;
    if (rest > 0) {
      this.left.set(srcLeft.subarray(first, frames), 0);
      this.right.set(srcRight.subarray(first, frames), 0);
    }
    this.writeIndex = (this.writeIndex + frames) % this.capacity;
    this.count += frames;
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;
    const outLeft = output[0];
    const outRight = output[1] ?? output[0];
    const requested = outLeft.length;

    if (!this.started) {
      if (this.count >= requested) {
        this.started = true;
        this.port.postMessage({
          type: "started",
          generation: this.generation,
          at: currentTime,
        });
      } else {
        outLeft.fill(0);
        if (outRight !== outLeft) outRight.fill(0);
        return true;
      }
    }

    const taken = Math.min(requested, this.count);
    if (taken > 0) {
      const first = Math.min(taken, this.capacity - this.readIndex);
      outLeft.set(
        this.left.subarray(this.readIndex, this.readIndex + first),
        0,
      );
      if (outRight !== outLeft) {
        outRight.set(
          this.right.subarray(this.readIndex, this.readIndex + first),
          0,
        );
      }
      const rest = taken - first;
      if (rest > 0) {
        outLeft.set(this.left.subarray(0, rest), first);
        if (outRight !== outLeft) {
          outRight.set(this.right.subarray(0, rest), first);
        }
      }
      this.readIndex = (this.readIndex + taken) % this.capacity;
      this.count -= taken;
      this.consumedSinceReport += taken;

      if (this.fadeRemaining > 0) {
        for (let i = 0; i < taken && this.fadeRemaining > 0; i += 1) {
          const gain =
            (this.fadeTotal - this.fadeRemaining + 1) / this.fadeTotal;
          outLeft[i] *= gain;
          if (outRight !== outLeft) outRight[i] *= gain;
          this.fadeRemaining -= 1;
        }
      }
    }

    if (taken < requested) {
      outLeft.fill(0, taken, requested);
      if (outRight !== outLeft) outRight.fill(0, taken, requested);
    }

    if (this.consumedSinceReport >= this.reportThreshold && this.workerPort) {
      this.workerPort.postMessage({
        type: "consumed",
        generation: this.generation,
        frames: this.consumedSinceReport,
      });
      this.consumedSinceReport = 0;
    }
    return true;
  }
}

registerProcessor("studio-audio-output", StudioAudioOutputProcessor);
