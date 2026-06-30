import React from 'react';
import { BlockType } from '../types/types';

interface ShipmentSummaryProps {
    selectedBlock: BlockType;
    totalTabacos: number;
    totalTallos: number;
    summaryDetails: string;
}

export const ShipmentSummary: React.FC<ShipmentSummaryProps> = ({
    selectedBlock,
    totalTabacos,
    totalTallos,
    summaryDetails
}) => {
    const blockColor = selectedBlock === 'freedom' ? 'red' : 'amber';

    return (
        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/40 flex justify-between items-center shadow-inner">
            <div className="flex flex-col gap-0.5">
                <span className="text-xs font-bold text-on-surface-variant">
                    Resumen de Envío:
                </span>
                <p className="text-[11px] text-on-surface-variant leading-relaxed font-mono max-w-[220px] sm:max-w-xl break-words line-clamp-3">
                    {summaryDetails || 'No hay tabacos listos'}
                </p>
            </div>
            <div className="text-right">
                <span className={`text-lg font-black font-mono block leading-none text-${blockColor}-600`}>
                    {totalTabacos} <span className="text-xs font-bold">Tabacos</span>
                </span>
                <span className="text-[10px] text-on-surface-variant font-semibold">
                    ({totalTallos.toLocaleString()} tallos)
                </span>
            </div>
        </div>
    );
};