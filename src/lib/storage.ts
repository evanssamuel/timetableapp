'use client';

import type { AppState } from '@/types';

const STORAGE_KEY = 'timetable_app_state';

export function getDefaultState(): AppState {
  return {
    faculties: [],
    departments: [],
    venues: [],
    lecturers: [],
    courses: [],
    configs: [],
    timetables: [],
  };
}

export function loadState(): AppState {
  if (typeof window === 'undefined') return getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    return JSON.parse(raw) as AppState;
  } catch {
    return getDefaultState();
  }
}

export function saveState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
}

export function exportStateAsJSON(state: AppState): string {
  return JSON.stringify(state, null, 2);
}

export function importStateFromJSON(json: string): AppState | null {
  try {
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === 'object' && 'faculties' in parsed) {
      return parsed as AppState;
    }
    return null;
  } catch {
    return null;
  }
}
