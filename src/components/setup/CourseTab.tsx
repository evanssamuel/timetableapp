'use client';

import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppState } from '@/contexts/AppContext';
import type { Course } from '@/types';

export default function CourseTab() {
  const { state, dispatch } = useAppState();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [creditUnits, setCreditUnits] = useState('3');
  const [level, setLevel] = useState('100');
  const [lecturerId, setLecturerId] = useState('');
  const [coordinatorId, setCoordinatorId] = useState('');
  const [selectedDepts, setSelectedDepts] = useState<string[]>([]);
  const [preferredVenueId, setPreferredVenueId] = useState('');
  const [hoursPerWeek, setHoursPerWeek] = useState('2');
  const [courseType, setCourseType] = useState<Course['type']>('departmental');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Edit state
  const [editCode, setEditCode] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editCredits, setEditCredits] = useState('');
  const [editLevel, setEditLevel] = useState('');
  const [editLecturerId, setEditLecturerId] = useState('');
  const [editCoordinatorId, setEditCoordinatorId] = useState('');
  const [editDepts, setEditDepts] = useState<string[]>([]);
  const [editVenueId, setEditVenueId] = useState('');
  const [editHours, setEditHours] = useState('');
  const [editCourseType, setEditCourseType] = useState<Course['type']>('departmental');

  const toggleDept = (deptId: string, isEdit: boolean) => {
    if (isEdit) {
      setEditDepts((prev) =>
        prev.includes(deptId) ? prev.filter((d) => d !== deptId) : [...prev, deptId]
      );
    } else {
      setSelectedDepts((prev) =>
        prev.includes(deptId) ? prev.filter((d) => d !== deptId) : [...prev, deptId]
      );
    }
  };

  const handleAdd = () => {
    if (!code.trim() || !title.trim() || !lecturerId || selectedDepts.length === 0) return;
    const course: Course = {
      id: uuidv4(),
      code: code.trim().toUpperCase(),
      title: title.trim(),
      creditUnits: parseInt(creditUnits) || 3,
      departmentIds: selectedDepts,
      lecturerId,
      coordinatorId: coordinatorId || lecturerId,
      preferredVenueId: preferredVenueId || undefined,
      hoursPerWeek: parseInt(hoursPerWeek) || 2,
      level,
      type: courseType,
    };
    dispatch({ type: 'ADD_COURSE', payload: course });
    setCode('');
    setTitle('');
    setSelectedDepts([]);
  };

  const handleUpdate = (id: string) => {
    if (!editCode.trim() || !editTitle.trim()) return;
    dispatch({
      type: 'UPDATE_COURSE',
      payload: {
        id,
        code: editCode.trim().toUpperCase(),
        title: editTitle.trim(),
        creditUnits: parseInt(editCredits) || 3,
        departmentIds: editDepts,
        lecturerId: editLecturerId,
        coordinatorId: editCoordinatorId || editLecturerId,
        preferredVenueId: editVenueId || undefined,
        hoursPerWeek: parseInt(editHours) || 2,
        level: editLevel,
        type: editCourseType,
      },
    });
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this course?')) {
      dispatch({ type: 'DELETE_COURSE', payload: id });
    }
  };

  const getLecturerName = (id: string) => {
    const l = state.lecturers.find((l) => l.id === id);
    return l ? `${l.title} ${l.name}` : 'Unknown';
  };

  const getDeptName = (id: string) =>
    state.departments.find((d) => d.id === id)?.name ?? 'Unknown';

  const levels = ['100', '200', '300', '400', '500', '600'];
  const courseTypes: { value: Course['type']; label: string }[] = [
    { value: 'departmental', label: 'Departmental' },
    { value: 'faculty_wide', label: 'Faculty-Wide' },
    { value: 'cross_department', label: 'Cross-Department' },
  ];

  const typeColors: Record<Course['type'], string> = {
    departmental: 'bg-green-100 text-green-800',
    faculty_wide: 'bg-blue-100 text-blue-800',
    cross_department: 'bg-orange-100 text-orange-800',
  };

  if (state.lecturers.length === 0 || state.departments.length === 0) {
    return (
      <div className="text-center py-8 text-gray-400">
        <p>Please add lecturers and departments first.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Course Code (e.g. CSC 301)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <input
            type="text"
            placeholder="Course Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="col-span-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Credits</label>
            <input
              type="number"
              value={creditUnits}
              onChange={(e) => setCreditUnits(e.target.value)}
              min="1"
              max="6"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {levels.map((l) => (
                <option key={l} value={l}>
                  {l} Level
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Hrs/Week
            </label>
            <input
              type="number"
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(e.target.value)}
              min="1"
              max="8"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Type</label>
            <select
              value={courseType}
              onChange={(e) => setCourseType(e.target.value as Course['type'])}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {courseTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Venue</label>
            <select
              value={preferredVenueId}
              onChange={(e) => setPreferredVenueId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Any</option>
              {state.venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Lecturer
            </label>
            <select
              value={lecturerId}
              onChange={(e) => setLecturerId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Select Lecturer</option>
              {state.lecturers.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title} {l.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">
              Coordinator
            </label>
            <select
              value={coordinatorId}
              onChange={(e) => setCoordinatorId(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Same as Lecturer</option>
              {state.lecturers.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title} {l.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-2">
            Departments taking this course:
          </label>
          <div className="flex gap-2 flex-wrap">
            {state.departments.map((dept) => (
              <button
                key={dept.id}
                onClick={() => toggleDept(dept.id, false)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  selectedDepts.includes(dept.id)
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                }`}
              >
                {dept.name}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={handleAdd}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Add Course
        </button>
      </div>

      {state.courses.length === 0 ? (
        <p className="text-gray-400 text-center py-8">
          No courses added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {state.courses.map((course) => (
            <div
              key={course.id}
              className="p-4 bg-gray-50 rounded-lg"
            >
              {editingId === course.id ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editCode}
                      onChange={(e) => setEditCode(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                      placeholder="Code"
                    />
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="col-span-2 rounded border border-gray-300 px-3 py-1.5 text-sm"
                      placeholder="Title"
                    />
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    <input
                      type="number"
                      value={editCredits}
                      onChange={(e) => setEditCredits(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                      min="1"
                    />
                    <select
                      value={editLevel}
                      onChange={(e) => setEditLevel(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      {levels.map((l) => (
                        <option key={l} value={l}>
                          {l}L
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={editHours}
                      onChange={(e) => setEditHours(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                      min="1"
                    />
                    <select
                      value={editCourseType}
                      onChange={(e) =>
                        setEditCourseType(e.target.value as Course['type'])
                      }
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      {courseTypes.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editVenueId}
                      onChange={(e) => setEditVenueId(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      <option value="">Any</option>
                      {state.venues.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={editLecturerId}
                      onChange={(e) => setEditLecturerId(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      {state.lecturers.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title} {l.name}
                        </option>
                      ))}
                    </select>
                    <select
                      value={editCoordinatorId}
                      onChange={(e) => setEditCoordinatorId(e.target.value)}
                      className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                    >
                      {state.lecturers.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.title} {l.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex gap-2 flex-wrap items-center">
                    {state.departments.map((dept) => (
                      <button
                        key={dept.id}
                        onClick={() => toggleDept(dept.id, true)}
                        className={`px-2 py-1 rounded text-xs ${
                          editDepts.includes(dept.id)
                            ? 'bg-indigo-600 text-white'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {dept.name}
                      </button>
                    ))}
                    <button
                      onClick={() => handleUpdate(course.id)}
                      className="text-sm text-green-600 font-medium ml-2"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="text-sm text-gray-500"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-gray-900">{course.code}</p>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${typeColors[course.type]}`}
                      >
                        {course.type.replace('_', ' ')}
                      </span>
                      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                        {course.level}L
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mt-0.5">
                      {course.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {getLecturerName(course.lecturerId)} &middot;{' '}
                      {course.creditUnits} credits &middot;{' '}
                      {course.hoursPerWeek} hrs/week
                    </p>
                    <div className="flex gap-1 mt-1">
                      {course.departmentIds.map((dId) => (
                        <span
                          key={dId}
                          className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded"
                        >
                          {getDeptName(dId)}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setEditingId(course.id);
                        setEditCode(course.code);
                        setEditTitle(course.title);
                        setEditCredits(course.creditUnits.toString());
                        setEditLevel(course.level);
                        setEditLecturerId(course.lecturerId);
                        setEditCoordinatorId(course.coordinatorId);
                        setEditDepts([...course.departmentIds]);
                        setEditVenueId(course.preferredVenueId ?? '');
                        setEditHours(course.hoursPerWeek.toString());
                        setEditCourseType(course.type);
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-800"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="text-sm text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
