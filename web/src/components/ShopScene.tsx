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

interface ShopSceneProps {
  meta: SceneMeta;
  activeCameraKey: string;
  cameraRequestId: number;
  roofVisible: boolean;
  lightingMode: LightingMode;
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
    ambientInt: 0.45,
    hemiSky: '#d8ecff',
    hemiGround: '#8b6a48',
    hemiInt: 0.75,
    sunPos: [9, 14, 11],
    sunColor: '#fff5e1',
    sunInt: 2.3,
    interiorInt: 2.6,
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
    interiorInt: 5.2,
    envInt: 0.45,
  },
  night: {
    bg: '#101826',
    fogColor: '#131d2d',
    ambientInt: 0.22,
    hemiSky: '#3b4e73',
    hemiGround: '#1a1e24',
    hemiInt: 0.32,
    sunPos: [6, 12, 8],
    sunColor: '#9db8ff',
    sunInt: 0.45,
    interiorInt: 8.5,
    envInt: 0.22,
  },
};

function findInteractiveHit(obj: THREE.Object3D): {
  product: ProductId | null;
  machine: MachineId | null;
} {
  let curr: THREE.Object3D | null = obj;
  while (curr) {
    const prod = matchProductId(curr.name);
    if (prod) return { product: prod, machine: null };
    const mach = matchMachineId(curr.name);
    if (mach) return { product: null, machine: mach };
    curr = curr.parent;
  }
  return { product: null, machine: null };
}

export function ShopScene({
  meta,
  activeCameraKey,
  cameraRequestId,
  roofVisible,
  lightingMode,
  onSelectProduct,
  onSelectMachine,
}: ShopSceneProps) {
  const { scene } = useGLTF(meta.glb);
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  // Animation transition goal
  const goalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
    fov: number;
  }>({
    active: false,
    pos: new THREE.Vector3(0.2, 2.35, 9.2),
    target: new THREE.Vector3(0, 2.0, -1.5),
    fov: 42.6,
  });

  // Enable shadows & tweak transparency cleanly on loaded GLB meshes
  useEffect(() => {
    scene.traverse((child) => {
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
      }
    });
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

  // Smooth camera glide
  useFrame((_, rawDelta) => {
    const g = goalRef.current;
    if (!g.active || !controlsRef.current) return;
    const dt = Math.min(rawDelta, 0.05);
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
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    const hit = findInteractiveHit(e.object);
    if (hit.product || hit.machine) {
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
      <fog attach="fog" args={[light.fogColor, 18, 42]} />

      <ambientLight intensity={light.ambientInt} />
      <hemisphereLight args={[light.hemiSky, light.hemiGround, light.hemiInt]} />
      <directionalLight
        position={light.sunPos}
        intensity={light.sunInt}
        color={light.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />

      {/* Interior practical lights for showcase, manufacturing bay & office */}
      <pointLight
        position={[-0.95, 2.35, -0.3]}
        intensity={light.interiorInt}
        distance={6}
        decay={2}
        color="#fff6e0"
      />
      <pointLight
        position={[-2.15, 2.85, -3.5]}
        intensity={light.interiorInt * 1.4}
        distance={9}
        decay={2}
        color="#eef6ff"
      />
      <pointLight
        position={[2.3, 2.7, -2.5]}
        intensity={light.interiorInt * 1.15}
        distance={8}
        decay={2}
        color="#ffefc9"
      />

      <Environment preset={lightingMode === 'night' ? 'night' : 'city'} environmentIntensity={light.envInt} />

      <primitive
        object={scene}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />

      <ContactShadows
        position={[0, 0.01, -2.5]}
        opacity={lightingMode === 'night' ? 0.55 : 0.35}
        scale={22}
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
