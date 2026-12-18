const columns = 28;
const rows = 120;
const arms = 4;
const tendrils = 12;
const segments = 64;
const tendrilSegments = 20;
const pleats = 6;
const bellVertices = (columns + 1) * (rows + 1);
const armVertices = (segments + 1) * (pleats + 1);

const vertexShader = `#version 300 es
precision highp float;
uniform float direction;
uniform float pixel;
uniform float glide;
uniform float time, impulse;
uniform vec4 rotation;

uniform float blend, previousAspect, aspect;
out vec2 polar, uv, previousUV;
out float surfaceX;
out vec3 local;
out vec4 thread;
flat out int tissueType;
out vec4 illumination;

vec2 projectUV(vec2 q, float ratio) {
  q /= vec2(.48, min(.30, .48/ratio));
  q.y += .105 * (q.x*q.x - .25);
  q.y *= 1. + .16*q.x*q.x - .074*q.x*direction;
  q.x *= 1. + .095*q.y*q.y;
  q *= 1. + .048*dot(q,q);
  return q*.5+.5;
}

vec3 rotatePoint(vec3 p) {
  p.xz = mat2(rotation.x,rotation.y,-rotation.y,rotation.x)*p.xz;
  p.yz = mat2(rotation.z,-rotation.w,rotation.w,rotation.z)*p.yz;
  return p;
}

void projectPoint(vec3 p) {
  p = rotatePoint(p);
  local = p;
  gl_Position = vec4(direction*p.x,p.y/.55,-p.z,1.-.135*p.z);
}

void appendage(int id) {
  bool thin = id >= ${arms * armVertices};
  int width = thin ? 2 : ${pleats + 1};
  int index = thin ? id - ${arms * armVertices} : id;
  int steps = thin ? ${tendrilSegments} : ${segments};
  float k = float(index / (width * (steps+1)));
  float t = float(index / width % (steps+1)) / float(steps);
  float v = 2.*float(index % width)/float(width-1)-1.;
  float wave = 6.*t - time*1.28;
  float beat = .5 + .5*cos(2.12*(time - .56 - .8*t));
  float push = beat*beat*beat;
  vec3 p;
  if (thin) {
    float a = 6.2831853*k/${tendrils}.;
    float r = (.394 - .096*push)*(1. - .48*t);
    p = vec3(.02 + .73*t + .16*push*(1.-t), r*cos(a), r*sin(a));
    p.y += max(.003, 1.55*pixel)*v + t*(.032*sin(wave+k*2.) + .09*cos(a));
  } else {
    float a = 1.571*k + .74*sin(wave+k) + t*3.;
    float curl = (18.+1.2*k)*t + k*4. - time*1.32 + 1.12*sin(7.*t+k);
    float flounce = sin(curl + 1.6*v) + .16*sin(1.74*curl - 2.*v);
    float edge = v*v;
    float span = (.077 + .03*sin(wave+k))*(1. - .72*t);
    float r = .034 + .075*sin(t*3.14) + .024*push;
    p = vec3(-.15 + t*(1.09 - .065*k), r*cos(a), r*sin(a));
    float twist = .64*sin(wave + k + 1.8*t);
    p.x += .008*edge*cos(curl) + .055*push*(1.-t);
    p.y += span*(v*cos(twist) + .29*edge*flounce) + .035*sin(wave)*t;
    p.z += span*(.54*sin(curl+v)*edge + v*sin(twist));
  }
  projectPoint(p);
  polar = vec2(t,v);
  uv = previousUV = vec2(0.);
  surfaceX = 0.;
  thread = vec4(0.);
  illumination = vec4(0.);
  tissueType = thin ? 2 : 1;
}
void main() {
  if (gl_VertexID >= ${bellVertices}) {
    appendage(gl_VertexID - ${bellVertices});
    return;
  }
  tissueType = 0;
  float u = float(gl_VertexID % ${columns + 1}) / ${columns}.0;
  float a = float(gl_VertexID / ${columns + 1}) * (6.2831853 / ${rows}.0);
  float phase = time * .86;
  float stroke = time - .24 * u;
  float beat = .5 + .5 * cos(2.12 * (stroke - .32));
  float pulse = beat * beat * beat;
  float launch = 1. - smoothstep(.0, .98, stroke);
  float thrust = smoothstep(.05, .58, stroke) * (1. - smoothstep(.58, 1.68, stroke));
  float skirt = smoothstep(.61, 1., u);
  float lobe = 10.*a + .44*sin(phase + 3.*a);
  float crest = cos(lobe);
  float fold = .78*crest - .44*crest*crest + .22;
  float angle = u * 1.57;
  float profile = angle + .19*sin(3.14159*u);
  float radius = .466*sin(profile) - .035*smoothstep(.87,1.,u);
  radius *= 1. + .018*sin(3.*a + u*4. + phase) + (.067 + .014*beat)*skirt*fold;
  float x = -.91 + 1.135 * (1. - cos(angle)) + skirt*.072*fold;
  vec3 p = vec3(x, radius*cos(a), radius*sin(a));
  float contraction = pulse * (.24 + .04 * launch) + .055 * impulse;
  p.yz *= 1. - contraction * smoothstep(.38, 1., u);
  p.x += smoothstep(.28, 1., u) * (.18 * pulse + .024 * impulse);
  p.x += .056 * launch * (1. - skirt) - .019 * thrust
      - glide * (1. - .68*skirt);
  p.y -= .021 * launch * (1. - .6 * skirt);
  p.y += .014 * sin(3.6*x + phase*.65) + .036*x;
  surfaceX = x - .36*radius*sin(a);
  vec2 q = vec2((surfaceX + .425)*direction, radius*cos(a));
  uv = projectUV(q, aspect);
  previousUV = blend < 1. ? projectUV(q, previousAspect) : uv;
  float strand = lobe/6.2831853 + .16*sin(u*5. + phase + a*3.);
  thread = vec4(strand, .32*sin(14.*u+a*9.), .5+.5*cos(strand*6.283 + u*5. - .46*beat),
                .5+.5*crest);
  polar = vec2(u,a);
  projectPoint(p);
  vec2 center = local.xy - vec2(.08,0.);
  // Interpolate the dome's facing angle across triangles to locate the silhouette.
  float slope = .466*cos(profile)*(1.+.38*cos(3.14159*u));
  vec3 normal = rotatePoint(normalize(vec3(-slope,1.135*sin(angle)*vec2(cos(a),sin(a)))));
  float facing = dot(normal, vec3(0.,0.,1.) - .135*local);
  illumination = vec4(sin(3.14159*u), exp(-7.*(u-.81)*(u-.81)),
                      exp(-dot(center,center*vec2(30.,32.))), facing);
}`;

