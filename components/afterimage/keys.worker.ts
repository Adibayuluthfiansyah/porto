import { type Playback, projector, type Textures } from "./keyboard";
import { nightMap } from "./blackout";

const atlas = nightMap(new OffscreenCanvas(1, 1)).transferToImageBitmap();
let rig: ReturnType<typeof projector> | undefined;
self.onmessage = ({ data }: { data: Playback & { canvas?: OffscreenCanvas; images?: Omit<Textures, "atlas"> } }) => {
  if (data.canvas && data.images) {
    data.canvas.addEventListener("webglcontextlost", () => self.postMessage("lost"));
    try {
      rig = projector(data.canvas, { ...data.images, atlas }, (stage) => self.postMessage(stage));
    } catch {
      self.postMessage("lost");
    } finally {
      atlas.close();
      Object.values(data.images).forEach((texture) => texture.close());
    }
    return;
  }
  rig?.update(data);
};
