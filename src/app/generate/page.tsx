'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';
import { useAppState } from '@/contexts/AppContext';
import { generateTimetable } from '@/lib/scheduler';
import type { TimetableConfig, Day, BlockedSlot } from '@/types';
import { ALL_DAYS } from '@/types';

export default function GeneratePage() {
  const { state, dispatch, isLoaded } = useAppState();
  const router = useRouter();

  const [name, setName] = useState('');
  const [semester, setSemester] = useState('First Semester');
  const [academicYear, setAcademicYear] = useState('2025-2026');
  const [facultyId, setFacultyId] = useState('');
  const [level, setLevel] = useState('300');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('16:00');
  const [slotDuration, setSlotDuration] = useState('60');
  const [recessStart, setRecessStart] = useState('13:00');
  const [recessEnd, setRecessEnd] = useState('14:00');
  const [activeDays, setActiveDays] = useState<Day[]>(ALL_DAYS.slice(0, 5) as Day[]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);

  const [blockDay, setBlockDay] = useState<Day>('Wednesday');
  const [blockStart, setBlockStart] = useState('13:00');
  const [blockEnd, setBlockEnd] = useState('16:00');
  const [blockLabel, setBlockLabel] = useState('Sports and Club Activities');

  const [generating, setGenerating] = useState(false);
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  const toggleDay = (day: Day) => {
    setActiveDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const addBlockedSlot = () => {
    setBlockedSlots((prev) => [
      ...prev,
      { day: blockDay, startTime: blockStart, endTime: blockEnd, label: blockLabel },
    ]);
  };

  const removeBlockedSlot = (idx: number) => {
    setBlockedSlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleCourse = (courseId: string) => {
    setSelectedCourseIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const selectAllCourses = () => {
    const filtered = filteredCourses.map((c) => c.id);
    setSelectedCourseIds(filtered);
  };

  const filteredCourses = state.courses.filter(
    (c) => c.level === level && (!facultyId || c.departmentIds.some((dId) => {
      const dept = state.departments.find((d) => d.id === dId);
      return dept && dept.facultyId === facultyId;
    }))
  );

  const handleGenerate = () => {
    if (selectedCourseIds.length === 0) {
      alert('Please select at least one course to schedule.');
      return;
    }

    setGenerating(true);

    const config: TimetableConfig = {
      id: uuidv4(),
      name: name || `${level}L Timetable - ${semester}`,
      semester,
      academicYear,
      facultyId,
      level,
      startTime,
      endTime,
      slotDuration: parseInt(slotDuration),
      recessStart,
      recessEnd,
      activeDays,
      blockedSlots,
    };

    dispatch({ type: 'ADD_CONFIG', payload: config });

    const courses = state.courses.filter((c) => selectedCourseIds.includes(c.id));

    setTimeout(() => {
      const timetable = generateTimetable({
        courses,
        lecturers: state.lecturers,
        venues: state.venues,
        config,
      });

      dispatch({ type: 'ADD_TIMETABLE', payload: timetable });
      setGenerating(false);
      router.push(`/timetable/${timetable.id}`);
    }, 500);
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (state.courses.length === 0 || state.lecturers.length === 0 || state.venues.length === 0) {
    return (
      <div className="p-8">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-8 text-center max-w-lg mx-auto">
          <svg className="w-16 h-16 mx-auto mb-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <h3 className="text-lg font-semibold text-amber-900 mb-2">Setup Required</h3>
          <p className="text-sm text-amber-700">
            Please add courses, lecturers, and venues in the{' '}
            <a href="/setup" className="underline font-medium">Setup</a> page before generating a timetable.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Generate Timetable</h1>
        <p className="text-gray-500 mt-1">
          Configure constraints and generate a clash-free timetable
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Timetable Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. 300L First Semester"
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Academic Year</label>
                <input
                  type="text"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Semester</label>
                <select
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option>First Semester</option>
                  <option>Second Semester</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => { setLevel(e.target.value); setSelectedCourseIds([]); }}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {['100', '200', '300', '400', '500', '600'].map((l) => (
                    <option key={l} value={l}>{l} Level</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Faculty</label>
                <select
                  value={facultyId}
                  onChange={(e) => setFacultyId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">All Faculties</option>
                  {state.faculties.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Time Configuration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Time Configuration</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Start Time</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">End Time</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Slot Duration (min)</label>
                <select value={slotDuration} onChange={(e) => setSlotDuration(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option value="30">30 min</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Recess Start</label>
                <input type="time" value={recessStart} onChange={(e) => setRecessStart(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1">Recess End</label>
                <input type="time" value={recessEnd} onChange={(e) => setRecessEnd(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
            </div>

            <div className="mb-4">
              <label className="text-xs text-gray-500 block mb-2">Active Days</label>
              <div className="flex gap-2 flex-wrap">
                {(ALL_DAYS.slice(0, 5) as Day[]).map((day) => (
                  <button key={day} onClick={() => toggleDay(day)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeDays.includes(day)
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}>
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Blocked Slots */}
            <div>
              <label className="text-xs text-gray-500 block mb-2">
                Blocked Time Slots (e.g. Sports, Chapel)
              </label>
              <div className="flex gap-2 flex-wrap mb-3">
                <select value={blockDay} onChange={(e) => setBlockDay(e.target.value as Day)}
                  className="rounded border border-gray-300 px-3 py-1.5 text-sm">
                  {(ALL_DAYS.slice(0, 5) as Day[]).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input type="time" value={blockStart} onChange={(e) => setBlockStart(e.target.value)}
                  className="rounded border border-gray-300 px-3 py-1.5 text-sm" />
                <input type="time" value={blockEnd} onChange={(e) => setBlockEnd(e.target.value)}
                  className="rounded border border-gray-300 px-3 py-1.5 text-sm" />
                <input type="text" value={blockLabel} onChange={(e) => setBlockLabel(e.target.value)}
                  placeholder="Label"
                  className="flex-1 min-w-[120px] rounded border border-gray-300 px-3 py-1.5 text-sm" />
                <button onClick={addBlockedSlot}
                  className="px-4 py-1.5 bg-gray-600 text-white rounded text-sm hover:bg-gray-700">
                  Add Block
                </button>
              </div>
              {blockedSlots.length > 0 && (
                <div className="space-y-1">
                  {blockedSlots.map((slot, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-red-50 rounded text-sm">
                      <span className="text-red-800">
                        {slot.day} {slot.startTime}-{slot.endTime}: {slot.label}
                      </span>
                      <button onClick={() => removeBlockedSlot(idx)} className="text-red-600 hover:text-red-800 text-xs">
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Course Selection & Generate */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-gray-900">
                Courses ({filteredCourses.length})
              </h2>
              <button
                onClick={selectAllCourses}
                className="text-xs text-indigo-600 hover:text-indigo-800"
              >
                Select All
              </button>
            </div>
            {filteredCourses.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">
                No courses found for this level/faculty.
              </p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredCourses.map((course) => (
                  <label
                    key={course.id}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedCourseIds.includes(course.id)
                        ? 'bg-indigo-50 border border-indigo-200'
                        : 'bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedCourseIds.includes(course.id)}
                      onChange={() => toggleCourse(course.id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {course.code}
                      </p>
                      <p className="text-xs text-gray-500">{course.title}</p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleGenerate}
            disabled={generating || selectedCourseIds.length === 0}
            className={`w-full py-4 rounded-xl text-white font-semibold text-lg transition-all ${
              generating || selectedCourseIds.length === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 shadow-lg hover:shadow-xl'
            }`}
          >
            {generating ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Generating...
              </span>
            ) : (
              `Generate Timetable (${selectedCourseIds.length} courses)`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
