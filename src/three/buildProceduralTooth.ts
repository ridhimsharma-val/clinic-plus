import * as THREE from 'three';

export interface ProceduralToothRig {
  root: THREE.Group;
  crownGroup: THREE.Group;
  implantGroup: THREE.Group;
  enamelMaterial: THREE.MeshPhysicalMaterial;
  titaniumMaterial: THREE.MeshStandardMaterial;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function createMolarCrownGeometry(): THREE.BufferGeometry {
  const baseRadius = 0.95;
  const geometry = new THREE.SphereGeometry(baseRadius, 84, 64);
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

    // Rounded squircle molar silhouette in the horizontal plane
    const cosPow = Math.pow(Math.abs(Math.cos(theta)), 3.2);
    const sinPow = Math.pow(Math.abs(Math.sin(theta)), 3.2);
    const squircleRaw = 1 / Math.pow(Math.max(cosPow + sinPow, 1e-4), 1 / 3.2);
    const squircle = THREE.MathUtils.lerp(1.0, squircleRaw, 0.56);

    // Subtle buccal/lingual wall groove for realistic enamel light wrap
    const wallGroove =
      1 - 0.042 * Math.pow(Math.sin(theta), 6) * Math.max(0, 1 - Math.abs(ny) * 1.15);

    // Soft cervical neck taper toward the gumline
    const lowerT = smoothstep(0.16, -0.88, ny);
    const neckTaper = THREE.MathUtils.lerp(1.0, 0.66, lowerT);

    // Slight mesiodistal width > buccolingual depth
    const xScale = 1.04 * squircle * wallGroove * neckTaper;
    const zScale = 0.94 * squircle * wallGroove * neckTaper;

    // Upper occlusal dome flattening + 4 cusps + central fossa & developmental grooves
    const upperT = smoothstep(0.1, 0.86, ny);
    const cuspAngular = 0.5 * (1 - Math.cos(4 * theta));
    const cuspRadial = Math.exp(-Math.pow((rXZ - 0.58) / 0.27, 2));
    const cuspBump = 0.19 * cuspAngular * cuspRadial;

    const centralFossa = 0.15 * Math.exp(-Math.pow(rXZ / 0.26, 2));

    const grooveAngular = 0.5 * (1 + Math.cos(4 * theta));
    const grooveRadial = smoothstep(0.08, 0.34, rXZ) * (1 - smoothstep(0.46, 0.86, rXZ));
    const grooveDip = 0.042 * grooveAngular * grooveRadial;

    // Gently compress vertical crown height on upper occlusal table & lower furcation floor
    let ySculpted = y0;
    if (ny > 0) {
      ySculpted = y0 * THREE.MathUtils.lerp(1.0, 0.78, upperT);
    } else {
      const baseFloorT = smoothstep(-0.35, -1.0, ny);
      ySculpted = y0 * THREE.MathUtils.lerp(1.0, 0.72, baseFloorT);
    }

    ySculpted += upperT * (cuspBump - centralFossa - grooveDip);

    pos.setXYZ(i, x0 * xScale, ySculpted, z0 * zScale);
  }

  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

function createTaperedRootMesh(
  curve: THREE.CatmullRomCurve3,
  baseRadius: number,
  tipRadius: number,
  material: THREE.Material,
): THREE.Group {
  const rootGroup = new THREE.Group();

  const tubeGeometry = new THREE.TubeGeometry(curve, 36, 1.0, 24, false);
  const pos = tubeGeometry.attributes.position;
  const uv = tubeGeometry.attributes.uv;
  const center = new THREE.Vector3();
  const offset = new THREE.Vector3();

  for (let i = 0; i < pos.count; i += 1) {
    const u = THREE.MathUtils.clamp(uv.getX(i), 0, 1);
    curve.getPointAt(u, center);

    const radius = THREE.MathUtils.lerp(baseRadius, tipRadius, Math.pow(u, 0.82));
    offset.set(pos.getX(i) - center.x, pos.getY(i) - center.y, pos.getZ(i) - center.z);
    offset.multiplyScalar(radius);

    pos.setXYZ(i, center.x + offset.x, center.y + offset.y, center.z + offset.z);
  }

  pos.needsUpdate = true;
  tubeGeometry.computeVertexNormals();

  const tubeMesh = new THREE.Mesh(tubeGeometry, material);
  rootGroup.add(tubeMesh);

  // Seamless rounded apex cap
  const tipPoint = curve.getPointAt(1);
  const capGeometry = new THREE.SphereGeometry(tipRadius, 20, 14);
  const capMesh = new THREE.Mesh(capGeometry, material);
  capMesh.position.copy(tipPoint);
  capMesh.scale.set(1, 1.15, 1);
  rootGroup.add(capMesh);

  return rootGroup;
}

function createImplantAbutmentGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.145, 0.0),
    new THREE.Vector2(0.175, -0.02),
    new THREE.Vector2(0.18, -0.12),
    new THREE.Vector2(0.24, -0.18),
    new THREE.Vector2(0.27, -0.22),
    new THREE.Vector2(0.27, -0.3),
    new THREE.Vector2(0.23, -0.35),
    new THREE.Vector2(0.205, -0.37),
    new THREE.Vector2(0.0, -0.37),
  ];

  const geometry = new THREE.LatheGeometry(profile, 56);
  geometry.computeVertexNormals();
  return geometry;
}

