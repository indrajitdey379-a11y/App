"use client";

import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  Loader2,
  Film,
  ExternalLink,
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
    <div className="w-[105px] shrink-0 snap-start sm:w-[120px]">
      <div className="aspect-[3/4] overflow-hidden rounded-xl bg-[#171b28]">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <UserRound size={30} className="text-gray-600" />
          </div>
        )}
      </div>

      <p
        className="mt-2 truncate text-xs font-bold text-white"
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
    </div>
  );
}

function SimilarMovieItem({
  item,
  type,
}: {
  item: SimilarItem;
  type: "movie" | "series";
}) {
  const tmdbType = type === "series" ? "tv" : "movie";
  const tmdbUrl = `https://www.themoviedb.org/${tmdbType}/${item.id}`;

  return (
    <a
      href={tmdbUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group w-[125px] shrink-0 snap-start text-left sm:w-[145px]"
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[#171b28]">
        {item.poster ? (
          <img
            src={item.poster}
            alt={item.title}
            loading="lazy"
            draggable={false}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Film size={30} className="text-gray-600" />
          </div>
        )}

        {item.rating !== null && (
          <span className="absolute left-2 top-2 rounded-md bg-black/80 px-2 py-1 text-[10px] font-bold text-yellow-400">
            ★ {item.rating.toFixed(1)}
          </span>
        )}

        <span className="absolute bottom-2 right-2 rounded-md bg-black/75 p-1.5 text-white opacity-0 transition group-hover:opacity-100">
          <ExternalLink size={12} />
        </span>
      </div>

      <p
        className="mt-2 line-clamp-2 text-xs font-bold leading-5 text-white"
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

function HorizontalRow({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className="w-full min-w-0 overflow-x-auto overscroll-x-contain pb-3 touch-pan-x [scrollbar-width:thin] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20"
    >
      <div className="flex w-max min-w-full snap-x snap-mandatory gap-4">
        {children}
      </div>
    </div>
  );
}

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
          console.error("[ChitroBari Cast & Crew]", error);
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
      <section className="mt-9 border-t border-white/10 pt-7">
        <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
          <Loader2
            size={16}
            className="animate-spin text-red-400"
          />
          Loading Cast & Crew...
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
    <section className="mt-9 min-w-0 border-t border-white/10 pt-7">
      {/* CAST */}
      {cast.length > 0 && (
        <div className="mb-8 min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-red-400" />
              <h3 className="text-base font-black text-white">
                Cast
              </h3>
            </div>

            <span className="text-[10px] font-semibold text-gray-500">
              {cast.length} Members
            </span>
          </div>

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

      {/* CREW */}
      {crew.length > 0 && (
        <div className="mb-9 min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <UserRound size={18} className="text-red-400" />
              <h3 className="text-base font-black text-white">
                Crew
              </h3>
            </div>

            <span className="text-[10px] font-semibold text-gray-500">
              {crew.length} Members
            </span>
          </div>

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

      {/* SIMILAR MOVIES - BELOW CREW */}
      {similar.length > 0 && (
        <div className="min-w-0 border-t border-white/10 pt-7">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Film size={18} className="text-red-400" />
              <h3 className="text-base font-black text-white">
                You May Also Like
              </h3>
            </div>

            <span className="text-[10px] font-semibold text-gray-500">
              Similar Titles
            </span>
          </div>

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
    </section>
  );
}
