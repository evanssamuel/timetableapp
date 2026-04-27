'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppState } from '@/contexts/AppContext';
import type { Department } from '@/types';

export default function DepartmentTab() {
  const { state, dispatch } = useAppState();
  const [name, setName] = useState('');
  const [facultyId, setFacultyId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editFacultyId, setEditFacultyId] = useState('');

  const handleAdd = () => {
    if (!name.trim() || !facultyId) return;
    const dept: Department = {
      id: uuidv4(),
      name: name.trim(),
      facultyId,
    };
    dispatch({ type: 'ADD_DEPARTMENT', payload: dept });
    setName('');
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim() || !editFacultyId) return;
    dispatch({
      type: 'UPDATE_DEPARTMENT',
      payload: { id, name: editName.trim(), facultyId: editFacultyId },
    });
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this department?')) {
      dispatch({ type: 'DELETE_DEPARTMENT', payload: id });
    }
  };

  const getFacultyName = (fId: string) =>
    state.faculties.find((f) => f.id === fId)?.name ?? 'Unknown';

  return (
    <div>
      {state.faculties.length === 0 ? (
        <div className="text-center py-8 text-gray-400">
          <p>Please add faculties first before adding departments.</p>
        </div>
      ) : (
        <>
          <div className="flex gap-3 mb-6">
            <select
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Faculty</option>
              {state.faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Department name (e.g. Computer Science)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
            <button
              onClick={handleAdd}
              className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Add Department
            </button>
          </div>

          {state.departments.length === 0 ? (
            <p className="text-gray-400 text-center py-8">
              No departments added yet.
            </p>
          ) : (
            <div className="space-y-2">
              {state.departments.map((dept) => (
                <div
                  key={dept.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  {editingId === dept.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <select
                        value={editFacultyId}
                        onChange={(e) => setEditFacultyId(e.target.value)}
                        className="rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {state.faculties.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && handleUpdate(dept.id)
                        }
                        className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        autoFocus
                      />
                      <button
                        onClick={() => handleUpdate(dept.id)}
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
                        <p className="font-medium text-gray-900">{dept.name}</p>
                        <p className="text-xs text-gray-500">
                          {getFacultyName(dept.facultyId)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingId(dept.id);
                            setEditName(dept.name);
                            setEditFacultyId(dept.facultyId);
                          }}
                          className="text-sm text-indigo-600 hover:text-indigo-800"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(dept.id)}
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
        </>
      )}
    </div>
  );
}
