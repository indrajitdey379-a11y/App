
import {
  ArrowLeft,
  CircleHelp,
  MessageCircle,
  Wifi,
  Download,
  UserRound,
  ShieldCheck,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { useState } from "react";

interface Props {
  online: boolean;
  onBack: () => void;
  onOpenDownloads?: () => void;
}

const FAQ_ITEMS = [
  {
    question: "ভিডিও চলছে না কেন?",
    answer:
      "প্রথমে আপনার ইন্টারনেট সংযোগ পরীক্ষা করুন। কিছু স্ট্রিমিং লিংকের মেয়াদ শেষ হয়ে যেতে পারে। অন্য একটি উপলব্ধ কোয়ালিটি লিংক থাকলে সেটি চেষ্টা করুন।",
  },
  {
    question: "ডাউনলোড শুরু হচ্ছে না কেন?",
    answer:
      "ইন্টারনেট সংযোগ এবং ফোনের পর্যাপ্ত স্টোরেজ আছে কি না পরীক্ষা করুন। এরপর Downloads পেজে গিয়ে ডাউনলোডের অবস্থা দেখুন।",
  },
  {
    question: "ইন্টারনেট ছাড়াই Profile খুলতে পারব?",
    answer:
      "হ্যাঁ। আপনার লোকাল প্রোফাইলের তথ্য ও ছবি ফোনের অ্যাপ স্টোরেজে রাখা হয়। তাই ইন্টারনেট ছাড়াও সেগুলো দেখা সম্ভব।",
  },
  {
    question: "Cache পরিষ্কার করলে Profile মুছে যাবে?",
    answer:
      "Cache পরিষ্কার করা এবং অ্যাপের সব Data মুছে ফেলা এক বিষয় নয়। Cache পরিষ্কার করলে Profile মুছে যাওয়ার কথা নয়। তবে Clear App Data বা অ্যাপ Uninstall করলে লোকাল তথ্য হারাতে পারেন।",
  },
  {
    question: "Support-এর সঙ্গে যোগাযোগ করব কীভাবে?",
    answer:
      "নিচের Telegram Support বাটনে চাপ দিন। Telegram-এ যোগাযোগ করতে ইন্টারনেট প্রয়োজন হবে।",
  },
];

export default function HelpSupportPage({
  online,
  onBack,
  onOpenDownloads,
}: Props) {
  const [expanded, setExpanded] = useState<number | null>(0);

  const openSupport = () => {
    if (!online) return;

    window.open(
      "https://t.me/Indra99999",
      "_blank",
      "noopener,noreferrer"
    );
  };

  return (
    <main className="cb-app-theme min-h-[70svh] w-full overflow-x-hidden px-4 pb-10 pt-5 text-white">
      <div className="relative z-10 mx-auto w-full max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-[#06445b] text-white shadow-[0_5px_0_rgba(0,20,35,0.7)] transition-all duration-200 hover:border-cyan-300/50 active:translate-y-1 active:shadow-none"
          >
            <ArrowLeft size={19} />
          </button>

          <div className="min-w-0">
            <h1 className="text-xl font-black text-white">
              Help & Support
            </h1>

            <p className="text-xs text-cyan-100/60">
              আমরা কীভাবে সাহায্য করতে পারি?
            </p>
          </div>
        </header>

        {/* Connection Status */}
        <section className="mb-5 rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-4 shadow-[0_9px_22px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                online
                  ? "border-emerald-300/20 bg-emerald-400/10 text-emerald-300"
                  : "border-orange-300/20 bg-orange-400/10 text-orange-300"
              }`}
            >
              <Wifi size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-white">
                {online ? "Connected" : "You are Offline"}
              </h2>

              <p className="mt-0.5 text-xs leading-5 text-cyan-100/60">
                {online
                  ? "ইন্টারনেট সংযোগ পাওয়া যাচ্ছে।"
                  : "কিছু Online Support পরিষেবা এখন ব্যবহার করা যাবে না।"}
              </p>
            </div>

            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                online
                  ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.8)]"
                  : "bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.7)]"
              }`}
            />
          </div>
        </section>

        {/* Support Card */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] via-[#04364d] to-[#032b40] shadow-[0_12px_28px_rgba(0,0,0,0.35)]">
          <div className="p-5">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
              <MessageCircle size={24} />
            </div>

            <h2 className="text-lg font-black text-white">
              Need Personal Support?
            </h2>

            <p className="mt-1 text-sm leading-6 text-cyan-100/60">
              কোনো সমস্যা, অভিযোগ বা পরামর্শ থাকলে আমাদের Support
              Telegram-এ যোগাযোগ করুন।
            </p>

            <button
              type="button"
              onClick={openSupport}
              disabled={!online}
              className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-cyan-200/30 bg-gradient-to-r from-cyan-700 to-cyan-500 px-4 py-3 text-sm font-black text-white shadow-[0_6px_0_rgba(0,25,40,0.7),0_10px_20px_rgba(0,0,0,0.25)] transition-all duration-200 hover:brightness-110 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageCircle size={18} />

              {online
                ? "Contact Telegram Support"
                : "Internet Required"}

              {online && <ExternalLink size={15} />}
            </button>

            <p className="mt-3 text-center text-xs text-cyan-100/50">
              Official Support: @Indra99999
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <CircleHelp size={20} className="text-cyan-300" />

            <h2 className="text-base font-black text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-cyan-300/20 bg-[#04364d]/90 shadow-[0_9px_22px_rgba(0,0,0,0.3)]">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = expanded === index;

              return (
                <div
                  key={item.question}
                  className={
                    index !== FAQ_ITEMS.length - 1
                      ? "border-b border-cyan-200/10"
                      : ""
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                    className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-4 text-left transition-colors duration-200 hover:bg-cyan-400/5 active:bg-cyan-400/10"
                  >
                    <span className="text-sm font-semibold leading-5 text-white">
                      {item.question}
                    </span>

                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-300/15 bg-cyan-400/10">
                      {isOpen ? (
                        <ChevronUp
                          size={18}
                          className="text-cyan-300"
                        />
                      ) : (
                        <ChevronDown
                          size={18}
                          className="text-cyan-100/50"
                        />
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="animate-[fadeIn_.2s_ease-out] px-4 pb-4">
                      <p className="rounded-xl border border-cyan-300/10 bg-[#032b40]/70 p-3 text-sm leading-6 text-cyan-100/70">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Help */}
        <section className="mb-6">
          <h2 className="mb-3 text-base font-black text-white">
            Quick Help
          </h2>

          <div className="space-y-3">

            {/* Downloads Manager */}
            <button
              type="button"
              onClick={onOpenDownloads}
              disabled={!onOpenDownloads}
              className="flex min-h-[76px] w-full items-center gap-3 rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-4 text-left shadow-[0_6px_0_rgba(0,20,35,0.6),0_12px_20px_rgba(0,0,0,0.2)] transition-all duration-200 hover:border-cyan-300/40 active:translate-y-1 active:shadow-none disabled:opacity-50"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
                <Download size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white">
                  Downloads Manager
                </p>

                <p className="mt-1 text-xs text-cyan-100/60">
                  আপনার ডাউনলোডের অবস্থা দেখুন
                </p>
              </div>

              <ExternalLink
                size={16}
                className="shrink-0 text-cyan-200/50"
              />
            </button>

            {/* Local Profile */}
            <div className="flex min-h-[76px] items-center gap-3 rounded-2xl border border-cyan-300/20 bg-gradient-to-br from-[#06445b] to-[#032b40] p-4 shadow-[0_6px_0_rgba(0,20,35,0.6),0_12px_20px_rgba(0,0,0,0.2)]">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
                <UserRound size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-white">
                  Local Profile
                </p>

                <p className="mt-1 text-xs leading-5 text-cyan-100/60">
                  Profile তথ্য ফোনে লোকালি সংরক্ষিত থাকে।
                </p>
              </div>

              <ShieldCheck
                size={18}
                className="shrink-0 text-emerald-300"
              />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-cyan-300/15 pt-5 text-center">
          <p className="text-xs font-black tracking-[0.2em] text-cyan-200/60">
            CHITROBARI HELP CENTRE
          </p>

          <p className="mt-2 text-xs text-cyan-100/40">
            Entertainment made simple.
          </p>
        </footer>

      </div>
    </main>
  );
}
