"use client";

import Image from "next/image";
import { useState } from "react";
import { trackAffiliateClick } from "@/lib/tracking";
import type { AffiliateItem } from "@/lib/types";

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
  const discountPercent = hasDiscount
    ? Math.max(1, Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100))
    : 0;
  const [imageSrc, setImageSrc] = useState(
    item.image?.trim() ? item.image.trim() : DEFAULT_IMAGE,
  );

  const handleClick = () => {
    trackAffiliateClick(item);
  };

  return (
    <article className="flex h-full flex-col rounded-xl border border-[#f5cfc5] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative mb-4 aspect-4/3 overflow-hidden rounded-lg bg-zinc-100">
        <Image
          src={imageSrc}
          alt={item.title}
          loading="eager"
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          onError={() => {
            if (imageSrc !== DEFAULT_IMAGE) {
              setImageSrc(DEFAULT_IMAGE);
            }
          }}
        />

        {hasDiscount ? (
          <span className="absolute right-2 top-2 rounded-md bg-[#fff0d9] px-2 py-1 text-xl font-bold text-[#ee4d2d]">
            -{discountPercent}%
          </span>
        ) : null}
      </div>

      <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wide">
        <span className="rounded-full bg-[#fff1ee] px-2 py-1 text-[#ee4d2d]">
          {item.platform}
        </span>
        {item.featured ? (
          <span className="rounded-full bg-[#ffe9c9] px-2 py-1 text-[#b45309]">
            Featured
          </span>
        ) : null}
      </div>

      <h3 className="min-h-12 overflow-hidden text-ellipsis line-clamp-2 text-base font-semibold text-zinc-900">
        {item.title}
      </h3>

      {item.category ? (
        <p className="mt-1 text-sm text-zinc-500">{item.category}</p>
      ) : null}

      <p className="mt-3 min-h-5 line-clamp-3 text-sm text-zinc-600">
        {item.description || ""}
      </p>

      <div className="mt-4 mb-4 flex items-end gap-2">
        <span className="text-lg font-semibold text-[#ee4d2d]">
          {formatPrice(item.price)}
        </span>
        {hasDiscount ? (
          <span className="text-sm text-zinc-400 line-through">
            {formatPrice(item.originalPrice)}
          </span>
        ) : null}
        {hasDiscount ? (
          <span className="rounded bg-[#fff0d9] px-1.5 py-0.5 text-xs font-bold text-[#ee4d2d]">
            -{discountPercent}%
          </span>
        ) : null}
      </div>

      {item.coupon ? (
        <p className="mt-2 text-sm text-emerald-600">Coupon: {item.coupon}</p>
      ) : null}

      <a
        href={item.affiliateUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className="mt-auto inline-flex w-full items-center justify-center rounded-lg bg-[#ee4d2d] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#d84325]"
      >
        Mua ngay
      </a>
    </article>
  );
}
