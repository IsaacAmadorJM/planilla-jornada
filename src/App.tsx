import React, { useState, useEffect } from 'react';
import {
  Tractor,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Trash2,
  RefreshCw,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  FileSpreadsheet,
  LogOut,
  Flower,
  Calendar,
  Flame,
  Sun
} from 'lucide-react';
import { Cutter, DispatchLog, BlockType, PastJornada } from './components/types/types';
import {
  DEFAULT_CUTTERS_FREEDOM,
  DEFAULT_CUTTERS_AMARELA,
  DEFAULT_DISPATCH_LOGS,
  DEFAULT_SUGGESTED_TIMES
} from './data';

import ProductionLogStartScreen from './components/ProductionLogStartScreen';
import NuevaJornadaScreen from './components/NuevaJornadaScreen';
import { PlanillaScreen } from './components/planilla/index';
import CounterScreen from './components/CounterScreen';
import HistoryScreen from './components/HistoryScreen';
import JornadasHistoryScreen from './components/JornadasHistoryScreen';

const parseTimeStringToDate = (timeStr: string): Date => {
  const [time, modifier] = timeStr.split(' ');
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  if (modifier === 'PM' && hours < 12) {
    hours += 12;
  }
  if (modifier === 'AM' && hours === 12) {
    hours = 0;
  }

  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d;
};

const getElapsedHours = (startTimeStr: string, endTimeStr?: string | null): number => {
  try {
    const start = parseTimeStringToDate(startTimeStr);
    const end = endTimeStr ? parseTimeStringToDate(endTimeStr) : new Date();

    let diffMs = end.getTime() - start.getTime();
    if (diffMs < 0) {
      diffMs += 24 * 60 * 60 * 1000;
    }

    const diffHours = diffMs / (1000 * 60 * 60);
    return diffHours > 0 ? diffHours : 0.01;
  } catch (e) {
    return 1;
  }
};

const recalculateCutterRendimiento = (cutterId: number, currentCutters: Cutter[]): Cutter[] => {
  return currentCutters.map(c => {
    if (c.id === cutterId) {
      const history = c.history || [];
      const totalCompleteTabacos = history.filter(h => h.type === 'complete').length;
      const totalIncompleteStems = history.filter(h => h.type === 'incomplete').reduce((acc, curr) => acc + curr.quantity, 0);
      const totalStems = (totalCompleteTabacos * 42) + totalIncompleteStems;

      if (totalStems === 0) return { ...c, rendimiento: 0 };

      const hours = getElapsedHours(c.startTime, c.isFinished ? c.endTime : null);
      const rendimiento = Math.round(totalStems / hours);
      return { ...c, rendimiento };
    }
    return c;
  });
};

