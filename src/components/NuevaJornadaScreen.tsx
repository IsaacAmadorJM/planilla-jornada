import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Tractor, 
  Clock, 
  History, 
  Play, 
  CheckSquare, 
  X, 
  UserCheck, 
  CheckCircle2, 
  Sparkles,
  RefreshCw,
  Plus,
  Trash2
} from 'lucide-react';
import { Cutter, BlockType } from '../types';

interface NuevaJornadaScreenProps {
  initialCutters: Cutter[];
  selectedBlock: BlockType;
  suggestedTimes: string[];
  onSelectBlock: (block: BlockType) => void;
  onStartJornada: (activeCutters: Cutter[], startTime: string) => void;
  onViewHistory: () => void;
}

export default function NuevaJornadaScreen({
  initialCutters,
  selectedBlock,
  suggestedTimes,
  onSelectBlock,
  onStartJornada,
  onViewHistory
}: NuevaJornadaScreenProps) {
  
  // Local editable state of cutters for the selected block
  const [localCutters, setLocalCutters] = useState<Cutter[]>(() => {
    // Return all cutters for the current block
    return initialCutters.filter(c => c.block === selectedBlock);
  });

  // Keep state updated if block changes
  React.useEffect(() => {
    setLocalCutters(initialCutters.filter(c => c.block === selectedBlock));
  }, [selectedBlock, initialCutters]);

  const [globalTime, setGlobalTime] = useState<string>('06:00 AM');
  const [showTimePicker, setShowTimePicker] = useState<boolean>(false);

  // Toggle active status for a cutter row
  const handleToggleRow = (cutterId: number) => {
    setLocalCutters(prev => 
      prev.map(c => c.id === cutterId ? { ...c, isActive: !c.isActive } : c)
    );
  };

  // Change custom name
  const handleNameChange = (cutterId: number, name: string) => {
    setLocalCutters(prev =>
      prev.map(c => c.id === cutterId ? { ...c, name } : c)
    );
  };

  const handleStart = () => {
    // Map all local cutters back with their start times populated as globalTime
    // Ensure Apoyo (id: 0) is always active
    const configuredCutters = localCutters.map(c => {
      const isActive = c.id === 0 ? true : c.isActive;
      return {
        ...c,
        isActive,
        startTime: isActive ? globalTime : c.startTime,
        tabacos: 0,
        incompletes: [],
        history: [],
        isFinished: false,
        rendimiento: 0,
        endTime: null
      };
    });

    onStartJornada(configuredCutters, globalTime);
  };

  return (
    <div id="nueva-jornada-screen" className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen">
      {/* Top Header */}
      <header className="bg-surface sticky top-0 z-40 flex justify-between items-center w-full px-4 h-14 shadow-sm border-b border-outline-variant/30 bg-surface-container">
        <div className="flex items-center gap-2">
          <Tractor className="w-5 h-5 text-primary" />
          <h1 className="font-bold text-lg text-primary">Nueva Jornada</h1>
        </div>
        <button 
          onClick={onViewHistory}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high active:scale-95 transition-all"
          aria-label="Ver Historial"
        >
          <History className="w-5 h-5 text-on-surface-variant" />
        </button>
      </header>

      <main className="flex-1 p-4 pb-28 flex flex-col gap-5 overflow-y-auto">
        {/* Context Information Card */}
        <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm border border-outline-variant/40">
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
              Hora de Inicio Global
            </span>
            <button 
              onClick={() => setShowTimePicker(true)}
              className="w-full flex items-center justify-center gap-3 py-3.5 px-6 border-2 border-dashed border-outline-variant/50 rounded-xl hover:bg-surface-container-low transition-all active:scale-[0.98]"
            >
              <Clock className="w-7 h-7 text-primary" />
              <span className="text-2xl font-black font-mono text-primary">
                {globalTime}
              </span>
            </button>
            <p className="text-xs text-on-surface-variant/70">
              Toque para ajustar el horario del equipo
            </p>
          </div>
        </div>

        {/* Cutters Config List */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-on-surface-variant/80 uppercase tracking-widest pl-1 mb-1">
            Personal de Cosecha ({localCutters.filter(c => c.id > 0 && c.isActive).length} activos)
          </h3>

          {/* Iterative Cutters List (id: 1-12) */}
          <div className="space-y-2">
            {localCutters
              .filter(c => c.id > 0)
              .sort((a, b) => a.id - b.id)
              .map(c => {
                return (
                  <div 
                    key={`row-cutter-${c.id}`} 
                    className={`flex items-center gap-3 bg-white p-3 rounded-2xl shadow-sm border transition-all duration-150 ${
                      c.isActive 
                        ? 'border-outline-variant/30 bg-white' 
                        : 'border-transparent bg-slate-100 opacity-50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-sm font-bold shadow-inner ${
                      c.isActive ? 'bg-primary-fixed text-primary' : 'bg-outline-variant text-slate-500'
                    }`}>
                      {c.id}
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        value={c.name}
                        disabled={!c.isActive}
                        onChange={(e) => handleNameChange(c.id, e.target.value)}
                        placeholder={`Cortador ${c.id}`}
                        className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-on-surface text-base placeholder:text-outline-variant focus:outline-none"
                      />
                    </div>
                    <div className="flex items-center h-10 px-1">
                      <button
                        onClick={() => handleToggleRow(c.id)}
                        className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                          c.isActive ? 'bg-primary' : 'bg-outline-variant'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            c.isActive ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
          </div>

          {/* Action Trigger Button directly under the list */}
          <div className="pt-4">
            <button 
              onClick={handleStart}
              disabled={localCutters.filter(c => c.id > 0 && c.isActive).length === 0}
              className={`w-full h-14 flex items-center justify-center gap-2 text-on-primary font-bold text-base rounded-xl shadow-lg transition-all duration-150 ${
                localCutters.filter(c => c.id > 0 && c.isActive).length === 0
                  ? 'bg-outline-variant cursor-not-allowed opacity-50 shadow-none text-on-surface-variant/40'
                  : 'bg-primary hover:bg-primary-container active:scale-[0.98]'
              }`}
              id="btn-start-jornada"
            >
              <span>Iniciar Jornada</span>
              <Play className="w-5 h-5 fill-current" />
            </button>
          </div>
        </div>
      </main>

      {/* Global Time Selector Modal */}
      <AnimatePresence>
        {showTimePicker && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-outline-variant/30"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-primary text-base">Hora de Inicio Global</h3>
                <button 
                  onClick={() => setShowTimePicker(false)}
                  className="p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <p className="text-xs text-on-surface-variant mb-4">
                Establece la hora de inicio por defecto para todos los cortadores activos.
              </p>

              <div className="grid grid-cols-2 gap-2 mb-4">
                {suggestedTimes.map(time => (
                  <button
                    key={`time-opt-${time}`}
                    onClick={() => {
                      setGlobalTime(time);
                      setShowTimePicker(false);
                    }}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold font-mono transition-all ${
                      globalTime === time 
                        ? 'bg-primary text-on-primary border-primary shadow-sm' 
                        : 'border-outline-variant/40 text-on-surface-variant hover:bg-slate-50'
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>

              <div className="border-t border-outline-variant/25 pt-3">
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase mb-2">
                  O escribe una hora personalizada:
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={globalTime}
                    onChange={(e) => setGlobalTime(e.target.value)}
                    placeholder="06:00 AM"
                    className="w-full p-2 border border-outline-variant rounded-xl text-center font-bold text-xs text-primary focus:outline-none focus:border-primary"
                  />
                  <button
                    onClick={() => setShowTimePicker(false)}
                    className="bg-primary-fixed text-primary px-3 rounded-xl font-bold text-xs"
                  >
                    Ok
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
