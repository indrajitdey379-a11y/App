
import type { Metadata, Viewport } from "next";
import "./globals.css";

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
  themeColor: "#09090f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
