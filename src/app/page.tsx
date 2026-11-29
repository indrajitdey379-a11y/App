
import Link from "next/link";
import {
  Search,
  Play,
  Film,
  Tv,
  Sparkles,
  ChevronRight,
  Clock,
} from "lucide-react";

const categories = [
  "All",
  "Action",
  "Comedy",
  "Drama",
  "Thriller",
  "Romance",
  "Horror",
];

const movies = [
  {
    title: "Featured Movie",
    year: "2026",
    quality: "1080p",
    type: "Movie",
    image:
      "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
  },
  {
    title: "Adventure Story",
    year: "2025",
    quality: "720p",
    type: "Movie",
    image:
      "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
  },
  {
    title: "The Series",
    year: "2025",
    quality: "1080p",
    type: "Series",
    image:
      "https://image.tmdb.org/t/p/w500/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
  },
  {
    title: "Mystery Night",
    year: "2024",
    quality: "720p",
    type: "Movie",
    image:
      "https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8PY05Nxl1X.jpg",
  },
];

function MovieCard({
  movie,
}: {
  movie: (typeof movies)[number];
}) {
  return (
    <Link
      href="#"
      className="group min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#14141f] transition hover:-translate-y-1 hover:border-violet-500/60"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-[#20202d]">
        <img
          src={movie.image}
          alt={movie.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />

        <span className="absolute left-2 top-2 rounded bg-violet-600 px-2 py-1 text-xs font-bold">
          {movie.quality}
        </span>

        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/50 group-hover:opacity-100">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-600">
            <Play size={22} fill="white" />
          </span>
        </div>
      </div>

      <div className="p-3">
        <h3 className="truncate text-sm font-bold text-white">
          {movie.title}
        </h3>
        <p className="mt-2 text-xs text-gray-400">
          {movie.year} · {movie.type}
        </p>
      </div>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#09090f]/95 backdrop-blur-xl">
        <div className="container flex h-16 items-center justify-between gap-4">
          <Link href="/" className="text-xl font-extrabold tracking-tight">
            <span className="text-violet-500">CHITRO</span>BARI
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-medium text-gray-300 md:flex">
            <Link href="/" className="text-violet-400">Home</Link>
            <Link href="#movies" className="hover:text-violet-400">Movies</Link>
            <Link href="#series" className="hover:text-violet-400">Series</Link>
            <Link href="#latest" className="hover:text-violet-400">Recently Added</Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/search"
              aria-label="Search"
              className="rounded-lg border border-white/10 p-2 hover:bg-white/10"
            >
              <Search size={19} />
            </Link>
            <Link
              href="/login"
              className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-bold hover:bg-violet-700"
            >
              Login
            </Link>
          </div>
        </div>
      </header>

      <section className="container py-10 md:py-16">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-950 via-[#171329] to-[#11111b] px-6 py-16 md:px-14 md:py-24">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-violet-600/20 blur-3xl" />

          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-bold text-violet-300">
              <Sparkles size={15} />
              YOUR ENTERTAINMENT DESTINATION
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight md:text-6xl">
              Discover Movies.
              <br />
              <span className="text-violet-400">Enjoy Every Story.</span>
            </h1>

            <p className="mt-5 max-w-lg text-sm leading-7 text-gray-300 md:text-base">
              Explore movies and series, discover new stories and find
              your next favourite entertainment.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/search"
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-bold hover:bg-violet-700"
              >
                <Search size={18} />
                Explore Movies
              </Link>

              <Link
                href="#latest"
                className="rounded-xl border border-white/20 px-6 py-3 font-bold hover:bg-white/10"
              >
                Recently Added
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container pb-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: Film, label: "Movies", value: "Explore Movies" },
            { icon: Tv, label: "Series", value: "Explore Series" },
            { icon: Play, label: "Streaming", value: "Watch Online" },
            { icon: Clock, label: "Watchlist", value: "Your Collection" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-[#14141f] p-5"
            >
              <item.icon className="mb-4 text-violet-400" size={25} />
              <h3 className="font-bold">{item.label}</h3>
              <p className="mt-1 text-xs text-gray-400">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="movies" className="container py-10">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-violet-400">
              Discover
            </p>
            <h2 className="section-title mt-2">Popular Movies</h2>
          </div>
          <Link href="/search" className="flex items-center gap-1 text-sm text-violet-400">
            View All <ChevronRight size={17} />
          </Link>
        </div>

        <div className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {categories.map((category, index) => (
            <span
              key={category}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold ${
                index === 0
                  ? "bg-violet-600 text-white"
                  : "border border-white/10 bg-[#14141f] text-gray-300"
              }`}
            >
              {category}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard key={movie.title} movie={movie} />
          ))}
        </div>
      </section>

      <section id="series" className="container py-8">
        <h2 className="section-title">Explore Series</h2>
        <p className="text-sm text-gray-400">
          Your favourite series and episodes will appear here.
        </p>
      </section>

      <section id="latest" className="container py-8">
        <h2 className="section-title">Recently Added</h2>
        <p className="text-sm text-gray-400">
          Latest additions from the connected Telegram library will appear here.
        </p>
      </section>

      <footer className="mt-16 border-t border-white/10 py-8">
        <div className="container flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="font-extrabold">
            <span className="text-violet-500">CHITRO</span>BARI
          </p>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
