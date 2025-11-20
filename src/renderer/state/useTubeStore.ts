import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { degToRad, eulerForward } from '../utils/geometry';

export type TubeProfile = 'rectangular' | 'square';

export interface Tube {
  id: string;
  label: string;
  profile: TubeProfile;
  width: number;
  height: number;
  thickness: number;
  length: number;
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  parentId?: string;
}

export interface Bounds {
  min: [number, number, number];
  max: [number, number, number];
}

export interface JointVolume {
  id: string;
  pair: [string, string];
  size: [number, number, number];
  center: [number, number, number];
  preview: boolean;
}

type TubeHistory = Tube[][];

interface TubeStore {
  tubes: Tube[];
  bounds: Record<string, Bounds>;
  selectedId?: string;
  viewMode: 'solid' | 'wireframe';
  snapAngles: boolean;
  transformMode: 'translate' | 'rotate';
  history: TubeHistory;
  future: TubeHistory;
  addTube: (options?: Partial<
    Pick<
      Tube,
      | 'profile'
      | 'width'
      | 'height'
      | 'thickness'
      | 'length'
      | 'position'
      | 'rotation'
      | 'parentId'
    >
  > & { angle?: number }) => void;
  duplicateTube: (id: string) => void;
  updateTube: (id: string, payload: Partial<Omit<Tube, 'id'>>) => void;
  removeTube: (id: string) => void;
  setTubeTransform: (id: string, position: [number, number, number], rotation: [number, number, number]) => void;
  updateTubeBounds: (id: string, bounds: Bounds) => void;
  selectTube: (id?: string) => void;
  setViewMode: (mode: 'solid' | 'wireframe') => void;
  setTransformMode: (mode: 'translate' | 'rotate') => void;
  setSnapAngles: (enabled: boolean) => void;
  undo: () => void;
  redo: () => void;
  resetScene: () => void;
}

const palette = ['#67e8f9', '#fbbf24', '#f472b6', '#a5b4fc', '#34d399', '#f97066'];

const defaultTube = (): Tube => ({
  id: nanoid(8),
  label: 'Base Tube',
  profile: 'rectangular',
  width: 120,
  height: 60,
  thickness: 6,
  length: 450,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  color: palette[0],
});

const clampThickness = (width: number, height: number, thickness: number) => {
  const maxThickness = Math.min(width, height) / 2 - 0.5;
  return Math.max(1, Math.min(thickness, maxThickness));
};

const computeSpawnPosition = (parent?: Tube, childLength = 300): [number, number, number] => {
  if (!parent) return [0, 0, 0];
  const forward = eulerForward(parent.rotation);
  const offset = ((parent.length + childLength) / 2) * 0.9;
  return [
    parent.position[0] + forward[0] * offset,
    parent.position[1] + forward[1] * offset,
    parent.position[2] + forward[2] * offset,
  ];
};

const assignLabel = (index: number): string => `Tube ${index}`;

const commit = (state: TubeStore, next: Tube[]): Partial<TubeStore> => ({
  tubes: next,
  history: [...state.history.slice(-9), state.tubes],
  future: [],
});

export const useTubeStore = create<TubeStore>((set, get) => ({
  tubes: [defaultTube()],
  bounds: {},
  selectedId: undefined,
  viewMode: 'solid',
  snapAngles: true,
  transformMode: 'translate',
  history: [],
  future: [],

  addTube: (options): void => {
    const state = get();
    const parent = options?.parentId ? state.tubes.find((tube) => tube.id === options.parentId) : undefined;
    const profile: TubeProfile = options?.profile ?? 'rectangular';
    const width = options?.width ?? (profile === 'square' ? 80 : 120);
    const height = profile === 'square' ? width : options?.height ?? 60;
    const thickness = clampThickness(width, height, options?.thickness ?? 5);
    const length = options?.length ?? 350;
    const rotation =
      options?.rotation ??
      (options?.angle !== undefined ? ([0, degToRad(options.angle), 0] as [number, number, number]) : [0, 0, 0]);
    const position = options?.position ?? computeSpawnPosition(parent, length);
    const newTube: Tube = {
      id: nanoid(8),
      label: assignLabel(state.tubes.length + 1),
      profile,
      width,
      height,
      thickness,
      length,
      position,
      rotation,
      color: palette[state.tubes.length % palette.length],
      parentId: parent?.id,
    };
    set({
      ...commit(state, [...state.tubes, newTube]),
      selectedId: newTube.id,
    });
  },

  duplicateTube: (id) => {
    const state = get();
    const tube = state.tubes.find((t) => t.id === id);
    if (!tube) return;
    const clone: Tube = {
      ...tube,
      id: nanoid(8),
      label: `${tube.label} Copy`,
      position: [tube.position[0] + 50, tube.position[1], tube.position[2] + 50],
      color: palette[(state.tubes.length + 1) % palette.length],
    };
    set({
      ...commit(state, [...state.tubes, clone]),
      selectedId: clone.id,
    });
  },

  updateTube: (id, payload) => {
    const state = get();
    const updated = state.tubes.map((tube) => {
      if (tube.id !== id) return tube;
      const profile = payload.profile ?? tube.profile;
      let width = payload.width ?? tube.width;
      let height = payload.height ?? tube.height;
      if (profile === 'square') {
        const size = payload.width ?? payload.height ?? width;
        width = size;
        height = size;
      }
      const thickness = clampThickness(width, height, payload.thickness ?? tube.thickness);
      return {
        ...tube,
        ...payload,
        profile,
        width,
        height,
        thickness,
        rotation: payload.rotation ?? tube.rotation,
      };
    });
    set({ ...commit(state, updated) });
  },

  removeTube: (id) => {
    const state = get();
    if (state.tubes.length === 1) return;
    const filtered = state.tubes.filter((tube) => tube.id !== id);
    const nextSelected = filtered.length > 0 ? filtered[filtered.length - 1]?.id : undefined;
    set({
      ...commit(state, filtered),
      selectedId: nextSelected,
      bounds: Object.fromEntries(Object.entries(state.bounds).filter(([tubeId]) => tubeId !== id)),
    });
  },

  setTubeTransform: (id, position, rotation) => {
    const state = get();
    const updated = state.tubes.map((tube) => (tube.id === id ? { ...tube, position, rotation } : tube));
    set({ ...commit(state, updated) });
  },

  updateTubeBounds: (id, bounds) => {
    set((state) => ({
      bounds: {
        ...state.bounds,
        [id]: bounds,
      },
    }));
  },

  selectTube: (id) => set({ selectedId: id }),

  setViewMode: (mode) => set({ viewMode: mode }),

  setTransformMode: (mode) => set({ transformMode: mode }),

  setSnapAngles: (enabled) => set({ snapAngles: enabled }),

  undo: () => {
    const { history, tubes, future, selectedId } = get();
    if (!history.length) return;
    const previous = history[history.length - 1];
    set({
      tubes: previous,
      history: history.slice(0, -1),
      future: [tubes, ...future],
      selectedId: previous.find((tube) => tube.id === selectedId)?.id ?? (previous.length > 0 ? previous[previous.length - 1]?.id : undefined),
    });
  },

  redo: () => {
    const { history, tubes, future } = get();
    if (!future.length) return;
    const [next, ...rest] = future;
    set({
      tubes: next,
      history: [...history, tubes],
      future: rest,
      selectedId: next.length > 0 ? next[next.length - 1]?.id : undefined,
    });
  },

  resetScene: () => {
    const base = defaultTube();
    set({
      tubes: [base],
      history: [],
      future: [],
      selectedId: base.id,
      bounds: {},
    });
  },
}));

