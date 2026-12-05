import type { Metadata } from "next";
import localFont from "next/font/local";
import { Suspense } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { themeScript } from "@/lib/theme";
import "./globals.css";

const sans = localFont({
  src: "../../public/fonts/dm-sans.ttf",
  variable: "--font-dm-sans",
  weight: "100 1000",
  display: "swap",
});
const serif = localFont({
  src: [
    {
      path: "../../public/fonts/dm-serif-display.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/dm-serif-display-italic.ttf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-dm-serif",
  display: "swap",
});
const display = localFont({
  src: "../../public/fonts/fraunces-display.ttf",
  variable: "--font-fraunces",
  weight: "750",
  style: "normal",
  display: "swap",
});
const mono = localFont({
  src: [
    { path: "../../public/fonts/dm-mono.ttf", weight: "400", style: "normal" },
    {
      path: "../../public/fonts/dm-mono-medium.ttf",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Mapplwein · Apfelwein und Streuobst aus Bad Camberg",
    template: "%s · Mapplwein",
  },
  description:
    "Mapplwein aus Bad Camberg im Taunus. Lerne Mappl Streuobst e.V., unsere Arbeit auf den Streuobstwiesen und die Fördermitgliedschaft im Cider Social Club kennen.",
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  openGraph: {
    locale: "de_DE",
    type: "website",
    siteName: "Mapplwein",
    images: [
      {
        url: "/images/streuobstwiese.jpg",
        alt: "Apfelbaum auf einer Streuobstwiese · Symbolbild",
      },
    ],
  },
  robots:
    process.env.SITE_INDEXABLE === "true"
      ? { index: true, follow: true }
      : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} ${display.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <TooltipProvider>
            <Suspense
              fallback={
                <main className="club-loading">
                  <p className="eyebrow">Mapplwein</p>
                  <p>Hier wächst was …</p>
                </main>
              }
            >
              {children}
            </Suspense>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
