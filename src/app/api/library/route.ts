
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import type { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/mongodb";

type LibraryKind = "watchlist" | "history";

interface LibraryItem {
  userId: string;
  kind: LibraryKind;
  mediaId: string;
  title: string;
  poster?: string;
  mediaType: "movie" | "series";
  releaseYear?: number;
  rating?: number;
  createdAt: Date;
  watchedAt?: Date;
}

async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user ?? null;
}

async function getLibraryCollection() {
  const db = await getDatabase();

  const collection =
    db.collection<LibraryItem>("user_library_items");

  await collection.createIndex(
    {
      userId: 1,
      kind: 1,
      mediaId: 1,
    },
    {
      unique: true,
      name: "unique_user_library_media",
    }
  );

  return collection;
}

function isValidKind(
  value: string | null
): value is LibraryKind {
  return value === "watchlist" || value === "history";
}

// GET: নিজের Watchlist অথবা History দেখানো
export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const kind = searchParams.get("kind");

    if (!isValidKind(kind)) {
      return NextResponse.json(
        { error: "Invalid library type." },
        { status: 400 }
      );
    }

    const collection = await getLibraryCollection();

    const items = await collection
      .find({
        userId: user.id,
        kind,
      })
      .sort(
        kind === "history"
          ? { watchedAt: -1 }
          : { createdAt: -1 }
      )
      .limit(kind === "history" ? 10 : 200)
      .toArray();

    return NextResponse.json({
      success: true,
      items,
    });

  } catch (error) {
    console.error("Library GET error:", error);

    return NextResponse.json(
      { error: "Unable to load library." },
      { status: 500 }
    );
  }
}

// POST: Watchlist অথবা History-তে যোগ করা
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const kind = body.kind;

    const mediaId =
      typeof body.mediaId === "string"
        ? body.mediaId.trim()
        : "";

    const title =
      typeof body.title === "string"
        ? body.title.trim()
        : "";

    const poster =
      typeof body.poster === "string"
        ? body.poster.trim()
        : "";

    const mediaType = body.mediaType;
    const year = Number(body.releaseYear);
    const rating = Number(body.rating);

    if (
      !isValidKind(kind) ||
      !mediaId ||
      !title ||
      !["movie", "series"].includes(mediaType)
    ) {
      return NextResponse.json(
        { error: "Invalid media information." },
        { status: 400 }
      );
    }

    if (
      mediaId.length > 200 ||
      title.length > 300 ||
      poster.length > 2000
    ) {
      return NextResponse.json(
        { error: "Input is too long." },
        { status: 400 }
      );
    }

    const collection = await getLibraryCollection();
    const now = new Date();

    const update: Record<string, unknown> = {
      title,
      poster,
      mediaType,
    };

    if (
      Number.isInteger(year) &&
      year >= 1800 &&
      year <= 2200
    ) {
      update.releaseYear = year;
    }

    if (
      Number.isFinite(rating) &&
      rating >= 0 &&
      rating <= 10
    ) {
      update.rating = rating;
    }

    if (kind === "history") {
      update.watchedAt = now;
    }

    await collection.updateOne(
      {
        userId: user.id,
        kind,
        mediaId,
      },
      {
        $set: update,
        $setOnInsert: {
          userId: user.id,
          kind,
          mediaId,
          createdAt: now,
        },
      },
      {
        upsert: true,
      }
    );

    // History-তে সর্বশেষ ১০টি রেকর্ড রাখা হবে
    if (kind === "history") {
      const oldItems = await collection
        .find({
          userId: user.id,
          kind: "history",
        })
        .sort({
          watchedAt: -1,
        })
        .skip(10)
        .project<{ _id: ObjectId }>({
          _id: 1,
        })
        .toArray();

      if (oldItems.length > 0) {
        await collection.deleteMany({
          _id: {
            $in: oldItems.map((item) => item._id),
          },
          userId: user.id,
          kind: "history",
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Library updated successfully.",
    });

  } catch (error) {
    console.error("Library POST error:", error);

    return NextResponse.json(
      { error: "Unable to update library." },
      { status: 500 }
    );
  }
}

// DELETE: নিজের Watchlist অথবা History থেকে মুছে ফেলা
export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const kind = searchParams.get("kind");
    const mediaId = searchParams.get("mediaId");

    if (
      !isValidKind(kind) ||
      !mediaId ||
      mediaId.length > 200
    ) {
      return NextResponse.json(
        { error: "Invalid delete request." },
        { status: 400 }
      );
    }

    const collection = await getLibraryCollection();

    const result = await collection.deleteOne({
      userId: user.id,
      kind,
      mediaId,
    });

    return NextResponse.json({
      success: true,
      deleted: result.deletedCount > 0,
    });

  } catch (error) {
    console.error("Library DELETE error:", error);

    return NextResponse.json(
      { error: "Unable to delete library item." },
      { status: 500 }
    );
  }
}
