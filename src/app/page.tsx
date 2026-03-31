import PageClient from "./page-client";
import { loadAffiliateItemsFromSheet } from "@/lib/sheet";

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
      <main className="flex min-h-screen items-center justify-center bg-white px-4">
        <div className="w-full max-w-lg rounded-xl border border-red-200 bg-white p-6 text-center">
          <h1 className="text-xl font-semibold text-red-700">
            Failed to load affiliate data
          </h1>
          <p className="mt-2 text-sm text-zinc-600">
            Check GOOGLE_SHEET_CSV_URL and verify the sheet is published as CSV.
          </p>
        </div>
      </main>
    );
  }

  const { items, diagnostics } = data;
 
  return (
    <main className="min-h-screen bg-white">
      <header className="mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-[#ee4d2d]">
          Deal rẻ mỗi ngày
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          Discover offers from TikTok Shop and Shopee.
        </p>
        {/* <p className="mt-1 text-xs text-zinc-500">
          Loaded {items.length} valid items from {diagnostics.totalRows} rows.
        </p> */}
      </header>

      <PageClient initialItems={items} />
    </main>
  );
}
