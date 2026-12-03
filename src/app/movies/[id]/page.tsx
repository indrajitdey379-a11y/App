
import type { Metadata } from "next";
import MediaDetailWithTMDB from "@/components/media/MediaDetailWithTMDB";

export const metadata: Metadata = {
  title: "Movie Details | ChitroBari",
  description:
    "Explore movie posters, descriptions, ratings and available quality information on ChitroBari.",
};

interface MovieDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function MovieDetailPage({
  params,
}: MovieDetailPageProps) {
  const { id } = await params;

  return <MediaDetailWithTMDB id={id} />;
}
