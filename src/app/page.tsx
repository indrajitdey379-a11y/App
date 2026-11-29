
import HeroBanner from "@/components/home/HeroBanner";
import GenreSection from "@/components/home/GenreSection";
import LanguageSection from "@/components/home/LanguageSection";
import HomeMediaSection from "@/components/home/HomeMediaSection";
import type { Media } from "@/types/media";

const emptyMedia: Media[] = [];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <HeroBanner />

      <section className="container py-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { title: "Movies", description: "Explore Movies", icon: "🎬" },
            { title: "Series", description: "Explore Series", icon: "📺" },
            { title: "Streaming", description: "Watch Online", icon: "▶️" },
            { title: "Watchlist", description: "Your Collection", icon: "❤️" },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-white/10 bg-[#14141f] p-5 transition hover:border-violet-500/50"
            >
              <div className="mb-3 text-2xl">{item.icon}</div>
              <h3 className="font-bold">{item.title}</h3>
              <p className="mt-1 text-xs text-gray-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <GenreSection />

      <LanguageSection />

      <HomeMediaSection
        title="Trending Movies"
        subtitle="Popular entertainment"
        items={emptyMedia}
        viewAllHref="/movies"
      />

      <HomeMediaSection
        title="Recently Added"
        subtitle="Discover the latest additions"
        items={emptyMedia}
        viewAllHref="/movies"
      />

      <HomeMediaSection
        title="Popular Series"
        subtitle="Explore your favourite series"
        items={emptyMedia}
        viewAllHref="/series"
      />
    </div>
  );
}
