'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppState } from '@/contexts/AppContext';
import type { Lecturer, Day } from '@/types';
import { ALL_DAYS } from '@/types';

export default function LecturerTab() {
  const { state, dispatch } = useAppState();
  const [name, setName] = useState('');
  const [title, setTitle] = useState('Mr.');
  const [availableDays, setAvailableDays] = useState<Day[]>([...ALL_DAYS.slice(0, 5)]);
  const [maxHours, setMaxHours] = useState('6');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDays, setEditDays] = useState<Day[]>([]);
  const [editMaxHours, setEditMaxHours] = useState('6');

  const toggleDay = (day: Day, isEdit: boolean) => {
    if (isEdit) {
      setEditDays((prev) =>
        prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
      );
    } else {
      setAvailableDays((prev) =>
        prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
      );
    }
  };

  const handleAdd = () => {
    if (!name.trim() || availableDays.length === 0) return;
    const lecturer: Lecturer = {
      id: uuidv4(),
      name: name.trim(),
      title,
      availableDays,
      maxHoursPerDay: parseInt(maxHours) || 6,
    };
    dispatch({ type: 'ADD_LECTURER', payload: lecturer });
    setName('');
    setAvailableDays([...ALL_DAYS.slice(0, 5)]);
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;
    dispatch({
      type: 'UPDATE_LECTURER',
      payload: {
        id,
        name: editName.trim(),
        title: editTitle,
        availableDays: editDays,
        maxHoursPerDay: parseInt(editMaxHours) || 6,
      },
    });
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this lecturer?')) {
      dispatch({ type: 'DELETE_LECTURER', payload: id });
    }
  };

  const titles = ['Prof.', 'Dr.', 'Mr.', 'Mrs.', 'Ms.', 'Engr.'];
  const weekdays = ALL_DAYS.slice(0, 5) as Day[];

  return (
    <div>
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex gap-2">
            <select
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {titles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Lecturer name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 items-center">
            <label className="text-sm text-gray-600 whitespace-nowrap">
              Max hrs/day:
            </label>
            <input
              type="number"
              value={maxHours}
              onChange={(e) => setMaxHours(e.target.value)}
              min="1"
              max="10"
              className="w-20 rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm text-gray-600">Available days:</span>
          <div className="flex gap-2 flex-wrap">
            {weekdays.map((day) => (
              <button
                key={day}
                onClick={() => toggleDay(day, false)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  availableDays.includes(day)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Add Lecturer
        </button>
      </div>

      {state.lecturers.length === 0 ? (
        <p className="text-gray-400 text-center py-8">
          No lecturers added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {state.lecturers.map((lecturer) => (
            <div
              key={lecturer.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              {editingId === lecturer.id ? (
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      {titles.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="flex-1 rounded border border-gray-300 px-3 py-1.5 text-sm"
                      autoFocus
                    />
                    <input
                      type="number"
                      value={editMaxHours}
                      onChange={(e) => setEditMaxHours(e.target.value)}
                      className="w-16 rounded border border-gray-300 px-3 py-1.5 text-sm"
                      min="1"
                      max="10"
                    />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {weekdays.map((day) => (
                      <button
                        key={day}
                        onClick={() => toggleDay(day, true)}
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          editDays.includes(day)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                    <button
                      onClick={() => handleUpdate(lecturer.id)}
                      className="text-sm text-green-600 hover:text-green-800 font-medium ml-2"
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
                </div>
              ) : (
                <>
                  <div>
                    <p className="font-medium text-gray-900">
                      {lecturer.title} {lecturer.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">Available:</span>
                      {lecturer.availableDays.map((day) => (
                        <span
                          key={day}
                          className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded"
                        >
                          {day.slice(0, 3)}
                        </span>
                      ))}
                      <span className="text-xs text-gray-400 ml-2">
                        Max {lecturer.maxHoursPerDay}hrs/day
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(lecturer.id);
                        setEditName(lecturer.name);
                        setEditTitle(lecturer.title);
                        setEditDays([...lecturer.availableDays]);
                        setEditMaxHours(lecturer.maxHoursPerDay.toString());
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(lecturer.id)}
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
