
import type { Metadata, Viewport } from "next";
import "./globals.css";
import MainLayout from "@/components/layout/MainLayout";

export const metadata: Metadata = {
  title: {
    default: "ChitroBari - Movies & Series",
    template: "%s | ChitroBari",
  },
  description:
    "Explore movies and series on ChitroBari. Discover your favourite entertainment.",
  applicationName: "ChitroBari",
  keywords: [
    "ChitroBari",
    "Movies",
    "Series",
    "Entertainment",
    "Streaming",
  ],
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#09090f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <MainLayout>{children}</MainLayout>
      </body>
    </html>
  );
}
