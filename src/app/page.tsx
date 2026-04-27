'use client';

import { useAppState } from '@/contexts/AppContext';
import Link from 'next/link';

const statCards = [
  { key: 'faculties', label: 'Faculties', color: 'from-blue-500 to-blue-600', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
  { key: 'departments', label: 'Departments', color: 'from-emerald-500 to-emerald-600', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z' },
  { key: 'venues', label: 'Venues', color: 'from-purple-500 to-purple-600', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
  { key: 'lecturers', label: 'Lecturers', color: 'from-amber-500 to-amber-600', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
  { key: 'courses', label: 'Courses', color: 'from-rose-500 to-rose-600', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { key: 'timetables', label: 'Timetables', color: 'from-teal-500 to-teal-600', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
];

export default function Dashboard() {
  const { state, isLoaded } = useAppState();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">
          Overview of your timetable scheduling system
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
        {statCards.map((card) => {
          const count = state[card.key as keyof typeof state] as unknown[];
          return (
            <div
              key={card.key}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      {card.label}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">
                      {count?.length ?? 0}
                    </p>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}
                  >
                    <svg
                      className="w-6 h-6 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d={card.icon}
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Start Guide
          </h2>
          <div className="space-y-4">
            <Step
              number={1}
              title="Set Up Your Data"
              description="Add faculties, departments, venues, lecturers, and courses"
              href="/setup"
              done={state.courses.length > 0}
            />
            <Step
              number={2}
              title="Configure & Generate"
              description="Set time constraints and generate a clash-free timetable"
              href="/generate"
              done={state.timetables.length > 0}
            />
            <Step
              number={3}
              title="View & Edit"
              description="Review, adjust, print, or export your timetable"
              href="/timetable"
              done={false}
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Recent Timetables
          </h2>
          {state.timetables.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <svg
                className="w-16 h-16 mx-auto mb-4 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 6h16M4 10h16M4 14h16M4 18h16"
                />
              </svg>
              <p>No timetables generated yet</p>
              <Link
                href="/generate"
                className="text-indigo-600 hover:text-indigo-800 text-sm mt-2 inline-block"
              >
                Generate your first timetable &rarr;
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {state.timetables.slice(-5).reverse().map((tt) => (
                <Link
                  key={tt.id}
                  href={`/timetable/${tt.id}`}
                  className="block p-4 rounded-lg bg-gray-50 hover:bg-indigo-50 transition-colors border border-gray-100"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">
                        {tt.config.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {tt.classes.length} classes &middot;{' '}
                        {tt.clashes.length === 0 ? (
                          <span className="text-green-600">No clashes</span>
                        ) : (
                          <span className="text-red-600">
                            {tt.clashes.length} clash(es)
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="text-xs text-gray-400">
                      {new Date(tt.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Step({
  number,
  title,
  description,
  href,
  done,
}: {
  number: number;
  title: string;
  description: string;
  href: string;
  done: boolean;
}) {
  return (
    <Link href={href} className="flex items-start gap-4 group">
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
          done
            ? 'bg-green-100 text-green-700'
            : 'bg-indigo-100 text-indigo-700'
        }`}
      >
        {done ? (
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        ) : (
          number
        )}
      </div>
      <div>
        <p className="font-medium text-gray-900 group-hover:text-indigo-700 transition-colors">
          {title}
        </p>
        <p className="text-sm text-gray-500">{description}</p>
      </div>
    </Link>
  );
}