function createImplantScrewGeometry(): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.365),
    new THREE.Vector2(0.205, -0.365),
    new THREE.Vector2(0.208, -0.43),
  ];

  // 9 precision machined grooves tapering smoothly toward the apex
  const threadCount = 9;
  const startY = -0.44;
  const pitch = 0.078;

  for (let i = 0; i < threadCount; i += 1) {
    const t = i / (threadCount - 1);
    const outerR = THREE.MathUtils.lerp(0.222, 0.142, t);
    const innerR = outerR - THREE.MathUtils.lerp(0.036, 0.026, t);

    const yTop = startY - i * pitch;
    const yCrestTop = yTop - pitch * 0.24;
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
    new THREE.Vector2(0.115, endY - 0.025),
    new THREE.Vector2(0.075, endY - 0.055),
    new THREE.Vector2(0.032, endY - 0.075),
    new THREE.Vector2(0.0, endY - 0.082),
  );

  const geometry = new THREE.LatheGeometry(profile, 56);
  geometry.computeVertexNormals();
  return geometry;
}

export function buildProceduralTooth(): ProceduralToothRig {
  const root = new THREE.Group();
  root.name = 'proceduralTooth';

  const enamelMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#F8FAFF'),
    roughness: 0.13,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    ior: 1.54,
    sheen: 0.45,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color('#C7D4FF'),
    transparent: true,
    opacity: 1.0,
  });

  const titaniumMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#CBD3E6'),
    metalness: 0.9,
    roughness: 0.22,
    transparent: true,
    opacity: 1.0,
  });

  const crownGroup = new THREE.Group();
  crownGroup.name = 'crownGroup';

  const crownGeometry = createMolarCrownGeometry();
  const crownMesh = new THREE.Mesh(crownGeometry, enamelMaterial);
  crownMesh.name = 'enamelCrown';
  crownGroup.add(crownMesh);

  const leftRootCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, -0.34, 0.0),
    new THREE.Vector3(-0.32, -0.76, 0.035),
    new THREE.Vector3(-0.37, -1.16, 0.02),
    new THREE.Vector3(-0.3, -1.45, -0.02),
  ]);

  const rightRootCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, -0.34, 0.0),
    new THREE.Vector3(0.32, -0.76, -0.035),
    new THREE.Vector3(0.37, -1.16, -0.02),
    new THREE.Vector3(0.3, -1.45, 0.02),
  ]);

  const leftRoot = createTaperedRootMesh(leftRootCurve, 0.225, 0.055, enamelMaterial);
  leftRoot.name = 'leftRoot';
  const rightRoot = createTaperedRootMesh(rightRootCurve, 0.225, 0.055, enamelMaterial);
  rightRoot.name = 'rightRoot';

  crownGroup.add(leftRoot, rightRoot);

  // Normalize crownGroup height to ~2.2 world units centered at origin
  const crownBox = new THREE.Box3().setFromObject(crownGroup);
  const crownSize = new THREE.Vector3();
  const crownCenter = new THREE.Vector3();
  crownBox.getSize(crownSize);
  crownBox.getCenter(crownCenter);

  const targetHeight = 2.2;
  const normalizeScale = crownSize.y > 0 ? targetHeight / crownSize.y : 1;

  crownGroup.scale.setScalar(normalizeScale);
  crownGroup.position.set(
    -crownCenter.x * normalizeScale,
    -crownCenter.y * normalizeScale,
    -crownCenter.z * normalizeScale,
  );

  // Build detachable titanium implant assembly
  const implantGroup = new THREE.Group();
  implantGroup.name = 'implantGroup';

  const abutmentMesh = new THREE.Mesh(createImplantAbutmentGeometry(), titaniumMaterial);
  abutmentMesh.name = 'titaniumAbutment';

  const screwMesh = new THREE.Mesh(createImplantScrewGeometry(), titaniumMaterial);
  screwMesh.name = 'titaniumScrew';

  implantGroup.add(abutmentMesh, screwMesh);
  implantGroup.scale.setScalar(normalizeScale);

  root.add(crownGroup);
  root.add(implantGroup);

  return {
    root,
    crownGroup,
    implantGroup,
    enamelMaterial,
    titaniumMaterial,
  };
}
