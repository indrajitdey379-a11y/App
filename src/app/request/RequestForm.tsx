
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Send,
  Film,
  Tv,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  CalendarDays,
  Languages,
  FileText,
} from "lucide-react";

type RequestStatus = "pending" | "approved" | "rejected" | "completed";

interface UserRequest {
  id: string;
  title: string;
  type: "movie" | "series";
  language: string;
  releaseYear: number | null;
  details: string;
  status: RequestStatus;
  adminNote: string;
  createdAt: string;
}

const statusConfig: Record<
  RequestStatus,
  { label: string; icon: typeof Clock; style: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock,
    style: "border-yellow-500/30 bg-yellow-500/10 text-yellow-300",
  },
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    style: "border-green-500/30 bg-green-500/10 text-green-300",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    style: "border-red-500/30 bg-red-500/10 text-red-300",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    style: "border-blue-500/30 bg-blue-500/10 text-blue-300",
  },
};

export default function RequestForm() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"movie" | "series">("movie");
  const [language, setLanguage] = useState("");
  const [releaseYear, setReleaseYear] = useState("");
  const [details, setDetails] = useState("");

  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRequests = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch("/api/requests", {
        method: "GET",
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      const result = await response.json();

      if (response.status === 401) {
        setError("Please login to view and submit your requests.");
        setRequests([]);
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load requests.");
      }

      setRequests(Array.isArray(result.data) ? result.data : []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (title.trim().length < 2) {
      setError("Please enter a valid movie or series name.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          type,
          language: language.trim(),
          releaseYear: releaseYear ? Number(releaseYear) : undefined,
          details: details.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Request submission failed.");
      }

      setMessage(result.message || "Request submitted successfully.");
      setTitle("");
      setLanguage("");
      setReleaseYear("");
      setDetails("");
      setType("movie");

      await loadRequests();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to submit request."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl border border-orange-500/20 bg-gradient-to-br from-[#1c0b0b] via-[#111018] to-[#09090f] p-5 shadow-[0_0_35px_rgba(249,80,20,0.08)] sm:p-8">
        <div className="mb-7 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-orange-400/30 bg-gradient-to-br from-red-700/40 to-orange-500/10 text-orange-300">
            <Send size={26} />
          </div>

          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-orange-400">
              CHITROBARI COMMUNITY
            </p>
            <h2 className="mt-1 text-xl font-black text-white sm:text-2xl">
              Request Your Favourite
            </h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="request-title" className="mb-2 block text-sm font-semibold text-gray-200">
              Movie or Series Name *
            </label>

            <input
              id="request-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
              minLength={2}
              maxLength={150}
              placeholder="Enter movie or series name..."
              className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-orange-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-200">
              Content Type *
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType("movie")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold transition ${
                  type === "movie"
                    ? "border-orange-400 bg-gradient-to-r from-red-800/70 to-orange-700/40 text-white"
                    : "border-white/10 bg-black/30 text-gray-400 hover:border-orange-500/40"
                }`}
              >
                <Film size={19} />
                Movie
              </button>

              <button
                type="button"
                onClick={() => setType("series")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold transition ${
                  type === "series"
                    ? "border-orange-400 bg-gradient-to-r from-red-800/70 to-orange-700/40 text-white"
                    : "border-white/10 bg-black/30 text-gray-400 hover:border-orange-500/40"
                }`}
              >
                <Tv size={19} />
                Series
              </button>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="request-language" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-200">
                <Languages size={16} className="text-orange-400" />
                Preferred Language
              </label>

              <input
                id="request-language"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                maxLength={50}
                placeholder="Bengali, Hindi, English..."
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3.5 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label htmlFor="request-year" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-200">
                <CalendarDays size={16} className="text-orange-400" />
                Release Year
              </label>

              <input
                id="request-year"
                type="number"
                min="1888"
                max={new Date().getFullYear() + 5}
                value={releaseYear}
                onChange={(event) => setReleaseYear(event.target.value)}
                placeholder="Example: 2026"
                className="w-full rounded-xl border border-white/10 bg-black/50 px-4 py-3.5 text-sm text-white outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="request-details" className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-200">
              <FileText size={16} className="text-orange-400" />
              Additional Details
            </label>

            <textarea
              id="request-details"
              rows={4}
              maxLength={1000}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              placeholder="Season, release details or anything else..."
              className="w-full resize-y rounded-xl border border-white/10 bg-black/50 px-4 py-3.5 text-sm text-white outline-none focus:border-orange-500"
            />

            <p className="mt-1 text-right text-[11px] text-gray-500">
              {details.length}/1000
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded-xl border border-red-500/30 bg-red-950/30 p-4 text-sm text-red-200">
              {error}
            </div>
          )}

          {message && (
            <div role="status" className="rounded-xl border border-green-500/30 bg-green-950/30 p-4 text-sm text-green-200">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-orange-300/30 bg-gradient-to-r from-red-700 via-red-600 to-orange-600 px-5 py-4 text-sm font-black text-white shadow-[0_8px_25px_rgba(220,38,38,0.2)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send size={18} />
                Submit Request
              </>
            )}
          </button>

          <p className="text-center text-xs leading-5 text-gray-500">
            You can submit up to 10 requests in 24 hours.
            Duplicate pending requests are not accepted.
          </p>
        </form>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-orange-400">
              YOUR ACTIVITY
            </p>
            <h2 className="mt-1 text-xl font-black text-white">
              My Requests
            </h2>
          </div>

          <button
            type="button"
            onClick={loadRequests}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-orange-500/30 bg-black/40 px-3 py-2 text-xs font-bold text-orange-200 hover:bg-orange-950/30 disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-36 items-center justify-center rounded-2xl border border-white/10 bg-[#111018] text-sm text-gray-400">
            <Loader2 size={19} className="mr-2 animate-spin" />
            Loading your requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#111018] px-5 py-12 text-center">
            <Film size={35} className="mx-auto mb-3 text-gray-600" />
            <h3 className="font-bold text-white">No Requests Yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Your submitted requests and their status will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map((item) => {
              const status = statusConfig[item.status];
              const StatusIcon = status.icon;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-white/10 bg-[#111018] p-4 transition hover:border-orange-500/30 sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="break-words font-bold text-white">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.type === "movie" ? "Movie" : "Web Series"}
                        {item.releaseYear ? ` • ${item.releaseYear}` : ""}
                        {item.language ? ` • ${item.language}` : ""}
                      </p>
                    </div>

                    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold ${status.style}`}>
                      <StatusIcon size={13} />
                      {status.label}
                    </span>
                  </div>

                  {item.details && (
                    <p className="mt-3 whitespace-pre-wrap break-words text-xs leading-5 text-gray-400">
                      {item.details}
                    </p>
                  )}

                  {item.adminNote && (
                    <div className="mt-3 rounded-lg border border-orange-500/20 bg-orange-950/20 p-3">
                      <p className="text-[10px] font-bold text-orange-300">
                        ADMIN NOTE
                      </p>
                      <p className="mt-1 text-xs text-gray-300">
                        {item.adminNote}
                      </p>
                    </div>
                  )}

                  <p className="mt-4 text-[10px] text-gray-600">
                    Submitted: {new Date(item.createdAt).toLocaleString()}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
