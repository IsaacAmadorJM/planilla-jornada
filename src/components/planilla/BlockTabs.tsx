import React from 'react';
import { Flame, Sun } from 'lucide-react';
import { BlockType } from '../types/types';

interface BlockTabsProps {
    selectedBlock: BlockType;
    onSelectBlock: (block: BlockType) => void;
}

export const BlockTabs: React.FC<BlockTabsProps> = ({ selectedBlock, onSelectBlock }) => {
    const tabs: Array<{
        id: BlockType;
        label: string;
        icon: React.ReactNode;
        color: string;
    }> = [
            {
                id: 'freedom',
                label: 'Bloque 52 (Freedom)',
                icon: <Flame className="w-4 h-4" />,
                color: 'red'
            },
            {
                id: 'amarela',
                label: 'Bloque 53 (Amarela)',
                icon: <Sun className="w-4 h-4" />,
                color: 'amber'
            }
        ];

    return (
        <div className="bg-surface-container-low border-b border-outline-variant sticky top-10 z-40 shadow-sm">
            <div className="flex max-w-3xl mx-auto">
                {tabs.map((tab) => {
                    const isSelected = selectedBlock === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => onSelectBlock(tab.id)}
                            className={`
                flex-1 py-3 text-center border-b-2 font-bold text-sm transition-all 
                flex items-center justify-center gap-1.5
                ${isSelected
                                    ? `border-${tab.color}-500 text-${tab.color}-600 bg-${tab.color}-50/50`
                                    : 'border-transparent text-on-surface-variant font-medium hover:bg-surface-container-high'
                                }
              `}
                        >
                            <span className={isSelected ? `text-${tab.color}-500` : 'text-on-surface-variant/60'}>
                                {tab.icon}
                            </span>
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};