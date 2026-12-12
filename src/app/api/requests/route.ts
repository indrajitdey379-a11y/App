
import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RequestType = "movie" | "series";

interface StoredRequest {
  _id?: ObjectId;
  userId: string;
  title: string;
  normalizedTitle: string;
  type: RequestType;
  language: string;
  releaseYear?: number;
  details: string;
  status: "pending" | "approved" | "rejected" | "completed";
  adminNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

async function getAuthenticatedUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session?.user || null;
}

function cleanText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection<StoredRequest>(
      "website_requests"
    );

    const requests = await collection
      .find({ userId: user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    return NextResponse.json({
      success: true,
      data: requests.map((item) => ({
        id: item._id ? String(item._id) : "",
        title: item.title,
        type: item.type,
        language: item.language,
        releaseYear: item.releaseYear || null,
        details: item.details,
        status: item.status,
        adminNote: item.adminNote || "",
        createdAt: item.createdAt,
      })),
    });
  } catch (error) {
    console.error("[ChitroBari] Request GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load your requests." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login before submitting a request." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request data." },
        { status: 400 }
      );
    }

    const title = cleanText(body.title, 150);
    const type = body.type;
    const language = cleanText(body.language, 50);
    const details = cleanText(body.details, 1000);

    const yearValue = Number(body.releaseYear);
    const releaseYear =
      Number.isInteger(yearValue) &&
      yearValue >= 1888 &&
      yearValue <= new Date().getFullYear() + 5
        ? yearValue
        : undefined;

    if (title.length < 2) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid title." },
        { status: 400 }
      );
    }

    if (type !== "movie" && type !== "series") {
      return NextResponse.json(
        { success: false, message: "Select Movie or Series." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const collection = db.collection<StoredRequest>(
      "website_requests"
    );

    const now = new Date();
    const normalizedTitle = title.toLocaleLowerCase("en").replace(/\s+/g, " ");

    // Limit each account to 10 submissions in 24 hours.
    const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const recentCount = await collection.countDocuments({
      userId: user.id,
      createdAt: { $gte: since },
    });

    if (recentCount >= 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Daily request limit reached. Please try again later.",
        },
        { status: 429 }
      );
    }

    // Prevent duplicate pending requests from the same user.
    const duplicate = await collection.findOne({
      userId: user.id,
      normalizedTitle,
      type,
      status: "pending",
    });

    if (duplicate) {
      return NextResponse.json(
        {
          success: false,
          message: "You have already submitted this request. Please wait for its status to update.",
        },
        { status: 409 }
      );
    }

    const newRequest: StoredRequest = {
      userId: user.id,
      title,
      normalizedTitle,
      type,
      language,
      releaseYear,
      details,
      status: "pending",
      createdAt: now,
      updatedAt: now,
    };

    const result = await collection.insertOne(newRequest);

    return NextResponse.json(
      {
        success: true,
        message: "Your request has been submitted successfully.",
        data: {
          id: String(result.insertedId),
          title,
          type,
          status: "pending",
          createdAt: now,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[ChitroBari] Request POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to submit your request. Please try again." },
      { status: 500 }
    );
  }
}
