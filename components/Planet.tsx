import React, { useRef, useState, useMemo } from 'react';
import { useFrame, ThreeElements } from '@react-three/fiber';
import { Mesh, Color, DoubleSide, Group, Vector3, MathUtils, CanvasTexture, Texture, AdditiveBlending, Vector2 } from 'three';
import { Line, Html, Trail, useTexture } from '@react-three/drei';
import { PlanetData, MoonData } from '../types';
import { PLANET_TEXTURES } from '../constants';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

interface PlanetProps {
  data: PlanetData;
  onSelect: (data: PlanetData) => void;
  isSelected: boolean;
}

// Error Boundary for Texture Loading
class TextureErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    console.error("Texture loading failed, switching to fallback:", error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Visual Indicator for Orbital Speed
const OrbitalSpeedIndicator: React.FC<{
  radius: number;
  speed: number;
  color: string;
  isSelected: boolean;
  isHovered: boolean;
}> = ({ radius, speed, color, isSelected, isHovered }) => {
  const groupRef = useRef<Group>(null);
  
  useFrame((state, delta) => {
    if (groupRef.current) {
      // Rotate counter-clockwise (visual effect)
      groupRef.current.rotation.z -= delta * speed * 2.0; 
      
      // Pulse scale when active
      if (isSelected || isHovered) {
          const s = 1 + Math.sin(state.clock.elapsedTime * 3) * 0.03;
          groupRef.current.scale.setScalar(s);
      } else {
          // Smoothly reset scale
          groupRef.current.scale.lerp(new Vector3(1, 1, 1), delta * 5);
      }
    }
  });

  const active = isSelected || isHovered;
  // Calculate width - thicker when active
  const width = active ? Math.max(0.15, radius * 0.05) : Math.max(0.08, radius * 0.03);

  return (
    <group ref={groupRef} rotation={[Math.PI / 2, 0, 0]}>
       {/* Primary Arc Ring */}
       <mesh>
         <ringGeometry args={[radius, radius + width, 64, 1, 0, Math.PI * 1.5]} />
         <meshBasicMaterial 
            color={active ? '#4fd1c5' : color} 
            transparent 
            opacity={active ? 0.7 : 0.2} 
            side={DoubleSide} 
         />
       </mesh>
       
       {/* Small Trailing Arc for style */}
       <mesh rotation={[0, 0, Math.PI * 1.6]}>
         <ringGeometry args={[radius, radius + width, 32, 1, 0, Math.PI * 0.2]} />
         <meshBasicMaterial 
            color={active ? '#4fd1c5' : color} 
            transparent 
            opacity={active ? 0.4 : 0.1} 
            side={DoubleSide} 
         />
       </mesh>
    </group>
  );
};

// Hook to handle simple orbital physics for moons
const useMoonOrbit = (data: MoonData, meshRef: React.RefObject<Mesh>) => {
  const startAngle = useMemo(() => Math.random() * Math.PI * 2, []);
  
  useFrame((state) => {
    if (meshRef.current) {
      const t = state.clock.getElapsedTime() * data.speed + startAngle;
      const x = Math.cos(t) * data.distance;
      const z = Math.sin(t) * data.distance;
      meshRef.current.position.set(x, 0, z);
      // Tidal locking (simple)
      meshRef.current.rotation.y = -t;
    }
  });
};

const TexturedMoon: React.FC<{ data: MoonData; textureUrl: string }> = ({ data, textureUrl }) => {
  const meshRef = useRef<Mesh>(null);
  const texture = useTexture(textureUrl);
  useMoonOrbit(data, meshRef);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[data.radius, 16, 16]} />
      <meshStandardMaterial map={texture} color="#ffffff" roughness={0.9} />
    </mesh>
  );
};

const ProceduralMoon: React.FC<{ data: MoonData }> = ({ data }) => {
  const meshRef = useRef<Mesh>(null);
  useMoonOrbit(data, meshRef);

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[data.radius, 16, 16]} />
      <meshStandardMaterial color={data.color} roughness={0.9} />
    </mesh>
  );
};

const Moon: React.FC<{ data: MoonData }> = ({ data }) => {
  const textureUrl = PLANET_TEXTURES[data.id]?.map;
  if (textureUrl) {
    return (
      <TextureErrorBoundary fallback={<ProceduralMoon data={data} />}>
        <TexturedMoon data={data} textureUrl={textureUrl} />
      </TextureErrorBoundary>
    );
  }
  return <ProceduralMoon data={data} />;
};

