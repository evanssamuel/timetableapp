export interface Faculty {
  id: string;
  name: string;
  departments: Department[];
}

export interface Department {
  id: string;
  name: string;
  facultyId: string;
}

export interface Venue {
  id: string;
  name: string;
  capacity: number;
  type: 'lecture_hall' | 'lab' | 'auditorium';
}

export interface Lecturer {
  id: string;
  name: string;
  title: string;
  availableDays: Day[];
  maxHoursPerDay: number;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  creditUnits: number;
  departmentIds: string[];
  lecturerId: string;
  coordinatorId: string;
  preferredVenueId?: string;
  hoursPerWeek: number;
  level: string;
  type: 'departmental' | 'faculty_wide' | 'cross_department';
}

export type Day = 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';

export const ALL_DAYS: Day[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface TimeSlot {
  startHour: number;
  startMinute: number;
  endHour: number;
  endMinute: number;
}

export interface TimetableConfig {
  id: string;
  name: string;
  semester: string;
  academicYear: string;
  facultyId: string;
  level: string;
  startTime: string; // "09:00"
  endTime: string;   // "16:00"
  slotDuration: number; // minutes per slot (e.g. 60)
  recessStart: string; // "13:00"
  recessEnd: string;   // "14:00"
  activeDays: Day[];
  blockedSlots: BlockedSlot[];
}

export interface BlockedSlot {
  day: Day;
  startTime: string;
  endTime: string;
  label: string; // e.g. "Sports and Club Activities"
}

export interface ScheduledClass {
  id: string;
  courseId: string;
  lecturerId: string;
  venueId: string;
  day: Day;
  startTime: string; // "09:00"
  endTime: string;   // "11:00"
  departmentIds: string[];
  isManuallyPlaced: boolean;
  color?: string;
}

export interface GeneratedTimetable {
  id: string;
  configId: string;
  config: TimetableConfig;
  classes: ScheduledClass[];
  createdAt: string;
  updatedAt: string;
  clashes: Clash[];
}

export interface Clash {
  type: 'lecturer' | 'venue' | 'department';
  description: string;
  classIds: string[];
  day: Day;
  time: string;
}

export interface AppState {
  faculties: Faculty[];
  departments: Department[];
  venues: Venue[];
  lecturers: Lecturer[];
  courses: Course[];
  configs: TimetableConfig[];
  timetables: GeneratedTimetable[];
}

export const COURSE_COLORS: Record<string, string> = {
  departmental: '#E8F5E9',
  faculty_wide: '#E3F2FD',
  cross_department: '#FFF3E0',
};

export const COURSE_BORDER_COLORS: Record<string, string> = {
  departmental: '#4CAF50',
  faculty_wide: '#2196F3',
  cross_department: '#FF9800',
};

export function formatTime(time: string): string {
  const [hourStr, minuteStr] = time.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const ampm = hour >= 12 ? 'pm' : 'am';
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  return `${displayHour}:${minute} ${ampm}`;
}

export function generateTimeSlots(config: TimetableConfig): string[] {
  const slots: string[] = [];
  const [startH] = config.startTime.split(':').map(Number);
  const [endH] = config.endTime.split(':').map(Number);
  const duration = config.slotDuration;

  let currentMinutes = startH * 60;
  const endMinutes = endH * 60;

  while (currentMinutes < endMinutes) {
    const h = Math.floor(currentMinutes / 60);
    const m = currentMinutes % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    currentMinutes += duration;
  }

  return slots;
}
