
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash } from "crypto";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";

const COOKIE_NAME = "cb_guest_session";
const SESSION_DAYS = 30;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function createGuestId() {
  return `CB-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();

    if (name.length < 2 || name.length > 40) {
      return NextResponse.json(
        { error: "Name must contain 2 to 40 characters." },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const guests = db.collection("guest_accounts");

    const existingToken = request.cookies.get(COOKIE_NAME)?.value;

    // Continue the existing Guest Account on this browser.
    if (existingToken) {
      const existing = await guests.findOne({
        sessionHash: hashToken(existingToken),
        status: "active",
      });

      if (existing) {
        await guests.updateOne(
          { _id: existing._id },
          { $set: { lastActiveAt: new Date() } }
        );

        const response = NextResponse.json({
          success: true,
          guestId: existing.guestId,
          resumed: true,
        });

        response.cookies.set(COOKIE_NAME, existingToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: SESSION_DAYS * 24 * 60 * 60,
        });

        return response;
      }
    }

    const token = randomBytes(32).toString("hex");
    let guestId = createGuestId();

    while (await guests.findOne({ guestId })) {
      guestId = createGuestId();
    }

    const now = new Date();

    await guests.insertOne({
      guestId,
      name,
      role: "guest",
      status: "active",
      sessionHash: hashToken(token),
      profilePicture: null,
      watchlist: [],
      favourites: [],
      watchHistory: [],
      recentlyViewed: [],
      createdAt: now,
      lastActiveAt: now,
    });

    const response = NextResponse.json({
      success: true,
      guestId,
      resumed: false,
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_DAYS * 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Guest account error:", error);

    return NextResponse.json(
      { error: "Unable to create Guest Account. Please try again." },
      { status: 500 }
    );
  }
}
