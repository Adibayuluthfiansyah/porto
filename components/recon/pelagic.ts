const columns = 28;
const rows = 120;

const vertexShader = `#version 300 es
precision highp float;
uniform float direction;
uniform float time, impulse;
uniform vec2 tilt;
out vec2 polar, surface;
out vec3 local;
out vec4 thread;
void main() {
  vec2 uv = vec2(float(gl_VertexID % ${columns + 1}) / ${columns}.0,
                 1. - float(gl_VertexID / ${columns + 1}) / ${rows}.0);
  float u = uv.x;
  float a = (1. - uv.y) * 6.2831853;
  float phase = time * .86;
  float stroke = time - .24 * u;
  float beat = .5 + .5 * cos(2.12 * (stroke - .32));
  float pulse = beat * beat * beat;
  float launch = 1. - smoothstep(.0, .98, stroke);
  float thrust = smoothstep(.05, .58, stroke) * (1. - smoothstep(.58, 1.68, stroke));
  float skirt = smoothstep(.56, 1., u);
  float fold = .62*sin(12.*a + .7*sin(phase)) + .38*sin(23.*a - phase + u*6.);
  float radius = sin(u * 2.04 + .26*sin(u*3.14159)) * (1. + .035 * sin(3.*a + u*4. + phase) + .052*skirt*fold);
  float x = -.957 + 1.65 * (1. - cos(u * 1.61)) + skirt*.061*fold;
  vec3 p = vec3(x, .453*radius*cos(a), .52*radius*sin(a));
  surface = vec2(p.x - .21*p.z, p.y);
  float contraction = pulse * (.12 + .045 * launch) + .05 * impulse;
  p.yz *= 1. - contraction * smoothstep(.22, .97, u);
  p.x += skirt * (.052 * pulse + .024 * impulse) + .084 * launch * (1. - skirt) - .019 * thrust;
  p.y -= .036 * launch * (1. - .6 * skirt);
  p.x -= p.z * (.21 + tilt.x);
  p.y += .021 * sin(3.6*x + phase*.65) + .054*x + p.z*tilt.y;
  p.y += .035 * (x + .12) * smoothstep(.0,.38,p.z);
  float strand = a * 1.90986 + .13*sin(u*5. + time*.54 + a*3.);
  thread = vec4(strand, .32*sin(14.*u+a*9.), .5+.5*cos(strand*6.283 + u*5.),
                .28*sin(22.*u+sin(a*6.)*3.));
  polar = vec2(u,a);
  local = p;
  gl_Position = vec4(direction * p.x, p.y / .55, -p.z, 1.);
}`;

