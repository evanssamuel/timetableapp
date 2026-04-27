'use client';

import { useAppState } from '@/contexts/AppContext';
import Link from 'next/link';

export default function TimetableListPage() {
  const { state, dispatch, isLoaded } = useAppState();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  const handleDelete = (id: string) => {
    if (confirm('Delete this timetable?')) {
      dispatch({ type: 'DELETE_TIMETABLE', payload: id });
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Timetables</h1>
          <p className="text-gray-500 mt-1">View and manage generated timetables</p>
        </div>
        <Link
          href="/generate"
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Generate New
        </Link>
      </div>

      {state.timetables.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-24 h-24 mx-auto mb-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          <h3 className="text-lg font-medium text-gray-600 mb-2">No timetables yet</h3>
          <p className="text-sm text-gray-400 mb-4">Generate your first timetable to get started</p>
          <Link href="/generate" className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
            Go to Generate &rarr;
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {state.timetables.map((tt) => (
            <div
              key={tt.id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <h3 className="font-semibold text-gray-900 mb-1">{tt.config.name}</h3>
                <p className="text-xs text-gray-500 mb-3">
                  {tt.config.semester} &middot; {tt.config.academicYear} &middot; {tt.config.level}L
                </p>
                <div className="flex items-center gap-4 text-sm mb-4">
                  <span className="text-gray-600">
                    <strong>{tt.classes.length}</strong> classes
                  </span>
                  {tt.clashes.length === 0 ? (
                    <span className="text-green-600 font-medium">No clashes</span>
                  ) : (
                    <span className="text-red-600 font-medium">
                      {tt.clashes.length} clash(es)
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mb-4">
                  Created: {new Date(tt.createdAt).toLocaleString()}
                </p>
                <div className="flex gap-2">
                  <Link
                    href={`/timetable/${tt.id}`}
                    className="flex-1 text-center px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleDelete(tt.id)}
                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
