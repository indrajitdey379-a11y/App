
import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
} from "lucide-react";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
}

export default function SectionHeading({
  title,
  subtitle,
  viewAllHref,
}: SectionHeadingProps) {
  return (
    <div className="cb-section-heading relative mb-6 flex items-end justify-between gap-4 sm:mb-7">
      <div className="flex min-w-0 items-start gap-3">
        {/* Accent */}
        <div className="relative mt-1 flex h-10 w-1 shrink-0 overflow-hidden rounded-full bg-violet-500/20">
          <span className="cb-heading-accent absolute inset-x-0 top-0 h-1/2 rounded-full bg-gradient-to-b from-fuchsia-400 to-violet-500 shadow-[0_0_12px_rgba(167,139,250,0.7)]" />
        </div>

        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.22em] text-violet-400 sm:text-[10px]">
            <Sparkles size={12} />
            CHITROBARI COLLECTION
          </div>

          <h2 className="break-words text-xl font-black tracking-tight text-white sm:text-2xl lg:text-3xl">
            {title}
          </h2>

          {subtitle && (
            <p className="mt-1 max-w-xl text-xs leading-5 text-gray-400 sm:text-sm sm:leading-6">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="cb-heading-link group inline-flex shrink-0 items-center gap-2 rounded-xl border border-violet-400/20 bg-violet-500/[0.07] px-3 py-2.5 text-[11px] font-bold text-violet-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-violet-500/15 hover:text-white sm:px-4 sm:text-xs"
        >
          View All

          <ArrowRight
            size={14}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </Link>
      )}

      <style jsx global>{`
        .cb-section-heading {
          animation: cbHeadingEnter 0.55s ease-out both;
        }

        .cb-heading-accent {
          animation: cbHeadingAccent 3s ease-in-out infinite;
        }

        .cb-heading-link {
          box-shadow: 0 0 0 rgba(139, 92, 246, 0);
        }

        .cb-heading-link:hover {
          box-shadow: 0 5px 22px rgba(139, 92, 246, 0.12);
        }

        @keyframes cbHeadingEnter {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes cbHeadingAccent {
          0%, 100% {
            transform: translateY(0);
          }

          50% {
            transform: translateY(10px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cb-section-heading,
          .cb-heading-accent {
            animation: none !important;
          }

          .cb-heading-link {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}
