
import "server-only";

import { createHash } from "crypto";
import { NextRequest } from "next/server";
import { getDatabase } from "@/lib/mongodb";

const GUEST_COOKIE = "cb_guest_session";
const ADMIN_COOKIE = "cb_admin_session";

const GUEST_INACTIVITY_DAYS = 90;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface AuthenticatedAccount {
  role: "guest" | "admin";
  guestId?: string;
  name?: string;
  profilePicture?: string | null;
}

export async function getCurrentAccount(
  request: NextRequest
): Promise<AuthenticatedAccount | null> {
  try {
    const db = await getDatabase();

    // 1. Admin session verification
    const adminToken = request.cookies.get(ADMIN_COOKIE)?.value;

    if (adminToken) {
      const adminSession = await db
        .collection("admin_sessions")
        .findOne({
          sessionHash: hashToken(adminToken),
          role: "admin",
          expiresAt: { $gt: new Date() },
        });

      if (adminSession) {
        return {
          role: "admin",
        };
      }
    }

    // 2. Guest session verification
    const guestToken = request.cookies.get(GUEST_COOKIE)?.value;

    if (!guestToken) {
      return null;
    }

    const guests = db.collection("guest_accounts");

    const guest = await guests.findOne({
      sessionHash: hashToken(guestToken),
      role: "guest",
      status: "active",
    });

    if (!guest) {
      return null;
    }

    const lastActiveAt = guest.lastActiveAt
      ? new Date(guest.lastActiveAt)
      : new Date(guest.createdAt);

    const inactivityLimit =
      GUEST_INACTIVITY_DAYS * 24 * 60 * 60 * 1000;

    if (
      Number.isNaN(lastActiveAt.getTime()) ||
      Date.now() - lastActiveAt.getTime() > inactivityLimit
    ) {
      return null;
    }

    await guests.updateOne(
      { _id: guest._id },
      {
        $set: {
          lastActiveAt: new Date(),
        },
      }
    );

    return {
      role: "guest",
      guestId: guest.guestId,
      name: guest.name,
      profilePicture: guest.profilePicture ?? null,
    };
  } catch (error) {
    console.error("Session verification error:", error);
    return null;
  }
}
