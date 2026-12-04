
import Link from "next/link";
import {
  ArrowRight,
  Clapperboard,
  Film,
  Sparkles,
  Tv,
} from "lucide-react";

import type { Media } from "@/types/media";
import MediaGrid from "@/components/media/MediaGrid";

interface HomeMediaSectionProps {
  title: string;
  subtitle?: string;
  items: Media[];
  viewAllHref?: string;
  emptyMessage?: string;
  loading?: boolean;
}

export default function HomeMediaSection({
  title,
  subtitle,
  items,
  viewAllHref,
  emptyMessage,
  loading = false,
}: HomeMediaSectionProps) {
  const isSeries =
    title.toLowerCase().includes("series") ||
    title.toLowerCase().includes("tv");

  const SectionIcon = isSeries ? Tv : Film;

  return (
    <section className="cb-home-section container relative py-8 sm:py-10">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -left-16 top-10 h-40 w-40 rounded-full bg-violet-600/[0.06] blur-[75px]" />

      <div className="relative mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-violet-400 sm:text-xs">
            <Sparkles size={14} />
            CHITROBARI COLLECTION
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10 text-violet-300 shadow-lg shadow-violet-950/20">
              <SectionIcon size={21} />
            </div>

            <div className="min-w-0">
              <h2 className="text-xl font-black tracking-tight text-white sm:text-2xl lg:text-3xl">
                {title}
              </h2>

              {subtitle && (
                <p className="mt-1 text-xs leading-5 text-gray-400 sm:text-sm">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-xs font-bold text-gray-300 transition-all duration-300 hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white sm:px-4 sm:text-sm"
          >
            View All
            <ArrowRight
              size={15}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        )}
      </div>

      {/* Section count */}
      {!loading && items.length > 0 && (
        <div className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500 sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          {items.length} titles available
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#14141f]"
            >
              <div className="cb-home-skeleton aspect-[2/3] w-full" />

              <div className="space-y-3 p-3">
                <div className="cb-home-skeleton h-3 w-4/5 rounded" />
                <div className="cb-home-skeleton h-2 w-2/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <MediaGrid
          items={items}
          emptyMessage={
            emptyMessage ||
            `No ${title.toLowerCase()} available yet.`
          }
        />
      )}

      <style jsx global>{`
        .cb-home-section {
          animation: cbHomeSectionEnter 0.6s ease-out both;
        }

        .cb-home-skeleton {
          position: relative;
          overflow: hidden;
          background: linear-gradient(
            110deg,
            #171724 8%,
            #27243a 18%,
            #171724 33%
          );
          background-size: 200% 100%;
          animation: cbHomeSkeleton 1.7s linear infinite;
        }

        @keyframes cbHomeSkeleton {
          to {
            background-position-x: -200%;
          }
        }

        @keyframes cbHomeSectionEnter {
          from {
            opacity: 0;
            transform: translateY(12px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-home-section,
          .cb-home-skeleton {
            animation: none !important;
          }
        }
      `}</style>
    </section>
  );
}
