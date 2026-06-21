'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

// Minimal search input for the home page.
// On submit it navigates to /universities?q=<query>. The universities
// directory page reads that query param and runs an ilike search server-side,
// so we don't need to hit any API here.
export default function SearchInput() {
  const router = useRouter();
  const [q, setQ] = useState('');

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = q.trim();
    if (!trimmed) {
      router.push('/universities');
      return;
    }
    router.push(`/universities?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Search universities and courses"
      className="flex w-full max-w-xl mx-auto gap-2"
    >
      <input
        type="search"
        name="q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search universities or courses..."
        className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-3 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="submit"
        className="rounded-lg bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 transition-colors"
      >
        Search
      </button>
    </form>
  );
}
