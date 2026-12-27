import { keystroke } from "./blackout";
import { ease, type Framing, type SurfaceHit, workspace } from "./workspace";
import { surfaceFragment, surfaceVertex } from "./surfaces";

const vertex = `#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 key;
uniform mat4 projection;
uniform vec3 board, viewer;
uniform vec4 lamp;
uniform vec2 powerCut;
uniform vec3 typing;
out vec3 n, local, eye, worldPos;
out vec2 atlas;
flat out vec3 cap;

mat2 rot(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}

void main(){
  float col=mod(float(gl_InstanceID),15.);
  float row=floor(float(gl_InstanceID)/15.);
  float x=key.x, y=key.y;
  float d=1.-step(.1,abs(x)+abs(y));
  bool deck=key.z>15.;
  float enter=step(2.2,key.z)*step(key.z,2.3)*(1.-step(.1,abs(y)));
  float press=d*lamp.y+key.w*lamp.w+enter*powerCut.x;
  press+=typing.z*(1.-step(.1,distance(key.xy,typing.xy)));
  float pitch=deck?0.:y*.041-.026-.024*d*press;
  vec3 pos=p, norm=normal;
  pos.x+=sign(p.x)*(key.z-1.)*.5;
  if(deck){
    pos.y+=sign(p.y)*2.28;
    pos.z=pos.z*1.24-.46;
  } else {
    pos.yz=rot(pitch)*pos.yz;
    norm.yz=rot(pitch)*norm.yz;
    pos.z+=.016*y*y-.175*press;
  }
  pos+=vec3(x-3.25,y,0.);
  mat2 basis=mat2(board.y,board.z,-board.z,board.y);
  vec3 site=vec3(basis*pos.xy+vec2(board.x,0.),pos.z);
  gl_Position=projection*vec4(site,1.);
  worldPos=site;
  local=p;
  cap=vec3(x,y,deck?-1.:d);
  n=norm;
  eye=pos-vec3(transpose(basis)*(viewer.xy-vec2(board.x,0.)),viewer.z);
  vec2 uv=vec2(p.x,-p.y);
  atlas=(d>.5?vec2(13.5,4.)+uv*2.36:vec2(col,row)+.5+uv)/vec2(15,5);
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 n, local, eye, worldPos;
flat in vec3 cap;
in vec2 atlas;
uniform sampler2D legends;
uniform vec3 spot;
uniform float reveal;
uniform vec4 lamp;
uniform vec2 powerCut;
uniform vec4 live; // x: idleTime, y: sweepPos, z: sweepAmp, w: traceAmp
out vec4 outColor;

float hash(vec2 uv) {
  vec3 p=fract(uv.xyx*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}

void main() {
  float hero=max(0.,cap.z);
  float dist=length(cap.xy);
  vec2 uv=local.xy+cap.xy+local.z*.32;
  float noise=hash(floor(uv*345.))-.5;
  float tooth=hash(floor(uv*165.))-.5;
  vec3 N=normalize(n+vec3(noise,tooth,noise)*.045);
  vec3 V=-normalize(eye);
  vec3 R=reflect(-V,N);
  float fresnel=pow(1.-abs(dot(N,V)),3.);
  float ao=smoothstep(-.43,.008,local.z);
  float key=clamp(dot(N,normalize(vec3(.52,.70,.85))),0.,1.);
  float highlight=smoothstep(.74,.99,dot(R,normalize(vec3(.28,.62,.74))));
  float rim=smoothstep(.89,1.,dot(R,normalize(vec3(-.45,.62,.38))));
  float stripe=smoothstep(.92,.992,R.y);
  float beam=1.-smoothstep(.02,2.8+reveal*3.4,abs(uv.x+uv.y*.42+lamp.x));
  float ink=texture(legends,atlas).r*smoothstep(-.105,-.041,local.z);
  float lens=length(vec2(dot(cap.xy,vec2(-.36,.9)),cap.x*.49));
  float aperture=smoothstep(.14,1.72,lens);
  float edge=smoothstep(.03,.24,abs(local.z));
  float velvet=smoothstep(.04,.84,local.y+.46+local.x*.13);

  // Subtle passing exterior headlight sweep across keycap rims (synced with surfaces.ts!)
  float nx=(worldPos.x+32.)/56.;
  float sweep=exp(-pow(nx-live.y,2.)*5.8)*live.z;
  vec3 sweepCol=vec3(.86,.82,.72);

  // Richer matte dark obsidian PBT + disciplined crimson PBT for keycap D
  vec3 plastic=mix(vec3(.052,.063,.076),vec3(.74,.078,.034),hero);
  // Keep legends subtly sharper & readable at workspace distance too
  vec3 legendCol=mix(vec3(.84,.83,.76),vec3(.96,.94,.89),hero);
  vec3 color=mix(plastic,legendCol,ink*(.88+.22*reveal));
  color*=.18+.62*key+.20*beam;
  color+=vec3(.76,.88,.98)*(.15*highlight+.52*rim+.52*stripe+.18*fresnel+.058*beam*key)*(1.-hero*.56);
  // Physical warm-crimson PBT diffuse bounce from red keycap D onto facing walls of S, E, F, X!
  float dFacing=max(0.,dot(N.xy,normalize(-cap.xy+vec2(1e-4))));
  float dNear=(1.-hero)*exp(-dist*dist*0.92);
  color+=vec3(1.,.24,.065)*(.58+lamp.y*1.25)*(.56*fresnel+.28)*max(0.,-N.x*cap.x-N.y*cap.y)/(1.+dist*dist*0.80);
  color+=vec3(.96,.19,.05)*dNear*(.18+.42*dFacing)*(.65+lamp.y)*ao;
  color+=vec3(1.,.115,.025)*lamp.z*(.18+.5*(1.-ao));
  color+=(noise*.055+tooth*.032)*(.3+key)*(.52+highlight);
  color*=mix(.13,1.,ao)*(.46+.54*beam+.22*hero);
  color+=vec3(.87,.067,.015)*lamp.y*(1.-ao)/(1.+dist*dist);
  color*=mix(1.,.38,smoothstep(1.2,3.9,dist));
  color*=1.-.37*aperture-.19*edge;
  color+=vec3(.14,.162,.188)*(1.-velvet)*hero*.62*ao;
  color+=vec3(.9,.121,.05)*exp(-18.*abs(uv.y+.33))*lamp.z;
  color+=vec3(.56,.69,.80)*(.20+.32*ink)*key*ao*smoothstep(1.6,5.8,dist);

  // Anodized machined aluminum keyboard housing with clean beveled perimeter
  if(cap.z<0.) {
    float bevel=smoothstep(.30,.37,max(abs(local.x),abs(local.y)));
    float chamfer=smoothstep(.45,.49,max(abs(local.x),abs(local.y)));
    color=vec3(.032,.041,.051)*(.44+ao)+vec3(.68,.77,.86)*(.14*highlight+.34*rim+.20*fresnel)*ao;
    color*=.28+.72*bevel;
    color+=vec3(.14,.175,.21)*chamfer*ao*(.45+.55*key);
  }

  // Local physical specular & subtle key highlight strictly under cursor/tap
  float localLight=1.-smoothstep(.08,1.18,distance(vec2(cap.x-3.25,cap.y),spot.xy));
  color+=vec3(.13,.155,.18)*localLight*spot.z*ao;
  color+=sweepCol*sweep*(.048*fresnel+.055*rim+.022*key)*ao;

  // Cohesive low-key workspace exposure (consistent from opening through settled!)
  color*=mix(1.,.88+.36*smoothstep(.5,4.8,dist)+.48*hero,reveal);
  color+=vec3(.038,.052,.068)*key*ao*reveal*(1.-hero);
  color+=vec3(.26,.043,.009)*hero*live.w*ao;
  color*=1.-powerCut.y*(.66-.36*hero);
  color+=vec3(.95,.64,.43)*powerCut.x*step(9.,cap.x)*(1.-step(.1,abs(cap.y)))*(.12+.52*ink);
  outColor=vec4(color,1.);
}`;

