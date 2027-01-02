
import {
  ArrowLeft,
  Info,
  Film,
  UserRound,
  Code2,
  MessageCircle,
  ExternalLink,
  Smartphone,
  ShieldCheck,
  Heart,
} from "lucide-react";

interface Props {
  onBack: () => void;
}

export default function AboutPage({ onBack }: Props) {
  const openTelegram = () => {
    window.open(
      "https://t.me/Indra99999",
      "_blank",
      "noopener,noreferrer"
    );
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
              About ChitroBari
            </h1>
            <p className="text-xs text-gray-500">
              আমাদের সম্পর্কে জানুন
            </p>
          </div>
        </header>

        {/* Brand */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-orange-500 shadow-sm">
            <Film size={38} strokeWidth={1.8} />
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-gray-900">
            ChitroBari
          </h2>

          <p className="mt-1 text-sm font-medium text-orange-500">
            ✤ বিনোদনের এক নতুন ঠিকানা ✤
          </p>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-gray-500">
            ChitroBari একটি Entertainment Platform, যেখানে
            Movies এবং Web Series সম্পর্কিত তথ্য ও বিনোদনের
            পরিষেবা এক জায়গায় সাজিয়ে দেওয়ার চেষ্টা করা হয়েছে।
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
              Movies
            </span>
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-600">
              Web Series
            </span>
            <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-600">
              Entertainment
            </span>
          </div>
        </section>

        {/* Creator Information */}
        <section className="mb-5">
          <div className="mb-3 flex items-center gap-2">
            <UserRound size={19} className="text-orange-500" />
            <h2 className="text-base font-bold text-gray-900">
              Creator Information
            </h2>
          </div>

          <div className="space-y-3">

            {/* Founder */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600">
                  <UserRound size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold tracking-widest text-orange-500">
                    FOUNDER & CREATOR
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-gray-900">
                    INDRAJIT DEY
                  </h3>
                  <p className="text-xs text-gray-500">
                    @INDRA99999
                  </p>
                </div>
              </div>
            </div>

            {/* Co-Creator */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                  <Code2 size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold tracking-widest text-purple-500">
                    CO-CREATOR
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-gray-900">
                    AKASH MALLICK
                  </h3>
                  <p className="text-xs text-gray-500">
                    ChitroBari Team
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* App Information */}
        <section className="mb-5">
          <div className="mb-3 flex items-center gap-2">
            <Info size={19} className="text-orange-500" />
            <h2 className="text-base font-bold text-gray-900">
              Application Information
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="flex items-center gap-3 border-b border-gray-100 p-4">
              <Smartphone size={19} className="text-orange-500" />
              <span className="flex-1 text-sm text-gray-600">
                Application
              </span>
              <span className="text-sm font-semibold text-gray-900">
                ChitroBari Android
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-100 p-4">
              <ShieldCheck size={19} className="text-green-500" />
              <span className="flex-1 text-sm text-gray-600">
                Package ID
              </span>
              <span className="text-xs font-semibold text-gray-900">
                com.chitrobari.app
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-gray-100 p-4">
              <Film size={19} className="text-blue-500" />
              <span className="flex-1 text-sm text-gray-600">
                Platform
              </span>
              <span className="text-sm font-semibold text-gray-900">
                Android
              </span>
            </div>

            <div className="flex items-center gap-3 p-4">
              <Heart size={19} className="text-red-500" />
              <span className="flex-1 text-sm text-gray-600">
                Made with
              </span>
              <span className="text-sm font-semibold text-gray-900">
                Dedication
              </span>
            </div>

          </div>
        </section>

        {/* Official Support */}
        <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-2 flex items-center gap-2">
            <MessageCircle size={20} className="text-blue-500" />
            <h2 className="text-base font-bold text-gray-900">
              Official Support
            </h2>
          </div>

          <p className="mb-4 text-sm leading-6 text-gray-500">
            ChitroBari সম্পর্কিত সাহায্য বা যোগাযোগের জন্য
            Official Telegram Support ব্যবহার করুন।
          </p>

          <button
            type="button"
            onClick={openTelegram}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600 active:scale-[0.98]"
          >
            <MessageCircle size={18} />
            Contact Support
            <ExternalLink size={15} />
          </button>
        </section>

        {/* Footer */}
        <footer className="border-t border-gray-200 pt-5 text-center">
          <p className="text-sm font-extrabold tracking-widest text-gray-700">
            CHITROBARI
          </p>

          <p className="mt-2 text-xs text-gray-400">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>

          <p className="mt-1 text-xs text-gray-400">
            Founder & Creator: INDRAJIT DEY
          </p>
        </footer>

      </div>
    </main>
  );
}
