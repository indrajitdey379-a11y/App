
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
    window.open("https://t.me/Indra99999", "_blank", "noopener,noreferrer");
  };

  return (
    <main className="cb-app-theme min-h-[70svh] px-4 pb-10 pt-5">
      <div className="relative z-10 mx-auto max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 shadow-sm transition active:scale-95"
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Help & Support
            </h1>
            <p className="text-xs text-gray-500">
              আমরা কীভাবে সাহায্য করতে পারি?
            </p>
          </div>
        </header>

        {/* Connection Status */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                online
                  ? "bg-green-50 text-green-600"
                  : "bg-orange-50 text-orange-600"
              }`}
            >
              <Wifi size={21} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-gray-900">
                {online ? "Connected" : "You are Offline"}
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                {online
                  ? "ইন্টারনেট সংযোগ পাওয়া যাচ্ছে।"
                  : "কিছু Online Support পরিষেবা এখন ব্যবহার করা যাবে না।"}
              </p>
            </div>

            <span
              className={`h-2.5 w-2.5 rounded-full ${
                online ? "bg-green-500" : "bg-orange-500"
              }`}
            />
          </div>
        </section>

        {/* Support Card */}
        <section className="mb-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="p-5">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
              <MessageCircle size={24} />
            </div>

            <h2 className="text-lg font-bold text-gray-900">
              Need Personal Support?
            </h2>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              কোনো সমস্যা, অভিযোগ বা পরামর্শ থাকলে আমাদের Support
              Telegram-এ যোগাযোগ করুন।
            </p>

            <button
              type="button"
              onClick={openSupport}
              disabled={!online}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <MessageCircle size={18} />
              {online ? "Contact Telegram Support" : "Internet Required"}
              {online && <ExternalLink size={15} />}
            </button>

            <p className="mt-2 text-center text-xs text-gray-400">
              Official Support: @Indra99999
            </p>
          </div>
        </section>

        {/* FAQ */}
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <CircleHelp size={19} className="text-orange-500" />
            <h2 className="text-base font-bold text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = expanded === index;

              return (
                <div
                  key={item.question}
                  className={
                    index !== FAQ_ITEMS.length - 1
                      ? "border-b border-gray-100"
                      : ""
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded(isOpen ? null : index)
                    }
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                  >
                    <span className="text-sm font-semibold text-gray-800">
                      {item.question}
                    </span>

                    {isOpen ? (
                      <ChevronUp
                        size={18}
                        className="shrink-0 text-orange-500"
                      />
                    ) : (
                      <ChevronDown
                        size={18}
                        className="shrink-0 text-gray-400"
                      />
                    )}
                  </button>

                  {isOpen && (
                    <p className="px-4 pb-4 text-sm leading-6 text-gray-500">
                      {item.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Help */}
        <section className="mb-6">
          <h2 className="mb-3 text-base font-bold text-gray-900">
            Quick Help
          </h2>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onOpenDownloads}
              disabled={!onOpenDownloads}
              className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm transition active:scale-[0.99] disabled:opacity-50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Download size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Downloads Manager
                </p>
                <p className="text-xs text-gray-500">
                  আপনার ডাউনলোডের অবস্থা দেখুন
                </p>
              </div>

              <ExternalLink size={16} className="text-gray-400" />
            </button>

            <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <UserRound size={19} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-gray-800">
                  Local Profile
                </p>
                <p className="text-xs text-gray-500">
                  Profile তথ্য ফোনে লোকালি সংরক্ষিত থাকে।
                </p>
              </div>

              <ShieldCheck size={17} className="text-green-500" />
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 pt-5 text-center">
          <p className="text-xs font-semibold tracking-wide text-gray-500">
            CHITROBARI HELP CENTRE
          </p>
          <p className="mt-1 text-xs text-gray-400">
            Entertainment made simple.
          </p>
        </footer>

      </div>
    </main>
  );
}
