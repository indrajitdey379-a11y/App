
import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDatabase } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid media ID.",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const media = await db
      .collection("website_media")
      .findOne({
        _id: new ObjectId(id),
      });

    if (!media) {
      return NextResponse.json(
        {
          success: false,
          message: "Media not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        ...media,
        _id: String(media._id),
      },
    });
  } catch (error) {
    console.error("Media details API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load media details.",
      },
      { status: 500 }
    );
  }
}
