import type { Metadata } from "next";
import Link from "next/link";
import { Heart, Film, Search } from "lucide-react";

export const metadata: Metadata = {
  title: "My Watchlist",
  description: "Your saved movies and series on ChitroBari.",
};

export default function WatchlistPage() {
  return (
    <div className="container min-h-screen py-12">
      <div className="mb-10">
        <div className="mb-3 flex items-center gap-3">
          <Heart size={28} className="text-violet-400" />
          <h1 className="text-3xl font-extrabold text-white">
            My Watchlist
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Keep your favourite movies and series in one place.
        </p>
      </div>

      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#14141f] px-5 py-12 text-center">
        <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-violet-600/15">
          <Film size={38} className="text-violet-400" />
        </div>

        <h2 className="text-xl font-bold text-white">
          Your Watchlist is Empty
        </h2>

        <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">
          You haven't saved any movies or series yet.
          Explore ChitroBari and add your favourites to
          your watchlist.
        </p>

        <Link
          href="/movies"
          className="mt-7 flex items-center gap-2 rounded-lg bg-violet-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          <Search size={17} />
          Explore Movies
        </Link>
      </div>
    </div>
  );
}
