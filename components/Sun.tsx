import React, { useRef, useState, useMemo } from 'react';
import { useFrame, ThreeElements } from '@react-three/fiber';
import { Mesh, MathUtils, Vector3, AdditiveBlending, DoubleSide, Group } from 'three';
import { PlanetData } from '../types';
import { SUN_DATA } from '../constants';
import { Html } from '@react-three/drei';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface SunProps {
  radius?: number;
  onSelect: (data: PlanetData) => void;
  isSelected: boolean;
}

export const Sun: React.FC<SunProps> = ({ radius = 4, onSelect, isSelected }) => {
  const meshRef = useRef<Mesh>(null);
  const glowRef = useRef<Mesh>(null);
  const shaftsRef = useRef<Group>(null);
  const [hovered, setHover] = useState(false);

  // Memoize Sun Data with current radius
  const data = useMemo(() => ({
      ...SUN_DATA,
      radius
  }), [radius]);

  // Generate random parameters for light shafts
  const shafts = useMemo(() => {
    return new Array(6).fill(0).map(() => ({
      rx: Math.random() * Math.PI,
      ry: Math.random() * Math.PI,
      rz: Math.random() * Math.PI,
      scale: 0.8 + Math.random() * 0.5,
      width: 1.5 + Math.random(),
      length: 12 + Math.random() * 8,
      speed: (Math.random() - 0.5) * 0.02
    }));
  }, []);

  useFrame((state, delta) => {
    const active = hovered || isSelected;

    // 1. Core Sun Animation
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.05;
      
      const targetIntensity = active ? 6.0 : 4.0;
      const material = meshRef.current.material as any;
      if (material.emissiveIntensity !== undefined) {
         material.emissiveIntensity = MathUtils.lerp(material.emissiveIntensity, targetIntensity, delta * 3);
      }

      const targetScale = active ? 1.05 : 1.0;
      meshRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), delta * 5);
    }

    // 2. Glow Pulse Animation
    if (glowRef.current) {
        const baseScale = active ? 1.35 : 1.25;
        const pulse = Math.sin(state.clock.elapsedTime * 2) * 0.02;
        
        const currentScale = glowRef.current.scale.x;
        const targetGlowScale = baseScale + pulse;
        const newScale = MathUtils.lerp(currentScale, targetGlowScale, delta * 5);
        
        glowRef.current.scale.setScalar(newScale);
    }

    // 3. Light Shafts Animation
    if (shaftsRef.current) {
      shaftsRef.current.rotation.y -= delta * 0.05;
      shaftsRef.current.rotation.z += delta * 0.02;
    }
  });

  const handlePointerOver = (e: any) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
    setHover(true);
  };

  const handlePointerOut = (e: any) => {
    document.body.style.cursor = 'auto';
    setHover(false);
  };

  const handleClick = (e: any) => {
      e.stopPropagation();
      onSelect(data);
  }

  return (
    <group
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
    >
      {/* 
         Main Solar Light 
         - Increased intensity for dramatic highlights
         - Warm yellowish-white color
      */}
      <pointLight 
        intensity={5} 
        decay={0} 
        distance={2000} 
        color="#fffec4" 
      />
      
      {/* 
         Ambient/Fill Light 
         - Replaces flat ambientLight with HemisphereLight
         - Creates dramatic contrast: Warm sun side vs Cool deep space side
      */}
      <hemisphereLight 
        args={['#202050', '#000000', 0.2]} 
      />

      {/* Core Sun */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshStandardMaterial
          emissive="#FDB813"
          emissiveIntensity={4}
          color="#FDB813"
          toneMapped={false}
        />
        {/* Label on Hover/Select */}
        {(hovered || isSelected) && (
            <Html distanceFactor={20} position={[0, radius * 1.5, 0]}>
                <div className={`pointer-events-none px-3 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap backdrop-blur-md border border-white/20 shadow-xl transition-colors duration-200 ${isSelected ? 'bg-orange-500/80' : 'bg-gray-900/60'}`}>
                The Sun
                </div>
            </Html>
        )}
      </mesh>

      {/* Inner Glow (Corona) */}
      <mesh ref={glowRef} position={[0, 0, 0]}>
        <sphereGeometry args={[radius * 1.25, 32, 32]} />
        <meshBasicMaterial
          color="#ffaa00"
          transparent
          opacity={0.4}
          side={DoubleSide} 
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Outer Halo */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[radius * 3, 32, 32]} />
        <meshBasicMaterial
          color="#ff4400"
          transparent
          opacity={0.1}
          side={DoubleSide} 
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Volumetric Light Shafts */}
      <group ref={shaftsRef}>
        {shafts.map((props, i) => (
          <mesh 
            key={i} 
            rotation={[props.rx, props.ry, props.rz]}
          >
             <coneGeometry args={[radius * props.width, radius * props.length, 32, 1, true]} />
             <meshBasicMaterial 
                color="#fff5cc" 
                transparent 
                opacity={0.04} 
                side={DoubleSide} 
                blending={AdditiveBlending} 
                depthWrite={false}
             />
          </mesh>
        ))}
      </group>
      
      {/* Selected Indicator Ring (Subtle) */}
      {isSelected && (
         <mesh rotation={[Math.PI / 2, 0, 0]}>
             <ringGeometry args={[radius * 1.8, radius * 1.9, 64]} />
             <meshBasicMaterial color="#FDB813" transparent opacity={0.3} side={DoubleSide} />
         </mesh>
      )}
    </group>
  );
};