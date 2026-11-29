
import Link from "next/link";
import { Languages, ChevronRight } from "lucide-react";

const languages = [
  "Bengali",
  "Hindi",
  "English",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Kannada",
  "Korean",
];

export default function LanguageSection() {
  return (
    <section className="container py-8">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            Explore by Language
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Discover entertainment in your favourite language.
          </p>
        </div>
        <Languages className="text-violet-400" size={25} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {languages.map((language) => (
          <Link
            key={language}
            href={`/movies?language=${encodeURIComponent(language)}`}
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-[#14141f] p-4 transition hover:border-violet-500/60 hover:bg-violet-500/10"
          >
            <span className="text-sm font-bold text-gray-200 group-hover:text-violet-300">
              {language}
            </span>

            <ChevronRight
              size={17}
              className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-400"
            />
          </Link>
        ))}
      </div>
    </section>
  );
}
