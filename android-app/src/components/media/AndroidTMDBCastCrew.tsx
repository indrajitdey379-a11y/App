
"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Users,
  UserRound,
  Loader2,
  Film,
  Sparkles,
  Star,
  Clapperboard,
  ChevronRight,
} from "lucide-react";

const API_BASE = "https://app-zeta-ebon.vercel.app";

interface Props {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}

interface CastMember {
  id: number;
  name: string;
  character: string;
  profile: string | null;
}

interface CrewMember {
  id: number;
  name: string;
  job: string;
  profile: string | null;
}

interface SimilarItem {
  id: number;
  title: string;
  releaseYear: number | null;
  poster: string | null;
  rating: number | null;
}

interface SearchResponse {
  success: boolean;
  found?: boolean;
  data?: {
    tmdbId: number;
  } | null;
  message?: string;
}

interface DetailsResponse {
  success: boolean;
  data?: {
    cast?: CastMember[];
    crew?: CrewMember[];
    similar?: SimilarItem[];
  };
  message?: string;
}

function PersonItem({
  name,
  role,
  image,
}: {
  name: string;
  role: string;
  image: string | null;
}) {
  return (
    <article className="cb-person-item w-[112px] shrink-0 snap-start sm:w-[130px]">
      <div className="cb-person-image group relative aspect-[3/4] overflow-hidden rounded-xl border border-cyan-200/20 bg-[#06283b]">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <UserRound size={34} className="text-cyan-800" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#001522]/80 to-transparent" />
      </div>

      <p
        className="mt-2 truncate text-xs font-bold text-white"
        title={name}
      >
        {name}
      </p>

      <p
        className="mt-1 line-clamp-2 min-h-7 text-[10px] leading-4 text-cyan-100/60"
        title={role}
      >
        {role || "Not Available"}
      </p>
    </article>
  );
}

