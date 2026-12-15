// Each instance is a sheet with a narrow, lit cut edge.
const vertex = `#version 300 es
uniform float aspect,phase,tilt,bend,count;
out vec2 uv;
out float lightness;
mat2 spin(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
void main(){
  float u=float(gl_InstanceID)/(count-1.);
  uv=vec2(gl_VertexID%2,gl_VertexID/2);
  float a=u*6.8+phase+.32;
  float b=.76*sin(a*1.35+phase*.65)+tilt;
  float roll=.9*cos(a)+bend;
  vec3 p=vec3((uv.x-.5)*.75,(uv.y-.5)*1.08,0.);
  p.yz=spin(.48*sin(a)+bend)*p.yz;
  p.xz=spin(b)*p.xz;
  p.xy=spin(roll)*p.xy;
  float scale=min(1.,aspect*.7);
  p.xy*=scale;
  float margin=.68*scale;
  p.x+=mix(-aspect+margin,aspect-margin,u);
  p.y+=.34*sin(a);
  p.z+=.23*cos(a);
  lightness=.42+.32*cos(b*3.+roll)+.18*sin(a*2.)+.13*p.z;
  gl_Position=vec4(p.x/aspect,p.y*.92,-p.z*.6,1.-.055*p.z);
}`;
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
in float lightness;
out vec4 color;
void main(){
  vec2 d=min(uv,1.-uv)/fwidth(uv);
  float edge=1.-smoothstep(.0,1.25,min(d.x,d.y));
  float l=clamp(lightness+.22*(uv.y-.5)-.16*uv.x,0.,1.);
  vec3 ink=mix(vec3(.012,.024,.235),vec3(.105,.17,.97),smoothstep(.0,.73,l));
  ink=mix(ink,vec3(.42,.59,1.),smoothstep(.7,1.,l));
  color=vec4(mix(ink,vec3(.86,.91,1.),edge*.94),1.);
}`;

export function mountFold(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniforms = ["aspect", "phase", "tilt", "bend", "count"].map((key) =>
    gl.getUniformLocation(program, key),
  );
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let slowFrames = 0;
  let visible = false,
    frame = 0,
    last = 0;
  const current = [0, 0, 0],
    target = [0, 0, 0];
  function schedule() {
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(render);
  }
  function render(time: number) {
    frame = 0;
    if (!visible || document.hidden || !gl || gl.isContextLost()) return;
    const k = reduced.matches
      ? 1
      : 1 - Math.exp(-Math.min(time - last, 36) / 105);
    if (time - last > 35 && time - last < 180)
      slowFrames = Math.min(4, slowFrames + 1);
    last = time;
    let moving = false;
    for (let i = 0; i < 3; i++) {
      current[i] += (target[i] - current[i]) * k;
      if (Math.abs(target[i] - current[i]) > 0.001) moving = true;
      else current[i] = target[i];
    }
    fit(moving && slowFrames >= 4);
    const aspect = canvas.width / canvas.height;
    const count = aspect < 2 ? 78 : 158;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    [aspect, ...current, count].forEach((v, i) => gl.uniform1f(uniforms[i], v));
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);
    canvas.dataset.live = "";
    if (moving) schedule();
  }
  function fit(draft: boolean) {
    if (!gl) return;
    const ratio = draft ? 0.6 : Math.min(devicePixelRatio, 1.75);
    if (
      canvas.width === Math.floor(canvas.clientWidth * ratio) &&
      canvas.height === Math.floor(canvas.clientHeight * ratio)
    )
      return;
    canvas.width = Math.max(1, canvas.clientWidth * ratio);
    canvas.height = Math.max(1, canvas.clientHeight * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  const resize = new ResizeObserver(schedule);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  resize.observe(canvas);
  observer.observe(canvas);
  function move(e: PointerEvent) {
    if (reduced.matches) return;
    target[1] = (e.offsetX / canvas.clientWidth - 0.5) * 1.3;
    target[2] = (0.5 - e.offsetY / canvas.clientHeight) * 0.74;
    schedule();
  }
  function reset() {
    target[1] = target[2] = 0;
    schedule();
  }
  function lost() {
    delete canvas.dataset.live;
  }
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", reset);
  canvas.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", schedule);
  return {
    select(n: number) {
      target[0] = n * 1.256637;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", reset);
      canvas.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", schedule);
      gl.deleteProgram(program);
    },
  };
}
