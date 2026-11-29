import type { Metadata } from "next";
import {
  AlertTriangle,
  Film,
  Send,
  Info,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Report a Problem",
  description: "Report broken or unavailable files on ChitroBari.",
};

export default function ReportPage() {
  return (
    <div className="container min-h-screen py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10">
            <AlertTriangle size={30} className="text-red-400" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Report a Problem
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Help us fix broken or unavailable movie and series files.
          </p>
        </div>

        <form className="space-y-6 rounded-2xl border border-white/10 bg-[#14141f] p-6">
          <div>
            <label
              htmlFor="contentTitle"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Movie or Series Name
            </label>

            <input
              id="contentTitle"
              name="contentTitle"
              type="text"
              required
              maxLength={150}
              placeholder="Enter the movie or series name..."
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="problem"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Problem Type
            </label>

            <select
              id="problem"
              name="problem"
              required
              defaultValue=""
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            >
              <option value="" disabled>
                Select a problem
              </option>
              <option value="file_not_found">File not found</option>
              <option value="streaming_not_working">Streaming not working</option>
              <option value="download_not_working">Download not working</option>
              <option value="wrong_file">Wrong movie or episode</option>
              <option value="audio_problem">Audio problem</option>
              <option value="subtitle_problem">Subtitle problem</option>
              <option value="other">Other problem</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="fileLink"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Page or File Link (Optional)
            </label>

            <input
              id="fileLink"
              name="fileLink"
              type="url"
              maxLength={500}
              placeholder="Paste the affected page link..."
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Describe the Problem
            </label>

            <textarea
              id="description"
              name="description"
              rows={4}
              required
              maxLength={1000}
              placeholder="Explain what happened..."
              className="w-full resize-y rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div className="flex items-start gap-3 rounded-lg bg-violet-600/10 p-4 text-xs leading-5 text-gray-300">
            <Info size={18} className="mt-0.5 shrink-0 text-violet-400" />
            <p>
              Reports will be saved and sent to the admin after the report API
              and database connection are implemented.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-violet-600/50 px-5 py-3 font-bold text-white/70"
          >
            <Send size={17} />
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );
}
