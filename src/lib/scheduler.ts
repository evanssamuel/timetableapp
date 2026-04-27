import { v4 as uuidv4 } from 'uuid';
import type {
  Course,
  Lecturer,
  Venue,
  TimetableConfig,
  ScheduledClass,
  GeneratedTimetable,
  Clash,
  Day,
} from '@/types';

interface SchedulerInput {
  courses: Course[];
  lecturers: Lecturer[];
  venues: Venue[];
  config: TimetableConfig;
  existingClasses?: ScheduledClass[];
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

function timesOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
}

function isInRecess(
  startTime: string,
  endTime: string,
  config: TimetableConfig
): boolean {
  return timesOverlap(startTime, endTime, config.recessStart, config.recessEnd);
}

function isBlocked(
  day: Day,
  startTime: string,
  endTime: string,
  config: TimetableConfig
): boolean {
  return config.blockedSlots.some(
    (slot) =>
      slot.day === day && timesOverlap(startTime, endTime, slot.startTime, slot.endTime)
  );
}

function getAvailableTimeSlots(
  config: TimetableConfig,
  durationMinutes: number
): { day: Day; startTime: string; endTime: string }[] {
  const slots: { day: Day; startTime: string; endTime: string }[] = [];
  const dayStart = timeToMinutes(config.startTime);
  const dayEnd = timeToMinutes(config.endTime);

  for (const day of config.activeDays) {
    let current = dayStart;
    while (current + durationMinutes <= dayEnd) {
      const startTime = minutesToTime(current);
      const endTime = minutesToTime(current + durationMinutes);

      if (
        !isInRecess(startTime, endTime, config) &&
        !isBlocked(day, startTime, endTime, config)
      ) {
        slots.push({ day, startTime, endTime });
      }
      current += config.slotDuration;
    }
  }

  return slots;
}

function hasConflict(
  newClass: {
    lecturerId: string;
    venueId: string;
    day: Day;
    startTime: string;
    endTime: string;
    departmentIds: string[];
  },
  existingClasses: ScheduledClass[],
  courses: Course[]
): boolean {
  for (const existing of existingClasses) {
    if (existing.day !== newClass.day) continue;
    if (!timesOverlap(newClass.startTime, newClass.endTime, existing.startTime, existing.endTime))
      continue;

    // Lecturer clash
    if (newClass.lecturerId === existing.lecturerId) return true;

    // Venue clash
    if (newClass.venueId === existing.venueId) return true;

    // Department clash - students in same department can't have two classes
    const existingCourse = courses.find((c) => c.id === existing.courseId);
    if (existingCourse) {
      const hasSharedDept = newClass.departmentIds.some((d) =>
        existingCourse.departmentIds.includes(d)
      );
      if (hasSharedDept) return true;
    }
  }

  return false;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function detectClashes(
  classes: ScheduledClass[],
  courses: Course[]
): Clash[] {
  const clashes: Clash[] = [];

  for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
      const a = classes[i];
      const b = classes[j];

      if (a.day !== b.day) continue;
      if (!timesOverlap(a.startTime, a.endTime, b.startTime, b.endTime)) continue;

      // Lecturer clash
      if (a.lecturerId === b.lecturerId) {
        const lecturer = a.lecturerId;
        clashes.push({
          type: 'lecturer',
          description: `Lecturer ${lecturer} has two classes at the same time`,
          classIds: [a.id, b.id],
          day: a.day,
          time: a.startTime,
        });
      }

      // Venue clash
      if (a.venueId === b.venueId) {
        clashes.push({
          type: 'venue',
          description: `Venue is double-booked`,
          classIds: [a.id, b.id],
          day: a.day,
          time: a.startTime,
        });
      }

      // Department clash
      const courseA = courses.find((c) => c.id === a.courseId);
      const courseB = courses.find((c) => c.id === b.courseId);
      if (courseA && courseB) {
        const shared = courseA.departmentIds.filter((d) =>
          courseB.departmentIds.includes(d)
        );
        if (shared.length > 0) {
          clashes.push({
            type: 'department',
            description: `Students in shared department(s) have conflicting classes`,
            classIds: [a.id, b.id],
            day: a.day,
            time: a.startTime,
          });
        }
      }
    }
  }

  return clashes;
}