function profile() {
  const data: number[] = [], triangles: number[] = [];
  const slices = 32;
  const layers = [
    [.477, -.58, .061, -.2],
    [.479, -.55, .06, .08],
    [.392, -.058, .07, .24],
    [.386, -.033, .073, .38],
    [.378, -.016, .07, .69],
    [.364, -.004, .065, 1.03],
    [.347, 0, .058, 1.45],
    [.33, 0, .05, Math.PI / 2],
    [.16, 0, .025, Math.PI / 2],
    [0, 0, 0, Math.PI / 2],
  ];
  layers.forEach(([size, z, corner, pitch], layer) => {
    for (let i = 0; i < slices; i++) {
      const q = Math.floor(i / 8), angle = (q + (i % 8) / 7) * Math.PI / 2;
      const c = Math.cos(angle), s = Math.sin(angle);
      const x = (q === 0 || q === 3 ? 1 : -1) * (size - corner) + corner * c;
      const y = (q < 2 ? 1 : -1) * (size - corner) + corner * s;
      const dish = layer >= 5 ? .21 : 0;
      data.push(
        x,
        y,
        z + dish * (x * x - size * size),
        c * Math.cos(pitch) - 2 * dish * x,
        s * Math.cos(pitch),
        Math.sin(pitch),
      );
      const a = layer * slices + i, b = layer * slices + (i + 1) % slices;
      if (layer) triangles.push(a - slices, b - slices, a, b - slices, b, a);
    }
  });
  return { data: new Float32Array(data), indices: new Uint16Array(triangles) };
}

