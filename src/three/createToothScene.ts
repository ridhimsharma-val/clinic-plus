import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildProceduralTooth } from './buildProceduralTooth';
import { HERO_TOOTH_STATE, toothState } from './toothState';

export interface ToothSceneOptions {
  canvas: HTMLCanvasElement;
  glowElement: HTMLElement | null;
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

/**
 * Balanced 50/50 zebra studio reflection box baked via PMREMGenerator.
 * Mid cool-slate #6F7C96 walls pair with crisp white/periwinkle softboxes
 * and wide negative-fill panels to carve sculptural contrast bands.
 */
function buildZebraStudioEnv(pmremGenerator: THREE.PMREMGenerator): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();

  const enclosure = new THREE.Mesh(
    new THREE.BoxGeometry(16, 16, 16),
    new THREE.MeshBasicMaterial({
      color: '#6F7C96',
      side: THREE.BackSide,
    }),
  );
  envScene.add(enclosure);

  // 1. Front-right white key softbox
  const frontRightSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 9),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFFFFF').multiplyScalar(1.8),
      side: THREE.DoubleSide,
    }),
  );
  frontRightSoftbox.position.set(6, 1, 5.5);
  frontRightSoftbox.lookAt(0, 0, 0);
  envScene.add(frontRightSoftbox);

  // 2. Thin overhead highlight ribbon across the 4 cusps
  const overheadRibbon = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 2.5),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#FFFFFF').multiplyScalar(1.9),
      side: THREE.DoubleSide,
    }),
  );
  overheadRibbon.position.set(0, 7.5, 1.5);
  overheadRibbon.lookAt(0, 0, 0);
  envScene.add(overheadRibbon);

  // 3. Back-left periwinkle rim strip
  const backLeftRim = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 9),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#A5BBFF').multiplyScalar(1.5),
      side: THREE.DoubleSide,
    }),
  );
  backLeftRim.position.set(-6.5, 1.5, -4);
  backLeftRim.lookAt(0, 0, 0);
  envScene.add(backLeftRim);

  // 4. Wide left negative-fill panel for crisp dark reflection bands
  const leftNegativeFill = new THREE.Mesh(
    new THREE.PlaneGeometry(6.5, 12),
    new THREE.MeshBasicMaterial({
      color: '#1D2538',
      side: THREE.DoubleSide,
    }),
  );
  leftNegativeFill.position.set(-7, 0, 1.5);
  leftNegativeFill.lookAt(0, 0, 0);
  envScene.add(leftNegativeFill);

  // 5. Wide right-rear negative-fill panel
  const rightRearNegativeFill = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 12),
    new THREE.MeshBasicMaterial({
      color: '#222B40',
      side: THREE.DoubleSide,
    }),
  );
  rightRearNegativeFill.position.set(7, 0, -3.5);
  rightRearNegativeFill.lookAt(0, 0, 0);
  envScene.add(rightRearNegativeFill);

  const envRenderTarget = pmremGenerator.fromScene(envScene, 0.02);
  disposeObject3D(envScene);
  return envRenderTarget;
}

