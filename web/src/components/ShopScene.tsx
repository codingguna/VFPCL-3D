import { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  LightingMode,
  MachineId,
  ProductId,
  matchMachineId,
  matchProductId,
} from '../data/catalog';

export interface SceneMeta {
  glb: string;
  cameras: Record<
    string,
    {
      position: [number, number, number];
      target: [number, number, number];
      fov: number;
    }
  >;
  roofObjects: string[];
}

export type DoorKey = 'frontShutter' | 'oilShutter' | 'rawShutter' | 'sideDoor' | 'restroomDoor';

export interface DoorsState {
  frontShutter: boolean;
  oilShutter: boolean;
  rawShutter: boolean;
  sideDoor: boolean;
  restroomDoor: boolean;
}

interface ShopSceneProps {
  meta: SceneMeta;
  activeCameraKey: string;
  cameraRequestId: number;
  roofVisible: boolean;
  lightingMode: LightingMode;
  doorsState: DoorsState;
  onToggleDoor: (key: DoorKey) => void;
  onSelectProduct: (id: ProductId) => void;
  onSelectMachine: (id: MachineId) => void;
}

const LIGHTING_PRESETS: Record<
  LightingMode,
  {
    bg: string;
    fogColor: string;
    ambientInt: number;
    hemiSky: string;
    hemiGround: string;
    hemiInt: number;
    sunPos: [number, number, number];
    sunColor: string;
    sunInt: number;
    interiorInt: number;
    envInt: number;
  }
> = {
  day: {
    bg: '#b9d5ea',
    fogColor: '#cfe2f0',
    ambientInt: 0.48,
    hemiSky: '#d8ecff',
    hemiGround: '#8b6a48',
    hemiInt: 0.78,
    sunPos: [9, 14, 11],
    sunColor: '#fff5e1',
    sunInt: 2.3,
    interiorInt: 2.8,
    envInt: 0.65,
  },
  sunset: {
    bg: '#c78c62',
    fogColor: '#d19870',
    ambientInt: 0.35,
    hemiSky: '#ffb77d',
    hemiGround: '#593d2b',
    hemiInt: 0.55,
    sunPos: [-12, 5.5, 9],
    sunColor: '#ff9d52',
    sunInt: 2.0,
    interiorInt: 5.5,
    envInt: 0.45,
  },
  night: {
    bg: '#101826',
    fogColor: '#131d2d',
    ambientInt: 0.24,
    hemiSky: '#3b4e73',
    hemiGround: '#1a1e24',
    hemiInt: 0.34,
    sunPos: [6, 12, 8],
    sunColor: '#9db8ff',
    sunInt: 0.45,
    interiorInt: 9.0,
    envInt: 0.22,
  },
};

function matchDoorKey(objectName: string): DoorKey | null {
  if (objectName.includes('Shutter_Front_Blade') || objectName.includes('Front_Shutter_Hood')) {
    return 'frontShutter';
  }
  if (objectName.includes('Shutter_Oil_Blade') || objectName.includes('Oil_Shutter_Hood')) {
    return 'oilShutter';
  }
  if (objectName.includes('Shutter_Raw_Blade') || objectName.includes('Raw_Shutter_Hood')) {
    return 'rawShutter';
  }
  if (objectName.includes('Side_Door_Pivot') || objectName.includes('Side_Door_Handle')) {
    return 'sideDoor';
  }
  if (objectName.includes('RR_Door_Pivot')) {
    return 'restroomDoor';
  }
  return null;
}

function findInteractiveHit(obj: THREE.Object3D): {
  product: ProductId | null;
  machine: MachineId | null;
  door: DoorKey | null;
} {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    const prod = matchProductId(curr.name);
    if (prod) return { product: prod, machine: null, door: null };
    const mach = matchMachineId(curr.name);
    if (mach) return { product: null, machine: mach, door: null };
    const door = matchDoorKey(curr.name);
    if (door) return { product: null, machine: null, door };
    curr = curr.parent;
  }
  return { product: null, machine: null, door: null };
}

