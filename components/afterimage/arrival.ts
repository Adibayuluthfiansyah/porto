import { chapters } from "./demo";

const snapshotKey = "afterimage:scene";
export const openingLimit = .002;

// Run during HTML parsing, before the keyboard poster can paint. Client-side
// mounts use the router's entry instead of the document's navigation type.
export const arrivalScript = `(() => {
  const root = document.currentScript.closest('#home');
  const entry = history.state;
  const type = performance.getEntriesByType('navigation')[0]?.type;
  const saved = type === 'reload' || type === 'back_forward' ? entry?.afterimage : undefined;
  const hash = location.hash;
  const anchored = ${JSON.stringify([...chapters.map(c => c.anchor), "profil", "kontak"])}.includes(hash.slice(1));
  const position = Number.isFinite(saved) && saved >= 0 && saved <= 7
    ? (saved <= ${openingLimit} ? 0 : saved) : undefined;
  const off = !!entry?.motionOff || matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)').matches;
  const away = position === undefined ? anchored : position > 0;
  root.dataset.arrival = off ? 'still' : away ? 'scene' : 'opening';
  if (away && entry?.line02) root.dataset.priorLine = '';
  if (position !== undefined) root.dataset.resume = position;
  if (!off) root.classList.add('staged');
  try {
    const key = '${snapshotKey}';
    const value = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (!off && position > 0 && value) {
      const frame = JSON.parse(value);
      if (frame.path === location.pathname && frame.position === position &&
          frame.previous === entry.line02 && /^data:image\\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(frame.image)) {
        root.style.setProperty('--prior-frame','url("'+frame.image+'")');
        if (frame.width === innerWidth && frame.height === innerHeight &&
            Number.isFinite(frame.creedHeight) && frame.creedHeight > 0) {
          root.style.setProperty('--prior-creed-height',frame.creedHeight+'px');
        }
        root.dataset.frame = '';
      }
    }
  } catch {}
})();`;

// Read only the site's WebGL canvas, once on departure. No DOM or device capture.
export function keepFrame(canvas: HTMLCanvasElement, position: number, previous: boolean, creedHeight: number) {
  try {
    const image = canvas.toDataURL("image/jpeg", .89);
    if (image.length < 1500000) {
      sessionStorage.setItem(snapshotKey, JSON.stringify({
        path: location.pathname, position, previous, image, width: innerWidth, height: innerHeight, creedHeight,
      }));
    }
  } catch {
    // Storage or canvas readback may be disabled.
  }
}
