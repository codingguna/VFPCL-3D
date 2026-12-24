import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { MessageCircle, X } from 'lucide-react';
import { ProductInfo } from '../data/catalog';

interface BottleStudioProps {
  product: ProductInfo;
  onClose: () => void;
}

function StudioProductMesh({ product }: { product: ProductInfo }) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  if (product.kind === 'can') {
    return (
      <group ref={groupRef} position={[0, -0.15, 0]}>
        {/* Outer translucent jerrycan */}
        <RoundedBox args={[1.15, 1.72, 0.78]} radius={0.14} smoothness={4} position={[0, 0, 0]}>
          <meshPhysicalMaterial
            color="#f5faf7"
            transparent
            opacity={0.3}
            roughness={0.06}
            clearcoat={1}
            reflectivity={0.9}
          />
        </RoundedBox>
        {/* Golden oil core */}
        <RoundedBox args={[1.03, 1.38, 0.68]} radius={0.1} smoothness={4} position={[0, -0.11, 0]}>
          <meshPhysicalMaterial
            color={product.oilColor}
            emissive={product.oilEmissive}
            roughness={0.08}
            clearcoat={0.9}
          />
        </RoundedBox>
        {/* Molded side handle */}
        <RoundedBox args={[0.42, 0.22, 0.2]} radius={0.06} smoothness={3} position={[-0.28, 0.94, 0]}>
          <meshPhysicalMaterial color="#eef5f0" transparent opacity={0.48} roughness={0.14} />
        </RoundedBox>
        {/* Cap */}
        <mesh position={[0.28, 0.96, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.22, 32]} />
          <meshStandardMaterial color={product.capColor} roughness={0.28} />
        </mesh>
        {/* Front label */}
        <mesh position={[0, -0.05, 0.405]}>
          <planeGeometry args={[0.84, 0.98]} />
          <meshStandardMaterial color={product.labelColor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.28, 0.412]}>
          <planeGeometry args={[0.7, 0.2]} />
          <meshStandardMaterial color={product.labelAccent} roughness={0.35} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[0, -0.95, 0]}>
      {/* Rich glossy oil liquid inside */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[0.35, 0.36, 1.24, 40]} />
        <meshPhysicalMaterial
          color={product.oilColor}
          emissive={product.oilEmissive}
          roughness={0.06}
          clearcoat={0.9}
        />
      </mesh>
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.26, 0.35, 0.14, 40]} />
        <meshPhysicalMaterial
          color={product.oilColor}
          emissive={product.oilEmissive}
          roughness={0.06}
          clearcoat={0.9}
        />
      </mesh>

      {/* Clear contoured PET outer bottle */}
      <mesh position={[0, 0.75, 0]}>
        <cylinderGeometry args={[0.38, 0.39, 1.34, 48]} />
        <meshPhysicalMaterial
          color="#f4fbf6"
          transparent
          opacity={0.28}
          roughness={0.05}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <cylinderGeometry args={[0.16, 0.38, 0.32, 48]} />
        <meshPhysicalMaterial
          color="#f4fbf6"
          transparent
          opacity={0.28}
          roughness={0.05}
          clearcoat={1}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <cylinderGeometry args={[0.145, 0.155, 0.14, 32]} />
        <meshPhysicalMaterial
          color="#f4fbf6"
          transparent
          opacity={0.35}
          roughness={0.08}
          clearcoat={1}
        />
      </mesh>

      {/* Wrap label */}
      <mesh position={[0, 0.84, 0]}>
        <cylinderGeometry args={[0.395, 0.395, 0.62, 48, 1, true]} />
        <meshStandardMaterial color={product.labelColor} roughness={0.36} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.07, 0]}>
        <cylinderGeometry args={[0.398, 0.398, 0.1, 48, 1, true]} />
        <meshStandardMaterial color={product.labelAccent} roughness={0.34} side={THREE.DoubleSide} />
      </mesh>

      {/* Screw cap */}
      <mesh position={[0, 1.94, 0]}>
        <cylinderGeometry args={[0.165, 0.165, 0.22, 32]} />
        <meshStandardMaterial color={product.capColor} roughness={0.26} />
      </mesh>
    </group>
  );
}

export function BottleStudio({ product, onClose }: BottleStudioProps) {
  const [size, setSize] = useState(product.defaultSize);
  const waText = encodeURIComponent(
    `Hello Vanur FPCL! I'm interested in ${product.name} (${size}). Could you share price and availability?`
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="studio-modal" onClick={(e) => e.stopPropagation()}>
        <div className="studio-viewport">
          <Canvas shadows camera={{ position: [0, 0.35, 3.6], fov: 36 }} dpr={[1, 2]}>
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 6, 5]} intensity={2.2} castShadow />
            <directionalLight position={[-4, 3, -3]} intensity={0.9} color="#fde68a" />
            <Environment preset="studio" environmentIntensity={0.8} />
            <StudioProductMesh product={product} />
            <ContactShadows position={[0, -1.02, 0]} opacity={0.45} scale={5} blur={2.4} />
            <OrbitControls enablePan={false} minDistance={2.2} maxDistance={5.5} />
          </Canvas>
          <span className="studio-drag-note">Drag to rotate 360° · Scroll to zoom</span>
        </div>

        <div className="studio-info">
          <div className="card-header">
            <div>
              <div className="brand-eyebrow">{product.brand}</div>
              <h2 style={{ fontSize: 19, lineHeight: 1.25 }}>{product.name}</h2>
              <div style={{ fontSize: 13, color: '#fde047', marginTop: 3 }}>{product.tamilName}</div>
            </div>
            <button className="close-btn" onClick={onClose} aria-label="Close preview">
              <X size={16} />
            </button>
          </div>

          <p style={{ fontSize: 13, lineHeight: 1.55, color: '#cbd5e1' }}>{product.description}</p>

          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
            <strong style={{ color: '#f8fafc' }}>Extraction:</strong> {product.method}
          </div>

          <div>
            <div style={{ fontSize: 11.5, color: '#94a3b8', marginBottom: 4 }}>Available Sizes</div>
            <div className="size-row">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  className={`size-chip ${size === s ? 'active' : ''}`}
                  onClick={() => setSize(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <ul className="card-list">
            {product.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>

          <div className="cta-row">
            <a
              className="cta-primary"
              href={`https://wa.me/919751680093?text=${waText}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={16} />
              Inquire on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
