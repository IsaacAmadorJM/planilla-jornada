import { BlockType, Cutter } from "./types";

export interface EditingShipment {
    cutterId: number;
    name: string;
    items: Array<{ id: string; stems: number }>;
}

export interface PlanillaScreenProps {
    cutters: Cutter[];
    selectedBlock: BlockType;
    onSelectBlock: (block: BlockType) => void;
    onSelectCutter: (cutter: Cutter) => void;
    onHacerEnvio: () => void;
    onAddCutter: () => void;
    onUpdateActiveShipment: (cutterId: number, completeTabacos: number, incompletes: number[]) => void;
}