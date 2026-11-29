import {
  Film,
  Clapperboard,
  Sparkles,
} from "lucide-react";

export default function Loading() {
  return (
    <main
      className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#09090f] px-5"
      aria-live="polite"
      aria-label="Loading ChitroBari"
    >
      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 h-80 w-80 animate-pulse rounded-full bg-violet-600/10 blur-[100px]" />

        <div className="absolute -bottom-32 -right-32 h-80 w-80 animate-pulse rounded-full bg-fuchsia-600/10 blur-[100px]" />

        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-500/10 animate-spin [animation-duration:18s]" />

        <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-violet-400/20 animate-spin [animation-duration:12s] [animation-direction:reverse]" />
      </div>

      {/* Loading Content */}
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center text-center">

        {/* Animated Logo */}
        <div className="relative mb-8">
          <div className="absolute -inset-5 animate-ping rounded-full bg-violet-500/10" />

          <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-violet-400/30 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/20 shadow-[0_0_50px_rgba(139,92,246,0.2)]">
            <Film
              size={48}
              strokeWidth={1.7}
              className="animate-pulse text-violet-300"
            />
          </div>

          <Sparkles
            size={22}
            className="absolute -right-4 -top-3 animate-bounce text-yellow-300"
          />
        </div>

        {/* Website Name */}
        <h1 className="bg-gradient-to-r from-violet-300 via-fuchsia-300 to-violet-400 bg-clip-text text-4xl font-black tracking-wider text-transparent sm:text-5xl">
          CHITROBARI
        </h1>

        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.35em] text-gray-400 sm:text-sm">
          Entertainment Destination
        </p>

        {/* Loading Animation */}
        <div className="mt-10 flex items-center gap-3">
          <Clapperboard
            size={19}
            className="animate-bounce text-violet-400"
          />

          <p className="text-sm font-medium text-gray-300">
            Preparing your experience
          </p>
        </div>

        {/* Animated Dots */}
        <div className="mt-5 flex items-center gap-2">
          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-violet-400 [animation-delay:0ms]" />

          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-fuchsia-400 [animation-delay:150ms]" />

          <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-violet-300 [animation-delay:300ms]" />
        </div>

        {/* Progress Animation */}
        <div className="mt-9 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-400 to-violet-300" />
        </div>

        <p className="mt-5 text-[11px] tracking-widest text-gray-600">
          YOUR ENTERTAINMENT STARTS HERE
        </p>
      </div>
    </main>
  );
}
