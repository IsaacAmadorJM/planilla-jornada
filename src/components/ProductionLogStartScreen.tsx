import React from 'react';
import { motion } from 'motion/react';
import { Tractor, History, PlayCircle } from 'lucide-react';

interface ProductionLogStartScreenProps {
  onStartNewConteo: () => void;
  onViewHistory: () => void;
}

export default function ProductionLogStartScreen({
  onStartNewConteo,
  onViewHistory
}: ProductionLogStartScreenProps) {
  
  // Format today's date in Spanish nicely
  const getFormattedDate = () => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
    const today = new Date();
    let dateString = today.toLocaleDateString('es-ES', options);
    return dateString.charAt(0).toUpperCase() + dateString.slice(1);
  };

  return (
    <div id="production-log-start-screen" className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen relative overflow-hidden">
      {/* Background Graphic */}
      <div 
        className="absolute inset-0 z-0 opacity-15 pointer-events-none transition-opacity duration-300"
        style={{
          backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDeOSbyh0nHGcTe4C-uC_3_awNKv5lF45457xhRIiXoo7eyXB65VzAOdu6uiICDL8z3xVBnwKsG-amAnN-gidhJN6NOBVeMSOv7sovcnw79vy-XAVkVUm9ImnotJkYSguA71-cvuHg9YHE9zJD-EoJGBCFfrNEI_nmRmGpuzDx_ogoyzs25SqzdCkyyvniEyaVHMT8SKrwGgYtYE0m1baso8KbxzrcVDGsvZHko0d8Xj4FZ12WQ7Y36NP_yNHQD5VhZRhbc8Hez9xY')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />

      {/* Top AppBar */}
      <header className="bg-surface/95 backdrop-blur-xs shadow-sm z-10 flex justify-between items-center w-full px-4 h-14 border-b border-outline-variant/20 sticky top-0 bg-white">
        <button className="w-10 h-10 flex items-center justify-center text-primary hover:bg-slate-50 rounded-full transition-all">
          <Tractor className="w-5 h-5" />
        </button>
        <h1 className="font-extrabold text-primary tracking-tight text-base">Production Log</h1>
        <button 
          onClick={onViewHistory}
          className="w-10 h-10 flex items-center justify-center text-on-surface-variant hover:bg-slate-50 rounded-full transition-all"
          aria-label="Historial"
        >
          <History className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center relative z-10 px-6 pb-20">
        {/* Date Display */}
        <div className="mb-8 text-center">
          <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-widest mb-1.5">Hoy</p>
          <h2 className="text-xl font-extrabold text-primary tracking-tight" id="current-date">
            {getFormattedDate()}
          </h2>
        </div>

        {/* Big Central Button */}
        <div className="relative group cursor-pointer" onClick={onStartNewConteo}>
          {/* Outer glow ring */}
          <div className="absolute -inset-3 bg-primary/10 blur-2xl rounded-[3.5rem] opacity-75 group-hover:opacity-100 transition-all duration-300"></div>
          
          <button 
            id="start-conteo-btn"
            className="relative w-56 h-56 bg-primary text-on-primary rounded-[3rem] shadow-xl flex flex-col items-center justify-center gap-3 border border-primary-container/20 transform transition-all duration-150 group-hover:scale-[1.02] active:scale-95"
          >
            <PlayCircle className="w-16 h-16 stroke-[1.5px] mb-1" />
            <span className="font-extrabold text-base text-center px-4 leading-snug">
              Iniciar Nuevo Conteo
            </span>
          </button>
        </div>

        {/* Assistant/Guide message */}
        <p className="mt-8 text-xs text-on-surface-variant/85 text-center max-w-[260px] leading-relaxed">
          Presione para generar la planilla del día y comenzar el registro de producción.
        </p>
      </main>
    </div>
  );
}