const rows = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2],
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.75],
  [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25],
];

function positions() {
  const data = new Float32Array(75 * 4);
  rows.forEach((row, r) => {
    let left = -4.25;
    row.forEach((width, col) => {
      data.set([left + width / 2, 2 - r, width, Number(r === 3 && col === 11)], (r * 15 + col) * 4);
      left += width;
    });
    for (let i = row.length; i < 15; i++) data[(r * 15 + i) * 4] = 1000;
  });
  data.set([3.25, 0, 15.72, 0], 74 * 4);
  return data;
}

export type Textures = Record<"legends" | "studio" | "wood" | "editor" | "atlas", ImageBitmap>;
export type Contact = SurfaceHit | undefined;

export function keyboard(canvas: HTMLCanvasElement | OffscreenCanvas, images: Textures) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, depth: true });
  if (!context) throw Error("WebGL 2 unavailable");
  const gl = context;
  const program = (v: string, f: string) => {
    const p = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw Error(gl.getShaderInfoLog(shader) || "Shader compile error");
      }
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    return p;
  };
  const keys = program(vertex, fragment);
  const scene = program(surfaceVertex, surfaceFragment);
  const vao = gl.createVertexArray(), room = gl.createVertexArray();

  const { data, indices } = profile();
  gl.bindVertexArray(vao);
  const vertices = gl.createBuffer(),
    elements = gl.createBuffer(),
    locations = gl.createBuffer(),
    geometry = gl.createBuffer();

  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  gl.bindBuffer(gl.ARRAY_BUFFER, locations);
  gl.bufferData(gl.ARRAY_BUFFER, positions(), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(2, 1);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  // Room/surfaces VAO: 9 floats (36 bytes) per vertex -> pos3, normal3, face(u,v,mat)3
  gl.bindVertexArray(room);
  gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
  for (const i of [0, 1, 2]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
  }

  const maps = Object.entries(images).map(([name, image], i) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    if (name !== "wood") {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
    return texture;
  });

  for (const p of [keys, scene]) {
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "No program");
    gl.useProgram(p);
    Object.keys(images).forEach((name, i) => gl.uniform1i(gl.getUniformLocation(p, name), i));
  }
  const uniforms = (p: WebGLProgram, names: string[]) =>
    Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(p, n)]));
  const k = uniforms(keys, ["projection", "board", "viewer", "lamp", "spot", "reveal", "live", "powerCut", "typing"]);
  const s = uniforms(scene, [
    "projection", "board", "foot", "viewer", "monPos", "monNorm",
    "event", "live", "winCtrl", "reveal", "timing", "film", "terminal",
  ]);

  gl.enable(gl.DEPTH_TEST);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(.012, .014, .018, 1);

  let view: ReturnType<typeof workspace>;
  let lastEye: ReturnType<typeof view.camera>["eye"] | undefined;
  function resize(f: Framing) {
    canvas.width = f.width;
    canvas.height = f.height;
    gl.viewport(0, 0, f.width, f.height);
    view = workspace(f);
    lastEye = undefined;
    gl.bindBuffer(gl.ARRAY_BUFFER, geometry);
    gl.bufferData(gl.ARRAY_BUFFER, view.vertices, gl.STATIC_DRAW);
  }

  function draw(
    t: number,
    idleTime: number,
    restored: boolean,
    spot: Contact,
    power: number,
    sweepPos: number,
    sweepAmp: number,
    traceAmp: number,
    caretPulse: number,
    keyImpulse: number,
    progress: number,
    sceneTime: number,
    exit: number,
  ) {
    const approach = (.76 * ease(sceneTime, .1, 2.72) + .24 * ease(sceneTime, 2.1, 4.53) - ease(sceneTime, 4.81, 6.17)) *
      (1 - exit);
    const { m, eye, move, arc } = view.camera(t, approach);
    lastEye = eye;
    const shift = ease(t, 1.0, 1.19) - ease(t, 1.66, 1.88);
    const openingPress = ease(t, 1.31, 1.43) - ease(t, 1.57, 1.71) +
      .065 * (ease(t, 1.71, 1.77) - ease(t, 1.77, 1.86));
    const press = Math.max(openingPress, keyImpulse);
    const reveal = ease(t, 1.55, 2.86);

    const stroke = keystroke(sceneTime);
    const enter = ease(sceneTime, -.1, .04) - ease(sceneTime, .14, .34);
    const cut = (ease(sceneTime, 1.18, 2.84) - ease(sceneTime, 5.47, 7.08)) * (1 - exit);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(keys);
    gl.bindVertexArray(vao);
    gl.uniformMatrix4fv(k.projection, false, m);
    gl.uniform3fv(k.board, view.board);
    gl.uniform3fv(k.viewer, eye);
    gl.uniform1f(k.reveal, move);
    gl.uniform2f(k.powerCut, enter, cut);
    gl.uniform3f(k.typing, stroke.x, stroke.y, stroke.travel);
    gl.uniform4f(
      k.lamp,
      1.06 - 1.62 * arc + .56 * move,
      press,
      Math.max(
        .25 * (ease(t, 1.34, 1.63) - ease(t, 1.64, 2.11)),
        keyImpulse * .32,
      ),
      shift,
    );
    gl.uniform3f(k.spot, spot?.x ?? 0, spot?.y ?? 0, spot?.surface === "key" ? power : 0);
    gl.uniform4f(k.live, idleTime, sweepPos, sweepAmp, traceAmp);
    gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, 75);

    if (reveal > 0) {
      gl.useProgram(scene);
      gl.bindVertexArray(room);
      gl.uniformMatrix4fv(s.projection, false, m);
      gl.uniform3fv(s.board, view.board);
      gl.uniform3fv(s.foot, view.foot);
      gl.uniform3fv(s.viewer, eye);
      gl.uniform3fv(s.monPos, view.monitorCenter);
      gl.uniform3fv(s.monNorm, view.monitorNormal);
      gl.uniform1f(s.reveal, reveal);
      gl.uniform3f(s.terminal, view.panelAspect, Number(view.compactPanel), exit);
      gl.uniform4f(s.film, sceneTime, stroke.columns, cut, view.visibleU);
      gl.uniform3f(s.timing, canvas.width / canvas.height, progress, restored ? -1 : t-4.55);
      gl.uniform4f(
        s.event,
        restored ? 0 : ease(t, 4.58, 4.80),
        spot?.x ?? 0,
        spot?.y ?? 0,
        spot?.surface === "glass" ? power : 0,
      );
      gl.uniform4f(s.live, idleTime, sweepPos, sweepAmp, restored ? 0 : traceAmp);
      gl.uniform4f(
        s.winCtrl,
        spot?.x ?? 0.5,
        spot?.y ?? 0.5,
        spot?.surface === "window" ? power : 0,
        caretPulse,
      );
      gl.enable(gl.BLEND);
      gl.drawArrays(gl.TRIANGLES, 0, view.vertices.length / 9);
      gl.disable(gl.BLEND);
    }
    return approach > 0 ? view.cancelPose(m) : undefined;
  }

  function close() {
    maps.forEach((map) => gl.deleteTexture(map));
    for (const b of [vertices, elements, locations, geometry]) gl.deleteBuffer(b);
    for (const a of [vao, room]) gl.deleteVertexArray(a);
    for (const p of [scene, keys]) gl.deleteProgram(p);
    if (!gl.isContextLost()) gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return { draw, resize, close, hit: (x: number, y: number) => view.hit(x, y, lastEye) };
}

