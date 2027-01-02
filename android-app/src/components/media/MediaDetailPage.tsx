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
    <main className="cb-app-theme min-h-screen w-full overflow-x-hidden text-white">
      <div className="sticky top-0 z-30 border-b border-cyan-200/10 bg-[#032b40]/90 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center">
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-2 rounded-xl border border-cyan-200/20 bg-gradient-to-b from-[#08708a] to-[#03435b] px-4 py-2.5 text-xs font-black text-white shadow-[0_5px_0_#012b3b,0_8px_16px_rgba(0,0,0,0.3)] transition-all duration-150 hover:brightness-110 active:translate-y-1 active:shadow-[0_1px_0_#012b3b,0_3px_8px_rgba(0,0,0,0.3)]"
          >
            <ArrowLeft size={17} />
            BACK
          </button>

          <div className="ml-4 min-w-0">
            <p className="truncate text-[10px] font-black tracking-[0.2em] text-cyan-300">
              CHITROBARI
            </p>
            <p className="text-[9px] font-semibold text-cyan-100/60">
              MOVIE & SERIES DETAILS
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 w-full">
        <MediaDetailView
          id={id}
          onSelectFile={onSelectFile}
        />
      </div>
    </main>
  );
}
