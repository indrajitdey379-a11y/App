
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "crypto";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

const COOKIE_NAME = "cb_admin_session";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    redirect("/");
  }

  try {
    const db = await getDatabase();

    const session = await db.collection("admin_sessions").findOne({
      sessionHash: hashToken(token),
      role: "admin",
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      redirect("/");
    }
  } catch (error) {
    console.error("Admin authorization error:", error);
    redirect("/");
  }

  return <>{children}</>;
}
