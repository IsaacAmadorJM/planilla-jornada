import React from 'react';
import { BlockType } from '../types/types';
import { Truck } from 'lucide-react';
import { ShipmentSummary } from './ShipmentSummary';

interface BottomActionBarProps {
    selectedBlock: BlockType;
    totals: {
        totalTabacos: number;
        totalIncompleteStems: number;
        totalTallos: number;
    };
    summaryDetails: string;
    hasShipment: boolean;
    onHacerEnvio: () => void;
}

export const BottomActionBar: React.FC<BottomActionBarProps> = ({
    selectedBlock,
    totals,
    summaryDetails,
    hasShipment,
    onHacerEnvio
}) => {
    const blockColor = selectedBlock === 'freedom' ? 'red' : 'amber';
    const buttonClasses = hasShipment
        ? `bg-${blockColor}-600 hover:bg-${blockColor}-700 active:scale-[0.98]`
        : 'bg-outline-variant cursor-not-allowed shadow-none opacity-50 text-on-surface-variant/40';

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-surface shadow-[0_-4px_12px_rgba(0,0,0,0.1)] z-40 pb-[80px]">
            <div className="max-w-3xl mx-auto p-4 space-y-3">
                <ShipmentSummary
                    selectedBlock={selectedBlock}
                    totalTabacos={totals.totalTabacos}
                    totalTallos={totals.totalTallos}
                    summaryDetails={summaryDetails}
                />

                <button
                    onClick={onHacerEnvio}
                    disabled={!hasShipment}
                    className={`
            w-full text-on-primary font-bold h-14 rounded-xl shadow-md 
            flex items-center justify-center gap-2  transition-transform duration-150
            ${buttonClasses}
          `}
                    id="hacer-envio-button"
                >
                    <Truck className="w-5 h-5" />
                    <span className="text-sm uppercase tracking-wider">Hacer Envío</span>
                </button>
            </div>
        </div>
    );
};