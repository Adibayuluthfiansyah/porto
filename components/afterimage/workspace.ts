export type Framing = {
  width: number;
  height: number;
  cssWidth?: number;
  cssHeight?: number;
  ratio: number;
};

export type SurfaceHit =
  | { surface: "glass"; x: number; y: number }
  | { surface: "key"; x: number; y: number; isD: boolean }
  | { surface: "window"; x: number; y: number };

export const ease = (time: number, a: number, b: number) => {
  const v = Math.min(1, Math.max(0, (time - a) / (b - a)));
  return v * v * (3 - 2 * v);
};

const { cos, sin, hypot, PI } = Math;
type V = [number, number, number];

function add(p: V, q: V, s = 1): V {
  return [p[0] + s * q[0], p[1] + s * q[1], p[2] + s * q[2]];
}
function sub(p: V, q: V): V {
  return [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
}
function cross(a: V, b: V): V {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function norm(a: V): V {
  const l = hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

function computeHomography(
  w: number,
  h: number,
  dst: [[number, number], [number, number], [number, number], [number, number]],
): string {
  const src: [number, number][] = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const A: number[][] = [];
  const b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i];
    const [X, Y] = dst[i];
    A.push([x, y, 1, 0, 0, 0, -X * x, -X * y]);
    b.push(X);
    A.push([0, 0, 0, x, y, 1, -Y * x, -Y * y]);
    b.push(Y);
  }
  for (let col = 0; col < 8; col++) {
    let pivot = col;
    for (let row = col + 1; row < 8; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    [A[col], A[pivot]] = [A[pivot], A[col]];
    [b[col], b[pivot]] = [b[pivot], b[col]];
    const diag = A[col][col] || 1e-12;
    for (let j = col; j < 8; j++) A[col][j] /= diag;
    b[col] /= diag;
    for (let row = 0; row < 8; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < 8; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }
  const [h0, h1, h2, h3, h4, h5, h6, h7] = b;
  const f = (n: number) => (Math.abs(n) < 1e-9 ? "0" : n.toFixed(6));
  return `matrix3d(${f(h0)},${f(h3)},0,${f(h6)},${f(h1)},${f(h4)},0,${f(h7)},0,0,1,0,${f(h2)},${f(h5)},0,1)`;
}

export function workspace({ ratio, width, height: pxHeight, cssWidth, cssHeight }: Framing) {
  const phone = ratio <= 1;
  const viewW = cssWidth ?? width;
  const viewH = cssHeight ?? pxHeight;
  const compactLandscape = !phone && viewH > 0 && viewH <= 540;
  const lens = phone ? ratio * 2.06 : Math.max(1.30, Math.min(1.90, ratio * .825));
  const distance = phone ? 33 : 32;
  const horizon = phone ? .34 : .381;
  const camHeight = ((phone ? (viewH < 680 ? .235 : .257) : compactLandscape ? .312 : .337) * distance) / lens;
  const angle = phone ? .295 : .16;
  const cx = ((phone ? .049 : compactLandscape ? .218 : .188) * ratio * distance) / lens;
  const origin: V = [cx, 0, 0];
  const axis: V = [cos(angle), sin(angle), 0];

  const position = (x: number, y: number, depth: number): V => [
    ((x - 0.5) * ratio * depth) / lens,
    depth - distance,
    camHeight + ((horizon - y) * depth) / lens,
  ];
  const project = (p: V): [number, number] => {
    const d = p[1] + distance;
    return [
      0.5 + (lens * p[0]) / (ratio * d),
      horizon + (lens * (camHeight - p[2])) / d,
    ];
  };

  // Vertex buffer: 9 floats per vertex -> px, py, pz, nx, ny, nz, u, v, material
  const vertices: number[] = [];
  function tri(
    a: V, b: V, c: V,
    na: V, nb: V, nc: V,
    ua: [number, number], ub: [number, number], uc: [number, number],
    material: number,
  ) {
    vertices.push(
      a[0], a[1], a[2], na[0], na[1], na[2], ua[0], ua[1], material,
      b[0], b[1], b[2], nb[0], nb[1], nb[2], ub[0], ub[1], material,
      c[0], c[1], c[2], nc[0], nc[1], nc[2], uc[0], uc[1], material,
    );
  }
  function quad(a: V, b: V, c: V, d: V, material: number, customN?: V) {
    const n = customN ?? norm(cross(sub(b, a), sub(c, a)));
    tri(a, b, c, n, n, n, [0, 0], [1, 0], [1, 1], material);
    tri(a, c, d, n, n, n, [0, 0], [1, 1], [0, 1], material);
  }
  const far = 85;
  quad(position(-.6, -.62, far), position(1.6, -.62, far),
    position(1.6, 1.16, far), position(-.6, 1.16, far), 10, [0, -1, 0]);
  const headHeight = phone ? Math.min(.58, ratio * 1.15) : .78;
  const headWidth = headHeight * 432 / 578 / ratio;
  const headRect = [
    (phone ? .50 : .421) - headWidth / 2,
    phone ? .145 : .055, headWidth, headHeight,
  ];

  const mx = phone ? .068 : compactLandscape ? .47 : .42;
  const shortPhone = phone && viewH < 680;
  const top = phone ? (shortPhone ? .204 : .221) : compactLandscape ? .222 : Math.max(.17, Math.min(.197, 134 / viewH));
  const depth = distance + 14;
  const screen = position(mx, top, depth);
  const yaw = phone ? -.145 : -.286;
  const screenH = (phone ? (shortPhone ? .262 : .244) : compactLandscape ? .331 : .562 - top) * depth / lens;
  const edge = ((phone ? .947 : .954) - .5) * ratio / lens;
  const screenW = (edge * depth - screen[0]) / (cos(yaw) - edge * sin(yaw));
  const right: V = [cos(yaw), sin(yaw), 0];
  const back: V = [-sin(yaw), cos(yaw), 0];
  const screenNormal: V = [-back[0], -back[1], 0];

  function panel(x: number, y: number, z: number): V {
    const p = add(add(screen, right, x), back, y);
    p[2] = z;
    return p;
  }
  function slab(x: number, y: number, z: number, w: number, l: number, h: number, material: number) {
    const a = panel(x, y, z + h),
      b = panel(x + w, y, z + h),
      c = panel(x + w, y + l, z + h),
      d = panel(x, y + l, z + h);
    const e = panel(x, y, z), f = panel(x + w, y, z), g = panel(x + w, y + l, z), k = panel(x, y + l, z);
    quad(a, b, f, e, material, screenNormal);
    quad(d, a, e, k, 4, [-right[0], -right[1], 0]);
    quad(d, c, b, a, 5, [0, 0, 1]);
    quad(b, c, g, f, 4, right);
    quad(e, f, g, k, 6, [0, 0, -1]);
    quad(c, d, k, g, 6, back);
  }

  const desk = -1.05;
  const bottom = screen[2] - screenH;
  const standCenter = screenW * 0.50;
  const standFootWorld = panel(standCenter, 1.0, desk);
  const monitorCenter = panel(screenW * 0.5, -0.2, screen[2] - screenH * 0.5);

  slab(standCenter - 3.6, -1.65, desk, 7.2, 5.8, 0.32, 3);
  slab(standCenter - 3.2, -1.35, desk + 0.32, 6.4, 5.1, 0.14, 5);
  slab(standCenter - 0.98, 1.35, desk + 0.36, 1.96, 1.05, bottom - desk + 4.8, 3);
  slab(standCenter - 2.1, 0.72, bottom + 2.2, 4.2, 1.55, 3.6, 3);

  const bezSide = 0.26, bezTop = 0.26, bezBot = 0.56;
  slab(-bezSide, 0, bottom - bezBot, screenW + bezSide * 2, 0.60, screenH + bezTop + bezBot, 3);
  slab(1.1, 0.59, bottom + 0.75, screenW - 2.2, 0.74, screenH - 1.5, 3);
  slab(-0.08, -0.04, screen[2], screenW + 0.16, 0.12, 0.08, 6);
  slab(-0.08, -0.04, bottom - 0.08, screenW + 0.16, 0.12, 0.08, 6);
  slab(-0.08, -0.04, bottom, 0.08, 0.12, screenH, 6);
  slab(screenW, -0.04, bottom, 0.08, 0.12, screenH, 6);

  quad(
    panel(0, -0.02, screen[2]),
    panel(screenW, -0.02, screen[2]),
    panel(screenW, -0.02, bottom),
    panel(0, -0.02, bottom),
    7,
    screenNormal,
  );
  slab(0.62, -0.03, bottom - 0.34, 0.22, 0.02, 0.042, 8);

  const deskThick = 1.95;
  const dBackL: V = [-82, 22, desk];
  const dBackR: V = [82, 20.5, desk];
  const dFrontR: V = [82, -13.5, desk];
  const dFrontL: V = [-82, -19.5, desk];
  quad(dBackL, dBackR, dFrontR, dFrontL, 2, [0, 0, 1]);
  const backChamL: V = [-82, 22.22, desk - 0.22];
  const backChamR: V = [82, 20.72, desk - 0.22];
  quad(dBackL, dBackR, backChamR, backChamL, 16, norm([0, 0.7, 0.72]));
  const bevFrontL: V = [-82, -19.85, desk - 0.34];
  const bevFrontR: V = [82, -13.85, desk - 0.34];
  quad(dFrontL, dFrontR, bevFrontR, bevFrontL, 16, norm([0.04, -0.78, 0.62]));
  const botFrontL: V = [-82, -19.85, desk - deskThick];
  const botFrontR: V = [82, -13.85, desk - deskThick];
  quad(bevFrontL, bevFrontR, botFrontR, botFrontL, 16, norm([0.04, -0.99, -0.08]));

  const kbToWorld = (kx: number, ky: number, kz: number): V => [
    cx + kx * axis[0] - ky * axis[1],
    kx * axis[1] + ky * axis[0],
    kz,
  ];
  const kbExit = kbToWorld(-2.2, 2.75, desk + 0.30);
  const kbOut = kbToWorld(-2.2, 4.40, desk + 0.15);
  const standIn: V = [standFootWorld[0] - 0.4, standFootWorld[1] - 0.6, desk + 0.15];
  const mid1: V = [
    kbOut[0] * 0.68 + standIn[0] * 0.32 - 0.8,
    kbOut[1] * 0.68 + standIn[1] * 0.32 + 1.1,
    desk + 0.15,
  ];
  const mid2: V = [
    kbOut[0] * 0.32 + standIn[0] * 0.68 - 0.3,
    kbOut[1] * 0.32 + standIn[1] * 0.68 + 0.7,
    desk + 0.15,
  ];
  const cableCtrl: V[] = [kbExit, kbOut, mid1, mid2, standIn];
  const cablePts: V[] = [];
  for (let i = 0; i < cableCtrl.length - 1; i++) {
    const a = cableCtrl[i], b = cableCtrl[i + 1];
    for (let k = 0; k < 3; k++) {
      const f = k / 3;
      cablePts.push([
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        a[2] + (b[2] - a[2]) * f,
      ]);
    }
  }
  cablePts.push(standIn);
  const tubeSides = 6;
  for (let i = 0; i < cablePts.length - 1; i++) {
    const p0 = cablePts[i], p1 = cablePts[i + 1];
    const dir = norm(sub(p1, p0));
    const side = norm(cross(dir, [0, 0, 1]));
    const up = norm(cross(side, dir));
    const inCoil0 = i >= 3 && i <= 7;
    const inCoil1 = i + 1 >= 3 && i + 1 <= 7;
    const r0 = inCoil0 ? 0.21 : 0.12;
    const r1 = inCoil1 ? 0.21 : 0.12;
    for (let s = 0; s < tubeSides; s++) {
      const a0 = (s / tubeSides) * PI * 2;
      const a1 = ((s + 1) / tubeSides) * PI * 2;
      const n0 = norm(add(add([0, 0, 0], side, cos(a0)), up, sin(a0)));
      const n1 = norm(add(add([0, 0, 0], side, cos(a1)), up, sin(a1)));
      const v00 = add(p0, n0, r0), v10 = add(p1, n0, r1);
      const v11 = add(p1, n1, r1), v01 = add(p0, n1, r0);
      tri(v00, v10, v11, n0, n0, n1, [i, s / tubeSides], [i + 1, s / tubeSides], [i + 1, (s + 1) / tubeSides], 14);
      tri(v00, v11, v01, n0, n1, n1, [i, s / tubeSides], [i + 1, (s + 1) / tubeSides], [i, (s + 1) / tubeSides], 14);
    }
  }

  if (!phone) {
    const lead = (u: number): V => [
      cx - 10.2 - 23 * (1-u),
      6.4 + 2.4 * sin((u-.92) * 8) + 2 * (1-u), desk + .175,
    ];
    const ring = (center: V, dir: V, radius: number, along: number, material: number) => {
      const across: V = [-dir[1], dir[0], 0];
      return (step: number) => {
        const theta = step * PI / 8;
        const n = add([0,0,sin(theta)], across, cos(theta));
        return { p: add(center, n, radius), n, uv: [along,step/16] as [number,number], material };
      };
    };
    let prev: ReturnType<typeof ring> | undefined;
    function span(next: ReturnType<typeof ring>) {
      if (prev) for (let i=0; i<16; i++) {
        const a=prev(i), b=prev(i+1), c=next(i+1), d=next(i);
        tri(a.p,b.p,c.p,a.n,b.n,c.n,a.uv,b.uv,c.uv,c.material);
        tri(a.p,c.p,d.p,a.n,c.n,d.n,a.uv,c.uv,d.uv,c.material);
      }
      prev=next;
    }
    for (let i=0; i<=48; i++) {
      const t=i/48;
      span(ring(lead(t), norm(sub(lead(t+.001),lead(t-.001))), .158, t*18, 14));
    }
    const start = lead(1), dir = norm(sub(start,lead(.999)));
    for (const [x,r,m] of [
      [0,.17,14],[.14,.23,14],[.93,.264,14],[.97,.32,17],[1.12,.32,17],
      [1.14,.31,18],[1.29,.31,18],[1.31,.32,17],[2.31,.32,17],[2.38,.26,17],
      [2.39,.15,17],[3.55,.15,17],[3.57,.155,14],[3.65,.155,14],
      [3.7,.11,17],[3.82,.16,17],[3.95,.14,17],[4.09,0,17],
    ]) {
      const c=add(start,dir,x);
      c[2]=desk+Math.min(.315,.175+.14*x);
      span(ring(c,dir,r,x,m));
    }
  }

  const monitorAt = (u: number, v: number): [number, number] =>
    project(panel(screenW * u, -0.03, screen[2] - v * screenH));

  const clip = .484 * ratio / lens;
  const visibleU = Math.min(1, (clip * depth - screen[0]) / (screenW * (right[0] - clip * right[1])));
  const btnU0 = .016 * visibleU;
  const btnV = .885;
  const button = monitorAt(btnU0, btnV);
  const pixels = (u: number, v: number): [number, number] => {
    const [x, y] = monitorAt(u, v);
    return [x * viewW, y * viewH];
  };
  const [left, center] = pixels(btnU0, btnV);
  const rightEdge = pixels(.974 * visibleU, btnV)[0];
  const enterWidth = Math.min(112, (rightEdge - left) * .35);
  const labelWidth = Math.min(rightEdge - left - enterWidth - 4, Math.max(184, Math.min(221, viewH * .254)));
  const slope = (pixels(.65, btnV)[1] - center) / (pixels(.65, btnV)[0] - left);
  const end = center + slope * labelWidth;
  const enterX = rightEdge - enterWidth;
  const enterY = center + slope * (enterX - left);
  const enterMatrix = computeHomography(112, 44, [
    [enterX, enterY-22], [rightEdge, enterY+enterWidth*slope-22],
    [rightEdge, enterY+enterWidth*slope+22], [enterX, enterY+22],
  ]);
  const undoMatrix = computeHomography(198, 44, [
    [left, center-22], [left+labelWidth, end-22], [left+labelWidth, end+22], [left, center+22],
  ]);

  function hit(x: number, y: number, eye: V = [0,-distance,camHeight]): SurfaceHit | undefined {
    const dx = ((x - 0.5) * ratio) / lens;
    const dz = (horizon - y) / lens;

    const denom = dx * back[0] + back[1];
    if (Math.abs(denom) > 1e-5) {
      const dist = (screen[0] * back[0] + depth * back[1]) / denom;
      if (dist > 0) {
        const u = ((dx * dist - screen[0]) * right[0] + (dist - depth) * right[1]) / screenW;
        const v = (screen[2] - camHeight - dz * dist) / screenH;
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
          return { surface: "glass", x: u, y: v };
        }
      }
    }

    if (Math.abs(dz) > 1e-5) {
      const plane = (screen[0]*back[0] + depth*back[1])/denom;
      const t = eye[2] / (eye[2]-camHeight-dz*plane);
      if (t > 0) {
        const a = eye[0] + (dx*plane-eye[0])*t - cx;
        const b = eye[1] + (plane-distance-eye[1])*t;
        const k = a * axis[0] + b * axis[1];
        const j = -a * axis[1] + b * axis[0];
        if (Math.abs(k) < 7.95 && Math.abs(j) < 2.85) {
          const isD = hypot(k - -3.25, j) < 0.72;
          return { surface: "key", x: k, y: j, isD };
        }
      }
    }

    if (x > (phone ? .02 : .16) && x < (phone ? .89 : .50) && y < .57) {
      return { surface: "window", x, y };
    }
    return undefined;
  }

  function cancelPose(m: Float32Array) {
    const pixel = (u: number) => {
      const [x,y,z] = panel(u * visibleU * screenW, -.03, screen[2] - btnV * screenH);
      const clip = (i: number) => x*m[i] + y*m[4+i] + z*m[8+i] + m[12+i];
      return [(1 + clip(0)/clip(3)) * viewW/2, (1 - clip(1)/clip(3)) * viewH/2];
    };
    const [x0,y0] = pixel(.5);
    const [x1,y1] = pixel(.974);
    const tilt = (y1-y0)/(x1-x0);
    const x = Math.min(viewW - 14, x1) - 112;
    return `matrix(1,${tilt},0,1,${x},${y1 + tilt*(x-x1) - 22})`;
  }

  function camera(t: number, approach: number) {
    const preArc = ease(t, 0.0, 1.51);
    const move = ease(t, 1.08, 3.96);
    const settle = ease(t, 3.5, 5.1);
    const yawMove = ease(t, 1.28, 3.68);
    const pitchMove = ease(t, 1.54, 3.88);

    const settleYaw = (1 - settle) * (phone ? -.02 : .046) * move;
    const settleDist = (1 - settle) * (phone ? 1.95 : 3.2) * move;

    const turn = phone ? .66 : .54;
    const rise = phone ? .08 : .038;
    const camYaw = (-0.64 - angle + 0.18 * preArc) * (1 - yawMove) + settleYaw + .10 * sin(PI * move) + turn * approach;
    const pitch = (0.84 + 0.17 * preArc) * (1 - pitchMove) - rise * approach;
    const roll = (0.10 - 0.14 * preArc) * (1 - move) - .028 * approach;

    const macro = phone ? 1.88 * ratio : 1.70;
    const cover = phone ? Math.max(1, 600 / 1260 / ratio) : Math.max(1, ratio / 1.6);
    const f = Math.pow(macro * (1 + (cover - 1) * (1 - preArc)), 1 - move) * Math.pow(lens, move);
    const range = Math.pow(3.75 - 0.50 * preArc, 1 - move) * Math.pow(distance + settleDist, move);

    const r: V = [cos(camYaw), -sin(camYaw), 0];
    const up: V = [sin(camYaw) * sin(pitch), cos(camYaw) * sin(pitch), cos(pitch)];
    const forward: V = [sin(camYaw) * cos(pitch), cos(camYaw) * cos(pitch), -sin(pitch)];
    const center = add(origin, axis, -3.25 * (1 - move));
    const px = (phone ? 0 : 0.14 - 0.16 * preArc) * (1 - move) + (phone ? .15 : .105) * approach;
    const py = 0.18 + (1 - 2 * horizon - 0.18) * move - (phone ? .045 : .06) * approach;
    let eye = add(
      add(add(center, forward, -range), r, (-cx * range * move) / distance),
      up,
      (camHeight * range * move) / distance,
    );
    if (approach > 0) {
      const focus = screenH * lens / (phone ? .335 : compactLandscape ? .45 : .55);
      const start: V = [0, screen[1], camHeight];
      const pivot = add(start, sub(monitorCenter, start), approach);
      eye = add(pivot, forward, -(depth + (focus - depth) * approach));
    }

    const a = add([0, 0, 0], add(add([0, 0, 0], r, cos(roll)), up, -sin(roll)), (2 * f) / ratio);
    const b = add([0, 0, 0], add(add([0, 0, 0], r, sin(roll)), up, cos(roll)), 2 * f);
    const m = new Float32Array(16);
    for (let i = 0; i < 3; i++) {
      m[i * 4] = a[i] + forward[i] * px;
      m[i * 4 + 1] = b[i] + forward[i] * py;
      m[i * 4 + 2] = forward[i] * 1.001;
      m[i * 4 + 3] = forward[i];
    }
    for (let i = 0; i < 4; i++) {
      m[12 + i] = -m[i] * eye[0] - m[i + 4] * eye[1] - m[i + 8] * eye[2];
    }
    m[14] -= 0.24;
    return { m, eye, move, arc: preArc };
  }


  return {
    camera,
    cancelPose,
    hit,
    button,
    undoMatrix,
    enterMatrix,
    visibleU,
    panelAspect: screenW * visibleU / screenH,
    compactPanel: phone || compactLandscape || viewW < 1100,
    headRect,
    vertices: new Float32Array(vertices),
    board: [cx, axis[0], axis[1]] as [number, number, number],
    foot: standFootWorld,
    monitorCenter,
    monitorNormal: screenNormal,
  };
}
