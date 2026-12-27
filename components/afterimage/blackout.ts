export const promptText = "cargo run -q --bin audit";
const cadence = [
  0, .08, .16, .25, .34, .45, .58, .66, .76, .84,
  .98, 1.08, 1.18, 1.34, 1.42, 1.52, 1.62, 1.71, 1.79,
  1.99, 2.08, 2.16, 2.27, 2.4,
];

const keyboardRows = ["1234567890-=", "qwertyuiop", "asdfghjkl:", "zxcvbnm,./", " "];
const keyPositions = [...promptText].map(letter => {
  const key = letter.toLowerCase();
  const row = keyboardRows.findIndex(keys => keys.includes(key));
  return [keyboardRows[row].indexOf(key) + [-2.75, -2.25, -2, -1.5, 2.625][row], 2-row];
});

export function keystroke(t: number) {
  const elapsed = t + 2.85;
  const next = cadence.findIndex(at => at > elapsed);
  const columns = next < 0 ? promptText.length : next;
  if (!columns) return { columns, x: 0, y: 0, travel: 0 };
  const [x, y] = keyPositions[columns-1];
  const phase = (elapsed - cadence[columns-1]) / .09;
  const travel = phase > 0 && phase < 1 ? Math.sin(Math.PI * phase) : 0;
  return { columns, x, y, travel };
}

// Original, schematic coastlines in longitude/latitude. The lights are fictional.
const coast = [
  "-168 66 -153 71 -135 68 -125 70 -106 68 -96 73 -86 69 -91 62 -96 59 -83 52 -78 59 -80 63 -69 59 -64 61 -56 51 -65 49 -55 47 -61 45 -68 45 -75 39 -81 31 -81 25 -85 30 -92 29 -98 26 -96 20 -90 19 -87 22 -86 17 -83 15 -82 10 -77 8 -80 7 -85 10 -92 15 -104 19 -111 27 -116 32 -124 40 -125 49 -134 56 -144 60 -151 59 -161 55 -154 62 -166 61",
  "-77 8 -72 12 -62 10 -51 4 -48 -1 -35 -6 -39 -17 -48 -25 -53 -33 -62 -40 -68 -54 -73 -52 -74 -42 -71 -30 -75 -16 -81 -6 -80 2",
  "-73 77 -52 83 -22 82 -16 72 -29 69 -44 60 -52 65 -56 73",
  "-82 72 -74 73 -63 65 -70 62 -77 67",
  "-114 73 -104 77 -94 75 -105 71",
  "-11 36 -7 44 -1 44 -5 49 5 52 11 55 8 58 4 59 12 66 26 71 40 68 30 64 25 60 18 58 15 55 23 55 27 60 32 64 44 67 53 68 62 72 69 69 79 73 103 77 116 73 135 72 143 71 154 71 167 68 179 67 172 61 164 59 157 51 155 57 161 62 147 59 137 56 143 48 133 42 129 41 129 35 125 34 123 40 118 38 122 30 117 24 108 21 106 17 109 12 105 9 101 14 104 2 100 6 96 17 90 22 81 13 77 7 71 21 64 25 56 26 49 30 56 23 52 17 43 12 38 21 34 29 35 36 28 36 25 41 34 44 28 47 21 40 24 36 19 39 14 45 17 39 12 41 8 44 4 42 0 37",
  "-17 15 -16 25 -6 35 10 37 12 32 20 31 26 32 33 30 35 22 44 12 51 11 48 3 42 -2 40 -12 35 -20 32 -28 26 -34 18 -35 14 -27 11 -17 12 -6 8 5 1 6 -9 5 -16 10",
  "113 -22 120 -18 126 -14 130 -11 137 -15 142 -10 146 -19 154 -27 150 -36 144 -39 135 -34 130 -31 116 -35",
  "-8 50 -4 55 -6 59 0 57 2 51",
  "-11 51 -9 55 -6 55 -6 51",
  "-25 65 -19 67 -13 65 -18 63",
  "48 -13 50 -16 46 -25 43 -23 44 -18",
  "96 5 102 1 106 -6 101 -4",
  "105 -6 114 -7 115 -9 108 -8",
  "109 2 117 6 118 1 115 -4 110 -3",
  "119 0 125 2 122 -2 123 -5 120 -4",
  "131 -2 140 -3 151 -7 150 -10 137 -7",
  "121 19 124 14 126 7 123 7 120 14",
  "130 31 138 36 141 41 145 44 143 39 141 35 131 29",
  "166 -46 173 -40 175 -35 178 -39 173 -44",
];
const hubs = [
  [-122,38],[-118,34],[-100,21],[-96,32],[-88,41],[-76,40],[-82,32],[-70,45],
  [-124,50],[-111,41],[-98,47],[-81,28],[-86,13],[-75,5],[-46,-23],[-43,-20],[-58,-34],[-71,-33],[-3,52],[3,49],[9,51],
  [14,46],[23,51],[37,56],[29,41],[-4,40],[31,30],[6,6],[32,30],[38,9],[37,-2],[17,-8],[29,-26],[47,25],
  [72,20],[77,28],[88,23],[78,12],[104,30],[116,39],[121,31],[113,23],
  [126,37],[139,36],[106,-6],[111,-7],[109,0],[101,14],[106,10],[121,15],[114,-8],[100,5],[138,36],[139,-34],[151,-33],
];

