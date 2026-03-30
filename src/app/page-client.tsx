"use client";

import { useMemo, useState } from "react";
import AffiliateCard from "../components/affiliate-card";
import type { AffiliateItem, PlatformFilter } from "../lib/types";

type PageClientProps = {
  initialItems: AffiliateItem[];
};

function includesQuery(item: AffiliateItem, query: string): boolean {
  if (!query.trim()) return true;

  const normalized = query.trim().toLowerCase();
  return [item.title, item.description, item.category, item.coupon]
    .join(" ")
    .toLowerCase()
    .includes(normalized);
}

export default function PageClient({ initialItems }: PageClientProps) {
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<PlatformFilter>("all");

  const filteredItems = useMemo(() => {
    return initialItems.filter((item) => {
      const byPlatform = platform === "all" ? true : item.platform === platform;
      return byPlatform && includesQuery(item, query);
    });
  }, [initialItems, platform, query]);

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Search</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search title, category, description, coupon..."
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">Platform</span>
            <select
              value={platform}
              onChange={(event) => setPlatform(event.target.value as PlatformFilter)}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700 dark:bg-zinc-950"
            >
              <option value="all">All</option>
              <option value="tiktok">TikTok Shop</option>
              <option value="shopee">Shopee</option>
            </select>
          </label>
        </div>
      </div>

      {filteredItems.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, index) => (
            <AffiliateCard key={`${item.id}-${index}`} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
          No items match your search/filter.
        </div>
      )}
    </section>
  );
}
