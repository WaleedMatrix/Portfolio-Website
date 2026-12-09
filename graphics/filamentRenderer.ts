const vertexSource = `#version 300 es
in vec2 uv;
out vec2 texcoord;
uniform sampler2D relief;
uniform float time;
uniform vec2 pointer;
void main() {
  texcoord = uv;
  float z = texture(relief, uv).r;
  vec2 p = uv * vec2(2., -2.) + vec2(-1., 1.);
  float clock = time * .18;
  float phase = 3.6 * p.x - 2.3 * p.y + clock;
  float weight = smoothstep(.0, .16, z);
  vec2 displacement = vec2(sin(phase), cos(phase * .8)) * vec2(.012, .017);
  displacement += vec2(pointer.x, -pointer.y) * (z - .31) * .065;
  p += weight * displacement;
  gl_Position = vec4(p, 0., 1.);
}`;

const fragmentSource = `#version 300 es
precision highp float;
in vec2 texcoord;
out vec4 color;
uniform sampler2D radiance;
uniform float time;
void main() {
  vec4 sampleColor = texture(radiance, texcoord);
  float sweep = .5 + .5 * sin(texcoord.x * 6.0 - texcoord.y * 3.0 - time * .31);
  sampleColor.rgb *= .95 + .10 * sweep;
  color = sampleColor;
}`;

async function loadImage(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export async function createFilamentRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, premultipliedAlpha: false, powerPreference: "low-power" });
  if (!gl) return null;
  const images = await Promise.all([loadImage("/art/filament.webp"), loadImage("/art/filament-depth.png")]);
  const release: (() => void)[] = [];
  const dispose = () => { for (const cleanup of release.splice(0).reverse()) cleanup(); };
  try {
    const program = gl.createProgram();
    if (!program) throw new Error("Unable to create filament program");
    release.push(() => gl.deleteProgram(program));
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("Unable to create filament shader");
      release.push(() => gl.deleteShader(shader));
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Unable to link filament program");
    gl.useProgram(program);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    release.push(() => gl.deleteVertexArray(vao));
    const vertices: number[] = [], indices: number[] = [];
    const cols = 72, rows = 52;
    for (let y=0; y<=rows; y++) for(let x=0; x<=cols; x++) {
      vertices.push(x/cols, y/rows);
      if (x === cols || y === rows) continue;
      const a = y*(cols+1)+x, b = a+cols+1;
      indices.push(a,a+1,b,b,a+1,b+1);
    }
    const positions = gl.createBuffer();
    const triangles = gl.createBuffer();
    release.push(() => gl.deleteBuffer(positions), () => gl.deleteBuffer(triangles));
    gl.bindBuffer(gl.ARRAY_BUFFER, positions);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    const coordinate = gl.getAttribLocation(program, "uv");
    gl.enableVertexAttribArray(coordinate);
    gl.vertexAttribPointer(coordinate, 2, gl.FLOAT, false, 0, 0);
    const textures = images.map((image, unit) => {
      const texture = gl.createTexture();
      release.push(() => gl.deleteTexture(texture));
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.uniform1i(gl.getUniformLocation(program, unit ? "relief" : "radiance"), unit);
      return texture;
    });
    const timeLocation = gl.getUniformLocation(program, "time");
    const pointerLocation = gl.getUniformLocation(program, "pointer");
    const draw = (time: number, x: number, y: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const width = Math.max(1, Math.round(canvas.clientWidth*dpr));
      const height = Math.max(1, Math.round(canvas.clientHeight*dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0,0,width,height);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      textures.forEach((texture, index) => {
        gl.activeTexture(gl.TEXTURE0 + index);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
      gl.uniform1f(timeLocation,time);
      gl.uniform2f(pointerLocation,x,y);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
    return { draw, dispose };
  } catch (error) { dispose(); throw error; }
}
