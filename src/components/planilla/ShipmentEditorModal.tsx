import React from 'react';
import { X } from 'lucide-react';
import { EditingShipment } from '../types/planilla.types';

interface ShipmentEditorModalProps {
    editingShipment: EditingShipment | null;
    onClose: () => void;
    onUpdateItemStems: (index: number, newStems: number) => void;
    onDeleteItem: (index: number) => void;
    onSave: () => void;
}

export const ShipmentEditorModal: React.FC<ShipmentEditorModalProps> = ({
    editingShipment,
    onClose,
    onUpdateItemStems,
    onDeleteItem,
    onSave
}) => {
    if (!editingShipment) return null;

    const handleEditStems = (index: number) => {
        const item = editingShipment.items[index];
        const newValStr = window.prompt(
            "Modificar cantidad de tallos para este tabaco:",
            item.stems.toString()
        );

        if (newValStr !== null) {
            const stems = parseInt(newValStr, 10);
            if (!isNaN(stems) && stems > 0) {
                onUpdateItemStems(index, stems);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-outline-variant/30 shadow-2xl max-w-sm w-full overflow-hidden flex flex-col max-h-[90vh]">
                {/* Modal Header */}
                <header className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div>
                        <h3 className="font-bold text-sm text-slate-800">Editar Envío</h3>
                        <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                            {editingShipment.name}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <X className="w-4 h-4 text-slate-500" />
                    </button>
                </header>

                {/* Modal Content */}
                <div className="p-4 overflow-y-auto space-y-3 flex-1">
                    <p className="text-xs text-slate-500 leading-normal">
                        Haz clic sobre cualquier tabaco para modificar la cantidad de tallos,
                        o pulsa la <strong className="text-red-500 font-bold">X</strong> para eliminarlo de este envío.
                    </p>

                    {editingShipment.items.length === 0 ? (
                        <div className="text-center py-6 text-xs text-slate-400 font-medium">
                            No hay tabacos en este envío
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                            {editingShipment.items.map((item, index) => (
                                <div
                                    key={item.id}
                                    onClick={() => handleEditStems(index)}
                                    className="relative bg-slate-50 hover:bg-slate-100/80 border border-slate-200 rounded-xl p-3 flex flex-col items-center justify-center gap-1 min-h-[85px] shadow-sm cursor-pointer hover:border-primary/45 transition-colors select-none text-center"
                                >
                                    <span className="text-[9px] uppercase font-bold text-slate-400">
                                        Tabaco {index + 1}
                                    </span>
                                    <span className="text-sm font-extrabold text-primary font-mono">
                                        {item.stems} tallos
                                    </span>
                                    <span className={`
                    text-[8px] font-extrabold px-1.5 py-0.5 rounded-full leading-none
                    ${item.stems === 42
                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                            : 'bg-amber-50 text-amber-700 border border-amber-100'
                                        }
                  `}>
                                        {item.stems === 42 ? 'Completo' : 'Incompleto'}
                                    </span>

                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteItem(index);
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
                        onClick={onClose}
                        className="flex-1 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onSave}
                        className="flex-1 py-2.5 bg-primary text-on-primary hover:bg-primary-container rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                    >
                        Guardar
                    </button>
                </footer>
            </div>
        </div>
    );
};  