const fragmentShader = `#version 300 es
precision highp float;
out vec4 color;
uniform sampler2D photo, previous;
uniform float blend, direction, impulse;
in vec2 polar, uv, previousUV;
in float surfaceX;
in vec3 local;
in vec4 thread;
flat in int tissueType;
in vec4 illumination;
float filament(float a, float width) {
  return 1. - smoothstep(0.,width + fwidth(a),abs(fract(a)-.5));
}
void main() {
  float u = polar.x;
  float a = polar.y;
  if (tissueType == 2) {
    float nearSide = smoothstep(-.12,.3,local.z);
    color = vec4(.55,.875,.82,(.12+.16*nearSide)*(1.-smoothstep(.18,.96,u))*(1.-smoothstep(.0,1.,abs(a))));
    return;
  }
  vec3 n = normalize(cross(dFdx(local),dFdy(local)));
  n *= direction;
  if (tissueType != 0) {
    float fade = 1.-smoothstep(.68,1.,u);
    float frill = smoothstep(.53,1.,abs(a));
    float light = 1.-abs(n.z);
    float filamentLight = filament(3.*a + .38*sin(22.*u),.055);
    float nearSide = smoothstep(-.12,.3,local.z);
    vec3 tissue = vec3(.025,.125,.16) + vec3(.37,.73,.69)*(.23 + .48*light + .34*frill + .21*nearSide);
    color = vec4(tissue,fade*(.17 + .33*light + .18*frill + .13*filamentLight + .11*nearSide));
    return;
  }
  float edge = (1. - abs(n.z)) * (1. - abs(n.z));
  // Feather the open rim by its screen-space footprint and soften grazing facets.
  float lip = smoothstep(0., max(fwidth(u), .0001) * 1.35, 1.-u);
  float silhouette = smoothstep(0., max(.001, 1.8*fwidth(illumination.w)), abs(illumination.w));
  float opacity = lip * mix(silhouette, 1., smoothstep(.72,.96,u));
  float rim = smoothstep(.89,1.,u);
  float strand = thread.x;
  float ribs = filament(strand,.024);
  float pearl = smoothstep(.955,1.,u);
  if (!gl_FrontFacing) {
    vec3 inner = vec3(.025,.125,.16) + vec3(.37,.73,.69)*(.18 + edge + .25*ribs + .52*pearl);
    color = vec4(inner*.66,opacity*(.23 + .38*edge + .13*ribs + .26*rim));
    return;
  }
  float silk = filament(strand*7. + thread.y,.043);
  float shimmer = thread.z;
  float arc = illumination.x;
  float channel = 3.*strand + .48*arc;
  float split = .42*smoothstep(.48,.84,u);
  float vein = fract(channel) - .5;
  float canal = 1. - smoothstep(0.,.045 + fwidth(channel),min(abs(vein),abs(vein-split)));
  float scallop = 1.-smoothstep(.0,.023,abs(u-.82-.124*thread.w));
  float hub = illumination.z;
  float halo = illumination.y;
  float shine = max(0.,dot(n,normalize(vec3(-.4,.72,.57))));
  float diffuse = .5 + .5*dot(n,normalize(vec3(-.42,.81,.4)));
  shine *= shine;
  shine *= shine;
  shine *= shine;
  shine *= shine;
  vec3 tissue = vec3(.025,.125,.16) + vec3(.06,.24,.26)*shimmer;
  tissue *= .46 + .87*diffuse;
  tissue += vec3(.37,.73,.69)*(edge + .26*ribs + .16*silk + .52*pearl
      + .25*canal*halo + .23*scallop + .64*shine + .46*hub);
  tissue += vec3(.16,.42,.41)*halo*(.18 + .24*shimmer + .26*impulse)*edge;
  tissue += vec3(.58,.75,.38)*impulse*rim*.6;
  float alpha = clamp(.20 + .54*edge + .21*rim + .21*ribs + .11*silk + .2*hub + pearl,0.,1.);
  vec4 sampleColor = texture(photo,uv,-.55);
  if (blend < 1.) {
    float front = 2.8*blend - 1.4 + surfaceX + .06*shimmer;
    vec4 old = texture(previous,previousUV,-.55);
    sampleColor = mix(old,sampleColor,smoothstep(-.34,.34,front));
    if (local.z > .045) tissue += vec3(.08,.22,.19) * (1.-smoothstep(.0,.38,abs(front)));
  }
  float depth = smoothstep(-.22,.15,local.z);
  float coverage = sampleColor.a * depth * (1.-rim);
  vec3 image = sampleColor.rgb / max(sampleColor.a, .001) * vec3(.93,1.,.98);
  vec3 layer = mix(image,tissue,.035 + .035*ribs) + vec3(.10,.22,.22)*shine;
  color = vec4(mix(tissue,layer,coverage),opacity*mix(alpha,1.,coverage));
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
  const indices = new Uint16Array((columns * rows + segments * arms * pleats + tendrilSegments * tendrils) * 6);
  let i = 0;
  function grid(start: number, width: number, height: number) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const a = start + y * (width + 1) + x;
        const b = a + width + 1;
        indices[i++] = a;
        indices[i++] = b;
        indices[i++] = a + 1;
        indices[i++] = b;
        indices[i++] = b + 1;
        indices[i++] = a + 1;
      }
    }
  }
  for (let k = 0; k < tendrils; k++) {
    grid(bellVertices + arms * armVertices + k * (tendrilSegments + 1) * 2, 1, tendrilSegments);
  }
  for (let k = 0; k < arms; k++) grid(bellVertices + k * armVertices, pleats, segments);
  grid(0, columns, rows);
  return indices;
}

const indices = gridIndices();
const shellCount = columns * rows * 6;
const innerCount = indices.length - shellCount;
const shellOffset = innerCount * indices.BYTES_PER_ELEMENT;

export function createBell(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const program = createProgram(gl);
  gl.useProgram(program);
  const location = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    photo: location("photo"), previous: location("previous"),
    aspect: location("aspect"), previousAspect: location("previousAspect"),
    time: location("time"), impulse: location("impulse"), rotation: location("rotation"), glide: location("glide"),
    direction: location("direction"), blend: location("blend"), pixel: location("pixel"),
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
  const roots = Array.from({ length: 5 }, () => ({ x: 0, y: 0 }));
  let slot = 0;
  const photos: ({ src: string; aspect: number } | undefined)[] = [];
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
    gl.uniform1f(uniforms.pixel, 2 / canvas.width);
  }

  return {
    resize,
    setPhoto(
      photo: HTMLImageElement,
      time: number,
      prepare: (photo: HTMLImageElement) => ImageData | null,
    ) {
      const src = photo.currentSrc || photo.src;
      const previous = photos[slot];
      if (previous?.src === src) return true;
      const next = previous ? 1 - slot : slot;
      let current = photos[next];
      if (current?.src !== src) {
        const image = prepare(photo);
        if (!image) return false;
        gl.activeTexture(gl.TEXTURE0 + next);
        gl.bindTexture(gl.TEXTURE_2D, textures[next]);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        photos[next] = undefined;
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        if (gl.getError() !== gl.NO_ERROR) return false;
        current = { src, aspect: image.width / image.height };
        photos[next] = current;
      }
      slot = next;
      gl.uniform1i(uniforms.photo, slot);
      gl.uniform1i(uniforms.previous, previous ? 1 - slot : slot);
      gl.uniform1f(uniforms.aspect, current.aspect);
      gl.uniform1f(uniforms.previousAspect, previous?.aspect ?? current.aspect);
      changedAt = previous ? time : -1;
      return true;
    },
    draw(time: number, impulse: number, x: number, y: number, mobile: boolean, steady: boolean, drift: number) {
      if (!photos[slot] || gl.isContextLost()) return;
      canvas.style.translate = steady ? "" : `0 ${drift.toFixed(2)}px`;
      if (steady) changedAt = -1;
      const blend = Math.min(1, (time - changedAt) / .56);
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
      gl.uniform1f(uniforms.glide, .022 * Math.cos(2.12 * (time - .94)));
      gl.uniform1f(uniforms.impulse, impulse);
      const yaw = .385 + x + .084 * Math.sin(time * 1.04);
      const pitch = y + .05 * Math.sin(time * 1.24);
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      gl.uniform4f(uniforms.rotation, cy, sy, cp, sp);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.frontFace(mobile ? gl.CW : gl.CCW);
      gl.cullFace(gl.FRONT);
      gl.drawElements(gl.TRIANGLES, shellCount, gl.UNSIGNED_SHORT, shellOffset);
      gl.disable(gl.CULL_FACE);
      gl.drawElements(gl.TRIANGLES, innerCount, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(gl.BACK);
      gl.drawElements(gl.TRIANGLES, shellCount, gl.UNSIGNED_SHORT, shellOffset);
      // Project attachment points just inside the skirt with the same camera as projectPoint.
      const beat = (.5 + .5 * Math.cos(2.12 * (time - .56))) ** 3;
      const axial = .115 + .18 * beat + .024 * impulse;
      const radius = .354 * (1 - .24 * beat - .055 * impulse);
      for (let i = 0; i < roots.length; i++) {
        const angle = Math.PI / 2 + (i - 2) * .48;
        const radial = radius * Math.sin(angle);
        const vertical = radius * Math.cos(angle);
        const z = axial * sy + radial * cy;
        const scale = .5 / (1 - .135 * (z * cp - vertical * sp));
        roots[i].x = .5 + (mobile ? -1 : 1) * (axial * cy - radial * sy) * scale;
        roots[i].y = .5 - (vertical * cp + z * sp) * scale / .55;
      }
      return roots;
    },
    dispose() {
      textures.forEach(texture => gl.deleteTexture(texture));
      gl.deleteBuffer(grid);
      gl.deleteProgram(program);
    },
  };
}
