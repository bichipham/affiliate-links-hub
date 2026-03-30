import type { ClickEventPayload } from "../../../lib/types";

function hasRequiredFields(body: Partial<ClickEventPayload>): body is ClickEventPayload {
  return Boolean(
    body.event === "affiliate_click" &&
      body.item_id &&
      body.item_name &&
      body.platform &&
      body.category !== undefined &&
      body.affiliate_url &&
      body.ts &&
      body.page !== undefined &&
      body.referrer !== undefined &&
      body.user_agent !== undefined,
  );
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ClickEventPayload>;

    if (!hasRequiredFields(body)) {
      return Response.json(
        {
          ok: false,
          error: "Invalid tracking payload",
        },
        { status: 400 },
      );
    }

    console.info("[track-click]", body);

    return Response.json({ ok: true }, { status: 200 });
  } catch {
    return Response.json(
      {
        ok: false,
        error: "Invalid JSON body",
      },
      { status: 400 },
    );
  }
}
