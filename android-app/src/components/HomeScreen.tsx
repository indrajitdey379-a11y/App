
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Layers3,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Tv,
  Wifi,
  WifiOff,
} from "lucide-react";

import { getMedia, type MediaItem } from "../lib/media-api";

type FilterType = "all" | "movie" | "series";

export default function HomeScreen() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [searchText, setSearchText] = useState("");
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [fromCache, setFromCache] = useState(false);
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const updateNetwork = () => setOnline(navigator.onLine);

    window.addEventListener("online", updateNetwork);
    window.addEventListener("offline", updateNetwork);

    return () => {
      window.removeEventListener("online", updateNetwork);
      window.removeEventListener("offline", updateNetwork);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadMedia() {
      setLoading(true);
      setError("");

      try {
        const result = await getMedia({
          type: filter === "all" ? undefined : filter,
          search: search || undefined,
          page,
          limit: 20,
        });

        if (!active) return;

        const response = result.data;

        if (!response.success) {
          throw new Error("Unable to load the media catalogue.");
        }

        setItems(response.data || []);
        setTotal(response.pagination?.total || 0);
        setTotalPages(response.pagination?.totalPages || 1);
        setHasNextPage(
          response.pagination?.hasNextPage || false
        );
        setHasPreviousPage(
          response.pagination?.hasPreviousPage || false
        );
        setFromCache(result.fromCache);
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load media."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadMedia();

    return () => {
      active = false;
    };
  }, [filter, page, search]);

  const featuredMedia = useMemo(
    () => items.find((item) => item.backdrop || item.poster),
    [items]
  );

  function changeFilter(value: FilterType) {
    setFilter(value);
    setPage(1);
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchText.trim());
    setPage(1);
  }

  function clearSearch() {
    setSearchText("");
    setSearch("");
    setPage(1);
  }

  return (
    <main className="cb-home-page">
      <div className="cb-home-background" />

      <div className="cb-home-container">
        <div className="cb-network-banner">
          {online ? (
            <>
              <Wifi size={15} />
              <span>INTERNET CONNECTED</span>
            </>
          ) : (
            <>
              <WifiOff size={15} />
              <span>OFFLINE MODE · SHOWING SAVED CONTENT</span>
            </>
          )}

          {fromCache && <span className="cb-cache-label">SAVED</span>}
        </div>

        {featuredMedia && (
          <section className="cb-featured">
            <img
              src={
                featuredMedia.backdrop ||
                featuredMedia.poster ||
                ""
              }
              alt={featuredMedia.title}
              className="cb-featured-image"
              loading="eager"
            />

            <div className="cb-featured-overlay" />

            <div className="cb-featured-content">
              <span className="cb-featured-label">
                <span />
                FEATURED ON CHITROBARI
              </span>

              <h1>{featuredMedia.title}</h1>

              <p>
                {featuredMedia.overview ||
                  "Explore movies and web series on ChitroBari."}
              </p>

              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("cb-collection")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="cb-primary-button"
              >
                <Play size={16} fill="currentColor" />
                EXPLORE COLLECTION
              </button>
            </div>
          </section>
        )}

        <section className="cb-notice-section">
          <div className="cb-notice-heading">
            <Bell size={18} />
            <h2>CHITROBARI NOTICE</h2>
            <span />
          </div>

          <p>
            Welcome to CHITROBARI. Explore our movie and web series
            collection and check the available qualities.
          </p>
        </section>

        <section className="cb-search-section">
          <div className="cb-section-label">
            <Search size={17} />
            <h2>SEARCH YOUR FAVOURITE TITLE</h2>
          </div>

          <form className="cb-search-form" onSubmit={submitSearch}>
            <input
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Search movies and web series..."
            />

            <button type="submit" aria-label="Search">
              <Search size={19} />
            </button>
          </form>

          {search && (
            <button
              type="button"
              className="cb-clear-search"
              onClick={clearSearch}
            >
              Clear search: {search} ×
            </button>
          )}
        </section>

        <section id="cb-collection" className="cb-collection-heading">
          <div>
            <div className="cb-section-label">
              <Clapperboard size={17} />
              <span>LATEST COLLECTION</span>
            </div>

            <h2>
              Latest <span>Releases</span>
            </h2>

            <p>Choose a title to view available details.</p>
          </div>

          <div className="cb-total-box">
            <strong>
              {loading ? "..." : total.toLocaleString("en-IN")}
            </strong>
            <span>TOTAL TITLES</span>
          </div>
        </section>

        <section className="cb-filter-list">
          {[
            { value: "all" as const, label: "ALL", icon: Layers3 },
            { value: "movie" as const, label: "MOVIES", icon: Film },
            { value: "series" as const, label: "WEB SERIES", icon: Tv },
          ].map((option) => {
            const Icon = option.icon;
            const active = filter === option.value;

            return (
              <button
                key={option.value}
                type="button"
                className={active ? "cb-filter active" : "cb-filter"}
                onClick={() => changeFilter(option.value)}
              >
                <Icon size={17} />
                {option.label}
              </button>
            );
          })}
        </section>

        <div className="cb-collection-label">
          <span>
            <Sparkles size={14} />
            CHITROBARI COLLECTION
          </span>

          <small>
            {filter === "all"
              ? "ALL TITLES"
              : filter === "movie"
                ? "MOVIES"
                : "WEB SERIES"}
          </small>
        </div>

        {loading && (
          <div className="cb-media-loading">
            <RefreshCw size={25} className="cb-spin" />
            <p>Loading ChitroBari collection...</p>
          </div>
        )}

        {!loading && error && (
          <div className="cb-media-error">
            <h3>Unable to Load Media</h3>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setPage((current) => current)}
            >
              <RefreshCw size={15} />
              TRY AGAIN
            </button>
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <div className="cb-empty-state">
            No movies or web series are currently available.
          </div>
        )}

        {!loading && !error && items.length > 0 && (
          <section className="cb-media-grid">
            {items.map((item) => (
              <article className="cb-media-card" key={item.id}>
                <div className="cb-media-poster">
                  {item.poster ? (
                    <img
                      src={item.poster}
                      alt={item.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="cb-poster-placeholder">
                      <Film size={35} />
                      <span>CHITROBARI</span>
                    </div>
                  )}

                  <span className="cb-media-type">
                    {item.type === "movie" ? "MOVIE" : "WEB SERIES"}
                  </span>
                </div>

                <div className="cb-media-info">
                  <h3>{item.title}</h3>

                  <div className="cb-media-meta">
                    {item.year && <span>{item.year}</span>}
                    {item.quality && <span>{item.quality}</span>}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {!loading && !error && totalPages > 1 && (
          <nav className="cb-pagination">
            <button
              type="button"
              disabled={!hasPreviousPage}
              onClick={() => setPage((current) => current - 1)}
            >
              <ChevronLeft size={17} />
              BACK
            </button>

            <span>
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={!hasNextPage}
              onClick={() => setPage((current) => current + 1)}
            >
              NEXT
              <ChevronRight size={17} />
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}