export type Playback = {
  framing?: Framing;
  touch?: Contact | null;
  paused?: boolean;
  restored?: boolean;
  skip?: boolean;
  still?: boolean;
  tap?: [number,number];
  blackout?: boolean;
  progress?: number;
};
export type Cue = "first" | "screen" | "landed" | "trace" | "typing" | "outage" | "online" | "lost" | { cancelPose: string };

const autoEnter = 8.46;
const keyLead = 2.91;
const returnDistance = .12;

function evaluateAtmosphere(clock: number, sceneTime: number, restored: boolean, still: boolean, keyEcho: number) {
  if (still) {
    return { idleTime: 4.2, sweepPos: -2.0, sweepAmp: 0, traceAmp: 0, caretPulse: 1.0, activeEvent: false };
  }

  const idleTime = 4.2 + clock;
  const caretPulse = clock < 4.95 ? 1.0 : 0.72 + 0.28 * (0.5 + 0.5 * Math.cos((clock - 4.95) * 2.65));

  let sweepPos = -2.0;
  let sweepAmp = 0;
  let traceAmp = 0;
  let activeEvent = false;

  if (sceneTime >= -3.35 && sceneTime < 10.6) {
    activeEvent = true;
    const u = ease(sceneTime, -.22, 2.7);
    sweepPos = -.35 + u * 1.95;
    sweepAmp = Math.sin(Math.PI * u) * .78;
    if (!restored) {
      traceAmp = ease(sceneTime, 6.8, 7.84) * (1 - ease(sceneTime, 8.8, 10.6));
    }
  } else if (clock > 13.5) {
    // Occurs around t = 23.5s, 44.5s, 68.0s (cycle = 78s)
    const phase = (clock - 13.5) % 78.0;
    const windows: [number, number, number][] = [
      [10.0, 14.0, 0.78], // ~23.5s..27.5s
      [31.0, 35.4, 0.62], // ~44.5s..48.9s
      [54.5, 58.6, 0.70], // ~68.0s..72.1s
    ];
    for (const [start, end, strength] of windows) {
      if (phase >= start && phase <= end) {
        activeEvent = true;
        const u = (phase - start) / (end - start);
        sweepPos = -0.30 + u * 1.85;
        sweepAmp = Math.sin(Math.PI * u) * strength;
        if (!restored) {
          traceAmp = Math.sin(Math.PI * u) * 0.22;
        }
        break;
      }
    }
  }

  // Tactile crimson keycap D click echo subtly wakes residual memory for ~1.4s
  if (keyEcho > 0.005 && !restored) {
    traceAmp = Math.max(traceAmp, keyEcho * 0.78);
    activeEvent = true;
  }

  return { idleTime, sweepPos, sweepAmp, traceAmp, caretPulse, activeEvent };
}

