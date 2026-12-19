
"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Loader2,
  Film,
  ExternalLink,
  Sparkles,
  Star,
  Clapperboard,
  ChevronRight,
} from "lucide-react";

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

interface DetailsData {
  cast?: CastMember[];
  crew?: CrewMember[];
  similar?: SimilarItem[];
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
  data?: DetailsData;
  message?: string;
}

/* ------------------------------
   PERSON ITEM
-------------------------------- */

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
    <article className="group w-[112px] shrink-0 snap-start sm:w-[130px]">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-white/[0.07] bg-[#171b28] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-red-500/40 group-hover:shadow-lg group-hover:shadow-red-950/20">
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
            <UserRound size={34} className="text-gray-600" />
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
      </div>

      <p
        className="mt-2 truncate text-xs font-bold text-white transition-colors duration-300 group-hover:text-red-300"
        title={name}
      >
        {name}
      </p>

      <p
        className="mt-1 line-clamp-2 min-h-7 text-[10px] leading-4 text-gray-500"
        title={role}
      >
        {role || "Not Available"}
      </p>
    </article>
  );
}

/* ------------------------------
   SIMILAR MOVIE ITEM
-------------------------------- */

function SimilarMovieItem({
  item,
  type,
}: {
  item: SimilarItem;
  type: "movie" | "series";
}) {
  const tmdbType = type === "series" ? "tv" : "movie";

  const tmdbUrl =
    `https://www.themoviedb.org/${tmdbType}/${item.id}`;

  return (
    <a
      href={tmdbUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group w-[132px] shrink-0 snap-start text-left sm:w-[155px]"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-white/[0.07] bg-[#171b28] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-red-500/40 group-hover:shadow-xl group-hover:shadow-red-950/20">
        {item.poster ? (
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film size={34} className="text-gray-600" />
          </div>
        )}

        {item.rating !== null && (
          <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md border border-white/10 bg-black/80 px-2 py-1 text-[10px] font-bold text-yellow-400 backdrop-blur">
            <Star size={10} fill="currentColor" />
            {item.rating.toFixed(1)}
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 to-transparent" />

        <span className="absolute bottom-2 right-2 rounded-md border border-white/10 bg-black/70 p-1.5 text-white opacity-0 transition-all duration-300 group-hover:opacity-100">
          <ExternalLink size={12} />
        </span>
      </div>

      <p
        className="mt-2 line-clamp-2 text-xs font-bold leading-5 text-white transition-colors duration-300 group-hover:text-red-300"
        title={item.title}
      >
        {item.title}
      </p>

      <p className="mt-1 text-[10px] text-gray-500">
        {item.releaseYear || "Year unavailable"}
      </p>
    </a>
  );
}

/* ------------------------------
   HORIZONTAL SWIPE ROW
-------------------------------- */

function HorizontalRow({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-3 touch-pan-x [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20">
      <div className="flex w-max min-w-full snap-x snap-mandatory gap-4">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------
   SECTION HEADING
-------------------------------- */

function RowHeading({
  title,
  subtitle,
  icon,
  count,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  count?: number;
}) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/[0.08] text-red-400">
          {icon}
        </div>

        <div className="min-w-0">
          <h3 className="text-sm font-black tracking-wide text-white sm:text-base">
            {title}
          </h3>

          <p className="mt-0.5 text-[9px] font-medium tracking-wider text-gray-500">
            {subtitle}
          </p>
        </div>
      </div>

      {typeof count === "number" && (
        <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[9px] font-bold text-gray-400">
          {count}
        </span>
      )}
    </div>
  );
}

/* ------------------------------
   MAIN COMPONENT
-------------------------------- */

export default function TMDBCastCrew({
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
        /* STEP 1: SEARCH TMDB TITLE */

        const searchParams = new URLSearchParams({
          q: title,
          type,
        });

        if (year) {
          searchParams.set("year", String(year));
        }

        const searchResponse = await fetch(
          `/api/tmdb/poster?${searchParams.toString()}`,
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

        /* STEP 2: LOAD TMDB DETAILS */

        const detailsParams = new URLSearchParams({
          id: String(searchResult.data.tmdbId),
          type,
        });

        const detailsResponse = await fetch(
          `/api/tmdb/details?${detailsParams.toString()}`,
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

        /* STEP 3: SAVE CAST */

        setCast(
          Array.isArray(detailsResult.data.cast)
            ? detailsResult.data.cast
            : []
        );

        /* STEP 4: SAVE CREW */

        setCrew(
          Array.isArray(detailsResult.data.crew)
            ? detailsResult.data.crew
            : []
        );

        /* STEP 5: SAVE SIMILAR MOVIES */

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
            "[ChitroBari Cast & Crew]",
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

  /* ------------------------------
     LOADING
  -------------------------------- */

  if (loading) {
    return (
      <section className="mt-9 border-t border-white/10 pt-7">
        <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
          <Loader2
            size={18}
            className="animate-spin text-red-400"
          />

          <div>
            <p className="text-xs font-bold text-gray-300">
              Loading Movie Details...
            </p>

            <p className="mt-1 text-[10px] text-gray-600">
              Preparing cast, crew and recommendations
            </p>
          </div>
        </div>
      </section>
    );
  }

  /* ------------------------------
     NO DATA
  -------------------------------- */

  if (
    failed ||
    (cast.length === 0 &&
      crew.length === 0 &&
      similar.length === 0)
  ) {
    return null;
  }

  /* ------------------------------
     MAIN CONTENT
  -------------------------------- */

  return (
    <section className="mt-9 min-w-0 border-t border-white/10 pt-7">

      {/* ==========================
          CAST
      =========================== */}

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

      {/* ==========================
          CREW
      =========================== */}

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

      {/* ==========================
          RELATED MOVIES
          ALWAYS BELOW CREW
      =========================== */}

      {similar.length > 0 && (
        <div className="min-w-0 border-t border-white/10 pt-7">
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
                type={type}
              />
            ))}
          </HorizontalRow>
        </div>
      )}

      {/* ==========================
          MORE FROM CHITROBARI
      =========================== */}

      <div className="mt-9 overflow-hidden rounded-2xl border border-red-500/15 bg-gradient-to-r from-[#17101a] via-[#121522] to-[#10131d] p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400">
            <Sparkles size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black tracking-[0.22em] text-red-400">
              CHITROBARI ENTERTAINMENT
            </p>

            <h3 className="mt-1 text-sm font-black text-white sm:text-base">
              More Stories. More Entertainment.
            </h3>

            <p className="mt-1 text-[10px] leading-5 text-gray-500">
              Discover movies, web series and more on ChitroBari.
            </p>
          </div>

          <a
            href="/"
            aria-label="Explore ChitroBari"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-gray-300 transition-all duration-300 hover:translate-x-1 hover:border-red-500/40 hover:bg-red-500/10 hover:text-white"
          >
            <ChevronRight size={18} />
          </a>
        </div>
      </div>

      {/* ==========================
          FOOTER
      =========================== */}

      <div className="mt-8 flex flex-col items-center justify-center border-t border-white/[0.06] pt-6 text-center">
        <div className="flex items-center gap-2 text-red-400">
          <Clapperboard size={15} />

          <span className="text-[10px] font-black tracking-[0.25em]">
            CHITROBARI
          </span>
        </div>

        <p className="mt-2 text-[9px] font-semibold tracking-[0.2em] text-gray-600">
          ENTERTAINMENT • MOVIES • WEB SERIES
        </p>

        <p className="mt-3 text-[9px] text-gray-700">
          THANKS FOR EXPLORING
        </p>
      </div>
    </section>
  );
}
