// core-vfx is r3f-vfx's React-free engine, so the bundle skips React and react-three-fiber.
import { VFXParticleSystem, Lighting } from 'core-vfx';
import { WebGPURenderer, OrthographicCamera, Scene, Shape, ShapeGeometry } from 'three/webgpu';

export async function createSparks(width, height) {
  // Use the library's WebGL2 backend for the small, bounded mobile particle pool.
  const renderer = new WebGPURenderer({ alpha: true, forceWebGL: true });
  renderer.setSize(width, height, false);
  await renderer.init();
  const scene = new Scene();
  const camera = new OrthographicCamera(-width / 2, width / 2, height / 2, -height / 2, 1, 200);
  camera.position.z = 100;
  const star = new Shape();
  star.moveTo(0, 0.65);
  for (let i = 1; i <= 8; i++) {
    const angle = i * Math.PI / 4;
    const r = i % 2 ? 0.16 : 0.65;
    star.lineTo(Math.sin(angle) * r * 0.75, Math.cos(angle) * r);
  }
  const sparks = new VFXParticleSystem(renderer, {
    maxParticles: 240, autoStart: false, geometry: new ShapeGeometry(star),
    lighting: Lighting.BASIC, depthTest: false,
    colorStart: ['#ffde69', '#fff5cb', '#80ffe4', '#ff9b7e'],
    size: [5, 18], fadeSize: [1, 0.2], fadeOpacity: [1, 0],
    lifetime: [0.65, 1.55], speed: [110, 470],
    direction: [[-1, 1], [-0.45, 1], [0, 0]], gravity: [0, -280, 0],
    rotationSpeed: [[0, 0], [0, 0], [-3, 3]]
  });
  await sparks.init();
  scene.add(sparks.renderObject);
  renderer.render(scene, camera);
  return {
    canvas: renderer.domElement,
    burst(x, y, count) {
      sparks.spawn(x - width / 2, height / 2 - y, 0, count);
    },
    async draw(dt) {
      await sparks.update(dt);
      renderer.render(scene, camera);
    },
    clear() {
      sparks.clear();
    }
  };
}
