
import type { Metadata } from "next";
import UserLibrary from "@/components/profile/UserLibrary";

export const metadata: Metadata = {
  title: "My Watchlist",
  description: "Your saved movies and series on ChitroBari.",
};

export default function WatchlistPage() {
  return <UserLibrary kind="watchlist" />;
}