export function nightMap<T extends HTMLCanvasElement | OffscreenCanvas>(sheet: T): T {
  sheet.width = 1024;
  sheet.height = 480;
  const ink = sheet.getContext("2d", { willReadFrequently: true })!;
  const x = (lon: number) => (lon + 180) * 1024 / 360;
  const y = (lat: number) => (88 - lat) * 480 / 150;
  const land = new Path2D();
  for (const path of coast) {
    const points = path.split(" ").map(Number);
    land.moveTo(x(points[0]), y(points[1]));
    for (let i = 2; i < points.length; i += 2) land.lineTo(x(points[i]), y(points[i + 1]));
    land.closePath();
  }
  let seed = 41;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  ink.fillStyle = "#260000";
  ink.fillRect(0, 0, 1024, 480);
  ink.fillStyle = "#630000";
  for (let j = 0; j < 480; j += 5) {
    for (let i = 0; i < 1024; i += 5) ink.fillRect(i, j, 2, 2);
  }
  ink.globalCompositeOperation = "lighter";
  ink.fillStyle = "#003b00";
  for (let i = 0; i < 7200; i++) ink.fillRect(random() * 1024, random() * 480, 1.8, 1.8);
  for (const [lon, lat] of hubs) {
    const cx = x(lon), cy = y(lat);
    const light = ink.createRadialGradient(cx, cy, 0, cx, cy, 18);
    light.addColorStop(0, "#003b00");
    light.addColorStop(1, "#000000");
    ink.fillStyle = light;
    ink.fillRect(cx - 23, cy - 23, 46, 46);
    ink.strokeStyle = "#002a00";
    for (let j = 0; j < 6; j++) {
      let a = random() * Math.PI * 2, px = cx, py = cy;
      ink.beginPath();
      ink.moveTo(px, py);
      for (let k = 0; k < 11; k++) {
        a += (random() - .5) * .97;
        px += Math.cos(a) * 3.8;
        py += Math.sin(a) * 2.9;
        ink.lineTo(px, py);
      }
      ink.stroke();
    }
    ink.fillStyle = "#00d800";
    for (let i = 0; i < 82; i++) {
      const a = random() * 6.283, r = random() ** 1.4 * 32;
      ink.fillRect(cx + r * Math.cos(a), cy + .67 * r * Math.sin(a), 1.6, 1.6);
    }
  }
  ink.globalCompositeOperation = "destination-in";
  ink.fillStyle = "#000";
  ink.fill(land);
  ink.globalCompositeOperation = "destination-over";
  ink.strokeStyle = "#640000";
  ink.lineWidth = 1.9;
  ink.stroke(land);
  ink.fillRect(0, 0, sheet.width, sheet.height);
  return sheet;
}
