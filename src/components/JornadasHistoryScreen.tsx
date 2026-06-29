import React, { useState } from 'react';
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  FileText, 
  Download, 
  Flame, 
  Sun, 
  ChevronRight, 
  TrendingUp, 
  Sparkles,
  Info,
  CheckCircle
} from 'lucide-react';
import { PastJornada, Cutter } from '../types';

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

interface UniqueCutter {
  id: number;
  name: string;
  startTime: string;
  endTime: string | null;
  tabacosFreedom: number;
  incompletesFreedom: number[];
  tabacosAmarela: number;
  incompletesAmarela: number[];
  totalTallos: number;
  rendimiento: number;
}

const getUniqueCuttersList = (cutters: Cutter[]) => {
  const map = new Map<number, UniqueCutter>();
  
  cutters.forEach(c => {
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
        incompletesAmarela: [],
        totalTallos: 0,
        rendimiento: 0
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

  const list = Array.from(map.values()).sort((a, b) => a.id - b.id);
  list.forEach(c => {
    const stemsFreedom = (c.tabacosFreedom * 42) + c.incompletesFreedom.reduce((sum, val) => sum + val, 0);
    const stemsAmarela = (c.tabacosAmarela * 42) + c.incompletesAmarela.reduce((sum, val) => sum + val, 0);
    c.totalTallos = stemsFreedom + stemsAmarela;

    const hours = getElapsedHours(c.startTime, c.endTime);
    c.rendimiento = c.totalTallos > 0 ? Math.round(c.totalTallos / hours) : 0;
  });

  return list;
};

interface JornadasHistoryScreenProps {
  jornadas: PastJornada[];
  onBack: () => void;
  onClearAll?: () => void;
}

export default function JornadasHistoryScreen({ 
  jornadas, 
  onBack, 
  onClearAll 
}: JornadasHistoryScreenProps) {
  const [selectedJornada, setSelectedJornada] = useState<PastJornada | null>(null);

  const getCutterTotalJornadaTabacos = (c: Cutter) => {
    if (!c.history) return c.tabacos;
    return c.history.filter(h => h.type === 'complete').length;
  };

  const downloadJornadaExcel = (jornada: PastJornada) => {
    let csvContent = "\uFEFF"; // UTF-8 BOM to ensure Excel opens accents correctly
    
    // Title / Metadata
    csvContent += `RESUMEN DE JORNADA;${jornada.date}\n`;
    csvContent += `Hora Inicio;${jornada.startTime}\n`;
    csvContent += `Hora Fin;${jornada.endTime}\n`;
    csvContent += `Total Tallos Freedom;${jornada.totalTallosFreedom}\n`;
    csvContent += `Total Tallos Amarela;${jornada.totalTallosAmarela}\n`;
    csvContent += `Total Tabacos Freedom;${jornada.totalTabacosFreedom}\n`;
    csvContent += `Total Tabacos Amarela;${jornada.totalTabacosAmarela}\n\n`;
    
    // Consolidated Table
    csvContent += "TABLA DE COSECHA CONSOLIDADA\n";
    csvContent += "ID Cortador;Nombre;Hora Inicio;Hora Fin;Tabacos Completos B52;Tabacos Incompletos B52;Total Tallos B52;Tabacos Completos B53;Tabacos Incompletos B53;Total Tallos B53;Tallos Totales Ambos;Rendimiento (t/h)\n";
    
    const uniqueList = getUniqueCuttersList(jornada.cutters);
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
      
      csvContent += `${c.id};${c.name};${c.startTime};${endTimeStr};${c.tabacosFreedom};"${incompletesFreedomStr}";${stemsFreedom};${c.tabacosAmarela};"${incompletesAmarelaStr}";${stemsAmarela};${totalStemsAmbos};${c.rendimiento}\n`;
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Jornada_${jornada.date.replace(/[\s\/:]/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Render detail view of a selected past jornada
  if (selectedJornada) {
    const freedomCutters = selectedJornada.cutters.filter(c => c.block === 'freedom');
    const amarelaCutters = selectedJornada.cutters.filter(c => c.block === 'amarela');

    return (
      <div className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen p-4 pb-24">
        {/* Header */}
        <header className="flex items-center gap-2 pb-4 border-b border-outline-variant/30 mb-4">
          <button 
            onClick={() => setSelectedJornada(null)}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-primary" />
          </button>
          <div className="flex-1">
            <h1 className="font-extrabold text-base text-primary leading-tight">Detalle de Jornada</h1>
            <span className="text-xs text-on-surface-variant/70 font-semibold">{selectedJornada.date}</span>
          </div>
          <button 
            onClick={() => downloadJornadaExcel(selectedJornada)}
            className="flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
        </header>

        {/* Info Card */}
        <div className="bg-white p-4 rounded-2xl border border-outline-variant/30 shadow-sm space-y-3 mb-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-slate-50 p-2.5 rounded-xl border border-outline-variant/20 flex flex-col items-center justify-center">
              <Clock className="w-4 h-4 text-primary mb-1" />
              <span className="text-[10px] text-on-surface-variant/60 uppercase font-bold">Inicio</span>
              <span className="text-xs font-extrabold text-primary font-mono">{selectedJornada.startTime}</span>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl border border-outline-variant/20 flex flex-col items-center justify-center">
              <Clock className="w-4 h-4 text-error mb-1" />
              <span className="text-[10px] text-on-surface-variant/60 uppercase font-bold">Fin</span>
              <span className="text-xs font-extrabold text-error font-mono">{selectedJornada.endTime}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center pt-1">
            <div className="border border-red-100 bg-red-50/20 p-3 rounded-xl flex flex-col items-center justify-center">
              <span className="text-[9px] text-red-600 font-bold uppercase tracking-wider flex items-center gap-1 mb-1">
                <Flame className="w-3 h-3" /> Freedom
              </span>
              <span className="text-sm font-extrabold text-red-700 font-mono">
                {selectedJornada.totalTabacosFreedom} <span className="text-[10px] font-sans font-normal text-on-surface-variant/70">tabacos</span>
              </span>
              <span className="text-[9px] text-on-surface-variant/60 font-semibold">
                ({selectedJornada.totalTallosFreedom.toLocaleString()} tallos)
              </span>
            </div>

            <div className="border border-amber-100 bg-amber-50/20 p-3 rounded-xl flex flex-col items-center justify-center">
              <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider flex items-center gap-1 mb-1">
                <Sun className="w-3 h-3" /> Amarela
              </span>
              <span className="text-sm font-extrabold text-amber-700 font-mono">
                {selectedJornada.totalTabacosAmarela} <span className="text-[10px] font-sans font-normal text-on-surface-variant/70">tabacos</span>
              </span>
              <span className="text-[9px] text-on-surface-variant/60 font-semibold">
                ({selectedJornada.totalTallosAmarela.toLocaleString()} tallos)
              </span>
            </div>
          </div>
        </div>

        {/* Consolidated Cutters List */}
        <div className="space-y-3">
          <h3 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-primary" /> Tabla de Cosecha Consolidada
          </h3>
          <div className="bg-white rounded-2xl border border-outline-variant/30 shadow-sm overflow-hidden divide-y divide-slate-100">
            {getUniqueCuttersList(selectedJornada.cutters).map(c => {
              const incompletesFreedomStr = c.incompletesFreedom.length > 0 
                ? c.incompletesFreedom.map(q => `${q}T`).join(' - ') 
                : '-';
              const incompletesAmarelaStr = c.incompletesAmarela.length > 0 
                ? c.incompletesAmarela.map(q => `${q}T`).join(' - ') 
                : '-';

              return (
                <div key={`c-detail-${c.id}`} className="p-3.5 flex flex-col gap-2.5 text-xs">
                  {/* Cutter ID & Name & Times */}
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-bold text-slate-800 text-sm">{c.id === 0 ? 'Apoyo' : `${c.id}. ${c.name}`}</span>
                      <div className="text-[9px] text-on-surface-variant/60 font-semibold font-mono flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-slate-400" /> {c.startTime} {c.endTime ? `• ${c.endTime}` : ''}
                      </div>
                    </div>
                    {/* Overall Rendimiento */}
                    <div className="text-right">
                      <span className="text-[9px] text-on-surface-variant/60 uppercase block font-bold">Rendimiento</span>
                      <span className="text-xs font-bold text-emerald-600 font-mono">{c.rendimiento} t/h</span>
                    </div>
                  </div>

                  {/* Block 52 & 53 Details Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[10px] pt-1 border-t border-slate-50">
                    {/* Freedom details */}
                    <div className="bg-red-50/25 border border-red-100 p-2 rounded-xl">
                      <div className="text-red-700 font-bold uppercase tracking-wider text-[8px] flex items-center gap-1 mb-1">
                        <Flame className="w-2.5 h-2.5" /> B52 (Freedom)
                      </div>
                      <div className="flex justify-between items-center text-red-950">
                        <span>Tabacos:</span>
                        <span className="font-bold font-mono">{c.tabacosFreedom}</span>
                      </div>
                      <div className="flex justify-between items-center text-red-950 mt-0.5">
                        <span>Incompletos:</span>
                        <span className="font-mono font-semibold truncate max-w-[90px]">{incompletesFreedomStr}</span>
                      </div>
                    </div>

                    {/* Amarela details */}
                    <div className="bg-amber-50/25 border border-amber-100 p-2 rounded-xl">
                      <div className="text-amber-700 font-bold uppercase tracking-wider text-[8px] flex items-center gap-1 mb-1">
                        <Sun className="w-2.5 h-2.5" /> B53 (Amarela)
                      </div>
                      <div className="flex justify-between items-center text-amber-950">
                        <span>Tabacos:</span>
                        <span className="font-bold font-mono">{c.tabacosAmarela}</span>
                      </div>
                      <div className="flex justify-between items-center text-amber-950 mt-0.5">
                        <span>Incompletos:</span>
                        <span className="font-mono font-semibold truncate max-w-[90px]">{incompletesAmarelaStr}</span>
                      </div>
                    </div>
                  </div>

                  {/* Total Tallos row */}
                  <div className="flex justify-between items-center bg-slate-50 px-2.5 py-1.5 rounded-xl border border-slate-100 mt-1">
                    <span className="font-bold text-slate-500 text-[10px] uppercase tracking-wider">Tallos Totales Ambos Bloques:</span>
                    <span className="font-mono font-bold text-slate-800 text-sm">{c.totalTallos}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Render past jornadas list
  return (
    <div className="flex-grow flex flex-col w-full max-w-lg mx-auto bg-background min-h-screen p-4 pb-24">
      {/* Header */}
      <header className="flex items-center gap-2 pb-4 border-b border-outline-variant/30 mb-6">
        <button 
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-primary" />
        </button>
        <div className="flex-1">
          <h1 className="font-extrabold text-lg text-primary">Historial de Jornadas</h1>
          <p className="text-xs text-on-surface-variant/60">Registro histórico de cosechas cerradas</p>
        </div>
      </header>

      {jornadas.length === 0 ? (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-8 mt-12">
          <div className="w-16 h-16 bg-primary-container/10 rounded-full flex items-center justify-center mb-4 border border-primary-container/20">
            <Calendar className="w-8 h-8 text-primary/60" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Sin jornadas archivadas</h3>
          <p className="text-xs text-on-surface-variant/75 max-w-xs mt-1.5 leading-relaxed">
            Las jornadas finalizadas y cerradas desde la vista de Ajustes aparecerán listadas en este espacio.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {jornadas.map((j) => (
            <button
              key={j.id}
              onClick={() => setSelectedJornada(j)}
              className="w-full bg-white p-4 rounded-2xl border border-outline-variant/30 hover:border-primary/30 text-left shadow-sm flex items-center justify-between transition-all active:scale-[0.99]"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span className="font-bold text-slate-800 text-sm">{j.date}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-on-surface-variant/70 font-semibold font-mono">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> {j.startTime} - {j.endTime}
                  </span>
                </div>
                <div className="flex items-center gap-3 pt-1 text-[10px] font-bold">
                  <span className="text-red-600 flex items-center gap-0.5">
                    <Flame className="w-3 h-3" /> F: {j.totalTabacosFreedom} tab.
                  </span>
                  <span className="text-amber-600 flex items-center gap-0.5">
                    <Sun className="w-3 h-3" /> A: {j.totalTabacosAmarela} tab.
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-on-surface-variant/40 shrink-0 ml-2" />
            </button>
          ))}

          {onClearAll && (
            <button
              onClick={onClearAll}
              className="w-full mt-6 py-3 border border-red-200 bg-red-50/30 hover:bg-red-50/70 text-red-600 rounded-xl text-xs font-bold transition-all text-center"
            >
              Borrar Todo el Historial
            </button>
          )}
        </div>
      )}
    </div>
  );
}
