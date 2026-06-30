import { useState } from 'react';
import { PlanillaCalculations } from '../utils/planillaCalculations';
import { EditingShipment } from '../components/types/planilla.types';
import { BlockType, Cutter } from '../components/types/types';

export const usePlanilla = (cutters: Cutter[], selectedBlock: BlockType) => {
    const [editingShipment, setEditingShipment] = useState<EditingShipment | null>(null);

    // Obtener datos filtrados
    const blockCutters = PlanillaCalculations.getBlockCutters(cutters, selectedBlock);
    const { support, normal } = PlanillaCalculations.separateCutters(blockCutters);
    const totals = PlanillaCalculations.getBlockTotals(blockCutters);
    const summaryDetails = PlanillaCalculations.getSummaryDetails(blockCutters);
    const hasShipment = PlanillaCalculations.hasShipmentAvailable(blockCutters);

    // Funciones del editor
    const openEditor = (cutter: Cutter) => {
        const items = [
            ...Array.from({ length: cutter.tabacos }, (_, i) => ({
                id: `complete-${i}-${Date.now()}`,
                stems: cutter.block === 'freedom' ? 48 : 42
            })),
            ...cutter.incompletes.map((stems, idx) => ({
                id: `incomplete-${idx}-${Date.now()}`,
                stems
            }))
        ];

        setEditingShipment({
            cutterId: cutter.id,
            name: cutter.name,
            items
        });
    };

    const closeEditor = () => setEditingShipment(null);

    const updateItemStems = (index: number, newStems: number) => {
        if (!editingShipment) return;
        const updatedItems = [...editingShipment.items];
        updatedItems[index] = { ...updatedItems[index], stems: newStems };
        setEditingShipment({ ...editingShipment, items: updatedItems });
    };

    const deleteItem = (index: number) => {
        if (!editingShipment) return;
        const updatedItems = editingShipment.items.filter((_, idx) => idx !== index);
        setEditingShipment({ ...editingShipment, items: updatedItems });
    };

    const saveShipment = (onUpdate: (cutterId: number, complete: number, incompletes: number[]) => void) => {
        if (!editingShipment) return;

        const completeTabacos = editingShipment.items.filter(item => item.stems === 42 || item.stems === 48).length;
        const incompletes = editingShipment.items
            .filter(item => item.stems !== 42 && item.stems !== 48)
            .map(item => item.stems);

        onUpdate(editingShipment.cutterId, completeTabacos, incompletes);
        closeEditor();
    };



    return {
        blockCutters,
        support,
        normal,
        totals,
        summaryDetails,
        hasShipment,
        editingShipment,
        openEditor,
        closeEditor,
        updateItemStems,
        deleteItem,
        saveShipment
    };
};