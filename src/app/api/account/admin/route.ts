
import { NextRequest, NextResponse } from "next/server";
import { randomBytes, createHash, timingSafeEqual } from "crypto";
import argon2 from "argon2";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";

const COOKIE_NAME = "cb_admin_session";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function safeCompare(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return (
    first.length === second.length &&
    timingSafeEqual(first, second)
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminUsername || !adminPasswordHash) {
      return NextResponse.json(
        { error: "Admin credentials are not configured." },
        { status: 503 }
      );
    }

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      !safeCompare(username.trim(), adminUsername)
    ) {
      return NextResponse.json(
        { error: "Invalid Admin ID or Password." },
        { status: 401 }
      );
    }

    let passwordValid = false;

    try {
      passwordValid = await argon2.verify(
        adminPasswordHash,
        password
      );
    } catch {
      passwordValid = false;
    }

    if (!passwordValid) {
      return NextResponse.json(
        { error: "Invalid Admin ID or Password." },
        { status: 401 }
      );
    }

    const db = await getDatabase();
    const sessions = db.collection("admin_sessions");

    const token = randomBytes(32).toString("hex");

    await sessions.insertOne({
      sessionHash: hashToken(token),
      role: "admin",
      username: adminUsername,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const response = NextResponse.json({
      success: true,
      role: "admin",
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 24 * 60 * 60,
    });

    return response;
  } catch (error) {
    console.error("Admin login error:", error);

    return NextResponse.json(
      { error: "Admin login failed." },
      { status: 500 }
    );
  }
}
