'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppState } from '@/contexts/AppContext';
import type { Faculty } from '@/types';

export default function FacultyTab() {
  const { state, dispatch } = useAppState();
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (!name.trim()) return;
    const faculty: Faculty = {
      id: uuidv4(),
      name: name.trim(),
      departments: [],
    };
    dispatch({ type: 'ADD_FACULTY', payload: faculty });
    setName('');
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;
    const existing = state.faculties.find((f) => f.id === id);
    if (!existing) return;
    dispatch({
      type: 'UPDATE_FACULTY',
      payload: { ...existing, name: editName.trim() },
    });
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this faculty and all its departments?')) {
      dispatch({ type: 'DELETE_FACULTY', payload: id });
    }
  };

  return (
    <div>
      <div className="flex gap-3 mb-6">
        <input
          type="text"
          placeholder="Faculty name (e.g. Faculty of Computing)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          onClick={handleAdd}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Add Faculty
        </button>
      </div>

      {state.faculties.length === 0 ? (
        <p className="text-gray-400 text-center py-8">
          No faculties added yet. Add your first faculty above.
        </p>
      ) : (
        <div className="space-y-2">
          {state.faculties.map((faculty) => (
            <div
              key={faculty.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              {editingId === faculty.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && handleUpdate(faculty.id)
                    }
                    className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                  <button
                    onClick={() => handleUpdate(faculty.id)}
                    className="text-sm text-green-600 hover:text-green-800 font-medium"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditingId(null)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <p className="font-medium text-gray-900">{faculty.name}</p>
                    <p className="text-xs text-gray-500">
                      {
                        state.departments.filter(
                          (d) => d.facultyId === faculty.id
                        ).length
                      }{' '}
                      department(s)
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(faculty.id);
                        setEditName(faculty.name);
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(faculty.id)}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
