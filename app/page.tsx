import Link from 'next/link';
import LatestUpdates from './_components/LatestUpdates';
import SearchInput from './_components/SearchInput';

// Home / landing page (design.md §1).
//
// Layout per spec:
//   - Search input (queries universities/courses; submits to /universities?q=)
//   - Latest Updates widget (calls /api/updates?limit=5)
//
// The page itself stays a Server Component; the search input and the updates
// widget are tiny client islands because they need interactivity / fetch.
export default function HomePage() {
  return (
    <div className="container-main py-12">
      <section className="text-center max-w-3xl mx-auto mb-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
          Find your university &amp; IELTS prep
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          Browse universities worldwide, explore preparation courses, and stay
          current with the latest updates from trusted sources.
        </p>
        <SearchInput />
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <Link
            href="/universities"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            Browse all universities &rarr;
          </Link>
        </div>
      </section>

      <section className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
          Latest Updates
        </h2>
        <LatestUpdates />
      </section>
    </div>
  );
}
