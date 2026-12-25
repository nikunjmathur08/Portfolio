const VERT = `
attribute vec2 pos;
varying vec2 uv;
void main() {
  uv = vec2(pos.x + 1.0, 1.0 - pos.y) * 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}`;

// Averages the sharp frame along each pixel's path from the previous frame
const FRAG = `
precision mediump float;
varying vec2 uv;
uniform sampler2D tex;
uniform float k;
uniform vec2 d;
void main() {
  vec2 prev = uv * k + d;
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 16; i++) {
    sum += texture2D(tex, mix(uv, prev, float(i) / 15.0));
  }
  gl_FragColor = sum / 16.0;
}`;

const SHUTTER = 0.9;   // blur length: 0 = off, 1 = a full frame of movement
const MAX_LOG = 0.12;  // upper limit for very fast flicks

export function createZoomCanvas(canvas, section, headline) {
  const source = document.createElement("canvas"); // sharp text
  const ctx = source.getContext("2d");
  const gl = canvas.getContext("webgl", { antialias: false });
  const flat = gl ? null : canvas.getContext("2d"); // no WebGL: no blur
  let glyphs = [], font = "", color = "", w = 0, h = 0, dpr = 1;
  let uK, uD;

  function init() {
    const program = gl.createProgram();
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, code);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "pos");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
      gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    }
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) {
      gl.texParameteri(gl.TEXTURE_2D, p, gl.LINEAR);
    }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    uK = gl.getUniformLocation(program, "k");
    uD = gl.getUniformLocation(program, "d");
  }

  if (gl) {
    init();
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", init);
  }

  function capture() {
    const box = section.getBoundingClientRect();
    const cs = getComputedStyle(headline);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = box.width;
    h = box.height;
    source.width = canvas.width = Math.round(w * dpr);
    source.height = canvas.height = Math.round(h * dpr);
    font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    color = cs.color;
    ctx.font = font;

    glyphs = [];
    const walker = document.createTreeWalker(headline, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let node; (node = walker.nextNode()); ) {
      for (let i = 0; i < node.data.length; i++) {
        const ch = node.data[i];
        if (!ch.trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        glyphs.push({
          ch,
          x: r.left - box.left,
          y: r.top - box.top + ctx.measureText(ch).fontBoundingBoxAscent,
          w: r.width,
        });
      }
    }
  }

  // prev is the last drawn { s, tx, ty }; frames is how many 60fps frames ago
  function draw(s, tx, ty, metrics, prev = null, frames = 1) {
    const ox = w / 2 - metrics.tx;
    const oy = h / 2 - metrics.ty;
    const e = ox + tx - ox * s;
    const f = oy + ty - oy * s;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, source.width, source.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * e, dpr * f);
    ctx.font = font;
    ctx.fillStyle = color;
    for (const g of glyphs) {
      const left = g.x * s + e;
      const width = g.w * s;
      if (left - width > w || left + width * 2 < 0) continue;
      ctx.fillText(g.ch, g.x, g.y);
    }

    if (!gl) {
      flat.clearRect(0, 0, canvas.width, canvas.height);
      flat.drawImage(source, 0, 0);
      return;
    }

    let k = 1, dx = 0, dy = 0;
    if (prev) {
      const ratio = prev.s / s;
      const log = Math.abs(Math.log(ratio));
      let amount = SHUTTER / Math.max(frames, 1);
      if (log * amount > MAX_LOG) amount = MAX_LOG / log;
      const pe = ox + prev.tx - ox * prev.s;
      const pf = oy + prev.ty - oy * prev.s;
      k = 1 + (ratio - 1) * amount;
      dx = ((pe - ratio * e) * amount) / w;
      dy = ((pf - ratio * f) * amount) / h;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1f(uK, k);
    gl.uniform2f(uD, dx, dy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return { capture, draw };
}