export default function App() {
  // Navigation active tab: 'counter' | 'history' | 'settings' | 'jornadas_history'
  const [activeTab, setActiveTab] = useState<'counter' | 'history' | 'settings' | 'jornadas_history'>('counter');

  // App states
  const [jornadaActive, setJornadaActive] = useState<boolean>(false);
  const [showConfigScreen, setShowConfigScreen] = useState<boolean>(false);
  const [selectedBlock, setSelectedBlock] = useState<BlockType>('freedom');
  const [cutters, setCutters] = useState<Cutter[]>([]);
  const [logs, setLogs] = useState<DispatchLog[]>([]);
  const [suggestedTimes, setSuggestedTimes] = useState<string[]>([]);

  // Past jornadas history
  const [jornadasHistory, setJornadasHistory] = useState<PastJornada[]>([]);
  const [selectedPastJornadaSummary, setSelectedPastJornadaSummary] = useState<PastJornada | null>(null);

  // Focused cutter for Counter screen
  const [selectedCutter, setSelectedCutter] = useState<Cutter | null>(null);

  // Success Feedback Toast/Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load from LocalStorage
  useEffect(() => {
    const savedJornada = localStorage.getItem('harvest_jornada_active');
    const savedBlock = localStorage.getItem('harvest_selected_block');
    const savedCutters = localStorage.getItem('harvest_cutters_list');
    const savedLogs = localStorage.getItem('harvest_dispatch_logs');
    const savedTimes = localStorage.getItem('harvest_suggested_times');
    const savedJornadasHistory = localStorage.getItem('harvest_jornadas_history');

    if (savedJornada) setJornadaActive(JSON.parse(savedJornada));
    if (savedBlock) setSelectedBlock(savedBlock as BlockType);

    if (savedCutters) {
      setCutters(JSON.parse(savedCutters));
    } else {
      // Prefill with both block's default data
      setCutters([...DEFAULT_CUTTERS_FREEDOM, ...DEFAULT_CUTTERS_AMARELA]);
    }

    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    } else {
      setLogs(DEFAULT_DISPATCH_LOGS);
    }

    if (savedTimes) {
      setSuggestedTimes(JSON.parse(savedTimes));
    } else {
      setSuggestedTimes(DEFAULT_SUGGESTED_TIMES);
      localStorage.setItem('harvest_suggested_times', JSON.stringify(DEFAULT_SUGGESTED_TIMES));
    }

    if (savedJornadasHistory) {
      setJornadasHistory(JSON.parse(savedJornadasHistory));
    }
  }, []);

  // Sync back to LocalStorage helper
  const syncStorage = (newCutters: Cutter[], newLogs: DispatchLog[], newJornadaActive: boolean, newBlock: BlockType) => {
    localStorage.setItem('harvest_jornada_active', JSON.stringify(newJornadaActive));
    localStorage.setItem('harvest_selected_block', newBlock);
    localStorage.setItem('harvest_cutters_list', JSON.stringify(newCutters));
    localStorage.setItem('harvest_dispatch_logs', JSON.stringify(newLogs));
  };

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // State Updaters
  const handleStartJornada = (configuredCutters: Cutter[], startTime: string) => {
    // Both blocks will have the same cutters (names, active status, start times)
    const freedomCutters = configuredCutters.map(c => ({
      ...c,
      block: 'freedom' as const
    }));
    const amarelaCutters = configuredCutters.map(c => ({
      ...c,
      block: 'amarela' as const
    }));
    const updatedCutters = [...freedomCutters, ...amarelaCutters];

    setCutters(updatedCutters);
    setJornadaActive(true);
    setShowConfigScreen(false);
    syncStorage(updatedCutters, logs, true, selectedBlock);
    triggerToast('¡Jornada iniciada con éxito!');
  };

  const handleSaveRecord = (cutterId: number, completeTabacos: number, incompletes: number[]) => {
    const updatedCutters = cutters.map(c => {
      if (c.id === cutterId && c.block === selectedBlock) {
        const totalCompleted = c.tabacos + completeTabacos;

        // Append history entries
        const currentHistory = c.history ? [...c.history] : [];
        for (let i = 0; i < completeTabacos; i++) {
          currentHistory.push({ type: 'complete', quantity: 42 });
        }
        incompletes.forEach(stems => {
          currentHistory.push({ type: 'incomplete', quantity: stems });
        });

        return {
          ...c,
          tabacos: totalCompleted,
          incompletes: [...c.incompletes, ...incompletes],
          history: currentHistory
        };
      }
      return c;
    });

    const withRendimiento = recalculateCutterRendimiento(cutterId, updatedCutters);
    setCutters(withRendimiento);
    syncStorage(withRendimiento, logs, jornadaActive, selectedBlock);
    triggerToast('Registro guardado');
  };

  const handleUpdateActiveShipment = (cutterId: number, completeTabacos: number, incompletes: number[]) => {
    const updatedCutters = cutters.map(c => {
      if (c.id === cutterId && c.block === selectedBlock) {
        // Filter out history items that belong to the current active shipment (no dispatchTime)
        const oldHistory = c.history ? c.history.filter(h => !!h.dispatchTime) : [];

        // Construct new history items for this shipment
        const newHistory = [...oldHistory];
        for (let i = 0; i < completeTabacos; i++) {
          newHistory.push({ type: 'complete', quantity: 42 });
        }
        incompletes.forEach(stems => {
          newHistory.push({ type: 'incomplete', quantity: stems });
        });

        return {
          ...c,
          tabacos: completeTabacos, // Overwrite with new total
          incompletes: incompletes, // Overwrite with new list
          history: newHistory
        };
      }
      return c;
    });

    const withRendimiento = recalculateCutterRendimiento(cutterId, updatedCutters);
    setCutters(withRendimiento);
    syncStorage(withRendimiento, logs, jornadaActive, selectedBlock);
    triggerToast('Envío actualizado con éxito');
  };

  // Helper calculation factor
  const completeCountWithRendimientoFactor = (cutter: Cutter, added: number) => {
    return added;
  };

  const handleUpdateCutterTime = (cutterId: number, startTime: string) => {
    const updatedCutters = cutters.map(c => {
      if (c.id === cutterId) {
        return { ...c, startTime };
      }
      return c;
    });
    const withRendimiento = recalculateCutterRendimiento(cutterId, updatedCutters);
    setCutters(withRendimiento);
    syncStorage(withRendimiento, logs, jornadaActive, selectedBlock);
    triggerToast(`Hora de inicio actualizada para ${cutters.find(c => c.id === cutterId)?.name}`);
  };

  const handleFinishCutter = (cutterId: number, endTime?: string) => {
    const options = { hour: '2-digit', minute: '2-digit' } as const;
    const finTime = endTime || new Date().toLocaleTimeString('es-ES', options);

    const updatedCutters = cutters.map(c => {
      if (c.id === cutterId) {
        return {
          ...c,
          isFinished: true,
          endTime: finTime
        };
      }
      return c;
    });
    const withRendimiento = recalculateCutterRendimiento(cutterId, updatedCutters);
    setCutters(withRendimiento);
    syncStorage(withRendimiento, logs, jornadaActive, selectedBlock);
    triggerToast(`Sesión de corte finalizada para ${cutters.find(c => c.id === cutterId)?.name}`);
  };

  // Record dispatch and reset tabacos count
  const handleHacerEnvio = () => {
    const activeBlockCutters = cutters.filter(c => c.block === selectedBlock && c.isActive);

    // ✅ CORREGIDO: Contar TODOS los tabacos (completos + incompletos)
    const sumTabacos = activeBlockCutters.reduce((acc, curr) => acc + curr.tabacos + curr.incompletes.length, 0);
    const sumIncompletes = activeBlockCutters.reduce((acc, curr) => acc + curr.incompletes.reduce((a, b) => a + b, 0), 0);
    const sumTallos = (activeBlockCutters.reduce((acc, curr) => acc + curr.tabacos, 0) * 42) + sumIncompletes;

    if (sumTabacos === 0 && sumIncompletes === 0) {
      alert('No hay producción registrada en este bloque para despachar.');
      return;
    }

    const options = { hour: '2-digit', minute: '2-digit' } as const;
    const nowTime = new Date().toLocaleTimeString('es-ES', options);

    // ✅ CORREGIDO: Mostrar TODOS los cortadores con producción (completos O incompletos)
    const details = activeBlockCutters
      .filter(c => c.tabacos > 0 || c.incompletes.length > 0)
      .map(c => {
        const total = c.tabacos + c.incompletes.length;
        const name = c.id === 0 ? 'Apoyo' : c.name;
        // ✅ Mostrar si tiene incompletos
        const incompletesInfo = c.incompletes.length > 0 ? ` (${c.incompletes.length} inc.)` : '';
        return `${total} ${name}${incompletesInfo}`;
      })
      .join(', ');

    const newLog: DispatchLog = {
      id: `dispatch-${Date.now()}`,
      timestamp: nowTime,
      date: 'Hoy',
      tabacos: sumTabacos, // ✅ Ahora incluye incompletos
      tallos: sumTallos,
      block: selectedBlock,
      details: details || 'Tabacos variados'
    };

    // Reset counters of cutters in this block for the current shipment, preserving history with dispatch times
    const updatedCutters = cutters.map(c => {
      if (c.block === selectedBlock) {
        const updatedHistory = (c.history || []).map(h => {
          if (!h.dispatchTime) {
            return { ...h, dispatchTime: nowTime };
          }
          return h;
        });
        return {
          ...c,
          tabacos: 0,
          incompletes: [],
          history: updatedHistory
        };
      }
      return c;
    });

    const updatedLogs = [newLog, ...logs];
    setCutters(updatedCutters);
    setLogs(updatedLogs);
    syncStorage(updatedCutters, updatedLogs, jornadaActive, selectedBlock);

    // Switch to history tab to let them see the shipment
    setActiveTab('history');
    triggerToast(`¡Despacho enviado! ${sumTabacos} tabacos (${sumTallos.toLocaleString()} tallos) registrados.`);
  };

  // Helper commands in Settings tab
  const handleRestoreDefaults = () => {
    if (window.confirm('¿Seguro que deseas restaurar los datos predefinidos de fábrica? Se perderá el progreso actual.')) {
      localStorage.removeItem('harvest_jornada_active');
      localStorage.removeItem('harvest_selected_block');
      localStorage.removeItem('harvest_cutters_list');
      localStorage.removeItem('harvest_dispatch_logs');
      localStorage.removeItem('harvest_suggested_times');

      setJornadaActive(true);
      setShowConfigScreen(false);
      setSelectedBlock('freedom');
      setCutters([...DEFAULT_CUTTERS_FREEDOM, ...DEFAULT_CUTTERS_AMARELA]);
      setLogs(DEFAULT_DISPATCH_LOGS);
      setSuggestedTimes(DEFAULT_SUGGESTED_TIMES);
      setActiveTab('counter');
      triggerToast('Datos de fábrica restaurados');
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('¿Deseas vaciar por completo el historial de despachos?')) {
      setLogs([]);
      localStorage.setItem('harvest_dispatch_logs', JSON.stringify([]));
      triggerToast('Historial vaciado');
    }
  };

  const handleEndEntireJornada = () => {
    if (window.confirm('¿Seguro que deseas cerrar la jornada actual? Esto archivará los registros y te permitirá iniciar un nuevo conteo global.')) {
      const freedomCuttersList = cutters.filter(c => c.block === 'freedom');
      const amarelaCuttersList = cutters.filter(c => c.block === 'amarela');

      // Helper to sum complete tabacos from history
      const sumCompleteTabacosFromHistory = (cuttersList: Cutter[]) => {
        return cuttersList.reduce((acc, c) => {
          const history = c.history || [];
          return acc + history.filter(h => h.type === 'complete').length;
        }, 0);
      };

      // Helper to sum incomplete stems from history
      const sumIncompleteStemsFromHistory = (cuttersList: Cutter[]) => {
        return cuttersList.reduce((acc, c) => {
          const history = c.history || [];
          return acc + history.filter(h => h.type === 'incomplete').reduce((sum, h) => sum + h.quantity, 0);
        }, 0);
      };

      const totalTabacosFreedom = sumCompleteTabacosFromHistory(freedomCuttersList);
      const totalTallosFreedom = (totalTabacosFreedom * 42) + sumIncompleteStemsFromHistory(freedomCuttersList);

      const totalTabacosAmarela = sumCompleteTabacosFromHistory(amarelaCuttersList);
      const totalTallosAmarela = (totalTabacosAmarela * 42) + sumIncompleteStemsFromHistory(amarelaCuttersList);

      const options = { day: '2-digit', month: 'short', year: 'numeric' } as const;
      const formattedDate = new Date().toLocaleDateString('es-ES', options);

      const firstCutter = cutters.find(c => c.isActive);
      const startTime = firstCutter ? firstCutter.startTime : '06:00 AM';
      const endTime = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });

      // Archive cutters with their accumulated daily totals (shipped + unshipped)
      const cuttersWithTotals = cutters.map(c => {
        const history = c.history || [];
        const totalComplete = history.filter(h => h.type === 'complete').length;
        const incompletes = history.filter(h => h.type === 'incomplete').map(h => h.quantity);
        return {
          ...c,
          tabacos: totalComplete,
          incompletes: incompletes
        };
      });

      const newPastJornada: PastJornada = {
        id: `jornada-${Date.now()}`,
        date: formattedDate,
        startTime,
        endTime,
        totalTallosFreedom,
        totalTallosAmarela,
        totalTabacosFreedom,
        totalTabacosAmarela,
        cutters: cuttersWithTotals,
        dispatchLogs: [...logs]
      };

      const updatedHistory = [newPastJornada, ...jornadasHistory];
      setJornadasHistory(updatedHistory);
      localStorage.setItem('harvest_jornadas_history', JSON.stringify(updatedHistory));

      const resetCutters = cutters.map(c => ({
        ...c,
        tabacos: 0,
        incompletes: [],
        history: [],
        isFinished: false,
        endTime: null,
        rendimiento: 0
      }));

      setCutters(resetCutters);
      setLogs([]);

      localStorage.setItem('harvest_jornada_active', JSON.stringify(false));
      localStorage.setItem('harvest_cutters_list', JSON.stringify(resetCutters));
      localStorage.setItem('harvest_dispatch_logs', JSON.stringify([]));

      setJornadaActive(false);
      setShowConfigScreen(false);
      setSelectedPastJornadaSummary(newPastJornada);
      triggerToast('Jornada archivada con éxito');
    }
  };

  // Render correct body based on active tabs & state
  const renderMainContent = () => {
    if (selectedPastJornadaSummary) {
      return (
        <div className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen p-4 pb-24">
          <header className="flex flex-col items-center text-center pb-4 border-b border-outline-variant/30 mb-6 pt-4">
            <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h1 className="font-extrabold text-xl text-emerald-600">¡Jornada Cerrada con Éxito!</h1>
            <p className="text-xs text-on-surface-variant/70 mt-1">Resumen de producción acumulada para el día {selectedPastJornadaSummary.date}</p>
          </header>

          <div className="bg-white p-4 rounded-2xl border border-outline-variant/30 shadow-sm space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-outline-variant/20">
                <span className="text-[9px] text-on-surface-variant/60 uppercase font-bold block">Hora Inicio</span>
                <span className="text-xs font-extrabold text-primary font-mono">{selectedPastJornadaSummary.startTime}</span>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-outline-variant/20">
                <span className="text-[9px] text-on-surface-variant/60 uppercase font-bold block">Hora Fin</span>
                <span className="text-xs font-extrabold text-error font-mono">{selectedPastJornadaSummary.endTime}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="border border-red-100 bg-red-50/20 p-3 rounded-xl">
                <span className="text-[9px] text-red-600 font-bold uppercase tracking-wider flex items-center justify-center gap-1 mb-1">
                  <Flame className="w-3 h-3" /> Freedom
                </span>
                <span className="text-sm font-extrabold text-red-700 font-mono">
                  {selectedPastJornadaSummary.totalTabacosFreedom} <span className="text-[10px] font-sans font-normal text-on-surface-variant/70">tabacos</span>
                </span>
                <div className="text-[9px] text-on-surface-variant/60 font-semibold">
                  ({selectedPastJornadaSummary.totalTallosFreedom.toLocaleString()} tallos)
                </div>
              </div>

              <div className="border border-amber-100 bg-amber-50/20 p-3 rounded-xl">
                <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider flex items-center justify-center gap-1 mb-1">
                  <Sun className="w-3 h-3" /> Amarela
                </span>
                <span className="text-sm font-extrabold text-amber-700 font-mono">
                  {selectedPastJornadaSummary.totalTabacosAmarela} <span className="text-[10px] font-sans font-normal text-on-surface-variant/70">tabacos</span>
                </span>
                <div className="text-[9px] text-on-surface-variant/60 font-semibold">
                  ({selectedPastJornadaSummary.totalTallosAmarela.toLocaleString()} tallos)
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                let csvContent = "\uFEFF";
                csvContent += `RESUMEN DE JORNADA;${selectedPastJornadaSummary.date}\n`;
                csvContent += `Hora Inicio;${selectedPastJornadaSummary.startTime}\n`;
                csvContent += `Hora Fin;${selectedPastJornadaSummary.endTime}\n`;
                csvContent += `Total Tallos Freedom;${selectedPastJornadaSummary.totalTallosFreedom}\n`;
                csvContent += `Total Tallos Amarela;${selectedPastJornadaSummary.totalTallosAmarela}\n`;
                csvContent += `Total Tabacos Freedom;${selectedPastJornadaSummary.totalTabacosFreedom}\n`;
                csvContent += `Total Tabacos Amarela;${selectedPastJornadaSummary.totalTabacosAmarela}\n\n`;

                // Consolidated Table
                csvContent += "TABLA DE COSECHA CONSOLIDADA\n";
                csvContent += "ID Cortador;Nombre;Hora Inicio;Hora Fin;Tabacos Completos B52;Tabacos Incompletos B52;Total Tallos B52;Tabacos Completos B53;Tabacos Incompletos B53;Total Tallos B53;Tallos Totales Ambos;Rendimiento (t/h)\n";

                // Inline grouping by cutter ID
                const map = new Map<number, any>();
                selectedPastJornadaSummary.cutters.forEach(c => {
                  let existing = map.get(c.id);
                  if (!existing) {
                    existing = {
                      id: c.id,
                      name: c.name,
                      startTime: c.startTime,
                      endTime: c.endTime,
                      tabacosFreedom: 0,
                      incompletesFreedom: [],
                      tabacosAmarela: 0,
                      incompletesAmarela: []
                    };
                    map.set(c.id, existing);
                  }
                  if (c.block === 'freedom') {
                    existing.tabacosFreedom = c.tabacos;
                    existing.incompletesFreedom = c.incompletes;
                    if (c.startTime) existing.startTime = c.startTime;
                    if (c.endTime) existing.endTime = c.endTime;
                  } else {
                    existing.tabacosAmarela = c.tabacos;
                    existing.incompletesAmarela = c.incompletes;
                    if (!existing.startTime && c.startTime) existing.startTime = c.startTime;
                    if (!existing.endTime && c.endTime) existing.endTime = c.endTime;
                  }
                });

                const uniqueList = Array.from(map.values()).sort((a, b) => a.id - b.id);
                uniqueList.forEach(c => {
                  const stemsFreedom = (c.tabacosFreedom * 42) + c.incompletesFreedom.reduce((sum, val) => sum + val, 0);
                  const stemsAmarela = (c.tabacosAmarela * 42) + c.incompletesAmarela.reduce((sum, val) => sum + val, 0);
                  const totalStemsAmbos = stemsFreedom + stemsAmarela;

                  const incompletesFreedomStr = c.incompletesFreedom.length > 0
                    ? c.incompletesFreedom.map(q => `${q}T`).join(' - ')
                    : '-';
                  const incompletesAmarelaStr = c.incompletesAmarela.length > 0
                    ? c.incompletesAmarela.map(q => `${q}T`).join(' - ')
                    : '-';

                  const endTimeStr = c.endTime || '-';

                  // Rendimiento calculation:
                  const parseTime = (timeStr: string): Date => {
                    const [time, modifier] = timeStr.split(' ');
                    let [hoursStr, minutesStr] = time.split(':');
                    let hours = parseInt(hoursStr, 10);
                    const minutes = parseInt(minutesStr, 10);
                    if (modifier === 'PM' && hours < 12) hours += 12;
                    if (modifier === 'AM' && hours === 12) hours = 0;
                    const d = new Date();
                    d.setHours(hours, minutes, 0, 0);
                    return d;
                  };

                  let hours = 1;
                  try {
                    const start = parseTime(c.startTime);
                    const end = endTimeStr !== '-' ? parseTime(endTimeStr) : new Date();
                    let diffMs = end.getTime() - start.getTime();
                    if (diffMs < 0) diffMs += 24 * 60 * 60 * 1000;
                    hours = diffMs / (1000 * 60 * 60);
                    if (hours <= 0) hours = 0.01;
                  } catch (e) { }

                  const yieldVal = totalStemsAmbos > 0 ? Math.round(totalStemsAmbos / hours) : 0;

                  csvContent += `${c.id};${c.name};${c.startTime};${endTimeStr};${c.tabacosFreedom};"${incompletesFreedomStr}";${stemsFreedom};${c.tabacosAmarela};"${incompletesAmarelaStr}";${stemsAmarela};${totalStemsAmbos};${yieldVal}\n`;
                });

                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.setAttribute("href", url);
                link.setAttribute("download", `Resumen_Jornada_${selectedPastJornadaSummary.date.replace(/[\s\/:]/g, '_')}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-md transition-all text-sm cursor-pointer"
            >
              <FileSpreadsheet className="w-5 h-5" />
              <span>Descargar Reporte Excel (.csv)</span>
            </button>
          </div>

          <button
            onClick={() => {
              setSelectedPastJornadaSummary(null);
              setActiveTab('counter');
            }}
            className="w-full bg-primary text-on-primary py-3.5 rounded-xl font-bold shadow-md hover:bg-primary-container active:scale-[0.98] transition-all text-sm text-center cursor-pointer"
          >
            Volver a la Pantalla de Inicio
          </button>
        </div>
      );
    }

    if (activeTab === 'counter') {
      if (selectedCutter) {
        return (
          <CounterScreen
            cutter={selectedCutter}
            cutters={cutters}
            suggestedTimes={suggestedTimes}
            onBack={() => {
              setSelectedCutter(null);
            }}
            onSaveRecord={handleSaveRecord}
            onUpdateCutterTime={handleUpdateCutterTime}
            onFinishCutter={handleFinishCutter}
          />
        );
      }

      if (!jornadaActive) {
        if (showConfigScreen) {
          return (
            <NuevaJornadaScreen
              initialCutters={cutters}
              selectedBlock={selectedBlock}
              suggestedTimes={suggestedTimes}
              onSelectBlock={setSelectedBlock}
              onStartJornada={handleStartJornada}
              onViewHistory={() => setActiveTab('history')}
            />
          );
        } else {
          return (
            <ProductionLogStartScreen
              onStartNewConteo={() => setShowConfigScreen(true)}
              onViewHistory={() => setActiveTab('history')}
            />
          );
        }
      }

      return (
        <PlanillaScreen
          cutters={cutters}
          selectedBlock={selectedBlock}
          onSelectBlock={(b) => {
            setSelectedBlock(b);
            localStorage.setItem('harvest_selected_block', b);
          }}
          onSelectCutter={(c) => setSelectedCutter(c)}
          onHacerEnvio={handleHacerEnvio}
          onAddCutter={() => {
            setShowConfigScreen(true);
            setJornadaActive(false);
          }}
          onUpdateActiveShipment={handleUpdateActiveShipment}
        />
      );
    }

    if (activeTab === 'history') {
      return (
        <HistoryScreen
          logs={logs}
          selectedBlock={selectedBlock}
          onSelectBlock={(b) => {
            setSelectedBlock(b);
            localStorage.setItem('harvest_selected_block', b);
          }}
          onBack={() => setActiveTab('counter')}
        />
      );
    }

    if (activeTab === 'jornadas_history') {
      return (
        <JornadasHistoryScreen
          jornadas={jornadasHistory}
          onBack={() => setActiveTab('settings')}
          onClearAll={() => {
            if (window.confirm('¿Seguro que deseas vaciar por completo el historial de jornadas archivadas?')) {
              setJornadasHistory([]);
              localStorage.setItem('harvest_jornadas_history', JSON.stringify([]));
              triggerToast('Historial de jornadas vaciado');
            }
          }}
        />
      );
    }

    if (activeTab === 'settings') {
      return (
        <div className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen p-4 pb-24">
          <header className="flex items-center gap-2 pb-4 border-b border-outline-variant/30 mb-6">
            <SettingsIcon className="w-5 h-5 text-primary" />
            <h1 className="font-extrabold text-lg text-primary">Ajustes & Sistema</h1>
          </header>

          <div className="space-y-6">
            {/* Guide Info */}
            <div className="bg-primary-container/15 text-primary-container-on p-4 rounded-2xl border border-primary-container/20">
              <div className="flex items-center gap-2 mb-2">
                <Flower className="w-5 h-5 text-primary fill-current" />
                <h3 className="font-bold text-sm text-primary">Control de Invernadero</h3>
              </div>
              <p className="text-xs text-on-surface-variant/90 leading-relaxed">
                Este sistema permite registrar la recolección de tallos agrupados en bultos estándares ("tabacos" de 42 tallos) e incompletos. Úsalo para medir el rendimiento del equipo en campo y despachar cajas a la bodega.
              </p>
            </div>

            {/* Quick stats summary */}
            <div className="bg-white p-4 rounded-2xl border border-outline-variant/30 shadow-sm">
              <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-3">Resumen de Estado</h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="bg-slate-50 p-3 rounded-xl border border-outline-variant/20">
                  <span className="text-[10px] text-on-surface-variant/60 uppercase block">Jornada Activa</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full inline-block mt-1 ${jornadaActive ? 'bg-tertiary-fixed text-on-tertiary-fixed' : 'bg-slate-200 text-slate-500'}`}>
                    {jornadaActive ? 'Activa' : 'Cerrada'}
                  </span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-outline-variant/20">
                  <span className="text-[10px] text-on-surface-variant/60 uppercase block">Cargamentos</span>
                  <span className="text-sm font-bold font-mono text-primary block mt-1">
                    {logs.length} envíos
                  </span>
                </div>
              </div>
            </div>

            {/* General Actions */}
            <div className="bg-white rounded-2xl border border-outline-variant/30 shadow-sm p-4 space-y-3">
              <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-1">Historial & Mantenimiento</h3>

              <button
                onClick={() => setActiveTab('jornadas_history')}
                className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-outline-variant/45 text-left text-sm font-semibold text-primary transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span>Historial de Jornadas Archivadas</span>
                </div>
                <span className="text-[10px] bg-primary-fixed text-primary px-2 py-0.5 rounded-full font-bold">Ver Todo</span>
              </button>

              <button
                onClick={handleRestoreDefaults}
                className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-outline-variant/45 text-left text-sm font-semibold text-primary transition-all"
              >
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-5 h-5" />
                  <span>Restaurar Datos de Fábrica</span>
                </div>
                <span className="text-[10px] bg-primary-fixed text-primary px-2 py-0.5 rounded-full font-bold">Por Defecto</span>
              </button>

              <button
                onClick={handleClearHistory}
                className="w-full flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-outline-variant/45 text-left text-sm font-semibold text-primary transition-all"
              >
                <div className="flex items-center gap-3">
                  <Trash2 className="w-5 h-5 text-error" />
                  <span>Vaciar Historial de Despachos</span>
                </div>
              </button>

              {jornadaActive && (
                <button
                  onClick={handleEndEntireJornada}
                  className="w-full flex items-center justify-between p-3.5 bg-error/5 hover:bg-error/10 rounded-xl border border-error/20 text-left text-sm font-bold text-error transition-all"
                >
                  <div className="flex items-center gap-3">
                    <LogOut className="w-5 h-5" />
                    <span>Terminar & Cerrar Jornada</span>
                  </div>
                  <span className="text-[10px] bg-error text-white px-2 py-0.5 rounded-full">Finalizar</span>
                </button>
              )}
            </div>

            {/* Version credit info */}
            <div className="text-center text-xs text-on-surface-variant/50 pt-4">
              <p>Field Precision Software Suite</p>
              <p className="mt-0.5 font-mono">v2.4.1 (Stable Release)</p>
            </div>
          </div>
        </div>
      );
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col font-sans select-none relative">

      {/* Toast Feedback Banner */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[150] bg-primary text-on-primary font-bold text-xs py-3 px-6 rounded-full shadow-2xl flex items-center gap-2 border border-primary-container animate-bounce">
          <CheckCircle className="w-4 h-4 text-tertiary-fixed-dim" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="flex-1 flex flex-col w-full relative">
        {renderMainContent()}
      </div>

      {/* Bottom NavBar (Sticky fixed bottom) */}
      <nav className="bg-surface shadow-[0_-1px_6px_0_rgba(0,0,0,0.06)] fixed bottom-0 left-0 right-0 h-20 w-full z-50 flex justify-around items-center px-4 border-t border-outline-variant/30">

        {/* Tab 1: Counter */}
        <button
          onClick={() => {
            setActiveTab('counter');
            setSelectedCutter(null);
          }}
          className={`flex flex-col items-center justify-center transition-all duration-150 rounded-full px-6 py-2 ${activeTab === 'counter'
            ? 'bg-secondary-container text-on-secondary-container scale-100 shadow-sm font-bold'
            : 'text-on-surface-variant/75 opacity-70 hover:opacity-100 px-4'
            }`}
          aria-current={activeTab === 'counter' ? 'page' : undefined}
        >
          <Tractor className={`w-5 h-5 ${activeTab === 'counter' ? 'fill-current' : ''}`} />
          <span className="text-[11px] mt-1">Counter</span>
        </button>

        {/* Tab 2: History */}
        <button
          onClick={() => {
            setActiveTab('history');
            setSelectedCutter(null);
          }}
          className={`flex flex-col items-center justify-center transition-all duration-150 rounded-full px-6 py-2 ${activeTab === 'history'
            ? 'bg-secondary-container text-on-secondary-container scale-100 shadow-sm font-bold'
            : 'text-on-surface-variant/75 opacity-70 hover:opacity-100 px-4'
            }`}
        >
          <HistoryIcon className="w-5 h-5" />
          <span className="text-[11px] mt-1">History</span>
        </button>

        {/* Tab 3: Settings */}
        <button
          onClick={() => {
            setActiveTab('settings');
            setSelectedCutter(null);
          }}
          className={`flex flex-col items-center justify-center transition-all duration-150 rounded-full px-6 py-2 ${activeTab === 'settings'
            ? 'bg-secondary-container text-on-secondary-container scale-100 shadow-sm font-bold'
            : 'text-on-surface-variant/75 opacity-70 hover:opacity-100 px-4'
            }`}
        >
          <SettingsIcon className="w-5 h-5" />
          <span className="text-[11px] mt-1">Settings</span>
        </button>
      </nav>
    </div>
  );
}
