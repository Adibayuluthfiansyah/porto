import { press } from './press';
import { irisVertex, irisFragment } from './shaders';
import * as T from 'three';
const mix = t => Math.max(0, Math.min(1, t));
const smooth = t => mix(t) ** 2 * (3 - 2 * mix(t));
export function darkroom(parent, pic, guitar, kit, fonts, labels, exhibition = false) {
  const {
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
  texture,
  surface
} = kit;
  function inscription(parent, str, r, theta, step) {
    for (let i = 0; i < str.length; i++) {
      if (str[i] === ' ') continue;
      const a = theta - (i - str.length * .5) * step;
      label(parent, str[i], r * Math.cos(a), r * Math.sin(a), .93, .114, .186).rotation.z = a - Math.PI / 2;
    }
  }
  function lens(parent) {
    const g = group(parent, 31.3);
    const inner = metal(0x161616, .42, .67);
    box(g, black, 0, 0, -.75, 8, 6.18, 1.56, .28);
    box(g, rubber, 0, 0, -.02, 7.87, 5.93, .13, .18);
    box(g, steel, -3.43, .14, .11, .86, 4.95, .3, .11);
    box(g, black, -3.38, .14, .21, .69, 4.8, .22, .073);
    box(g, steel, 3.43, .14, .11, .87, 4.95, .3, .11);
    for (let i of [-1, 1]) for (let j of [-1, 1]) screw(g, 3.64 * i, j * 2.69, .07);
    circle(g, rubber, 0, 0, .27, 2.93, .53, 112);
    circle(g, steel, 0, 0, .52, 2.81, .36, 112);
    const rotor = group(g);
    const flash = box(g,unlit(0xffedcd),3.43,1.4,.28,.44,1.65,.1,.05);
    circle(g, black, 0, 0, .76, 2.73, .3, 144);
    ring(g, red, 0, 0, .61, 2.824, .024);
    for (let i = 0; i < 9; i++) ring(g, i % 2 ? inner : steel, 0, 0, .935, 1.83 + i * .055, .021);
    ring(g, chrome, 0, 0, .892, 2.704, .041);
    const tickGeo = new T.BoxGeometry(.021, .128, .19);
    const marks = new T.InstancedMesh(tickGeo, steel, 160);
    const tmp = new T.Object3D();
    for (let i = 0; i < 160; i++) {
      const a = i / 160 * Math.PI * 2;
      tmp.position.set(Math.cos(a) * 2.81, Math.sin(a) * 2.81, .703);
      tmp.rotation.z = a;
      tmp.updateMatrix();
      marks.setMatrixAt(i, tmp.matrix);
    }
    rotor.add(marks);
    inscription(rotor, 'P O S E S T R I P', 2.48, 1.68, .086);
    inscription(rotor, 'MORN1NGST4R', 2.47, -1.56, .073);
    for (let x of [-1, 1]) circle(rotor, x < 0 ? red : steel, x * 2.48, 0, .935, .093, .03);
    const iris = new T.ShaderMaterial({
      uniforms: {
        hole: {
          value: .64
        },
        rotation: {
          value: 0
        }
      },
      vertexShader: irisVertex,
      fragmentShader: irisFragment
    });
    surface(g, iris, 0, 0, .943, 3.64, 3.64);
    return (p, shoot) => {
      g.visible = p > 2.23 && p < 3.92;
      const a = smooth((p - 2.39) * 1.74);
      flash.material.color.setScalar(.05+.85*shoot**4);
      rotor.rotation.z = (1 - a) * 2.12 + shoot * .37;
      iris.uniforms.rotation.value = 3 * a - 1.7 * shoot;
      iris.uniforms.hole.value = .66 - .53 * Math.sin(a * Math.PI) - .62 * shoot;
    };
  }
  function strip(parent, portrait, guitar) {
    const strip = group(parent, 32.55, 2.93, 1.32);
    box(strip, rubber, 0, 0, -.46, 2.45, .38, 1.42, .08);
    box(strip, steel, 0, -.15, .19, 2.28, .074, .12, .022);
    box(strip, black, 0, -.21, .07, 2.12, .06, .18);
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 1600;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e5e0cf';
    ctx.fillRect(0, 0, 512, 1600);
    ctx.fillStyle = '#080908';
    for (let i = 0; i < 3; i++) ctx.fillRect(24, 26 + 478 * i, 464, 450);
    ctx.drawImage(portrait, 0, 44, 432, 420, 24, 26, 464, 450);
    ctx.drawImage(portrait, 72, 82, 300, 292, 24, 504, 464, 450);
    ctx.drawImage(portrait, 132, 102, 206, 200, 24, 982, 464, 450);
    ctx.font = '72px ' + fonts.bar;
    ctx.fillText('MORN1NGST4R', 31, 1530);
    ctx.font = '21px ' + fonts.jet;
    ctx.fillText('PONTIANAK     /     POSESTRIP', 33, 1570);
    const geom = new T.PlaneGeometry(2.01, 6.28, 2, 40);
    const attr = geom.attributes.position;
    const mat = new T.MeshBasicMaterial({
      map: texture(c),
      side: T.DoubleSide
    });
    const print = mesh(strip, geom, mat);
    print.frustumCulled = false;
    let previous = -1, guitarPrinted = false;
    return (p, exposure) => {
      const slide = Math.max(smooth((p - 3.01) * 4), exposure);
      strip.visible = p > 2.23 && p < 3.92;
      print.visible = slide > .001;
      if (!guitarPrinted && guitar.complete && guitar.naturalWidth) {
        ctx.drawImage(guitar, 275, 0, 965, 937, 24, 504, 464, 450);
        mat.map.needsUpdate = true;
        guitarPrinted = true;
      }
      if (!strip.visible || previous === slide) return;
      previous = slide;
      const feed = 6.28 * slide;
      const flex = Math.sin(slide * Math.PI);
      for (let i = 0; i < attr.count; i++) {
        const length = Math.max(0, feed - geom.attributes.uv.getY(i) * 6.28);
        const curl = length * (.08 + .07 * flex);
        attr.setXYZ(i, (geom.attributes.uv.getX(i) - .5) * 2.01 - .016 * length ** 2,
          -.2 - length * .975, .12 * Math.sin(length * 1.35) + curl * curl);
      }
      attr.needsUpdate = true;
      mat.color.setScalar(.62 + .38 * smooth(slide * 1.3));
    };
  }
  function envelope(parent) {
    const g = group(parent, 49.14, -.5, .08);
    const fold = (parent, points, ink, z) => {
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(points.flatMap(([x, y]) => [x, y, 0]), 3));
      geo.computeVertexNormals();
      const mat = metal(ink, .08, .68).clone();
      mat.side = T.DoubleSide;
      mat.uniforms.nmap = steel.uniforms.nmap;
      mat.uniforms.light = steel.uniforms.light;
      return mesh(parent, geo, mat, 0, 0, z);
    };
    const h = 1.6,
      w = 2.9;
    box(g, metal(0x641711, .06, .8), 0, 0, -.045, 2 * w, 2 * h, .036);
    const lid = group(g, 0, h, -.015);
    fold(lid, [[-w, 0], [w, 0],
    [0, 1.99]], 0xa12913, 0);
    const sealMark = label(g, 'INV-DEMO-0042', 0, .81, .16, 2.56, .32, '#fff2db');
    const page = group(g, 0, 0, .018);
    const c = document.createElement('canvas');
    c.width = 1152;
    c.height = 700;
    const ctx = c.getContext('2d');
    const paper = ctx.createLinearGradient(0, 0, 60, 700);
    paper.addColorStop(0, '#efebde');
    paper.addColorStop(.65, '#c5bfae');
    paper.addColorStop(1, '#392017');
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1152, 700);
    ctx.fillStyle = '#221d18';
    ctx.font = '39px ' + fonts.jet;
    ctx.fillText(labels.invoice, 56, 78);
    ctx.fillRect(56, 114, 1040, 3);
    ctx.font = '126px ' + fonts.bar;
    ctx.fillText(labels.web, 52, 254);
    ctx.font = '46px ' + fonts.host;
    ctx.fillText(labels.design, 56, 350);
    ctx.font = '38px ' + fonts.jet;
    ctx.fillText(labels.attachment, 56, 450);
    surface(page, new T.MeshBasicMaterial({
      map: texture(c)
    }), 0, 0, 0, 5, 3.04);
    fold(g, [[-w, -h],
    [.36, -.2], [-w, h]], 0xc3351c, .053);
    fold(g, [[w, -h], [w, h], [-.36, -.2]], 0x952113, .056);
    fold(g, [[-w, -h], [w, -h],
    [0, .14]], 0xda432b, .067);
    label(g, 'o7ong    /    PDF', 0, -1.01, .081, 2.56, .276, '#fff2db');
    return (p, attach) => {
      g.visible = p > 4.08 && p < 5.82;
      g.position.y = -.59 - 8 * (1 - smooth((p - 4.05) * 2.27) + smooth((p - 5.31) * 2.38)) + .57 * attach;
      g.rotation.z = -.085 + .29 * (1 - smooth((p - 4.53) * 2.2)) + .077 * attach;
      const amount = smooth(attach * 1.66);
      page.position.y = 1.96 * (1 - amount);
      page.rotation.z = .038 * (1 - amount);
      const seal = smooth((attach - .53) * 2.14);
      lid.rotation.x = seal * (Math.PI - .018);
      lid.position.z = -.015 + .117 * seal;
      sealMark.material.opacity = smooth((seal - .92) / .08);
    };
  }
  function sheet() {
    const c = document.createElement('canvas');
    c.width = 1400;
    c.height = 868;
    const g = c.getContext('2d');
    g.fillStyle = '#dedbcf';
    g.fillRect(0, 0, c.width, c.height);
    function print(x, y, t, size = 36, color = '#1b1d1a', font = fonts.jet) {
      g.fillStyle = color;
      g.font = size + 'px ' + font;
      g.fillText(t, x, y);
    }
    print(70, 94, labels.letter);
    g.fillStyle = '#222';
    g.fillRect(70, 143, 1260, 3);
    print(61, 347, labels.meeting, 152, '#191a19', fonts.bar);
    print(70, 448, labels.synthetic, 49, '#191a19', fonts.host);
    print(70, 662, labels.incoming, 43);
    print(70, 754, labels.archive);
    for (let i = 0; i < 154; i++) {
      g.fillStyle = '#4b4944';
      g.fillRect(930 + i * 2.42, 55, i * 31 % 11 * .28, 48);
    }
    return texture(c);
  }
  function printBed(root, x) {
    const g = group(root, x);
    box(g, metal(0x191b19, .42, .65), 0, 0, -.57, 8.48, 6.7, 1.2, .13);
    box(g, rubber, 0, 0, .017, 7.92, 5.47, .13, .11);
    box(g, unlit(0xfff1d8), 0, 0, .12, 7.54, 5.19, .079, .042);
    box(g, black, 0, 0, .19, 7.82, 5.35, .04);
    for (let i = 0; i < 22; i++) for (let side of [-1, 1]) box(g, unlit(0xf5dbb7), -3.5 + i * .332, 2.43 * side, .22, .186, .157, .04, .018);
    surface(g, new T.MeshBasicMaterial({
      map: sheet()
    }), 0, 0, .252, 7.1, 4.4);
    const scan = group(g,0,0,.38);
    box(scan,red,0,0,0,.026,4.47,.016);
    box(scan,steel,0,2.51,0,.43,.21,.14,.035);
    if(exhibition) {
      for(const side of [-1,1]) {
        box(g,steel,side*4.37,0,-.46,.36,6.74,.8,.04);
        for(let i=0;i<5;i++) box(g,metal(0xb7a071,.05,.86),side*(3.6+i*.092),.06*i,-.69-i*.052,2.27,5.9,.038);
      }
    }
    const stamp = group(g, 1.64, -1, .27);
    const hue = 0xae2618;
    label(stamp, labels.filed, 0, 0, .018, 2.1, .44, '#ac2918');
    label(stamp, 'ARS-0042', 0, -.58, .018, 1.58, .31, '#822414');
    const ink = unlit(hue);
    for (const n of [-1, 1]) {
      box(stamp, ink, 0, .35 * n, .01, 2.55, .036, .029);
      box(stamp, ink, 1.26 * n, 0, .01, .036, .7, .029);
      box(g, steel, n * 4.06, 0, .102, .19, 5.63, .12, .03);
      for (let j of [-1, 1]) screw(g, n * 3.95, j * 3, .054);
    }
    stamp.rotation.z = .144;
    return (p, active) => {
      g.visible = Math.abs(p - 4) < .93;
      scan.visible = active < .8 && (exhibition || active > 0);
      scan.position.x = -3.51 + 7.02 * smooth(active / .8);
      stamp.visible = active >= .8;
      const impact = Math.sin(Math.PI * smooth((active - .8) * 5));
      stamp.scale.setScalar(1 + .065 * impact);
      g.position.y = -.039 * impact;
    };
  }
  function portraitPanel(root, pic) {
    const g = group(root, 57.67);
    const tx = new T.Texture(pic);
    tx.colorSpace = T.SRGBColorSpace;
    tx.needsUpdate = true;
    const mat = new T.ShaderMaterial({
      uniforms: { portrait: { value: tx }, exposure: { value: 0 } },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: `
        varying vec2 coord;
        void main() {
          coord = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        }`,
      fragmentShader: `
        varying vec2 coord;
        uniform sampler2D portrait;
        uniform float exposure;
        void main() {
          vec4 pic = texture2D(portrait,coord);
          float feather = smoothstep(.008,.225,coord.y) * smoothstep(0.,.18,coord.x);
          float silhouette = texture2D(portrait,coord + vec2(.008,.006)).a;
          float rim = max(0., pic.a-silhouette) * smoothstep(.19,.52,coord.y);
          vec3 reflected = vec3(.036,.006,.002) * (rim + .24*smoothstep(.53,.92,coord.x));
          gl_FragColor = vec4(pic.rgb+reflected, pic.a*feather*exposure);
          #include <colorspace_fragment>
        }`
    });
    const portrait = surface(g, mat, 0, -.32, .02, 6.05, 6.05 * 578 / 432);
    portrait.renderOrder = 3;
    return p => {
      g.visible = p > 5.4 && p < 6.46;
      const enter = smooth((p - 5.4) / .52);
      const exit = smooth((p - 6) / .46);
      g.position.y = 2.15 * exit - .55 * (1 - enter);
      g.rotation.y = -.08 * (1 - enter);
      mat.uniforms.exposure.value = enter * (1 - exit);
    };
  }
  const glass = lens(parent);
  const bed = printBed(parent, 40.63);
  const bill = exhibition ? press(parent, kit, fonts, labels) : envelope(parent);
  const reveal = exhibition ? null : portraitPanel(parent, pic);
  const film = strip(parent, pic, guitar);
  return (p, shot, letter, invoice) => {
    const blink = Math.sin(Math.PI * smooth((p - 2.74) * 3.84));
    glass(p, Math.max(blink, Math.sin(Math.PI * smooth(shot * 2))));
    film(p, smooth((shot - .33) * 1.5));
    bed(p, exhibition ? letter : Math.max(letter, smooth((p - 4.04) * 4)));
    bill(p, Math.max(invoice, smooth((p - 5.04) * 3.3)));
    reveal?.(p);
  };
}
