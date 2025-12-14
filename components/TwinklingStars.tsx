import React, { useRef, useMemo } from 'react';
import { useFrame, ThreeElements } from '@react-three/fiber';
import { Points, Color, AdditiveBlending, ShaderMaterial } from 'three';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

export const TwinklingStars = ({ count = 6000 }) => {
  const pointsRef = useRef<Points>(null);

  // Generate random data for stars
  const { positions, sizes, speeds, shifts } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const speeds = new Float32Array(count);
    const shifts = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // Random position in a large spherical shell
      // Distance between 350 and 800 units to be behind planets but visible
      const r = 350 + Math.random() * 450; 
      const theta = 2 * Math.PI * Math.random();
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);

      // Star size variation
      sizes[i] = 0.5 + Math.random() * 2.5; 
      
      // Twinkle speed variation (0.5 to 3.0)
      speeds[i] = 0.5 + Math.random() * 2.5; 
      
      // Phase shift so they don't pulse together
      shifts[i] = Math.random() * Math.PI * 2; 
    }

    return { positions, sizes, speeds, shifts };
  }, [count]);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uColor: { value: new Color('#ffffff') }
  }), []);

  useFrame((state) => {
    if (pointsRef.current && pointsRef.current.material) {
        (pointsRef.current.material as ShaderMaterial).uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  const vertexShader = `
    uniform float uTime;
    attribute float size;
    attribute float speed;
    attribute float shift;
    varying float vAlpha;

    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_Position = projectionMatrix * mvPosition;
      
      // Size attenuation based on distance to camera
      gl_PointSize = size * (300.0 / -mvPosition.z); 

      // Twinkle calculation
      // sin wave mapped to a range of 0.3 (dim) to 1.0 (bright)
      float twinkle = sin(uTime * speed + shift);
      vAlpha = 0.3 + 0.7 * (twinkle * 0.5 + 0.5); 
    }
  `;

  const fragmentShader = `
    uniform vec3 uColor;
    varying float vAlpha;

    void main() {
      // Circular particle shape
      float d = distance(gl_PointCoord, vec2(0.5));
      if(d > 0.5) discard;
      
      // Soft glow edge
      float strength = pow(1.0 - d * 2.0, 2.0);

      gl_FragColor = vec4(uColor, vAlpha * strength);
    }
  `;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={sizes.length}
          array={sizes}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-speed"
          count={speeds.length}
          array={speeds}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-shift"
          count={shifts.length}
          array={shifts}
          itemSize={1}
        />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
};