import { demo as lines, demoFile, demoCommit } from '../demo';
import { phosphorVertex, phosphorFragment, glyphVertex, glyphFragment } from './shaders';
import * as T from 'three';
function terminals(old, fonts, labels, texture) {
  const c = document.createElement('canvas');
  c.width = 1400;
  c.height = 840;
  const g = c.getContext('2d');
  const print = (text, x, y, color = '#eae9db', size = 48) => {
    g.font = size + 'px ' + fonts.jet;
    g.fillStyle = color;
    g.fillText(text, x, y);
  };
  g.fillStyle = '#0a100f';
  g.fillRect(0, 0, c.width, c.height);
  print('morn1ngst4r   ~/creed', 76, 108, '#b7b6a7', 44);
  print('fish   tmux', 955, 108, '#afaa97', 36);
  print('❯', 74, 226, '#fa6041', 65);
  print(old ? labels.previous : labels.current, 150, 224);
  g.fillStyle = '#343735';
  g.fillRect(76, 285, 1248, 2);
  print(demoFile, 957, 221, '#a8b4ae', 46);
  print('01   ' + lines[0], 76, 391, '#adb9af', 60);
  if (old) {
    g.fillStyle = '#4c2118';
    g.fillRect(67, 430, 1261, 111);
    print('02   ' + lines[1], 76, 507, '#ff8267', 62);
  } else print('02   ', 76, 507, '#adb9af', 52);
  print('03   ' + lines[2], 76, 624, '#adb9af', 60);
  print(labels.simulation, 76, 773, '#c3c0ac', 39);
  if (old) print(demoCommit, 957, 773, '#ff8267', 39);
  return texture(c);
}
export function monitor(parent, photo, {
  group,
  box,
  black,
  steel,
  rubber,
  red,
  screw,
  surface,
  label,
  texture
}, fonts, labels) {
  const root = group(parent);
  const frame = group(root);
  box(frame, black, 0, 0, -.82, 8.23, 5.78, 1.46, .28);
  box(frame, steel, 0, .09, -.18, 7.62, 5.06, .28, .14);
  box(frame, rubber, 0, .09, -.085, 7.48, 4.91, .25, .15);
  box(frame, black, 0, .09, -.038, 7.15, 4.57, .13, .14);
  for (let i of [-1, 1]) for (let j of [-1, 1]) screw(frame, i * 3.9, j * 2.58, -.075);
  label(frame, 'M O R N 1 N G S T 4 R', -2.18, -2.55, -.07, 3.02, .18);
  label(frame, 'PONTIANAK', 2.43, -2.55, -.07, 1.23, .16);
  box(frame, red, 3.38, -2.55, -.06, .22, .057, .025);
  for (let i = 0; i < 23; i++) box(frame, rubber, -1.24 + i * .112, 2.73, -.084, .067, .12, .04, .014);
  const chars = document.createElement('canvas');
  chars.width = 512;
  chars.height = 48;
  const ctx = chars.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 42px monospace';
  ctx.textAlign = 'center';
  [...'  .:;i!xoe4X8#%@'].forEach((ch, i) => ctx.fillText(ch, 16 + 32 * i, 38));
  const photoTex = new T.Texture(photo);
  photoTex.premultiplyAlpha = true;
  photoTex.needsUpdate = true;
  const uniforms = {
    pic: {
      value: photoTex
    },
    glyph: {
      value: texture(chars)
    },
    latest: {
      value: terminals(false, fonts, labels, texture)
    },
    old: {
      value: terminals(true, fonts, labels, texture)
    },
    phase: {
      value: 0
    },
    tick: {
      value: 0
    },
    intro: { value: 0 },
    trace: {
      value: 0
    },
    screenSize: {
      value: new T.Vector2(6.84, 4.23)
    }
  };
  uniforms.bounds = {
    value: new T.Vector4()
  };
  const phosphor = new T.ShaderMaterial({
    uniforms,
    vertexShader: phosphorVertex,
    fragmentShader: phosphorFragment
  });
  surface(root, phosphor, 0, 0, .04, 6.84, 4.23);
  const grid = new T.InstancedBufferGeometry();
  const plane = new T.PlaneGeometry(1, 1);
  grid.index = plane.index;
  grid.attributes = plane.attributes;
  const cells = [];
  for (let j = 0; j < 151; j++) for (let i = 0; i < 114; i++) cells.push((i + .5) / 114, (j + .5) / 151);
  grid.setAttribute('cell', new T.InstancedBufferAttribute(new Float32Array(cells), 2));
  grid.instanceCount = cells.length / 2;
  const type = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: glyphVertex,
    fragmentShader: glyphFragment
  });
  const cloud = new T.Mesh(grid, type);
  root.add(cloud);
  cloud.frustumCulled = false;
  const update = (phase, time, trace, intro) => {
    uniforms.intro.value = intro && phase < 1 ? 1 : 0;
    root.visible = phase < 1.55;
    frame.visible = phase > .21;
    uniforms.phase.value = phase;
    uniforms.tick.value = time;
    uniforms.trace.value = trace;
    cloud.visible = phase < .65;
  };
  update.prime = async (renderer, yieldTask) => {
    for (const id of ['pic', 'glyph', 'latest', 'old']) {
      await yieldTask();
      renderer.initTexture(uniforms[id].value);
    }
  };
  update.measure = (w, h, rect) => {
    const height = rect.height;
    uniforms.bounds.value.set((2 * rect.left + rect.width) / w - 1, 1 - (2 * rect.top + rect.height) / h, 2 * height / w, 2 * height / h);
  };
  return update;
}
