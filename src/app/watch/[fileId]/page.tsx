
import type { Metadata } from "next";
import WatchActionClient from "./WatchActionClient";

export const metadata: Metadata = {
  title: "Watch | ChitroBari",
  description:
    "Stream or download your selected media on ChitroBari.",
  robots: {
    index: false,
    follow: false,
  },
};

interface WatchPageProps {
  params: Promise<{
    fileId: string;
  }>;
  searchParams: Promise<{
    title?: string;
    quality?: string;
  }>;
}

export default async function WatchPage({
  params,
  searchParams,
}: WatchPageProps) {
  const { fileId } = await params;
  const query = await searchParams;

  return (
    <WatchActionClient
      fileId={fileId}
      title={query.title || "ChitroBari Media"}
      quality={query.quality || "Selected Quality"}
    />
  );
}
