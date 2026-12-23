import { ArrowLeft } from "lucide-react";

import MediaDetailView from "./MediaDetailView";
import type { Variant } from "../../lib/android-detail-api";

interface Props {
  id: string;
  onBack: () => void;
  onSelectFile: (
    variant: Variant,
    title: string,
    quality: string
  ) => void;
}

export default function MediaDetailPage({
  id,
  onBack,
  onSelectFile,
}: Props) {
  return (
    <main className="min-h-screen bg-[#090910]">
      <div className="sticky top-0 z-30 border-b border-white/10 bg-[#090910]/95 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-black text-white transition hover:border-red-500/40 hover:bg-red-500/10"
          >
            <ArrowLeft size={17} />
            BACK
          </button>

          <div className="ml-4 min-w-0">
            <p className="truncate text-[10px] font-black tracking-[0.2em] text-red-400">
              CHITROBARI
            </p>
            <p className="text-[9px] font-semibold text-gray-500">
              MOVIE & SERIES DETAILS
            </p>
          </div>
        </div>
      </div>

      <MediaDetailView
        id={id}
        onSelectFile={onSelectFile}
      />
    </main>
  );
}