export function projector(
  canvas: OffscreenCanvas | HTMLCanvasElement,
  images: Textures,
  cue: (value: Cue) => void,
) {
  const rig = keyboard(canvas, images);
  let running = false, skip = false, restored = false, landed = false, screen = false;
  let traceSent = false, still = false, paused = false;
  let frame = 0, clock = 0, last = 0, lastDraw = 0, power = 0;
  let keyImpulse = 0, keyEcho = 0, progress = 0;
  let enterAt = autoEnter, cancelAt = Infinity;
  let phase: "typing" | "outage" | "online" = "online";
  let completed = false;
  let spot: Contact;
  let reading = false;
  let hasFraming = false;

  function schedule() {
    if (!paused && !frame && hasFraming) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    frame = 0;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;

    if (skip && clock < 6.8) {
      // Skip jumps straight past opening + camera settle (so scroll/return/still never replays opening!)
      clock = 6.8;
    } else if (!still) {
      clock += dt;
    }

    const prevPower = power;
    power += (Number(reading) - power) * (1 - Math.exp(-dt * 14));
    if (Math.abs(power - Number(reading)) < .006) power = Number(reading);

    keyImpulse = Math.max(0, keyImpulse - dt * 4.5);
    keyEcho = Math.max(0, keyEcho - dt * 0.72);

    const exit = Math.max(ease(clock - cancelAt, 0, .42), ease(progress, 0, returnDistance));
    if (exit >= 1) enterAt = -Infinity;
    const sceneTime = Number.isFinite(enterAt) ? Math.min(12, clock - enterAt) : completed ? 12 : 16;
    if (phase === "outage" && sceneTime >= 6.18 && sceneTime < 12) completed = true;
    const nextPhase = clock < 4.93 || sceneTime >= 6.18 ? "online" : sceneTime < .08 ? "typing" : "outage";
    if (phase !== nextPhase) {
      phase = nextPhase;
      cue(phase);
    }
    const atm = evaluateAtmosphere(clock, sceneTime, restored, still, keyEcho);

    const highRate = !landed || clock < 6.2 || atm.activeEvent ||
      power !== Number(reading) || prevPower !== power || keyImpulse > 0 || keyEcho > 0;
    if (!highRate && !still && lastDraw && now - lastDraw < 48) {
      schedule();
      return;
    }
    lastDraw = now;

    const cancelPose = rig.draw(
      still ? 6.8 : clock,
      atm.idleTime,
      restored,
      spot,
      power,
      atm.sweepPos,
      atm.sweepAmp,
      atm.traceAmp,
      atm.caretPulse,
      keyImpulse,
      progress,
      sceneTime,
      exit,
    );
    if (cancelPose) cue({ cancelPose });

    if (!running) {
      running = true;
      cue("first");
    }
    if (!screen && clock >= 2.18) {
      screen = true;
      cue("screen");
    }
    if (!landed && clock >= 4.93) {
      landed = true;
      cue("landed");
    }
    if (!traceSent && sceneTime >= 4 && sceneTime < 6.18 && !still && !restored && !exit) {
      traceSent = true;
      cue("trace");
    }

    if (!still || power !== Number(reading)) {
      schedule();
    }
  }

  function update(event: Playback) {
    if (event.progress !== undefined) progress = event.progress;
    if (event.paused !== undefined) {
      paused = event.paused;
      last = 0;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }
    if (event.framing) {
      rig.resize(event.framing);
      hasFraming = true;
    }
    if (event.still !== undefined) {
      still = event.still;
      if (still) {
        skip = true;
        reading = false;
        power = 0;
        keyImpulse = 0;
        keyEcho = 0;
      }
    }
    if (event.skip) skip = true;
    const changedRevision = running && event.restored !== undefined && event.restored !== restored;
    if (changedRevision) traceSent = false;
    if (event.skip || event.still || changedRevision || progress >= returnDistance) {
      enterAt = -Infinity;
    } else if (event.blackout === false || (event.progress ?? 0) > 0) {
      if (phase === "outage") cancelAt = Math.min(cancelAt, clock);
      else enterAt = -Infinity;
    }
    if (event.blackout && !still && landed && !progress && phase !== "outage") {
      cancelAt = Infinity;
      enterAt = clock + keyLead;
    }
    if (event.restored !== undefined) restored = event.restored;
    if (event.tap && !still && hasFraming) {
      const key = rig.hit(...event.tap);
      if (key?.surface === "key" && key.isD) {
        keyImpulse = 1;
        keyEcho = 1;
      }
    }
    if (event.touch !== undefined) {
      reading = !!event.touch;
      if (event.touch) {
        if (spot?.surface !== event.touch.surface) power = 0;
        spot = event.touch;
      }
    }
    lastDraw = 0;
    schedule();
  }

  return {
    update,
    close() {
      cancelAnimationFrame(frame);
      rig.close();
    },
  };
}
