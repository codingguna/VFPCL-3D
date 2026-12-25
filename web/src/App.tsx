import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { DoorOpen, Eye, EyeOff, Moon, Sun, Sunrise, Wrench, X } from 'lucide-react';
import { BottleStudio } from './components/BottleStudio';
import { DoorKey, DoorsState, SceneMeta, ShopScene } from './components/ShopScene';
import {
  CAMERA_VIEWS,
  LightingMode,
  MACHINES,
  MachineId,
  PRODUCTS,
  ProductId,
} from './data/catalog';

const DOOR_LABELS: Array<{ key: DoorKey; label: string; kind: string }> = [
  { key: 'frontShutter', label: 'Front Shutter', kind: 'Wide Rolling' },
  { key: 'oilShutter', label: 'Oil Storage Shutter', kind: 'Wide Rolling' },
  { key: 'rawShutter', label: 'Raw Material Shutter', kind: 'Wide Rolling' },
  { key: 'sideDoor', label: 'Side Door', kind: 'Single Hinged' },
  { key: 'restroomDoor', label: 'Restroom Door', kind: 'Single Hinged' },
];

function LoadingScreen({ visible }: { visible: boolean }) {
  const { progress } = useProgress();
  if (!visible) return null;
  return (
    <div className="loader-overlay">
      <img className="loader-logo" src="/icons/vfpcl-logo.png" alt="VFPCL Logo" />
      <div className="brand-eyebrow">Vanur Farmer Producer Co. Ltd.</div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>Loading 3D Shop &amp; Unit…</div>
      <div className="loader-bar-wrap">
        <div className="loader-bar-fill" style={{ width: `${Math.max(8, progress)}%` }} />
      </div>
      <div style={{ fontSize: 12, color: '#94a3b8' }}>{Math.round(progress)}%</div>
    </div>
  );
}

function SceneReadySignal({ onReady }: { onReady: () => void }) {
  const { active } = useProgress();
  useEffect(() => {
    if (!active) onReady();
  }, [active, onReady]);
  return null;
}

