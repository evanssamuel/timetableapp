'use client';

import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from 'react';
import type {
  AppState,
  Faculty,
  Department,
  Venue,
  Lecturer,
  Course,
  TimetableConfig,
  GeneratedTimetable,
} from '@/types';
import { loadState, saveState, getDefaultState } from '@/lib/storage';

type Action =
  | { type: 'LOAD_STATE'; payload: AppState }
  | { type: 'ADD_FACULTY'; payload: Faculty }
  | { type: 'UPDATE_FACULTY'; payload: Faculty }
  | { type: 'DELETE_FACULTY'; payload: string }
  | { type: 'ADD_DEPARTMENT'; payload: Department }
  | { type: 'UPDATE_DEPARTMENT'; payload: Department }
  | { type: 'DELETE_DEPARTMENT'; payload: string }
  | { type: 'ADD_VENUE'; payload: Venue }
  | { type: 'UPDATE_VENUE'; payload: Venue }
  | { type: 'DELETE_VENUE'; payload: string }
  | { type: 'ADD_LECTURER'; payload: Lecturer }
  | { type: 'UPDATE_LECTURER'; payload: Lecturer }
  | { type: 'DELETE_LECTURER'; payload: string }
  | { type: 'ADD_COURSE'; payload: Course }
  | { type: 'UPDATE_COURSE'; payload: Course }
  | { type: 'DELETE_COURSE'; payload: string }
  | { type: 'ADD_CONFIG'; payload: TimetableConfig }
  | { type: 'UPDATE_CONFIG'; payload: TimetableConfig }
  | { type: 'DELETE_CONFIG'; payload: string }
  | { type: 'ADD_TIMETABLE'; payload: GeneratedTimetable }
  | { type: 'UPDATE_TIMETABLE'; payload: GeneratedTimetable }
  | { type: 'DELETE_TIMETABLE'; payload: string }
  | { type: 'IMPORT_STATE'; payload: AppState };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
    case 'IMPORT_STATE':
      return action.payload;
    case 'ADD_FACULTY':
      return { ...state, faculties: [...state.faculties, action.payload] };
    case 'UPDATE_FACULTY':
      return {
        ...state,
        faculties: state.faculties.map((f) =>
          f.id === action.payload.id ? action.payload : f
        ),
      };
    case 'DELETE_FACULTY':
      return {
        ...state,
        faculties: state.faculties.filter((f) => f.id !== action.payload),
        departments: state.departments.filter((d) => d.facultyId !== action.payload),
      };
    case 'ADD_DEPARTMENT':
      return { ...state, departments: [...state.departments, action.payload] };
    case 'UPDATE_DEPARTMENT':
      return {
        ...state,
        departments: state.departments.map((d) =>
          d.id === action.payload.id ? action.payload : d
        ),
      };
    case 'DELETE_DEPARTMENT':
      return {
        ...state,
        departments: state.departments.filter((d) => d.id !== action.payload),
      };
    case 'ADD_VENUE':
      return { ...state, venues: [...state.venues, action.payload] };
    case 'UPDATE_VENUE':
      return {
        ...state,
        venues: state.venues.map((v) =>
          v.id === action.payload.id ? action.payload : v
        ),
      };
    case 'DELETE_VENUE':
      return {
        ...state,
        venues: state.venues.filter((v) => v.id !== action.payload),
      };
    case 'ADD_LECTURER':
      return { ...state, lecturers: [...state.lecturers, action.payload] };
    case 'UPDATE_LECTURER':
      return {
        ...state,
        lecturers: state.lecturers.map((l) =>
          l.id === action.payload.id ? action.payload : l
        ),
      };
    case 'DELETE_LECTURER':
      return {
        ...state,
        lecturers: state.lecturers.filter((l) => l.id !== action.payload),
      };
    case 'ADD_COURSE':
      return { ...state, courses: [...state.courses, action.payload] };
    case 'UPDATE_COURSE':
      return {
        ...state,
        courses: state.courses.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_COURSE':
      return {
        ...state,
        courses: state.courses.filter((c) => c.id !== action.payload),
      };
    case 'ADD_CONFIG':
      return { ...state, configs: [...state.configs, action.payload] };
    case 'UPDATE_CONFIG':
      return {
        ...state,
        configs: state.configs.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CONFIG':
      return {
        ...state,
        configs: state.configs.filter((c) => c.id !== action.payload),
      };
    case 'ADD_TIMETABLE':
      return { ...state, timetables: [...state.timetables, action.payload] };
    case 'UPDATE_TIMETABLE':
      return {
        ...state,
        timetables: state.timetables.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'DELETE_TIMETABLE':
      return {
        ...state,
        timetables: state.timetables.filter((t) => t.id !== action.payload),
      };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  isLoaded: boolean;
}

const AppContext = createContext<AppContextType>({
  state: getDefaultState(),
  dispatch: () => {},
  isLoaded: false,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, getDefaultState());
  const isLoadedRef = useRef(false);
  const [isLoaded, setIsLoaded] = React.useState(false);

  useEffect(() => {
    const loaded = loadState();
    dispatch({ type: 'LOAD_STATE', payload: loaded });
    isLoadedRef.current = true;
    // Use a microtask to avoid synchronous setState in effect
    queueMicrotask(() => setIsLoaded(true));
  }, []);

  useEffect(() => {
    if (isLoadedRef.current) {
      saveState(state);
    }
  }, [state]);

  const memoizedDispatch = useCallback((action: Action) => {
    dispatch(action);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch: memoizedDispatch, isLoaded }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within AppProvider');
  }
  return context;
}
