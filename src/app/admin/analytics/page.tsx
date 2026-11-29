
import Link from "next/link";
import {
  ArrowLeft,
  Activity,
  Users,
  Film,
  Tv,
  Eye,
  Download,
  TrendingUp,
  TrendingDown,
  Clock,
  CalendarDays,
  BarChart3,
  PieChart,
  Zap,
  Sparkles,
  Database,
} from "lucide-react";

const overview = [
  {
    title: "Total Movies",
    value: "—",
    change: "Awaiting database",
    icon: Film,
    color: "text-violet-400",
    bg: "bg-violet-500/10",
  },
  {
    title: "Total Series",
    value: "—",
    change: "Awaiting database",
    icon: Tv,
    color: "text-blue-400",
    bg: "bg-blue-500/10",
  },
  {
    title: "Registered Users",
    value: "—",
    change: "Awaiting database",
    icon: Users,
    color: "text-green-400",
    bg: "bg-green-500/10",
  },
  {
    title: "Total Views",
    value: "—",
    change: "Awaiting tracking",
    icon: Eye,
    color: "text-pink-400",
    bg: "bg-pink-500/10",
  },
  {
    title: "Downloads",
    value: "—",
    change: "Awaiting tracking",
    icon: Download,
    color: "text-orange-400",
    bg: "bg-orange-500/10",
  },
  {
    title: "Website Activity",
    value: "—",
    change: "Awaiting tracking",
    icon: Activity,
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
  },
];

const activities = [
  {
    title: "Movie Added",
    description: "New movie entries will appear here.",
    icon: Film,
  },
  {
    title: "New User",
    description: "New registrations will appear here.",
    icon: Users,
  },
  {
    title: "Download Activity",
    description: "Download events will appear here.",
    icon: Download,
  },
  {
    title: "Series Update",
    description: "Series updates will appear here.",
    icon: Tv,
  },
];

const chartBars = [35, 55, 42, 72, 48, 85, 63, 95, 58, 76, 45, 68];