export default function App() {
  const [meta, setMeta] = useState<SceneMeta | null>(null);
  const [metaError, setMetaError] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);

  const [activeView, setActiveView] = useState<string>('front');
  const [cameraRequestId, setCameraRequestId] = useState(0);
  const [roofVisible, setRoofVisible] = useState(true);
  const [lightingMode, setLightingMode] = useState<LightingMode>('day');

  const [doorsOpenMenu, setDoorsOpenMenu] = useState(false);
  const [doorsState, setDoorsState] = useState<DoorsState>({
    frontShutter: true,
    oilShutter: true,
    rawShutter: true,
    sideDoor: true,
    restroomDoor: true,
  });

  const [selectedProduct, setSelectedProduct] = useState<ProductId | null>(null);
  const [selectedMachine, setSelectedMachine] = useState<MachineId | null>(null);

  useEffect(() => {
    fetch('/models/scene_meta.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<SceneMeta>;
      })
      .then(setMeta)
      .catch((err) => setMetaError(String(err)));
  }, []);

  const currentCamKey =
    CAMERA_VIEWS.find((v) => v.id === activeView)?.cameraKey ?? 'Cam_Front';

  const handleSelectView = (viewId: string) => {
    setActiveView(viewId);
    setCameraRequestId((n) => n + 1);
    if (viewId === 'cutaway' || viewId === 'storage') {
      setRoofVisible(false);
    }
    if (viewId === 'front') {
      setRoofVisible(true);
    }
  };

  const handleToggleRoof = () => {
    setRoofVisible((prev) => {
      const next = !prev;
      if (!next && activeView === 'front') {
        setActiveView('cutaway');
        setCameraRequestId((n) => n + 1);
      }
      return next;
    });
  };

  const handleToggleDoor = (key: DoorKey) => {
    setDoorsState((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const setAllDoors = (open: boolean) => {
    setDoorsState({
      frontShutter: open,
      oilShutter: open,
      rawShutter: open,
      sideDoor: open,
      restroomDoor: open,
    });
  };

  if (metaError) {
    return (
      <div className="loader-overlay">
        <div style={{ fontSize: 16, fontWeight: 700, color: '#f87171' }}>
          Failed to load 3D scene metadata
        </div>
        <div style={{ fontSize: 13, color: '#cbd5e1' }}>{metaError}</div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <LoadingScreen visible={!meta || !sceneReady} />

      <div className="canvas-wrap">
        {meta && (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{
              position: meta.cameras.Cam_Front?.position ?? [0.5, 2.75, 9.8],
              fov: meta.cameras.Cam_Front?.fov ?? 42.6,
              near: 0.08,
              far: 120,
            }}
          >
            <Suspense fallback={null}>
              <ShopScene
                meta={meta}
                activeCameraKey={currentCamKey}
                cameraRequestId={cameraRequestId}
                roofVisible={roofVisible}
                lightingMode={lightingMode}
                doorsState={doorsState}
                onToggleDoor={handleToggleDoor}
                onSelectProduct={(id) => {
                  setSelectedMachine(null);
                  setSelectedProduct(id);
                }}
                onSelectMachine={(id) => {
                  setSelectedProduct(null);
                  setSelectedMachine(id);
                }}
              />
              <SceneReadySignal onReady={() => setSceneReady(true)} />
            </Suspense>
          </Canvas>
        )}
      </div>

      {/* Brand badge */}
      <div className="brand-card glass-panel">
        <img className="brand-logo" src="/icons/vfpcl-logo.png" alt="VFPCL Logo" />
        <div className="brand-text">
          <div className="brand-eyebrow">Siraazhi · Wood-Pressed Oils</div>
          <div className="brand-title">Vanur Farmer Producer Co. Ltd.</div>
          <div className="brand-sub">Kiliyanur / Thailapuram · Interactive 3D Shop &amp; Unit</div>
        </div>
      </div>

      {/* Top right controls */}
      <div className="top-controls">
        <button
          className={`ctrl-btn ${doorsOpenMenu ? 'active' : ''}`}
          onClick={() => setDoorsOpenMenu((o) => !o)}
          title="Animate shutters and hinged doors"
        >
          <DoorOpen size={15} />
          Doors
        </button>

        <button
          className={`ctrl-btn ${!roofVisible ? 'active' : ''}`}
          onClick={handleToggleRoof}
          title="Toggle roof visibility for cutaway view"
        >
          {roofVisible ? <EyeOff size={15} /> : <Eye size={15} />}
          {roofVisible ? 'Hide Roof' : 'Show Roof'}
        </button>

        <div className="segmented glass-panel" role="group" aria-label="Lighting mode">
          <button
            className={`seg-btn ${lightingMode === 'day' ? 'active' : ''}`}
            onClick={() => setLightingMode('day')}
          >
            <Sun size={13} /> Day
          </button>
          <button
            className={`seg-btn ${lightingMode === 'sunset' ? 'active' : ''}`}
            onClick={() => setLightingMode('sunset')}
          >
            <Sunrise size={13} /> Sunset
          </button>
          <button
            className={`seg-btn ${lightingMode === 'night' ? 'active' : ''}`}
            onClick={() => setLightingMode('night')}
          >
            <Moon size={13} /> Night
          </button>
        </div>
      </div>

      {/* Animated Doors & Shutters control panel */}
      {doorsOpenMenu && (
        <div className="doors-panel glass-panel">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div>
              <div className="brand-eyebrow">Live Animation</div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>Doors &amp; Shutters</div>
            </div>
            <button
              className="close-btn"
              onClick={() => setDoorsOpenMenu(false)}
              aria-label="Close doors panel"
            >
              <X size={14} />
            </button>
          </div>

          <div className="door-list">
            {DOOR_LABELS.map(({ key, label, kind }) => {
              const isOpen = doorsState[key];
              return (
                <button
                  key={key}
                  className="door-row"
                  onClick={() => handleToggleDoor(key)}
                >
                  <div style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: '#f8fafc' }}>{label}</div>
                    <div style={{ fontSize: 10.5, color: '#94a3b8' }}>{kind}</div>
                  </div>
                  <span className={`door-badge ${isOpen ? 'open' : 'closed'}`}>
                    {isOpen ? 'Open' : 'Closed'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="door-actions">
            <button className="door-action-btn" onClick={() => setAllDoors(true)}>
              Open All
            </button>
            <button className="door-action-btn" onClick={() => setAllDoors(false)}>
              Close All
            </button>
          </div>
        </div>
      )}

      {/* Machine inspector card */}
      {selectedMachine && (
        <div className="inspector-card glass-panel">
          <div className="card-header">
            <div>
              <div className="brand-eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <Wrench size={12} /> {MACHINES[selectedMachine].bay}
              </div>
              <h3 style={{ fontSize: 16 }}>{MACHINES[selectedMachine].name}</h3>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                {MACHINES[selectedMachine].subtitle}
              </div>
            </div>
            <button
              className="close-btn"
              onClick={() => setSelectedMachine(null)}
              aria-label="Close machine details"
            >
              <X size={15} />
            </button>
          </div>
          <p style={{ fontSize: 12.5, lineHeight: 1.5, color: '#cbd5e1' }}>
            {MACHINES[selectedMachine].description}
          </p>
          <ul className="card-list">
            {MACHINES[selectedMachine].highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Bottle 360 Studio Preview modal */}
      {selectedProduct && (
        <BottleStudio
          product={PRODUCTS[selectedProduct]}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {/* Hint pill */}
      <div className="hint-pill">
        Drag to orbit · Scroll to zoom · Click any bottle, machine, door, or shutter
      </div>

      {/* Bottom tour camera bar */}
      <nav className="tour-bar glass-panel" aria-label="Camera tour">
        {CAMERA_VIEWS.map((view) => (
          <button
            key={view.id}
            className={`tour-btn ${activeView === view.id ? 'active' : ''}`}
            onClick={() => handleSelectView(view.id)}
          >
            {view.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
