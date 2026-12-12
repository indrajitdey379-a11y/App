
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type LibraryKind = "watchlist" | "history";

interface LibraryItem {
  _id?: ObjectId;
  userId: string;
  kind: LibraryKind;
  mediaId: string;
  title: string;
  poster: string;
  mediaType: "movie" | "series";
  releaseYear?: number;
  createdAt: Date;
  watchedAt?: Date;
}

async function getUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user || null;
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function validImageUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validKind(value: string): value is LibraryKind {
  return value === "watchlist" || value === "history";
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const kind = request.nextUrl.searchParams.get("kind") || "";

    if (!validKind(kind)) {
      return NextResponse.json(
        { success: false, message: "Invalid library category." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection<LibraryItem>("user_library_items");

    const items = await collection
      .find({ userId: user.id, kind })
      .sort({ createdAt: -1 })
      .limit(kind === "history" ? 50 : 200)
      .toArray();

    return NextResponse.json({
      success: true,
      data: items.map((item) => ({
        id: item._id ? String(item._id) : "",
        mediaId: item.mediaId,
        title: item.title,
        poster: item.poster,
        mediaType: item.mediaType,
        releaseYear: item.releaseYear || null,
        createdAt: item.createdAt,
        watchedAt: item.watchedAt || null,
      })),
    });
  } catch (error) {
    console.error("[ChitroBari] Library GET:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load library." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid data." },
        { status: 400 }
      );
    }

    const kind = cleanText(body.kind, 20);
    const mediaId = cleanText(body.mediaId, 150);
    const title = cleanText(body.title, 200);
    const poster = cleanText(body.poster, 2000);
    const mediaType = body.mediaType;

    if (!validKind(kind)) {
      return NextResponse.json(
        { success: false, message: "Invalid library category." },
        { status: 400 }
      );
    }

    if (!mediaId || !title) {
      return NextResponse.json(
        { success: false, message: "Media ID and title are required." },
        { status: 400 }
      );
    }

    if (
      mediaType !== "movie" &&
      mediaType !== "series"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid media type." },
        { status: 400 }
      );
    }

    if (poster && !validImageUrl(poster)) {
      return NextResponse.json(
        { success: false, message: "Invalid poster URL." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection<LibraryItem>("user_library_items");

    await collection.createIndex(
      { userId: 1, kind: 1, mediaId: 1 },
      { unique: true, name: "unique_user_library_media" }
    );

    const now = new Date();
    const year = Number(body.releaseYear);

    const update: Record<string, unknown> = {
      title,
      poster,
      mediaType,
      releaseYear:
        Number.isInteger(year) && year >= 1888 && year <= 2100
          ? year
          : undefined,
    };

    if (kind === "history") {
      update.watchedAt = now;
      update.createdAt = now;
    }

    const result = await collection.updateOne(
      { userId: user.id, kind, mediaId },
      {
        $set: update,
        $setOnInsert: {
          userId: user.id,
          kind,
          mediaId,
          createdAt: now,
        },
      },
      { upsert: true }
    );

    if (kind === "history") {
      const oldItems = await collection
        .find({ userId: user.id, kind: "history" })
        .sort({ watchedAt: -1 })
        .skip(50)
        .project({ _id: 1 })
        .toArray();

      if (oldItems.length) {
        await collection.deleteMany({
          _id: { $in: oldItems.map((item) => item._id) },
          userId: user.id,
          kind: "history",
        });
      }
    }

    return NextResponse.json({
      success: true,
      message:
        kind === "watchlist"
          ? "Added to your Watchlist."
          : "Watch History updated.",
      updated: result.modifiedCount > 0,
    });
  } catch (error) {
    console.error("[ChitroBari] Library POST:", error);

    return NextResponse.json(
      { success: false, message: "Unable to save this item." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const mediaId = cleanText(
      request.nextUrl.searchParams.get("mediaId"),
      150
    );

    const kind = cleanText(
      request.nextUrl.searchParams.get("kind"),
      20
    );

    if (!mediaId || !validKind(kind)) {
      return NextResponse.json(
        { success: false, message: "Invalid item." },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db
      .collection<LibraryItem>("user_library_items")
      .deleteOne({
        userId: user.id,
        kind,
        mediaId,
      });

    return NextResponse.json({
      success: true,
      deleted: result.deletedCount > 0,
    });
  } catch (error) {
    console.error("[ChitroBari] Library DELETE:", error);

    return NextResponse.json(
      { success: false, message: "Unable to remove this item." },
      { status: 500 }
    );
  }
}