export default function AnalyticsPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Animated Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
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
                <BarChart3 size={19} />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Website Performance
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Analytics Dashboard
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Monitor ChitroBari website statistics and activity.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400" />
              <span className="text-xs font-bold text-yellow-300">
                Waiting for Analytics Setup
              </span>
            </div>
          </div>
        </div>

        {/* Overview Cards */}
        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-extrabold">
              Website Overview
            </h2>
            <span className="text-xs text-gray-500">
              Live data not connected
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {overview.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  style={{ animationDelay: `${index * 90}ms` }}
                  className="animate-[fadeInUp_0.6s_ease_both] rounded-2xl border border-white/10 bg-[#14141f] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-[0_15px_35px_rgba(139,92,246,0.08)] sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.bg}`}>
                      <Icon size={22} className={item.color} />
                    </div>
                    <TrendingUp size={17} className="text-gray-600" />
                  </div>

                  <p className="text-xs text-gray-400">
                    {item.title}
                  </p>

                  <h3 className="mt-2 text-2xl font-black sm:text-3xl">
                    {item.value}
                  </h3>

                  <p className="mt-3 text-[11px] text-gray-500">
                    {item.change}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Charts */}
        <section className="mb-10 grid gap-5 lg:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-5 sm:p-7 lg:col-span-2">
            <div className="mb-7 flex items-start justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  Website Traffic
                </h2>
                <p className="mt-2 text-xs text-gray-500">
                  Monthly visitor activity
                </p>
              </div>

              <div className="rounded-lg bg-violet-500/10 p-2 text-violet-400">
                <Activity size={20} />
              </div>
            </div>

            {/* Decorative chart preview, not real analytics */}
            <div className="relative flex h-56 items-end justify-between gap-2 border-b border-white/10 px-1 pb-2">
              <div className="pointer-events-none absolute inset-0 flex flex-col justify-between">
                {[1, 2, 3, 4].map((line) => (
                  <div
                    key={line}
                    className="w-full border-t border-dashed border-white/5"
                  />
                ))}
              </div>

              {chartBars.map((height, index) => (
                <div
                  key={index}
                  className="relative z-10 flex h-full flex-1 items-end"
                >
                  <div
                    style={{
                      height: `${height}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                    className="w-full animate-[growBar_1s_ease_both] rounded-t-md bg-gradient-to-t from-violet-700/70 to-fuchsia-400/80 opacity-50 transition duration-300 hover:opacity-100"
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between text-[10px] text-gray-500">
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month) => (
                <span key={month}>{month}</span>
              ))}
            </div>

            <p className="mt-5 text-center text-xs text-yellow-300">
              Preview chart only — real visitor data is not connected.
            </p>
          </div>

          {/* Media Distribution */}
          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">
                  Media Distribution
                </h2>
                <p className="mt-2 text-xs text-gray-500">
                  Content overview
                </p>
              </div>

              <PieChart size={21} className="text-violet-400" />
            </div>

            <div className="mx-auto my-8 flex h-40 w-40 items-center justify-center rounded-full border-[18px] border-violet-500/30 shadow-[0_0_35px_rgba(139,92,246,0.12)]">
              <div className="text-center">
                <p className="text-3xl font-black">—</p>
                <p className="mt-1 text-[10px] text-gray-500">
                  Total Media
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
                  Movies
                </span>
                <span className="text-gray-300">—</span>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-gray-400">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-400" />
                  Series
                </span>
                <span className="text-gray-300">—</span>
              </div>
            </div>
          </div>
        </section>

        {/* Activity and Insights */}
        <section className="mb-10 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                Recent Activity
              </h2>
              <Clock size={20} className="text-violet-400" />
            </div>

            <div className="space-y-5">
              {activities.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    style={{ animationDelay: `${index * 100}ms` }}
                    className="animate-[fadeInUp_0.6s_ease_both] flex items-center gap-4 border-b border-white/5 pb-5 last:border-0 last:pb-0"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs text-gray-500">
                        {item.description}
                      </p>
                    </div>

                    <span className="text-[10px] text-gray-600">
                      —
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">
                System Insights
              </h2>
              <Zap size={20} className="text-yellow-400" />
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-white/5 bg-black/20 p-4">
                <div className="flex items-center gap-3">
                  <Database size={19} className="text-violet-400" />
                  <p className="text-sm font-bold">
                    Database Connection
                  </p>
                </div>
                <p className="mt-2 text-xs leading-6 text-gray-500">
                  MongoDB analytics queries are not configured yet.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black/20 p-4">
                <div className="flex items-center gap-3">
                  <CalendarDays size={19} className="text-blue-400" />
                  <p className="text-sm font-bold">
                    Reporting Period
                  </p>
                </div>
                <p className="mt-2 text-xs leading-6 text-gray-500">
                  Daily, weekly and monthly reports will be available
                  after analytics integration.
                </p>
              </div>

              <div className="rounded-xl border border-white/5 bg-black/20 p-4">
                <div className="flex items-center gap-3">
                  <Sparkles size={19} className="text-pink-400" />
                  <p className="text-sm font-bold">
                    Smart Insights
                  </p>
                </div>
                <p className="mt-2 text-xs leading-6 text-gray-500">
                  Popular content and visitor trends will be
                  calculated from real website events.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Notice */}
        <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
          <div className="flex items-start gap-3">
            <Activity className="mt-0.5 shrink-0 text-yellow-400" size={21} />

            <div>
              <h3 className="font-bold text-yellow-300">
                Analytics Not Connected
              </h3>
              <p className="mt-2 text-sm leading-7 text-gray-400">
                This dashboard currently contains design previews
                and placeholder values. Real analytics will require
                secure event tracking, database queries and proper
                admin authorization.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <p>ChitroBari Admin • Analytics</p>
          <div className="flex items-center gap-2">
            <TrendingDown size={14} />
            <span>Real statistics pending integration</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
