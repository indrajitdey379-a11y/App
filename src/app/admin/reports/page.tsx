import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  Search,
  ArrowLeft,
  Info,
  Clock,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Reports",
  description: "Review broken file reports on ChitroBari.",
};

export default function AdminReportsPage() {
  return (
    <div className="container min-h-screen py-10">
      <Link
        href="/admin"
        className="mb-7 inline-flex items-center gap-2 text-sm text-gray-400 transition hover:text-violet-400"
      >
        <ArrowLeft size={17} />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <AlertTriangle size={27} className="text-red-400" />
          <h1 className="text-3xl font-extrabold text-white">
            Broken File Reports
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          Review and resolve reported movie and series problems.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[
          { title: "Total Reports", value: "—" },
          { title: "Pending", value: "—" },
          { title: "Resolved", value: "—" },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-white/10 bg-[#14141f] p-5"
          >
            <p className="text-sm text-gray-400">{item.title}</p>
            <p className="mt-2 text-3xl font-extrabold text-white">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#14141f] p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4">
          <Search size={18} className="shrink-0 text-gray-500" />

          <input
            type="search"
            placeholder="Search reports..."
            aria-label="Search reports"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>

        <span className="flex items-center gap-2 text-sm text-gray-400">
          <Clock size={16} />
          Pending Reports
        </span>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#14141f]">
        <div className="grid grid-cols-12 gap-3 border-b border-white/10 px-5 py-4 text-xs font-bold uppercase text-gray-400">
          <div className="col-span-6 sm:col-span-5">Reported Content</div>
          <div className="col-span-3 hidden sm:block">Problem</div>
          <div className="col-span-6 sm:col-span-4 text-right">Status</div>
        </div>

        <div className="flex min-h-[240px] flex-col items-center justify-center px-5 py-12 text-center">
          <AlertTriangle size={42} className="mb-4 text-gray-500" />

          <h2 className="font-bold text-white">
            No Reports Found
          </h2>

          <p className="mt-2 max-w-md text-sm text-gray-400">
            User-submitted broken file reports will appear here
            after the report API and database are connected.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-gray-300">
        <Info size={18} className="mt-0.5 shrink-0 text-violet-400" />
        <p>
          Resolve and Delete actions will be activated after
          secure admin APIs are implemented.
        </p>
      </div>
    </div>
  );
}
