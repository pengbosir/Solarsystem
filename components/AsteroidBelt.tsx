import React, { useLayoutEffect, useRef, useMemo } from 'react';
import { useFrame, ThreeElements } from '@react-three/fiber';
import { InstancedMesh, Object3D, Color } from 'three';
import { ScaleMode } from '../types';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface AsteroidBeltProps {
  scaleMode: ScaleMode;
}

export const AsteroidBelt: React.FC<AsteroidBeltProps> = ({ scaleMode }) => {
  const meshRef = useRef<InstancedMesh>(null);
  const asteroidCount = 800;
  
  // Define belt dimensions based on scale mode
  const { innerRadius, outerRadius } = useMemo(() => {
    if (scaleMode === 'cinematic') {
      return { innerRadius: 36, outerRadius: 42 }; // Between Mars(30) and Jupiter(45)
    } else {
      return { innerRadius: 80, outerRadius: 100 }; // Between Mars(60) and Jupiter(120)
    }
  }, [scaleMode]);

  const dummy = useMemo(() => new Object3D(), []);
  
  // Store random properties for each asteroid
  const asteroids = useMemo(() => {
    return new Array(asteroidCount).fill(0).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      // Add some vertical spread
      const spreadY = (Math.random() - 0.5) * 2; 
      
      return {
        angle,
        radius,
        spreadY,
        scale: 0.1 + Math.random() * 0.3,
        rotationSpeed: Math.random() * 0.02,
        speed: 0.05 + Math.random() * 0.05 // Orbital speed variance
      };
    });
  }, [innerRadius, outerRadius]);

  useLayoutEffect(() => {
    if (!meshRef.current) return;

    asteroids.forEach((data, i) => {
      const { angle, radius, spreadY, scale } = data;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      dummy.position.set(x, spreadY, z);
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      // Give them a rocky color variation
      meshRef.current!.setColorAt(i, new Color(Math.random() > 0.5 ? '#8B7355' : '#696969'));
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
    meshRef.current.instanceColor!.needsUpdate = true;
  }, [asteroids, dummy]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    // Rotate the entire belt slowly
    meshRef.current.rotation.y += delta * 0.02;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, asteroidCount]}>
      <dodecahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color="#8B7355" roughness={0.9} />
    </instancedMesh>
  );
};
