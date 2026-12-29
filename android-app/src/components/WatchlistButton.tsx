
import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Loader2 } from "lucide-react";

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
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-black transition active:scale-[0.97] disabled:opacity-50 ${
          saved
            ? "border-orange-400/30 bg-orange-500/15 text-orange-300"
            : "border-white/10 bg-white/[0.05] text-gray-200 hover:border-orange-400/30 hover:text-orange-300"
        } ${className}`}
      >
        {loading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : saved ? (
          <BookmarkCheck size={16} />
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
        <p className="mt-2 text-[10px] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
