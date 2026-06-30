import React from 'react';
import { BlockType, Cutter } from '../types/types';
import { PlanillaCalculations } from '../../utils/planillaCalculations';
import { Play, LogOut } from 'lucide-react';

interface CutterCardProps {
    cutter: Cutter;
    selectedBlock: BlockType;
    onSelect: () => void;
    onEdit: (e: React.MouseEvent) => void;
    isSupport?: boolean;
}

export const CutterCard: React.FC<CutterCardProps> = ({
    cutter,
    selectedBlock,
    onSelect,
    onEdit,
    isSupport = false
}) => {
    const totalTabacos = PlanillaCalculations.getCutterTotalTabacos(cutter);
    const hasActiveShipment = cutter.tabacos > 0 || cutter.incompletes.length > 0;
    const activeShipmentCount = cutter.tabacos + cutter.incompletes.length;
    const blockColor = selectedBlock === 'freedom' ? 'red' : 'amber';

    return (
        <button
            onClick={onSelect}
            className={`relative rounded-xl p-2.5 shadow-sm flex flex-col items-center justify-center gap-1.5 transition-all min-h-[110px] active:scale-95 border-2 ${cutter.isFinished
                ? 'bg-surface-dim border-outline-variant/60 opacity-60'
                : hasActiveShipment
                    ? `border-${blockColor}-200 bg-${blockColor}-50/70 text-${blockColor}-950 hover:bg-${blockColor}-100/70`
                    : `border-${blockColor}-100 bg-${blockColor}-50/30 text-${blockColor}-900 hover:bg-${blockColor}-100/30`
                }`}
        >
            {hasActiveShipment && (
                <div
                    onClick={onEdit}
                    className="absolute top-2 right-2 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-sm animate-bounce cursor-pointer z-10"
                    title="Editar tabacos de este envío"
                >
                    +{activeShipmentCount}
                </div>
            )}

            <div className={`text-[10px] font-bold uppercase tracking-wider ${!isSupport && `text-${blockColor}-800`}`}>
                {isSupport ? 'Apoyo' : cutter.name}
            </div>

            {!isSupport && (
                <div className={`text-xl font-extrabold leading-none ${cutter.isFinished ? 'text-on-surface-variant' : `text-${blockColor}-600`
                    }`}>
                    {cutter.id}
                </div>
            )}

            <div className="flex flex-col items-center gap-0.5 text-center">
                <div className="text-[11px] font-medium text-on-surface-variant/70">
                    {totalTabacos} Tabacos total
                </div>
                {cutter.incompletes.length > 0 && (
                    <div className="text-[9px] font-semibold text-secondary leading-none">
                        +{cutter.incompletes.length} inc.
                    </div>
                )}
                <div className="text-[9px] text-on-surface-variant/80 flex items-center justify-center gap-1">

                    {!isSupport && <><Play className="w-2.5 h-2.5 text-emerald-600 fill-emerald-600 inline shrink-0" />
                        <span>{cutter.startTime}</span>
                        {cutter.isFinished && cutter.endTime && (
                            <>
                                <span className="mx-0.5 font-bold">•</span>
                                <LogOut className="w-2.5 h-2.5 text-red-500 inline shrink-0" />
                                <span>{cutter.endTime}</span>
                            </>
                        )}
                        {cutter.isFinished && (
                            <div className="text-[9px] font-bold text-error uppercase tracking-wider">
                                FINALIZADO
                            </div>
                        )}
                        <div className="text-[9px] font-semibold text-on-surface-variant/70">
                            Rend: {cutter.rendimiento} t/h
                        </div>
                    </>}
                </div>
            </div>
        </button>
    );
};