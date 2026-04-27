'use client';

import type {
  GeneratedTimetable,
  TimetableConfig,
  Course,
  Department,
  Venue,
  Lecturer,
  ScheduledClass,
  Day,
} from '@/types';
import { formatTime, COURSE_COLORS, COURSE_BORDER_COLORS } from '@/types';

interface TimetableGridProps {
  timetable: GeneratedTimetable;
  timeSlots: string[];
  config: TimetableConfig;
  courses: Course[];
  departments: Department[];
  venues: Venue[];
  lecturers: Lecturer[];
  viewMode: 'department' | 'day';
  filterDepartment: string;
  onEditClass: (sc: ScheduledClass) => void;
  clashClassIds: Set<string>;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export default function TimetableGrid({
  timetable,
  timeSlots,
  config,
  courses,
  departments,
  venues,
  onEditClass,
  clashClassIds,
  filterDepartment,
}: TimetableGridProps) {
  const getCourseName = (courseId: string) =>
    courses.find((c) => c.id === courseId)?.code ?? '?';

  const getCourseType = (courseId: string) =>
    courses.find((c) => c.id === courseId)?.type ?? 'departmental';

  const getVenueName = (venueId: string) =>
    venues.find((v) => v.id === venueId)?.name ?? '?';

  const getDeptName = (deptId: string) =>
    departments.find((d) => d.id === deptId)?.name ?? '?';

  const isRecess = (time: string) => {
    const t = timeToMinutes(time);
    const rStart = timeToMinutes(config.recessStart);
    const rEnd = timeToMinutes(config.recessEnd);
    return t >= rStart && t < rEnd;
  };

  const isBlocked = (day: Day, time: string) => {
    const t = timeToMinutes(time);
    return config.blockedSlots.some((slot) => {
      if (slot.day !== day) return false;
      const sStart = timeToMinutes(slot.startTime);
      const sEnd = timeToMinutes(slot.endTime);
      return t >= sStart && t < sEnd;
    });
  };

  const getBlockedLabel = (day: Day, time: string) => {
    const t = timeToMinutes(time);
    const slot = config.blockedSlots.find((slot) => {
      if (slot.day !== day) return false;
      const sStart = timeToMinutes(slot.startTime);
      const sEnd = timeToMinutes(slot.endTime);
      return t >= sStart && t < sEnd;
    });
    return slot?.label ?? '';
  };

  const getClassesForCell = (
    day: Day,
    time: string,
    deptId?: string
  ): ScheduledClass[] => {
    const t = timeToMinutes(time);
    return timetable.classes.filter((sc) => {
      if (sc.day !== day) return false;
      const scStart = timeToMinutes(sc.startTime);
      const scEnd = timeToMinutes(sc.endTime);
      if (t < scStart || t >= scEnd) return false;
      if (deptId && !sc.departmentIds.includes(deptId)) return false;
      if (filterDepartment && !sc.departmentIds.includes(filterDepartment))
        return false;
      return true;
    });
  };

  const relevantDeptIds = filterDepartment
    ? [filterDepartment]
    : Array.from(new Set(timetable.classes.flatMap((c) => c.departmentIds)));

  // Rendered by department rows (matching the sample timetable format)
  return (
    <div className="min-w-[900px]">
      {/* Title Header */}
      <div className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white p-4 text-center print:bg-indigo-700">
        <h2 className="text-xl font-bold">{config.name}</h2>
        <p className="text-sm text-indigo-200">
          {config.semester} &middot; {config.academicYear} &middot; {config.level} Level
        </p>
      </div>

      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-800 text-white">
            <th className="border border-gray-600 px-3 py-3 text-xs font-semibold text-left w-36">
              Department
            </th>
            <th className="border border-gray-600 px-3 py-3 text-xs font-semibold text-left w-24">
              Day
            </th>
            {timeSlots.map((slot) => {
              const nextSlotMinutes =
                timeToMinutes(slot) + config.slotDuration;
              const endTime = `${Math.floor(nextSlotMinutes / 60)
                .toString()
                .padStart(2, '0')}:${(nextSlotMinutes % 60)
                .toString()
                .padStart(2, '0')}`;
              const recessSlot = isRecess(slot);
              return (
                <th
                  key={slot}
                  className={`border border-gray-600 px-2 py-3 text-xs font-semibold text-center ${
                    recessSlot ? 'bg-gray-600' : ''
                  }`}
                >
                  {recessSlot ? (
                    <span className="text-gray-300">Recess</span>
                  ) : (
                    <>
                      <div>{formatTime(slot)}</div>
                      <div className="text-gray-400 font-normal">–</div>
                      <div>{formatTime(endTime)}</div>
                    </>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {config.activeDays.map((day, dayIdx) => (
            <>
              {relevantDeptIds.map((deptId, deptIdx) => (
                <tr
                  key={`${day}-${deptId}`}
                  className={`${
                    dayIdx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  } hover:bg-indigo-50/30 transition-colors`}
                >
                  {deptIdx === 0 ? null : null}
                  <td className="border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700">
                    {getDeptName(deptId)}
                  </td>
                  {deptIdx === 0 ? (
                    <td
                      className="border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-900 bg-gray-100"
                      rowSpan={relevantDeptIds.length}
                    >
                      {day}
                    </td>
                  ) : null}
                  {timeSlots.map((slot) => {
                    if (isRecess(slot)) {
                      if (deptIdx === 0) {
                        return (
                          <td
                            key={slot}
                            className="border border-gray-200 bg-gray-100 text-center text-xs text-gray-400 font-medium"
                            rowSpan={relevantDeptIds.length}
                          >
                            <div className="writing-vertical">Recess</div>
                          </td>
                        );
                      }
                      return null;
                    }

                    if (isBlocked(day, slot)) {
                      if (deptIdx === 0) {
                        return (
                          <td
                            key={slot}
                            className="border border-gray-200 bg-amber-50 text-center text-xs text-amber-700 font-medium p-1"
                            rowSpan={relevantDeptIds.length}
                          >
                            {getBlockedLabel(day, slot)}
                          </td>
                        );
                      }
                      return null;
                    }

                    const classes = getClassesForCell(day, slot, deptId);

                    return (
                      <td
                        key={slot}
                        className="border border-gray-200 p-0.5 align-top"
                      >
                        {classes.map((sc) => {
                          const courseType = getCourseType(sc.courseId);
                          const hasClash = clashClassIds.has(sc.id);
                          return (
                            <button
                              key={sc.id}
                              onClick={() => onEditClass(sc)}
                              className={`w-full text-left p-1.5 rounded text-xs cursor-pointer transition-all hover:opacity-80 print:hover:opacity-100 ${
                                hasClash
                                  ? 'ring-2 ring-red-500 ring-offset-1'
                                  : ''
                              }`}
                              style={{
                                backgroundColor:
                                  COURSE_COLORS[courseType] ?? '#f3f4f6',
                                borderLeft: `3px solid ${
                                  COURSE_BORDER_COLORS[courseType] ?? '#9ca3af'
                                }`,
                              }}
                            >
                              <div className="font-bold text-gray-900 leading-tight">
                                {getCourseName(sc.courseId)}
                              </div>
                              <div className="text-gray-500 text-[10px] leading-tight">
                                ({getVenueName(sc.venueId)})
                              </div>
                            </button>
                          );
                        })}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {/* Empty separator row between days */}
              {dayIdx < config.activeDays.length - 1 && (
                <tr key={`sep-${day}`}>
                  <td
                    colSpan={timeSlots.length + 2}
                    className="h-1 bg-gray-300"
                  />
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
