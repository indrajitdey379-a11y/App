
import { NextRequest, NextResponse } from "next/server";

import { getMediaCatalog } from "@/lib/telegram/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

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

    const query = (params.get("q") || "")
      .trim()
      .replace(/\s+/g, " ")
      .slice(0, 150);

    const requestedType = params.get("type");

    const type =
      requestedType === "movie" || requestedType === "series"
        ? requestedType
        : undefined;

    const page = parsePositiveInteger(
      params.get("page"),
      1,
      10000
    );

    const limit = parsePositiveInteger(
      params.get("limit"),
      20,
      50
    );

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

    const result = await getMediaCatalog({
      query,
      type,
      page,
      limit,
    });

    return NextResponse.json(
      {
        success: true,
        mode: query ? "search" : "browse",
        message: query
          ? result.items.length
            ? "Search completed successfully."
            : "No matching media found."
          : result.items.length
            ? "Homepage catalogue loaded successfully."
            : "No media found in the catalogue.",
        query: result.query,
        type: type || "all",
        data: result.items,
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
    const errorMessage =
      error instanceof Error ? error.message : String(error);

    console.error(
      "[ChitroBari] Catalogue API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load the media catalogue.",
        debug: errorMessage,
        data: [],
      },
      { status: 500 }
    );
  }
}
