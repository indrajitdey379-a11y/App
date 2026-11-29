
import Link from "next/link";
import {
  ArrowLeft,
  Activity,
  ShieldCheck,
  User,
  Film,
  Settings,
  Trash2,
  LogIn,
  AlertTriangle,
  Clock,
  Search,
  Filter,
  Download,
  Database,
  RefreshCw,
  CalendarDays,
  Lock,
  ChevronRight,
} from "lucide-react";

const eventTypes = [
  {
    title: "Admin Login",
    description: "Administrator login events will appear here.",
    icon: LogIn,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    title: "Movie Management",
    description: "Movie additions and updates will appear here.",
    icon: Film,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Settings Changed",
    description: "Website configuration changes will appear here.",
    icon: Settings,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Security Events",
    description: "Security alerts will appear here.",
    icon: ShieldCheck,
    color: "text-yellow-400",
    bg: "bg-yellow-500/10",
  },
];

const summary = [
  {
    title: "Total Events",
    value: "—",
    icon: Activity,
  },
  {
    title: "Admin Actions",
    value: "—",
    icon: User,
  },
  {
    title: "Security Alerts",
    value: "—",
    icon: AlertTriangle,
  },
  {
    title: "Last Activity",
    value: "Not available",
    icon: Clock,
  },
];

export default function AdminActivityPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Background Animation */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-9">
          <Link
            href="/admin"
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to Admin
          </Link>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2 text-violet-400">
                <Activity size={19} className="animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Monitoring Center
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Activity Logs
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
                Monitor administrative actions, website events
                and security-related activities.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400" />
              <span className="text-xs font-bold text-yellow-300">
                Logging Not Connected
              </span>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <section className="mb-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {summary.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                style={{ animationDelay: `${index * 100}ms` }}
                className="animate-[fadeInUp_0.6s_ease_both] rounded-2xl border border-white/10 bg-[#14141f] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {item.title}
                  </span>
                  <Icon size={19} className="text-violet-400" />
                </div>

                <p className="text-xl font-black sm:text-2xl">
                  {item.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Event Categories */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold">
              Event Categories
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Types of activities planned for monitoring.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {eventTypes.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  style={{ animationDelay: `${index * 100}ms` }}
                  className="animate-[fadeInUp_0.6s_ease_both] group rounded-2xl border border-white/10 bg-[#14141f] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40"
                >
                  <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${item.bg} transition group-hover:scale-110`}>
                    <Icon size={22} className={item.color} />
                  </div>

                  <h3 className="font-bold">{item.title}</h3>

                  <p className="mt-2 text-xs leading-6 text-gray-500">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Log Controls */}
        <section className="mb-7 rounded-2xl border border-white/10 bg-[#14141f] p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold">
                Activity History
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Search and filter recorded events.
              </p>
            </div>

            <span className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-gray-500">
              0 Records Loaded
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 py-3">
              <Search size={17} className="text-gray-500" />
              <input
                type="search"
                disabled
                placeholder="Search activity..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-gray-600"
              />
            </div>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-gray-500"
            >
              <span className="flex items-center gap-2">
                <Filter size={16} />
                All Event Types
              </span>
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-between rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-gray-500"
            >
              <span className="flex items-center gap-2">
                <CalendarDays size={16} />
                All Dates
              </span>
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-gray-500"
            >
              <Download size={16} />
              Export Logs
            </button>
          </div>
        </section>

        {/* Empty Activity State */}
        <section className="mb-9 rounded-2xl border border-white/10 bg-[#14141f] px-5 py-14 text-center sm:py-20">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10">
            <Activity size={30} className="animate-pulse text-violet-400" />
          </div>

          <h2 className="text-xl font-bold">
            No Activity Records Yet
          </h2>

          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
            Once the activity logging API and database collection
            are connected, administrative events will appear here.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 px-4 py-2 text-xs text-yellow-300">
            <Clock size={15} />
            Waiting for logging integration
          </div>
        </section>

        {/* Security Information */}
        <section className="mb-9 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-green-500/20 bg-green-500/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <ShieldCheck size={23} className="text-green-400" />
              <h3 className="font-bold">Security Monitoring</h3>
            </div>

            <p className="text-sm leading-7 text-gray-400">
              Future logs can record failed login attempts,
              permission changes and suspicious administrative
              activity.
            </p>
          </div>

          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6">
            <div className="mb-4 flex items-center gap-3">
              <Lock size={23} className="text-blue-400" />
              <h3 className="font-bold">Log Protection</h3>
            </div>

            <p className="text-sm leading-7 text-gray-400">
              Activity records should be protected from unauthorized
              modification and should never contain passwords,
              bot tokens or private credentials.
            </p>
          </div>
        </section>

        {/* Integration Notice */}
        <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-yellow-400"
            />

            <div>
              <h3 className="font-bold text-yellow-300">
                Activity Logging Is Not Active
              </h3>

              <p className="mt-2 text-sm leading-7 text-gray-400">
                This page is currently a frontend preview.
                Real logs require a protected API, authenticated
                admin access and a separate website activity
                collection in MongoDB.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <p>ChitroBari Admin • Activity Monitoring</p>

          <div className="flex items-center gap-2">
            <RefreshCw size={13} />
            <span>Automatic updates not configured</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
