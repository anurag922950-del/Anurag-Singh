import * as THREE from 'three';
import type { FlowerConfig } from '../types/gift';
import { createButterflyWingTexture, createPetalTexture } from './proceduralTextures';

export interface FlowerPetalPivot {
  pivot: THREE.Object3D;
  closedTilt: number;
  openTilt: number;
  baseRoll: number;
}

export interface AnimatedFlowerRig {
  config: FlowerConfig;
  root: THREE.Group;
  headGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  glowRing: THREE.Mesh;
  petals: FlowerPetalPivot[];
  stamenGroup?: THREE.Group;
  bloomFactor: number;
  targetBloom: number;
  swayPhase: number;
}

export interface AnimatedButterflyRig {
  root: THREE.Group;
  leftWing: THREE.Object3D;
  rightWing: THREE.Object3D;
  centerX: number;
  centerZ: number;
  baseY: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

export function groundHeightAt(x: number, z: number): number {
  const distSq = x * x + z * z;
  const hill = Math.sin(x * 0.42) * Math.cos(z * 0.38) * 0.14;
  const bowl = Math.max(-0.25, -distSq * 0.008);
  return hill + bowl * 0.2;
}

function createCuppedPetalGeometry(
  width: number,
  height: number,
  cupDepth: number,
  curlOut: number,
): THREE.BufferGeometry {
  const segX = 6;
  const segY = 8;
  const geo = new THREE.PlaneGeometry(width, height, segX, segY);
  // Shift pivot to bottom center (y = 0)
  geo.translate(0, height * 0.5, 0);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp(y / height, 0, 1); // 0 at base, 1 at tip
    const u = THREE.MathUtils.clamp(x / (width * 0.5), -1, 1); // -1 to 1

    // Taper base narrowly and round top into a soft botanical petal silhouette
    const widthEnvelope = Math.sin(Math.pow(v, 0.65) * Math.PI * 0.92) * 0.92 + 0.14 * (1 - v);
    const shapedX = x * widthEnvelope;

    // Gentle rounded top
    const topRound = Math.cos(u * Math.PI * 0.5);
    const shapedY = y * (0.9 + 0.1 * topRound);

    // Cup curvature + graceful outward tip curl
    const cupZ = (1 - u * u) * Math.sin(v * Math.PI) * cupDepth;
    const curlZ = -Math.pow(Math.max(0, v - 0.55) / 0.45, 2) * curlOut;

    pos.setXYZ(i, shapedX, shapedY, cupZ + curlZ);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function createLeafGeometry(length: number, width: number): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, length, 4, 6);
  geo.translate(0, length * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const v = THREE.MathUtils.clamp(y / length, 0, 1);
    const u = THREE.MathUtils.clamp(x / (width * 0.5), -1, 1);
    const profile = Math.sin(v * Math.PI) * (1 - 0.15 * v);
    const foldZ = Math.abs(u) * 0.055 - Math.pow(v, 1.8) * 0.16;
    pos.setXYZ(i, x * profile, y, foldZ);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

function buildStemAndLeaves(
  height: number,
  curveOffset: number,
  leafMat: THREE.Material,
  stemMat: THREE.Material,
  tulipStyle: boolean,
): { group: THREE.Group; topPos: THREE.Vector3; topTangent: THREE.Vector3 } {
  const group = new THREE.Group();

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(curveOffset * 0.4, height * 0.38, curveOffset * 0.25),
    new THREE.Vector3(curveOffset, height * 0.72, -curveOffset * 0.2),
    new THREE.Vector3(curveOffset * 0.35, height, 0),
  ]);

  const stemGeo = new THREE.TubeGeometry(curve, 14, 0.042, 7, false);
  const stemMesh = new THREE.Mesh(stemGeo, stemMat);
  stemMesh.castShadow = true;
  group.add(stemMesh);

  // Calyx / receptacle
  const calyxGeo = new THREE.ConeGeometry(0.11, 0.16, 10);
  calyxGeo.rotateX(Math.PI);
  const calyx = new THREE.Mesh(calyxGeo, stemMat);
  const topPos = curve.getPoint(1);
  const topTangent = curve.getTangent(1);
  calyx.position.copy(topPos).addScaledVector(topTangent, -0.02);
  group.add(calyx);

  // Leaves grounded near lower/mid stem
  const leafGeo = tulipStyle
    ? createLeafGeometry(height * 0.72, 0.26)
    : createLeafGeometry(0.56, 0.28);

  const leafCount = tulipStyle ? 2 : 3;
  for (let i = 0; i < leafCount; i++) {
    const t = tulipStyle ? 0.1 + i * 0.08 : 0.28 + i * 0.2;
    const pt = curve.getPoint(t);
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.position.copy(pt);
    leaf.rotation.y = (i * Math.PI * 2) / leafCount + 0.4;
    leaf.rotation.x = tulipStyle ? 0.42 + i * 0.12 : 0.85 + (i % 2) * 0.18;
    leaf.castShadow = true;
    group.add(leaf);
  }

