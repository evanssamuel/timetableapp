'use client';

import { useRef } from 'react';
import { useAppState } from '@/contexts/AppContext';
import { exportStateAsJSON, importStateFromJSON } from '@/lib/storage';

export default function ImportExport() {
  const { state, dispatch } = useAppState();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportStateAsJSON(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const imported = importStateFromJSON(text);
      if (imported) {
        if (confirm('This will replace all current data. Continue?')) {
          dispatch({ type: 'IMPORT_STATE', payload: imported });
        }
      } else {
        alert('Invalid file format. Please select a valid timetable data file.');
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-xl mx-auto text-center py-8">
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Import & Export Data
      </h3>
      <p className="text-sm text-gray-500 mb-8">
        Export your data to back it up or share it, or import data from a
        previous export.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-indigo-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <h4 className="font-medium text-gray-900 mb-2">Export Data</h4>
          <p className="text-xs text-gray-500 mb-4">
            Download all your data as a JSON file
          </p>
          <button
            onClick={handleExport}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
          >
            Export JSON
          </button>
        </div>

        <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-emerald-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
          <h4 className="font-medium text-gray-900 mb-2">Import Data</h4>
          <p className="text-xs text-gray-500 mb-4">
            Load data from a previously exported JSON file
          </p>
          <label className="px-6 py-2.5 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors cursor-pointer inline-block">
            Import JSON
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      <div className="mt-8 p-4 bg-amber-50 rounded-lg border border-amber-200">
        <p className="text-sm text-amber-800">
          <strong>Current data:</strong> {state.faculties.length} faculties,{' '}
          {state.departments.length} departments, {state.venues.length} venues,{' '}
          {state.lecturers.length} lecturers, {state.courses.length} courses,{' '}
          {state.timetables.length} timetables
        </p>
      </div>
    </div>
  );
}
