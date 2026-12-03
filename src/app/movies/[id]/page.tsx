
import type { Metadata } from "next";
import MediaDetailView from "@/components/media/MediaDetailView";

export const metadata: Metadata = {
  title: "Movie Details | ChitroBari",
  description: "View movie details and available quality information on ChitroBari.",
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

  return (
    <MediaDetailView id={id} />
  );
}
