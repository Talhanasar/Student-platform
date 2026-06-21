import Link from 'next/link';
import { prisma } from '@/lib/prisma';

// /updates — full aggregated feed.
//
// Server Component. Paginated 20 per page, newest first.

const PAGE_SIZE = 20;

type SearchParams = Promise<{
  page?: string | string[];
}>;

function readSingle(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function UpdatesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const pageRaw = readSingle(params.page);
  const page = Math.max(1, Number.parseInt(pageRaw ?? '1', 10) || 1);

  const [updates, total] = await Promise.all([
    prisma.updateFeed.findMany({
      orderBy: { publishedAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.updateFeed.count(),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function pageHref(target: number): string {
    return target > 1 ? `/updates?page=${target}` : '/updates';
  }

  return (
    <div className="container-main py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Updates
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {total} {total === 1 ? 'update' : 'updates'} from trusted sources,
          newest first.
        </p>
      </header>

      {updates.length === 0 ? (
        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
          No updates yet.
        </div>
      ) : (
        <ul className="space-y-4">
          {updates.map((u) => (
            <li
              key={u.id}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-5"
            >
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                <Link
                  href={u.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {u.title}
                </Link>
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                {u.summary}
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
                <span>{u.source}</span>
                <time dateTime={u.publishedAt.toISOString()}>
                  {u.publishedAt.toLocaleDateString()}
                </time>
              </div>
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
