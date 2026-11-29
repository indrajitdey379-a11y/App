
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Wrench,
  ShieldCheck,
  Globe,
  Clock,
  Save,
  AlertTriangle,
  Power,
  Monitor,
  Smartphone,
  Sparkles,
  Info,
  CheckCircle2,
} from "lucide-react";

export default function MaintenancePage() {
  const [maintenance, setMaintenance] = useState(false);
  const [message, setMessage] = useState(
    "ChitroBari is currently undergoing scheduled maintenance. We will be back soon!"
  );
  const [title, setTitle] = useState("We Will Be Back Soon");
  const [estimatedTime, setEstimatedTime] = useState("30 minutes");
  const [allowAdmin, setAllowAdmin] = useState(true);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Animated Background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-orange-600/10 blur-[120px]" />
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
                <Wrench size={19} />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Website Control Center
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Maintenance Mode
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
                Configure the maintenance page and preview how
                visitors will see it.
              </p>
            </div>

            <div className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
              maintenance
                ? "border-orange-500/20 bg-orange-500/5"
                : "border-green-500/20 bg-green-500/5"
            }`}>
              <span className={`h-2.5 w-2.5 animate-pulse rounded-full ${
                maintenance ? "bg-orange-400" : "bg-green-400"
              }`} />

              <div>
                <p className={`text-sm font-bold ${
                  maintenance ? "text-orange-300" : "text-green-300"
                }`}>
                  {maintenance ? "Preview: Maintenance ON" : "Preview: Website Active"}
                </p>
                <p className="text-xs text-gray-500">
                  Local preview only
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Status Card */}
        <section className="mb-8 rounded-2xl border border-white/10 bg-[#14141f] p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${
                maintenance
                  ? "bg-orange-500/10 text-orange-400"
                  : "bg-green-500/10 text-green-400"
              }`}>
                <Power size={27} />
              </div>

              <div>
                <h2 className="text-xl font-bold">
                  Maintenance Status
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  {maintenance
                    ? "Maintenance preview is enabled."
                    : "Maintenance preview is currently disabled."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMaintenance(!maintenance)}
              className={`flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition duration-300 hover:scale-105 active:scale-95 ${
                maintenance
                  ? "bg-green-600 hover:bg-green-700"
                  : "bg-orange-600 hover:bg-orange-700"
              }`}
            >
              <Power size={17} />
              {maintenance ? "Disable Preview" : "Enable Preview"}
            </button>
          </div>

          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="text-xs leading-6 text-yellow-300">
              Note: This switch changes only this page's local preview.
              It does not enable or disable maintenance on the live website.
            </p>
          </div>
        </section>

        {/* Settings and Preview */}
        <div className="grid items-start gap-6 lg:grid-cols-2">
          {/* Settings */}
          <section className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                <Wrench size={22} />
              </div>

              <div>
                <h2 className="text-lg font-bold">
                  Maintenance Settings
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Customize the maintenance screen.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Page Heading
                </label>

                <input
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={100}
                  placeholder="Enter maintenance title"
                  className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition focus:border-violet-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Visitor Message
                </label>

                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="Write a maintenance message..."
                  className="w-full resize-y rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-white outline-none transition focus:border-violet-500"
                />

                <p className="mt-2 text-right text-xs text-gray-600">
                  {message.length}/500
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-300">
                  Estimated Maintenance Time
                </label>

                <select
                  value={estimatedTime}
                  onChange={(event) => setEstimatedTime(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option>15 minutes</option>
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>2 hours</option>
                  <option>6 hours</option>
                  <option>12 hours</option>
                  <option>24 hours</option>
                  <option>Not specified</option>
                </select>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/20 p-4">
                <div className="flex items-center gap-3">
                  <ShieldCheck size={20} className="text-violet-400" />
                  <div>
                    <p className="text-sm font-bold">
                      Admin Access
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Planned administrator bypass.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAllowAdmin(!allowAdmin)}
                  aria-pressed={allowAdmin}
                  className={`relative h-7 w-12 rounded-full transition ${
                    allowAdmin ? "bg-violet-600" : "bg-gray-700"
                  }`}
                >
                  <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${
                    allowAdmin ? "left-6" : "left-1"
                  }`} />
                </button>
              </div>

              <button
                type="button"
                disabled
                title="Saving will be enabled after backend integration"
                className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-violet-600/30 px-5 py-3 font-bold text-white/50"
              >
                <Save size={18} />
                Save Settings
              </button>
            </div>
          </section>

          {/* Live Preview */}
          <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#14141f]">
            <div className="flex items-center justify-between border-b border-white/10 p-5">
              <div>
                <h2 className="font-bold">Visitor Preview</h2>
                <p className="mt-1 text-xs text-gray-500">
                  Changes appear instantly in this preview.
                </p>
              </div>

              <Sparkles size={20} className="text-violet-400" />
            </div>

            <div className="relative flex min-h-[480px] items-center justify-center overflow-hidden bg-[#09090f] p-6 text-center">
              <div className="absolute -left-20 top-10 h-52 w-52 animate-pulse rounded-full bg-violet-600/10 blur-[90px]" />

              <div className="absolute -right-20 bottom-10 h-52 w-52 animate-pulse rounded-full bg-orange-600/10 blur-[90px]" />

              <div className="relative z-10 max-w-sm">
                <div className="relative mx-auto mb-7 flex h-24 w-24 items-center justify-center rounded-3xl border border-orange-400/20 bg-orange-500/10">
                  <Wrench size={43} className="animate-pulse text-orange-300" />
                  <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-violet-600">
                    <Sparkles size={15} />
                  </span>
                </div>

                <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-violet-400">
                  CHITROBARI
                </p>

                <h3 className="text-2xl font-black leading-tight sm:text-3xl">
                  {title || "We Will Be Back Soon"}
                </h3>

                <p className="mt-5 text-sm leading-7 text-gray-400">
                  {message || "Maintenance message will appear here."}
                </p>

                <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/5 px-4 py-2 text-xs text-orange-300">
                  <Clock size={14} />
                  Estimated time: {estimatedTime}
                </div>

                <div className="mt-9 flex justify-center gap-2">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-violet-400" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-fuchsia-400 [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300 [animation-delay:300ms]" />
                </div>

                <p className="mt-7 text-[10px] tracking-widest text-gray-600">
                  THANK YOU FOR YOUR PATIENCE
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 p-4 text-xs text-gray-500">
              <span className="flex items-center gap-2">
                <Monitor size={15} />
                Desktop Preview
              </span>

              <span className="flex items-center gap-2">
                <Smartphone size={15} />
                Mobile Ready
              </span>
            </div>
          </section>
        </div>

        {/* Information */}
        <section className="mt-7 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <AlertTriangle size={21} className="mt-0.5 shrink-0 text-yellow-400" />

            <div>
              <h3 className="font-bold text-yellow-300">
                Backend Integration Required
              </h3>

              <p className="mt-2 text-sm leading-7 text-gray-400">
                This page currently provides a working local preview.
                Real maintenance mode requires a protected settings API,
                server-side middleware and verified admin authentication.
                The admin bypass option is also only a preview and does
                not provide actual access protection.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <p>ChitroBari Admin • Maintenance Control</p>

          <div className="flex items-center gap-2">
            <CheckCircle2 size={14} className="text-violet-400" />
            <span>Local preview ready</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
