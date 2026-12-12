
import type { Metadata } from "next";
import UserLibrary from "@/components/profile/UserLibrary";

export const metadata: Metadata = {
  title: "Watch History",
  description: "Your latest watched movies and series on ChitroBari.",
};

export default function HistoryPage() {
  return <UserLibrary kind="history" />;
}
