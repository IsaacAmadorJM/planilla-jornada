import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Tractor,
  Plus,
  Trash2,
  Save,
  Clock,
  ArrowLeft,
  X,
  Check,
  Sparkles,
  TimerOff,
  PlusCircle,
  MoreVertical,
  Flame,
  Sun
} from 'lucide-react';
import { Cutter } from './types/types';

interface CounterScreenProps {
  cutter: Cutter;
  cutters: Cutter[];
  suggestedTimes: string[];
  onBack: () => void;
  onSaveRecord: (cutterId: number, completeTabacos: number, incompletes: number[]) => void;
  onUpdateCutterTime: (cutterId: number, startTime: string) => void;
  onFinishCutter: (cutterId: number, endTime?: string) => void;
}

export default function CounterScreen({
  cutter,
  cutters,
  suggestedTimes,
  onBack,
  onSaveRecord,
  onUpdateCutterTime,
  onFinishCutter
}: CounterScreenProps) {
  // Find cutter entries in both blocks
  const freedomCutter = cutters.find(c => c.id === cutter.id && c.block === 'freedom');
  const amarelaCutter = cutters.find(c => c.id === cutter.id && c.block === 'amarela');

  const freedomTabacos = freedomCutter ? freedomCutter.tabacos : 0;
  const amarelaTabacos = amarelaCutter ? amarelaCutter.tabacos : 0;
  const totalTabacos = freedomTabacos + amarelaTabacos;

  const getCutterHistory = (c?: Cutter) => {
    if (!c) return [];
    if (c.history && c.history.length > 0) return c.history;

    const stemsPerTabaco = c.block === 'freedom' ? 48 : 42;
    const list: Array<{ type: 'complete' | 'incomplete'; quantity: number; dispatchTime?: string }> = [];
    for (let i = 0; i < c.tabacos; i++) {
      list.push({ type: 'complete', quantity: stemsPerTabaco });
    }
    c.incompletes.forEach(stems => {
      list.push({ type: 'incomplete', quantity: stems });
    });
    return list;
  };
  const [completeCount, setCompleteCount] = useState<number>(0);
  const [incompleteList, setIncompleteList] = useState<number[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showIncompleteModal, setShowIncompleteModal] = useState<boolean>(false);
  const [customStems, setCustomStems] = useState<string>('6');
  const [showTimeModal, setShowTimeModal] = useState<boolean>(false);
  const [customTime, setCustomTime] = useState<string>(cutter.startTime);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const [showFinishModal, setShowFinishModal] = useState<boolean>(false);
  const [finishTimeDate, setFinishTimeDate] = useState<Date | null>(null);
  const [expandedDispatches, setExpandedDispatches] = useState<Record<string, boolean>>({});

  const getFormattedTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    const strHours = hours < 10 ? '0' + hours : hours;
    const strMinutes = minutes < 10 ? '0' + minutes : minutes;
    return `${strHours}:${strMinutes} ${ampm}`;
  };

  // Quick select/deselect tabacos
  const handleQuickAdd = (amount: number) => {
    setCompleteCount(prev => (prev === amount ? 0 : amount));
    // Haptic feedback simulation
    if (navigator.vibrate) {
      navigator.vibrate(40);
    }
  };

  const handleAddIncomplete = () => {
    const stems = parseInt(customStems, 10);
    if (!isNaN(stems) && stems > 0) {
      setIncompleteList(prev => [...prev, stems]);
      setShowIncompleteModal(false);
    }
  };

  const handleRemoveIncomplete = (index: number) => {
    setIncompleteList(prev => prev.filter((_, i) => i !== index));
  };

  const handleEditIncomplete = (index: number, currentStems: number) => {
    const newValStr = window.prompt("Modificar cantidad de tallos para este tabaco incompleto:", currentStems.toString());
    if (newValStr !== null) {
      const stems = parseInt(newValStr, 10);
      if (!isNaN(stems) && stems > 0) {
        setIncompleteList(prev => prev.map((val, idx) => idx === index ? stems : val));
      }
    }
  };

  const handleSave = () => {
    if (completeCount === 0 && incompleteList.length === 0) {
      alert('No hay tabacos ni tallos para registrar.');
      return;
    }

    setIsSaving(true);
    // setTimeout(() => {
    onSaveRecord(cutter.id, completeCount, incompleteList);
    setIsSaving(false);
    setSaveSuccess(true);
    // setTimeout(() => {
    setSaveSuccess(false);
    setCompleteCount(0);
    setIncompleteList([]);
    onBack();
    // }, 1500);
    // }, 1000);
  };

  const handleTimeSave = () => {
    onUpdateCutterTime(cutter.id, customTime);
    setShowTimeModal(false);
  };

  const handleFinishSession = () => {
    setFinishTimeDate(new Date());
    setShowFinishModal(true);
  };

  // Render chronological log of completed and incomplete tabacos
  const renderTallies = () => {
    const freedomHistory = getCutterHistory(freedomCutter);
    const amarelaHistory = getCutterHistory(amarelaCutter);

    if (freedomHistory.length === 0 && amarelaHistory.length === 0) {
      return <p className="text-xs text-on-surface-variant/60 italic">No hay registros previos en esta jornada</p>;
    }

    interface HistoryItemWithIndex {
      type: 'complete' | 'incomplete';
      quantity: number;
      dispatchTime?: string;
      originalIndex: number;
    }

    interface HistoryGroup {
      dispatchTime?: string;
      items: HistoryItemWithIndex[];
    }

    const groupHistoryItems = (history: typeof freedomHistory) => {
      const groups: HistoryGroup[] = [];
      let currentGroup: HistoryGroup | null = null;

      history.forEach((item, idx) => {
        if (!currentGroup || currentGroup.dispatchTime !== item.dispatchTime) {
          currentGroup = {
            dispatchTime: item.dispatchTime,
            items: []
          };
          groups.push(currentGroup);
        }
        currentGroup.items.push({ ...item, originalIndex: idx });
      });

      return groups;
    };

    const renderGroup = (group: HistoryGroup, isFreedom: boolean, blockKey: string) => {
      const groupItems = group.items.map((item) => {
        if (item.type === 'complete') {
          return isFreedom ? (
            <div key={`${blockKey}-complete-${item.originalIndex}`} className="w-7 h-7 rounded-full border-2 border-red-500/80 flex items-center justify-center bg-red-50/50 shadow-inner text-[10px] font-bold text-red-600 font-mono" title="Freedom Tabaco Completo">
              {freedomHistory.slice(0, item.originalIndex + 1).filter(h => h.type === 'complete').length}
            </div>
          ) : (
            <div key={`${blockKey}-complete-${item.originalIndex}`} className="relative w-7 h-7 rounded-full border-2 border-amber-500/80 flex items-center justify-center bg-amber-50/50 shadow-inner text-[10px] font-bold text-amber-600 overflow-hidden font-mono" title="Amarela Tabaco Completo">
              <span className="z-10">
                {amarelaHistory.slice(0, item.originalIndex + 1).filter(h => h.type === 'complete').length}
              </span>
              <div className="absolute w-full h-[1.5px] bg-amber-500/80 rotate-45 z-0"></div>
            </div>
          );
        } else {
          return isFreedom ? (
            <div key={`${blockKey}-inc-${item.originalIndex}`} className="flex items-center justify-center bg-red-50/30 text-red-800 px-2 py-1 rounded-lg border border-red-200 shadow-sm text-[10px] font-bold font-mono">
              {item.quantity}T
            </div>
          ) : (
            <div key={`${blockKey}-inc-${item.originalIndex}`} className="relative flex items-center justify-center bg-amber-50/30 text-amber-800 px-2 py-1 rounded-lg border border-amber-200/60 shadow-sm text-[10px] font-bold font-mono overflow-hidden">
              <span className="z-10">{item.quantity}T</span>
              <div className="absolute w-full h-[1.2px] bg-amber-500/70 rotate-12 z-0"></div>
            </div>
          );
        }
      });

      // If the group has a dispatchTime, render a vertical line next to it.
      if (group.dispatchTime) {
        const groupKey = `${blockKey}-${group.dispatchTime}`;
        const isExpanded = !!expandedDispatches[groupKey];

        return (
          <div key={groupKey} className="flex items-center gap-2 py-1 select-none">
            {/* Interactive Vertical Line */}
            <button
              onClick={() => setExpandedDispatches(prev => ({ ...prev, [groupKey]: !prev[groupKey] }))}
              className="group/line flex items-center gap-1 py-0.5 px-1 rounded hover:bg-slate-100/60 transition-all cursor-pointer shrink-0"
              title="Toca para ver la hora de envío"
            >
              <div className={`w-[2px] h-6 rounded-full transition-all ${isFreedom
                ? 'bg-red-500/50 group-hover/line:bg-red-600 group-hover/line:w-[3px]'
                : 'bg-amber-500/50 group-hover/line:bg-amber-600 group-hover/line:w-[3px]'
                }`} />

              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0, x: -5, width: 0 }}
                  animate={{ opacity: 1, x: 0, width: 'auto' }}
                  exit={{ opacity: 0, x: -5, width: 0 }}
                  className={`text-[8px] font-extrabold px-1 py-0.5 rounded font-mono shrink-0 ${isFreedom ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                >
                  {group.dispatchTime}
                </motion.span>
              )}
            </button>

            {/* Items Grid */}
            <div className="flex flex-wrap gap-2 items-center flex-1">
              {groupItems}
            </div>
          </div>
        );
      }

      // Unshipped items (current shipment)
      return (
        <div key={`${blockKey}-current`} className="flex flex-wrap gap-2 items-center py-1">
          {groupItems}
        </div>
      );
    };

    const freedomGroups = groupHistoryItems(freedomHistory);
    const amarelaGroups = groupHistoryItems(amarelaHistory);

    return (
      <div className="flex flex-col gap-4">
        {freedomHistory.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between items-center pr-1">
              <span className="text-[9px] text-red-600 font-bold uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-2.5 h-2.5" /> Bloque 52 (Freedom)
              </span>
              <span className="text-[9px] text-red-700/80 font-bold">Rend: {freedomCutter?.rendimiento || 0} t/h</span>
            </div>
            <div className="flex flex-col gap-2">
              {freedomGroups.map(g => renderGroup(g, true, 'freedom'))}
            </div>
          </div>
        )}
        {amarelaHistory.length > 0 && (
          <div className="flex flex-col gap-1.5 border-t border-slate-100 pt-2.5">
            <div className="flex justify-between items-center pr-1">
              <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1">
                <Sun className="w-2.5 h-2.5" /> Bloque 53 (Amarela)
              </span>
              <span className="text-[9px] text-amber-700/80 font-bold">Rend: {amarelaCutter?.rendimiento || 0} t/h</span>
            </div>
            <div className="flex flex-col gap-2">
              {amarelaGroups.map(g => renderGroup(g, false, 'amarela'))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div id="counter-screen" className="flex-1 flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen">
      {/* Top Header */}
      <header className="bg-surface sticky top-0 z-40 bg-surface-container shadow-sm flex justify-between items-center w-full px-4 h-14 border-b border-outline-variant/30">
        <div className="flex items-center gap-2">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
            id="back-button"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5 text-primary" />
          </button>
          <span className="flex items-center gap-1.5 font-bold text-lg">
            {cutter.block === 'freedom' ? (
              <Flame className="w-5 h-5 text-red-500 fill-red-500/20" />
            ) : (
              <Sun className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            )}
            <span className={cutter.block === 'freedom' ? 'text-red-600' : 'text-amber-600'}>
              {cutter.id === 0 ? 'Apoyo' : `${cutter.block === 'freedom' ? 'Freedom' : 'Amarela'} - ${cutter.name}`}
            </span>
          </span>
        </div>
        <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors">
          <MoreVertical className="w-5 h-5 text-primary" />
        </button>
      </header>

      {/* Warning banner if cutter has finished shift */}
      {cutter.isFinished && (
        <div className="bg-error/10 text-error px-4 py-2.5 border-b border-error/20 text-center text-xs font-bold flex items-center justify-center gap-2 shadow-inner">
          <TimerOff className="w-4 h-4 shrink-0" />
          <span>Tiempo de corte cerrado ({cutter.endTime}). Se pueden seguir registrando tabacos.</span>
        </div>
      )}

      {/* Main Body */}
      <main className="flex-1 p-4 pb-28 flex flex-col gap-6">
        {/* Unit Selector Header */}
        <div>
          <h2 className="text-xs font-bold text-on-surface-variant/80 uppercase tracking-widest mb-3">
            Seleccionar Unidades de Tabaco
          </h2>
          {/* 1-8 Grid Buttons */}
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
              <button
                key={`btn-add-${num}`}
                id={`btn-add-${num}`}
                onClick={() => handleQuickAdd(num)}
                className={`rounded-xl border h-16 flex items-center justify-center text-lg font-bold shadow-sm active:scale-95 transition-all duration-100 ${completeCount === num
                  ? 'bg-primary text-on-primary border-primary shadow-md'
                  : 'bg-surface-container-lowest border-outline-variant/50 text-primary hover:bg-primary-fixed/20 hover:border-primary/30'
                  }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Incomplete Tabaco Section */}
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setShowIncompleteModal(true)}
            className="w-full bg-primary text-on-primary py-3.5 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-md hover:bg-primary-container active:scale-[0.98] transition-all"
            id="btn-add-incomplete"
          >
            <Plus className="w-5 h-5" />
            <span>Añadir Tabaco Incompleto</span>
          </button>

          {/* Incomplete Chips */}
          <AnimatePresence>
            {incompleteList.length > 0 && (
              <div className="flex flex-wrap gap-2 p-2 bg-surface-container-low rounded-xl border border-outline-variant/30">
                {incompleteList.map((stems, index) => (
                  <motion.div
                    key={`incomplete-${index}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="bg-secondary-container text-on-secondary-container px-3.5 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1.5 shadow-sm border border-secondary-fixed"
                  >
                    <span
                      onClick={() => handleEditIncomplete(index, stems)}
                      className="cursor-pointer hover:underline"
                      title="Haz clic para modificar la cantidad de tallos"
                    >
                      {stems} tallos
                    </span>
                    <button
                      onClick={() => handleRemoveIncomplete(index)}
                      className="hover:bg-on-secondary-container/20 rounded-full p-0.5 transition-colors cursor-pointer"
                      aria-label="Eliminar"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </div>

<div className="bg-surface-container-low px-4 py-2.5 rounded-xl border border-outline-variant/20 flex justify-between items-center text-sm">
  <span className="text-on-surface-variant">Estándar {cutter.block === 'freedom' ? 'Freedom' : 'Amarela'}:</span>
  <span className="font-bold text-primary">{cutter.block === 'freedom' ? 48 : 42} tallos por tabaco</span>
</div>

        {/* Current State Counter Box */}
        <div className="bg-primary-container text-on-primary-container p-4 rounded-2xl flex justify-between items-center shadow-md">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">Total Registrado</span>
            <div className="flex items-baseline gap-1.5 mt-1">
              <span className="text-3xl font-extrabold font-mono" id="currentCount">
                {completeCount}
              </span>
              <span className="text-sm opacity-80">tabacos</span>
              {incompleteList.length > 0 && (
                <span className="text-sm text-neutral-400 font-semibold">
                  (+{incompleteList.length} inc.)
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-bold uppercase tracking-wider opacity-75">Estado</span>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`w-2.5 h-2.5 rounded-full ${cutter.isFinished ? 'bg-error' : 'bg-tertiary-fixed animate-pulse'}`}></span>
              <span className="text-sm font-semibold">{cutter.isFinished ? 'Finalizado' : 'En Progreso'}</span>
            </div>
          </div>
        </div>

        {/* Save Record Action Button */}
        <button
          onClick={handleSave}
          disabled={isSaving || saveSuccess || (completeCount === 0 && incompleteList.length === 0)}
          className={`w-full py-4 rounded-xl flex items-center justify-center gap-2 font-bold shadow-lg transition-all duration-150 text-base ${saveSuccess
            ? 'bg-tertiary-fixed-dim text-on-tertiary-fixed border border-tertiary-fixed'
            : (completeCount === 0 && incompleteList.length === 0)
              ? 'bg-primary/20 text-primary/40 cursor-not-allowed shadow-none'
              : 'bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98]'
            }`}
          id="save-record-button"
        >
          {isSaving ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-on-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Guardando...</span>
            </>
          ) : saveSuccess ? (
            <>
              <Check className="w-5 h-5" />
              <span>¡Registro Guardado!</span>
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              <span>Guardar Registro</span>
            </>
          )}
        </button>

        {/* Gestión del Cortador Section */}
        <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 shadow-md mt-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-primary text-base">Gestión del Cortador</h3>
            <span className="text-xs text-on-surface-variant/60">Hoy</span>
          </div>

          {/* Stats Breakdown */}
          <div className="grid grid-cols-4 gap-1 mb-4 bg-white py-3 px-1 rounded-xl border border-outline-variant/20 text-center">
            <div>
              <span className="text-[9px] text-on-surface-variant/60 uppercase block font-bold">Total</span>
              <span className="text-sm font-extrabold text-primary font-mono">{totalTabacos}</span>
            </div>
            <div className="border-l border-outline-variant/20">
              <span className="text-[9px] text-on-surface-variant/60 uppercase block font-bold">Freedom</span>
              <span className="text-sm font-extrabold text-red-600 font-mono">{freedomTabacos}</span>
            </div>
            <div className="border-l border-outline-variant/20">
              <span className="text-[9px] text-on-surface-variant/60 uppercase block font-bold">Amarela</span>
              <span className="text-sm font-extrabold text-amber-500 font-mono">{amarelaTabacos}</span>
            </div>
            <div className="border-l border-outline-variant/20">
              <span className="text-[9px] text-on-surface-variant/60 uppercase block font-bold">Rend.</span>
              <span className="text-sm font-extrabold text-emerald-600 font-mono">
                {cutter.rendimiento} <span className="text-[8px] font-sans font-normal text-on-surface-variant/60 inline-block -mt-1">t/h</span>
              </span>
            </div>
          </div>

          {/* Historical Items */}
          <div className="mb-4">
            <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Historial de Tabacos</h4>
            <div className="p-3 bg-white rounded-xl border border-outline-variant/20 shadow-inner">
              {renderTallies()}
            </div>
          </div>

          {/* Manual Adjustments */}
          <div className="flex flex-col gap-2">
            <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Ajustes Manuales</h4>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShowTimeModal(true)}
                className="flex items-center justify-center gap-2 p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/40 hover:bg-surface-container-high transition-all text-xs font-semibold"
              >
                <Clock className="w-4 h-4 text-primary" />
                <span>Editar Hora Inicio</span>
              </button>

              <button
                onClick={handleFinishSession}
                disabled={cutter.isFinished}
                className={`flex items-center justify-center gap-2 p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/40 text-xs font-semibold ${cutter.isFinished ? 'opacity-40 cursor-not-allowed' : 'hover:bg-error/10 text-error border-error/20 transition-all'}`}
              >
                <TimerOff className="w-4 h-4" />
                <span>Cerrar Tiempo Corte</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Incomplete Tabaco Modal */}
      <AnimatePresence>
        {showIncompleteModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-outline-variant/30"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-primary text-base">Tabaco Incompleto</h3>
                <button
                  onClick={() => setShowIncompleteModal(false)}
                  className="p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <p className="text-xs text-on-surface-variant mb-4">
                Especifica la cantidad de tallos para este paquete.
              </p>

              <div className="flex items-center gap-2 mb-4">
                <input
                  type="number"
                  min="1"
                  value={customStems}
                  onChange={(e) => setCustomStems(e.target.value)}
                  className="w-full p-2.5 border border-outline-variant rounded-xl text-center font-bold text-lg text-primary focus:outline-none focus:border-primary"
                />
                <span className="text-sm font-semibold text-on-surface-variant">tallos</span>
              </div>

              <button
                onClick={handleAddIncomplete}
                className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold hover:bg-primary-container transition-all text-sm"
              >
                Confirmar
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Start Time Editor Modal */}
      <AnimatePresence>
        {showTimeModal && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-outline-variant/30"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-primary text-base">Editar Hora de Inicio</h3>
                <button
                  onClick={() => setShowTimeModal(false)}
                  className="p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <p className="text-xs text-on-surface-variant mb-4">
                Modifica el horario de inicio de cosecha para {cutter.name}.
              </p>

              <div className="grid grid-cols-2 gap-2 mb-4">
                {suggestedTimes.map(time => (
                  <button
                    key={`time-opt-${time}`}
                    onClick={() => {
                      setCustomTime(time);
                    }}
                    className={`py-2 px-3 border rounded-xl text-xs font-semibold font-mono transition-all ${customTime === time
                      ? 'bg-primary text-on-primary border-primary shadow-sm'
                      : 'border-outline-variant/40 text-on-surface-variant hover:bg-slate-50'
                      }`}
                  >
                    {time}
                  </button>
                ))}
              </div>

              <div className="mb-4">
                <input
                  type="text"
                  placeholder="06:00 AM"
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="w-full p-2.5 border border-outline-variant rounded-xl text-center font-semibold text-primary focus:outline-none focus:border-primary"
                />
              </div>

              <button
                onClick={handleTimeSave}
                className="w-full bg-primary text-on-primary py-3 rounded-xl font-bold hover:bg-primary-container transition-all text-sm"
              >
                Guardar Horario
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Finish Session Modal with time adjustment */}
      <AnimatePresence>
        {showFinishModal && finishTimeDate && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-5 w-full max-w-xs shadow-2xl border border-outline-variant/30"
            >
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-bold text-error text-base">Finalizar Jornada</h3>
                <button
                  onClick={() => setShowFinishModal(false)}
                  className="p-1 rounded-full hover:bg-slate-100"
                >
                  <X className="w-5 h-5 text-on-surface-variant" />
                </button>
              </div>

              <p className="text-xs text-on-surface-variant mb-4">
                Establece la hora de finalización de cosecha para {cutter.name}.
              </p>

              <div className="bg-slate-50 p-4 rounded-xl border border-outline-variant/20 flex flex-col items-center gap-2 mb-4">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                  Hora de Cierre
                </span>
                <span className="text-2xl font-black font-mono text-error">
                  {getFormattedTime(finishTimeDate)}
                </span>
              </div>

              <div className="space-y-3 mb-5">
                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider pl-1">Restar Minutos</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() - 5 * 60 * 1000))}
                      className="py-1.5 bg-error/5 hover:bg-error/10 text-error rounded-lg text-xs font-bold border border-error/10"
                    >
                      -5 min
                    </button>
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() - 2 * 60 * 1000))}
                      className="py-1.5 bg-error/5 hover:bg-error/10 text-error rounded-lg text-xs font-bold border border-error/10"
                    >
                      -2 min
                    </button>
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() - 1 * 60 * 1000))}
                      className="py-1.5 bg-error/5 hover:bg-error/10 text-error rounded-lg text-xs font-bold border border-error/10"
                    >
                      -1 min
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[9px] font-bold text-on-surface-variant uppercase tracking-wider pl-1">Sumar Minutos</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() + 1 * 60 * 1000))}
                      className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-150"
                    >
                      +1 min
                    </button>
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() + 2 * 60 * 1000))}
                      className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-150"
                    >
                      +2 min
                    </button>
                    <button
                      onClick={() => setFinishTimeDate(prev => new Date(prev!.getTime() + 5 * 60 * 1000))}
                      className="py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-150"
                    >
                      +5 min
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setShowFinishModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 py-3 rounded-xl font-bold text-xs text-on-surface-variant"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const formatted = getFormattedTime(finishTimeDate);
                    onFinishCutter(cutter.id, formatted);
                    setShowFinishModal(false);
                    onBack();
                  }}
                  className="flex-1 bg-error text-white py-3 rounded-xl font-bold text-xs shadow-md hover:bg-error-container"
                >
                  Confirmar Cierre
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
