import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Geist, Geist_Mono } from "next/font/google";
import { SessionProvider } from "@/components/layout/session-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

// Landing page only — the app keeps Inter.
const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const title = "FlowWave — Discord-Bots hosten ohne eigenen Server";
const description =
  "Editor, Pakete, Secrets, Datenbank und Logs in einer Oberfläche. Schreib den Bot, FlowWave lässt ihn laufen — kein VPS, kein SSH.";

export const metadata: Metadata = {
  // Needed so the opengraph-image file convention emits an absolute URL;
  // Discord and friends reject relative ones.
  metadataBase: new URL("https://flowwave.app"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "FlowWave",
    locale: "de_DE",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${inter.variable} ${jetbrainsMono.variable} ${geist.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
