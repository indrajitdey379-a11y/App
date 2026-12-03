
import type { Metadata } from "next";
import MediaDetailWithTMDB from "@/components/media/MediaDetailWithTMDB";

export const metadata: Metadata = {
  title: "Series Details | ChitroBari",
  description:
    "Explore web series posters, descriptions, seasons, episodes and available quality information on ChitroBari.",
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

  return <MediaDetailWithTMDB id={id} />;
}
