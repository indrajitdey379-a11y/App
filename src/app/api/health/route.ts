
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { checkBotDatabase } from "@/lib/telegram/bot-database";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  let databaseConnected = false;
  let botDatabaseAccessible = false;

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    databaseConnected = true;
  } catch (error) {
    console.error("[ChitroBari] Database health check failed:", error);
  }

  if (databaseConnected) {
    botDatabaseAccessible = await checkBotDatabase();
  }

  const healthy =
    databaseConnected && botDatabaseAccessible;

  return NextResponse.json(
    {
      success: healthy,
      application: "ChitroBari",
      status: healthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
    },
    {
      status: healthy ? 200 : 503,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