const fragmentShader = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D photo, previous;
uniform float blend, previousAspect;
uniform float time, direction, impulse, aspect;
in vec2 polar, surface;
in vec3 local;
in vec4 thread;
vec2 projectUV(vec2 q, float ratio) {
  q /= vec2(.673, min(.373, .673/ratio));
  q.y += .105 * (q.x*q.x - .25);
  q.y *= 1. + .16*q.x*q.x - .074*q.x*direction;
  q.x *= 1. + .095*q.y*q.y;
  q *= 1. + .048*dot(q,q);
  return clamp(q*.5+.5,0.,1.);
}
float filament(float a, float width) {
  return 1. - smoothstep(0.,width + fwidth(a),abs(fract(a)-.5));
}
void main() {
  float u = polar.x;
  float a = polar.y;
  vec3 n = normalize(cross(dFdx(local),dFdy(local)));
  float edge = (1. - abs(n.z)) * (1. - abs(n.z));
  float rim = smoothstep(.84,1.,u);
  float strand = thread.x;
  float ribs = filament(strand,.024);
  float silk = filament(strand*7. + thread.y,.043);
  float shimmer = thread.z;
  float fringe = filament(u*32.+.45*cos(a*12.),.08)*rim;
  float lace = filament(12.*u+.36*cos(35.*a+time*.23),.055) * smoothstep(.70,.94,u);
  float veins = filament(strand*3.+thread.w,.034);
  float speck = fract(sin(dot(floor(polar*vec2(230.,160.)),vec2(13.64,75.31)))*4353.2);
  float pearl = smoothstep(.975,1.,u);
  float shine = max(0.,dot(n,normalize(vec3(-.4,.72,.57))));
  shine *= shine;
  shine *= shine;
  shine *= shine;
  shine *= shine;
  vec3 tissue = vec3(.025,.125,.16) + vec3(.06,.24,.26)*shimmer;
  tissue += vec3(.37,.73,.69)*(edge + .26*ribs + .16*silk + .3*fringe + .52*pearl
      + .24*lace + .09*veins + .55*shine + .36*step(.989,speck));
  tissue += vec3(.58,.75,.38)*impulse*rim*.6;
  float alpha = clamp(.20 + .54*edge + .21*rim + .21*ribs + .11*silk + .16*fringe + pearl,0.,1.);
  if (local.z <= .045) {
    color = vec4(tissue, alpha);
    return;
  }
  vec2 q = vec2((surface.x + .126)*direction, surface.y);
  vec2 st = projectUV(q,aspect);
  vec4 sampleColor = texture(photo,st,-.55);
  if (blend < 1.) {
    float front = 2.8*blend - 1.4 + surface.x + .06*shimmer;
    vec4 old = texture(previous,projectUV(q,previousAspect),-.55);
    sampleColor = mix(old,sampleColor,smoothstep(-.34,.34,front));
    tissue += vec3(.08,.22,.19) * (1.-smoothstep(.0,.38,abs(front)));
  }
  float depth = smoothstep(.045,.41,local.z);
  float coverage = sampleColor.a * depth * (1.-rim);
  vec3 image = sampleColor.rgb / max(sampleColor.a, .001) * vec3(.93,1.,.98);
  vec3 layer = mix(image,tissue,.035 + .035*ribs) + vec3(.10,.22,.22)*shine;
  color = vec4(mix(tissue,layer,coverage),mix(alpha,1.,coverage));
}`;

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertexShader], [gl.FRAGMENT_SHADER, fragmentShader]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Shader allocation failed");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(error || "Preview shader failed to link");
  }
  return program;
}

function gridIndices() {
  const indices = new Uint16Array(columns * rows * 6);
  let i = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const a = y * (columns + 1) + x;
      const b = a + columns + 1;
      indices[i++] = a;
      indices[i++] = b;
      indices[i++] = a + 1;
      indices[i++] = b;
      indices[i++] = b + 1;
      indices[i++] = a + 1;
    }
  }
  return indices;
}

const indices = gridIndices();

export function createBell(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const program = createProgram(gl);
  gl.useProgram(program);
  const location = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    photo: location("photo"), previous: location("previous"),
    aspect: location("aspect"), previousAspect: location("previousAspect"),
    time: location("time"), impulse: location("impulse"), tilt: location("tilt"),
    direction: location("direction"), blend: location("blend"),
  };
  const grid = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, grid);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.CULL_FACE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const textures = [gl.createTexture(), gl.createTexture()];
  let slot = 0;
  const photos: { src: string; aspect: number }[] = [];
  let changedAt = -1;
  let targetWidth = canvas.width;
  let lastFrame = 0;
  const scales = [1, .8, .65];
  let level = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : scales.length - 1;
  let slowFrames = 0;
  let fastFrames = 0;

  function resize(width: number, height: number) {
    targetWidth = width;
    const w = Math.round(width * scales[level]);
    const h = Math.round(height * scales[level]);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    gl.viewport(0, 0, canvas.width, canvas.height);
  }

  return {
    resize,
    setPhoto(
      photo: HTMLImageElement,
      time: number,
      prepare: (photo: HTMLImageElement) => HTMLCanvasElement | HTMLImageElement,
    ) {
      const src = photo.currentSrc;
      const previous = photos[slot];
      if (previous?.src === src) return;
      const next = previous ? 1 - slot : slot;
      if (photos[next]?.src !== src) {
        const image = prepare(photo);
        gl.activeTexture(gl.TEXTURE0 + next);
        gl.bindTexture(gl.TEXTURE_2D, textures[next]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        photos[next] = { src, aspect: image.width / image.height };
      }
      slot = next;
      gl.uniform1i(uniforms.photo, slot);
      gl.uniform1i(uniforms.previous, previous ? 1 - slot : slot);
      gl.uniform1f(uniforms.aspect, photos[slot].aspect);
      gl.uniform1f(uniforms.previousAspect, previous?.aspect ?? photos[slot].aspect);
      changedAt = previous ? time : -1;
    },
    draw(time: number, impulse: number, x: number, y: number, mobile: boolean, steady: boolean, drift: number) {
      if (!photos[slot] || gl.isContextLost()) return;
      canvas.style.translate = steady ? "" : `0 ${drift.toFixed(2)}px`;
      if (steady) changedAt = -1;
      const blend = Math.min(1, (time - changedAt) / .48);
      const now = performance.now();
      const interval = now - lastFrame;
      lastFrame = now;
      let nextLevel = level;
      if (steady && time > 0) {
        nextLevel = 0;
        slowFrames = fastFrames = 0;
      } else if (!steady && interval > 0 && interval < 500) {
        slowFrames = interval > 21 ? slowFrames + 3 : Math.max(0, slowFrames - 1);
        fastFrames = interval < 19 ? fastFrames + 1 : 0;
        if (slowFrames >= 15) nextLevel = Math.min(level + 1, scales.length - 1);
        if (fastFrames >= (time < .8 ? 12 : 90)) nextLevel = Math.max(0, level - 1);
      }
      if (level !== nextLevel) {
        level = nextLevel;
        resize(targetWidth, Math.round(targetWidth * .55));
        slowFrames = fastFrames = 0;
      }
      gl.uniform1f(uniforms.blend, blend);
      gl.uniform1f(uniforms.direction, mobile ? -1 : 1);
      gl.uniform1f(uniforms.time, time);
      gl.uniform1f(uniforms.impulse, impulse);
      gl.uniform2f(uniforms.tilt, x, y);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.frontFace(mobile ? gl.CW : gl.CCW);
      for (const face of [gl.FRONT, gl.BACK]) {
        gl.cullFace(face);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteBuffer(grid);
      gl.deleteProgram(program);
    },
  };
}