export function generateTimetable(input: SchedulerInput): GeneratedTimetable {
  const { courses, lecturers, venues, config, existingClasses = [] } = input;
  const scheduled: ScheduledClass[] = [...existingClasses];

  // Sort courses by constraints (more constrained first)
  const sortedCourses = [...courses].sort((a, b) => {
    const lecA = lecturers.find((l) => l.id === a.lecturerId);
    const lecB = lecturers.find((l) => l.id === b.lecturerId);
    const availA = lecA ? lecA.availableDays.length : 5;
    const availB = lecB ? lecB.availableDays.length : 5;

    // More departments = more constrained
    const deptDiff = b.departmentIds.length - a.departmentIds.length;
    if (deptDiff !== 0) return deptDiff;

    // Fewer available days = more constrained
    return availA - availB;
  });

  for (const course of sortedCourses) {
    // Skip if already scheduled (from existing classes)
    if (scheduled.some((s) => s.courseId === course.id)) continue;

    const lecturer = lecturers.find((l) => l.id === course.lecturerId);
    const lecturerDays = lecturer ? lecturer.availableDays : config.activeDays;

    // Calculate how many slot units this course needs
    const slotsNeeded = Math.ceil(course.hoursPerWeek / (config.slotDuration / 60));
    // Group into sessions (2 consecutive slots typically)
    const slotsPerSession = Math.min(2, slotsNeeded);
    const sessionDuration = slotsPerSession * config.slotDuration;
    const numSessions = Math.ceil(slotsNeeded / slotsPerSession);

    // Get all possible time slots
    const allSlots = getAvailableTimeSlots(config, sessionDuration);

    // Filter by lecturer availability
    const validSlots = allSlots.filter((slot) => lecturerDays.includes(slot.day));

    // Shuffle for randomization
    const randomizedSlots = shuffleArray(validSlots);

    let sessionsPlaced = 0;
    const usedDays = new Set<Day>();

    for (const slot of randomizedSlots) {
      if (sessionsPlaced >= numSessions) break;

      // Prefer spreading across different days
      if (usedDays.has(slot.day) && sessionsPlaced < numSessions - 1) continue;

      // Find a suitable venue
      const preferredVenue = venues.find((v) => v.id === course.preferredVenueId);
      const venueOrder = preferredVenue
        ? [preferredVenue, ...venues.filter((v) => v.id !== preferredVenue.id)]
        : shuffleArray(venues);

      let placed = false;
      for (const venue of venueOrder) {
        const newClass: Omit<ScheduledClass, 'id' | 'color'> = {
          courseId: course.id,
          lecturerId: course.lecturerId,
          venueId: venue.id,
          day: slot.day,
          startTime: slot.startTime,
          endTime: slot.endTime,
          departmentIds: course.departmentIds,
          isManuallyPlaced: false,
        };

        if (!hasConflict(newClass, scheduled, courses)) {
          scheduled.push({
            ...newClass,
            id: uuidv4(),
          });
          usedDays.add(slot.day);
          sessionsPlaced++;
          placed = true;
          break;
        }
      }

      // If preferred day & venue failed, try any combination
      if (!placed && usedDays.has(slot.day)) {
        for (const venue of venueOrder) {
          const newClass: Omit<ScheduledClass, 'id' | 'color'> = {
            courseId: course.id,
            lecturerId: course.lecturerId,
            venueId: venue.id,
            day: slot.day,
            startTime: slot.startTime,
            endTime: slot.endTime,
            departmentIds: course.departmentIds,
            isManuallyPlaced: false,
          };

          if (!hasConflict(newClass, scheduled, courses)) {
            scheduled.push({
              ...newClass,
              id: uuidv4(),
            });
            sessionsPlaced++;
            break;
          }
        }
      }
    }
  }

  const clashes = detectClashes(scheduled, courses);

  return {
    id: uuidv4(),
    configId: config.id,
    config,
    classes: scheduled,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    clashes,
  };
}
