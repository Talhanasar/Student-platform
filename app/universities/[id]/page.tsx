import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

// /universities/[id] — University detail.
//
// Server Component. If the id doesn't match a row, call notFound() so Next.js
// renders the 404 page instead of crashing. We also short-circuit with
// notFound() when the path segment isn't even a UUID-shaped string — that
// avoids a wasted DB roundtrip and ensures a clean 404 for /universities/abc.

type Params = Promise<{ id: string }>;

// Lightweight UUID shape check. Not a strict validator, but enough to reject
// obviously-invalid ids (e.g. empty string, weird chars) before hitting Prisma.
const UUID_LIKE = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  if (!UUID_LIKE.test(id)) return { title: 'University not found' };
  const u = await prisma.university.findUnique({
    where: { id },
    select: { name: true },
  });
  return {
    title: u ? `${u.name} — University & IELTS Prep Hub` : 'University not found',
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;

  if (!UUID_LIKE.test(id)) {
    notFound();
  }

  const university = await prisma.university.findUnique({
    where: { id },
    include: {
      prepCourses: {
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { modules: true } },
        },
      },
    },
  });

  if (!university) {
    notFound();
  }

  return (
    <div className="container-main py-10">
      <nav className="mb-6 text-sm">
        <Link
          href="/universities"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          &larr; All universities
        </Link>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {university.name}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-3">
          {university.city}, {university.country}
        </p>
        {university.website && (
          <a
            href={university.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Visit website &rarr;
          </a>
        )}
        {university.description && (
          <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-3xl">
            {university.description}
          </p>
        )}
      </header>

      <section>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
          Preparation Courses
        </h2>
        {university.prepCourses.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No preparation courses available for this university yet.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {university.prepCourses.map((course) => (
              <li key={course.id}>
                <Link
                  href={`/prep-courses/${course.id}`}
                  className="block rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
                >
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                    {course.name}
                  </h3>
                  {course.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                      {course.description}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    {course._count.modules}{' '}
                    {course._count.modules === 1 ? 'module' : 'modules'}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
