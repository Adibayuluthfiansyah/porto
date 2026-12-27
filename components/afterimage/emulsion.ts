const vertex = `#version 300 es
out vec2 point;
void main(){
  vec2 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  point=vec2(uv.x,1.-uv.y)*vec2(1672.,941.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 point;
uniform sampler2D portrait;
uniform vec4 light;
uniform vec3 head;
uniform vec2 framing;
out vec4 color;

float hash(float n){return fract(sin(n*26.175)*43758.5453);}
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 project(vec2 p){
  return turn(framing.x)*(p-vec2(665.456,363.226))/vec2(framing.y*.747405,framing.y)+vec2(.5,.34);
}
float samplePrint(vec2 st){
  vec4 px=texture(portrait,clamp(st,0.,1.));
  float edge=smoothstep(0.,.14,min(st.x,1.-st.x))*(1.-smoothstep(.61,.96,st.y));
  return px.r*px.a*edge;
}
void main(){
  vec2 hub=vec2(104.,790.);
  vec2 q=point-hub;
  float r=length(q);
  if(r<293.||r>1260.){color=vec4(0.);return;}
  float a=atan(q.y,q.x);
  float track=floor(r/8.);
  float slit=fract(r/8.);
  float pitch=hash(track);
  float shutter=light.x;
  float flash=light.y;
  float focus=light.z;
  float position=light.w;
  float seek=head.x;
  float angle=head.y;
  float power=head.z;
  float diff=r-seek;
  float edge=smoothstep(293.,350.,r)*(1.-smoothstep(1130.,1255.,r));
  float cut=smoothstep(0.,.12,slit)*(1.-smoothstep(.78,1.,slit));
  float cell=fract(r*.5);
  float tooth=.52+.48*smoothstep(.12,.39,cell);
  float delay=clamp((r-370.)/660.,0.,1.);
  float lag=sin(3.14159265*clamp((shutter-.26*delay)*1.36,0.,1.));
  float torque=(.04+pitch*.23+delay*.28)*lag;
  float aperture=exp(-pow(abs(r-position)/68.,2.))*focus;
  vec2 uv=project(point);
  float still=1.-smoothstep(.12,.29,length((uv-vec2(.635,.39))*vec2(1.,1.26)));
  vec2 imprint=project(hub+turn(torque)*q);
  float image=samplePrint(imprint);
  float spread=1.-smoothstep(.035,.18,length(imprint-vec2(.602,.34)));
  image=mix(image,.32,spread*lag*.79);
  float fixedPrint=samplePrint(uv);
  float station=exp(-abs(diff)*.017);
  float arc=fract((angle-a)/6.2831853);
  float hot=exp(-arc*17.)*exp(-abs(diff)*.093)*power;
  float radial=exp(-abs(r-position)*.007)*.76*focus;
  float energy=clamp(flash*.82+.58*aperture,0.,1.);
  float relief=mix(.25,1.,cut)*tooth*energy;
  float foil=pow(image,.79)*relief;
  vec3 silver=vec3(.87,.91,.91);
  vec3 ember=vec3(1.,.095,.032);
  vec3 ink=mix(silver,ember,smoothstep(.38,.86,lag)*.86+pitch*.11);
  vec3 etched=ink*foil*1.14+ember*foil*lag*.42;
  etched=mix(etched,silver*fixedPrint*relief,still);
  float glint=pow(max(0.,cos(3.*a+shutter*6.28)),10.);
  float groove=(.1+.9*pitch)*(.38+cut*.62)*tooth;
  etched+=silver*groove*(glint*flash*.32+radial*.42);
  etched+=ember*groove*(hot*.9+station*power*.11);
  etched+=ember*exp(-abs(diff)*.29)*power*.65;
  float density=clamp(energy*.84+hot+station*power*.32+radial*.54,0.,1.);
  density*=1.-still*.44;
  etched*=1.-still*.42*focus;
  color=vec4((etched+vec3(.014,.02,.024)*density)*edge,density*edge);
}`;

export function emulsion(canvas: HTMLCanvasElement, photo: HTMLImageElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, depth: false, antialias: false });
  if (!gl) return;
  const program = gl.createProgram()!;
  const texture = gl.createTexture();
  function close() {
    gl!.deleteProgram(program);
    gl!.deleteTexture(texture);
    gl!.getExtension("WEBGL_lose_context")?.loseContext();
  }
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { close(); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { close(); return; }
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  const light = gl.getUniformLocation(program, "light");
  const head = gl.getUniformLocation(program, "head");
  const framing = gl.getUniformLocation(program, "framing");
  function resize() {
    const width = Math.min(2048, Math.ceil(canvas.clientWidth * Math.min(devicePixelRatio, 1.6)));
    if (!width) return;
    const style = getComputedStyle(canvas);
    gl!.uniform2f(framing, parseFloat(style.getPropertyValue("--turn")) * Math.PI / 180,
      photo.getBoundingClientRect().height * 1672 / canvas.clientWidth);
    if (canvas.width === width) return;
    canvas.width = width;
    canvas.height = Math.round(width * 941 / 1672);
    gl!.viewport(0, 0, width, canvas.height);
  }
  resize();
  return {
    resize,
    close,
    draw(phase: number, intensity: number, amount: number, position: number, radius: number, angle: number, power: number) {
      gl.uniform4f(light, phase, intensity, amount, position);
      gl.uniform3f(head, radius, angle, power);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
