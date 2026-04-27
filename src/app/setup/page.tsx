'use client';

import { useState } from 'react';
import { useAppState } from '@/contexts/AppContext';
import FacultyTab from '@/components/setup/FacultyTab';
import DepartmentTab from '@/components/setup/DepartmentTab';
import VenueTab from '@/components/setup/VenueTab';
import LecturerTab from '@/components/setup/LecturerTab';
import CourseTab from '@/components/setup/CourseTab';
import ImportExport from '@/components/setup/ImportExport';

const tabs = [
  { id: 'faculties', label: 'Faculties' },
  { id: 'departments', label: 'Departments' },
  { id: 'venues', label: 'Venues' },
  { id: 'lecturers', label: 'Lecturers' },
  { id: 'courses', label: 'Courses' },
  { id: 'import', label: 'Import / Export' },
];

export default function SetupPage() {
  const [activeTab, setActiveTab] = useState('faculties');
  const { isLoaded } = useAppState();

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Setup Data</h1>
        <p className="text-gray-500 mt-1">
          Configure faculties, departments, venues, lecturers, and courses
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200">
          <nav className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="p-6">
          {activeTab === 'faculties' && <FacultyTab />}
          {activeTab === 'departments' && <DepartmentTab />}
          {activeTab === 'venues' && <VenueTab />}
          {activeTab === 'lecturers' && <LecturerTab />}
          {activeTab === 'courses' && <CourseTab />}
          {activeTab === 'import' && <ImportExport />}
        </div>
      </div>
    </div>
  );
}
