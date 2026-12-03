import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { FlowerConfig } from '../types/gift';
import {
  buildButterflyRig,
  buildFlowerRig,
  groundHeightAt,
  type AnimatedButterflyRig,
  type AnimatedFlowerRig,
} from '../three/flowerBuilders';
import { createContactShadowTexture, createMeadowTexture } from '../three/proceduralTextures';

interface GardenCanvasProps {
  flowers: FlowerConfig[];
  bloomedIds: string[];
  selectedFlowerId: string | null;
  onSelectFlower: (flowerId: string) => void;
}

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _dummy = new THREE.Object3D();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function GardenCanvas({
  flowers,
  bloomedIds,
  selectedFlowerId,
  onSelectFlower,
}: GardenCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Store latest props in refs so WebGL scene mounts once and never tears down on UI state changes
  const bloomedSetRef = useRef<Set<string>>(new Set(bloomedIds));
  const selectedIdRef = useRef<string | null>(selectedFlowerId);
  const onSelectRef = useRef(onSelectFlower);

  useEffect(() => {
    bloomedSetRef.current = new Set(bloomedIds);
  }, [bloomedIds]);

  useEffect(() => {
    selectedIdRef.current = selectedFlowerId;
  }, [selectedFlowerId]);

  useEffect(() => {
    onSelectRef.current = onSelectFlower;
  }, [onSelectFlower]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvasEl = renderer.domElement;
    canvasEl.style.display = 'block';
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.touchAction = 'none';
    container.appendChild(canvasEl);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const skyColor = new THREE.Color('#FCEFF2');
    scene.background = skyColor;
    scene.fog = new THREE.FogExp2('#FCEFF2', 0.042);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 80);
    camera.position.set(0, 3.35, 6.6);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Warm/Cool 3-point garden lighting
    const hemiLight = new THREE.HemisphereLight('#FFF4F8', '#8EB086', 0.85);
    hemiLight.position.set(0, 12, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF0DC', 1.65);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6;
    keyLight.shadow.camera.right = 6;
    keyLight.shadow.camera.top = 6;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#FFD6E4', 0.65);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    // Controls
    const controls = new OrbitControls(camera, canvasEl);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.0;
    controls.maxDistance = 9.5;
    controls.minPolarAngle = 0.35;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.target.set(0, 0.85, 0);
    controls.update();

    let userInteracting = false;
    let cameraFocusActive = false;
    controls.addEventListener('start', () => {
      userInteracting = true;
      cameraFocusActive = false;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Ground terrain extending far to horizon fog
    const groundGeo = new THREE.PlaneGeometry(36, 36, 48, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const gPos = groundGeo.attributes.position;
    for (let i = 0; i < gPos.count; i++) {
      const gx = gPos.getX(i);
      const gz = gPos.getZ(i);
      gPos.setY(i, groundHeightAt(gx, gz));
    }
    groundGeo.computeVertexNormals();

    const meadowTex = createMeadowTexture(maxAnisotropy);
    const groundMat = new THREE.MeshStandardMaterial({
      map: meadowTex,
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    scene.add(groundMesh);

    // Instanced natural grass tufts clustered organically around meadow
    const clumpCount = 36;
    const bladesPerClump = 4;
    const grassCount = clumpCount * bladesPerClump;
    const bladeGeo = new THREE.ConeGeometry(0.022, 0.26, 4);
    bladeGeo.translate(0, 0.13, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: '#7EA673',
      roughness: 0.88,
      metalness: 0.0,
    });
    const grassInstanced = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
    grassInstanced.receiveShadow = true;
    const grassColor = new THREE.Color();
    const hash = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    let bladeIdx = 0;
    for (let c = 0; c < clumpCount; c++) {
      const a = hash(c * 3.1) * Math.PI * 2;
      const r = 1.2 + hash(c * 7.3) * 4.4;
      const cx = Math.cos(a) * r;
      const cz = Math.sin(a) * r;
      for (let b = 0; b < bladesPerClump; b++) {
        const ba = (b / bladesPerClump) * Math.PI * 2 + hash(c * 11 + b);
        const gx = cx + Math.cos(ba) * 0.06;
        const gz = cz + Math.sin(ba) * 0.06;
        _dummy.position.set(gx, groundHeightAt(gx, gz), gz);
        _dummy.rotation.set(Math.sin(ba) * 0.24, ba, Math.cos(ba) * 0.24);
        _dummy.scale.setScalar(0.65 + hash(c * 17 + b) * 0.55);
        _dummy.updateMatrix();
        grassInstanced.setMatrixAt(bladeIdx, _dummy.matrix);
        grassColor.setHSL(0.28 + hash(c + b) * 0.03, 0.34, 0.52 + hash(b * 5 + c) * 0.1);
        grassInstanced.setColorAt(bladeIdx, grassColor);
        bladeIdx++;
      }
    }
    grassInstanced.instanceMatrix.needsUpdate = true;
    if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;
    grassInstanced.computeBoundingSphere();
    scene.add(grassInstanced);

    // Instanced smooth pastel garden stones around the path
    const stoneCount = 24;
    const stoneGeo = new THREE.DodecahedronGeometry(0.14, 1);
    stoneGeo.scale(1.2, 0.55, 1.0);
    const stoneMat = new THREE.MeshStandardMaterial({
      color: '#F5E7E1',
      roughness: 0.88,
      metalness: 0.0,
    });
    const stoneInstanced = new THREE.InstancedMesh(stoneGeo, stoneMat, stoneCount);
    stoneInstanced.receiveShadow = true;
    for (let i = 0; i < stoneCount; i++) {
      const a = (i / stoneCount) * Math.PI * 2 + 0.25;
      const r = 3.1 + (i % 3) * 0.65;
      const sx = Math.cos(a) * r;
      const sz = Math.sin(a) * r;
      _dummy.position.set(sx, groundHeightAt(sx, sz) + 0.03, sz);
      _dummy.rotation.set(0, a, 0);
      _dummy.scale.setScalar(0.7 + (i % 4) * 0.22);
      _dummy.updateMatrix();
      stoneInstanced.setMatrixAt(i, _dummy.matrix);
    }
    stoneInstanced.instanceMatrix.needsUpdate = true;
    stoneInstanced.computeBoundingSphere();
    scene.add(stoneInstanced);

    // Shared botanical materials
    const sharedStemMat = new THREE.MeshStandardMaterial({
      color: '#5F8C5A',
      roughness: 0.72,
      metalness: 0.0,
    });
    const sharedLeafMat = new THREE.MeshStandardMaterial({
      color: '#6C9A66',
      roughness: 0.62,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const sharedGoldMat = new THREE.MeshStandardMaterial({
      color: '#F2C572',
      roughness: 0.35,
      metalness: 0.25,
    });
    const contactShadowTex = createContactShadowTexture();

    // Build all 6 realistic 3D flowers
    const flowerRigs: AnimatedFlowerRig[] = [];
    const hitMeshes: THREE.Object3D[] = [];
    for (const cfg of flowers) {
      const rig = buildFlowerRig(
        cfg,
        maxAnisotropy,
        contactShadowTex,
        sharedStemMat,
        sharedLeafMat,
        sharedGoldMat,
      );
      if (bloomedSetRef.current.has(cfg.id)) {
        rig.bloomFactor = 1;
        rig.targetBloom = 1;
      }
      scene.add(rig.root);
      flowerRigs.push(rig);
      hitMeshes.push(rig.hitMesh);
    }

    // Build 3 animated butterflies fluttering above the garden
    const butterflies: AnimatedButterflyRig[] = [
      buildButterflyRig('#F6A4BE', '#FFF4F7', -0.8, 0.2, 2.25, 0.0),
      buildButterflyRig('#FFD5B8', '#FFF9F2', 1.1, -0.4, 2.55, 2.1),
      buildButterflyRig('#E7A6CC', '#FFF0F7', 0.1, 0.9, 2.38, 4.2),
    ];
    for (const bf of butterflies) {
      scene.add(bf.root);
    }

    // Instanced gently falling organic rose petals in 3D space
    const petalCount = 42;
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, -0.06);
    petalShape.bezierCurveTo(0.055, -0.02, 0.065, 0.045, 0, 0.075);
    petalShape.bezierCurveTo(-0.065, 0.045, -0.055, -0.02, 0, -0.06);
    const fallPetalGeo = new THREE.ShapeGeometry(petalShape, 5);
    const fallPetalMat = new THREE.MeshStandardMaterial({
      color: '#F6A8BE',
      roughness: 0.55,
      side: THREE.DoubleSide,
    });
    const fallingPetals = new THREE.InstancedMesh(fallPetalGeo, fallPetalMat, petalCount);
    fallingPetals.frustumCulled = false;
    const petalData = Array.from({ length: petalCount }, (_, idx) => ({
      x: ((idx * 1.73) % 9) - 4.5,
      y: 0.5 + ((idx * 0.91) % 4.5),
      z: ((idx * 2.17) % 8) - 4.0,
      speedY: 0.28 + (idx % 5) * 0.05,
      phase: idx * 0.8,
    }));
    const petalTint = new THREE.Color();
    for (let i = 0; i < petalCount; i++) {
      petalTint.set(i % 3 === 0 ? '#F7A8BE' : i % 3 === 1 ? '#FFE4E8' : '#FFD6C4');
      fallingPetals.setColorAt(i, petalTint);
    }
    if (fallingPetals.instanceColor) fallingPetals.instanceColor.needsUpdate = true;
    scene.add(fallingPetals);

    // Raycaster on layer 1 for fast mobile/desktop flower tapping
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 12) return; // Was an orbit drag, not a tap

      const rect = canvasEl.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const flowerId = hits[0].object.userData.flowerId as string | undefined;
        if (flowerId) {
          cameraFocusActive = true;
          onSelectRef.current(flowerId);
        }
      }
    };

    canvasEl.addEventListener('pointerdown', handlePointerDown);
    canvasEl.addEventListener('pointerup', handlePointerUp);

    // Watch selectedFlowerId changes from accessible dock clicks to trigger gentle camera framing
    let lastSelectedSeen = selectedIdRef.current;

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 320);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const startTimeMs = performance.now();
    let prevTimeMs = startTimeMs;
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl.fenceSync) {
        frameId = window.setTimeout(cb, 110);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 110);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const dt = Math.min((nowMs - prevTimeMs) / 1000, 0.1);
      prevTimeMs = nowMs;
      const elapsed = (nowMs - startTimeMs) / 1000;

      if (selectedIdRef.current !== lastSelectedSeen) {
        lastSelectedSeen = selectedIdRef.current;
        if (lastSelectedSeen) {
          cameraFocusActive = true;
        }
      }

      // Animate flowers (bloom damping + gentle breeze sway)
      let focusedRig: AnimatedFlowerRig | null = null;
      for (const rig of flowerRigs) {
        const isBloomed = bloomedSetRef.current.has(rig.config.id);
        const isSelected = selectedIdRef.current === rig.config.id;
        if (isSelected) focusedRig = rig;

        rig.targetBloom = isBloomed ? 1.0 : 0.18;
        rig.bloomFactor = THREE.MathUtils.damp(rig.bloomFactor, rig.targetBloom, 4.2, dt);

        // Gentle breeze sway
        rig.root.rotation.z = Math.sin(elapsed * 1.15 + rig.swayPhase) * 0.032;
        rig.root.rotation.x = Math.cos(elapsed * 0.9 + rig.swayPhase) * 0.022;

        // Update petal opening angles
        for (const p of rig.petals) {
          const tilt = THREE.MathUtils.lerp(p.closedTilt, p.openTilt, rig.bloomFactor);
          p.pivot.rotation.x = tilt;
          p.pivot.rotation.z = p.baseRoll;
        }

        if (rig.stamenGroup) {
          const s = 0.5 + 0.55 * rig.bloomFactor;
          rig.stamenGroup.scale.setScalar(s);
        }

        const glowMat = rig.glowRing.material as THREE.MeshBasicMaterial;
        const targetOpacity = isSelected ? 0.65 : isBloomed ? 0.3 : 0.0;
        glowMat.opacity = THREE.MathUtils.damp(glowMat.opacity, targetOpacity, 5, dt);
        const pulseScale = isSelected ? 1.0 + Math.sin(elapsed * 3.0) * 0.08 : 1.0;
        rig.glowRing.scale.setScalar(pulseScale);
      }

      // Smooth camera framing when a flower is selected (cancels on manual OrbitControls drag)
      if (cameraFocusActive && focusedRig && !userInteracting) {
        const fx = focusedRig.config.position[0];
        const fz = focusedRig.config.position[1];
        const fy = groundHeightAt(fx, fz);
        _targetLook.set(fx, fy + 1.15, fz);
        _targetPos.set(fx * 0.55, fy + 2.45, fz + 3.45);
        controls.target.lerp(_targetLook, 1 - Math.exp(-3.5 * dt));
        camera.position.lerp(_targetPos, 1 - Math.exp(-2.8 * dt));
        if (camera.position.distanceTo(_targetPos) < 0.06) {
          cameraFocusActive = false;
        }
      }

      // Animate 3D butterflies along graceful figure-8 garden arcs
      for (const bf of butterflies) {
        const t = elapsed * bf.speed + bf.phase;
        const nx = bf.centerX + Math.sin(t) * bf.radiusX;
        const nz = bf.centerZ + Math.sin(t * 2) * (bf.radiusZ * 0.55);
        const ny = bf.baseY + Math.sin(t * 2.4) * 0.24;

        // Heading vector
        const dx = Math.cos(t) * bf.radiusX * bf.speed;
        const dz = Math.cos(t * 2) * bf.radiusZ * 1.1 * bf.speed;
        bf.root.position.set(nx, ny, nz);
        bf.root.rotation.y = Math.atan2(dx, dz);

        const flap = Math.sin(elapsed * 13 + bf.phase * 3) * 0.72 + 0.15;
        bf.rightWing.rotation.z = flap;
        bf.leftWing.rotation.z = -flap;
      }

      // Animate 3D falling petals
      for (let i = 0; i < petalCount; i++) {
        const p = petalData[i];
        p.y -= p.speedY * dt;
        if (p.y < 0.08) {
          p.y = 4.6;
        }
        const px = p.x + Math.sin(elapsed * 0.9 + p.phase) * 0.35;
        const pz = p.z + Math.cos(elapsed * 0.7 + p.phase) * 0.25;
        _vec3.set(px, p.y, pz);
        _dummy.position.copy(_vec3);
        _dummy.rotation.set(
          elapsed * 0.8 + p.phase,
          elapsed * 1.1 + p.phase,
          Math.sin(elapsed + p.phase) * 0.6,
        );
        _dummy.scale.setScalar(1);
        _dummy.updateMatrix();
        fallingPetals.setMatrixAt(i, _dummy.matrix);
      }
      fallingPetals.instanceMatrix.needsUpdate = true;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('pointerdown', handlePointerDown);
      canvasEl.removeEventListener('pointerup', handlePointerUp);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      envTex.dispose();
      meadowTex.dispose();
      contactShadowTex.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [flowers]);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#FCEEF2] to-[#F7DAE2] p-6 text-center">
        <div className="webgl-hud-surface max-w-md rounded-3xl p-6">
          <p className="font-display text-2xl font-semibold text-[#4A2535]">
            Botanical Garden Ready
          </p>
          <p className="mt-2 text-sm text-[#7D5666]">
            Select any flower from the garden bar below to watch it bloom and read its friendship message.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="garden-webgl-container"
      className="h-full w-full cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D pastel flower garden"
    />
  );
}
