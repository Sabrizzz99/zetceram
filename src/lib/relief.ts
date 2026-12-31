/**
 * Relief of the textured tiles in the 3D view. A height map is read from the photo itself, then lit
 * by a small WebGL shader whose light follows the pointer. Smooth models are left untouched.
 */
export type ReliefMode = "white" | "color" | "gold" | "grey";

/** Which part of the glaze stands out, by photo file. Only models known to have relief are listed. */
export function reliefMode(url: string): ReliefMode | null {
  const file = url.split("/").pop() ?? "";
  if (/^casbah-(marron|cotto)-uni/.test(file)) return "white";
  if (/^casbah-gold/.test(file)) return "gold";
  if (/^casbah-vert/.test(file)) return "grey";
  if (/^(casbah|ankara|etoile)-/.test(file)) return "color";
  return null;
}

function raised(mode: ReliefMode, r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const v = max / 255;
  const s = max === 0 ? 0 : (max - min) / max;
  if (mode === "white") return v > 0.8 && s < 0.2;
  if (mode === "grey") return s < 0.22 && v > 0.45 && v < 0.79;
  if (mode === "gold") return s > 0.18 && s < 0.75 && v > 0.35 && r >= g && g > b * 1.12;
  return !(v > 0.82 && s < 0.16);
}

function blur(src: Float32Array, w: number, h: number, radius: number): Float32Array {
  const pass = (from: Float32Array, length: number, lines: number, step: number, stride: number) => {
    const to = new Float32Array(from.length);
    for (let line = 0; line < lines; line++) {
      const start = line * stride;
      const at = (i: number) => from[start + Math.max(0, Math.min(length - 1, i)) * step] ?? 0;
      let sum = 0;
      for (let i = -radius; i <= radius; i++) sum += at(i);
      for (let i = 0; i < length; i++) {
        to[start + i * step] = sum / (2 * radius + 1);
        sum += at(i + radius + 1) - at(i - radius);
      }
    }
    return to;
  };
  return pass(pass(src, w, h, 1, w), h, w, w, 1);
}

export function heightMap(rgba: Uint8ClampedArray, w: number, h: number, mode: ReliefMode): Uint8Array {
  let map: Float32Array = new Float32Array(w * h);
  for (let i = 0; i < map.length; i++) map[i] = raised(mode, rgba[i * 4] ?? 0, rgba[i * 4 + 1] ?? 0, rgba[i * 4 + 2] ?? 0) ? 1 : 0;
  const radius = Math.max(1, Math.round(w * 0.0045));
  for (let i = 0; i < 3; i++) map = blur(map, w, h, radius);
  return Uint8Array.from(map, (v) => Math.round(Math.max(0, Math.min(1, v)) * 255));
}

const VERTEX = "attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x + 1.0, 1.0 - p.y) * 0.5; gl_Position = vec4(p, 0.0, 1.0); }";
const FRAGMENT = `precision mediump float;
uniform sampler2D photo; uniform sampler2D height; uniform vec2 texel; uniform vec2 light; varying vec2 uv;
float h(vec2 p){ return texture2D(height, p).r; }
void main(){
  vec4 c = texture2D(photo, uv);
  float d = texel.x * 900.0 * 0.0030;
  vec2 e = vec2(d, texel.y / texel.x * d);
  vec2 g = vec2(h(uv + vec2(e.x, 0.0)) - h(uv - vec2(e.x, 0.0)), h(uv + vec2(0.0, e.y)) - h(uv - vec2(0.0, e.y)));
  vec3 n = normalize(vec3(-g * 2.6, 1.0));
  vec3 l = normalize(vec3(light, 0.7));
  float diffuse = max(dot(n, l), 0.0) / l.z;
  float shade = mix(1.0, diffuse, 0.62);
  float shadow = 0.0;
  vec2 dir = normalize(light + vec2(0.0001)) * vec2(texel.x, texel.y) * 900.0;
  for (int i = 1; i <= 6; i++) {
    float t = float(i) * 0.0022;
    shadow = max(shadow, h(uv + dir * t) - h(uv) - float(i) * 0.07);
  }
  vec3 half_ = normalize(l + vec3(0.0, 0.0, 1.0));
  float gloss = pow(max(dot(n, half_), 0.0), 36.0) * min(length(g) * 2.2, 1.0);
  vec3 color = c.rgb * shade * (1.0 - clamp(shadow, 0.0, 1.0) * 0.55) + gloss * 0.5;
  color *= 1.0 - (1.0 - h(uv)) * 0.05;
  gl_FragColor = vec4(color * c.a, c.a);
}`;

/** Prepares the canvas for one photo and returns the function that lights it, or null without WebGL. */
export function createRelief(canvas: HTMLCanvasElement, image: HTMLImageElement, mode: ReliefMode): ((x: number, y: number) => void) | null {
  const w = Math.min(900, image.naturalWidth);
  const h = Math.round((w * image.naturalHeight) / image.naturalWidth);
  if (!w || !h) return null;
  const source = document.createElement("canvas");
  source.width = w;
  source.height = h;
  const context = source.getContext("2d", { willReadFrequently: true });
  if (!context) return null;
  context.drawImage(image, 0, 0, w, h);
  const heights = heightMap(context.getImageData(0, 0, w, h).data, w, h, mode);

  canvas.width = w;
  canvas.height = h;
  const gl = canvas.getContext("webgl");
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit: number, upload: () => void) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    upload();
  };
  texture(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source));
  texture(1, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, w, h, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, heights));
  gl.uniform1i(gl.getUniformLocation(program, "photo"), 0);
  gl.uniform1i(gl.getUniformLocation(program, "height"), 1);
  gl.uniform2f(gl.getUniformLocation(program, "texel"), 1 / w, 1 / h);
  const light = gl.getUniformLocation(program, "light");
  gl.viewport(0, 0, w, h);
  return (x, y) => {
    gl.uniform2f(light, x, y);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
}