// Component for planets with textures (only rendered if texturePaths exists)
const TexturedSphere: React.FC<{
  data: PlanetData;
  texturePaths: { map: string; normal?: string; clouds?: string };
  hovered: boolean;
  isSelected: boolean;
  onSelect: (data: PlanetData) => void;
  onHover: (hover: boolean) => void;
  planetMeshRef: React.RefObject<Mesh>;
  children?: React.ReactNode;
}> = ({ data, texturePaths, hovered, isSelected, onSelect, onHover, planetMeshRef, children }) => {
  
  // Memoize the input for useTexture to ensure it is stable and valid
  const texturesToLoad = useMemo(() => {
    const t: Record<string, string> = { map: texturePaths.map };
    if (texturePaths.normal) t.normal = texturePaths.normal;
    if (texturePaths.clouds) t.clouds = texturePaths.clouds;
    return t;
  }, [texturePaths]);

  const textures = useTexture(texturesToLoad) as Record<string, Texture>;
  const cloudTexture = textures.clouds || null;

  const cloudsRef = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (planetMeshRef.current) {
      // Rotation
      planetMeshRef.current.rotation.y += 0.05 * delta / data.radius;

      // Scale Interaction
      const targetScale = hovered || isSelected ? 1.05 : 1.0;
      planetMeshRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), delta * 5);

      // Emissive Interaction
      const targetIntensity = hovered || isSelected ? 0.6 : 0.05;
      const mat = planetMeshRef.current.material as any;
      if (mat && mat.emissiveIntensity !== undefined) {
         mat.emissiveIntensity = MathUtils.lerp(mat.emissiveIntensity, targetIntensity, delta * 8);
      }
    }
    
    // Animate Clouds
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += 0.07 * delta / data.radius; 
    }
  });

  return (
    <group>
      <mesh
        ref={planetMeshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(data); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(true); }}
        onPointerOut={(e) => { onHover(false); }}
      >
        <sphereGeometry args={[data.radius, 64, 64]} />
        <meshStandardMaterial 
            map={textures.map}
            normalMap={textures.normal || null}
            normalScale={textures.normal ? new Vector2(1.2,1.2) : undefined}
            color="#ffffff"
            roughness={data.textureType === 'rocky' ? 0.8 : 0.4}
            metalness={0.1}
            emissive={data.color}
            emissiveIntensity={0.15}
        />
        {children}
      </mesh>

      {cloudTexture && (
        <mesh ref={cloudsRef} scale={[1.01, 1.01, 1.01]}>
           <sphereGeometry args={[data.radius, 64, 64]} />
           <meshStandardMaterial 
             map={cloudTexture} 
             transparent 
             opacity={0.6} 
             blending={AdditiveBlending} 
             side={DoubleSide}
             depthWrite={false}
           />
        </mesh>
      )}
    </group>
  );
};

// Component for planets without textures (fallback)
const ColoredSphere: React.FC<{
  data: PlanetData;
  hovered: boolean;
  isSelected: boolean;
  onSelect: (data: PlanetData) => void;
  onHover: (hover: boolean) => void;
  planetMeshRef: React.RefObject<Mesh>;
  children?: React.ReactNode;
}> = ({ data, hovered, isSelected, onSelect, onHover, planetMeshRef, children }) => {

  useFrame((state, delta) => {
    if (planetMeshRef.current) {
       planetMeshRef.current.rotation.y += 0.05 * delta / data.radius;
       const targetScale = hovered || isSelected ? 1.05 : 1.0;
       planetMeshRef.current.scale.lerp(new Vector3(targetScale, targetScale, targetScale), delta * 5);
       
       const targetIntensity = hovered || isSelected ? 0.6 : 0.05;
       const mat = planetMeshRef.current.material as any;
       if (mat) mat.emissiveIntensity = MathUtils.lerp(mat.emissiveIntensity, targetIntensity, delta * 8);
    }
  });

  return (
    <mesh
        ref={planetMeshRef}
        onClick={(e) => { e.stopPropagation(); onSelect(data); }}
        onPointerOver={(e) => { e.stopPropagation(); onHover(true); }}
        onPointerOut={(e) => { onHover(false); }}
    >
        <sphereGeometry args={[data.radius, 64, 64]} />
        <meshStandardMaterial 
            color={data.color}
            roughness={0.8}
            metalness={0.1}
            emissive={data.color}
            emissiveIntensity={0.15}
        />
        {children}
    </mesh>
  );
};

