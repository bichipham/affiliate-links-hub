import type { AffiliateItem, ClickEventPayload } from "@/lib/types";

declare global {
	interface Window {
		gtag?: (command: "event", eventName: string, params?: Record<string, unknown>) => void;
	}
}

export function buildClickEventPayload(
	item: AffiliateItem,
	context?: {
		page?: string;
		referrer?: string;
		userAgent?: string;
	},
): ClickEventPayload {
	const page = context?.page ?? (typeof window !== "undefined" ? window.location.href : "");
	const referrer =
		context?.referrer ?? (typeof document !== "undefined" ? document.referrer || "" : "");
	const userAgent =
		context?.userAgent ?? (typeof navigator !== "undefined" ? navigator.userAgent : "");

	return {
		event: "affiliate_click",
		item_id: item.id,
		item_name: item.title,
		platform: item.platform,
		category: item.category,
		affiliate_url: item.affiliateUrl,
		ts: new Date().toISOString(),
		page,
		referrer,
		user_agent: userAgent,
	};
}

function emitGa4Event(payload: ClickEventPayload): void {
	if (typeof window === "undefined" || typeof window.gtag !== "function") {
		return;
	}

	try {
		window.gtag("event", payload.event, {
			item_id: payload.item_id,
			item_name: payload.item_name,
			platform: payload.platform,
			category: payload.category,
			affiliate_url: payload.affiliate_url,
			ts: payload.ts,
			page: payload.page,
			referrer: payload.referrer,
			user_agent: payload.user_agent,
		});
	} catch {
		// Keep non-blocking behavior for outbound click flow.
	}
}

function postTrackClick(payload: ClickEventPayload): void {
	if (typeof window === "undefined") {
		return;
	}

	try {
		void fetch("/api/track-click", {
			method: "POST",
			keepalive: true,
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(payload),
		}).catch(() => {
			// Keep non-blocking behavior for outbound click flow.
		});
	} catch {
		// Keep non-blocking behavior for outbound click flow.
	}
}

export function trackAffiliateClick(item: AffiliateItem): ClickEventPayload {
	const payload = buildClickEventPayload(item);

	emitGa4Event(payload);
	postTrackClick(payload);

	return payload;
}
