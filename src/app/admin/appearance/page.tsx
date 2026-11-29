
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Palette,
  Image as ImageIcon,
  Type,
  Monitor,
  Smartphone,
  Check,
  Sparkles,
  Eye,
  RotateCcw,
  Save,
  Paintbrush,
  Layout,
  Moon,
  Sun,
  Info,
  AlertTriangle,
} from "lucide-react";

const colorOptions = [
  { name: "Violet", value: "#7c3aed" },
  { name: "Blue", value: "#2563eb" },
  { name: "Pink", value: "#db2777" },
  { name: "Green", value: "#059669" },
  { name: "Orange", value: "#ea580c" },
  { name: "Red", value: "#dc2626" },
];

export default function AppearancePage() {
  const [brandName, setBrandName] = useState("ChitroBari");
  const [tagline, setTagline] = useState(
    "Entertainment Destination"
  );
  const [primaryColor, setPrimaryColor] = useState("#7c3aed");
  const [theme, setTheme] = useState("dark");
  const [layout, setLayout] = useState("modern");
  const [preview, setPreview] = useState("desktop");

  function resetSettings() {
    setBrandName("ChitroBari");
    setTagline("Entertainment Destination");
    setPrimaryColor("#7c3aed");
    setTheme("dark");
    setLayout("modern");
    setPreview("desktop");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#09090f] text-white">
      {/* Background Animation */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-96 w-96 animate-pulse rounded-full bg-violet-600/10 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-96 w-96 animate-pulse rounded-full bg-fuchsia-600/10 blur-[120px]" />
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
                <Palette size={19} />
                <span className="text-xs font-bold uppercase tracking-[0.25em]">
                  Website Customization
                </span>
              </div>

              <h1 className="text-3xl font-black sm:text-4xl">
                Appearance & Branding
              </h1>

              <p className="mt-3 text-sm text-gray-400">
                Customize the visual identity of ChitroBari.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-yellow-500/20 bg-yellow-500/5 px-4 py-3">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-yellow-400" />
              <span className="text-xs font-bold text-yellow-300">
                Local Preview Mode
              </span>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-5">
          {/* Settings Panel */}
          <section className="space-y-6 lg:col-span-2">
            {/* Branding */}
            <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-violet-400">
                  <Type size={22} />
                </div>
                <div>
                  <h2 className="font-bold">Brand Identity</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Website name and tagline.
                  </p>
                </div>
              </div>

              <div className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Brand Name
                  </label>
                  <input
                    value={brandName}
                    onChange={(event) =>
                      setBrandName(event.target.value)
                    }
                    maxLength={40}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-violet-500"
                    placeholder="Enter brand name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-300">
                    Tagline
                  </label>
                  <input
                    value={tagline}
                    onChange={(event) =>
                      setTagline(event.target.value)
                    }
                    maxLength={100}
                    className="w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition focus:border-violet-500"
                    placeholder="Enter website tagline"
                  />
                </div>

                <div className="rounded-xl border border-dashed border-white/15 bg-black/20 p-5 text-center">
                  <ImageIcon
                    size={27}
                    className="mx-auto mb-3 text-violet-400"
                  />
                  <p className="text-sm font-bold">Website Logo</p>
                  <p className="mt-2 text-xs leading-5 text-gray-500">
                    Logo upload and storage will be added
                    after backend integration.
                  </p>
                  <button
                    type="button"
                    disabled
                    className="mt-4 cursor-not-allowed rounded-lg border border-white/10 px-4 py-2 text-xs text-gray-500"
                  >
                    Upload Logo
                  </button>
                </div>
              </div>
            </div>

            {/* Color Settings */}
            <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-500/10 text-pink-400">
                  <Paintbrush size={21} />
                </div>
                <div>
                  <h2 className="font-bold">Brand Colors</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    Select your primary accent color.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {colorOptions.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setPrimaryColor(color.value)}
                    className={`flex items-center gap-2 rounded-xl border p-3 transition hover:-translate-y-0.5 ${
                      primaryColor === color.value
                        ? "border-white/40 bg-white/10"
                        : "border-white/10 bg-black/20"
                    }`}
                  >
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full"
                      style={{ backgroundColor: color.value }}
                    >
                      {primaryColor === color.value && (
                        <Check size={14} className="text-white" />
                      )}
                    </span>
                    <span className="text-xs text-gray-300">
                      {color.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 p-3">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(event) =>
                    setPrimaryColor(event.target.value)
                  }
                  aria-label="Custom brand color"
                  className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent"
                />
                <div>
                  <p className="text-xs font-bold">Custom Color</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {primaryColor.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Theme */}
            <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
              <div className="mb-5 flex items-center gap-3">
                <Moon size={21} className="text-violet-400" />
                <h2 className="font-bold">Website Theme</h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`rounded-xl border p-4 text-left transition ${
                    theme === "dark"
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-black/20"
                  }`}
                >
                  <Moon size={22} className="mb-3 text-violet-400" />
                  <p className="text-sm font-bold">Dark Mode</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Dark appearance
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`rounded-xl border p-4 text-left transition ${
                    theme === "light"
                      ? "border-violet-500 bg-violet-500/10"
                      : "border-white/10 bg-black/20"
                  }`}
                >
                  <Sun size={22} className="mb-3 text-yellow-400" />
                  <p className="text-sm font-bold">Light Mode</p>
                  <p className="mt-1 text-xs text-gray-500">
                    Light appearance
                  </p>
                </button>
              </div>
            </div>

            {/* Layout */}
            <div className="rounded-2xl border border-white/10 bg-[#14141f] p-6">
              <div className="mb-5 flex items-center gap-3">
                <Layout size={21} className="text-blue-400" />
                <h2 className="font-bold">Homepage Layout</h2>
              </div>

              <div className="space-y-3">
                {[
                  { value: "modern", label: "Modern Layout" },
                  { value: "compact", label: "Compact Layout" },
                  { value: "spacious", label: "Spacious Layout" },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setLayout(item.value)}
                    className={`flex w-full items-center justify-between rounded-xl border p-4 text-sm transition ${
                      layout === item.value
                        ? "border-violet-500 bg-violet-500/10"
                        : "border-white/10 bg-black/20 hover:border-white/20"
                    }`}
                  >
                    <span>{item.label}</span>
                    {layout === item.value && (
                      <Check size={17} className="text-violet-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={resetSettings}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-bold text-gray-300 transition hover:bg-white/10"
              >
                <RotateCcw size={17} />
                Reset Preview
              </button>

              <button
                type="button"
                disabled
                title="Saving requires backend integration"
                className="flex flex-1 cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-violet-600/30 px-4 py-3 text-sm font-bold text-white/50"
              >
                <Save size={17} />
                Save
              </button>
            </div>
          </section>

          {/* Live Preview */}
          <section className="lg:col-span-3">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#14141f]">
              <div className="flex flex-col gap-4 border-b border-white/10 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-bold">Live Appearance Preview</h2>
                  <p className="mt-1 text-xs text-gray-500">
                    See your changes instantly.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPreview("desktop")}
                    className={`rounded-lg p-2.5 transition ${
                      preview === "desktop"
                        ? "bg-violet-600 text-white"
                        : "bg-white/5 text-gray-400"
                    }`}
                    aria-label="Desktop preview"
                  >
                    <Monitor size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreview("mobile")}
                    className={`rounded-lg p-2.5 transition ${
                      preview === "mobile"
                        ? "bg-violet-600 text-white"
                        : "bg-white/5 text-gray-400"
                    }`}
                    aria-label="Mobile preview"
                  >
                    <Smartphone size={18} />
                  </button>
                </div>
              </div>

              <div className="flex min-h-[600px] items-start justify-center overflow-auto bg-[#09090f] p-4 sm:p-7">
                <div
                  className={`overflow-hidden rounded-2xl border border-white/10 shadow-2xl transition-all duration-500 ${
                    preview === "mobile"
                      ? "w-[290px]"
                      : "w-full max-w-2xl"
                  }`}
                  style={{
                    backgroundColor:
                      theme === "dark" ? "#101018" : "#f3f4f6",
                    color: theme === "dark" ? "#ffffff" : "#111827",
                  }}
                >
                  {/* Preview Header */}
                  <div
                    className="flex items-center justify-between border-b px-4 py-4"
                    style={{
                      borderColor:
                        theme === "dark"
                          ? "rgba(255,255,255,0.1)"
                          : "rgba(0,0,0,0.1)",
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: primaryColor }}
                      >
                        <ImageIcon size={19} />
                      </div>
                      <span className="text-sm font-black">
                        {brandName || "ChitroBari"}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <div className="h-2 w-10 rounded-full bg-current opacity-20" />
                      <div className="h-2 w-7 rounded-full bg-current opacity-20" />
                    </div>
                  </div>

                  {/* Preview Hero */}
                  <div
                    className="relative overflow-hidden px-5 py-14 sm:px-8"
                    style={{
                      background:
                        theme === "dark"
                          ? "linear-gradient(135deg, #211735, #11111a)"
                          : "linear-gradient(135deg, #ede9fe, #ffffff)",
                    }}
                  >
                    <div
                      className="absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-20 blur-3xl"
                      style={{ backgroundColor: primaryColor }}
                    />

                    <div className="relative">
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.3em]"
                        style={{ color: primaryColor }}
                      >
                        Welcome to
                      </span>

                      <h3 className="mt-3 text-3xl font-black">
                        {brandName || "ChitroBari"}
                      </h3>

                      <p className="mt-3 text-xs opacity-60">
                        {tagline || "Entertainment Destination"}
                      </p>

                      <button
                        type="button"
                        className="mt-7 rounded-xl px-5 py-3 text-xs font-bold text-white shadow-lg transition hover:scale-105"
                        style={{ backgroundColor: primaryColor }}
                      >
                        Explore Movies
                      </button>
                    </div>
                  </div>

                  {/* Preview Sections */}
                  <div className="space-y-5 p-5">
                    <div>
                      <h4 className="mb-3 text-sm font-bold">
                        Trending Movies
                      </h4>

                      <div className="grid grid-cols-3 gap-3">
                        {[1, 2, 3].map((item) => (
                          <div
                            key={item}
                            className="aspect-[2/3] animate-pulse rounded-lg"
                            style={{
                              backgroundColor:
                                theme === "dark"
                                  ? "#272333"
                                  : "#e5e7eb",
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3 text-sm font-bold">
                        Popular Series
                      </h4>

                      <div
                        className="h-14 rounded-lg"
                        style={{
                          backgroundColor: primaryColor,
                          opacity: 0.15,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 border-t border-white/10 p-4 text-xs text-gray-500">
                <Eye size={15} className="text-violet-400" />
                <span>
                  This is a preview, not the actual live website.
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Notice */}
        <section className="mt-7 rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={21}
              className="mt-0.5 shrink-0 text-yellow-400"
            />

            <div>
              <h3 className="font-bold text-yellow-300">
                Preview Only — Changes Are Not Saved
              </h3>

              <p className="mt-2 text-sm leading-7 text-gray-400">
                Branding, colors, theme and layout changes currently
                exist only in this browser session. The Save button
                will be connected to a protected website settings API
                later. Existing website components will also need to
                read these settings before they can change globally.
              </p>
            </div>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-gray-600 sm:flex-row">
          <p>ChitroBari Admin • Appearance Studio</p>
          <span className="flex items-center gap-2">
            <Sparkles size={14} className="text-violet-400" />
            Live local preview
          </span>
        </footer>
      </div>
    </main>
  );
}
