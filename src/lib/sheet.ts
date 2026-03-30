import { parseAffiliateCsv } from "./csv";
import type { SheetLoadResult } from "./types";

const SHEET_TIMEOUT_MS = 10_000;

export function getGoogleSheetCsvUrl(): string {
	const url =
		process.env.GOOGLE_SHEET_CSV_URL ?? process.env.NEXT_PUBLIC_GOOGLE_SHEET_CSV_URL;

	if (!url) {
		throw new Error(
			"Missing Google Sheet CSV URL. Set GOOGLE_SHEET_CSV_URL (or NEXT_PUBLIC_GOOGLE_SHEET_CSV_URL).",
		);
	}

	return url;
}

export async function fetchGoogleSheetCsv(url = getGoogleSheetCsvUrl()): Promise<string> {
	const response = await fetch(url, {
		cache: "no-store",
		signal: AbortSignal.timeout(SHEET_TIMEOUT_MS),
		headers: {
			Accept: "text/csv,text/plain;q=0.9,*/*;q=0.1",
		},
	});

	if (!response.ok) {
		throw new Error(`Failed to fetch sheet CSV: ${response.status} ${response.statusText}`);
	}

	const body = await response.text();
	if (!body.trim()) {
		return "";
	}

	const start = body.trimStart().toLowerCase();
	if (start.startsWith("<!doctype html") || start.startsWith("<html")) {
		throw new Error("Sheet URL returned HTML instead of CSV. Verify the published CSV URL.");
	}

	return body;
}

export async function loadAffiliateItemsFromSheet(url?: string): Promise<SheetLoadResult> {
	const csvContent = await fetchGoogleSheetCsv(url);
	const result = parseAffiliateCsv(csvContent);

	console.info(
		`[sheet] Parsed ${result.items.length} items from ${result.diagnostics.totalRows} rows (invalid: ${result.diagnostics.invalidRows})`,
	);

	return result;
}
