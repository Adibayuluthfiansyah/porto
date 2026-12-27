import * as T from 'three';
import { pluckDuration } from '../pluck';
export async function transport(parent, {
  group,
  mesh,
  box,
  circle,
  ring,
  red,
  unlit,
  black,
  chrome,
  rubber,
  metal,
  steel,
  label,
  screw,
  cable
}, labels, yieldTask) {
  const root = group(parent, 7.25);
  const tape = metal(0x38201a, .31, .48);
  box(root, black, 0, 0, -.78, 6.16, 5.77, 1.32, .15);
  box(root, metal(0x242425, .3, .84), 0, 0, -.15, 6, 5.54, .12, .08);
  const spools = [];
  const flange = new T.Shape();
  flange.absarc(0, 0, 1.29, 0, 2 * Math.PI, false);
  for (let i = 0; i < 3; i++) {
    const start = i * Math.PI * 2 / 3 + .28,
      end = start + 1.49;
    const hole = new T.Path();
    hole.absarc(0, 0, .595, start, end, false);
    hole.absarc(0, 0, 1.127, end, start, true);
    hole.closePath();
    flange.holes.push(hole);
  }
  if (yieldTask) await yieldTask();
  const geo = new T.ExtrudeGeometry(flange, {
    depth: .023,
    bevelSize: .021,
    bevelThickness: .015,
    bevelSegments: 2,
    curveSegments: 44
  });
  for (const i of [-1, 1]) {
    if (yieldTask) await yieldTask();
    const x = i * 1.446;
    const s = group(root, x, .76);
    spools.push(s);
    circle(s, rubber, 0, 0, -.07, 1.39, .014, 88);
    circle(s, steel, 0, 0, .035, 1.29, .046, 96);
    const r = i < 0 ? 1.12 : .97;
    circle(s, tape, 0, 0, .24, r, .38, 100);
    for (let k = 0; k < 21; k++) ring(s, k % 3 === 0 ? black : tape, 0, 0, .43, r - .023 * k, .005);
    mesh(s, geo, metal(0x8f8e87, .94, .83), 0, 0, .47);
    ring(s, chrome, 0, 0, .49, 1.29, .016);
    circle(s, rubber, 0, 0, .52, .47, .12);
    ring(s, steel, 0, 0, .6, .452, .024);
    circle(s, steel, 0, 0, .61, .22, .12);
    circle(s, black, 0, 0, .68, .145, .05);
    for (let j = 0; j < 3; j++) {
      const arm = group(s);
      arm.rotation.z = j * 2 * Math.PI / 3;
      screw(arm, .34, 0, .589, .047);
      box(arm, black, .84, 0, .516, .56, .052, .012);
      box(arm, j === 1 ? red : steel, 1.1, 0, .524, .12, .053, .016);
    }
    for (let j of [-1, 1]) screw(root, 2.84 * i, j * 2.57, -.08);
    const pin = group(root, i * 2.5, -1.39);
    circle(pin, rubber, 0, 0, .19, .271, .53);
    circle(pin, chrome, 0, 0, .48, .202, .06);
    screw(pin, 0, 0, .516);
  }
  if (yieldTask) await yieldTask();
  box(root, black, 0, -1.15, .15, 2.42, .89, .59, .11);
  box(root, chrome, 0, -1.35, .46, 2.02, .24, .045, .04);
  box(root, rubber, 0, -1.32, .49, .085, .35, .04);
  label(root, 'TAPE   /   OUT', 0, -.93, .459, 1.43, .17);
  label(root, labels.history, -1.99, 2.47, -.075, 1.37, .219);
  label(root, 'MORN1NGST4R', 1.94, 2.47, -.075, 1.56, .22);
  for (let i = 0; i < 50; i++) box(root, i < 26 ? red : steel, -2.41 + i * .098, -2.22, -.067, .047, i % 5 === 0 ? .27 : .12, .045);
  const thread = [[-2.56, .76, .237], [-2.78, -1.35, .237], [-2.68, -1.61, .237], [-2.43, -1.67, .237],
    [2.43, -1.67, .237],
    [2.69, -1.59, .237],
    [2.78, -1.36, .237],
    [2.41, .77, .237]];
  for (let i = 1; i < thread.length; i++) {
    const [ax, ay] = thread[i - 1],
      [bx, by] = thread[i];
    const bar = box(root, tape, (ax + bx) / 2, (ay + by) / 2, .24, Math.hypot(bx - ax, by - ay), .027, .41);
    bar.rotation.z = Math.atan2(by - ay, bx - ax);
  }
  cable(root, red, [[-3.2, -1.7, .42], [-.02, -1.7, .515],
    [2.58, -1.7, .51],
    [3.43, -1.03, .66],
    [4.56, -.71, .65],
    [5.63, -.71, .52]], .021);
  box(root, rubber, 5.57, -.71, .515, .29, .13, .13, .04);
  box(root, chrome, 5.79, -.71, .515, .23, .12, .12, .026);
  box(root, black, 5.96, -.71, .49, .18, .22, .15, .032);
  const spark = circle(root, unlit(0xffdfbe), 0, -1.7, .54, .059, .04);
  return (phase, trace) => {
    root.visible = phase > .65 && phase < 2.66;
    const turn = phase * 6.5 + trace * .82;
    spools[0].rotation.z = turn;
    spools[1].rotation.z = turn * 1.16;
    spark.position.x = 6.2 * ((phase - .98) * 1.35) - 3.12;
  };
}
export function guitar(parent, {
  group,
  mesh,
  box,
  circle,
  ring,
  black,
  chrome,
  rubber,
  metal,
  steel,
  label,
  screw
}) {
  const root = group(parent, 16.3);
  const finish = metal(0x42140f, .68, .38),
    ivory = metal(0xd2c6a4, .34, .32);
  const outline = new T.Shape();
  outline.moveTo(-6, -2);
  outline.bezierCurveTo(-6, -4.6, -3, -5.5, -1, -4.1);
  outline.bezierCurveTo(1.7, -2.35, 3.6, -4.35, 4.72, -2.62);
  outline.bezierCurveTo(5.4, -1.7, 3.15, -1.88, 3.02, -1.01);
  outline.lineTo(3.02, 1);
  outline.bezierCurveTo(3.34, 2.48, 6.67, 1.88, 5.19, 3.27);
  outline.bezierCurveTo(3.09, 4.56, 2.21, 2.46, -.35, 3.92);
  outline.bezierCurveTo(-4.35, 6.28, -6.45, 3.63, -6, -2);
  const bodyGeo = new T.ExtrudeGeometry(outline, {
    depth: .67,
    bevelSize: .18,
    bevelThickness: .16,
    bevelSegments: 5,
    curveSegments: 30
  });
  mesh(root, bodyGeo, finish, 0, 0, -.97);
  const pick = group(root, -.35, 0);
  box(pick, rubber, 0, 0, -.025, 2.69, 3.86, .12, .13);
  box(pick, black, 0, 0, .026, 2.52, 3.77, .16, .095);
  box(pick, chrome, 0, 0, .159, 2.14, 3.06, .33, .134);
  box(pick, metal(0x252325, .56, .36), 0, 0, .276, 2.03, 2.98, .14, .084);
  for (let row of [-1, 1]) {
    box(pick, black, .509 * row, 0, .33, .986, 2.91, .116, .056);
    for (let j of [-1, 1]) screw(pick, 1.065 * j, 1.68 * row, .12, .073);
    screw(pick, 0, row * 1.68, .13, .1);
  }
  label(root, 'R I F F K E R N E L', -.3, -2.27, -.115, 2.88, .235, '#d4b994');
  box(root, black, -3.06, 0, .048, 1.02, 3.48, .358, .083);
  box(root, chrome, -3.06, 0, .21, .966, 3.31, .255, .103);
  for (let k of [-1, 1]) screw(root, -3.06, 1.46 * k, .36, .12);
  box(root, ivory, 7, 0, .06, 9.21, 2.91, .38, .067);
  box(root, metal(0x261c16, .15, .91), 7, 0, .227, 9.22, 2.8, .223, .045);
  for (let i = 0; i < 10; i++) {
    const x = 2.78 + .67 * i + .024 * i * i;
    box(root, chrome, x, 0, .37, .123, 2.8, .11, .052);
    if (i % 3 === 1) circle(root, ivory, x - .365, 0, .345, .125, .018);
  }
  for (let i = 0; i < 3; i++) {
    const knob = group(root, 1.57 + i * .95, -2.38 + .29 * i);
    circle(knob, black, 0, 0, .077, .413, .38);
    ring(knob, chrome, 0, 0, .27, .378, .039);
    circle(knob, steel, 0, 0, .29, .34, .047);
    box(knob, ivory, 0, .23, .328, .042, .14, .032);
    knob.rotation.z = .88 - i * 1.28;
  }
  const strings = [];
  for (let j = 0; j < 6; j++) {
    const y = (j - 2.5) * .46,
      r = .016 + j * .005;
    for (const row of [-1, 1]) {
      const x = -.35 + row * .509;
      circle(pick, rubber, row * .509, y, .39, .19, .04);
      circle(root, chrome, x, y, .409, .156, .055, 32);
      ring(root, steel, x, y, .439, .154, .009);
      if (row < 0) box(root, black, x, y, .444, .292, .033, .009).rotation.z = .68 + j * 1.28;
    }
    box(root, steel, -3.26, y, .395, .441, .422, .177, .044);
    box(root, chrome, -2.95, y, .446, .239, .391, .14, .052);
    circle(root, rubber, -3.31, y, .486, .089, .01);
    const geo = new T.CylinderGeometry(r, r, 14.75, 10, 108, true).rotateZ(Math.PI / 2).translate(4.095, 0, 0);
    const mat = metal(0xc6bb9e, 1, .48).clone();
    mat.uniforms.light = chrome.uniforms.light;
    mat.uniforms.nmap = chrome.uniforms.nmap;
    mat.uniforms.bend = {
      value: 0
    };
    mat.uniforms.attack = {
      value: 0
    };
    mat.uniforms.overtone = {
      value: 0
    };
    mat.vertexShader = 'uniform float bend,overtone;\n' + mat.vertexShader.replace('w=pos.xyz;', `
    float arc=clamp((position.x+3.28)/14.75,0.,1.)*3.14159;
    pos.y+=bend*sin(arc)+overtone*sin(arc*3.);
    pos.z+=overtone*sin(arc*2.);
    w=pos.xyz;`);
    mat.fragmentShader = 'uniform float attack;\n' + mat.fragmentShader.replace('vec3 N=', `
   float coils=sin(119.*q.x)*.32;
   vec3 N=`).replace('n+grain', 'n+vec3(coils,0.,0.)+grain').replace('color*depth', 'color*depth+attack*vec3(.93,.097,.015)');
    const wire = mesh(root, geo, mat, 0, y, .573);
    strings.push(wire);
  }
  return {
    strings,
    update(phase, notes, time, drive) {
      root.visible = phase > 1.32 && phase < 2.79;
      for (let i = 0; i < 6; i++) {
        const delta = time - notes[i];
        const note = delta >= 0 && delta < pluckDuration ? Math.exp(-2.65 * delta) : 0;
        const auto = Math.max(0, 1 - Math.abs(phase - 1.8 - i * .026) * 14);
        const u = strings[i].material.uniforms;
        u.attack.value = note * (drive ? 2 : .78) + auto * .56;
        u.bend.value = note * Math.cos(delta * (55 - 5 * i)) * .24 + auto * .16;
        u.overtone.value = note * note * Math.cos(delta * 67) * .085;
      }
    }
  };
}
