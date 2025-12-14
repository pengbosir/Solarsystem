import { PlanetData, ScaleMode } from './types';

export const PLANET_TEXTURES: Record<string, { map: string; normal?: string; clouds?: string }> = {
  mercury: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/mercury_2k.jpg',
  },
  venus: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/venus_atmosphere_2k.jpg',
  },
  earth: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/earth_daymap_2k.jpg',
    // Removed normal map to ensure stability
    clouds: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/earth_clouds_2k.jpg',
  },
  mars: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/mars_2k.jpg',
    // Removed normal map for consistency and stability
  },
  jupiter: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/jupiter_2k.jpg',
  },
  saturn: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/saturn_2k.jpg',
  },
  uranus: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/uranus_2k.jpg',
  },
  neptune: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/neptune_2k.jpg',
  },
  moon: {
    map: 'https://raw.githubusercontent.com/manomaxx/solar-system-textures/master/textures/moon_2k.jpg',
  },
};

export const SUN_DATA: PlanetData = {
  id: 'sun',
  name: 'The Sun',
  color: '#FDB813',
  radius: 1, // Placeholder, overridden by component props
  distance: 0,
  speed: 0,
  description: 'The star at the center of our Solar System. It is a nearly perfect sphere of hot plasma, heated to incandescence by nuclear fusion reactions in its core.',
  textureType: 'star',
};

const BASE_PLANETS_METADATA: Omit<PlanetData, 'radius' | 'distance' | 'moons'>[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    color: '#A5A5A5',
    speed: 1.5,
    description: 'The smallest planet in our solar system and closest to the Sun.',
    textureType: 'rocky',
    tilt: 0.00, // Nearly zero
  },
  {
    id: 'venus',
    name: 'Venus',
    color: '#E3BB76',
    speed: 1.1,
    description: 'Second planet from the Sun. It spins in the opposite direction to most other planets.',
    textureType: 'gaseous',
    tilt: 3.09, // 177 degrees (retrograde)
  },
  {
    id: 'earth',
    name: 'Earth',
    color: '#22A6B3',
    speed: 1.0,
    description: 'Our home planet. The only place we know of so far that’s inhabited by living things.',
    textureType: 'rocky',
    tilt: 0.41, // 23.5 degrees
  },
  {
    id: 'mars',
    name: 'Mars',
    color: '#DD4C39',
    speed: 0.8,
    description: 'A dusty, cold, desert world with a very thin atmosphere.',
    textureType: 'rocky',
    tilt: 0.44, // 25 degrees
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    color: '#D8CA9D',
    speed: 0.4,
    description: 'More than twice as massive as all the other planets combined.',
    textureType: 'gaseous',
    tilt: 0.05, // 3 degrees
  },
  {
    id: 'saturn',
    name: 'Saturn',
    color: '#F4D03F',
    speed: 0.3,
    description: 'Adorned with a dazzling, complex system of icy rings.',
    textureType: 'gaseous',
    hasRings: true,
    ringColor: '#C0AD78',
    tilt: 0.47, // 26.7 degrees
  },
  {
    id: 'uranus',
    name: 'Uranus',
    color: '#7DE3F4',
    speed: 0.2,
    description: 'It rotates at a nearly 90-degree angle from the plane of its orbit.',
    textureType: 'gaseous',
    tilt: 1.71, // 98 degrees
  },
  {
    id: 'neptune',
    name: 'Neptune',
    color: '#3B3B98',
    speed: 0.1,
    description: 'The first planet located through mathematical calculations rather than by telescope.',
    textureType: 'gaseous',
    tilt: 0.50, // 28 degrees
  },
];

export const getPlanets = (mode: ScaleMode): PlanetData[] => {
  // Base scaling factor for scientific mode (Earth Radius = 1.0 unit)
  const EARTH_RADIUS_UNIT = 1.0; 

  return BASE_PLANETS_METADATA.map((planet) => {
    let radius = 1;
    let distance = 10;
    let moons: PlanetData['moons'] = [];

    if (mode === 'cinematic') {
      // Original "Playable" values
      switch (planet.id) {
        case 'mercury': radius = 0.8; distance = 10; break;
        case 'venus': radius = 1.5; distance = 15; break;
        case 'earth': 
          radius = 1.6; 
          distance = 22; 
          moons = [{ id: 'moon', name: 'Moon', radius: 0.4, distance: 3.5, speed: 2, color: '#D1D5DB' }];
          break;
        case 'mars': radius = 1.1; distance = 30; break;
        case 'jupiter': 
          radius = 4.5; 
          distance = 45; 
          moons = [
            { id: 'io', name: 'Io', radius: 0.3, distance: 6, speed: 2.5, color: '#FDE047' },
            { id: 'europa', name: 'Europa', radius: 0.25, distance: 7.5, speed: 2, color: '#DBEAFE' },
            { id: 'ganymede', name: 'Ganymede', radius: 0.4, distance: 9, speed: 1.5, color: '#9CA3AF' },
            { id: 'callisto', name: 'Callisto', radius: 0.35, distance: 11, speed: 1, color: '#4B5563' },
          ];
          break;
        case 'saturn': radius = 3.8; distance = 65; break;
        case 'uranus': radius = 2.5; distance = 85; break;
        case 'neptune': radius = 2.4; distance = 100; break;
      }
    } else {
      // Scientific Mode
      switch (planet.id) {
        case 'mercury': radius = 0.38 * EARTH_RADIUS_UNIT; distance = 25; break;
        case 'venus': radius = 0.95 * EARTH_RADIUS_UNIT; distance = 35; break;
        case 'earth': 
          radius = 1.0 * EARTH_RADIUS_UNIT; 
          distance = 45; 
          moons = [{ id: 'moon', name: 'Moon', radius: 0.27, distance: 6, speed: 2, color: '#D1D5DB' }];
          break;
        case 'mars': radius = 0.53 * EARTH_RADIUS_UNIT; distance = 60; break;
        case 'jupiter': 
          radius = 11.2 * EARTH_RADIUS_UNIT; 
          distance = 120;
          moons = [
            { id: 'io', name: 'Io', radius: 0.28, distance: 14, speed: 2.5, color: '#FDE047' },
            { id: 'europa', name: 'Europa', radius: 0.24, distance: 16, speed: 2, color: '#DBEAFE' },
            { id: 'ganymede', name: 'Ganymede', radius: 0.41, distance: 19, speed: 1.5, color: '#9CA3AF' },
            { id: 'callisto', name: 'Callisto', radius: 0.37, distance: 22, speed: 1, color: '#4B5563' },
          ]; 
          break;
        case 'saturn': radius = 9.45 * EARTH_RADIUS_UNIT; distance = 180; break;
        case 'uranus': radius = 4.0 * EARTH_RADIUS_UNIT; distance = 240; break;
        case 'neptune': radius = 3.88 * EARTH_RADIUS_UNIT; distance = 300; break;
      }
    }

    return {
      ...planet,
      radius,
      distance,
      moons
    };
  });
};

export const PLANETS = getPlanets('cinematic');