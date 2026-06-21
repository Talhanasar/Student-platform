"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from 'react';
import type { University, PrepCourse, Module, UpdateFeed } from '@prisma/client';

interface DashboardData {
  universities: University[];
  prepCourses: PrepCourse[];
  modules: Module[];
  updates: UpdateFeed[];
}

export default function StudentDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        setLoading(true);
        const response = await Promise.all([
          fetch('/api/universities'),
          fetch('/api/prep-courses'),
          fetch('/api/modules'),
          fetch('/api/updates'),
        ]);

        if (!response.every(res => res.ok)) {
          throw new Error('Failed to fetch dashboard data');
        }

        const [universitiesRes, prepCoursesRes, modulesRes, updatesRes] = await Promise.all([
          response[0].json(),
          response[1].json(),
          response[2].json(),
          response[3].json(),
        ]);

        setData({
          universities: universitiesRes.universities,
          prepCourses: prepCoursesRes.prepCourses,
          modules: modulesRes.modules,
          updates: updatesRes.updates,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading student dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center max-w-md">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-red-800 mb-2">Error Loading Dashboard</h2>
              <p className="text-red-600 mb-4">{error}</p>
              <button 
                onClick={() => window.location.reload()}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Group modules by prep course for easier display.
  // `data?.modules ?? []` keeps modulesByPrepCourse typed as Record<...> rather than
  // Record<...> | undefined, so the JSX can index it without optional chaining.
  const modulesByPrepCourse = (data?.modules ?? []).reduce((acc, module) => {
    if (!acc[module.prepCourseId]) {
      acc[module.prepCourseId] = [];
    }
    acc[module.prepCourseId].push(module);
    return acc;
  }, {} as Record<string, Module[]>);

  // Get prep courses with their universities
  const prepCoursesWithUniversities = data?.prepCourses.map(course => {
    const university = data.universities.find(u => u.id === course.universityId);
    return { ...course, university };
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Student Dashboard
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Explore universities and IELTS preparation courses worldwide
          </p>
        </header>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Universities Section */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                🏫 Universities
              </h2>
              <div className="space-y-4">
                {data?.universities.map((university) => (
                  <div key={university.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      {university.name}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                      📍 {university.city}, {university.country}
                    </p>
                    {university.website && (
                      <a 
                        href={university.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Visit Website
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Updates Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                📰 Latest Updates
              </h2>
              <div className="space-y-4">
                {data?.updates.map((update) => (
                  <div key={update.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      {update.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {update.summary}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
                      <span>{update.source}</span>
                      <span>{new Date(update.publishedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Prep Courses and Modules Section */}
          <div className="lg:col-span-2">
            {/* Prep Courses Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
                📚 Preparation Courses
              </h2>
              <div className="space-y-6">
                {prepCoursesWithUniversities?.map((course) => (
                  <div key={course.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                          {course.name}
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          🏫 {course.university?.name}
                        </p>
                        {course.description && (
                          <p className="text-gray-700 dark:text-gray-300">
                            {course.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Modules for this prep course */}
                    {modulesByPrepCourse[course.id] && modulesByPrepCourse[course.id].length > 0 && (
                      <div className="mt-6">
                        <h4 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                          📖 Course Modules ({modulesByPrepCourse[course.id].length})
                        </h4>
                        <div className="grid gap-4">
                          {modulesByPrepCourse[course.id]
                            .sort((a, b) => a.order - b.order)
                            .map((module) => (
                              <div key={module.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-medium text-gray-900 dark:text-white">
                                    Module {module.order}: {module.title}
                                  </h5>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                  {module.content}
                                </p>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}