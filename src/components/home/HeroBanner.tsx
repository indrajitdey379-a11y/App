
import Link from "next/link";
import { Play, Film, Sparkles } from "lucide-react";
import SearchBar from "@/components/common/SearchBar";

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#10101c]">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-600/20 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px]" />

      <div className="container relative grid min-h-[440px] items-center gap-10 py-16 md:grid-cols-2 md:py-20">
        <div>
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-300">
            <Sparkles size={15} />
            Welcome to ChitroBari
          </div>

          <h1 className="max-w-xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            Your Next
            <span className="block text-violet-400">
              Favourite Story
            </span>
            Starts Here.
          </h1>

          <p className="mt-5 max-w-lg text-sm leading-7 text-gray-400 sm:text-base">
            Discover movies and series, explore new stories,
            and find your next entertainment destination.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/movies"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-bold text-white transition hover:bg-violet-700"
            >
              <Play size={18} fill="currentColor" />
              Explore Movies
            </Link>

            <Link
              href="/series"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 font-bold text-white transition hover:bg-white/10"
            >
              <Film size={18} />
              Explore Series
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-lg">
          <div className="mb-4 text-sm font-semibold text-gray-300">
            Find your entertainment
          </div>

          <SearchBar />

          <div className="mt-5 flex flex-wrap gap-2 text-xs text-gray-400">
            <span className="rounded-full border border-white/10 px-3 py-2">
              Movies
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2">
              Web Series
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2">
              Bengali
            </span>
            <span className="rounded-full border border-white/10 px-3 py-2">
              Hindi
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
