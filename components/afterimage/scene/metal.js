import { metalVertex, metalFragment } from './shaders';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function materials() {
  const shared = new Map();
  const surfaces = {
    light: {
      value: new T.Vector3(2, 3, 4)
    }
  };
  const size = 256;
  const map = new Uint8Array(size * size);
  let seed = 19;
  for (let i = 0; i < map.length; i++) {
    seed = seed * 16807 % 2147483647;
    map[i] = seed % 256;
  }
  const noise = new T.DataTexture(map, size, size, T.RedFormat);
  noise.wrapS = noise.wrapT = T.RepeatWrapping;
  noise.minFilter = T.LinearMipmapLinearFilter;
  noise.magFilter = T.LinearFilter;
  noise.generateMipmaps = true;
  noise.needsUpdate = true;
  function metal(hex, gloss = .5, grain = .3) {
    const key = [hex, gloss, grain].join();
    if (shared.has(key)) return shared.get(key);
    const m = new T.ShaderMaterial({
      uniforms: {
        ...surfaces,
        tone: {
          value: new T.Color(hex).convertLinearToSRGB()
        },
        shine: {
          value: gloss
        },
        grain: {
          value: grain
        },
        nmap: {
          value: noise
        }
      },
      vertexShader: metalVertex,
      fragmentShader: metalFragment
    });
    shared.set(key, m);
    return m;
  }
  const black = metal(0x17191a, .18, .66),
    rubber = metal(0x090908, .032, .23),
    chrome = metal(0x77776f, 1, .33),
    steel = metal(0x3b3d3c, .66, .7);
  const unlit = c => new T.MeshBasicMaterial({
    color: c
  });
  const red = unlit(0xff4026);
  function group(root, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    root.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(root, geo, mat, x = 0, y = 0, z = 0) {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    root.add(m);
    return m;
  }
  const shapes = new Map();
  function shape(id, make) {
    if (!shapes.has(id)) shapes.set(id, make());
    return shapes.get(id);
  }
  function box(root, m, x, y, z, a, b, c, r = 0) {
    return mesh(root, shape('b' + [a, b, c, r], () => r ? new RoundedBoxGeometry(a, b, c, 2, r) : new T.BoxGeometry(a, b, c)), m, x, y, z);
  }
  function circle(root, m, x, y, z, r, d, segments = 56) {
    const geo = shape('c' + [r, d, segments], () => new T.CylinderGeometry(r, r, d, segments).rotateX(Math.PI / 2));
    return mesh(root, geo, m, x, y, z);
  }
  function ring(root, m, x, y, z, r, t) {
    return mesh(root, shape('r' + [r, t], () => new T.TorusGeometry(r, t, 8, r > .8 ? 100 : 44)), m, x, y, z);
  }
  function screw(g, x, y, z, r = .075) {
    circle(g, rubber, x, y, z, r * 1.26, .018, 20);
    circle(g, steel, x, y, z + .017, r, .03, 20);
    const slot = box(g, rubber, x, y, z + .034, r * 1.65, r * .25, .004);
    slot.rotation.z = x * 23.7 + y * 41;
  }
  function texture(canvas) {
    const t = new T.CanvasTexture(canvas);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  function surface(root, m, x, y, z, width, height) {
    return mesh(root, new T.PlaneGeometry(width, height), m, x, y, z);
  }
  function label(root, str, x, y, z, w, h, color = '#c9c6b7') {
    const c = document.createElement('canvas');
    c.width = Math.ceil(92 * w / h);
    c.height = 92;
    const ctx = c.getContext('2d');
    ctx.font = 'bold 72px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(str, c.width / 2, 48, c.width);
    return surface(root, new T.MeshBasicMaterial({
      map: texture(c),
      transparent: true,
      depthWrite: false
    }), x, y, z, w, h);
  }
  function cable(root, mat, coords, r, segments = 60) {
    const path = new T.CatmullRomCurve3(coords.map(p => new T.Vector3(...p)));
    return mesh(root, new T.TubeGeometry(path, segments, r, 7, false), mat);
  }
  return {
    surfaces,
    metal,
    black,
    unlit,
    red,
    group,
    mesh,
    box,
    circle,
    ring,
    screw,
    texture,
    surface,
    label,
    cable,
    rubber,
    chrome,
    steel
  };
}
