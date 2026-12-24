import * as THREE from 'three';

export interface ProceduralToothRig {
  root: THREE.Group;
  crownGroup: THREE.Group;
  implantGroup: THREE.Group;
  enamelMaterial: THREE.MeshPhysicalMaterial;
  collarMaterial: THREE.MeshStandardMaterial;
  abutmentMaterial: THREE.MeshStandardMaterial;
  screwMaterial: THREE.MeshStandardMaterial;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Sculpted anatomical molar crown with a p = 3.0 superellipse footprint,
 * tapered circular cervical docking collar, taut mid-body, and 4 smooth cusps.
 * Contains zero roots.
 */
function createSquircleMolarCrownGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.SphereGeometry(1, 128, 96);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const rXZ = Math.hypot(x, z);
    const theta = Math.atan2(z, x);
    const t = THREE.MathUtils.clamp((y + 1) / 2, 0, 1);

    // Superellipse / squircle modifier (p = 3.0)
    const sq = Math.pow(
      Math.max(
        Math.pow(Math.abs(Math.cos(theta)), 3.0) + Math.pow(Math.abs(Math.sin(theta)), 3.0),
        1e-5,
      ),
      -1 / 3.0,
    );

    // Keep bottom cervical collar circular (radius ~0.46) and smoothly blend into squircle above t > 0.25
    const squircleBlend = smoothstep(0.16, 0.42, t);
    const angularScale = THREE.MathUtils.lerp(1.0, sq, squircleBlend);

    // Vertical width profile: narrow collar (t < 0.25 -> ~0.46), taut structured mid-body (t 0.3..0.75 -> ~0.72)
    let targetWidthScale: number;
    if (t < 0.25) {
      const collarT = smoothstep(0.02, 0.25, t);
      targetWidthScale = THREE.MathUtils.lerp(0.62, 0.56, collarT);
    } else if (t < 0.75) {
      const bodyT = smoothstep(0.25, 0.75, t);
      targetWidthScale = THREE.MathUtils.lerp(0.56, 0.8, bodyT);
    } else {
      const shoulderT = smoothstep(0.75, 0.98, t);
      targetWidthScale = THREE.MathUtils.lerp(0.8, 0.92, shoulderT);
    }

    // Remap horizontal coordinates cleanly while preserving pole convergence at rXZ -> 0
    const finalX = x * targetWidthScale * angularScale;
    const finalZ = z * targetWidthScale * angularScale;

    // Height profile: slightly taller overall proportion (y *= 0.88)
    let finalY = y * 0.88;

    // Flat / slightly concave circular porcelain base collar for docking over the abutment
    if (t < 0.25) {
      const baseT = smoothstep(0.25, 0.03, t);
      finalY = THREE.MathUtils.lerp(finalY, -0.66, baseT * 0.52);
      const concaveSocket = 0.075 * baseT * Math.exp(-Math.pow(rXZ / 0.52, 2));
      finalY += concaveSocket;
    }

    // 4 smooth diagonal cusps (t > 0.65) dipping into a central developmental cross-groove / fossa
    if (t > 0.65) {
      const upperT = smoothstep(0.65, 0.92, t);
      const cuspLobes = Math.pow(Math.max(0, Math.abs(Math.sin(2 * theta))), 1.6);
      const cuspRadial = Math.exp(-Math.pow((rXZ - 0.56) / 0.29, 2));
      const cuspBump = 0.1 * cuspLobes * cuspRadial;

      const centralFossa = 0.085 * Math.exp(-Math.pow(rXZ / 0.3, 2));
      const crossGroove =
        0.025 *
        Math.pow(Math.max(0, Math.abs(Math.cos(2 * theta))), 2.0) *
        smoothstep(0.08, 0.34, rXZ) *
        (1 - smoothstep(0.54, 0.9, rXZ));

      finalY = THREE.MathUtils.lerp(finalY, 0.72, upperT * 0.25);
      finalY += upperT * (cuspBump - centralFossa - crossGroove);
    }

