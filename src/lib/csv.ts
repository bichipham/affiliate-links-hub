import {
	type AffiliateItem,
	type CsvDiagnostics,
	isSupportedPlatform,
} from "./types";

type CsvRow = Record<string, string>;

function detectDelimiter(input: string): string {
	const firstLine = input
		.split(/\r?\n/)
		.map((line) => line.trim())
		.find((line) => line.length > 0);

	if (!firstLine) return ",";

	const candidates = [",", ";", "\t"];
	let best = ",";
	let bestCount = -1;

	for (const candidate of candidates) {
		let inQuotes = false;
		let count = 0;
		for (let i = 0; i < firstLine.length; i += 1) {
			const char = firstLine[i];
			const nextChar = firstLine[i + 1];

			if (char === '"') {
				if (inQuotes && nextChar === '"') {
					i += 1;
				} else {
					inQuotes = !inQuotes;
				}
				continue;
			}

			if (!inQuotes && char === candidate) {
				count += 1;
			}
		}

		if (count > bestCount) {
			bestCount = count;
			best = candidate;
		}
	}

	return best;
}

export function parseCsvRows(input: string, delimiter = ","): string[][] {
	const rows: string[][] = [];
	let currentRow: string[] = [];
	let currentField = "";
	let inQuotes = false;

	for (let i = 0; i < input.length; i += 1) {
		const char = input[i];
		const nextChar = input[i + 1];

		if (char === '"') {
			if (inQuotes && nextChar === '"') {
				currentField += '"';
				i += 1;
			} else {
				inQuotes = !inQuotes;
			}
			continue;
		}

		if (char === delimiter && !inQuotes) {
			currentRow.push(currentField);
			currentField = "";
			continue;
		}

		if ((char === "\n" || char === "\r") && !inQuotes) {
			if (char === "\r" && nextChar === "\n") {
				i += 1;
			}

			currentRow.push(currentField);
			currentField = "";

			if (currentRow.some((value) => value.trim().length > 0)) {
				rows.push(currentRow);
			}

			currentRow = [];
			continue;
		}

		currentField += char;
	}

	currentRow.push(currentField);
	if (currentRow.some((value) => value.trim().length > 0)) {
		rows.push(currentRow);
	}

	return rows;
}

function normalizeHeader(header: string): string {
	return header
		.replace(/^\uFEFF/, "")
		.trim()
		.toLowerCase()
		.replace(/[\s-]+/g, "_");
}

function normalizePlatform(raw: string): string {
	const value = raw.trim().toLowerCase();

	if (!value) return "";
	if (value.includes("tiktok")) return "tiktok";
	if (value.includes("shopee")) return "shopee";

	return value;
}

function toBoolean(value: string, fallback = false): boolean {
	const normalized = value.trim().toLowerCase();
	if (!normalized) return fallback;

	return ["1", "true", "yes", "y"].includes(normalized);
}

function toNumber(value: string, fallback = 0): number {
	const normalized = value.replace(/[^\d.-]/g, "").trim();
	if (!normalized) return fallback;

	const number = Number(normalized);
	return Number.isFinite(number) ? number : fallback;
}

function valueFrom(row: CsvRow, ...keys: string[]): string {
	for (const key of keys) {
		const value = row[key];
		if (typeof value === "string" && value.trim()) {
			return value.trim();
		}
	}
	return "";
}

function toCsvObjects(rows: string[][]): CsvRow[] {
	if (!rows.length) return [];

	const headers = rows[0].map(normalizeHeader);

	return rows.slice(1).map((row) => {
		const record: CsvRow = {};
		headers.forEach((header, index) => {
			record[header] = (row[index] ?? "").trim();
		});

		// Compatibility alias: some sheets use 'product_name' instead of title.
		if (!record.title) {
			record.title =
				record.product_name ?? record.ten_san_pham ?? record.ten ?? record.item ?? "";
		}

		// Compatibility alias: some sheets use 'affiliate_link'.
		if (!record.affiliate_url) {
			record.affiliate_url =
				record.affiliate_link ??
				record.affiliate ??
				record.url_san_pham ??
				record.link_san_pham ??
				"";
		}

		if (!record.platform) {
			record.platform = record.nen_tang ?? record.san ?? record.shop ?? record.source ?? "";
		}

		return record;
	});
}

function createDiagnostics(totalRows: number): CsvDiagnostics {
	return {
		totalRows,
		parsedRows: 0,
		invalidRows: 0,
		skippedInactiveRows: 0,
		unsupportedPlatformRows: 0,
		malformedExamples: [],
	};
}

function addMalformedExample(diagnostics: CsvDiagnostics, message: string): void {
	if (diagnostics.malformedExamples.length < 5) {
		diagnostics.malformedExamples.push(message);
	}
}

export function parseAffiliateCsv(input: string): {
	items: AffiliateItem[];
	diagnostics: CsvDiagnostics;
} {
	const rows = parseCsvRows(input, detectDelimiter(input));
	const csvRows = toCsvObjects(rows);
	const diagnostics = createDiagnostics(csvRows.length);

	const items: AffiliateItem[] = [];

	csvRows.forEach((row, index) => {
		const rowNo = index + 2;
		const title = valueFrom(row, "title", "item_name", "name");
		const rawPlatform = normalizePlatform(valueFrom(row, "platform", "shop", "source"));
		const affiliateUrl = valueFrom(row, "affiliateurl", "url", "link");
		const active = toBoolean(valueFrom(row, "active"), true);

		if (!active) {
			diagnostics.skippedInactiveRows += 1;
			console.log(`[csv] Row ${rowNo} - skipped inactive`);
		}

		if (!title || !rawPlatform || !affiliateUrl) {
			diagnostics.invalidRows += 1;
			addMalformedExample(
				diagnostics,
				`Row ${rowNo}: missing required field (title/platform/affiliate_url).`,
			);
			return;
		}

		if (!isSupportedPlatform(rawPlatform)) {
			diagnostics.invalidRows += 1;
			diagnostics.unsupportedPlatformRows += 1;
			addMalformedExample(
				diagnostics,
				`Row ${rowNo}: unsupported platform '${rawPlatform}'.`,
			);
			return;
		}

		const item: AffiliateItem = {
			id:
				valueFrom(row, "id", "item_id") ||
				`${rawPlatform}-${index + 1}-${title.toLowerCase().replace(/\s+/g, "-")}`,
			title,
			platform: rawPlatform,
			category: valueFrom(row, "category"),
			price: toNumber(valueFrom(row, "price"), 0),
			originalPrice: toNumber(valueFrom(row, "original_price", "originalprice"), 0),
			description: valueFrom(row, "description"),
			image: valueFrom(row, "image", "image_url", "thumbnail"),
			affiliateUrl,
			coupon: valueFrom(row, "coupon"),
			featured: toBoolean(valueFrom(row, "featured"), false),
			active,
		};

		items.push(item);
		diagnostics.parsedRows += 1;
	});

	return { items, diagnostics };
}
