'use client';

import { useState } from 'react';
import type {
  ScheduledClass,
  TimetableConfig,
  Course,
  Venue,
  Lecturer,
  Day,
} from '@/types';
import { ALL_DAYS, formatTime } from '@/types';

interface EditClassModalProps {
  scheduledClass: ScheduledClass;
  config: TimetableConfig;
  courses: Course[];
  venues: Venue[];
  lecturers: Lecturer[];
  onSave: (updated: ScheduledClass) => void;
  onDelete: (classId: string) => void;
  onClose: () => void;
}

export default function EditClassModal({
  scheduledClass,
  config,
  courses,
  venues,
  lecturers,
  onSave,
  onDelete,
  onClose,
}: EditClassModalProps) {
  const [day, setDay] = useState<Day>(scheduledClass.day);
  const [startTime, setStartTime] = useState(scheduledClass.startTime);
  const [endTime, setEndTime] = useState(scheduledClass.endTime);
  const [venueId, setVenueId] = useState(scheduledClass.venueId);

  const course = courses.find((c) => c.id === scheduledClass.courseId);
  const lecturer = lecturers.find((l) => l.id === scheduledClass.lecturerId);

  const handleSave = () => {
    onSave({
      ...scheduledClass,
      day,
      startTime,
      endTime,
      venueId,
    });
  };

  const handleDelete = () => {
    if (confirm('Remove this class from the timetable?')) {
      onDelete(scheduledClass.id);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 print:hidden">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
          <h3 className="text-lg font-semibold text-white">Edit Class</h3>
        </div>

        <div className="p-6 space-y-4">
          <div className="p-3 bg-indigo-50 rounded-lg">
            <p className="font-bold text-indigo-900">{course?.code ?? 'Unknown'}</p>
            <p className="text-sm text-indigo-700">{course?.title ?? ''}</p>
            <p className="text-xs text-indigo-500 mt-1">
              {lecturer ? `${lecturer.title} ${lecturer.name}` : 'Unknown lecturer'}
            </p>
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-1">Day</label>
            <select
              value={day}
              onChange={(e) => setDay(e.target.value as Day)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {(ALL_DAYS.slice(0, 5) as Day[]).filter((d) =>
                config.activeDays.includes(d)
              ).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-1">Venue</label>
            <select
              value={venueId}
              onChange={(e) => setVenueId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-gray-400">
            Currently: {day}, {formatTime(scheduledClass.startTime)} -{' '}
            {formatTime(scheduledClass.endTime)}
            {scheduledClass.isManuallyPlaced && (
              <span className="ml-2 text-amber-600">(manually adjusted)</span>
            )}
          </div>
        </div>

        <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
          <button
            onClick={handleDelete}
            className="px-4 py-2 text-red-600 hover:text-red-800 text-sm font-medium"
          >
            Remove Class
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
