import * as T from 'three';
import { orbitFragment } from './planet';

export function orbit(scene) {
  const uniforms = {
    arrival: { value: 0 },
    viewport: { value: new T.Vector2() },
    narrow: { value: 0 },
  };
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      varying vec2 screen;
      void main() {
        screen = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: orbitFragment,
  });
  const disc = new T.Mesh(new T.PlaneGeometry(2, 2), material);
  disc.frustumCulled = false;
  disc.renderOrder = 2;
  scene.add(disc);
  return (phase, width, height, stacked) => {
    disc.visible = phase > 5.49;
    uniforms.arrival.value = phase - 6;
    uniforms.narrow.value = stacked ? 1 : 0;
    uniforms.viewport.value.set(width, height);
  };
}
