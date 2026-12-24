import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildProceduralTooth } from './buildProceduralTooth';
import { HERO_TOOTH_STATE, toothState } from './toothState';

export interface ToothSceneOptions {
  canvas: HTMLCanvasElement;
  glowElement: HTMLElement | null;
  reducedMotion?: boolean;
}

export interface ToothSceneController {
  dispose: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function disposeMaterial(material: THREE.Material): void {
  const record = material as unknown as Record<string, unknown>;
  for (const value of Object.values(record)) {
    if (value && typeof value === 'object' && 'isTexture' in value) {
      (value as THREE.Texture).dispose();
    }
  }
  material.dispose();
}

function disposeObject3D(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach(disposeMaterial);
      } else if (child.material) {
        disposeMaterial(child.material);
      }
    }
  });
}

function computeResponsiveLaneScale(viewportWidth: number): number {
  if (viewportWidth <= 0) {
    return 1;
  }
  const containerWidth = Math.min(viewportWidth * 0.94, 1280);
  return Math.min((containerWidth / viewportWidth) * 1.08, 1);
}

export function createToothScene(options: ToothSceneOptions): ToothSceneController {
  const { canvas, glowElement, reducedMotion = false } = options;

  let isDisposed = false;
  let rafId = 0;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
  scene.environment = envRenderTarget.texture;
  roomEnv.dispose();

  const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#DCE4FF', 0.95);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.0);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#8FA5FF', 1.85);
  rimLight.position.set(-5, 3, -4);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight('#EEF2FF', 0.65);
  fillLight.position.set(0, -3, 3);
  scene.add(fillLight);

  let viewportWidth = Math.max(canvas.clientWidth || window.innerWidth, 1);
  let viewportHeight = Math.max(canvas.clientHeight || window.innerHeight, 1);

  const camera = new THREE.PerspectiveCamera(32, viewportWidth / viewportHeight, 0.1, 40);
  camera.position.set(0, 0.2, 8.2);
  renderer.setSize(viewportWidth, viewportHeight, false);

  const toothPivot = new THREE.Group();
  toothPivot.name = 'toothPivot';
  scene.add(toothPivot);

  const rig = buildProceduralTooth();
  toothPivot.add(rig.root);

  // Track active crown materials (supports both procedural and upgraded GLB meshes)
  const crownMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [
    { material: rig.enamelMaterial, baseOpacity: 1.0 },
  ];
  const implantMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [
    { material: rig.titaniumMaterial, baseOpacity: 1.0 },
  ];
  let activeImplantGroup: THREE.Object3D = rig.implantGroup;
  let glbHasImplant = false;

  // Attempt optional GLB upgrade; silently keep procedural tooth on 404 or parse fallback
  const gltfLoader = new GLTFLoader();
  void gltfLoader
    .loadAsync('/models/tooth.glb')
    .then((gltf) => {
      if (isDisposed) {
        disposeObject3D(gltf.scene);
        return;
      }

      const glbRoot = gltf.scene;
      glbRoot.name = 'glbTooth';

      // Normalize GLB height to ~2.2 world units centered at origin
      const box = new THREE.Box3().setFromObject(glbRoot);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      if (size.y > 0) {
        const scaleFactor = 2.2 / size.y;
        glbRoot.scale.setScalar(scaleFactor);
        glbRoot.position.set(
          -center.x * scaleFactor,
          -center.y * scaleFactor,
          -center.z * scaleFactor,
        );
      }

      let detectedImplantNode: THREE.Object3D | null = null;
      const nextCrownMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [];
      const nextImplantMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [];

      glbRoot.traverse((node) => {
        if (/implant|screw|abutment/i.test(node.name) && !detectedImplantNode) {
          detectedImplantNode = node;
          glbHasImplant = true;
        }

        if (node instanceof THREE.Mesh && node.material) {
          const isImplantPart =
            /implant|screw|abutment|titanium/i.test(node.name) ||
            (detectedImplantNode !== null &&
              (node === detectedImplantNode ||
                detectedImplantNode.getObjectById(node.id) !== undefined));

          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.forEach((mat) => {
            const baseOpacity = typeof mat.opacity === 'number' ? mat.opacity : 1.0;
            mat.transparent = true;

            if (!isImplantPart && mat instanceof THREE.MeshStandardMaterial) {
              mat.envMapIntensity = Math.max(mat.envMapIntensity, 1.0);
              mat.needsUpdate = true;
            }

            if (isImplantPart) {
              nextImplantMaterials.push({ material: mat, baseOpacity });
            } else {
              nextCrownMaterials.push({ material: mat, baseOpacity });
            }
          });
        }
      });

      // Swap out procedural crown cleanly
      rig.root.remove(rig.crownGroup);
      disposeObject3D(rig.crownGroup);

      crownMaterials.length = 0;
      crownMaterials.push(...nextCrownMaterials);

      if (glbHasImplant && detectedImplantNode) {
        rig.root.remove(rig.implantGroup);
        disposeObject3D(rig.implantGroup);
        activeImplantGroup = detectedImplantNode;
        implantMaterials.length = 0;
        implantMaterials.push(...nextImplantMaterials);
      }

      rig.root.add(glbRoot);
    })
    .catch(() => {
      // Expected during prototype when public/models/tooth.glb is absent; keep procedural rig.
    });

  const handleResize = () => {
    if (isDisposed) {
      return;
    }
    viewportWidth = Math.max(canvas.clientWidth || window.innerWidth, 1);
    viewportHeight = Math.max(canvas.clientHeight || window.innerHeight, 1);
    camera.aspect = viewportWidth / viewportHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(viewportWidth, viewportHeight, false);
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(canvas);
  }
  window.addEventListener('resize', handleResize);

  // Initialize current damped values directly from initial/hero state
  let currentTargetX = toothState.targetX ?? HERO_TOOTH_STATE.targetX;
  let currentTargetY = toothState.targetY ?? HERO_TOOTH_STATE.targetY;
  let currentScale = toothState.scale ?? HERO_TOOTH_STATE.scale;
  let currentRotX = toothState.rotX ?? HERO_TOOTH_STATE.rotX;
  let currentRotY = toothState.rotY ?? HERO_TOOTH_STATE.rotY;
  let currentRotZ = toothState.rotZ ?? HERO_TOOTH_STATE.rotZ;
  let currentImplantOffset = toothState.implantOffset ?? HERO_TOOTH_STATE.implantOffset;
  let currentOpacity = toothState.opacity ?? HERO_TOOTH_STATE.opacity;
  let currentGlowOpacity = toothState.glowOpacity ?? HERO_TOOTH_STATE.glowOpacity;

  let lastTime = performance.now();
  let elapsed = 0;
  let wasHidden = false;
  const projectedVec = new THREE.Vector3();

  const animate = (now: number) => {
    if (isDisposed) {
      return;
    }
    rafId = window.requestAnimationFrame(animate);

    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;
    elapsed += dt;

    // Frame-rate independent damping (~0.08 at 60fps)
    const damp = 1 - Math.pow(1 - 0.08, dt * 60);

    currentTargetX = THREE.MathUtils.lerp(currentTargetX, toothState.targetX, damp);
    currentTargetY = THREE.MathUtils.lerp(currentTargetY, toothState.targetY, damp);
    currentScale = THREE.MathUtils.lerp(currentScale, toothState.scale, damp);
    currentRotX = THREE.MathUtils.lerp(currentRotX, toothState.rotX, damp);
    currentRotY = THREE.MathUtils.lerp(currentRotY, toothState.rotY, damp);
    currentRotZ = THREE.MathUtils.lerp(currentRotZ, toothState.rotZ, damp);
    currentImplantOffset = THREE.MathUtils.lerp(
      currentImplantOffset,
      toothState.implantOffset,
      damp,
    );
    currentOpacity = THREE.MathUtils.lerp(currentOpacity, toothState.opacity, damp);
    currentGlowOpacity = THREE.MathUtils.lerp(currentGlowOpacity, toothState.glowOpacity, damp);

    // Visible world half-extents at z = 0
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const laneScale = computeResponsiveLaneScale(viewportWidth);

    const idleFloatY = reducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.06;
    const idleSwayY = reducedMotion ? 0 : Math.sin(elapsed * 0.85) * 0.03;

    const worldX = currentTargetX * laneScale * halfW;
    const worldY = currentTargetY * halfH + idleFloatY;

    toothPivot.position.set(worldX, worldY, 0);
    toothPivot.scale.setScalar(Math.max(currentScale, 0.001));
    toothPivot.rotation.set(currentRotX, currentRotY + idleSwayY, currentRotZ);

    // Drive implant vertical separation and fade out smoothly after Hero
    const implantFade = 1 - smoothstep(1.0, 1.65, currentImplantOffset);
    const implantFinalOpacity = currentOpacity * implantFade;

    if (!glbHasImplant) {
      const seatedY = -0.15;
      activeImplantGroup.position.y = seatedY - currentImplantOffset * 1.15;
    } else {
      activeImplantGroup.position.y = -currentImplantOffset * 0.9;
    }
    activeImplantGroup.visible = implantFinalOpacity > 0.01;

    for (let i = 0; i < crownMaterials.length; i += 1) {
      const entry = crownMaterials[i];
      entry.material.opacity = entry.baseOpacity * currentOpacity;
    }
    for (let i = 0; i < implantMaterials.length; i += 1) {
      const entry = implantMaterials[i];
      entry.material.opacity = entry.baseOpacity * implantFinalOpacity;
    }

    // Update ambient ice-periwinkle radial CSS glow behind the canvas without React state
    if (glowElement) {
      projectedVec.set(worldX, worldY, 0).project(camera);
      const screenX = (projectedVec.x * 0.5 + 0.5) * viewportWidth;
      const screenY = (-projectedVec.y * 0.5 + 0.5) * viewportHeight;
      glowElement.style.transform = `translate3d(${screenX.toFixed(1)}px, ${screenY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      glowElement.style.opacity = (currentGlowOpacity * currentOpacity).toFixed(3);
    }

    const shouldSkipRender = document.hidden || currentOpacity < 0.01;
    if (shouldSkipRender) {
      if (!wasHidden) {
        renderer.clear();
        wasHidden = true;
      }
      return;
    }

    wasHidden = false;
    renderer.render(scene, camera);
  };

  rafId = window.requestAnimationFrame(animate);

  return {
    dispose: () => {
      if (isDisposed) {
        return;
      }
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();

      disposeObject3D(scene);
      envRenderTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    },
  };
}
