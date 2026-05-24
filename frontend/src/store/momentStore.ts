import { create } from 'zustand';
import type { Moment, MomentWrite } from '@/types';

interface MomentState {
  moments: Moment[];
  currentMoment: Moment | null;
  isLoading: boolean;
  error: string | null;
  page: number;
  total: number;
  // Actions
  setMoments: (moments: Moment[]) => void;
  setCurrentMoment: (moment: Moment | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setPage: (page: number) => void;
  addMoment: (moment: Moment) => void;
  updateMoment: (id: string, data: Partial<Moment>) => void;
  removeMoment: (id: string) => void;
  reset: () => void;
}

export const useMomentStore = create<MomentState>((set) => ({
  moments: [],
  currentMoment: null,
  isLoading: false,
  error: null,
  page: 1,
  total: 0,

  setMoments: (moments) => set({ moments }),
  setCurrentMoment: (moment) => set({ currentMoment: moment }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setPage: (page) => set({ page }),
  addMoment: (moment) => set((state) => ({ moments: [moment, ...state.moments] })),
  updateMoment: (id, data) =>
    set((state) => ({
      moments: state.moments.map((m) => (m.id === id ? { ...m, ...data } : m)),
    })),
  removeMoment: (id) =>
    set((state) => ({ moments: state.moments.filter((m) => m.id !== id) })),
  reset: () => set({ moments: [], currentMoment: null, page: 1, total: 0, error: null }),
}));
