import Link from 'next/link';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

// /universities — directory list.
//
// Server Component. Reads `?q=` and `?page=` directly from searchParams and
// queries Prisma (no internal API round-trip). Pagination is 20 per page.
//
// `searchParams` is async in Next.js 15+ App Router — we await it.

const PAGE_SIZE = 20;

type SearchParams = Promise<{
  q?: string | string[];
  page?: string | string[];
}>;

function readSingle(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function UniversitiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = readSingle(params.q)?.trim() ?? '';
  const pageRaw = readSingle(params.page);
  const page = Math.max(1, Number.parseInt(pageRaw ?? '1', 10) || 1);

  // Build a Prisma WHERE clause. We use `contains` with `mode: 'insensitive'`
  // for case-insensitive search across name, city, country. If the underlying
  // provider is Postgres (it is), mode: 'insensitive' compiles to ILIKE.
  const where: Prisma.UniversityWhereInput | undefined = q
    ? {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { city: { contains: q, mode: 'insensitive' } },
          { country: { contains: q, mode: 'insensitive' } },
        ],
      }
    : undefined;

  const [universities, total] = await Promise.all([
    prisma.university.findMany({
      where,
      orderBy: { name: 'asc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        _count: { select: { prepCourses: true } },
      },
    }),
    prisma.university.count({ where }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Build prev/next hrefs preserving the q param.
  function pageHref(target: number): string {
    const sp = new URLSearchParams();
    if (q) sp.set('q', q);
    if (target > 1) sp.set('page', String(target));
    const qs = sp.toString();
    return qs ? `/universities?${qs}` : '/universities';
  }

  return (
    <div className="container-main py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Universities
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {total} {total === 1 ? 'university' : 'universities'}
          {q ? (
            <>
              {' '}matching <span className="font-semibold">&ldquo;{q}&rdquo;</span>
            </>
          ) : null}
        </p>
      </header>

      {/* Search form — GET so it updates the URL and refreshes server data. */}
      <form
        action="/universities"
        method="get"
        role="search"
        className="mb-8 flex gap-2 max-w-xl"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Filter by name, city, or country..."
          className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-5 py-2 text-white font-medium hover:bg-blue-700 transition-colors"
        >
          Search
        </button>
      </form>

      {universities.length === 0 ? (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
          {q ? (
            <>
              No universities match{' '}
              <span className="font-semibold">&ldquo;{q}&rdquo;</span>.{' '}
              <Link
                href="/universities"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Clear filter
              </Link>
            </>
          ) : (
            'No universities available yet.'
          )}
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {universities.map((u) => (
            <li key={u.id}>
              <Link
                href={`/universities/${u.id}`}
                className="block rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5 hover:border-blue-500 dark:hover:border-blue-400 transition-colors"
              >
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                  {u.name}
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {u.city}, {u.country}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  {u._count.prepCourses}{' '}
                  {u._count.prepCourses === 1 ? 'prep course' : 'prep courses'}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {/* Pagination */}
      {pageCount > 1 && (
        <nav
          className="mt-8 flex items-center justify-center gap-2 text-sm"
          aria-label="Pagination"
        >
          {page > 1 ? (
            <Link
              href={pageHref(page - 1)}
              className="rounded border border-gray-300 dark:border-gray-600 px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              &larr; Previous
            </Link>
          ) : (
            <span className="rounded border border-gray-200 dark:border-gray-700 px-3 py-1 text-gray-400">
              &larr; Previous
            </span>
          )}
          <span className="px-3 text-gray-600 dark:text-gray-400">
            Page {page} of {pageCount}
          </span>
          {page < pageCount ? (
            <Link
              href={pageHref(page + 1)}
              className="rounded border border-gray-300 dark:border-gray-600 px-3 py-1 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Next &rarr;
            </Link>
          ) : (
            <span className="rounded border border-gray-200 dark:border-gray-700 px-3 py-1 text-gray-400">
              Next &rarr;
            </span>
          )}
        </nav>
      )}
    </div>
  );
}
