
import { NextRequest, NextResponse } from "next/server";
import { getMediaCatalog } from "@/lib/telegram/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_QUERY_LENGTH = 150;
const MAX_PAGE = 10000;
const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 20;

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum: number
): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);

  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 1
  ) {
    return fallback;
  }

  return Math.min(parsed, maximum);
}

function normalizeQuery(value: string): string {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, MAX_QUERY_LENGTH);
}

function getMediaType(
  value: string | null
): "movie" | "series" | undefined | null {
  if (!value || value === "all") {
    return undefined;
  }

  if (value === "movie" || value === "series") {
    return value;
  }

  return null;
}

function jsonResponse(
  data: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    // 1. Read request parameters.
    const params = request.nextUrl.searchParams;

    // 2. Normalize search query.
    const query = normalizeQuery(
      params.get("q") || ""
    );

    // 3. Validate media type.
    const type = getMediaType(
      params.get("type")
    );

    if (type === null) {
      return jsonResponse(
        {
          success: false,
          message: "Invalid media type.",
          data: [],
        },
        400
      );
    }

    // 4. Validate pagination.
    const page = parsePositiveInteger(
      params.get("page"),
      1,
      MAX_PAGE
    );

    const limit = parsePositiveInteger(
      params.get("limit"),
      DEFAULT_LIMIT,
      MAX_LIMIT
    );

    // 5. Validate query length.
    if (query.length === 1) {
      return jsonResponse(
        {
          success: false,
          message:
            "Please enter at least 2 characters to search.",
          data: [],
        },
        400
      );
    }

    // 6. Load media catalogue.
    const result = await getMediaCatalog({
      query,
      type,
      page,
      limit,
    });

    // 7. Prepare response message.
    const hasResults = result.items.length > 0;

    let message: string;

    if (query) {
      message = hasResults
        ? "Search completed successfully."
        : "No matching media found.";
    } else {
      message = hasResults
        ? "Homepage catalogue loaded successfully."
        : "No media found in the catalogue.";
    }

    // 8. Return successful response.
    return jsonResponse({
      success: true,
      mode: query ? "search" : "browse",
      message,
      query: result.query,
      type: type || "all",
      data: result.items,
      pagination: result.pagination,
      summary: result.summary,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    // 9. Keep detailed error only in server logs.
    console.error(
      "[ChitroBari] Catalogue API error:",
      error
    );

    // 10. Never expose internal server errors publicly.
    return jsonResponse(
      {
        success: false,
        message:
          "Unable to load the media catalogue. Please try again later.",
        data: [],
      },
      500
    );
  }
}
