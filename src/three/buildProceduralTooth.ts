import * as THREE from 'three';

export interface ProceduralToothRig {
  root: THREE.Group;
  crownGroup: THREE.Group;
  implantGroup: THREE.Group;
  enamelMaterial: THREE.MeshPhysicalMaterial;
  titaniumMaterial: THREE.MeshStandardMaterial;
  anodizedCollarMaterial: THREE.MeshStandardMaterial;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createMolarCrownGeometry(): THREE.BufferGeometry {
  const baseRadius = 0.88;
  const geometry = new THREE.SphereGeometry(baseRadius, 128, 96);
  const pos = geometry.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x0 = pos.getX(i);
    const y0 = pos.getY(i);
    const z0 = pos.getZ(i);

    const nx = x0 / baseRadius;
    const ny = y0 / baseRadius;
    const nz = z0 / baseRadius;

    const rXZ = Math.hypot(nx, nz);
    const theta = Math.atan2(nz, nx);

    // Subtle rounded-squircle silhouette (sleek & sculptural, not boxy)
    const cosPow = Math.pow(Math.abs(Math.cos(theta)), 3.2);
    const sinPow = Math.pow(Math.abs(Math.sin(theta)), 3.2);
    const squircleRaw = 1 / Math.pow(Math.max(cosPow + sinPow, 1e-4), 1 / 3.2);
    const squircle = THREE.MathUtils.lerp(1.0, squircleRaw, 0.42);

    // Gentle buccal/lingual wall contour for crisp vertical light wrap
    const wallContour =
      1 - 0.032 * Math.pow(Math.sin(theta), 6) * Math.max(0, 1 - Math.abs(ny) * 1.15);

    // Clean cervical neck taper into the polished porcelain base ring
    const neckT = smoothstep(0.14, -0.82, ny);
    const neckTaper = THREE.MathUtils.lerp(1.0, 0.65, neckT);

    // Sleeker, taller & slightly narrower crown proportions: X ~ 0.94, Y ~ 1.02, Z ~ 0.86
    const xScale = 0.94 * squircle * wallContour * neckTaper;
    const zScale = 0.86 * squircle * wallContour * neckTaper;

    // Low-frequency smooth occlusal dome + 4 rounded cusps (~0.09 max amplitude)
    const upperT = smoothstep(0.06, 0.88, ny);
    const cuspLobes = Math.pow(0.5 * (1 - Math.cos(4 * theta)), 1.25);
    const cuspRadial = Math.exp(-Math.pow((rXZ - 0.54) / 0.34, 2));
    const cuspBump = 0.09 * cuspLobes * cuspRadial;

    const centralFossa = 0.075 * Math.exp(-Math.pow(rXZ / 0.32, 2));
    const grooveDip =
      0.018 *
      (0.5 * (1 + Math.cos(4 * theta))) *
      smoothstep(0.08, 0.35, rXZ) *
      (1 - smoothstep(0.55, 0.92, rXZ));

    let ySculpted = y0 * 1.02;
    if (ny > 0) {
      // Gently flatten upper occlusal dome so specular ribbons glide cleanly
      ySculpted = ySculpted * THREE.MathUtils.lerp(1.0, 0.84, upperT);
      ySculpted += upperT * (cuspBump - centralFossa - grooveDip);
    } else {
      // Flatten lower cervical collar into a crisp, slightly concave porcelain socket ring
      const baseFlattenT = smoothstep(-0.46, -0.96, ny);
      ySculpted = ySculpted * THREE.MathUtils.lerp(1.0, 0.72, baseFlattenT);

      const concaveMask = smoothstep(-0.6, -0.95, ny) * Math.exp(-Math.pow(rXZ / 0.44, 2));
      ySculpted += 0.13 * concaveMask;
    }

    pos.setXYZ(i, x0 * xScale, ySculpted, z0 * zScale);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function createImplantAbutmentGeometry(): THREE.LatheGeometry {
  // Substantial, precision-machined abutment collar with crisp chamfered bevels
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.17, 0.0),
    new THREE.Vector2(0.205, -0.025),
    new THREE.Vector2(0.21, -0.115),
    new THREE.Vector2(0.285, -0.175),
    new THREE.Vector2(0.32, -0.215),
    new THREE.Vector2(0.32, -0.305),
    new THREE.Vector2(0.275, -0.355),
    new THREE.Vector2(0.245, -0.375),
    new THREE.Vector2(0.0, -0.375),
  ];

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

function createAnodizedCollarRingGeometry(): THREE.LatheGeometry {
  // Darker anodized seating ring where the porcelain crown interfaces with the abutment
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.172, -0.008),
    new THREE.Vector2(0.214, -0.028),
    new THREE.Vector2(0.218, -0.088),
    new THREE.Vector2(0.195, -0.11),
    new THREE.Vector2(0.172, -0.11),
  ];

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

function createImplantScrewGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.37),
    new THREE.Vector2(0.245, -0.37),
    new THREE.Vector2(0.245, -0.425),
  ];

  // Sharper 10-thread V-grooves tapering neatly toward the apex
  const threadCount = 10;
  const startY = -0.43;
  const pitch = 0.072;

  for (let i = 0; i < threadCount; i += 1) {
    const t = i / (threadCount - 1);
    const outerR = THREE.MathUtils.lerp(0.258, 0.145, t);
    const innerR = outerR - THREE.MathUtils.lerp(0.048, 0.032, t);

    const yTop = startY - i * pitch;
    const yCrestTop = yTop - pitch * 0.28;
    const yCrestBottom = yTop - pitch * 0.42;
    const yValley = yTop - pitch * 0.78;
    const yNext = yTop - pitch;

    profile.push(
      new THREE.Vector2(innerR, yTop),
      new THREE.Vector2(outerR, yCrestTop),
      new THREE.Vector2(outerR, yCrestBottom),
      new THREE.Vector2(innerR, yValley),
      new THREE.Vector2(innerR, yNext),
    );
  }

  const endY = startY - threadCount * pitch;
  profile.push(
    new THREE.Vector2(0.115, endY - 0.02),
    new THREE.Vector2(0.072, endY - 0.048),
    new THREE.Vector2(0.028, endY - 0.068),
    new THREE.Vector2(0.0, endY - 0.074),
  );

  const geometry = new THREE.LatheGeometry(profile, 64);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildProceduralTooth(): ProceduralToothRig {
  const root = new THREE.Group();
  root.name = 'proceduralTooth';

  const enamelMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#DCE3F2'),
    roughness: 0.16,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    ior: 1.56,
    reflectivity: 0.95,
    sheen: 0.55,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color('#9FB4FF'),
    transparent: true,
    opacity: 1.0,
  });

  const titaniumMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7E8AA3'),
    metalness: 0.96,
    roughness: 0.18,
    envMapIntensity: 1.4,
    transparent: true,
    opacity: 1.0,
  });

  const anodizedCollarMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3B465E'),
    metalness: 0.85,
    roughness: 0.3,
    envMapIntensity: 1.2,
    transparent: true,
    opacity: 1.0,
  });

  const crownGroup = new THREE.Group();
  crownGroup.name = 'crownGroup';

  const crownMesh = new THREE.Mesh(createMolarCrownGeometry(), enamelMaterial);
  crownMesh.name = 'enamelCrown';
  crownGroup.add(crownMesh);

  // Normalize crown height to ~1.58 world units slightly above origin so crown + exploded implant balance cleanly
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
    -crownCenter.y * normalizeScale + 0.18,
    -crownCenter.z * normalizeScale,
  );

  // Coaxial titanium implant assembly directly underneath crown center (X = 0, Z = 0)
  const implantGroup = new THREE.Group();
  implantGroup.name = 'implantGroup';

  const abutmentMesh = new THREE.Mesh(createImplantAbutmentGeometry(), titaniumMaterial);
  abutmentMesh.name = 'titaniumAbutment';

  const collarRingMesh = new THREE.Mesh(
    createAnodizedCollarRingGeometry(),
    anodizedCollarMaterial,
  );
  collarRingMesh.name = 'anodizedCollarRing';

  const screwMesh = new THREE.Mesh(createImplantScrewGeometry(), titaniumMaterial);
  screwMesh.name = 'titaniumScrew';

  implantGroup.add(abutmentMesh, collarRingMesh, screwMesh);
  implantGroup.scale.setScalar(normalizeScale * 0.94);

  root.add(crownGroup);
  root.add(implantGroup);

  return {
    root,
    crownGroup,
    implantGroup,
    enamelMaterial,
    titaniumMaterial,
    anodizedCollarMaterial,
  };
}