  return { group, topPos, topTangent };
}

export function buildFlowerRig(
  config: FlowerConfig,
  maxAnisotropy: number,
  shadowTexture: THREE.Texture,
  sharedStemMat: THREE.Material,
  sharedLeafMat: THREE.Material,
  sharedGoldMat: THREE.Material,
): AnimatedFlowerRig {
  const root = new THREE.Group();
  const [x, z] = config.position;
  const y = groundHeightAt(x, z);
  root.position.set(x, y, z);
  root.scale.setScalar(config.scale);

  // Ground contact shadow disc
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    depthWrite: false,
    opacity: 0.45,
  });
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24), shadowMat);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // Soft glowing halo ring that illuminates when bloomed
  const glowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(config.colorHex),
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const glowRing = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.56, 32), glowMat);
  glowRing.rotation.x = -Math.PI / 2;
  glowRing.position.y = 0.03;
  root.add(glowRing);

  const petalTex = createPetalTexture(config.colorHex, config.accentHex, maxAnisotropy);
  const petalMat = new THREE.MeshStandardMaterial({
    map: petalTex,
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const stemHeight = config.kind === 'tulip' ? 1.55 : config.kind === 'rose' ? 1.48 : 1.38;
  const curveLean = (x < 0 ? 1 : -1) * 0.1;
  const { group: stemGroup, topPos } = buildStemAndLeaves(
    stemHeight,
    curveLean,
    sharedLeafMat,
    sharedStemMat,
    config.kind === 'tulip',
  );
  root.add(stemGroup);

  const headGroup = new THREE.Group();
  headGroup.position.copy(topPos);
  // Tilt slightly toward the viewer (+Z) for welcoming presentation
  headGroup.rotation.x = 0.18;
  root.add(headGroup);

  const petals: FlowerPetalPivot[] = [];
  let stamenGroup: THREE.Group | undefined;

  if (config.kind === 'rose') {
    // Sepals underneath
    const sepalGeo = createLeafGeometry(0.28, 0.11);
    for (let s = 0; s < 5; s++) {
      const sepal = new THREE.Mesh(sepalGeo, sharedStemMat);
      sepal.rotation.y = (s * Math.PI * 2) / 5;
      sepal.rotation.x = 1.15;
      headGroup.add(sepal);
    }

    // 4 concentric spiral whorls of sculpted rose petals
    const layers = [
      { count: 4, radius: 0.04, width: 0.24, height: 0.34, cup: 0.09, curl: 0.03, closed: 0.04, open: 0.45 },
      { count: 5, radius: 0.08, width: 0.32, height: 0.41, cup: 0.11, curl: 0.06, closed: 0.1, open: 0.72 },
      { count: 6, radius: 0.12, width: 0.39, height: 0.46, cup: 0.12, curl: 0.09, closed: 0.16, open: 1.02 },
      { count: 6, radius: 0.16, width: 0.44, height: 0.49, cup: 0.13, curl: 0.12, closed: 0.24, open: 1.32 },
    ];

    layers.forEach((layer, layerIdx) => {
      const pGeo = createCuppedPetalGeometry(layer.width, layer.height, layer.cup, layer.curl);
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + layerIdx * 0.55;
        const holder = new THREE.Object3D();
        holder.rotation.y = angle;

        const pivot = new THREE.Object3D();
        pivot.position.set(0, 0.02 + layerIdx * 0.01, layer.radius);
        const mesh = new THREE.Mesh(pGeo, petalMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        pivot.add(mesh);
        holder.add(pivot);
        headGroup.add(holder);

        petals.push({
          pivot,
          closedTilt: layer.closed,
          openTilt: layer.open,
          baseRoll: ((i % 2 === 0 ? 1 : -1) * 0.07),
        });
      }
    });
  } else if (config.kind === 'tulip') {
    const outerGeo = createCuppedPetalGeometry(0.36, 0.62, 0.15, 0.04);
    const innerGeo = createCuppedPetalGeometry(0.32, 0.58, 0.14, 0.03);

    for (let i = 0; i < 6; i++) {
      const isOuter = i % 2 === 0;
      const angle = (i / 6) * Math.PI * 2;
      const holder = new THREE.Object3D();
      holder.rotation.y = angle;

      const pivot = new THREE.Object3D();
      pivot.position.set(0, 0, isOuter ? 0.08 : 0.055);
      const mesh = new THREE.Mesh(isOuter ? outerGeo : innerGeo, petalMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      pivot.add(mesh);
      holder.add(pivot);
      headGroup.add(holder);

      petals.push({
        pivot,
        closedTilt: isOuter ? 0.12 : 0.06,
        openTilt: isOuter ? 0.58 : 0.42,
        baseRoll: 0,
      });
    }

    // Golden stamens inside tulip cup
    stamenGroup = new THREE.Group();
    const pistil = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.34, 8), sharedGoldMat);
    pistil.position.y = 0.17;
    stamenGroup.add(pistil);
    for (let s = 0; s < 6; s++) {
      const a = (s / 6) * Math.PI * 2;
      const filament = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28, 6), sharedGoldMat);
      filament.position.set(Math.cos(a) * 0.05, 0.14, Math.sin(a) * 0.05);
      const anther = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.04, 4, 6), sharedGoldMat);
      anther.position.set(Math.cos(a) * 0.055, 0.28, Math.sin(a) * 0.055);
      stamenGroup.add(filament, anther);
    }
    headGroup.add(stamenGroup);
  } else {
    // Peony / lush garden blossom
    const layers = [
      { count: 6, radius: 0.11, width: 0.32, height: 0.42, cup: 0.1, curl: 0.05, closed: 0.08, open: 0.65 },
      { count: 8, radius: 0.15, width: 0.38, height: 0.46, cup: 0.11, curl: 0.08, closed: 0.14, open: 0.98 },
      { count: 8, radius: 0.19, width: 0.42, height: 0.48, cup: 0.1, curl: 0.11, closed: 0.2, open: 1.28 },
    ];

    layers.forEach((layer, layerIdx) => {
      const pGeo = createCuppedPetalGeometry(layer.width, layer.height, layer.cup, layer.curl);
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + layerIdx * 0.4;
        const holder = new THREE.Object3D();
        holder.rotation.y = angle;
        const pivot = new THREE.Object3D();
        pivot.position.set(0, 0.02, layer.radius);
        const mesh = new THREE.Mesh(pGeo, petalMat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        pivot.add(mesh);
        holder.add(pivot);
        headGroup.add(holder);

        petals.push({
          pivot,
          closedTilt: layer.closed,
          openTilt: layer.open,
          baseRoll: ((i % 2 === 0 ? 1 : -1) * 0.06),
        });
      }
    });

    // Plush golden pollen center
    stamenGroup = new THREE.Group();
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), sharedGoldMat);
    center.scale.set(1, 0.55, 1);
    center.position.y = 0.09;
    stamenGroup.add(center);
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), sharedGoldMat);
      dot.position.set(Math.cos(a) * 0.13, 0.11, Math.sin(a) * 0.13);
      stamenGroup.add(dot);
    }
    headGroup.add(stamenGroup);
  }

  // Dedicated simplified raycast target sphere on layer 1 for crisp mobile touch tapping
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 12, 12),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  hitMesh.position.copy(topPos).add(new THREE.Vector3(0, 0.2, 0));
  hitMesh.layers.set(1);
  hitMesh.userData.flowerId = config.id;
  root.add(hitMesh);

  return {
    config,
    root,
    headGroup,
    hitMesh,
    glowRing,
    petals,
    stamenGroup,
    bloomFactor: 0.18,
    targetBloom: 0.18,
    swayPhase: Math.abs(x * 1.7 + z * 2.3),
  };
}

