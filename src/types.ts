export type BlockType = 'freedom' | 'amarela';

export interface IncompleteTabaco {
  id: string;
  stems: number;
}

export interface Cutter {
  id: number; // 1 to 12, or 0 for Support
  name: string;
  isActive: boolean;
  tabacos: number; // Complete bundles (each has standard stems, e.g. 42)
  incompletes: number[]; // Array of stems for incomplete bundles
  startTime: string;
  endTime: string | null;
  isFinished: boolean;
  rendimiento: number; // stems/hour
  block: BlockType;
  history?: Array<{ type: 'complete' | 'incomplete'; quantity: number; dispatchTime?: string }>;
}

export interface DispatchLog {
  id: string;
  timestamp: string; // e.g. "08:45 AM"
  date: string; // e.g. "24 May"
  tabacos: number;
  tallos: number;
  block: BlockType;
  details: string; // e.g. "120 Maria, 0 Juan..."
}

export interface Jornada {
  date: string;
  startTime: string;
  isActive: boolean;
  block: BlockType;
  cutters: Cutter[];
}

export interface PastJornada {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  totalTallosFreedom: number;
  totalTallosAmarela: number;
  totalTabacosFreedom: number;
  totalTabacosAmarela: number;
  cutters: Cutter[];
  dispatchLogs: DispatchLog[];
}