export const Planet: React.FC<PlanetProps> = ({ data, onSelect, isSelected }) => {
  const planetGroupRef = useRef<Group>(null);
  const planetMeshRef = useRef<Mesh>(null);
  const [hovered, setHover] = useState(false);

  const startAngle = useMemo(() => Math.random() * Math.PI * 2, []);
  
  const texturePaths = PLANET_TEXTURES[data.id];

  // Determine orbital speed indicator radius
  const indicatorRadius = useMemo(() => {
    return data.hasRings ? data.radius * 3.0 : data.radius * 1.8;
  }, [data.hasRings, data.radius]);

  // Generate Ring Texture (Procedural)
  const ringTexture = useMemo(() => {
    if (!data.hasRings) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const centerX = 512;
    const centerY = 512;
    const maxRadius = 512;
    ctx.clearRect(0, 0, 1024, 1024);
    const c = new Color(data.ringColor || '#ffffff');
    const rgb = `${Math.floor(c.r * 255)}, ${Math.floor(c.g * 255)}, ${Math.floor(c.b * 255)}`;
    const gradient = ctx.createRadialGradient(centerX, centerY, maxRadius * 0.4, centerX, centerY, maxRadius);
    gradient.addColorStop(0, 'rgba(0,0,0,0)');
    gradient.addColorStop(0.4, `rgba(${rgb}, 0.1)`);
    gradient.addColorStop(0.5, `rgba(${rgb}, 0.8)`);
    gradient.addColorStop(0.58, `rgba(${rgb}, 0.9)`);
    gradient.addColorStop(0.75, `rgba(${rgb}, 0.6)`);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 200; i < 500; i += 2) {
       if (Math.random() > 0.6) {
           ctx.beginPath();
           ctx.arc(centerX, centerY, i, 0, Math.PI * 2);
           ctx.lineWidth = 1;
           ctx.strokeStyle = `rgba(${rgb}, ${Math.random() * 0.3})`;
           ctx.stroke();
       }
    }
    const texture = new CanvasTexture(canvas);
    texture.rotation = -Math.PI / 2;
    texture.center.set(0.5, 0.5);
    return texture;
  }, [data.hasRings, data.ringColor]);

  const orbitPoints = useMemo(() => {
    const points = [];
    const segments = 128; 
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push([Math.cos(theta) * data.distance, 0, Math.sin(theta) * data.distance] as [number, number, number]);
    }
    return points;
  }, [data.distance]);

  useFrame((state, delta) => {
    if (planetGroupRef.current) {
      const t = state.clock.getElapsedTime() * data.speed * 0.2 + startAngle;
      const x = Math.cos(t) * data.distance;
      const z = Math.sin(t) * data.distance;
      planetGroupRef.current.position.set(x, 0, z);
    }
  });

  const handleHover = (isHovered: boolean) => {
    setHover(isHovered);
    document.body.style.cursor = isHovered ? 'pointer' : 'auto';
  };

  const sharedProps = {
    data,
    hovered,
    isSelected,
    onSelect,
    onHover: handleHover,
    planetMeshRef,
  };

  const ringElement = data.hasRings && ringTexture && (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[data.radius * 1.4, data.radius * 2.5, 128]} />
        <meshStandardMaterial
            map={ringTexture}
            color={data.ringColor}
            side={DoubleSide}
            transparent
            opacity={1.0}
            roughness={0.6}
        />
    </mesh>
  );

  const labelElement = (hovered || isSelected) && (
    <Html distanceFactor={20} position={[0, data.radius * 1.5, 0]}>
        <div className={`pointer-events-none px-3 py-1 rounded-full text-xs font-bold text-white whitespace-nowrap backdrop-blur-md border border-white/20 shadow-xl transition-colors duration-200 ${isSelected ? 'bg-teal-500/80' : 'bg-gray-900/60'}`}>
        {data.name}
        </div>
    </Html>
  );

  return (
    <group>
      <Line
        points={orbitPoints}
        color={isSelected || hovered ? "#4fd1c5" : "#444"} 
        lineWidth={isSelected || hovered ? 2 : 1}
        transparent
        opacity={isSelected || hovered ? 0.6 : 0.2}
      />

      <group ref={planetGroupRef}>
        <Trail
            width={data.radius * 0.8} 
            length={8} 
            color={new Color(data.color)} 
            attenuation={(t) => t * t}
        >
          {/* Hit box */}
          <mesh visible={false} onClick={(e) => { e.stopPropagation(); onSelect(data); }}>
             <sphereGeometry args={[data.radius * 1.5, 8, 8]} />
          </mesh>

          {/* Orbital Speed Indicator - Rotating Arc */}
          <OrbitalSpeedIndicator 
              radius={indicatorRadius} 
              speed={data.speed} 
              color={data.color}
              isSelected={isSelected}
              isHovered={hovered}
          />

          <group rotation={[data.tilt || 0, 0, data.tilt ? 0.1 : 0]}> 
            {texturePaths ? (
                <TextureErrorBoundary 
                    fallback={
                        <ColoredSphere {...sharedProps}>
                            {ringElement}
                            {labelElement}
                        </ColoredSphere>
                    }
                >
                    <TexturedSphere {...sharedProps} texturePaths={texturePaths}>
                        {ringElement}
                        {labelElement}
                    </TexturedSphere>
                </TextureErrorBoundary>
            ) : (
                <ColoredSphere {...sharedProps}>
                    {ringElement}
                    {labelElement}
                </ColoredSphere>
            )}
          </group>
        </Trail>

        {data.moons && data.moons.map((moon) => (
          <Moon key={moon.id} data={moon} />
        ))}
      </group>
    </group>
  );
};