
import type { Metadata } from "next";
import Link from "next/link";
import {
  LayoutDashboard,
  Film,
  Tv,
  Users,
  MessageSquare,
  AlertTriangle,
  Settings,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import AdminLogoutButton from "./AdminLogoutButton";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Manage ChitroBari website.",
};

const dashboardItems = [
  {
    title: "Movies",
    description: "Manage movie collection",
    icon: Film,
    href: "/admin/movies",
  },
  {
    title: "Series",
    description: "Manage series and episodes",
    icon: Tv,
    href: "/admin/series",
  },
  {
    title: "Users",
    description: "View registered users",
    icon: Users,
    href: "/admin/users",
  },
  {
    title: "Movie Requests",
    description: "Review user requests",
    icon: MessageSquare,
    href: "/admin/requests",
  },
  {
    title: "Reports",
    description: "Check broken file reports",
    icon: AlertTriangle,
    href: "/admin/reports",
  },
  {
    title: "Settings",
    description: "Manage website settings",
    icon: Settings,
    href: "/admin/settings",
  },
];

export default function AdminPage() {
  return (
    <div className="container min-h-screen py-10">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-3">
            <LayoutDashboard
              size={28}
              className="text-violet-400"
            />

            <h1 className="text-3xl font-extrabold text-white">
              Admin Dashboard
            </h1>
          </div>

          <p className="text-sm text-gray-400">
            Manage and monitor your ChitroBari website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-4 py-2 text-xs font-semibold text-violet-300">
            <ShieldCheck size={17} />
            Admin Area
          </div>

          <AdminLogoutButton />
        </div>
      </div>

      <div className="mb-8 rounded-xl border border-white/10 bg-[#14141f] p-5">
        <h2 className="text-lg font-bold text-white">
          Website Overview
        </h2>

        <p className="mt-2 text-sm text-gray-400">
          Live statistics will appear here after the admin
          APIs and database integration are completed.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardItems.map((item) => {
          const Icon = item.icon;

          return (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-xl border border-white/10 bg-[#14141f] p-5 transition hover:border-violet-500/50 hover:bg-[#191927]"
            >
              <div className="mb-5 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-600/15 text-violet-400">
                  <Icon size={24} />
                </div>

                <ArrowRight
                  size={19}
                  className="text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-400"
                />
              </div>

              <h3 className="font-bold text-white">
                {item.title}
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                {item.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
