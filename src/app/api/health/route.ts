
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  checkBotDatabase,
  getBotCollectionInfo,
} from "@/lib/telegram/bot-database";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  let databaseConnected = false;
  let botCollectionAccessible = false;

  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    databaseConnected = true;
  } catch (error) {
    console.error("[ChitroBari] MongoDB health check failed:", error);
  }

  if (databaseConnected) {
    try {
      botCollectionAccessible = await checkBotDatabase();
    } catch (error) {
      console.error("[ChitroBari] Bot collection health check failed:", error);
    }
  }

  const botInfo = getBotCollectionInfo();
  const healthy = databaseConnected && botCollectionAccessible;

  return NextResponse.json(
    {
      success: healthy,
      application: "ChitroBari",
      status: healthy ? "healthy" : "degraded",
      database: {
        connected: databaseConnected,
        name: databaseConnected ? botInfo.database : null,
      },
      telegramBotIndex: {
        accessible: botCollectionAccessible,
        collection: botInfo.collection,
        access: "read-only",
      },
      deliveryService: {
        status: "not_configured",
        message: "Delivery Service setup is pending.",
      },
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
