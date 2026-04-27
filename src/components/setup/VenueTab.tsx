'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppState } from '@/contexts/AppContext';
import type { Venue } from '@/types';

export default function VenueTab() {
  const { state, dispatch } = useAppState();
  const [name, setName] = useState('');
  const [capacity, setCapacity] = useState('100');
  const [type, setType] = useState<Venue['type']>('lecture_hall');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editCapacity, setEditCapacity] = useState('');
  const [editType, setEditType] = useState<Venue['type']>('lecture_hall');

  const handleAdd = () => {
    if (!name.trim()) return;
    const venue: Venue = {
      id: uuidv4(),
      name: name.trim(),
      capacity: parseInt(capacity) || 100,
      type,
    };
    dispatch({ type: 'ADD_VENUE', payload: venue });
    setName('');
    setCapacity('100');
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;
    dispatch({
      type: 'UPDATE_VENUE',
      payload: {
        id,
        name: editName.trim(),
        capacity: parseInt(editCapacity) || 100,
        type: editType,
      },
    });
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this venue?')) {
      dispatch({ type: 'DELETE_VENUE', payload: id });
    }
  };

  const typeLabels: Record<Venue['type'], string> = {
    lecture_hall: 'Lecture Hall',
    lab: 'Laboratory',
    auditorium: 'Auditorium',
  };

  return (
    <div>
      <div className="flex gap-3 mb-6 flex-wrap">
        <input
          type="text"
          placeholder="Venue name (e.g. Comp Lab, 1A5)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
          className="flex-1 min-w-[200px] rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <input
          type="number"
          placeholder="Capacity"
          value={capacity}
          onChange={(e) => setCapacity(e.target.value)}
          className="w-28 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as Venue['type'])}
          className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="lecture_hall">Lecture Hall</option>
          <option value="lab">Laboratory</option>
          <option value="auditorium">Auditorium</option>
        </select>
        <button
          onClick={handleAdd}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Add Venue
        </button>
      </div>

      {state.venues.length === 0 ? (
        <p className="text-gray-400 text-center py-8">
          No venues added yet. Add lecture halls, labs, and auditoriums.
        </p>
      ) : (
        <div className="space-y-2">
          {state.venues.map((venue) => (
            <div
              key={venue.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              {editingId === venue.id ? (
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1 min-w-[150px] rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    autoFocus
                  />
                  <input
                    type="number"
                    value={editCapacity}
                    onChange={(e) => setEditCapacity(e.target.value)}
                    className="w-24 rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <select
                    value={editType}
                    onChange={(e) =>
                      setEditType(e.target.value as Venue['type'])
                    }
                    className="rounded border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="lecture_hall">Lecture Hall</option>
                    <option value="lab">Laboratory</option>
                    <option value="auditorium">Auditorium</option>
                  </select>
                  <button
                    onClick={() => handleUpdate(venue.id)}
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
                    <p className="font-medium text-gray-900">{venue.name}</p>
                    <p className="text-xs text-gray-500">
                      {typeLabels[venue.type]} &middot; Capacity: {venue.capacity}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(venue.id);
                        setEditName(venue.name);
                        setEditCapacity(venue.capacity.toString());
                        setEditType(venue.type);
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(venue.id)}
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
