"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Film,
  Play,
  Sparkles,
  Tv,
} from "lucide-react";

import { useMedia } from "@/hooks/useMedia";
import MediaGrid from "@/components/media/MediaGrid";
import SearchBar from "@/components/common/SearchBar";
import type { Media } from "@/types/media";

function SectionHeading({
  title,
  subtitle,
  href,
  icon,
}: {
  title: string;
  subtitle: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-white sm:text-xl">
            {title}
          </h2>
          <p className="mt-0.5 text-[11px] text-gray-500">
            {subtitle}
          </p>
        </div>
      </div>

      <Link
        href={href}
        className="flex shrink-0 items-center gap-1 text-xs font-bold text-violet-300 transition hover:text-white"
      >
        View All <ArrowRight size={14} />
      </Link>
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse overflow-hidden rounded-xl border border-white/5 bg-white/[0.035]"
        >
          <div className="aspect-[2/3] bg-white/[0.07]" />
          <div className="space-y-2 p-3">
            <div className="h-3 w-4/5 rounded bg-white/10" />
            <div className="h-2 w-2/5 rounded bg-white/[0.07]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function MediaSection({
  title,
  subtitle,
  icon,
  items,
  loading,
  error,
  href,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: Media[];
  loading: boolean;
  error: string | null;
  href: string;
}) {
  return (
    <section className="mb-12">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        icon={icon}
        href={href}
      />

      {loading ? (
        <LoadingGrid />
      ) : error ? (
        <div className="rounded-xl border border-red-400/15 bg-red-500/5 p-5 text-sm text-red-300">
          {error}
        </div>
      ) : (
        <MediaGrid
          items={items}
          emptyMessage="এই মুহূর্তে এখানে কোনো কনটেন্ট পাওয়া যায়নি।"
        />
      )}
    </section>
  );
}

export default function HomePage() {
  const movies = useMedia({
    type: "movie",
    page: 1,
    limit: 12,
  });

  const series = useMedia({
    type: "series",
    page: 1,
    limit: 12,
  });

  const latest = useMedia({
    page: 1,
    limit: 12,
  });

  const featured = latest.media[0];

  return (
    <main className="min-h-screen overflow-hidden bg-[#080810] text-white">
      {/* HERO */}
      <section className="relative isolate overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_20%,rgba(124,58,237,0.25),transparent_48%),radial-gradient(ellipse_at_10%_90%,rgba(37,99,235,0.12),transparent_45%)]" />

        <div className="absolute -right-24 top-10 -z-10 h-72 w-72 rounded-full bg-violet-600/10 blur-[100px]" />

        <div className="mx-auto max-w-7xl px-4 pb-12 pt-12 sm:px-6 sm:pb-16 sm:pt-16 lg:px-8">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-violet-200">
            <Sparkles size={12} />
            WELCOME TO CHITROBARI
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <h1 className="max-w-2xl text-3xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Your Next
                <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-purple-500 bg-clip-text text-transparent">
                  Favourite Movie
                </span>
                Starts Here.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base">
                Explore movies and web series in one place.
                Discover something new and enjoy the ChitroBari
                entertainment experience.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/movies"
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-xs font-extrabold shadow-lg shadow-violet-900/30 transition hover:bg-violet-500"
                >
                  <Play size={15} fill="currentColor" />
                  Explore Movies
                </Link>

                <Link
                  href="/series"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 text-xs font-bold text-gray-200 transition hover:border-violet-400/40 hover:bg-white/10"
                >
                  <Tv size={15} />
                  Web Series
                </Link>
              </div>
            </div>

            <div className="relative hidden min-h-[230px] items-center justify-center lg:flex">
              <div className="absolute h-56 w-56 rounded-full border border-violet-400/10" />
              <div className="absolute h-44 w-44 rounded-full border border-violet-400/15" />
              <div className="absolute h-32 w-32 rounded-full bg-violet-600/20 blur-3xl" />

              <div className="relative flex h-36 w-36 rotate-[-8deg] items-center justify-center rounded-[30px] border border-violet-300/20 bg-gradient-to-br from-violet-500/25 to-[#171022] shadow-2xl shadow-violet-950/50">
                <Clapperboard
                  size={70}
                  strokeWidth={1.1}
                  className="text-violet-200"
                />
                <Sparkles
                  size={22}
                  className="absolute -right-3 -top-3 text-fuchsia-300"
                />
              </div>
            </div>
          </div>

          {/* SEARCH */}
          <div className="mt-10">
            <SearchBar placeholder="Search movies, web series..." />
          </div>
        </div>
      </section>

      {/* CATALOGUE */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <MediaSection
          title="Latest Movies"
          subtitle="Recently added movies"
          icon={<Film size={19} />}
          items={movies.media}
          loading={movies.loading}
          error={movies.error}
          href="/movies"
        />

        <MediaSection
          title="Web Series"
          subtitle="Explore available series"
          icon={<Tv size={19} />}
          items={series.media}
          loading={series.loading}
          error={series.error}
          href="/series"
        />

        <MediaSection
          title="Recently Added"
          subtitle="Latest additions to ChitroBari"
          icon={<Sparkles size={19} />}
          items={latest.media}
          loading={latest.loading}
          error={latest.error}
          href="/search"
        />

        {/* BOTTOM BANNER */}
        <section className="relative overflow-hidden rounded-2xl border border-violet-400/15 bg-gradient-to-r from-violet-950/70 via-[#171126] to-[#10101c] p-6 sm:p-9">
          <div className="absolute -right-10 -top-20 h-52 w-52 rounded-full bg-violet-500/15 blur-3xl" />

          <div className="relative">
            <p className="text-[10px] font-bold tracking-[0.2em] text-violet-300">
              CHITROBARI ENTERTAINMENT
            </p>

            <h2 className="mt-2 text-xl font-black sm:text-2xl">
              Find Your Next Favourite.
            </h2>

            <p className="mt-2 max-w-lg text-xs leading-6 text-gray-400 sm:text-sm">
              Browse the available collection and discover
              movies and series you might enjoy.
            </p>

            <Link
              href="/movies"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-extrabold text-black transition hover:bg-violet-100"
            >
              Browse Collection <ArrowRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
