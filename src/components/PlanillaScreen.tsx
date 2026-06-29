import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Tractor,
  Truck,
  Check,
  TrendingUp,
  Sparkles,
  Users,
  ArrowRight,
  Plus,
  Compass,
  Play,
  LogOut,
  Flame,
  Sun,
  X
} from 'lucide-react';
import { Cutter, BlockType } from '../types';

interface PlanillaScreenProps {
  cutters: Cutter[];
  selectedBlock: BlockType;
  onSelectBlock: (block: BlockType) => void;
  onSelectCutter: (cutter: Cutter) => void;
  onHacerEnvio: () => void;
  onAddCutter: () => void;
  onUpdateActiveShipment: (cutterId: number, completeTabacos: number, incompletes: number[]) => void;
}

interface EditingShipment {
  cutterId: number;
  name: string;
  items: Array<{ id: string; stems: number }>;
}

export default function PlanillaScreen({
  cutters,
  selectedBlock,
  onSelectBlock,
  onSelectCutter,
  onHacerEnvio,
  onAddCutter,
  onUpdateActiveShipment
}: PlanillaScreenProps) {

  // Filter cutters belonging to the current block and are active in today's setup
  const blockCutters = cutters.filter(c => c.block === selectedBlock && c.isActive);

  // Separate support (id: 0) and normal cutters
  const supportCutter = blockCutters.find(c => c.id === 0);
  const normalCutters = blockCutters.filter(c => c.id > 0).sort((a, b) => a.id - b.id);

  const [editingCutterShipment, setEditingCutterShipment] = useState<EditingShipment | null>(null);

  const getCutterTotalJornadaTabacos = (c: Cutter) => {
    if (!c.history) return c.tabacos + c.incompletes.length;
    return c.history.length;
  };

  // Compute stats for current block
  const totalTabacos = blockCutters.reduce((acc, curr) => acc + curr.tabacos + curr.incompletes.length, 0);
  const totalIncompleteStems = blockCutters.reduce((acc, curr) => acc + curr.incompletes.reduce((a, b) => a + b, 0), 0);
  const totalTallos = (blockCutters.reduce((acc, curr) => acc + curr.tabacos, 0) * 42) + totalIncompleteStems;

  // Build the textual detail summary for the shipping banner (list all with tabacos)
  const summaryDetails = blockCutters
    .filter(c => c.tabacos > 0 || c.incompletes.length > 0)
    .map(c => {
      const name = c.id === 0 ? 'Apoyo' : c.name;
      const count = c.tabacos + c.incompletes.length;
      return `${count} ${name}`;
    })
    .join(', ');

  const handleOpenEditShipment = (e: React.MouseEvent, cutter: Cutter) => {
    e.stopPropagation(); // Avoid triggering parent selection card click
    const items: Array<{ id: string; stems: number }> = [];
    
    // Push complete ones (42 stems each)
    for (let i = 0; i < cutter.tabacos; i++) {
      items.push({ id: `complete-${i}-${Date.now()}`, stems: 42 });
    }
    
    // Push incomplete ones
    cutter.incompletes.forEach((stems, idx) => {
      items.push({ id: `incomplete-${idx}-${Date.now()}`, stems });
    });

    setEditingCutterShipment({
      cutterId: cutter.id,
      name: cutter.name,
      items
    });
  };

  const handleEditItemStems = (index: number) => {
    if (!editingCutterShipment) return;
    const item = editingCutterShipment.items[index];
    const newValStr = window.prompt("Modificar cantidad de tallos para este tabaco:", item.stems.toString());
    if (newValStr !== null) {
      const stems = parseInt(newValStr, 10);
      if (!isNaN(stems) && stems > 0) {
        const updatedItems = [...editingCutterShipment.items];
        updatedItems[index] = { ...updatedItems[index], stems };
        setEditingCutterShipment({
          ...editingCutterShipment,
          items: updatedItems
        });
      }
    }
  };

  const handleDeleteItem = (index: number) => {
    if (!editingCutterShipment) return;
    const updatedItems = editingCutterShipment.items.filter((_, idx) => idx !== index);
    setEditingCutterShipment({
      ...editingCutterShipment,
      items: updatedItems
    });
  };

  const handleSaveEditedShipment = () => {
    if (!editingCutterShipment) return;
    
    const completeTabacos = editingCutterShipment.items.filter(item => item.stems === 42).length;
    const incompletes = editingCutterShipment.items
      .filter(item => item.stems !== 42)
      .map(item => item.stems);

    onUpdateActiveShipment(editingCutterShipment.cutterId, completeTabacos, incompletes);
    setEditingCutterShipment(null);
  };

  return (
    <div id="planilla-screen" className="flex-1 flex flex-col w-full max-w-3xl mx-auto bg-background min-h-screen">
      {/* Top AppBar */}
      <header className="bg-surface-container shadow-sm flex justify-between items-center w-full px-4 h-14 sticky top-0 z-50 border-b border-outline-variant/30">
        <div className="flex items-center gap-2">
          <Tractor className="w-5 h-5 text-primary" />
          <h1 className="font-bold text-lg text-primary tracking-tight">Planilla de Cortadores</h1>
        </div>
        <button
          onClick={onAddCutter}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-xs font-bold transition-all animate-none"
        >
          <Users className="w-4 h-4" />
          <span>Personal</span>
        </button>
      </header>

      {/* Block Selection Tabs */}
      <div className="bg-surface-container-low border-b border-outline-variant sticky top-14 z-40 shadow-sm">
        <div className="flex max-w-3xl mx-auto">
          <button
            onClick={() => onSelectBlock('freedom')}
            className={`flex-1 py-3 text-center border-b-2 font-bold text-sm transition-all flex items-center justify-center gap-1.5 ${selectedBlock === 'freedom'
              ? 'border-red-500 text-red-600 bg-red-50/50'
              : 'border-transparent text-on-surface-variant font-medium hover:bg-surface-container-high'
              }`}
          >
            <Flame className={`w-4 h-4 ${selectedBlock === 'freedom' ? 'text-red-500 fill-red-500/20' : 'text-on-surface-variant/60'}`} />
            <span>Bloque 52 (Freedom)</span>
          </button>
          <button
            onClick={() => onSelectBlock('amarela')}
            className={`flex-1 py-3 text-center border-b-2 font-bold text-sm transition-all flex items-center justify-center gap-1.5 ${selectedBlock === 'amarela'
              ? 'border-amber-500 text-amber-600 bg-amber-50/50'
              : 'border-transparent text-on-surface-variant font-medium hover:bg-surface-container-high'
              }`}
          >
            <Sun className={`w-4 h-4 ${selectedBlock === 'amarela' ? 'text-amber-500 fill-amber-500/20' : 'text-on-surface-variant/60'}`} />
            <span>Bloque 53 (Amarela)</span>
          </button>
        </div>
      </div>

      {/* Grid of Cutters */}
      <main className="flex-grow p-4 pb-48 w-full">
        {blockCutters.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl border border-dashed border-outline-variant p-6">
            <Users className="w-12 h-12 text-on-surface-variant/40 mb-3" />
            <h3 className="font-bold text-on-surface text-base mb-1">No hay cortadores configurados</h3>
            <p className="text-xs text-on-surface-variant max-w-xs mb-4">
              Para iniciar a contar tabacos, configura el equipo del día en la pestaña Configuración o haz clic abajo.
            </p>
            <button
              onClick={onAddCutter}
              className="px-4 py-2 bg-primary text-on-primary rounded-xl font-bold text-xs hover:bg-primary-container transition-all"
            >
              Configurar Equipo
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {/* Apoyo Cutter Item */}
            {supportCutter && (
              <button
                onClick={() => onSelectCutter(supportCutter)}
                className={`relative rounded-xl p-2.5 shadow-sm flex flex-col items-center justify-center gap-1.5 transition-all min-h-[110px] active:scale-95 border-2 ${(supportCutter.tabacos + supportCutter.incompletes.length) > 0
                  ? selectedBlock === 'freedom' ? 'border-red-500 bg-red-50/70 text-red-950 hover:bg-red-100/70' : 'border-amber-500 bg-amber-50/70 text-amber-950 hover:bg-amber-100/70'
                  : selectedBlock === 'freedom' ? 'border-red-100 bg-red-50/30 text-red-900 hover:bg-red-100/30' : 'border-amber-100 bg-amber-50/30 text-amber-900 hover:bg-amber-100/30'
                  }`}
              >
                {(supportCutter.tabacos + supportCutter.incompletes.length) > 0 && (
                  <div 
                    onClick={(e) => handleOpenEditShipment(e, supportCutter)}
                    className="absolute top-2 right-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-sm animate-bounce cursor-pointer z-10"
                    title="Editar tabacos de este envío"
                  >
                    +{supportCutter.tabacos + supportCutter.incompletes.length}
                  </div>
                )}
                <div className={`text-[20px] font-bold uppercase tracking-wider ${selectedBlock === 'freedom' ? 'text-red-800' : 'text-amber-800'}`}>
                  Apoyo
                </div>

                <div className="flex flex-col items-center gap-0.5 text-center">
                  <div className="text-[11px] font-medium text-on-surface-variant/70">
                    {getCutterTotalJornadaTabacos(supportCutter)} Tabacos total
                  </div>
                  {supportCutter.incompletes.length > 0 && (
                    <div className="text-[9px] font-semibold text-secondary leading-none">
                      +{supportCutter.incompletes.length} inc.
                    </div>
                  )}
                </div>
              </button>
            )}

            {/* Cutter Cards Grid */}
            {normalCutters.map(cutter => (
              <button
                key={`cutter-card-${cutter.id}`}
                onClick={() => onSelectCutter(cutter)}
                className={`relative rounded-xl p-2.5 shadow-sm flex flex-col items-center justify-center gap-1.5 transition-all min-h-[110px] active:scale-95 border ${cutter.isFinished
                  ? 'bg-surface-dim border-outline-variant/60 opacity-60'
                  : selectedBlock === 'freedom'
                    ? 'bg-surface-container-lowest border-red-100 hover:border-red-300 hover:bg-red-50/10'
                    : 'bg-surface-container-lowest border-amber-100 hover:border-amber-300 hover:bg-amber-50/10'
                  }`}
              >
                {(cutter.tabacos + cutter.incompletes.length) > 0 && (
                  <div 
                    onClick={(e) => handleOpenEditShipment(e, cutter)}
                    className="absolute top-2 right-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-sm animate-bounce cursor-pointer z-10"
                    title="Editar tabacos de este envío"
                  >
                    +{cutter.tabacos + cutter.incompletes.length}
                  </div>
                )}
                <div className="text-[10px] font-bold text-on-surface-variant opacity-70 uppercase tracking-wider">
                  {cutter.name}
                </div>
                <div className={`text-xl font-extrabold leading-none ${cutter.isFinished
                  ? 'text-on-surface-variant'
                  : selectedBlock === 'freedom'
                    ? 'text-red-600'
                    : 'text-amber-600'
                  }`}>
                  {cutter.id}
                </div>

                <div className="flex flex-col items-center gap-0.5 text-center">
                  <div className="text-[11px] font-medium text-on-surface-variant/70">
                    {getCutterTotalJornadaTabacos(cutter)} Tabacos total
                  </div>
                  {cutter.incompletes.length > 0 && (
                    <div className="text-[9px] font-semibold text-secondary leading-none">
                      +{cutter.incompletes.length} inc.
                    </div>
                  )}
                  <div className="text-[9px] text-on-surface-variant/80 flex items-center justify-center gap-1">
                    <Play className="w-2.5 h-2.5 text-emerald-600 fill-emerald-600 inline shrink-0" />
                    <span>{cutter.startTime}</span>
                    {cutter.isFinished && cutter.endTime && (
                      <>
                        <span className="mx-0.5 font-bold">•</span>
                        <LogOut className="w-2.5 h-2.5 text-red-500 inline shrink-0" />
                        <span>{cutter.endTime}</span>
                      </>
                    )}
                  </div>
                  {cutter.isFinished ? (
                    <div className="text-[9px] font-bold text-error uppercase tracking-wider">
                      FINALIZADO
                    </div>
                  ) : null}
                  <div className="text-[9px] font-semibold text-on-surface-variant/70">
                    Rend: {cutter.rendimiento} t/h
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Action Bar (Fixed) */}
      <div className="fixed bottom-0 left-0 right-0 bg-surface shadow-[0_-4px_12px_rgba(0,0,0,0.1)] z-40 pb-[80px]">
        <div className="max-w-3xl mx-auto p-4 space-y-3">
          {/* Detailed Summary Breakdown */}
          <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40 flex justify-between items-center shadow-inner">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-bold text-on-surface-variant">Resumen de Envío:</span>
              <p className="text-[11px] text-on-surface-variant leading-relaxed font-mono max-w-[220px] sm:max-w-xl break-words line-clamp-3">
                {summaryDetails || 'No hay tabacos listos'}
              </p>
            </div>
            <div className="text-right">
              <span className={`text-lg font-black font-mono block leading-none ${selectedBlock === 'freedom' ? 'text-red-600' : 'text-amber-600'
                }`}>
                {totalTabacos} <span className="text-xs font-bold">Tabacos</span>
              </span>

              <span className="text-[10px] text-on-surface-variant font-semibold">
                ({totalTallos.toLocaleString()} tallos)
              </span>
            </div>
          </div>

          <button
            onClick={onHacerEnvio}
            disabled={totalTabacos === 0 && totalIncompleteStems === 0}
            className={`w-full text-on-primary font-bold h-14 rounded-xl shadow-md flex items-center justify-center gap-2 transition-transform duration-150 ${(totalTabacos === 0 && totalIncompleteStems === 0)
              ? 'bg-outline-variant cursor-not-allowed shadow-none opacity-50 text-on-surface-variant/40'
              : selectedBlock === 'freedom'
                ? 'bg-red-600 hover:bg-red-700 active:scale-[0.98]'
                : 'bg-amber-500 hover:bg-amber-600 active:scale-[0.98]'
              }`}
            id="hacer-envio-button"
          >
            <Truck className="w-5 h-5" />
            <span className="text-sm uppercase tracking-wider">Hacer Envío</span>
          </button>
        </div>
      </div>

      {/* Active Shipment Editor Modal */}
      {editingCutterShipment && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-outline-variant/30 shadow-2xl max-w-sm w-full overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <header className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="font-bold text-sm text-slate-800">Editar Envío</h3>
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">{editingCutterShipment.name}</p>
              </div>
              <button 
                onClick={() => setEditingCutterShipment(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </header>
            
            {/* Modal Content */}
            <div className="p-4 overflow-y-auto space-y-3 flex-1">
              <p className="text-xs text-slate-505 text-slate-500 leading-normal">
                Haz clic sobre cualquier tabaco para modificar la cantidad de tallos, o pulsa la <strong className="text-red-500 font-bold">X</strong> para eliminarlo de este envío.
              </p>
              
              {editingCutterShipment.items.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400 font-medium">
                  No hay tabacos en este envío
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {editingCutterShipment.items.map((item, index) => (
                    <div 
                      key={item.id}
                      onClick={() => handleEditItemStems(index)}
                      className="relative bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center gap-1 min-h-[85px] shadow-sm cursor-pointer hover:border-primary/45 transition-colors select-none text-center"
                    >
                      <span className="text-[9px] uppercase font-bold text-slate-400">Tabaco {index + 1}</span>
                      <span className="text-sm font-extrabold text-primary font-mono">{item.stems} tallos</span>
                      <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-full leading-none ${
                        item.stems === 42 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {item.stems === 42 ? 'Completo' : 'Incompleto'}
                      </span>
                      
                      {/* Delete X Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation(); // Avoid triggering edit stems click
                          handleDeleteItem(index);
                        }}
                        className="absolute top-1 right-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full p-0.5 transition-colors cursor-pointer"
                        aria-label="Eliminar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Modal Actions */}
            <footer className="p-4 border-t border-slate-100 bg-slate-50 flex gap-2">
              <button
                onClick={() => setEditingCutterShipment(null)}
                className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveEditedShipment}
                className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-primary-container rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
              >
                Guardar
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
