
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Database,
  Radio,
  RefreshCw,
  ShieldCheck,
  Clock,
  FileVideo,
  Cloud,
  Activity,
  AlertCircle,
  CheckCircle2,
  Settings,
  Zap,
} from "lucide-react";

const syncFeatures = [
  {
    icon: Database,
    title: "MongoDB File Index",
    description: "Read existing movie and series file records.",
    status: "Not Connected",
  },
  {
    icon: Radio,
    title: "Telegram Channel",
    description: "Access existing Telegram channel file references.",
    status: "Not Connected",
  },
  {
    icon: RefreshCw,
    title: "Automatic Sync",
    description: "Keep website media records updated.",
    status: "Coming Soon",
  },
];

const stats = [
  {
    label: "Indexed Files",
    value: "—",
    icon: FileVideo,
  },
  {
    label: "Last Sync",
    value: "Not yet",
    icon: Clock,
  },
  {
    label: "Sync Errors",
    value: "—",
    icon: AlertCircle,
  },
  {
    label: "Connection",
    value: "Pending",
    icon: Activity,
  },
];

export default function TelegramSyncPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Background Animation */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-blue-600/10 blur-[120px]" />
      </div>

      <div className="container relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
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
                <Radio size={19} className="animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Integration Center
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Telegram Sync
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
                Manage the connection between ChitroBari,
                your existing Telegram files and MongoDB index.
              </p>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
              <span className="relative flex h-3 w-3">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-yellow-400 opacity-50" />
                <span className="relative inline-flex h-3 w-3 rounded-full bg-yellow-400" />
              </span>

              <div>
                <p className="text-sm font-bold text-yellow-300">
                  Setup Pending
                </p>
                <p className="text-xs text-gray-500">
                  Integration not configured
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <section className="mb-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((item, index) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                style={{ animationDelay: `${index * 100}ms` }}
                className="animate-[fadeInUp_0.6s_ease_both] rounded-2xl border border-white/10 bg-[#14141f] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {item.label}
                  </span>
                  <Icon size={19} className="text-violet-400" />
                </div>

                <p className="text-xl font-extrabold sm:text-2xl">
                  {item.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Connection Overview */}
        <section className="mb-9 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#191526] via-[#14141f] to-[#101522]">
          <div className="p-6 sm:p-8">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
                <Cloud size={25} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Connection Overview
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Website integration status
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-black/20 p-5">
                <Database className="mb-4 text-violet-400" size={25} />
                <h3 className="font-bold">MongoDB</h3>
                <p className="mt-2 text-xs text-gray-500">
                  Database connection will be configured securely.
                </p>
                <p className="mt-4 text-xs font-bold text-yellow-300">
                  Pending Configuration
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 p-5">
                <Bot className="mb-4 text-blue-400" size={25} />
                <h3 className="font-bold">Existing Bot</h3>
                <p className="mt-2 text-xs text-gray-500">
                  Your current Auto Filter Bot will remain unchanged.
                </p>
                <p className="mt-4 text-xs font-bold text-yellow-300">
                  Integration Pending
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-black/20 p-5">
                <ShieldCheck className="mb-4 text-green-400" size={25} />
                <h3 className="font-bold">Read-only Access</h3>
                <p className="mt-2 text-xs text-gray-500">
                  Website should read the existing file index without
                  modifying bot records.
                </p>
                <p className="mt-4 text-xs font-bold text-green-300">
                  Planned Architecture
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Sync Features */}
        <section className="mb-9">
          <div className="mb-5">
            <h2 className="text-xl font-extrabold">
              Sync Services
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Integration modules planned for ChitroBari.
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {syncFeatures.map((item, index) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  style={{ animationDelay: `${index * 120}ms` }}
                  className="animate-[fadeInUp_0.7s_ease_both] group rounded-2xl border border-white/10 bg-[#14141f] p-6 transition duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-[0_15px_40px_rgba(139,92,246,0.08)]"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400 transition group-hover:scale-110 group-hover:bg-violet-500/20">
                    <Icon size={25} />
                  </div>

                  <h3 className="font-bold">{item.title}</h3>

                  <p className="mt-2 min-h-10 text-xs leading-6 text-gray-400">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                    <span className="text-xs text-gray-500">
                      {item.status}
                    </span>
                    <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Sync Action Panel */}
        <section className="mb-9 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-6 sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="flex gap-4">
              <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300 sm:flex">
                <Zap size={25} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Manual Synchronization
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-gray-400">
                  Once the database schema and secure Telegram
                  integration are verified, this panel can be
                  connected to a real synchronization service.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled
              title="Synchronization is not configured yet"
              className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-violet-600/30 px-6 py-3 text-sm font-bold text-white/50"
            >
              <RefreshCw size={17} />
              Sync Now
            </button>
          </div>
        </section>

        {/* Important Notice */}
        <section className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={22}
              className="mt-0.5 shrink-0 text-yellow-400"
            />

            <div>
              <h3 className="font-bold text-yellow-300">
                Important Integration Notice
              </h3>

              <p className="mt-2 text-sm leading-7 text-gray-400">
                The existing Auto Filter Bot and Telegram channel
                must not be modified for this website integration.
                Before enabling synchronization, the actual MongoDB
                database name, collection names and document fields
                must be inspected. Telegram credentials must remain
                on the server and must never be exposed in frontend
                code.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-xs text-gray-600 sm:flex-row sm:text-left">
          <p>ChitroBari Admin • Telegram Integration</p>
          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-violet-400" />
            <span>Integration dashboard preview</span>
          </div>
        </div>
      </div>
    </main>
  );
}
