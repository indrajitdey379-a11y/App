
import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { getDatabase } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COOKIE_NAME = "cb_admin_session";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get(COOKIE_NAME)?.value;

    if (token) {
      const db = await getDatabase();

      await db.collection("admin_sessions").deleteOne({
        sessionHash: hashToken(token),
        role: "admin",
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Admin logged out successfully.",
    });

    response.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Admin logout error:", error);

    return NextResponse.json(
      { error: "Admin logout failed." },
      { status: 500 }
    );
  }
}
