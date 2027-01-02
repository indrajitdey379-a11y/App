
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Download,
  Loader2,
  Play,
  ShieldCheck,
  XCircle,
  Film,
  RefreshCw,
} from "lucide-react";

import NativeMedia from "../lib/native-media";

type Action = "stream" | "download";

interface Props {
  fileId: string;
  title: string;
  quality: string;
  onBack: () => void;
  onDownloadStarted: () => void;
}

interface ApiResponse {
  success: boolean;
  url?: string;
  message?: string;
}

const API_BASE = "https://app-zeta-ebon.vercel.app";

export default function WatchActionPage({
  fileId,
  title,
  quality,
  onBack,
  onDownloadStarted,
}: Props) {
  const [action, setAction] = useState<Action | null>(null);
  const [seconds, setSeconds] = useState(5);
  const [url, setUrl] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const started = useRef(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const ready = seconds === 0 && Boolean(url) && !requesting;
  const progress = ((5 - seconds) / 5) * 100;

  useLayoutEffect(() => {
    const scrollTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    scrollTop();

    const frame = window.requestAnimationFrame(scrollTop);

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!action || seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [action, seconds]);

  async function startGeneration(selectedAction: Action) {
    if (started.current) return;

    started.current = true;

    setAction(selectedAction);
    setSeconds(5);
    setUrl("");
    setError("");
    setVideoError(false);
    setRequesting(true);

    try {
      const response = await fetch(
        `${API_BASE}/api/telegram/temporary-link`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            fileId,
            action: selectedAction,
          }),
          cache: "no-store",
        }
      );

      const result = (await response.json()) as ApiResponse;

      if (!response.ok || !result.success || !result.url) {
        throw new Error(
          result.message || "Temporary link generation failed."
        );
      }

      setUrl(result.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setRequesting(false);
    }
  }

  function resetPage() {
    started.current = false;
    setAction(null);
    setSeconds(5);
    setUrl("");
    setError("");
    setRequesting(false);
    setProcessing(false);
    setVideoError(false);

    window.scrollTo(0, 0);
  }

  async function handleDownload() {
    if (!url || processing) return;

    if (!fileId || !fileId.trim()) {
      setError("Original media file ID is missing.");
      return;
    }

    setProcessing(true);
    setError("");

    try {
      const safeName = `${title}-${quality}`
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, "_")
        .slice(0, 100);

      await NativeMedia.startDownload({
        url,
        fileId,
        title,
        quality,
        fileName: `${safeName || "ChitroBari"}.mp4`,
      });

      onDownloadStarted();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to start the download."
      );
    } finally {
      setProcessing(false);
    }
  }

  function retryVideo() {
    setVideoError(false);

    if (videoRef.current) {
      videoRef.current.load();
      void videoRef.current.play().catch(() => {});
    }
  }

  return (
    <main className="cb-app-theme relative min-h-[calc(100svh-70px)] w-full overflow-x-hidden px-3 pb-6 pt-2 text-white sm:px-5">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-cyan-500/[0.08] blur-[100px]" />
        <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-blue-500/[0.10] blur-[100px]" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl">

        {/* Header */}
        <header className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex min-h-10 items-center gap-2 rounded-xl border border-cyan-300/20 bg-[#06445b] px-3 py-2 text-xs font-bold text-white shadow-[0_4px_0_rgba(0,20,35,0.65)] transition-all duration-200 hover:border-cyan-300/50 active:translate-y-1 active:shadow-none"
          >
            <ArrowLeft size={16} />
            BACK
          </button>

          <div className="flex items-center gap-2">
            <Film size={18} className="text-cyan-300" />
            <span className="text-xs font-black tracking-[0.2em]">
              CHITROBARI
            </span>
          </div>
        </header>

        {/* Selected media */}
        <section className="mb-4 overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] via-[#04364d] to-[#032b40] p-4 shadow-[0_12px_30px_rgba(0,0,0,0.35)]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10">
              <Film size={24} className="text-cyan-300" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-black tracking-[0.2em] text-cyan-300">
                {action === "stream" && ready
                  ? "NOW PLAYING"
                  : "SELECTED MEDIA"}
              </p>

              <h1 className="mt-1 break-words text-sm font-black leading-snug sm:text-lg">
                {title || "ChitroBari Media"}
              </h1>

              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-md border border-cyan-300/20 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-bold text-cyan-200">
                  {quality}
                </span>

                <span className="rounded-md bg-white/5 px-2.5 py-1 text-[10px] text-slate-300">
                  ChitroBari Player
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Stream player */}
        {action === "stream" && ready && !error && (
          <section className="mb-4 animate-[fadeIn_.3s_ease-out] overflow-hidden rounded-2xl border border-cyan-300/25 bg-black shadow-xl">
            <div className="relative aspect-video w-full bg-black">
              {!videoError ? (
                <video
                  ref={videoRef}
                  key={url}
                  src={url}
                  controls
                  playsInline
                  autoPlay
                  preload="metadata"
                  className="h-full w-full bg-black object-contain"
                  onError={() => setVideoError(true)}
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
                  <XCircle size={34} className="text-cyan-300" />

                  <p className="mt-2 text-sm font-bold">
                    Video could not be played
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-slate-300">
                    The temporary link may not be a direct video stream.
                  </p>

                  <button
                    type="button"
                    onClick={retryVideo}
                    className="mt-3 flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-2.5 text-xs font-black text-white shadow-[0_4px_0_rgba(0,25,40,0.7)] transition active:translate-y-1 active:shadow-none"
                  >
                    <RefreshCw size={14} />
                    RETRY
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Choose action */}
        {!action && (
          <section className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-4 shadow-[0_10px_25px_rgba(0,0,0,0.3)]">
            <div className="text-center">
              <p className="text-[9px] font-black tracking-[0.25em] text-cyan-300">
                YOUR MEDIA IS READY
              </p>

              <h2 className="mt-1 text-lg font-black">
                Choose Your Option
              </h2>

              <p className="mt-1 text-[11px] text-slate-300">
                Select how you want to enjoy this media.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => void startGeneration("stream")}
                className="flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border border-cyan-300/30 bg-gradient-to-br from-cyan-400/15 to-blue-950/30 px-2 py-3 text-cyan-200 shadow-[0_7px_0_rgba(0,20,35,0.7),0_12px_20px_rgba(0,0,0,0.25)] transition-all duration-200 hover:border-cyan-300/50 active:translate-y-1 active:shadow-none"
              >
                <Play size={22} fill="currentColor" />
                <span className="text-[11px] font-black">
                  STREAM NOW
                </span>
              </button>

              <button
                type="button"
                onClick={() => void startGeneration("download")}
                className="flex min-h-[72px] flex-col items-center justify-center gap-2 rounded-xl border border-cyan-300/30 bg-gradient-to-br from-cyan-400/15 to-blue-950/30 px-2 py-3 text-cyan-200 shadow-[0_7px_0_rgba(0,20,35,0.7),0_12px_20px_rgba(0,0,0,0.25)] transition-all duration-200 hover:border-cyan-300/50 active:translate-y-1 active:shadow-none"
              >
                <Download size={22} />
                <span className="text-[11px] font-black">
                  DOWNLOAD
                </span>
              </button>
            </div>
          </section>
        )}

        {/* Countdown and generation */}
        {action && !ready && !error && (
          <section className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-5 text-center shadow-[0_10px_25px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-center gap-2 text-[10px] font-black tracking-[0.2em] text-cyan-200">
              {action === "stream" ? (
                <Play size={15} />
              ) : (
                <Download size={15} />
              )}
              PREPARING {action.toUpperCase()}
            </div>

            <div className="relative mx-auto mt-5 flex h-28 w-28 items-center justify-center">
              <svg
                viewBox="0 0 120 120"
                className="absolute inset-0 h-full w-full -rotate-90"
                aria-hidden="true"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="6"
                />

                <circle
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="320.44"
                  strokeDashoffset={320.44 * (1 - progress / 100)}
                  className="transition-[stroke-dashoffset] duration-700 ease-out"
                />
              </svg>

              <div className="relative flex flex-col items-center">
                {seconds > 0 ? (
                  <>
                    <span className="text-4xl font-black tabular-nums text-white">
                      {seconds}
                    </span>

                    <span className="mt-0.5 text-[9px] font-bold tracking-widest text-cyan-200">
                      SECONDS
                    </span>
                  </>
                ) : (
                  <Loader2 size={30} className="animate-spin text-cyan-300" />
                )}
              </div>
            </div>

            <p className="mt-4 text-sm font-bold text-gray-200">
              {seconds > 0
                ? "Preparing your temporary link"
                : "Connecting to ChitroBari server..."}
            </p>

            <p className="mt-1 text-[10px] text-slate-400">
              Please wait while we prepare your media.
            </p>

            <div className="mx-auto mt-4 h-1.5 max-w-xs overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-700 via-cyan-300 to-blue-500 transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>
        )}

        {/* Ready */}
        {ready && !error && (
          <section className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-4 shadow-[0_10px_25px_rgba(0,0,0,0.3)]">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={26} className="shrink-0 text-emerald-400" />

              <div className="min-w-0">
                <h2 className="text-sm font-black text-emerald-300">
                  Your Link Is Ready
                </h2>

                <p className="mt-1 text-[10px] text-slate-300">
                  {action === "stream"
                    ? "Use the video player above to watch."
                    : "Your selected media is ready to download."}
                </p>
              </div>
            </div>

            {action === "download" && (
              <button
                type="button"
                onClick={() => void handleDownload()}
                disabled={processing}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-700 to-cyan-500 px-4 py-3 text-xs font-black text-white shadow-[0_5px_0_rgba(0,25,40,0.7),0_10px_20px_rgba(0,0,0,0.25)] transition-all duration-200 hover:brightness-110 active:translate-y-1 active:shadow-none disabled:opacity-60"
              >
                {processing ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}

                {processing ? "STARTING..." : "START DOWNLOAD"}
              </button>
            )}

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-slate-400">
              <ShieldCheck size={14} className="text-emerald-400" />
              Temporary link validity: 5 hours
            </div>

            <button
              type="button"
              onClick={resetPage}
              disabled={processing}
              className="mt-3 w-full py-2 text-[10px] font-bold tracking-wider text-slate-400 transition hover:text-white disabled:opacity-40"
            >
              GENERATE ANOTHER LINK
            </button>
          </section>
        )}

        {/* Error */}
        {error && (
          <section className="animate-[fadeIn_.3s_ease-out] rounded-2xl border border-cyan-300/30 bg-[#06445b]/70 p-4 shadow-lg">
            <div className="flex items-center gap-2">
              <XCircle size={22} className="text-cyan-300" />

              <p className="text-sm font-bold text-cyan-200">
                Something went wrong
              </p>
            </div>

            <p className="mt-2 break-words text-xs leading-5 text-cyan-100/80">
              {error}
            </p>

            <button
              type="button"
              onClick={resetPage}
              className="mt-4 rounded-xl bg-cyan-600 px-5 py-2.5 text-xs font-black text-white shadow-[0_4px_0_rgba(0,25,40,0.7)] transition active:translate-y-1 active:shadow-none"
            >
              TRY AGAIN
            </button>
          </section>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[9px] text-slate-400">
          <span className="flex items-center gap-1.5">
            <Clock3 size={12} />
            5 HOURS VALIDITY
          </span>

          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} />
            SECURE TEMPORARY LINK
          </span>
        </div>

        <p className="mt-5 text-center text-[9px] font-bold tracking-[0.3em] text-slate-500">
          CHITROBARI • ENTERTAINMENT
        </p>
      </div>
    </main>
  );
}
