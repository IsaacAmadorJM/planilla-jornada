import { Cutter, BlockType } from '../components/types/types';

// ✅ TODA LA LÓGICA DE CÁLCULOS ESTÁ AQUÍ
export const PlanillaCalculations = {
    // Filtrar cortadores por bloque
    getBlockCutters: (cutters: Cutter[], block: BlockType) => {
        return cutters.filter(c => c.block === block && c.isActive);
    },

    // Separar apoyo y cortadores normales
    separateCutters: (cutters: Cutter[]) => {
        const support = cutters.find(c => c.id === 0);
        const normal = cutters.filter(c => c.id > 0).sort((a, b) => a.id - b.id);
        return { support, normal };
    },

    // Total de tabacos de un cortador
    getCutterTotalTabacos: (cutter: Cutter) => {
        if (!cutter.history) return cutter.tabacos + cutter.incompletes.length;
        return cutter.history.length;
    },

    // Totales del bloque
    getBlockTotals: (cutters: Cutter[]) => {
        const totalTabacos = cutters.reduce(
            (acc, curr) => acc + curr.tabacos + curr.incompletes.length,
            0
        );

        const totalIncompleteStems = cutters.reduce(
            (acc, curr) => acc + curr.incompletes.reduce((a, b) => a + b, 0),
            0
        );

        const totalTallos = cutters.reduce((acc, curr) => {
          const stemsPerTabaco = curr.block === 'freedom' ? 48 : 42;
          return acc + (curr.tabacos * stemsPerTabaco);
        }, 0) + totalIncompleteStems;

        return { totalTabacos, totalIncompleteStems, totalTallos };
    },

    // Resumen detallado para el banner
    getSummaryDetails: (cutters: Cutter[]) => {
        return cutters
            .filter(c => c.tabacos > 0 || c.incompletes.length > 0)
            .map(c => {
                const name = c.id === 0 ? 'Apoyo' : c.name;
                const count = c.tabacos + c.incompletes.length;
                return `${count} ${name}`;
            })
            .join(', ');
    },

    // Verificar si hay envío disponible
    hasShipmentAvailable: (cutters: Cutter[]) => {
        const totals = PlanillaCalculations.getBlockTotals(cutters);
        return totals.totalTabacos > 0 || totals.totalIncompleteStems > 0;
    },

    getShipmentTotals: (cutters: Cutter[], block: BlockType) => {
        const blockCutters = cutters.filter(c => c.block === block && c.isActive);

        // Total de tabacos (completos + incompletos)
        const totalTabacos = blockCutters.reduce(
            (acc, curr) => acc + curr.tabacos + curr.incompletes.length,
            0
        );

        // Total de tallos incompletos
        const totalIncompleteStems = blockCutters.reduce(
            (acc, curr) => acc + curr.incompletes.reduce((a, b) => a + b, 0),
            0
        );

        // Total de tallos (completos * 42 + incompletos)
        const totalTallos = blockCutters.reduce((acc, curr) => {
            const stemsPerTabaco = curr.block === 'freedom' ? 48 : 42;
            return acc + (curr.tabacos * stemsPerTabaco);
        }, 0) + totalIncompleteStems;

        return {
            totalTabacos,
            totalIncompleteStems,
            totalTallos,
            hasProduction: totalTabacos > 0 || totalIncompleteStems > 0
        };
    },

    // ✅ Generar resumen detallado para el envío
    getShipmentDetails: (cutters: Cutter[], block: BlockType) => {
        const blockCutters = cutters.filter(c => c.block === block && c.isActive);

        return blockCutters
            .filter(c => c.tabacos > 0 || c.incompletes.length > 0)
            .map(c => {
                const total = c.tabacos + c.incompletes.length;
                const name = c.id === 0 ? 'Apoyo' : c.name;
                const incompletesInfo = c.incompletes.length > 0 ? ` (${c.incompletes.length} inc.)` : '';
                return `${total} ${name}${incompletesInfo}`;
            })
            .join(', ');
    },

    // ✅ Resetear cortadores después del envío
    resetCuttersAfterShipment: (cutters: Cutter[], block: BlockType, dispatchTime: string) => {
        return cutters.map(c => {
            if (c.block === block) {
                const updatedHistory = (c.history || []).map(h => {
                    if (!h.dispatchTime) {
                        return { ...h, dispatchTime };
                    }
                    return h;
                });
                return {
                    ...c,
                    tabacos: 0,
                    incompletes: [],
                    history: updatedHistory
                };
            }
            return c;
        });
    }
};