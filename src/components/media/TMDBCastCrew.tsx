File: "src/components/media/TMDBCastCrew.tsx"

"use client";

import { useEffect, useState } from "react";
import { Users, UserRound, Loader2 } from "lucide-react";

interface Props {
  title: string;
  type: "movie" | "series";
  year?: number | null;
}

interface CastMember {
  id: number;
  name: string;
  originalName?: string;
  character: string;
  department?: string;
  profile: string | null;
}

interface CrewMember {
  id: number;
  name: string;
  job: string;
  department?: string;
  profile: string | null;
}

interface DetailsData {
  cast?: CastMember[];
  crew?: CrewMember[];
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
    <div className="w-[104px] shrink-0 sm:w-[120px]">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-[#171b28]">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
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

export default function TMDBCastCrew({
  title,
  type,
  year,
}: Props) {
  const [cast, setCast] = useState<CastMember[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCastCrew() {
      setLoading(true);
      setFailed(false);
      setCast([]);
      setCrew([]);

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
          throw new Error("TMDB cast and crew unavailable.");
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
          <Loader2 size={16} className="animate-spin text-red-400" />
          Loading Cast & Crew...
        </div>
      </section>
    );
  }

  if (failed || (cast.length === 0 && crew.length === 0)) {
    return null;
  }

  return (
    <section className="mt-9 border-t border-white/10 pt-7">
      {cast.length > 0 && (
        <div className="mb-8">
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

          <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]">
            {cast.map((person) => (
              <PersonItem
                key={person.id}
                name={person.name}
                role={person.character || "Actor"}
                image={person.profile}
              />
            ))}
          </div>
        </div>
      )}

      {crew.length > 0 && (
        <div>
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

          <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]">
            {crew.map((person) => (
              <PersonItem
                key={`${person.id}-${person.job}`}
                name={person.name}
                role={person.job}
                image={person.profile}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
