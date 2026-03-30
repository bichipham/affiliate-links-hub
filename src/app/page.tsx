import PageClient from "./page-client";
import { loadAffiliateItemsFromSheet } from "../lib/sheet";

export const revalidate = 300;

async function loadPageData() {
  try {
    const result = await loadAffiliateItemsFromSheet();
    return {
      ok: true as const,
      ...result,
    };
  } catch {
    return {
      ok: false as const,
    };
  }
}

export default async function HomePage() {
  const data = await loadPageData();

  if (!data.ok) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 dark:bg-black">
        <div className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center dark:border-red-900 dark:bg-zinc-900">
          <h1 className="text-xl font-semibold text-red-700 dark:text-red-300">
            Failed to load affiliate data
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
            Check GOOGLE_SHEET_CSV_URL and verify the sheet is published as CSV.
          </p>
        </div>
      </main>
    );
  }

  const { items, diagnostics } = data;
 
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-black">
      <header className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          Affiliate Links Hub
        </h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">
          Discover offers from TikTok Shop and Shopee.
        </p>
        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          Loaded {items.length} valid items from {diagnostics.totalRows} rows.
        </p>
      </header>

      <PageClient initialItems={items} />
    </main>
  );
}
