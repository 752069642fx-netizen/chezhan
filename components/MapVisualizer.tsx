import React from 'react';
import { HALL_DATA } from '../data';
import { Hall } from '../types';

interface MapVisualizerProps {
  highlightedHallId?: string;
  activeRoute?: string[];
  onHallClick: (hall: Hall) => void;
}

const MapVisualizer: React.FC<MapVisualizerProps> = ({ highlightedHallId, activeRoute, onHallClick }) => {
  
  const renderHall = (id: string, label: string) => {
    const hallData = HALL_DATA.find(h => h.id === id);
    const isHighlighted = highlightedHallId === id;
    
    // Check if part of route
    const routeIndex = activeRoute ? activeRoute.indexOf(id) : -1;
    const isRouteActive = routeIndex !== -1;

    const baseColor = hallData ? hallData.color : 'bg-slate-300';
    
    return (
      <div
        key={id}
        onClick={() => hallData && onHallClick(hallData)}
        className={`
          hall-card relative flex flex-col items-center justify-center 
          h-32 rounded-xl border-2 cursor-pointer
          ${isHighlighted ? 'border-white ring-4 ring-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)] z-20 bg-opacity-100' : 'border-white/10'}
          ${isRouteActive ? 'border-white ring-2 ring-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.5)] z-20' : ''}
          ${!isHighlighted && !isRouteActive ? 'hover:border-white/50 bg-opacity-90' : ''}
          ${baseColor}
          backdrop-blur-sm
        `}
      >
        <div className="text-center text-white z-10">
          <h3 className="text-3xl font-bold tracking-tight">{id}</h3>
          <p className="text-[10px] uppercase tracking-wider opacity-90 font-medium px-2 mt-1 bg-black/20 rounded-full py-0.5">
            {hallData?.name.replace(id + ' ', '')}
          </p>
        </div>
        
        {/* Highlight Pulse Effect */}
        {isHighlighted && (
          <span className="absolute -top-3 -right-3 flex h-6 w-6">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-6 w-6 bg-yellow-500 border-2 border-white"></span>
          </span>
        )}

        {/* Route Badge */}
        {isRouteActive && (
           <span className="absolute -top-3 -left-3 w-8 h-8 flex items-center justify-center bg-indigo-600 text-white font-bold rounded-full border-2 border-white shadow-md z-20 animate-bounce">
             {routeIndex + 1}
           </span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full h-full bg-slate-900 rounded-3xl shadow-2xl overflow-hidden relative border border-slate-700">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none"></div>
      
      <div className="h-full w-full overflow-y-auto p-6 scrollbar-hide perspective-map">
        <div className="max-w-4xl mx-auto relative min-h-full flex flex-col">
          
          {/* North Plaza / Entrance */}
          <div className="flex flex-col items-center justify-center mb-8 relative">
            <div className="bg-slate-800/80 backdrop-blur border border-slate-600 px-6 py-2 rounded-full text-slate-300 text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg z-10">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              North Entrance (Guangda Metro)
            </div>
            <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent -z-0"></div>
          </div>

          <div className="flex-1 grid grid-cols-[1fr_auto_1fr] gap-6 sm:gap-10 pb-20">
            {/* West Halls Column */}
            <div className="flex flex-col gap-6">
              <div className="text-slate-500 text-xs font-bold text-center mb-[-10px]">WEST ZONE</div>
              {renderHall('W1', 'New Energy')}
              {renderHall('W2', 'Joint Venture')}
              {renderHall('W3', 'Commercial')}
            </div>

            {/* Central Axis */}
            <div className="flex flex-col items-center justify-center w-16 sm:w-24 relative">
               <div className="absolute inset-0 bg-slate-800/30 rounded-full blur-xl"></div>
               <div className="h-full w-4 bg-slate-800/50 rounded-full border-x border-slate-700/50 relative">
                 {/* Decorative road markings */}
                 <div className="absolute left-1/2 top-0 bottom-0 w-0.5 -translate-x-1/2 border-l border-dashed border-slate-600"></div>
               </div>
               
               <div className="absolute top-1/2 -translate-y-1/2 bg-slate-800 text-slate-400 text-[10px] font-bold py-3 px-1 rounded-lg border border-slate-600 shadow-xl writing-vertical-rl rotate-180 flex items-center gap-2">
                  <span>CENTRAL PLAZA</span>
               </div>

               {activeRoute && activeRoute.length > 0 && (
                  <div className="absolute top-20 w-32 text-center z-30">
                      <span className="bg-indigo-600 text-white text-[10px] px-3 py-1 rounded-full shadow-lg border border-indigo-400 animate-pulse">
                          Navigating Route
                      </span>
                  </div>
               )}
            </div>

            {/* East Halls Column */}
            <div className="flex flex-col gap-6">
               <div className="text-slate-500 text-xs font-bold text-center mb-[-10px]">EAST ZONE</div>
               {renderHall('E1', 'Luxury')}
               {renderHall('E2', 'Domestic')}
               {renderHall('E3', 'Events')}
            </div>
          </div>

          {/* South Exit */}
          <div className="mt-auto pt-8 border-t border-slate-800/50">
             <div className="flex justify-center">
                 <div className="text-slate-600 text-[10px] uppercase tracking-widest bg-slate-900/50 px-4 py-1 rounded">
                    South Parking / Exit
                 </div>
             </div>
          </div>

          {/* Legend Overlay */}
          <div className="absolute bottom-4 left-4 right-4 bg-slate-800/90 backdrop-blur-md rounded-xl p-3 border border-slate-700 shadow-xl flex flex-wrap justify-between gap-2 z-30">
             <div className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
               <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.8)]"></div> New Energy
             </div>
             <div className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
               <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_5px_rgba(99,102,241,0.8)]"></div> Luxury
             </div>
             <div className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
               <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.8)]"></div> J.V.
             </div>
             <div className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
               <div className="w-2 h-2 rounded-full bg-orange-500 shadow-[0_0_5px_rgba(249,115,22,0.8)]"></div> Domestic
             </div>
             <div className="flex items-center gap-2 text-[10px] text-slate-300 font-medium">
               <div className="w-2 h-2 rounded-full bg-slate-400"></div> General
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default MapVisualizer;