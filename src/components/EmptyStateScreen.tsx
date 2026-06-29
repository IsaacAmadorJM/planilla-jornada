import React from 'react';
import { motion } from 'motion/react';
import { Tractor, RefreshCw, Sparkles, UserPlus } from 'lucide-react';

interface EmptyStateScreenProps {
  onConfigure: () => void;
  onRefresh: () => void;
}

export default function EmptyStateScreen({
  onConfigure,
  onRefresh
}: EmptyStateScreenProps) {
  return (
    <div id="empty-state-screen" className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-[#F7FBF1] min-h-screen">
      {/* Top Header */}
      <header className="bg-[#F7FBF1] sticky top-0 z-40 flex justify-between items-center px-4 h-14 border-b border-outline-variant/20 shadow-xs">
        <div className="flex items-center gap-2">
          <Tractor className="w-5 h-5 text-primary" />
          <h1 className="font-extrabold text-base tracking-tight text-primary">Flower Harvest</h1>
        </div>
        <button 
          onClick={onRefresh}
          className="p-2 hover:bg-slate-100 transition-colors rounded-full active:scale-90"
          aria-label="Sincronizar"
        >
          <RefreshCw className="w-4 h-4 text-on-surface-variant animate-spin-slow" />
        </button>
      </header>

      {/* Tabs */}
      <nav className="bg-[#F7FBF1] border-b border-outline-variant/30 sticky top-14 z-30 shadow-xs">
        <div className="flex w-full">
          <button className="flex-1 py-3 text-xs font-bold border-b-2 border-primary text-primary bg-primary/5">
            Planilla de Control
          </button>
          <button onClick={onConfigure} className="flex-1 py-3 text-xs font-semibold text-on-surface-variant hover:bg-slate-50">
            Configuración
          </button>
          <button onClick={onConfigure} className="flex-1 py-3 text-xs font-semibold text-on-surface-variant hover:bg-slate-50">
            Reportes
          </button>
        </div>
      </nav>

      {/* Main Empty State Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 text-center">
        <div className="relative w-full max-w-sm flex flex-col items-center">
          {/* Greenhouse Image */}
          <div className="w-56 h-56 mb-6 relative group">
            {/* Abstract ambient backdrop */}
            <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl scale-110"></div>
            
            <div className="relative w-full h-full flex items-center justify-center">
              <div className="w-44 h-44 rounded-[2rem] overflow-hidden shadow-2xl border-4 border-white transform -rotate-3 hover:rotate-0 transition-all duration-500">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Empty flower greenhouse sunrise"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCp0zx1SMYp-IwPur4TI4W8fHM_c1R0gS2SlzPkuhhzcz3HC6d06YfSidcFMtn0NouLYRVZHjH9hBlK85JYF_nv17cCXuUJ1UvEQIKRs1RLML27Pz1F2hHZjbad11J-OqOiKokSQ59loEjK7HbBNqg8FHWvvxABNbhYJroBmzV9GzcQs_FPP6NxeIOnEUA3EfmnkMtKD2Yc6Dq9gd-WYyH5t8CtZ3HwnjJcfRA0X_lbUvDjS-QmjEeCpFT9iyaqijZ-sOy3TXMuklXX"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* Heading and text */}
          <h2 className="text-xl font-extrabold text-on-surface tracking-tight mb-2">
            No hay cortadores activos
          </h2>
          <p className="text-on-surface-variant/80 text-xs leading-relaxed mb-8 max-w-[280px]">
            Configura tu equipo de trabajo para iniciar la jornada y llevar el control total de la cosecha.
          </p>

          {/* Core Action Trigger Button */}
          <button
            onClick={onConfigure}
            className="w-full py-4 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/25 active:scale-95 transition-all"
            id="configure-team-empty-button"
          >
            <UserPlus className="w-5 h-5" />
            <span>Configurar Equipo</span>
          </button>
        </div>
      </main>
    </div>
  );
}
