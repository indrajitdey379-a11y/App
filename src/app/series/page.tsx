
import type { Metadata } from "next";
import SeriesPageClient from "./SeriesPageClient";

export const metadata: Metadata = {
  title: "Web Series | ChitroBari",
  description: "Explore web series on ChitroBari.",
};

export default function SeriesPage() {
  return <SeriesPageClient />;
}