export function buildButterflyRig(
  primaryHex: string,
  secondaryHex: string,
  centerX: number,
  centerZ: number,
  baseY: number,
  phase: number,
): AnimatedButterflyRig {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x4a2535,
    roughness: 0.6,
    metalness: 0.05,
  });
  const wingTex = createButterflyWingTexture(primaryHex, secondaryHex);
  const wingMat = new THREE.MeshStandardMaterial({
    map: wingTex,
    transparent: true,
    alphaTest: 0.2,
    side: THREE.DoubleSide,
    roughness: 0.35,
    metalness: 0.1,
  });

  // Slender thorax & abdomen
  const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 4, 8), bodyMat);
  thorax.rotation.x = Math.PI / 2;
  root.add(thorax);

  // Delicate antennae
  for (const side of [-1, 1]) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, 0.08),
      new THREE.Vector3(side * 0.03, 0.06, 0.15),
      new THREE.Vector3(side * 0.06, 0.09, 0.19),
    ]);
    const ant = new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.004, 4, false), bodyMat);
    root.add(ant);
  }

  // Right wing plane (x from 0 to +0.28)
  const wingGeo = new THREE.PlaneGeometry(0.28, 0.28);
  wingGeo.rotateX(-Math.PI / 2);
  wingGeo.translate(0.14, 0, 0);

  const rightWing = new THREE.Object3D();
  const rightMesh = new THREE.Mesh(wingGeo, wingMat);
  rightWing.add(rightMesh);

  // Left wing mirrored along X
  const leftWing = new THREE.Object3D();
  const leftMesh = new THREE.Mesh(wingGeo, wingMat);
  leftMesh.scale.x = -1;
  leftWing.add(leftMesh);

  root.add(rightWing, leftWing);
  root.scale.setScalar(1.28);

  return {
    root,
    leftWing,
    rightWing,
    centerX,
    centerZ,
    baseY,
    radiusX: 1.45,
    radiusZ: 1.05,
    speed: 0.55 + (phase % 0.3),
    phase,
  };
}