export function ShopScene({
  meta,
  activeCameraKey,
  cameraRequestId,
  roofVisible,
  lightingMode,
  doorsState,
  onToggleDoor,
  onSelectProduct,
  onSelectMachine,
}: ShopSceneProps) {
  const { scene } = useGLTF(meta.glb);
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  // Refs to animated shutter blades & hinged door pivots
  const doorRefs = useRef<Partial<Record<DoorKey, THREE.Object3D>>>({});

  // Camera transition goal
  const goalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
    fov: number;
  }>({
    active: false,
    pos: new THREE.Vector3(0.5, 2.75, 9.8),
    target: new THREE.Vector3(-0.2, 1.8, -2.2),
    fov: 42.6,
  });

  // Setup shadows, material transparency, and grab animated door/shutter references
  useEffect(() => {
    const found: Partial<Record<DoorKey, THREE.Object3D>> = {};
    scene.traverse((child) => {
      if (child.name === 'Shutter_Front_Blade') found.frontShutter = child;
      if (child.name === 'Shutter_Oil_Blade') found.oilShutter = child;
      if (child.name === 'Shutter_Raw_Blade') found.rawShutter = child;
      if (child.name === 'Side_Door_Pivot') found.sideDoor = child;
      if (child.name === 'RR_Door_Pivot') found.restroomDoor = child;

      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = !mesh.name.includes('Glass') && !mesh.name.includes('Ground_Soil');
        mesh.receiveShadow = true;

        const mat = mesh.material as THREE.MeshStandardMaterial | undefined;
        if (mat && mat.name === 'Mat_Glass') {
          mat.transparent = true;
          mat.opacity = 0.14;
          mat.depthWrite = false;
        }
        if (mat && mat.name === 'Mat_PET_Clear') {
          mat.transparent = true;
          mat.opacity = 0.28;
          mat.depthWrite = false;
          mat.roughness = 0.08;
        }
        if (mat && mat.name.startsWith('Mat_Sign_')) {
          mat.side = THREE.DoubleSide;
          mat.roughness = 0.65;
        }
        if (mat && mat.name === 'Mat_Shutter_Grey') {
          mat.side = THREE.DoubleSide;
        }
      }
    });
    doorRefs.current = found;
  }, [scene]);

  // Toggle roof visibility
  const roofSet = useMemo(() => new Set(meta.roofObjects), [meta.roofObjects]);
  useEffect(() => {
    scene.traverse((child) => {
      if (roofSet.has(child.name)) {
        child.visible = roofVisible;
      }
    });
  }, [scene, roofSet, roofVisible]);

  // Trigger camera transition whenever activeCameraKey or cameraRequestId changes
  useEffect(() => {
    const camDef = meta.cameras[activeCameraKey];
    if (!camDef) return;
    goalRef.current.pos.set(...camDef.position);
    goalRef.current.target.set(...camDef.target);
    goalRef.current.fov = camDef.fov;
    goalRef.current.active = true;
  }, [activeCameraKey, cameraRequestId, meta]);

  // Smooth camera glide + smooth rolling shutter / hinged door animation
  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const doorAlpha = 1 - Math.exp(-5.5 * dt);

    // Roll shutters cleanly out of top hood (Three.js Y-up => vertical axis is scale.y!)
    const shutterMap: Array<[DoorKey, THREE.Object3D | undefined]> = [
      ['frontShutter', doorRefs.current.frontShutter],
      ['oilShutter', doorRefs.current.oilShutter],
      ['rawShutter', doorRefs.current.rawShutter],
    ];
    for (const [key, obj] of shutterMap) {
      if (!obj) continue;
      const targetScaleY = doorsState[key] ? 0.08 : 1.0;
      obj.scale.y = THREE.MathUtils.lerp(obj.scale.y, targetScaleY, doorAlpha);
    }

    // Swing hinged doors smoothly around their hinge edge (Three.js vertical axis is rotation.y!)
    const sideDoor = doorRefs.current.sideDoor;
    if (sideDoor) {
      const targetYaw = doorsState.sideDoor ? -1.25 : 0.0;
      sideDoor.rotation.y = THREE.MathUtils.lerp(sideDoor.rotation.y, targetYaw, doorAlpha);
    }
    const rrDoor = doorRefs.current.restroomDoor;
    if (rrDoor) {
      const targetYaw = doorsState.restroomDoor ? 1.15 : 0.0;
      rrDoor.rotation.y = THREE.MathUtils.lerp(rrDoor.rotation.y, targetYaw, doorAlpha);
    }

    // Camera transition
    const g = goalRef.current;
    if (!g.active || !controlsRef.current) return;
    const alpha = 1 - Math.exp(-5.0 * dt);

    camera.position.lerp(g.pos, alpha);
    controlsRef.current.target.lerp(g.target, alpha);
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, g.fov, alpha);
      camera.updateProjectionMatrix();
    }
    controlsRef.current.update();

    if (
      camera.position.distanceTo(g.pos) < 0.03 &&
      controlsRef.current.target.distanceTo(g.target) < 0.03
    ) {
      g.active = false;
    }
  });

  const light = LIGHTING_PRESETS[lightingMode];

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const hit = findInteractiveHit(e.object);
    if (hit.product) {
      e.stopPropagation();
      onSelectProduct(hit.product);
    } else if (hit.machine) {
      e.stopPropagation();
      onSelectMachine(hit.machine);
    } else if (hit.door) {
      e.stopPropagation();
      onToggleDoor(hit.door);
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    const hit = findInteractiveHit(e.object);
    if (hit.product || hit.machine || hit.door) {
      e.stopPropagation();
      document.body.style.cursor = 'pointer';
    }
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'auto';
  };

  return (
    <>
      <color attach="background" args={[light.bg]} />
      <fog attach="fog" args={[light.fogColor, 20, 48]} />

      <ambientLight intensity={light.ambientInt} />
      <hemisphereLight args={[light.hemiSky, light.hemiGround, light.hemiInt]} />
      <directionalLight
        position={light.sunPos}
        intensity={light.sunInt}
        color={light.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={9}
        shadow-camera-bottom={-9}
        shadow-bias={-0.0005}
      />

      {/* Interior practical lights */}
      <pointLight position={[0, 2.6, -1.2]} intensity={light.interiorInt} distance={7} decay={2} color="#fff6e0" />
      <pointLight position={[-2.8, 2.9, -3.2]} intensity={light.interiorInt * 1.4} distance={10} decay={2} color="#eef6ff" />
      <pointLight position={[3.2, 2.8, -2.8]} intensity={light.interiorInt * 1.2} distance={9} decay={2} color="#ffefc9" />
      <pointLight position={[0, 2.9, -7.6]} intensity={light.interiorInt * 1.25} distance={10} decay={2} color="#fff4df" />

      <Environment preset={lightingMode === 'night' ? 'night' : 'city'} environmentIntensity={light.envInt} />

      <primitive
        object={scene}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      <ContactShadows
        position={[0, 0.01, -3.0]}
        opacity={lightingMode === 'night' ? 0.55 : 0.32}
        scale={18}
        blur={2.2}
        far={8}
      />

      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        minDistance={0.55}
        maxDistance={22}
        maxPolarAngle={Math.PI * 0.495}
        onStart={() => {
          goalRef.current.active = false;
        }}
      />
    </>
  );
}

useGLTF.preload('/models/vanur_fpc_shop.glb');
