
import type { Metadata } from "next";
import MediaDetailView from "@/components/media/MediaDetailView";

export const metadata: Metadata = {
  title: "Series Details | ChitroBari",
  description:
    "Explore web series seasons, episodes and available quality information on ChitroBari.",
};

interface SeriesDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function SeriesDetailPage({
  params,
}: SeriesDetailPageProps) {
  const { id } = await params;

  return <MediaDetailView id={id} />;
}
