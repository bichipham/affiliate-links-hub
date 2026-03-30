"use client";

import Image from "next/image";
import { useState } from "react";
import { trackAffiliateClick } from "../lib/tracking";
import type { AffiliateItem } from "../lib/types";

type AffiliateCardProps = {
  item: AffiliateItem;
};

const DEFAULT_IMAGE = "/default-affiliate.svg";

function formatPrice(value: number): string {
  if (!Number.isFinite(value) || value <= 0) {
    return "Liên hệ";
  }

  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function AffiliateCard({ item }: AffiliateCardProps) {
  const hasDiscount = item.originalPrice > item.price && item.price > 0;
  const [imageSrc, setImageSrc] = useState(
    item.image?.trim() ? item.image.trim() : DEFAULT_IMAGE,
  );

  const handleClick = () => {
    trackAffiliateClick(item);
  };

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative mb-4 aspect-4/3 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={imageSrc}
          alt={item.title}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() => {
            if (imageSrc !== DEFAULT_IMAGE) {
              setImageSrc(DEFAULT_IMAGE);
            }
          }}
        />
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide">
        <span className="rounded-full bg-zinc-100 px-2 py-1 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
          {item.platform}
        </span>
        {item.featured ? (
          <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">
            Featured
          </span>
        ) : null}
      </div>

      <h3 className="line-clamp-2 text-base font-semibold text-zinc-900 dark:text-zinc-100">
        {item.title}
      </h3>

      {item.category ? (
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{item.category}</p>
      ) : null}

      {item.description ? (
        <p className="mt-3 line-clamp-3 text-sm text-zinc-600 dark:text-zinc-300">{item.description}</p>
      ) : null}

      <div className="mt-4 flex items-end gap-2">
        <span className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          {formatPrice(item.price)}
        </span>
        {hasDiscount ? (
          <span className="text-sm text-zinc-400 line-through">
            {formatPrice(item.originalPrice)}
          </span>
        ) : null}
      </div>

      {item.coupon ? (
        <p className="mt-2 text-sm text-emerald-600 dark:text-emerald-400">Coupon: {item.coupon}</p>
      ) : null}

      <a
        href={item.affiliateUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        Mua ngay
      </a>
    </article>
  );
}
