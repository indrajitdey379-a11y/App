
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

  const cardClass =
    "rounded-2xl border border-cyan-200/15 bg-gradient-to-br from-[#08435a]/95 to-[#032b40]/95 p-4 shadow-[0_9px_22px_rgba(0,0,0,0.30),inset_0_1px_0_rgba(255,255,255,0.08)]";

  const iconBoxClass =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/20 bg-cyan-300/10 text-cyan-300 shadow-[0_5px_12px_rgba(0,0,0,0.25),inset_0_1px_0_rgba(255,255,255,0.12)]";

  return (
    <main className="cb-app-theme min-h-screen w-full overflow-x-hidden px-4 pb-10 pt-5 text-white">
      <div className="relative z-10 mx-auto w-full max-w-lg">

        {/* Header */}
        <header className="mb-6 flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-200/20 bg-[#07506a] text-white shadow-[0_5px_0_#022638,0_9px_16px_rgba(0,0,0,0.30)] transition-all duration-150 active:translate-y-1 active:shadow-[0_1px_0_#022638,0_3px_7px_rgba(0,0,0,0.25)]"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="min-w-0">
            <h1 className="text-xl font-extrabold text-white">
              About ChitroBari
            </h1>
            <p className="mt-0.5 text-xs text-cyan-100/65">
              আমাদের সম্পর্কে জানুন
            </p>
          </div>
        </header>

        {/* Brand */}
        <section className="mb-6 rounded-3xl border border-cyan-200/20 bg-gradient-to-br from-[#07516a] via-[#06445b] to-[#032b40] p-6 text-center shadow-[0_12px_28px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.12)]">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-200/25 bg-cyan-300/10 text-cyan-200 shadow-[0_8px_18px_rgba(0,0,0,0.30),inset_0_1px_0_rgba(255,255,255,0.12)]">
            <Film size={38} strokeWidth={1.8} />
          </div>

          <h2 className="text-2xl font-black tracking-tight text-white">
            ChitroBari
          </h2>

          <p className="mt-2 text-sm font-bold text-cyan-300">
            ✤ বিনোদনের এক নতুন ঠিকানা ✤
          </p>

          <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-cyan-50/75">
            ChitroBari একটি Entertainment Platform, যেখানে
            Movies এবং Web Series সম্পর্কিত তথ্য ও বিনোদনের
            পরিষেবা এক জায়গায় সাজিয়ে দেওয়ার চেষ্টা করা হয়েছে।
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
              Movies
            </span>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
              Web Series
            </span>
            <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1.5 text-xs font-bold text-cyan-200">
              Entertainment
            </span>
          </div>
        </section>

        {/* Creator Information */}
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <UserRound size={19} className="text-cyan-300" />
            <h2 className="text-base font-extrabold text-white">
              Creator Information
            </h2>
          </div>

          <div className="space-y-3">
            {/* Founder */}
            <div className={cardClass}>
              <div className="flex items-center gap-3">
                <div className={iconBoxClass}>
                  <UserRound size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold tracking-[0.18em] text-cyan-300">
                    FOUNDER & CREATOR
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-white">
                    INDRAJIT DEY
                  </h3>
                  <p className="mt-0.5 text-xs text-cyan-100/65">
                    @INDRA99999
                  </p>
                </div>
              </div>
            </div>

            {/* Co-Creator */}
            <div className={cardClass}>
              <div className="flex items-center gap-3">
                <div className={iconBoxClass}>
                  <Code2 size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold tracking-[0.18em] text-cyan-300">
                    CO-CREATOR
                  </p>
                  <h3 className="mt-1 text-base font-extrabold text-white">
                    AKASH MALLICK
                  </h3>
                  <p className="mt-0.5 text-xs text-cyan-100/65">
                    ChitroBari Team
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Application Information */}
        <section className="mb-6">
          <div className="mb-3 flex items-center gap-2">
            <Info size={19} className="text-cyan-300" />
            <h2 className="text-base font-extrabold text-white">
              Application Information
            </h2>
          </div>

          <div className="overflow-hidden rounded-2xl border border-cyan-200/15 bg-[#06384e]/90 shadow-[0_9px_22px_rgba(0,0,0,0.30)]">
            <div className="flex items-center gap-3 border-b border-cyan-100/10 p-4">
              <Smartphone size={19} className="shrink-0 text-cyan-300" />
              <span className="min-w-0 flex-1 text-sm text-cyan-100/70">
                Application
              </span>
              <span className="text-right text-sm font-bold text-white">
                ChitroBari Android
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-cyan-100/10 p-4">
              <ShieldCheck size={19} className="shrink-0 text-cyan-300" />
              <span className="min-w-0 flex-1 text-sm text-cyan-100/70">
                Package ID
              </span>
              <span className="break-all text-right text-xs font-bold text-white">
                com.chitrobari.app
              </span>
            </div>

            <div className="flex items-center gap-3 border-b border-cyan-100/10 p-4">
              <Film size={19} className="shrink-0 text-cyan-300" />
              <span className="min-w-0 flex-1 text-sm text-cyan-100/70">
                Platform
              </span>
              <span className="text-sm font-bold text-white">
                Android
              </span>
            </div>

            <div className="flex items-center gap-3 p-4">
              <Heart size={19} className="shrink-0 text-cyan-300" />
              <span className="min-w-0 flex-1 text-sm text-cyan-100/70">
                Made with
              </span>
              <span className="text-sm font-bold text-white">
                Dedication
              </span>
            </div>
          </div>
        </section>

        {/* Official Support */}
        <section className="mb-6 rounded-2xl border border-cyan-200/15 bg-gradient-to-br from-[#08435a] to-[#032b40] p-5 shadow-[0_10px_24px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.08)]">
          <div className="mb-2 flex items-center gap-2">
            <MessageCircle size={20} className="text-cyan-300" />
            <h2 className="text-base font-extrabold text-white">
              Official Support
            </h2>
          </div>

          <p className="mb-4 text-sm leading-7 text-cyan-100/70">
            ChitroBari সম্পর্কিত সাহায্য বা যোগাযোগের জন্য
            Official Telegram Support ব্যবহার করুন।
          </p>

          <button
            type="button"
            onClick={openTelegram}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-200/30 bg-gradient-to-b from-[#19b9d8] to-[#087c9e] px-4 py-3.5 text-sm font-extrabold text-white shadow-[0_6px_0_#03465d,0_10px_18px_rgba(0,0,0,0.30),inset_0_1px_0_rgba(255,255,255,0.25)] transition-all duration-150 active:translate-y-1 active:shadow-[0_2px_0_#03465d,0_4px_8px_rgba(0,0,0,0.25)]"
          >
            <MessageCircle size={18} />
            Contact Support
            <ExternalLink size={15} />
          </button>
        </section>

        {/* Footer */}
        <footer className="border-t border-cyan-100/15 pt-5 text-center">
          <p className="text-sm font-black tracking-[0.25em] text-cyan-200">
            CHITROBARI
          </p>

          <p className="mt-2 text-xs text-cyan-100/45">
            © {new Date().getFullYear()} ChitroBari. All rights reserved.
          </p>

          <p className="mt-1 text-xs text-cyan-100/45">
            Founder & Creator: INDRAJIT DEY
          </p>
        </footer>
      </div>
    </main>
  );
}
