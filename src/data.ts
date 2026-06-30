import { Cutter, DispatchLog } from './components/types/types';

export const DEFAULT_SUGGESTED_TIMES: string[] = [
  '06:00 AM',
  '06:10 AM',
  '06:15 AM',
  '06:20 AM',
  '06:30 AM',
  '07:00 AM'
];

export const DEFAULT_CUTTERS_FREEDOM: Cutter[] = [
  {
    id: 0, // Support
    name: 'Apoyo',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 1,
    name: 'Nancy',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 2,
    name: 'Alexandro',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 3,
    name: 'Kelly',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 4,
    name: 'Sandra',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 5,
    name: 'Victor',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 6,
    name: 'Liliana',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 7,
    name: 'Daniela',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 8,
    name: 'Fernando',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 9,
    name: 'Juan',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 10,
    name: 'Angie',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 11,
    name: 'Maria',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  },
  {
    id: 12,
    name: 'Alejandra',
    isActive: true,
    tabacos: 0,
    incompletes: [],
    history: [],
    startTime: '06:00 AM',
    endTime: null,
    isFinished: false,
    rendimiento: 0,
    block: 'freedom'
  }
];

export const DEFAULT_CUTTERS_AMARELA: Cutter[] = DEFAULT_CUTTERS_FREEDOM.map(c => ({
  ...c,
  block: 'amarela',
  tabacos: 0,
  incompletes: [],
  history: [],
  isFinished: false,
  rendimiento: 0,
  endTime: null
}));

export const DEFAULT_DISPATCH_LOGS: DispatchLog[] = [];
