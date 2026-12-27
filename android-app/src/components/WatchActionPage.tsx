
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

  const started = useRef(false);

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
  }

  async function handleContinue() {
    if (!url || !action || processing) return;

    setProcessing(true);
    setError("");

    try {
      if (action === "stream") {
        await NativeMedia.openStream({
          url,
          title,
          quality,
        });
      } else {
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
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : action === "stream"
            ? "Unable to open the video inside ChitroBari."
            : "Unable to start the download. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#070910] px-4 py-10 text-white sm:py-16">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-red-600/10 blur-[110px]" />
        <div className="absolute -right-32 bottom-10 h-80 w-80 rounded-full bg-blue-600/10 blur-[110px]" />
        <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-purple-600/5 blur-[120px]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 shadow-lg shadow-red-950/30">
            <Play
              size={29}
              className="ml-1 text-red-400"
              fill="currentColor"
            />
          </div>

          <p className="text-xs font-black tracking-[0.4em] text-red-400">
            CHITROBARI
          </p>

          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            WATCH PAGE
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Your entertainment, one click away.
          </p>
        </header>

        <section className="overflow-hidden rounded-3xl border border-white/10 bg-[#111522]/95 shadow-2xl shadow-black/50">
          <div className="border-b border-white/10 p-5 sm:p-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
                Selected Media
              </span>

              <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-400">
                <ShieldCheck size={13} />
                CHITROBARI
              </span>
            </div>

            <h2 className="break-words text-xl font-extrabold leading-snug sm:text-2xl">
              {title || "ChitroBari Media"}
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-bold text-red-300">
                {quality || "Selected Quality"}
              </span>

              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-gray-400">
                Temporary Link
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            {!action && (
              <>
                <div className="mb-6 text-center">
                  <h3 className="text-lg font-extrabold">
                    Choose Your Option
                  </h3>

                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    Select Stream to watch online or Download to save your file.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => startGeneration("stream")}
                    className="group flex min-h-28 items-center justify-center gap-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-400 hover:bg-emerald-500/20"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition group-hover:scale-110">
                      <Play size={23} fill="currentColor" />
                    </div>

                    <div className="text-left">
                      <span className="block text-lg font-black text-emerald-300">
                        STREAM
                      </span>
                      <span className="mt-1 block text-[10px] text-emerald-200/60">
                        Watch online
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startGeneration("download")}
                    className="group flex min-h-28 items-center justify-center gap-4 rounded-2xl border border-blue-500/30 bg-blue-500/10 p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-400 hover:bg-blue-500/20"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-blue-400 transition group-hover:scale-110">
                      <Download size={23} />
                    </div>

                    <div className="text-left">
                      <span className="block text-lg font-black text-blue-300">
                        DOWNLOAD
                      </span>
                      <span className="mt-1 block text-[10px] text-blue-200/60">
                        Save your file
                      </span>
                    </div>
                  </button>
                </div>
              </>
            )}

            {action && (
              <div className="py-4 text-center">
                <div className="mb-7 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">
                  {action === "stream" ? (
                    <Play size={15} className="text-emerald-400" />
                  ) : (
                    <Download size={15} className="text-blue-400" />
                  )}

                  {action === "stream"
                    ? "Preparing Stream"
                    : "Preparing Download"}
                </div>

                {seconds > 0 && (
                  <>
                    <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
                      <div className="absolute inset-0 animate-ping rounded-full border border-red-500/20" />
                      <div className="absolute inset-2 rounded-full border-4 border-white/10" />

                      <div
                        className="absolute inset-2 animate-spin rounded-full border-4 border-red-500 border-t-transparent"
                        style={{ animationDuration: "1.2s" }}
                      />

                      <span className="text-5xl font-black tabular-nums text-white">
                        {seconds}
                      </span>
                    </div>

                    <p className="mt-6 text-sm font-semibold text-gray-300">
                      Your temporary link is being prepared.
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      Please wait a few seconds...
                    </p>
                  </>
                )}

                {countdownFinished && requesting && (
                  <div className="py-8">
                    <Loader2
                      size={40}
                      className="mx-auto animate-spin text-red-400"
                    />

                    <p className="mt-5 text-sm font-semibold text-gray-300">
                      Almost ready...
                    </p>

                    <p className="mt-2 text-xs text-gray-500">
                      Connecting to ChitroBari server.
                    </p>
                  </div>
                )}

                {error && (
                  <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-5">
                    <XCircle
                      size={34}
                      className="mx-auto text-red-400"
                    />

                    <p className="mt-3 text-sm font-semibold text-red-300">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={resetPage}
                      className="mt-5 rounded-xl bg-red-600 px-6 py-3 text-sm font-extrabold text-white transition hover:bg-red-500"
                    >
                      TRY AGAIN
                    </button>
                  </div>
                )}

                {ready && !error && (
                  <div className="animate-[popIn_0.55s_ease-out]">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10">
                      <CheckCircle2
                        size={34}
                        className="text-emerald-400"
                      />
                    </div>

                    <h3 className="text-xl font-black text-emerald-300">
                      Your Link Is Ready!
                    </h3>

                    <p className="mt-2 text-xs text-gray-400">
                      Click the button below to continue.
                    </p>

                    <button
                      type="button"
                      onClick={handleContinue}
                      disabled={processing}
                      className="group relative mt-7 flex min-h-16 w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-red-600 via-rose-500 to-orange-500 px-6 py-4 text-lg font-black tracking-[0.12em] text-white shadow-xl shadow-red-950/40 transition hover:scale-[1.02] disabled:cursor-wait disabled:opacity-60"
                    >
                      {processing ? (
                        <Loader2 size={21} className="animate-spin" />
                      ) : (
                        <Sparkles size={21} />
                      )}

                      <span className="relative">
                        {processing
                          ? "PLEASE WAIT..."
                          : action === "stream"
                            ? "PLAY NOW"
                            : "START DOWNLOAD"}
                      </span>
                    </button>

                    <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                      <ShieldCheck size={15} className="text-emerald-400" />
                      Temporary link valid for 5 hours
                    </div>

                    <button
                      type="button"
                      onClick={resetPage}
                      disabled={processing}
                      className="mt-7 text-xs font-bold text-gray-500 underline underline-offset-4 transition hover:text-white disabled:opacity-40"
                    >
                      Generate Another Link
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs text-gray-500">
          <span className="flex items-center gap-2">
            <Clock3 size={14} />
            5 Hours Validity
          </span>

          <span className="flex items-center gap-2">
            <ShieldCheck size={14} />
            Temporary Link
          </span>
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-xs font-bold text-gray-400 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
          >
            <ArrowLeft size={15} />
            BACK TO LIBRARY
          </button>
        </div>

        <p className="mt-8 text-center text-[10px] font-semibold tracking-[0.3em] text-gray-700">
          CHITROBARI • ENTERTAINMENT
        </p>
      </div>

      <style>{`
        @keyframes popIn {
          0% {
            opacity: 0;
            transform: translateY(18px) scale(0.94);
          }
          70% {
            opacity: 1;
            transform: translateY(-3px) scale(1.02);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </main>
  );
}
