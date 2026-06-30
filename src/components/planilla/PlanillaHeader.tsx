import React from 'react';
import { Tractor, Users } from 'lucide-react';

interface PlanillaHeaderProps {
    onAddCutter: () => void;
}

export const PlanillaHeader: React.FC<PlanillaHeaderProps> = ({ onAddCutter }) => {
    return (
        <header className="bg-surface-container shadow-sm flex justify-between items-center w-full px-4 h-10 sticky top-0 z-50 border-b border-outline-variant/30">
            <div className="flex items-center gap-2">
                <Tractor className="w-5 h-5 text-primary" />
                <h1 className="font-bold text-lg text-primary tracking-tight">
                    Planilla de Cortadores
                </h1>
            </div>
            {/* <button
                onClick={onAddCutter}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl text-xs font-bold transition-all animate-none"
            >
                <Users className="w-4 h-4" />
                <span>Personal</span>
            </button> */}
        </header>
    );
};