/** GLSL for `FluidBackdrop`: a two-stage domain-warped pigment mesh with a cursor swirl. Colours live here
 * because a shader cannot read CSS tokens; `u_theme` blends the dark palette (0) into the light one (1). */
export const FLUID_VERTEX = `
attribute vec2 a_position;
void main() { gl_Position = vec4(a_position, 0.0, 1.0); }
`;

export const FLUID_FRAGMENT = `
precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_velocity;
uniform float u_theme;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

void main() {
  float minDim = min(u_resolution.x, u_resolution.y);
  vec2 uv = gl_FragCoord.xy / u_resolution.xy;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution.xy) / minDim;
  vec2 m = (u_mouse - 0.5) * (u_resolution.xy / minDim);
  float t = u_time * 0.42;

  vec2 diff = p - m;
  float dist = length(diff);
  float influence = exp(-dist * 2.2);
  float angle = influence * (0.72 + u_velocity * 0.55);
  float cs = cos(angle);
  float sn = sin(angle);
  vec2 swirled = mat2(cs, -sn, sn, cs) * diff;
  p = m + mix(diff, swirled * (1.0 - influence * 0.14), influence);

  vec2 q = vec2(
    sin(p.y * 1.85 + t * 0.90) + 0.55 * cos(p.x * 1.45 - t * 0.65),
    cos(p.x * 1.80 - t * 0.80) + 0.55 * sin(p.y * 1.50 + t * 0.60)
  );
  vec2 w = p * 1.12 + q * 0.54;
  vec2 r = vec2(
    sin(w.y * 2.35 - t * 1.10 + q.x * 1.65) + 0.45 * cos(w.x * 2.05 + t * 0.85),
    cos(w.x * 2.25 + t * 0.95 - q.y * 1.65) + 0.45 * sin(w.y * 2.15 - t * 0.75)
  );
  vec2 f = w + r * 0.52;

  float m1 = smoothstep(-0.85, 0.85, sin(f.x * 1.55 + f.y * 0.95 + t * 0.45));
  float m2 = smoothstep(-0.85, 0.85, cos(f.y * 1.65 - f.x * 1.15 - t * 0.50));
  float m3 = smoothstep(-0.65, 0.90, sin(length(r) * 2.05 - f.x * 1.25 + t * 0.60));
  float m4 = smoothstep(-0.55, 0.92, cos(length(q - r) * 1.55 + t * 0.40));
  float ridge = pow(clamp(0.5 + 0.5 * sin(f.x * 2.5 - f.y * 2.1 + length(r)), 0.0, 1.0), 2.8);

  vec3 dBase = vec3(0.018, 0.024, 0.052);
  vec3 dBlue = vec3(0.08, 0.40, 0.98);
  vec3 dViolet = vec3(0.48, 0.18, 0.94);
  vec3 dCyan = vec3(0.04, 0.80, 0.96);
  vec3 dMagenta = vec3(0.88, 0.24, 0.66);
  vec3 darkCol = mix(dBase, dBlue, m1 * 0.80);
  darkCol = mix(darkCol, dViolet, m2 * 0.74);
  darkCol += dCyan * m3 * (1.0 - m2 * 0.45) * 0.44;
  darkCol += dMagenta * m4 * (1.0 - m1 * 0.45) * 0.38;
  darkCol += vec3(0.58, 0.84, 1.0) * pow(ridge, 1.8) * 0.24;
  darkCol += mix(dCyan, dMagenta, m2) * exp(-dist * 2.8) * (0.34 + u_velocity * 0.22);
  float vigDark = 1.0 - smoothstep(0.42, 1.40, length(uv - 0.5) * 1.45);
  darkCol *= mix(0.44, 1.0, vigDark);
  darkCol = darkCol / (darkCol + vec3(0.66)) * 1.38;

  vec3 lBase = vec3(0.87, 0.90, 0.97);
  vec3 lCobalt = vec3(0.28, 0.54, 0.98);
  vec3 lViolet = vec3(0.58, 0.38, 0.96);
  vec3 lAqua = vec3(0.14, 0.78, 0.90);
  vec3 lCoral = vec3(0.95, 0.44, 0.68);
  vec3 lPeach = vec3(0.98, 0.70, 0.52);
  vec3 lightCol = mix(lBase, lCobalt, m1 * 0.76);
  lightCol = mix(lightCol, lViolet, m2 * 0.72);
  lightCol = mix(lightCol, lAqua, m3 * (1.0 - m2 * 0.65) * 0.68);
  lightCol = mix(lightCol, lCoral, m4 * (1.0 - m1 * 0.65) * 0.64);
  lightCol = mix(lightCol, lPeach, ridge * m2 * 0.46);
  lightCol = mix(lightCol, vec3(0.96, 0.98, 1.0), pow(ridge, 2.2) * 0.24);
  lightCol = mix(lightCol, mix(lAqua, lCoral, m2), exp(-dist * 2.6) * (0.48 + u_velocity * 0.20));
  float centerSoft = 1.0 - smoothstep(0.0, 0.85, length(uv - 0.5) * 1.45);
  lightCol = mix(lightCol, vec3(0.94, 0.96, 0.99), centerSoft * 0.20);

  // Calmer pigment: the page sits on top of this, so both themes keep only part of the colour.
  darkCol = mix(vec3(0.028, 0.034, 0.07), darkCol, 0.46);
  lightCol = mix(vec3(0.935, 0.95, 0.98), lightCol, 0.42);

  vec3 col = mix(darkCol, lightCol, u_theme);
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.014;
  gl_FragColor = vec4(col, 1.0);
}
`;
