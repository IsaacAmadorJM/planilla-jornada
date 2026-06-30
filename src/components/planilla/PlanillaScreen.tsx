import React from 'react';
import { usePlanilla } from '../../hooks/usePlanilla';
import { PlanillaHeader } from './PlanillaHeader';
import { BlockTabs } from './BlockTabs';
import { CutterGrid } from './CutterGrid';
import { BottomActionBar } from './BottomActionBar';
import { ShipmentEditorModal } from './ShipmentEditorModal';
import { PlanillaScreenProps } from '../types/planilla.types';

export function PlanillaScreen({
    cutters,
    selectedBlock,
    onSelectBlock,
    onSelectCutter,
    onHacerEnvio,
    onAddCutter,
    onUpdateActiveShipment
}: PlanillaScreenProps) {

    const {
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
    } = usePlanilla(cutters, selectedBlock);

    return (
        <div id="planilla-screen" className="flex-1 flex flex-col w-full max-w-3xl mx-auto bg-background min-h-screen">
            <PlanillaHeader onAddCutter={onAddCutter} />

            <BlockTabs selectedBlock={selectedBlock} onSelectBlock={onSelectBlock} />

            <main className="flex-grow p-4 pb-48 w-full">
                <CutterGrid
                    cutters={blockCutters}
                    support={support}
                    normal={normal}
                    selectedBlock={selectedBlock}
                    onSelectCutter={onSelectCutter}
                    onOpenEditor={openEditor}
                />
            </main>

            <BottomActionBar
                selectedBlock={selectedBlock}
                totals={totals}
                summaryDetails={summaryDetails}
                hasShipment={hasShipment}
                onHacerEnvio={onHacerEnvio}
            />

            <ShipmentEditorModal
                editingShipment={editingShipment}
                onClose={closeEditor}
                onUpdateItemStems={updateItemStems}
                onDeleteItem={deleteItem}
                onSave={() => saveShipment(onUpdateActiveShipment)}
            />
        </div>
    );
}