import { portraitSource } from '../portrait';
import { scope } from './scope';
import { orbit } from './orbit';
import { materials } from './metal';
import * as T from 'three';
import { monitor } from './screen.js';
import { darkroom } from './darkroom.js';
import { transport, guitar } from './transport.js';
const ease = t => t * t * (3 - 2 * t);
const limit = t => Math.max(0, Math.min(1, t));
const fieldOfView = 37;
const viewHeight = 2 * Math.tan(fieldOfView * Math.PI / 360);
function pose(p, phone, stacked, aspect, exhibition) {
  const distance = stacked ? 31.2 : Math.max(13.85, 18.8 / aspect);
  const portraitX = stacked ? .45 : .665;
  const profile = 57.67 - (portraitX - .5) * viewHeight * distance * aspect;
  const keys = [[0, phone ? .46 : .04, .054, phone ? 3.32 : 2.24, 0, 0, 0],
    [.17, .46, .164, phone ? 2.82 : 1.81, -.028, .02, -.014],
    [.34, .35, .16, phone ? 6.8 : 3.14, -.05, .025, .01],
    [.49, .22, .18, phone ? 10 : 5.46, -.26, .13, .084],
    [.72, phone ? 0 : -1.86, 0, phone ? 19 : 8.24, -.43, .186, .075],
    [1, phone ? 0 : -3.32, 0, phone ? 24.5 : 9.82, phone ? -.103 : -.25, .08, .021],
    [1.22, .76, -.12, 9.1, .38, .14, -.104],
    [1.48, 6.99, .02, phone ? 20.85 : 7.41, .43, -.29, -.27],
    [1.63, 8.56, -1.18, 4.54, .46, .47, -.51],
    [1.8, 12.8, -.22, phone ? 6.67 : 4.23, -.96, .235, -.48],
    [2, phone ? 16.16 : 18.21, 0, phone ? 11.6 : 6.32, -.55, .257, -.41],
    [2.21, 18.23, .18, 6.3, -.72, .155, -.64],
    [2.4, 23.9, .12, 6.52, -.96, .11, -.93],
    [2.58, 30.84, .06, phone ? 9.35 : 6.15, -.45, .16, -.55],
    [2.71, 31.32, 0, phone ? 6.32 : 4.2, 0, 0, -.13],
    [3, phone ? 31.3 : 27.94, 0, phone ? 24.82 : 12.55, -.21, .085, .069],
    [3.25, 31.7, .27, phone ? 14 : 9.89, .13, .21, -.11],
    [3.5, phone ? 34.36 : 36.04, phone ? .03 : .58, phone ? 26.5 : 10.8, .55, .28, -.38],
    [3.76, 40.3, .55, phone ? 21.7 : 8.86, .5, .23, -.22],
    [4, phone ? 40.63 : 44.1, 0, phone ? 26.9 : 11.69, .175, .087, -.064],
    [4.44, 44.9, -.93, phone ? 28.2 : 10.7, -.32, -.19, -.37],
    [5, phone ? 49.14 : 52.1, 0, phone ? 23.75 : 12.3, -.094, .103, .044],
    [5.32, 51.87, .72, phone ? 21.56 : 10.71, .46, .35, .27],
    [5.57, profile - .65, .45, distance * 1.07, .14, .04, .046],
    [6, profile, 0, distance, 0, 0, 0]];
  if (exhibition) {
    keys.find(k=>k[0]===1.48).splice(1,6,7.22,.41,6.52,.41,-.32,-.47);
    keys.find(k=>k[0]===2.4).splice(1,6,23.9,0,4.7,-.96,.1,-1.18);
    keys.find(k=>k[0]===3.5).splice(1,6,35.61,.55,9.7,.55,.28,-.64);
    keys.find(k=>k[0]===4.44).splice(1,6,44.91,-.8,8.6,-.41,-.12,.41);
    for (const key of keys) {
      if (key[0] < 1 || key[0] > 5) continue;
      if (Number.isInteger(key[0])) {
        key[1] = [0, 1.04, 16.37, 31.3, 40.63, 49.14][key[0]];
        key[3] = [0, 12.9, 10.1, 12.7, 13.25, 13.25][key[0]];
      }
      key[3] *= Math.max(1, 1.36 / aspect);
      if (key[0] === 5 && aspect < 1.3) key[3] *= .87;
    }
  }
  let end = keys.findIndex(key => key[0] > p);
  if (end === -1) return keys.at(-1).slice(1);
  const a = keys[end - 1],
    b = keys[end],
    prev = keys[end - 2] || a,
    next = keys[end + 1] || b;
  const f = (p - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((v, j) => {
    const i = j + 1;
    const startSlope = (b[i] - prev[i]) * (b[0] - a[0]) / (b[0] - prev[0]);
    const endSlope = (next[i] - v) * (b[0] - a[0]) / (next[0] - a[0]);
    return v + (b[i] - v) * ease(f) + f * (1 - f) * ((1 - f) * startSlope - f * endSlope);
  });
}
export async function stage(target, photo, guitarImage, fonts, labels, fail, yieldTask, exhibition = false) {
  await yieldTask();
  const kit = materials();
  const {
    surfaces,
    group,
    box,
    black,
    cable,
    metal,
    red
  } = kit;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) throw new Error('WebGL 2 unavailable');
  const renderer = new T.WebGLRenderer({ canvas, context });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(fieldOfView, 1, .04, 64);
  try {
    await yieldTask();
    const base = group(scene);
    scene.background = new T.Color(0x050605);
    const source = portraitSource(photo);
    const watch = monitor(base, source, kit, fonts, labels);
    await yieldTask();
    if (!exhibition) {
      await renderer.compileAsync(scene, camera);
      await watch.prime(renderer, yieldTask);
      await yieldTask();
    }
    const wind = await transport(base, kit, labels, exhibition ? null : yieldTask);
    let meter, instrument, print;
    await yieldTask();
    box(base, black, 25, 0, -2.55, 92, 38, .18);
    async function prepare(index) {
      if (index >= 2 && !instrument) {
        await yieldTask();
        if (alive) {
          instrument ??= guitar(base, kit);
          if (exhibition) meter ??= scope(base, kit);
        }
      }
      if (index >= 3 && !print && alive) {
        if (exhibition) {
          if (!guitarImage.src) guitarImage.src = '/afterimage/guitar.webp';
          await guitarImage.decode();
        }
        await yieldTask();
        if (alive) print ??= darkroom(base, source, guitarImage, kit, fonts, labels, exhibition);
      }
    }
    await yieldTask();
    const loom = group(base);
    for (let i = 0; i < 8; i++) {
      const y = -3.13 - i * .145;
      cable(loom, i === 0 ? red : metal(0x171311, .23, .21), [[-4, y, -.85], [1, y - .23, -.51], [6, y, -.5], [8, y + .1, .26], [10, y - .52, .2], [11, y + .27, -.56]], i === 0 ? .015 : .06);
    }
    let finale;
    let width,
      height,
      phone,
      alive = true;
    const resize = () => {
      const w = target.clientWidth, h = target.clientHeight;
      if (!w || !h) return;
      const changed = w !== width || h !== height;
      width = w;
      height = h;
      phone = matchMedia('(max-width:840px),(max-aspect-ratio:1/1)').matches;
      camera.aspect = width / height;
      if (!exhibition) watch.measure(width, height, (photo.closest('.seat') ?? photo).getBoundingClientRect());
      const scale = Math.min(devicePixelRatio, phone ? 1.65 : 1.5, Math.sqrt(2500000 / (width * height)));
      if (changed || renderer.getPixelRatio() !== scale) renderer.setDrawingBufferSize(width, height, scale);
    };
    resize();
    const ray = new T.Raycaster();
    const project = new T.Vector3();
    function pluck(x, y) {
      ray.setFromCamera({
        x: x / width * 2 - 1,
        y: 1 - y / height * 2
      }, camera);
      if (!ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 0, 1), -.573), project)) return;
      const note = Math.round(project.y / .46 + 2.5);
      if (project.x > 13.05 && project.x < 27.7 && note >= 0 && note < 6) return note;
    }
    const draw = (p, t, trace, notes, now, drive, look, actions, zoom = 0) => {
      if (!alive) return;
      const chapter = Math.min(p, 6);
      const stacked = width <= height || width <= 620;
      const [center, y, d, az, el, roll] = pose(chapter, phone && !exhibition, stacked, camera.aspect, exhibition);
      const x=center-zoom*Math.max(0,2-chapter)*1.04;
      const closePaper = exhibition && !phone && (Math.abs(chapter-3)<.5 || chapter>4.5);
      const paperRelief = closePaper ? .10*(1-ease(Math.abs(chapter-Math.round(chapter))*2)) : 0;
      const approach = !exhibition && stacked && p < 1
        ? ease(limit((p - .40) / .198)) * (1 - ease(limit((p - .69) / .31)))
        : 0;
      const shortScreen = stacked && !exhibition ? ease(limit((740 - height) / 172)) : 0;
      const clearance = shortScreen * (5.6 * ease(limit(1 - Math.abs(chapter - 3) * 4))
        + 3.2 * ease(limit(1 - Math.abs(chapter - 4) * 4)));
      const distance=(d+approach*8.35+clearance)*(1-zoom*((phone ? .13 : .19)-paperRelief));
      const lock = ease(limit((p - .24) * 2.55));
      const focus = lock * (1 - ease(limit((p - 5.61) * 2.6)));
      const a = az + look.x * (.037+zoom*.18) * focus,
        e = el + look.y * (.047+zoom*.14) * focus;
      camera.position.set(x + distance * Math.sin(a) * Math.cos(e), y + distance * Math.sin(e), distance * Math.cos(a) * Math.cos(e));
      camera.lookAt(x, y, 0);
      camera.rotateZ(roll);
      const offset = phone && !exhibition ? .243 * lock * (1 - .88 * Math.sin(chapter * Math.PI) ** 2 * ease(limit((p - .89) * 5))) : 0;
      const lift = stacked ? 1 : 1 - ease(limit((p - 5.57) / .43));
      camera.setViewOffset(width, height, 0, height * (offset * lift - .19 * approach), width, height);
      surfaces.light.value.set(x + 2.72 + look.x * 2, y + 2.15 - look.y * 1.36, 3.37);
      const tx = exhibition ? trace : Math.max(trace, ease(limit((p - 1.035) * 6)));
      watch(p, t, trace, !exhibition);
      wind(p, tx);
      if (!exhibition && p > 1.32 && p < 2.79) instrument ??= guitar(base, kit);
      if (!exhibition && p > 2.23) print ??= darkroom(base, source, guitarImage, kit, fonts, labels);
      meter?.(p, notes, now, drive);
      instrument?.update(p, notes, now, drive);
      print?.(p, ...actions);
      base.visible = p < 6.55;
      if (p > 5.49) finale ??= orbit(scene);
      finale?.(p, width, height, stacked);
      renderer.render(scene, camera);
    };
    const lost = e => {
      e.preventDefault();
      fail();
    };
    canvas.addEventListener('webglcontextlost', lost);
    renderer.debug.onShaderError = (gl, program, v, f) => {
      throw Error([gl.getShaderInfoLog(v), gl.getShaderInfoLog(f), gl.getProgramInfoLog(program)].join(' '));
    };
    target.append(canvas);
    return {
      draw,
      prepare,
      resize,
      pluck,
      dispose() {
        if (!alive) return;
        alive = false;
        canvas.removeEventListener('webglcontextlost', lost);
        release();
      }
    };
  } catch (error) {
    release();
    throw error;
  }
  function release() {
    const used = new Set();
    scene.traverse(o => {
      if (!o.isMesh) return;
      if (o.isInstancedMesh) used.add(o);
      used.add(o.geometry);
      used.add(o.material);
      if (o.material.map) used.add(o.material.map);
      for (let u of Object.values(o.material.uniforms || {})) if (u.value?.isTexture) used.add(u.value);
    });
    used.forEach(o => o.dispose());
    renderer.dispose();
    if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  }
}
