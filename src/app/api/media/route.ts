
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCollection } from "@/lib/db";
import type { Media } from "@/types/media";

interface DatabaseMedia extends Omit<Media, "_id"> {
  _id?: ObjectId | string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;

    const search = (params.get("q") || "").trim().slice(0, 100);
    const requestedType = params.get("type");
    const page = Math.max(
      1,
      Math.min(10000, Number(params.get("page")) || 1)
    );

    const limit = Math.max(
      1,
      Math.min(30, Number(params.get("limit")) || 12)
    );

    if (
      requestedType &&
      requestedType !== "movie" &&
      requestedType !== "series"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media type.",
        },
        { status: 400 }
      );
    }

    const collection =
      await getCollection<DatabaseMedia>("website_media");

    const filter: Record<string, unknown> = {};

    if (requestedType) {
      filter.type = requestedType;
    }

    if (search) {
      const safeSearch = escapeRegex(search);
      const searchRegex = new RegExp(safeSearch, "i");

      filter.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { genres: searchRegex },
        { languages: searchRegex },
      ];
    }

    const total = await collection.countDocuments(filter);

    const items = await collection
      .find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();

    const media = items.map((item) => ({
      ...item,
      _id: item._id ? String(item._id) : undefined,
    }));

    return NextResponse.json({
      success: true,
      data: media,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Media API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load media.",
      },
      { status: 500 }
    );
  }
}
