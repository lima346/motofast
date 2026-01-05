
import React from 'react';
import { MapPin, Navigation } from 'lucide-react';

interface MapViewProps {
  origin?: string;
  destination?: string;
  driverPos?: { lat: number; lng: number };
}

const MapView: React.FC<MapViewProps> = ({ origin, destination, driverPos }) => {
  return (
    <div className="relative w-full h-full bg-slate-200 overflow-hidden flex items-center justify-center">
      {/* Visual background simulation */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
        backgroundSize: '24px 24px'
      }} />
      
      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center space-y-4 p-8">
        {!origin && !destination && (
          <div className="text-slate-400 flex flex-col items-center">
            <MapPin size={48} className="mb-2 animate-bounce" />
            <p className="font-medium">Selecione seu destino no mapa</p>
          </div>
        )}

        {origin && destination && (
          <div className="w-full h-full flex flex-col items-center justify-center relative">
            <div className="absolute top-1/4 left-1/4 flex flex-col items-center">
              <div className="bg-white p-2 rounded-full shadow-lg border-2 border-amber-400">
                <MapPin size={24} className="text-amber-500" />
              </div>
              <span className="text-xs font-bold bg-white px-2 py-0.5 rounded shadow mt-1">Origem</span>
            </div>

            {/* Path Line Simulation */}
            <div className="absolute w-1/2 h-1/2 border-dashed border-2 border-amber-300 rounded-full opacity-50" />

            <div className="absolute bottom-1/4 right-1/4 flex flex-col items-center">
              <div className="bg-white p-2 rounded-full shadow-lg border-2 border-slate-800">
                <Navigation size={24} className="text-slate-800" />
              </div>
              <span className="text-xs font-bold bg-white px-2 py-0.5 rounded shadow mt-1">Destino</span>
            </div>

            {driverPos && (
               <div className="absolute top-1/2 right-1/2 flex flex-col items-center transition-all duration-1000">
                <div className="bg-emerald-500 p-2 rounded-full shadow-lg border-2 border-white animate-pulse">
                  <Navigation size={20} className="text-white transform rotate-45" />
                </div>
                <span className="text-xs font-bold text-emerald-600 bg-white px-2 py-0.5 rounded shadow mt-1">Sua Moto</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Grid Overlay for "Map" look */}
      <div className="absolute inset-0 border-t border-l border-slate-300 pointer-events-none" style={{ backgroundSize: '40px 40px', backgroundImage: 'linear-gradient(to right, #e2e8f0 1px, transparent 1px), linear-gradient(to bottom, #e2e8f0 1px, transparent 1px)' }} />
    </div>
  );
};

export default MapView;
