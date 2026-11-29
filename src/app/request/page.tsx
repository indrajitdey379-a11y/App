import type { Metadata } from "next";
import {
  Send,
  Film,
  Tv,
  Info,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Request a Movie",
  description: "Request movies and series on ChitroBari.",
};

export default function RequestPage() {
  return (
    <div className="container min-h-screen py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/15">
            <Send size={30} className="text-violet-400" />
          </div>

          <h1 className="text-3xl font-extrabold text-white">
            Request a Movie
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            Can't find something? Tell us what you want to watch.
          </p>
        </div>

        <form className="space-y-6 rounded-2xl border border-white/10 bg-[#14141f] p-6">
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Movie or Series Name
            </label>

            <input
              id="title"
              name="title"
              type="text"
              required
              maxLength={150}
              placeholder="Enter the title..."
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-gray-200">
              Content Type
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] p-4 text-sm text-gray-300 has-[:checked]:border-violet-500">
                <input
                  type="radio"
                  name="type"
                  value="movie"
                  defaultChecked
                  className="accent-violet-500"
                />
                <Film size={18} />
                Movie
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] p-4 text-sm text-gray-300 has-[:checked]:border-violet-500">
                <input
                  type="radio"
                  name="type"
                  value="series"
                  className="accent-violet-500"
                />
                <Tv size={18} />
                Series
              </label>
            </div>
          </div>

          <div>
            <label
              htmlFor="language"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Preferred Language
            </label>

            <input
              id="language"
              name="language"
              type="text"
              maxLength={50}
              placeholder="Example: Bengali, Hindi, English..."
              className="w-full rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div>
            <label
              htmlFor="details"
              className="mb-2 block text-sm font-semibold text-gray-200"
            >
              Additional Details (Optional)
            </label>

            <textarea
              id="details"
              name="details"
              rows={4}
              maxLength={1000}
              placeholder="Release year, season, or other details..."
              className="w-full resize-y rounded-lg border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
            />
          </div>

          <div className="flex items-start gap-3 rounded-lg bg-violet-600/10 p-4 text-xs leading-5 text-gray-300">
            <Info size={18} className="mt-0.5 shrink-0 text-violet-400" />
            <p>
              Request submission will work after the database and request API
              are connected.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-violet-600/50 px-5 py-3 font-bold text-white/70"
          >
            <Send size={17} />
            Submit Request
          </button>
        </form>
      </div>
    </div>
  );
}
