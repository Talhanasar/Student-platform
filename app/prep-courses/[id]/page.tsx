import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

// /prep-courses/[id] — Prep course detail.
//
// Shows the course description, the university it belongs to, and the ordered
// modules. Module content is `@db.Text` so it can be long — we render it as
// paragraphs (split on blank lines) to keep it readable without an HTML parser.

type Params = Promise<{ id: string }>;

const UUID_LIKE = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Params }) {
  const { id } = await params;
  if (!UUID_LIKE.test(id)) return { title: 'Course not found' };
  const c = await prisma.prepCourse.findUnique({
    where: { id },
    select: { name: true },
  });
  return {
    title: c ? `${c.name} — Prep Course` : 'Course not found',
  };
}

// Split long content into paragraphs on blank lines. Whitespace inside a
// paragraph is preserved as-is. Falls back to the raw string if no blank
// lines exist (single-paragraph content).
function paragraphs(content: string): string[] {
  return content
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}

export default async function PrepCourseDetailPage({
  params,
}: {
  params: Params;
}) {
  const { id } = await params;

  if (!UUID_LIKE.test(id)) {
    notFound();
  }

  const course = await prisma.prepCourse.findUnique({
    where: { id },
    include: {
      university: true,
      modules: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!course) {
    notFound();
  }

  return (
    <div className="container-main py-10">
      <nav className="mb-6 text-sm flex items-center gap-2 flex-wrap">
        <Link
          href="/universities"
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          Universities
        </Link>
        <span className="text-gray-400">/</span>
        <Link
          href={`/universities/${course.university.id}`}
          className="text-blue-600 dark:text-blue-400 hover:underline"
        >
          {course.university.name}
        </Link>
      </nav>

      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {course.name}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {course.university.name} &middot; {course.university.city},{' '}
          {course.university.country}
        </p>
        {course.description && (
          <p className="mt-4 text-gray-700 dark:text-gray-300 max-w-3xl whitespace-pre-line">
            {course.description}
          </p>
        )}
      </header>

      <section>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Course Modules ({course.modules.length})
        </h2>
        {course.modules.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400">
            No modules published yet.
          </p>
        ) : (
          <ol className="space-y-6">
            {course.modules.map((m) => (
              <li
                key={m.id}
                className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6"
              >
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Module {m.order}: {m.title}
                </h3>
                <div className="prose-sm text-gray-700 dark:text-gray-300 space-y-3">
                  {paragraphs(m.content).map((p, i) => (
                    <p key={i} className="whitespace-pre-line">
                      {p}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
