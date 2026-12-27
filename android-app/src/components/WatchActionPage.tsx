
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Download,
  Loader2,
  Play,
  ShieldCheck,
  Sparkles,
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

  const countdownFinished = seconds === 0;
  const ready = countdownFinished && Boolean(url) && !requesting;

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
  }

  async function handleDownload() {
    if (!url || processing) return;

    setProcessing(true);
    setError("");

    try {
      const safeName = `${title}-${quality}`
        .replace(/[\\/:*?"<>|]/g, "")
        .replace(/\s+/g, "_")
        .slice(0, 100);

      await NativeMedia.startDownload({
        url,
        title,
        quality,
        fileName: `${safeName || "ChitroBari"}.mp4`,
      });

      setError("");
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
      void videoRef.current.play().catch(() => {
        // Playback may require another user interaction.
      });
    }
  }

  return (
    <main className="relative min-h-[100svh] overflow-x-hidden bg-[#08090d] px-3 pb-8 pt-4 text-white sm:px-5">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-red-600/10 blur-[110px]" />
        <div className="absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-purple-600/10 blur-[110px]" />
      </div>

      <div className="relative mx-auto w-full max-w-4xl">

        {/* Top navigation */}
        <header className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-bold text-gray-300"
          >
            <ArrowLeft size={16} />
            BACK
          </button>

          <div className="flex items-center gap-2">
            <Film size={19} className="text-red-400" />
            <span className="text-xs font-black tracking-[0.2em]">
              CHITROBARI
            </span>
          </div>
        </header>

        {/* Video player */}
        {action === "stream" && ready && !error && (
          <section className="mb-5 overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl">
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
                  <XCircle size={38} className="text-red-400" />

                  <p className="mt-3 text-sm font-bold text-white">
                    Video could not be played
                  </p>

                  <p className="mt-2 max-w-sm text-xs leading-5 text-gray-400">
                    The temporary link may not be a direct video stream.
                    Please check the media link or try again.
                  </p>

                  <button
                    type="button"
                    onClick={retryVideo}
                    className="mt-5 flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-black"
                  >
                    <RefreshCw size={15} />
                    RETRY
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Media information */}
        <section className="mb-5 rounded-2xl border border-white/10 bg-[#12141b] p-4 sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-500/10">
              <Film size={25} className="text-red-400" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold tracking-[0.2em] text-red-400">
                NOW {action === "stream" && ready ? "PLAYING" : "SELECTED"}
              </p>

              <h1 className="mt-1 break-words text-lg font-black leading-snug sm:text-2xl">
                {title || "ChitroBari Media"}
              </h1>

              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-md bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-300">
                  {quality}
                </span>

                <span className="rounded-md bg-white/5 px-3 py-1.5 text-xs text-gray-400">
                  ChitroBari Player
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Choose action */}
        {!action && (
          <section className="rounded-2xl border border-white/10 bg-[#12141b] p-5">
            <h2 className="text-lg font-black">
              Choose Your Option
            </h2>

            <p className="mt-2 text-xs leading-5 text-gray-400">
              Watch your selected media or download it to your device.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => startGeneration("stream")}
                className="flex min-h-16 items-center justify-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-4 font-black text-emerald-300 transition active:scale-[0.98]"
              >
                <Play size={21} fill="currentColor" />
                STREAM NOW
              </button>

              <button
                type="button"
                onClick={() => startGeneration("download")}
                className="flex min-h-16 items-center justify-center gap-3 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-4 font-black text-blue-300 transition active:scale-[0.98]"
              >
                <Download size={21} />
                DOWNLOAD
              </button>
            </div>
          </section>
        )}

        {/* Countdown and link generation */}
        {action && !ready && !error && (
          <section className="rounded-2xl border border-white/10 bg-[#12141b] p-6 text-center">
            <div className="mb-5 flex items-center justify-center gap-2 text-xs font-bold tracking-[0.2em] text-gray-400">
              {action === "stream" ? (
                <Play size={16} className="text-emerald-400" />
              ) : (
                <Download size={16} className="text-blue-400" />
              )}

              PREPARING {action.toUpperCase()}
            </div>

            {seconds > 0 ? (
              <>
                <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border-4 border-red-500/30">
                  <span className="text-5xl font-black tabular-nums">
                    {seconds}
                  </span>
                </div>

                <p className="mt-5 text-sm font-bold text-gray-200">
                  Preparing your temporary link
                </p>

                <p className="mt-2 text-xs text-gray-500">
                  Please wait...
                </p>
              </>
            ) : (
              <div className="py-5">
                <Loader2
                  size={38}
                  className="mx-auto animate-spin text-red-400"
                />

                <p className="mt-4 text-sm font-bold">
                  Connecting to ChitroBari server...
                </p>
              </div>
            )}
          </section>
        )}

        {/* Ready section */}
        {ready && !error && (
          <section className="rounded-2xl border border-white/10 bg-[#12141b] p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 size={27} className="text-emerald-400" />

              <div>
                <h2 className="font-black text-emerald-300">
                  Your Link Is Ready
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {action === "stream"
                    ? "Use the video player above to watch."
                    : "Start downloading your selected media."}
                </p>
              </div>
            </div>

            {action === "download" && (
              <button
                type="button"
                onClick={handleDownload}
                disabled={processing}
                className="mt-5 flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-4 text-sm font-black text-white disabled:opacity-60"
              >
                {processing ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Download size={20} />
                )}

                {processing ? "STARTING..." : "START DOWNLOAD"}
              </button>
            )}

            <div className="mt-5 flex items-center justify-center gap-2 text-xs text-gray-500">
              <ShieldCheck size={15} className="text-emerald-400" />
              Temporary link validity: 5 hours
            </div>

            <button
              type="button"
              onClick={resetPage}
              disabled={processing}
              className="mt-5 w-full text-center text-xs font-bold text-gray-500 underline underline-offset-4"
            >
              GENERATE ANOTHER LINK
            </button>
          </section>
        )}

        {/* Error */}
        {error && (
          <section className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
            <XCircle size={30} className="text-red-400" />

            <p className="mt-3 text-sm font-bold text-red-300">
              {error}
            </p>

            <button
              type="button"
              onClick={resetPage}
              className="mt-5 rounded-xl bg-red-600 px-5 py-3 text-xs font-black"
            >
              TRY AGAIN
            </button>
          </section>
        )}

        {/* Footer information */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-[10px] text-gray-500">
          <span className="flex items-center gap-2">
            <Clock3 size={14} />
            5 HOURS VALIDITY
          </span>

          <span className="flex items-center gap-2">
            <ShieldCheck size={14} />
            SECURE TEMPORARY LINK
          </span>
        </div>

        <p className="mt-7 text-center text-[10px] font-bold tracking-[0.3em] text-gray-700">
          CHITROBARI • ENTERTAINMENT
        </p>
      </div>
    </main>
  );
}
