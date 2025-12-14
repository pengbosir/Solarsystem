export type ScaleMode = 'cinematic' | 'scientific';

export interface MoonData {
  id: string;
  name: string;
  radius: number;
  distance: number;
  speed: number;
  color: string;
}

export interface PlanetData {
  id: string;
  name: string;
  color: string;
  radius: number; // Scaled radius for visualization
  distance: number; // Scaled distance from sun
  speed: number; // Orbital speed multiplier
  description: string;
  textureType: 'rocky' | 'gaseous' | 'star';
  hasRings?: boolean;
  ringColor?: string;
  moons?: MoonData[];
  tilt?: number; // Axial tilt in radians
}

export interface PlanetFact {
  title: string;
  content: string;
}