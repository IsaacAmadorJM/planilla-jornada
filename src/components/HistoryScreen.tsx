import React from 'react';
import { motion } from 'motion/react';
import { 
  ArrowLeft, 
  Calendar, 
  CornerUpLeft, 
  CheckCircle, 
  Sparkles,
  Flower,
  Sun,
  Boxes,
  Compass,
  FileSpreadsheet
} from 'lucide-react';
import { DispatchLog, BlockType } from '../types';

interface HistoryScreenProps {
  logs: DispatchLog[];
  selectedBlock: BlockType;
  onSelectBlock: (block: BlockType) => void;
  onBack: () => void;
}

export default function HistoryScreen({
  logs,
  selectedBlock,
  onSelectBlock,
  onBack
}: HistoryScreenProps) {

  // Filter logs belonging to the current block
  const blockLogs = logs.filter(l => l.block === selectedBlock);

  // Calculate summaries dynamically
  const totalTabacos = blockLogs.reduce((acc, curr) => acc + curr.tabacos, 0);
  const totalTallos = blockLogs.reduce((acc, curr) => acc + curr.tallos, 0);
  
  // Standard approximation: 145 tallos per box (caja) or 80-150 depending on packaging.
  // In the mockup: "12,400 tallos -> 85 cajas", which is approx 145 tallos per box. Let's make it look authentic!
  const calculatedBoxes = Math.round(totalTallos / 145) || 0;

  return (
    <div id="history-screen" className="flex-1 flex flex-col w-full max-w-lg mx-auto bg-surface min-h-screen">
      {/* Minimal Header */}
      <div className="flex items-center bg-surface p-4 justify-between border-b border-outline-variant/30 bg-white shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="text-on-surface flex h-10 w-10 items-center justify-center rounded-full hover:bg-surface-container transition-all"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5 text-primary" />
          </button>
          <h2 className="text-on-surface text-base font-bold leading-tight tracking-tight">
            Historial de Despacho
          </h2>
        </div>
        <button className="flex items-center justify-center h-10 w-10 bg-transparent text-on-surface hover:bg-surface-container rounded-xl transition-all">
          <Calendar className="w-5 h-5 text-on-surface-variant" />
        </button>
      </div>

      {/* Return link */}
      <div className="px-4 pt-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-1.5 text-on-primary-fixed-variant font-bold text-xs hover:underline cursor-pointer group"
        >
          <CornerUpLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
          <span>Volver a Planilla Activa</span>
        </button>
      </div>

      {/* Block Choice Tabs */}
      <div className="pt-3">
        <div className="flex border-b border-outline-variant px-4 justify-between">
          <button 
            onClick={() => onSelectBlock('freedom')}
            className={`flex flex-col items-center justify-center border-b-2 gap-1 pb-3 pt-2 flex-1 transition-all ${
              selectedBlock === 'freedom'
                ? 'border-error text-error font-bold bg-error/5'
                : 'border-transparent text-on-surface-variant font-medium hover:bg-slate-50'
            }`}
          >
            <Flower className={`w-5 h-5 ${selectedBlock === 'freedom' ? 'fill-current text-error' : 'text-on-surface-variant'}`} />
            <p className="text-xs font-bold leading-normal">Bloque 52 (Freedom)</p>
          </button>
          <button 
            onClick={() => onSelectBlock('amarela')}
            className={`flex flex-col items-center justify-center border-b-2 gap-1 pb-3 pt-2 flex-1 transition-all ${
              selectedBlock === 'amarela'
                ? 'border-secondary text-secondary font-bold bg-secondary/5'
                : 'border-transparent text-on-surface-variant font-medium hover:bg-slate-50'
            }`}
          >
            <Sun className={`w-5 h-5 ${selectedBlock === 'amarela' ? 'fill-current text-secondary' : 'text-on-surface-variant'}`} />
            <p className="text-xs font-bold leading-normal">Bloque 53 (Amarela)</p>
          </button>
        </div>
      </div>

      {/* Daily Summary */}
      <div className="bg-surface p-4">
        <h3 className="text-on-surface text-base font-bold leading-tight tracking-tight pb-2 pt-2">
          Resumen Diario - <span className="font-mono text-primary font-bold">Hoy</span>
        </h3>
        
        <div className="flex gap-3">
          <div className="flex flex-1 flex-col gap-1 rounded-2xl p-4 border border-outline-variant bg-white shadow-sm hover:shadow transition-shadow">
            <p className="text-on-surface-variant/80 text-xs font-semibold uppercase tracking-wider">Total Tallos</p>
            <p className="text-on-surface text-2xl font-black font-mono leading-tight text-primary">
              {totalTallos.toLocaleString()}
            </p>
          </div>
          <div className="flex flex-1 flex-col gap-1 rounded-2xl p-4 border border-outline-variant bg-white shadow-sm hover:shadow transition-shadow">
            <p className="text-on-surface-variant/80 text-xs font-semibold uppercase tracking-wider">Cajas Totales</p>
            <p className="text-on-surface text-2xl font-black font-mono leading-tight text-primary">
              {calculatedBoxes || totalTabacos}
            </p>
          </div>
        </div>
      </div>

      {/* Records Logs List */}
      <div className="px-4 pb-12 flex-1">
        <h4 className="text-on-surface-variant text-[11px] font-bold uppercase tracking-wider mb-3">
          Registros de Carga ({blockLogs.length})
        </h4>

        {blockLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl border border-dashed border-outline-variant/60 p-6">
            <FileSpreadsheet className="w-10 h-10 text-on-surface-variant/40 mb-2" />
            <p className="text-xs font-bold text-on-surface">No hay despachos registrados para este bloque hoy</p>
            <p className="text-[10px] text-on-surface-variant/60 mt-1">Completa registros de tabaco en la planilla y pulsa "Hacer Envío".</p>
          </div>
        ) : (
          <div className="space-y-3">
            {blockLogs.map((log) => {
              const accentColorClass = log.block === 'freedom' ? 'bg-error' : 'bg-secondary';
              const cardBorderClass = log.block === 'freedom' ? 'border-error/20 bg-error-container/5' : 'border-secondary/20 bg-secondary-container/5';
              const checkIconColor = log.block === 'freedom' ? 'text-error' : 'text-secondary';

              return (
                <div 
                  key={`log-card-${log.id}`}
                  className={`flex items-center gap-4 p-4 rounded-2xl border shadow-sm transition-all hover:scale-[1.01] ${cardBorderClass}`}
                >
                  <div className={`h-12 w-1 rounded-full shrink-0 ${accentColorClass}`}></div>
                  <div className="flex-grow min-w-0">
                    <div className="flex justify-between items-start">
                      <span className="text-[10px] font-mono font-bold text-on-surface-variant bg-white px-2 py-0.5 rounded-full border border-outline-variant/30 shadow-xs">
                        {log.timestamp}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-primary mt-1.5 leading-none">
                      {log.tabacos} tabacos • {log.tallos.toLocaleString()} tallos
                    </p>
                    <p className="text-[11px] text-on-surface-variant/80 mt-1 truncate">
                      {log.details}
                    </p>
                  </div>
                  <CheckCircle className={`w-5 h-5 shrink-0 ${checkIconColor} fill-current bg-white rounded-full`} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Decorative Bottom Area */}
      <div className="relative h-24 w-full mt-auto overflow-hidden bg-slate-50 border-t border-outline-variant/20">
        <div className="absolute inset-0 bg-gradient-to-t from-slate-100 to-transparent"></div>
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] text-on-surface-variant/60 italic font-mono">
          <span>Field Precision v2.4.1</span>
          <span>Actualizado hace 2 min</span>
        </div>
      </div>
    </div>
  );
}
