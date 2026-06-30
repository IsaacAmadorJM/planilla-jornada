import React from 'react';
import { BlockType, Cutter } from '../types/types';
import { CutterCard } from './CutterCard';
import { EmptyState } from './EmptyState';

interface CutterGridProps {
    cutters: Cutter[];
    support: Cutter | undefined;
    normal: Cutter[];
    selectedBlock: BlockType;
    onSelectCutter: (cutter: Cutter) => void;
    onOpenEditor: (cutter: Cutter) => void;
}

export const CutterGrid: React.FC<CutterGridProps> = ({
    cutters,
    support,
    normal,
    selectedBlock,
    onSelectCutter,
    onOpenEditor
}) => {
    if (cutters.length === 0) {
        return <EmptyState />;
    }

    return (
        <div className="grid grid-cols-3 gap-2">
            {support && (
                <CutterCard
                    cutter={support}
                    selectedBlock={selectedBlock}
                    onSelect={() => onSelectCutter(support)}
                    onEdit={(e) => {
                        e.stopPropagation();
                        onOpenEditor(support);
                    }}
                    isSupport
                />
            )}

            {normal.map(cutter => (
                <CutterCard
                    key={cutter.id}
                    cutter={cutter}
                    selectedBlock={selectedBlock}
                    onSelect={() => onSelectCutter(cutter)}
                    onEdit={(e) => {
                        e.stopPropagation();
                        onOpenEditor(cutter);
                    }}
                />
            ))}
        </div>
    );
};