
import { useEffect, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Loader2,
} from "lucide-react";

import {
  addToWatchlist,
  getWatchlist,
  removeFromWatchlist,
} from "../lib/guest-library";

interface Props {
  id: string;
  title: string;
  poster?: string | null;
  type: "movie" | "series";
  className?: string;
}

export default function WatchlistButton({
  id,
  title,
  poster,
  type,
  className = "",
}: Props) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      setSaved(
        getWatchlist().some((item) => item.id === id)
      );
    } catch {
      setError("Watchlist is unavailable on this device.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  function toggleWatchlist() {
    if (loading || !id || !title.trim()) return;

    setError("");

    try {
      if (saved) {
        removeFromWatchlist(id);
        setSaved(false);
      } else {
        addToWatchlist({
          id,
          title,
          poster: poster || undefined,
          type,
          updatedAt: Date.now(),
        });

        setSaved(true);
      }
    } catch {
      setError("Unable to update your Watchlist.");
    }
  }

  return (
    <div className="min-w-0">
      <button
        type="button"
        disabled={loading || !id}
        onClick={toggleWatchlist}
        aria-pressed={saved}
        className={`
          inline-flex min-h-11 items-center justify-center
          gap-2 rounded-xl border px-4 py-3
          text-xs font-black
          transition-all duration-200
          active:translate-y-1 active:shadow-none
          disabled:cursor-not-allowed disabled:opacity-50
          ${
            saved
              ? `
                border-cyan-300/40
                bg-gradient-to-br from-cyan-400/20 to-blue-950/40
                text-cyan-200
                shadow-[0_5px_0_rgba(0,25,40,0.75),0_9px_18px_rgba(0,0,0,0.25)]
              `
              : `
                border-cyan-300/20
                bg-gradient-to-br from-[#07516a] to-[#032b40]
                text-slate-100
                shadow-[0_5px_0_rgba(0,18,30,0.8),0_9px_18px_rgba(0,0,0,0.25)]
                hover:border-cyan-300/50
                hover:text-cyan-200
              `
          }
          ${className}
        `}
      >
        {loading ? (
          <Loader2
            size={16}
            className="animate-spin text-cyan-300"
          />
        ) : saved ? (
          <BookmarkCheck
            size={16}
            className="text-cyan-300"
          />
        ) : (
          <Bookmark size={16} />
        )}

        {loading
          ? "PLEASE WAIT"
          : saved
            ? "SAVED TO WATCHLIST"
            : "ADD TO WATCHLIST"}
      </button>

      {error && (
        <p className="mt-2 text-[10px] text-cyan-200">
          {error}
        </p>
      )}
    </div>
  );
}
