import type { Metadata } from "next";
import Link from "next/link";
import {
  Users,
  Search,
  ArrowLeft,
  ShieldCheck,
  Info,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Manage Users",
  description: "Manage ChitroBari registered users.",
};

export default function AdminUsersPage() {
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
          <Users size={27} className="text-violet-400" />
          <h1 className="text-3xl font-extrabold text-white">
            Manage Users
          </h1>
        </div>

        <p className="text-sm text-gray-400">
          View and manage registered ChitroBari accounts.
        </p>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#14141f] p-5">
          <p className="text-sm text-gray-400">Total Users</p>
          <p className="mt-2 text-3xl font-extrabold text-white">—</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#14141f] p-5">
          <p className="text-sm text-gray-400">Active Users</p>
          <p className="mt-2 text-3xl font-extrabold text-white">—</p>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#14141f] p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-white/10 bg-[#09090f] px-4">
          <Search size={18} className="shrink-0 text-gray-500" />

          <input
            type="search"
            placeholder="Search users by name or email..."
            aria-label="Search users"
            className="min-w-0 flex-1 bg-transparent py-3 text-sm text-white outline-none placeholder:text-gray-500"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#14141f]">
        <div className="grid grid-cols-12 gap-3 border-b border-white/10 px-5 py-4 text-xs font-bold uppercase text-gray-400">
          <div className="col-span-5">User</div>
          <div className="col-span-3">Role</div>
          <div className="col-span-4 text-right">Status</div>
        </div>

        <div className="flex min-h-[240px] flex-col items-center justify-center px-5 py-12 text-center">
          <Users size={42} className="mb-4 text-gray-500" />

          <h2 className="font-bold text-white">
            No User Data Available
          </h2>

          <p className="mt-2 max-w-md text-sm text-gray-400">
            Registered users will appear here after the
            authentication and database systems are connected.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-lg border border-violet-500/20 bg-violet-500/5 p-4 text-xs leading-5 text-gray-300">
        <ShieldCheck size={18} className="mt-0.5 shrink-0 text-violet-400" />
        <p>
          User roles and account status must be controlled
          through secure server-side admin authorization.
          Passwords must never be displayed on this page.
        </p>
      </div>

      <div className="mt-4 flex items-start gap-3 text-xs leading-5 text-gray-400">
        <Info size={17} className="mt-0.5 shrink-0" />
        <p>
          User search, account management and status updates
          are not active yet.
        </p>
      </div>
    </div>
  );
}