function SimilarMovieItem({
  item,
}: {
  item: SimilarItem;
}) {
  return (
    <article className="cb-similar-item w-[132px] shrink-0 snap-start text-left sm:w-[155px]">
      <div className="group relative aspect-[2/3] overflow-hidden rounded-xl border border-cyan-200/20 bg-[#06283b] shadow-[0_5px_0_rgba(0,12,22,.55),0_10px_18px_rgba(0,0,0,.25)]">
        {item.poster ? (
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film size={34} className="text-cyan-800" />
          </div>
        )}

        {item.rating !== null && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md border border-amber-200/20 bg-[#031b2b]/90 px-2 py-1 text-[10px] font-bold text-amber-300">
            <Star size={10} fill="currentColor" />
            {item.rating.toFixed(1)}
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#001522]/90 to-transparent" />
      </div>

      <p
        className="mt-2 line-clamp-2 text-xs font-bold leading-5 text-white"
        title={item.title}
      >
        {item.title}
      </p>

      <p className="mt-1 text-[10px] text-cyan-100/50">
        {item.releaseYear || "Year unavailable"}
      </p>
    </article>
  );
}

function HorizontalRow({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-3 touch-pan-x [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-cyan-200/20">
      <div className="flex w-max min-w-full snap-x snap-mandatory gap-4">
        {children}
      </div>
    </div>
  );
}

function RowHeading({
  title,
  subtitle,
  icon,
  count,
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  count?: number;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="cb-section-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-400/10 text-cyan-300">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-black tracking-wide text-white sm:text-base">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] font-medium tracking-wider text-cyan-100/45">
            {subtitle}
          </p>
        </div>
      </div>

      {typeof count === "number" && (
        <span className="shrink-0 rounded-full border border-cyan-200/15 bg-cyan-300/[0.06] px-2.5 py-1 text-[9px] font-bold text-cyan-100/60">
          {count}
        </span>
      )}
    </div>
  );
}

export default function AndroidTMDBCastCrew({
  title,
  type,
  year,
}: Props) {
  const [cast, setCast] = useState<CastMember[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [similar, setSimilar] = useState<SimilarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCastCrew() {
      setLoading(true);
      setFailed(false);

      setCast([]);
      setCrew([]);
      setSimilar([]);

      try {
        const searchParams = new URLSearchParams({
          q: title,
          type,
        });

        if (year) {
          searchParams.set("year", String(year));
        }

        const searchResponse = await fetch(
          `${API_BASE}/api/tmdb/poster?${searchParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const searchResult =
          (await searchResponse.json()) as SearchResponse;

        if (
          !searchResponse.ok ||
          !searchResult.success ||
          !searchResult.found ||
          !searchResult.data?.tmdbId
        ) {
          throw new Error("TMDB title not found.");
        }

        const detailsParams = new URLSearchParams({
          id: String(searchResult.data.tmdbId),
          type,
        });

        const detailsResponse = await fetch(
          `${API_BASE}/api/tmdb/details?${detailsParams.toString()}`,
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        const detailsResult =
          (await detailsResponse.json()) as DetailsResponse;

        if (
          !detailsResponse.ok ||
          !detailsResult.success ||
          !detailsResult.data
        ) {
          throw new Error("TMDB details unavailable.");
        }

        setCast(
          Array.isArray(detailsResult.data.cast)
            ? detailsResult.data.cast
            : []
        );

        setCrew(
          Array.isArray(detailsResult.data.crew)
            ? detailsResult.data.crew
            : []
        );

        setSimilar(
          Array.isArray(detailsResult.data.similar)
            ? detailsResult.data.similar
            : []
        );
      } catch (error) {
        if (
          error instanceof Error &&
          error.name !== "AbortError"
        ) {
          console.error(
            "[ChitroBari Android Cast & Crew]",
            error
          );

          setFailed(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    if (title.trim().length >= 2) {
      void loadCastCrew();
    } else {
      setLoading(false);
      setFailed(true);
    }

    return () => controller.abort();
  }, [title, type, year]);

  if (loading) {
    return (
      <section className="mt-9 border-t border-cyan-200/10 pt-7">
        <div className="cb-cast-loading flex items-center gap-3 rounded-xl border border-cyan-200/15 bg-[#062b40]/90 p-4">
          <Loader2
            size={18}
            className="animate-spin text-cyan-300"
          />

          <div>
            <p className="text-xs font-bold text-cyan-50">
              Loading Cast & Crew...
            </p>

            <p className="mt-1 text-[10px] text-cyan-100/45">
              Preparing actors and recommendations
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (
    failed ||
    (cast.length === 0 &&
      crew.length === 0 &&
      similar.length === 0)
  ) {
    return null;
  }

  return (
    <section className="cb-cast-crew mt-9 min-w-0 border-t border-cyan-200/10 pt-7">
      {cast.length > 0 && (
        <div className="mb-9 min-w-0">
          <RowHeading
            title="Cast"
            subtitle="MEET THE ACTORS"
            icon={<Users size={17} />}
            count={cast.length}
          />

          <HorizontalRow>
            {cast.map((person) => (
              <PersonItem
                key={person.id}
                name={person.name}
                role={person.character || "Actor"}
                image={person.profile}
              />
            ))}
          </HorizontalRow>
        </div>
      )}

      {crew.length > 0 && (
        <div className="mb-9 min-w-0">
          <RowHeading
            title="Crew"
            subtitle="BEHIND THE SCENES"
            icon={<UserRound size={17} />}
            count={crew.length}
          />

          <HorizontalRow>
            {crew.map((person) => (
              <PersonItem
                key={`${person.id}-${person.job}`}
                name={person.name}
                role={person.job}
                image={person.profile}
              />
            ))}
          </HorizontalRow>
        </div>
      )}

      {similar.length > 0 && (
        <div className="min-w-0 border-t border-cyan-200/10 pt-7">
          <RowHeading
            title="You May Also Like"
            subtitle="SIMILAR MOVIES & SERIES"
            icon={<Film size={17} />}
            count={similar.length}
          />

          <HorizontalRow>
            {similar.map((item) => (
              <SimilarMovieItem
                key={item.id}
                item={item}
              />
            ))}
          </HorizontalRow>
        </div>
      )}

      <div className="cb-entertainment-footer mt-9 overflow-hidden rounded-2xl border border-cyan-200/15 bg-gradient-to-r from-[#07364b] via-[#062b40] to-[#041e31] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="cb-footer-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-200/20 bg-cyan-300/10 text-cyan-300">
            <Sparkles size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black tracking-[0.22em] text-cyan-300">
              CHITROBARI ENTERTAINMENT
            </p>

            <h3 className="mt-1 text-sm font-black text-white sm:text-base">
              More Stories. More Entertainment.
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-cyan-100/55">
              Discover movies, web series and more on ChitroBari.
            </p>
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cyan-200/20 bg-cyan-300/10 text-cyan-200">
            <ChevronRight size={18} />
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-col items-center justify-center border-t border-cyan-200/[0.08] pt-6 text-center">
        <div className="flex items-center gap-2 text-cyan-300">
          <Clapperboard size={15} />
          <span className="text-[10px] font-black tracking-[0.25em]">
            CHITROBARI
          </span>
        </div>

        <p className="mt-2 text-[9px] font-semibold tracking-[0.2em] text-cyan-100/35">
          ENTERTAINMENT • MOVIES • WEB SERIES
        </p>

        <p className="mt-3 text-[9px] text-cyan-100/25">
          THANKS FOR EXPLORING
        </p>
      </div>

      <style>{`
        .cb-person-image {
          box-shadow:
            0 5px 0 rgba(0, 12, 22, .55),
            0 10px 18px rgba(0, 0, 0, .25),
            inset 0 1px 0 rgba(255,255,255,.12);
          transition:
            transform .25s ease,
            border-color .25s ease,
            box-shadow .25s ease;
        }

        .cb-person-item:active .cb-person-image {
          transform: translateY(2px) scale(.985);
          box-shadow:
            0 2px 0 rgba(0, 12, 22, .6),
            0 4px 8px rgba(0, 0, 0, .2);
        }

        .cb-person-item:hover .cb-person-image {
          border-color: rgba(103, 232, 249, .55);
          box-shadow:
            0 6px 0 rgba(0, 12, 22, .5),
            0 12px 20px rgba(0, 0, 0, .3),
            0 0 14px rgba(34, 211, 238, .1);
        }

        .cb-section-icon {
          box-shadow:
            0 4px 0 rgba(0, 15, 25, .45),
            0 8px 14px rgba(0, 0, 0, .2),
            inset 0 1px 0 rgba(255,255,255,.15);
        }

        .cb-cast-loading {
          box-shadow:
            0 5px 0 rgba(0, 12, 22, .4),
            0 10px 18px rgba(0, 0, 0, .2),
            inset 0 1px 0 rgba(255,255,255,.08);
        }

        .cb-entertainment-footer {
          box-shadow:
            0 6px 0 rgba(0, 12, 22, .5),
            0 12px 22px rgba(0, 0, 0, .25),
            inset 0 1px 0 rgba(255,255,255,.1);
        }

        .cb-footer-icon {
          box-shadow:
            0 4px 0 rgba(0, 12, 22, .45),
            0 8px 14px rgba(0, 0, 0, .2),
            inset 0 1px 0 rgba(255,255,255,.15);
        }

        .cb-similar-item {
          transition: transform .25s ease;
        }

        .cb-similar-item:active {
          transform: translateY(2px) scale(.985);
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-person-image,
          .cb-person-image img,
          .cb-similar-item {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}
