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
 * Structured squircle anatomical molar crown (p = 3.0) with a tapered ~0.45
 * circular seating collar, taut mid-body, and 4 smooth cusps dipping into a
 * central developmental fossa. Zero roots.
 */
function createSquircleCrownGeometry(): THREE.BufferGeometry {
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
        Math.pow(Math.abs(Math.cos(theta)), 3) + Math.pow(Math.abs(Math.sin(theta)), 3),
        1e-5,
      ),
      -1 / 3,
    );

    // Smoothly blend from pure circle (1.0) at t -> 0 across the lower skirt (t < 0.30) into squircle body
    const sqBlend = smoothstep(0.24, 0.48, t);
    const angularScale = THREE.MathUtils.lerp(1.0, sq, sqBlend);

    // Width profile: ~0.45 circular collar at bottom (t < 0.30), taut ~0.70–0.74 mid-crown
    let radialScale: number;
    if (t < 0.3) {
      const collarT = smoothstep(0.02, 0.3, t);
      radialScale = THREE.MathUtils.lerp(0.55, 0.56, collarT);
    } else if (t < 0.72) {
      const midT = smoothstep(0.3, 0.72, t);
      radialScale = THREE.MathUtils.lerp(0.56, 0.76, midT);
    } else {
      const topT = smoothstep(0.72, 0.98, t);
      radialScale = THREE.MathUtils.lerp(0.76, 0.88, topT);
    }

    const outX = x * radialScale * angularScale;
    const outZ = z * radialScale * angularScale;

    // Structured vertical proportion
    let outY = y * 0.86;

    // Flat circular porcelain seating collar floor at bottom without pinching normals
    if (t < 0.25) {
      const floorT = smoothstep(0.25, 0.04, t);
      outY = THREE.MathUtils.lerp(outY, -0.64, floorT * 0.48);
    }

    // 4 smooth diagonal cusps (t > 0.65) dipping into a gentle central fossa
    if (t > 0.65) {
      const upperT = smoothstep(0.65, 0.92, t);
      const cuspLobes = Math.pow(Math.abs(Math.sin(2 * theta)), 1.4);
      const cuspRadial = Math.exp(-Math.pow((rXZ - 0.55) / 0.29, 2));
      const cuspBump = 0.09 * cuspLobes * cuspRadial;

      const centralFossa = 0.078 * Math.exp(-Math.pow(rXZ / 0.3, 2));
      outY = THREE.MathUtils.lerp(outY, 0.71, upperT * 0.22);
      outY += upperT * (cuspBump - centralFossa);
    }

    pos.setXYZ(i, outX, outY, outZ);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * 1. Dark anodized seating collar (#222B3F).
 */
function createAnodizedCollarGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.185, 0.0),
    new THREE.Vector2(0.225, -0.028),
    new THREE.Vector2(0.225, -0.105),
    new THREE.Vector2(0.255, -0.136),
    new THREE.Vector2(0.0, -0.136),
  ];
  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * 2. Flared brushed abutment neck (#64708C).
 */
function createFlaredAbutmentGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.134),
    new THREE.Vector2(0.255, -0.134),
    new THREE.Vector2(0.32, -0.192),
    new THREE.Vector2(0.335, -0.235),
    new THREE.Vector2(0.335, -0.308),
    new THREE.Vector2(0.285, -0.362),
    new THREE.Vector2(0.255, -0.386),
    new THREE.Vector2(0.0, -0.386),
  ];
  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * 3. Tapered screw body with 10 crisp V-threads (#465169).
 */
function createTaperedScrewGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.384),
    new THREE.Vector2(0.255, -0.384),
    new THREE.Vector2(0.255, -0.438),
  ];

  const threadCount = 10;
  const startY = -0.442;
  const pitch = 0.076;

  for (let i = 0; i < threadCount; i += 1) {
    const frac = i / (threadCount - 1);
    const outerR = THREE.MathUtils.lerp(0.268, 0.144, frac);
    const innerR = outerR - THREE.MathUtils.lerp(0.052, 0.034, frac);

    const yTop = startY - i * pitch;
    const yCrest = yTop - pitch * 0.34;
    const yValley = yTop - pitch * 0.78;
    const yNext = yTop - pitch;

    profile.push(
      new THREE.Vector2(innerR, yTop),
      new THREE.Vector2(outerR, yCrest),
      new THREE.Vector2(innerR, yValley),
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
  const root = new THREE.Group();
  root.name = 'proceduralToothV2';

  const enamelMaterial = new THREE.MeshPhysicalMaterial({
    color: '#E3E9F6',
    roughness: 0.14,
    metalness: 0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    ior: 1.56,
    sheen: 0.42,
    sheenRoughness: 0.3,
    sheenColor: '#B6C7FF',
    transparent: true,
    opacity: 1,
  });

  const collarMaterial = new THREE.MeshStandardMaterial({
    color: '#4E5A75',
    metalness: 0.88,
    roughness: 0.24,
    envMapIntensity: 1.3,
    transparent: true,
    opacity: 1,
  });

  const abutmentMaterial = new THREE.MeshStandardMaterial({
    color: '#AAB6CE',
    metalness: 0.94,
    roughness: 0.17,
    envMapIntensity: 1.35,
    transparent: true,
    opacity: 1,
  });

  const screwMaterial = new THREE.MeshStandardMaterial({
    color: '#8C98B3',
    metalness: 0.95,
    roughness: 0.19,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 1,
  });

  // Crown-only group (zero roots)
  const crownGroup = new THREE.Group();
  crownGroup.name = 'crownGroup';

  const crownMesh = new THREE.Mesh(createSquircleCrownGeometry(), enamelMaterial);
  crownMesh.name = 'squircleCrown';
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
    -crownCenter.y * normalizeScale + 0.22,
    -crownCenter.z * normalizeScale,
  );

  // Coaxial 3-part implant assembly at X = 0, Z = 0 directly beneath crown
  const implantGroup = new THREE.Group();
  implantGroup.name = 'implantGroup';

  const collarMesh = new THREE.Mesh(createAnodizedCollarGeometry(), collarMaterial);
  collarMesh.name = 'anodizedCollar';

  const abutmentMesh = new THREE.Mesh(createFlaredAbutmentGeometry(), abutmentMaterial);
  abutmentMesh.name = 'flaredAbutment';

  const screwMesh = new THREE.Mesh(createTaperedScrewGeometry(), screwMaterial);
  screwMesh.name = 'taperedScrew';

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
