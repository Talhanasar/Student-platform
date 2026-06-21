'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// Shape mirrors what /api/updates returns. We don't import the Prisma type
// here because the home page should stay decoupled from server-only types.
interface Update {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  publishedAt: string;
}

// Home-page "Latest Updates" widget.
// Fetches /api/updates?limit=5 (per spec) and renders a compact list.
export default function LatestUpdates() {
  const [updates, setUpdates] = useState<Update[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch('/api/updates?limit=5');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setUpdates(data.updates ?? []);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
        Could not load updates: {error}
      </div>
    );
  }

  if (!updates) {
    return (
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
        Loading updates...
      </div>
    );
  }

  if (updates.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-8 text-center text-gray-500 dark:text-gray-400">
        No updates yet.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
      {updates.map((u) => (
        <article key={u.id} className="p-5">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">
            <Link
              href={u.link}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-600 dark:hover:text-blue-400"
            >
              {u.title}
            </Link>
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
            {u.summary}
          </p>
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-500">
            <span>{u.source}</span>
            <time dateTime={u.publishedAt}>
              {new Date(u.publishedAt).toLocaleDateString()}
            </time>
          </div>
        </article>
      ))}
      <div className="p-3 text-center">
        <Link
          href="/updates"
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          See all updates &rarr;
        </Link>
      </div>
    </div>
  );
}
