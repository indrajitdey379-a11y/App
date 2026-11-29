import type { Metadata } from "next";
import Link from "next/link";
import {
  Tv,
  Plus,
  Search,
  ArrowLeft,
  Info,
  Layers,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Series",
  description: "Manage ChitroBari series and episodes.",
};

export default function AdminSeriesPage() {
  return (
    <div className="container min-h-screen py-10">
      <Link
        href="/admin"
        className="mb-7 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-violet-400"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <Tv size={27} className="text-violet-400" />
            <h1 className="text-3xl font-extrabold text-white">
              Manage Series
            </h1>
          </div>

          <p className="text-sm text-gray-400">
            Manage series, seasons and episodes.
          </p>
        </div>

        <button
          type="button"
          disabled
          className="flex cursor-not-allowed items-center gap-2 rounded-lg bg-violet-600/50 px-4 py-3 text-sm font-bold text-white/70"
        >
          <Plus size={18} />
          Add Series
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#14141f] p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4">
          <Search size={18} className="shrink-0 text-gray-500" />

          <input
            type="search"
            placeholder="Search series..."
            aria-label="Search series"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>

        <span className="text-sm text-gray-400">
          Total Series: 0
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#14141f]">
        <div className="grid grid-cols-12 gap-3 border-b border-white/10 px-5 py-4 text-xs font-bold uppercase text-gray-400">
          <div className="col-span-7 sm:col-span-6">Series</div>
          <div className="col-span-3 hidden sm:block">Seasons</div>
          <div className="col-span-5 sm:col-span-3 text-right">Episodes</div>
        </div>

        <div className="flex min-h-[250px] flex-col items-center justify-center px-5 py-12 text-center">
          <Layers size={42} className="mb-4 text-gray-500" />

          <h2 className="font-bold text-white">
            No Series Found
          </h2>

          <p className="mt-2 max-w-md text-sm text-gray-400">
            Series will appear here after the series database
            connection is implemented.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-gray-300">
        <Info size={18} className="mt-0.5 shrink-0 text-violet-400" />
        <p>
          Series, Seasons and Episodes management will be
          activated after the database structure and admin
          authorization are implemented.
        </p>
      </div>
    </div>
  );
}
