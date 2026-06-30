import React from 'react';
import { Users } from 'lucide-react';

interface EmptyStateProps {
    onAddCutter?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onAddCutter }) => {
    return (
        <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl border border-dashed border-outline-variant p-6">
            <Users className="w-12 h-12 text-on-surface-variant/40 mb-3" />
            <h3 className="font-bold text-on-surface text-base mb-1">
                No hay cortadores configurados
            </h3>
            <p className="text-xs text-on-surface-variant max-w-xs mb-4">
                Para iniciar a contar tabacos, configura el equipo del día en la pestaña Configuración o haz clic abajo.
            </p>
            {onAddCutter && (
                <button
                    onClick={onAddCutter}
                    className="px-4 py-2 bg-primary text-on-primary rounded-xl font-bold text-xs hover:bg-primary-container transition-all"
                >
                    Configurar Equipo
                </button>
            )}
        </div>
    );
};