import { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import { Eye, EyeOff, Moon, Sun, Sunrise, Wrench, X } from 'lucide-react';
import { BottleStudio } from './components/BottleStudio';
import { SceneMeta, ShopScene } from './components/ShopScene';
import {
  CAMERA_VIEWS,
  LightingMode,
  MACHINES,
  MachineId,
  PRODUCTS,
  ProductId,
} from './data/catalog';

function LoadingScreen({ visible }: { visible: boolean }) {
  const { progress } = useProgress();
  if (!visible) return null;
  return (
    <div className="loader-overlay">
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
    if (viewId === 'cutaway') {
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
              position: meta.cameras.Cam_Front?.position ?? [0.2, 2.35, 9.2],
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
        <div className="brand-eyebrow">Siraazhi · Wood-Pressed Oils</div>
        <div className="brand-title">Vanur Farmer Producer Co. Ltd.</div>
        <div className="brand-sub">Kiliyanur / Thailapuram · Interactive 3D Shop &amp; Unit</div>
      </div>

      {/* Top right controls */}
      <div className="top-controls">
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
        Drag to orbit · Scroll to zoom · Click any bottle or machine to inspect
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
