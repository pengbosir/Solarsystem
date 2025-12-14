import React, { useState, useMemo, Suspense } from 'react';
import { Canvas, ThreeElements } from '@react-three/fiber';
import { OrbitControls, Sparkles, Environment } from '@react-three/drei';
import { getPlanets } from './constants';
import { Planet } from './components/Planet';
import { Sun } from './components/Sun';
import { InfoPanel } from './components/InfoPanel';
import { AsteroidBelt } from './components/AsteroidBelt';
import { TwinklingStars } from './components/TwinklingStars';
import { PlanetData, ScaleMode } from './types';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

const App: React.FC = () => {
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [scaleMode, setScaleMode] = useState<ScaleMode>('cinematic');

  const planets = useMemo(() => getPlanets(scaleMode), [scaleMode]);
  
  const sunRadius = scaleMode === 'cinematic' ? 4 : 25;

  const handlePlanetSelect = (planet: PlanetData) => {
    setSelectedPlanet(planet);
  };

  return (
    <div className="relative w-full h-screen bg-black">
      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 60, 140], fov: 45 }} shadows>
        <Suspense fallback={null}>
          <color attach="background" args={['#020205']} /> {/* Slightly lighter black for depth */}
          
          {/* Subtle Environment reflections for realistic PBR materials */}
          <Environment preset="sunset" background={false} />

          {/* Custom Twinkling Starfield */}
          <TwinklingStars count={8000} />
          
          {/* Multi-layered Galaxy Dust Effect */}
          {/* Layer 1: Ethereal Teal Dust */}
          <Sparkles 
            count={800} 
            scale={500} 
            size={6} 
            speed={0.3} 
            opacity={0.3}
            color="#4fd1c5"
          />
          {/* Layer 2: Cosmic Purple Haze */}
          <Sparkles 
            count={800} 
            scale={450} 
            size={8} 
            speed={0.4} 
            opacity={0.2}
            color="#a78bfa"
          />
          {/* Layer 3: Active White Particles */}
          <Sparkles 
            count={400} 
            scale={300} 
            size={3} 
            speed={0.8} 
            opacity={0.7}
            color="#ffffb3"
            noise={10}
          />

          <Sun 
            radius={sunRadius} 
            onSelect={handlePlanetSelect}
            isSelected={selectedPlanet?.id === 'sun'}
          />
          
          {planets.map((planet) => (
            <Planet
              key={planet.id}
              data={planet}
              onSelect={handlePlanetSelect}
              isSelected={selectedPlanet?.id === planet.id}
            />
          ))}

          <AsteroidBelt scaleMode={scaleMode} />

          <OrbitControls 
            enablePan={true}
            enableZoom={true}
            maxDistance={800} 
            minDistance={sunRadius + 5}
            autoRotate={!selectedPlanet}
            autoRotateSpeed={0.3}
            dampingFactor={0.05} // Smoother controls
          />
        </Suspense>
      </Canvas>

      {/* Title Overlay */}
      <div className="absolute top-4 left-4 pointer-events-none z-10 select-none">
        <h1 className="text-4xl font-black text-white tracking-tighter drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
          COSMIC<span className="text-teal-400">VOYAGER</span>
        </h1>
        <p className="text-white/60 text-sm mt-1 font-light tracking-wide">Interactive Solar System</p>
        <p className="text-white/40 text-xs mt-4 max-w-xs leading-relaxed">
          Drag to rotate • Scroll to zoom • <span className="text-teal-400">Hover</span> to inspect • Click for AI insights
        </p>
      </div>

      {/* Scale Mode Toggle */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <div className="flex bg-gray-900/80 backdrop-blur-md rounded-full p-1 border border-white/10 shadow-lg shadow-teal-500/10">
          <button
            onClick={() => setScaleMode('cinematic')}
            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              scaleMode === 'cinematic' 
                ? 'bg-teal-500 text-white shadow-[0_0_20px_rgba(20,184,166,0.5)]' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Cinematic
          </button>
          <button
            onClick={() => setScaleMode('scientific')}
            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
              scaleMode === 'scientific' 
                ? 'bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.5)]' 
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            Scientific
          </button>
        </div>
        <p className="text-white/30 text-[10px] tracking-widest uppercase font-medium animate-pulse">
            {scaleMode === 'cinematic' ? 'Optimized for Visibility' : 'True Relative Scale'}
        </p>
      </div>

      <InfoPanel 
        planet={selectedPlanet} 
        onClose={() => setSelectedPlanet(null)} 
      />
    </div>
  );
};

export default App;