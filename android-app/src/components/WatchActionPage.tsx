
import { useEffect, useRef, useState } from "react";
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

  useEffect(() => {
    if (!action || seconds <= 0) return;

    const timer = window.setTimeout(() => {
      setSeconds((current) => Math.max(0, current - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [action, seconds]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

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

      setError("");

      // Download সফলভাবে শুরু হলে Downloads Manager খুলবে।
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
    <main className="relative min-h-[calc(100svh-70px)] overflow-x-hidden bg-[#08090d] px-3 pb-5 pt-2 text-white sm:px-5">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-red-600/10 blur-[100px]" />
        <div className="absolute -right-32 bottom-10 h-72 w-72 rounded-full bg-purple-600/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl">
        <header className="mb-3 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-[#171014] px-3 py-2 text-xs font-bold text-gray-300 transition-all duration-200 active:scale-95"
          >
            <ArrowLeft size={16} />
            BACK
          </button>

          <div className="flex items-center gap-2">
            <Film size={18} className="text-red-400" />
            <span className="text-xs font-black tracking-[0.2em]">
              CHITROBARI
            </span>
          </div>
        </header>

        <section className="mb-3 overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-br from-[#211015] via-[#151017] to-[#101014] p-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.25)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-red-400/20 bg-red-500/10">
              <Film size={23} className="text-red-400" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-bold tracking-[0.2em] text-red-400">
                {action === "stream" && ready
                  ? "NOW PLAYING"
                  : "SELECTED MEDIA"}
              </p>

              <h1 className="mt-1 break-words text-sm font-black leading-snug sm:text-lg">
                {title || "ChitroBari Media"}
              </h1>

              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded-md border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-[10px] font-bold text-red-300">
                  {quality}
                </span>
                <span className="rounded-md bg-white/5 px-2.5 py-1 text-[10px] text-gray-400">
                  ChitroBari Player
                </span>
              </div>
            </div>
          </div>
        </section>

        {action === "stream" && ready && !error && (
          <section className="mb-3 overflow-hidden rounded-2xl border border-red-500/20 bg-black shadow-xl">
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
                  <XCircle size={34} className="text-red-400" />

                  <p className="mt-2 text-sm font-bold">
                    Video could not be played
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-gray-400">
                    The temporary link may not be a direct video stream.
                  </p>

                  <button
                    type="button"
                    onClick={retryVideo}
                    className="mt-3 flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-black active:scale-95"
                  >
                    <RefreshCw size={14} />
                    RETRY
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {!action && (
          <section className="rounded-2xl border border-red-500/20 bg-[#151219] p-4 shadow-lg">
            <div className="text-center">
              <p className="text-[9px] font-black tracking-[0.25em] text-red-400">
                YOUR MEDIA IS READY
              </p>

              <h2 className="mt-1 text-lg font-black">
                Choose Your Option
              </h2>

              <p className="mt-1 text-[11px] text-gray-400">
                Select how you want to enjoy this media.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => void startGeneration("stream")}
                className="flex min-h-[65px] flex-col items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 to-emerald-950/20 px-2 py-3 text-emerald-300 transition-all duration-200 active:scale-95"
              >
                <Play size={21} fill="currentColor" />
                <span className="text-[11px] font-black">
                  STREAM NOW
                </span>
              </button>

              <button
                type="button"
                onClick={() => void startGeneration("download")}
                className="flex min-h-[65px] flex-col items-center justify-center gap-1.5 rounded-xl border border-red-500/30 bg-gradient-to-br from-red-500/15 to-red-950/20 px-2 py-3 text-red-300 transition-all duration-200 active:scale-95"
              >
                <Download size={21} />
                <span className="text-[11px] font-black">
                  DOWNLOAD
                </span>
              </button>
            </div>
          </section>
        )}

        {action && !ready && !error && (
          <section className="rounded-2xl border border-red-500/20 bg-gradient-to-br from-[#1b1118] to-[#111117] p-5 text-center shadow-lg">
            <div className="flex items-center justify-center gap-2 text-[10px] font-black tracking-[0.2em] text-red-300">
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
                  stroke="#ef4444"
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
                    <span className="mt-0.5 text-[9px] font-bold tracking-widest text-red-300">
                      SECONDS
                    </span>
                  </>
                ) : (
                  <Loader2 size={30} className="animate-spin text-red-400" />
                )}
              </div>
            </div>

            <p className="mt-4 text-sm font-bold text-gray-200">
              {seconds > 0
                ? "Preparing your temporary link"
                : "Connecting to ChitroBari server..."}
            </p>

            <p className="mt-1 text-[10px] text-gray-500">
              Please wait while we prepare your media.
            </p>

            <div className="mx-auto mt-4 h-1.5 max-w-xs overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-red-600 via-orange-400 to-red-500 transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </section>
        )}

        {ready && !error && (
          <section className="rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-[#102018] to-[#11151a] p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={26} className="shrink-0 text-emerald-400" />

              <div className="min-w-0">
                <h2 className="text-sm font-black text-emerald-300">
                  Your Link Is Ready
                </h2>

                <p className="mt-1 text-[10px] text-gray-400">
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
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-red-500 px-4 py-3 text-xs font-black text-white shadow-lg shadow-red-950/30 transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
              >
                {processing ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Download size={18} />
                )}

                {processing ? "STARTING..." : "START DOWNLOAD"}
              </button>
            )}

            <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-gray-500">
              <ShieldCheck size={14} className="text-emerald-400" />
              Temporary link validity: 5 hours
            </div>

            <button
              type="button"
              onClick={resetPage}
              disabled={processing}
              className="mt-3 w-full py-2 text-[10px] font-bold tracking-wider text-gray-500 transition hover:text-white disabled:opacity-40"
            >
              GENERATE ANOTHER LINK
            </button>
          </section>
        )}

        {error && (
          <section className="rounded-2xl border border-red-500/30 bg-red-950/30 p-4">
            <div className="flex items-center gap-2">
              <XCircle size={22} className="text-red-400" />

              <p className="text-sm font-bold text-red-300">
                Something went wrong
              </p>
            </div>

            <p className="mt-2 break-words text-xs leading-5 text-red-200/80">
              {error}
            </p>

            <button
              type="button"
              onClick={resetPage}
              className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-xs font-black active:scale-95"
            >
              TRY AGAIN
            </button>
          </section>
        )}

        <div className="mt-4 flex items-center justify-center gap-4 text-[9px] text-gray-500">
          <span className="flex items-center gap-1.5">
            <Clock3 size={12} />
            5 HOURS VALIDITY
          </span>

          <span className="flex items-center gap-1.5">
            <ShieldCheck size={12} />
            SECURE TEMPORARY LINK
          </span>
        </div>

        <p className="mt-5 text-center text-[9px] font-bold tracking-[0.3em] text-gray-700">
          CHITROBARI • ENTERTAINMENT
        </p>
      </div>
    </main>
  );
}
