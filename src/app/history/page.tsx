import type { Metadata } from "next";
import Link from "next/link";
import {
  History,
  PlayCircle,
  Clock,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Watch History",
  description: "Continue watching your movies and series on ChitroBari.",
};

export default function HistoryPage() {
  return (
    <div className="container min-h-screen py-12">
      <div className="mb-10">
        <div className="mb-3 flex items-center gap-3">
          <History size={28} className="text-violet-400" />
          <h1 className="text-3xl font-extrabold text-white">
            Watch History
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Find your recently watched movies and continue where you left off.
        </p>
      </div>

      <div className="mb-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#14141f] p-5">
          <div className="mb-3 flex items-center gap-3">
            <PlayCircle size={23} className="text-violet-400" />
            <h2 className="font-bold text-white">
              Continue Watching
            </h2>
          </div>
          <p className="text-sm text-gray-400">
            Your unfinished movies and episodes will appear here.
          </p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#14141f] p-5">
          <div className="mb-3 flex items-center gap-3">
            <Clock size={23} className="text-violet-400" />
            <h2 className="font-bold text-white">
              Recently Watched
            </h2>
          </div>
          <p className="text-sm text-gray-400">
            Your recently watched content will be saved here.
          </p>
        </div>
      </div>

      <div className="flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-[#14141f] px-5 py-10 text-center">
        <History size={42} className="mb-4 text-gray-500" />

        <h2 className="text-xl font-bold text-white">
          No Watch History Yet
        </h2>

        <p className="mt-3 max-w-md text-sm leading-6 text-gray-400">
          Start watching something on ChitroBari.
          Your viewing history will appear here after the
          watch-history system is connected.
        </p>

        <Link
          href="/movies"
          className="mt-6 rounded-lg bg-violet-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          Explore Movies
        </Link>
      </div>
    </div>
  );
}
