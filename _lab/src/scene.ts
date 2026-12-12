import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import RAPIER from '@dimforge/rapier3d-compat';
import { front, back } from './pass';

export async function mount(host: HTMLElement, onFlip: () => void, onFail: () => void) {
  const canvas = document.createElement('canvas');
  if (!canvas.getContext('webgl2', { alpha: true, antialias: true })) throw Error('WebGL2 unavailable');
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(2, Math.max(1.7, window.devicePixelRatio || 1)));
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(26, 1, 0.1, 50);
  const model = (await new GLTFLoader().loadAsync('/assets/lab/secora.glb')).scene;
  const lit = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environment = lit.fromScene(room, 0.03).texture;
  scene.environmentIntensity = 0.82;
  lit.dispose();
  room.dispose();
  const key = new T.DirectionalLight(0xfffaff, 1.85);
  key.position.set(3, 6, 7);
  scene.add(key, new T.HemisphereLight(0xffffff, 0xadc2fe, 1.15));
  const hinge = new T.Group();
  scene.add(hinge);
  hinge.position.set(0, 1.968, 0);
  hinge.add(model);
  model.position.y = -1.968;
  const textures = [front, back].map((image, i) => {
    const texture = new T.CanvasTexture(image);
    texture.colorSpace = T.SRGBColorSpace;
    texture.minFilter = T.LinearFilter;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const mat = new T.MeshBasicMaterial({ map: texture });
    const print = new T.Mesh(new T.PlaneGeometry(2.052, 3.078), mat);
    print.position.set(0, 0, i ? -0.054 : 0.054);
    print.rotation.y = i * Math.PI;
    model.add(print);
    return texture;
  });
  const foil = new T.Mesh(
    new T.CircleGeometry(0.119, 40),
    new T.MeshPhysicalMaterial({
      color: 0xd9e8ff,
      metalness: 0.56,
      roughness: 0.19,
      clearcoat: 1,
      iridescence: 1,
      iridescenceIOR: 1.6,
      transparent: true,
      opacity: 0.44,
    }),
  );
  foil.position.set(0.12, -1.226, 0.056);
  model.add(foil);
  const weave = document.createElement('canvas');
  weave.width = 128;
  weave.height = 128;
  const c = weave.getContext('2d')!;
  c.fillStyle = '#203dc6';
  c.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    c.fillStyle = '#ffffff27';
    c.fillRect(0, y, 128, 2);
  }
  for (let x = 2; x < 128; x += 6) {
    c.fillStyle = '#07197944';
    c.fillRect(x, 0, 2, 128);
  }
  for (const x of [3, 120]) {
    c.fillStyle = '#fff3';
    c.fillRect(x, 0, 4, 128);
  }
  const cloth = new T.CanvasTexture(weave);
  cloth.colorSpace = T.SRGBColorSpace;
  cloth.wrapT = T.RepeatWrapping;
  cloth.repeat.set(1, 4);
  const strap = new T.Mesh(new T.BoxGeometry(0.241, 1.5, 0.04), new T.MeshBasicMaterial({ map: cloth }));
  strap.position.set(0, 2.704, 0);
  scene.add(strap);
  // A fixed pin and dynamic card form a pendulum. The face can rotate on its own swivel.
  const R = RAPIER;
  await R.init();
  const world = new R.World({ x: 0, y: -22, z: 0 });
  world.timestep = 1 / 90;
  const pin = world.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(0, 1.968, 0));
  const body = world.createRigidBody(
    R.RigidBodyDesc.dynamic().enabledRotations(false, false, true).setAngularDamping(2.55),
  );
  world.createCollider(R.ColliderDesc.cuboid(1.06, 1.59, 0.05), body);
  world.createImpulseJoint(
    R.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: 1.968, z: 0 }),
    pin,
    body,
    true,
  );
  let drag: { x: number; y: number; angle: number; id: number; moved: boolean } | undefined;
  let target = 0,
    angle = 0,
    tilt = 0,
    side = 0,
    raf = 0,
    last = 0,
    rest = 0,
    active = true,
    viewHeight = 4.55,
    loss = false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const bodyAngle = () => {
    const q = body.rotation();
    return 2 * Math.atan2(q.z, q.w);
  };
  function draw(t: number) {
    raf = 0;
    if (!active || loss) return;
    const dt = Math.min(0.045, Math.max(0, (t - last) / 1000));
    last = t;
    rest += dt;
    const alpha = 1 - Math.exp(-dt * 10);
    if (motion.matches) {
      angle = target;
      side = tilt = 0;
    } else {
      angle += (target - angle) * alpha;
      if (!drag) {
        tilt *= 1 - alpha;
        side *= 1 - alpha;
      }
      while (rest >= world.timestep) {
        if (drag) {
          const speed = Math.max(-4, Math.min(4, (drag.angle - bodyAngle()) * 17));
          body.setAngvel({ x: 0, y: 0, z: speed }, true);
        }
        world.step();
        rest -= world.timestep;
      }
    }
    hinge.rotation.order = 'ZXY';
    hinge.rotation.set(
      tilt,
      angle + side,
      (motion.matches ? 0 : bodyAngle()) + 0.066 * (1 - angle / Math.PI),
    );
    renderer.render(scene, camera);
    if (
      !motion.matches &&
      (drag ||
        Math.abs(angle - target) + Math.abs(side) + Math.abs(tilt) > 0.0005 ||
        Math.abs(body.angvel().z) + Math.abs(bodyAngle()) > 0.002)
    )
      wake();
  }
  function wake() {
    if (!raf && active && !loss) raf = requestAnimationFrame(draw);
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    viewHeight = Math.max(4.52, (3.26 * h) / w);
    camera.aspect = w / h;
    camera.position.set(0, 0.28, viewHeight / (2 * Math.tan((13 * Math.PI) / 180)));
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    wake();
  }
  const dimensions = new ResizeObserver(resize);
  dimensions.observe(host);
  const visibility = new IntersectionObserver(([e]) => {
    active = e.isIntersecting;
    if (active) wake();
  });
  visibility.observe(host);
  canvas.className = 'webgl';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.onpointerdown = (e) => {
    if (drag || e.button !== 0) return;
    const box = canvas.getBoundingClientRect();
    const pos = new T.Vector2(
      ((e.clientX - box.left) / box.width) * 2 - 1,
      1 - 2 * ((e.clientY - box.top) / box.height),
    );
    const ray = new T.Raycaster();
    ray.setFromCamera(pos, camera);
    if (!ray.intersectObject(model, true).length) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, angle: bodyAngle(), moved: false };
    canvas.setPointerCapture(e.pointerId);
    wake();
  };
  canvas.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const x = e.clientX - drag.x,
      y = e.clientY - drag.y;
    if (Math.hypot(x, y) > 5) drag.moved = true;
    drag.angle = Math.max(-0.55, Math.min(0.55, (x * viewHeight) / canvas.clientHeight / 2.5));
    side = Math.max(-0.65, Math.min(0.65, x * 0.005));
    tilt = Math.max(-0.24, Math.min(0.24, -y * 0.003));
    wake();
  };
  function release(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const tap = !drag.moved && e.type === 'pointerup';
    drag = undefined;
    if (tap) onFlip();
    wake();
  }
  canvas.onpointerup = canvas.onlostpointercapture = canvas.onpointercancel = release;
  canvas.addEventListener('webglcontextlost', () => {
    loss = true;
    canvas.remove();
    onFail();
  });
  motion.addEventListener('change', wake);
  host.append(canvas);
  resize();
  host.classList.add('ready');
  if (!motion.matches) body.setAngvel({ x: 0, y: 0, z: 0.43 }, true);
  return (flip: boolean) => {
    textures.forEach((t) => (t.needsUpdate = true));
    target = flip ? Math.PI : 0;
    resize();
    wake();
  };
}
