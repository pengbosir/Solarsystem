import React, { useEffect, useState } from 'react';
import { PlanetData } from '../types';
import { getPlanetInsights } from '../services/geminiService';

interface InfoPanelProps {
  planet: PlanetData | null;
  onClose: () => void;
}

const PLANET_DETAILS: Record<string, { mass: string; diameter: string; period: string; temp: string }> = {
  sun: { mass: '1.99 × 10³⁰ kg', diameter: '1,392,700 km', period: '230M yrs (Galactic)', temp: '5,505°C (Surface)' },
  mercury: { mass: '3.30 × 10²³ kg', diameter: '4,879 km', period: '88 days', temp: '-173°C to 427°C' },
  venus: { mass: '4.87 × 10²⁴ kg', diameter: '12,104 km', period: '225 days', temp: '462°C' },
  earth: { mass: '5.97 × 10²⁴ kg', diameter: '12,742 km', period: '365.2 days', temp: '-88°C to 58°C' },
  mars: { mass: '6.42 × 10²³ kg', diameter: '6,779 km', period: '687 days', temp: '-153°C to 20°C' },
  jupiter: { mass: '1.90 × 10²⁷ kg', diameter: '139,820 km', period: '11.9 years', temp: '-108°C' },
  saturn: { mass: '5.68 × 10²⁶ kg', diameter: '116,460 km', period: '29.5 years', temp: '-139°C' },
  uranus: { mass: '8.68 × 10²⁵ kg', diameter: '50,724 km', period: '84.0 years', temp: '-197°C' },
  neptune: { mass: '1.02 × 10²⁶ kg', diameter: '49,244 km', period: '164.8 years', temp: '-201°C' },
};

export const InfoPanel: React.FC<InfoPanelProps> = ({ planet, onClose }) => {
  const [geminiContent, setGeminiContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (planet) {
      setLoading(true);
      setGeminiContent(null);
      getPlanetInsights(planet.name).then((text) => {
        setGeminiContent(text);
        setLoading(false);
      });
    }
  }, [planet]);

  if (!planet) return null;

  const details = PLANET_DETAILS[planet.id];

  return (
    <div className="absolute top-4 right-4 w-full max-w-sm bg-black/80 backdrop-blur-md border border-white/20 text-white rounded-xl p-6 shadow-2xl transition-all duration-300 z-10 max-h-[90vh] overflow-y-auto scrollbar-hide">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter" style={{ color: planet.color }}>
            {planet.name}
          </h2>
          <p className="text-xs text-gray-400 uppercase tracking-widest mt-1">
             {planet.textureType === 'star' ? 'Star' : `${planet.textureType} Planet`}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-4">
        <div className="bg-gray-900/50 p-3 rounded-lg border border-white/10">
            <p className="text-sm text-gray-300 leading-relaxed">
                {planet.description}
            </p>
        </div>

        {/* Scientific Data Table */}
        <div className="bg-white/5 rounded-lg overflow-hidden border border-white/10">
          <div className="px-3 py-2 bg-white/5 border-b border-white/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Scientific Data</h3>
          </div>
          <table className="w-full text-xs text-left">
            <tbody className="divide-y divide-white/5">
              <tr className="hover:bg-white/5 transition-colors">
                <th className="py-2 px-3 text-gray-400 font-medium w-1/3">Mass</th>
                <td className="py-2 px-3 text-gray-200 font-mono text-right">{details?.mass || 'N/A'}</td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <th className="py-2 px-3 text-gray-400 font-medium">Diameter</th>
                <td className="py-2 px-3 text-gray-200 font-mono text-right">{details?.diameter || 'N/A'}</td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <th className="py-2 px-3 text-gray-400 font-medium">{planet.id === 'sun' ? 'Galactic Period' : 'Orbit Period'}</th>
                <td className="py-2 px-3 text-gray-200 font-mono text-right">{details?.period || 'N/A'}</td>
              </tr>
              <tr className="hover:bg-white/5 transition-colors">
                <th className="py-2 px-3 text-gray-400 font-medium">Temperature</th>
                <td className="py-2 px-3 text-gray-200 font-mono text-right">{details?.temp || 'N/A'}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
            <h3 className="text-sm font-semibold text-blue-400">Gemini Insights</h3>
          </div>
          
          {loading ? (
            <div className="space-y-2 animate-pulse">
              <div className="h-2 bg-white/20 rounded w-3/4"></div>
              <div className="h-2 bg-white/20 rounded w-full"></div>
              <div className="h-2 bg-white/20 rounded w-5/6"></div>
            </div>
          ) : (
            <div className="text-sm text-gray-300 prose prose-invert prose-sm leading-relaxed whitespace-pre-line">
              {geminiContent}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};