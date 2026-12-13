
import { NextRequest, NextResponse } from "next/server";
import {
  randomBytes,
  createHash,
  timingSafeEqual,
} from "crypto";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "cb_admin_session";
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface AdminLoginAttempt {
  key: string;
  attempts: number;
  expiresAt: Date;
}

function hashToken(token: string) {
  return createHash("sha256")
    .update(token)
    .digest("hex");
}

function safeCompare(a: string, b: string) {
  const first = Buffer.from(a, "utf8");
  const second = Buffer.from(b, "utf8");

  return (
    first.length === second.length &&
    timingSafeEqual(first, second)
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400 }
      );
    }

    const username =
      typeof body.username === "string"
        ? body.username.trim()
        : "";

    const password =
      typeof body.password === "string"
        ? body.password
        : "";

    if (
      !username ||
      !password ||
      username.length > 100 ||
      password.length > 256
    ) {
      return NextResponse.json(
        { error: "Invalid Admin ID or Password." },
        { status: 401 }
      );
    }

    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
      return NextResponse.json(
        { error: "Admin credentials are not configured." },
        { status: 503 }
      );
    }

    const db = await getDatabase();

    const attempts =
      db.collection<AdminLoginAttempt>(
        "admin_login_attempts"
      );

    const sessions = db.collection("admin_sessions");

    // Automatically remove expired rate-limit records.
    await attempts.createIndex(
      { expiresAt: 1 },
      { expireAfterSeconds: 0 }
    );

    // Each rate-limit key must be unique.
    await attempts.createIndex(
      { key: 1 },
      {
        unique: true,
        partialFilterExpression: {
          key: { $type: "string" },
        },
      }
    );

    const forwardedFor =
      request.headers.get("x-forwarded-for");

    const ip =
      forwardedFor?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";

    const normalizedUsername = username.toLowerCase();

    // Hash IP and username instead of storing them directly.
    const rateKey = createHash("sha256")
      .update(`${ip}:${normalizedUsername}`)
      .digest("hex");

    const now = new Date();

    const existing = await attempts.findOne({
      key: rateKey,
      expiresAt: { $gt: now },
    });

    if (
      existing &&
      existing.attempts >= MAX_ATTEMPTS
    ) {
      return NextResponse.json(
        {
          error:
            "Too many failed attempts. Try again after 15 minutes.",
        },
        {
          status: 429,
          headers: {
            "Retry-After": String(WINDOW_MS / 1000),
          },
        }
      );
    }

    const validCredentials =
      safeCompare(username, adminUsername.trim()) &&
      safeCompare(password, adminPassword);

    if (!validCredentials) {
      const expiresAt = new Date(
        Date.now() + WINDOW_MS
      );

      const result = await attempts.findOneAndUpdate(
        { key: rateKey },
        [
          {
            $set: {
              key: rateKey,
              attempts: {
                $cond: [
                  { $gt: ["$expiresAt", now] },
                  {
                    $add: [
                      { $ifNull: ["$attempts", 0] },
                      1,
                    ],
                  },
                  1,
                ],
              },
              expiresAt: {
                $cond: [
                  { $gt: ["$expiresAt", now] },
                  "$expiresAt",
                  expiresAt,
                ],
              },
            },
          },
        ],
        {
          upsert: true,
          returnDocument: "after",
        }
      );

      const failedCount = result?.attempts ?? 1;

      if (failedCount >= MAX_ATTEMPTS) {
        return NextResponse.json(
          {
            error:
              "Too many failed attempts. Try again after 15 minutes.",
          },
          {
            status: 429,
            headers: {
              "Retry-After": String(WINDOW_MS / 1000),
            },
          }
        );
      }

      return NextResponse.json(
        { error: "Invalid Admin ID or Password." },
        { status: 401 }
      );
    }

    // Successful login clears the failed-attempt counter.
    await attempts.deleteOne({
      key: rateKey,
    });

    // Generate a secure random session token.
    const token = randomBytes(32).toString("hex");

    await sessions.insertOne({
      sessionHash: hashToken(token),
      role: "admin",
      username: adminUsername,
      createdAt: new Date(),
      expiresAt: new Date(
        Date.now() + 24 * 60 * 60 * 1000
      ),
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
