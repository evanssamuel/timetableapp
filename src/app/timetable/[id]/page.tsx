'use client';

import { use, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useAppState } from '@/contexts/AppContext';
import { detectClashes } from '@/lib/scheduler';
import { generateTimeSlots, formatTime, COURSE_COLORS, COURSE_BORDER_COLORS } from '@/types';
import type { ScheduledClass } from '@/types';
import EditClassModal from '@/components/timetable/EditClassModal';
import TimetableGrid from '@/components/timetable/TimetableGrid';

export default function TimetableViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { state, dispatch, isLoaded } = useAppState();
  const [editingClass, setEditingClass] = useState<ScheduledClass | null>(null);
  const [viewMode, setViewMode] = useState<'department' | 'day'>('department');
  const [filterDepartment, setFilterDepartment] = useState<string>('');
  const printRef = useRef<HTMLDivElement>(null);

  const timetable = state.timetables.find((t) => t.id === id);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleExportPNG = useCallback(async () => {
    if (!printRef.current) return;
    const html2canvas = (await import('html2canvas-pro')).default;
    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });
    const link = document.createElement('a');
    link.download = `timetable-${timetable?.config.name || 'export'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, [timetable?.config.name]);

  const handleExportPDF = useCallback(async () => {
    if (!printRef.current) return;
    const html2canvas = (await import('html2canvas-pro')).default;
    const { jsPDF } = await import('jspdf');
    const canvas = await html2canvas(printRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('landscape', 'mm', 'a3');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`timetable-${timetable?.config.name || 'export'}.pdf`);
  }, [timetable?.config.name]);

  const handleUpdateClass = useCallback(
    (updatedClass: ScheduledClass) => {
      if (!timetable) return;
      const newClasses = timetable.classes.map((c) =>
        c.id === updatedClass.id ? { ...updatedClass, isManuallyPlaced: true } : c
      );
      const clashes = detectClashes(newClasses, state.courses);
      dispatch({
        type: 'UPDATE_TIMETABLE',
        payload: {
          ...timetable,
          classes: newClasses,
          clashes,
          updatedAt: new Date().toISOString(),
        },
      });
      setEditingClass(null);
    },
    [timetable, state.courses, dispatch]
  );

  const handleDeleteClass = useCallback(
    (classId: string) => {
      if (!timetable) return;
      const newClasses = timetable.classes.filter((c) => c.id !== classId);
      const clashes = detectClashes(newClasses, state.courses);
      dispatch({
        type: 'UPDATE_TIMETABLE',
        payload: {
          ...timetable,
          classes: newClasses,
          clashes,
          updatedAt: new Date().toISOString(),
        },
      });
      setEditingClass(null);
    },
    [timetable, state.courses, dispatch]
  );

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  if (!timetable) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Timetable not found</h2>
        <Link href="/timetable" className="text-indigo-600 hover:underline text-sm mt-2 inline-block">
          Back to timetables
        </Link>
      </div>
    );
  }

  const config = timetable.config;
  const timeSlots = generateTimeSlots(config);

  const relevantDeptIds = Array.from(
    new Set(timetable.classes.flatMap((c) => c.departmentIds))
  );

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{config.name}</h1>
          <p className="text-sm text-gray-500">
            {config.semester} &middot; {config.academicYear} &middot; {config.level} Level
          </p>
          {timetable.clashes.length > 0 && (
            <p className="text-sm text-red-600 font-medium mt-1">
              {timetable.clashes.length} clash(es) detected
            </p>
          )}
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setViewMode(viewMode === 'department' ? 'day' : 'department')}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
          >
            {viewMode === 'department' ? 'View by Day' : 'View by Department'}
          </button>
          <select
            value={filterDepartment}
            onChange={(e) => setFilterDepartment(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="">All Departments</option>
            {relevantDeptIds.map((dId) => {
              const dept = state.departments.find((d) => d.id === dId);
              return (
                <option key={dId} value={dId}>
                  {dept?.name ?? dId}
                </option>
              );
            })}
          </select>
          <button onClick={handlePrint}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 transition-colors">
            Print
          </button>
          <button onClick={handleExportPNG}
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 transition-colors">
            Export PNG
          </button>
          <button onClick={handleExportPDF}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors">
            Export PDF
          </button>
        </div>
      </div>

      {/* Color Legend */}
      <div className="flex gap-4 mb-4 print:mb-2">
        {Object.entries(COURSE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2">
            <div
              className="w-5 h-5 rounded border-2"
              style={{
                backgroundColor: color,
                borderColor: COURSE_BORDER_COLORS[type],
              }}
            />
            <span className="text-xs text-gray-600 capitalize">
              {type.replace('_', ' ')}
            </span>
          </div>
        ))}
      </div>

      {/* Timetable Grid */}
      <div ref={printRef} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto print:shadow-none print:border-none">
        <TimetableGrid
          timetable={timetable}
          timeSlots={timeSlots}
          config={config}
          courses={state.courses}
          departments={state.departments}
          venues={state.venues}
          lecturers={state.lecturers}
          viewMode={viewMode}
          filterDepartment={filterDepartment}
          onEditClass={setEditingClass}
          clashClassIds={new Set(timetable.clashes.flatMap((c) => c.classIds))}
        />
      </div>

      {/* Clashes Panel */}
      {timetable.clashes.length > 0 && (
        <div className="mt-6 bg-red-50 rounded-xl border border-red-200 p-6 print:hidden">
          <h3 className="font-semibold text-red-900 mb-3">
            Clashes Detected ({timetable.clashes.length})
          </h3>
          <div className="space-y-2">
            {timetable.clashes.map((clash, idx) => (
              <div key={idx} className="p-3 bg-white rounded-lg border border-red-100 text-sm">
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mr-2 ${
                  clash.type === 'lecturer' ? 'bg-orange-100 text-orange-800' :
                  clash.type === 'venue' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {clash.type}
                </span>
                <span className="text-gray-700">{clash.description}</span>
                <span className="text-gray-400 ml-2">({clash.day} at {formatTime(clash.time)})</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingClass && (
        <EditClassModal
          scheduledClass={editingClass}
          config={config}
          courses={state.courses}
          venues={state.venues}
          lecturers={state.lecturers}
          onSave={handleUpdateClass}
          onDelete={handleDeleteClass}
          onClose={() => setEditingClass(null)}
        />
      )}
    </div>
  );
}