function createContactShadowMesh(): {
  mesh: THREE.Mesh;
  material: THREE.MeshBasicMaterial;
  baseOpacity: number;
} {
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const ctx = shadowCanvas.getContext('2d');

  if (ctx) {
    const gradient = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
    gradient.addColorStop(0, 'rgba(58, 74, 115, 1)');
    gradient.addColorStop(0.45, 'rgba(58, 74, 115, 0.42)');
    gradient.addColorStop(1, 'rgba(58, 74, 115, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
  }

  const texture = new THREE.CanvasTexture(shadowCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const baseOpacity = 0.14;
  const geometry = new THREE.PlaneGeometry(2.15, 0.78);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: baseOpacity,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'contactShadow';
  mesh.renderOrder = -1;

  return { mesh, material, baseOpacity };
}

export function createToothScene(options: ToothSceneOptions): ToothSceneController {
  const { canvas, glowElement } = options;

  // Fresh per-instance disposal guard (React StrictMode safe)
  let disposed = false;
  let rafId = 0;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRenderTarget = buildZebraStudioEnv(pmremGenerator);
  scene.environment = envRenderTarget.texture;
  console.log('ALBA_TOOTH_V4_MIDPOINT');

  const hemiLight = new THREE.HemisphereLight('#EEF2FF', '#4E5D80', 0.48);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.0);
  keyLight.position.set(4.5, 6.5, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#7F9BFF', 1.8);
  rimLight.position.set(-5, 2.5, -4);
  scene.add(rimLight);

  const frontFillLight = new THREE.DirectionalLight('#EEF2FF', 0.18);
  frontFillLight.position.set(0, -1, 6);
  scene.add(frontFillLight);

  let viewportWidth = Math.max(canvas.clientWidth || window.innerWidth, 1);
  let viewportHeight = Math.max(canvas.clientHeight || window.innerHeight, 1);

  const camera = new THREE.PerspectiveCamera(32, viewportWidth / viewportHeight, 0.1, 40);
  camera.position.set(0, 0.2, 9.6);
  renderer.setSize(viewportWidth, viewportHeight, false);

  const toothPivot = new THREE.Group();
  toothPivot.name = 'toothPivot';
  scene.add(toothPivot);

  const rig = buildProceduralTooth();
  toothPivot.add(rig.root);

  const contactShadow = createContactShadowMesh();
  scene.add(contactShadow.mesh);

  const crownMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [
    { material: rig.enamelMaterial, baseOpacity: 1.0 },
  ];
  const implantMaterials: Array<{ material: THREE.Material; baseOpacity: number }> = [
    { material: rig.collarMaterial, baseOpacity: 1.0 },
    { material: rig.abutmentMaterial, baseOpacity: 1.0 },
    { material: rig.screwMaterial, baseOpacity: 1.0 },
  ];
  let activeImplantGroup: THREE.Object3D = rig.implantGroup;
  let glbHasImplant = false;

  const prefersReducedMotion =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false;

  console.log('ALBA_TOOTH_V2_LOADED', {
    hasRoots: false,
    reducedMotion: prefersReducedMotion,
  });

  // Attempt optional GLB upgrade; silently fall back to procedural tooth on 404
  const gltfLoader = new GLTFLoader();
  void gltfLoader
    .loadAsync('/models/tooth.glb')
    .then((gltf) => {
      if (disposed) {
        disposeObject3D(gltf.scene);
        return;
      }

      const glbRoot = gltf.scene;
      glbRoot.name = 'glbTooth';

      const box = new THREE.Box3().setFromObject(glbRoot);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      if (size.y > 0) {
        const scaleFactor = 1.65 / size.y;
        glbRoot.scale.setScalar(scaleFactor);
        glbRoot.position.set(
          -center.x * scaleFactor,
          -center.y * scaleFactor + 0.22,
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
      // Expected when public/models/tooth.glb is absent; keep procedural rig.
    });

  const handleResize = () => {
    if (disposed) {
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
    if (disposed) {
      return;
    }
    rafId = window.requestAnimationFrame(animate);

    const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 0.05);
    lastTime = now;
    elapsed += dt;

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

    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;
    const laneScale = computeResponsiveLaneScale(viewportWidth);

    // Unmistakable gentle organic idle motion
    const crownBobY = Math.sin(elapsed * 1.35) * 0.14;
    const crownSwayY = Math.sin(elapsed * 0.75) * 0.18;
    const implantLagY = Math.sin(elapsed * 1.35 - 0.6) * 0.045;

    const worldX = currentTargetX * laneScale * halfW;
    const worldY = currentTargetY * halfH + crownBobY;

    const narrowFitScale = THREE.MathUtils.clamp(halfW / 1.35, 0.72, 1.0);
    const effectiveScale = Math.max(currentScale * narrowFitScale, 0.001);

    toothPivot.position.set(worldX, worldY, 0);
    toothPivot.scale.setScalar(effectiveScale);
    toothPivot.rotation.set(currentRotX, currentRotY + crownSwayY, currentRotZ);

    // Coaxial straight implant slide + linked lag + smooth fade out after Hero
    const implantFade = 1 - smoothstep(1.0, 1.65, currentImplantOffset);
    const implantFinalOpacity = currentOpacity * implantFade;

    if (!glbHasImplant) {
      const seatedY = -0.25;
      activeImplantGroup.position.set(0, seatedY - currentImplantOffset * 0.7 + implantLagY, 0);
    } else {
      activeImplantGroup.position.set(0, -currentImplantOffset * 0.7 + implantLagY, 0);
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

    // Elliptical #3A4A73 contact shadow shrinks/expands inversely to bob height
    const bobNormalized = crownBobY / 0.14; // -1..+1
    const shadowScale = (1 - bobNormalized * 0.1) * effectiveScale;
    const shadowBaseY =
      currentTargetY * halfH +
      (implantFinalOpacity > 0.1 ? -1.8 : -0.84) * effectiveScale;
    contactShadow.mesh.position.set(worldX, shadowBaseY, -0.2);
    contactShadow.mesh.scale.set(shadowScale, shadowScale, 1);
    contactShadow.material.opacity =
      contactShadow.baseOpacity * (1 - bobNormalized * 0.15) * currentOpacity;
    contactShadow.mesh.visible = currentOpacity > 0.01;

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
      if (disposed) {
        return;
      }
      disposed = true;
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
