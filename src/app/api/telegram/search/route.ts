
import { NextRequest, NextResponse } from "next/server";

import {
  searchIndexedMedia,
} from "@/lib/telegram/file-index";

/**
 * ChitroBari Telegram Search API
 *
 * GET /api/telegram/search?q=housefull
 * GET /api/telegram/search?q=housefull&page=2
 * GET /api/telegram/search?q=housefull&limit=20
 *
 * Searches the existing Auto Filter Bot database.
 *
 * SECURITY:
 * Telegram file_ref is never returned to the browser.
 */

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
      20,
      50
    );

    if (query.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Search query must contain at least 2 characters.",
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

    /**
     * Remove the internal Telegram file reference.
     * Never expose file_ref through public search results.
     */
    const publicItems = result.items.map(
      ({
        fileRef,
        originalFileName,
        ...item
      }) => ({
        ...item,
        originalFileName,
      })
    );

    return NextResponse.json(
      {
        success: true,

        message: publicItems.length
          ? "Search completed successfully."
          : "No matching files found.",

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
      "[ChitroBari] Telegram search API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to search Telegram files right now.",
        data: [],
      },
      { status: 500 }
    );
  }
}