    pos.setXYZ(i, finalX, finalY, finalZ);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Part 1: Top anodized chamfered seating collar (dark slate #283146).
 */
function createAnodizedCollarGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.225, -0.028),
    new THREE.Vector2(0.225, -0.105),
    new THREE.Vector2(0.255, -0.138),
    new THREE.Vector2(0.0, -0.138),
  ];
  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Part 2: Brushed flared abutment neck (#6B7792).
 */
function createFlaredAbutmentGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.136),
    new THREE.Vector2(0.255, -0.136),
    new THREE.Vector2(0.32, -0.195),
    new THREE.Vector2(0.335, -0.235),
    new THREE.Vector2(0.335, -0.31),
    new THREE.Vector2(0.285, -0.365),
    new THREE.Vector2(0.255, -0.388),
    new THREE.Vector2(0.0, -0.388),
  ];
  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Part 3: Precision tapered screw body with 10 crisp V-threads and rounded apex (#4F5B73).
 */
function createTaperedScrewGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.385),
    new THREE.Vector2(0.255, -0.385),
    new THREE.Vector2(0.255, -0.44),
  ];

  const threadCount = 10;
  const startY = -0.445;
  const pitch = 0.076;

  for (let i = 0; i < threadCount; i += 1) {
    const frac = i / (threadCount - 1);
    const outerR = THREE.MathUtils.lerp(0.268, 0.145, frac);
    const innerR = outerR - THREE.MathUtils.lerp(0.052, 0.034, frac);

    const yTop = startY - i * pitch;
    const yVCrest = yTop - pitch * 0.34;
    const yVValley = yTop - pitch * 0.78;
    const yNext = yTop - pitch;

    profile.push(
      new THREE.Vector2(innerR, yTop),
      new THREE.Vector2(outerR, yVCrest),
      new THREE.Vector2(innerR, yVValley),
      new THREE.Vector2(innerR, yNext),
    );
  }

  const endY = startY - threadCount * pitch;
  profile.push(
    new THREE.Vector2(0.112, endY - 0.022),
    new THREE.Vector2(0.07, endY - 0.05),
    new THREE.Vector2(0.028, endY - 0.07),
    new THREE.Vector2(0.0, endY - 0.076),
  );

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildProceduralTooth(): ProceduralToothRig {
  console.info('[AlbaDental 3D] Building squircle molar crown & 3-part coaxial titanium implant');

  const root = new THREE.Group();
  root.name = 'proceduralTooth';

  const enamelMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#CDD5E8'),
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    ior: 1.56,
    reflectivity: 0.95,
    sheen: 0.5,
    sheenRoughness: 0.32,
    sheenColor: new THREE.Color('#8FA8FF'),
    transparent: true,
    opacity: 1.0,
  });

  const collarMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#283146'),
    metalness: 0.88,
    roughness: 0.28,
    envMapIntensity: 1.25,
    transparent: true,
    opacity: 1.0,
  });

  const abutmentMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#6B7792'),
    metalness: 0.94,
    roughness: 0.2,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 1.0,
  });

  const screwMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4F5B73'),
    metalness: 0.95,
    roughness: 0.22,
    envMapIntensity: 1.45,
    transparent: true,
    opacity: 1.0,
  });

  // Crown-only group (zero roots)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'crownGroup';

  const crownMesh = new THREE.Mesh(createSquircleMolarCrownGeometry(), enamelMaterial);
  crownMesh.name = 'squircleMolarCrown';
  crownGroup.add(crownMesh);

  // Normalize crown height to ~1.58 world units positioned above origin for balanced hero composition
  const crownBox = new THREE.Box3().setFromObject(crownGroup);
  const crownSize = new THREE.Vector3();
  const crownCenter = new THREE.Vector3();
  crownBox.getSize(crownSize);
  crownBox.getCenter(crownCenter);

  const targetCrownHeight = 1.58;
  const normalizeScale = crownSize.y > 0 ? targetCrownHeight / crownSize.y : 1;

  crownGroup.scale.setScalar(normalizeScale);
  crownGroup.position.set(
    -crownCenter.x * normalizeScale,
    -crownCenter.y * normalizeScale + 0.2,
    -crownCenter.z * normalizeScale,
  );

  // Coaxial 3-part titanium implant assembly (X = 0, Z = 0, zero sideways tilt)
  const implantGroup = new THREE.Group();
  implantGroup.name = 'implantGroup';

  const collarMesh = new THREE.Mesh(createAnodizedCollarGeometry(), collarMaterial);
  collarMesh.name = 'anodizedSeatingCollar';

  const abutmentMesh = new THREE.Mesh(createFlaredAbutmentGeometry(), abutmentMaterial);
  abutmentMesh.name = 'flaredAbutmentNeck';

  const screwMesh = new THREE.Mesh(createTaperedScrewGeometry(), screwMaterial);
  screwMesh.name = 'taperedTitaniumScrew';

  implantGroup.add(collarMesh, abutmentMesh, screwMesh);
  implantGroup.scale.setScalar(normalizeScale * 0.92);

  root.add(crownGroup);
  root.add(implantGroup);

  return {
    root,
    crownGroup,
    implantGroup,
    enamelMaterial,
    collarMaterial,
    abutmentMaterial,
    screwMaterial,
  };
}
