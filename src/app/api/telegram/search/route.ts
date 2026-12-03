
import { NextRequest, NextResponse } from "next/server";

import { searchIndexedMedia } from "@/lib/telegram/file-index";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum: number
): number {
  if (!value) return fallback;

  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed) || parsed < 1) {
    return fallback;
  }

  return Math.min(parsed, maximum);
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    // Empty query means homepage browsing.
    const query = (params.get("q") || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 150);

    const page = parsePositiveInteger(
      params.get("page"),
      1,
      10000
    );

    const limit = parsePositiveInteger(
      params.get("limit"),
      30,
      50
    );

    // Allow empty query, but reject one-character searches.
    if (query.length === 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter at least 2 characters to search.",
          data: [],
        },
        { status: 400 }
      );
    }

    const result = await searchIndexedMedia({
      query,
      page,
      limit,
    });

    // Never expose internal Telegram file references or cover IDs.
    const publicItems = result.items.map(
      ({ fileRef, cover, ...item }) => ({
        ...item,
        hasCover: Boolean(cover),
      })
    );

    return NextResponse.json(
      {
        success: true,

        mode: query ? "search" : "browse",

        message: query
          ? publicItems.length
            ? "Search completed successfully."
            : "No matching files found."
          : publicItems.length
            ? "Homepage media loaded successfully."
            : "No media files found.",

        query: result.query,

        data: publicItems,

        pagination: result.pagination,

        summary: result.summary,

        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error(
      "[ChitroBari] Telegram media API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load media right now.",
        data: [],
      },
      { status: 500 }
    );
  }
}
