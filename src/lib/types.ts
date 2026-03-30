export const SUPPORTED_PLATFORMS = ["tiktok", "shopee"] as const;

export type Platform = (typeof SUPPORTED_PLATFORMS)[number];
export type PlatformFilter = Platform | "all";

export interface AffiliateItem {
  id: string;
  title: string;
  platform: Platform;
  category: string;
  price: number;
  originalPrice: number;
  description: string;
  image: string;
  affiliateUrl: string;
  coupon: string;
  featured: boolean;
  active: boolean;
}

export interface FilterState {
  query: string;
  platform: PlatformFilter;
}

export interface ClickEventPayload {
  event: "affiliate_click";
  item_id: string;
  item_name: string;
  platform: Platform;
  category: string;
  affiliate_url: string;
  ts: string;
  page: string;
  referrer: string;
  user_agent: string;
}

export interface CsvDiagnostics {
  totalRows: number;
  parsedRows: number;
  invalidRows: number;
  skippedInactiveRows: number;
  unsupportedPlatformRows: number;
  malformedExamples: string[];
}

export interface SheetLoadResult {
  items: AffiliateItem[];
  diagnostics: CsvDiagnostics;
}

export function isSupportedPlatform(value: string): value is Platform {
  return SUPPORTED_PLATFORMS.includes(value as Platform);
}