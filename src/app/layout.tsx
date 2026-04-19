import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import {
  BottomAdRail,
  SiteFooter,
  SiteHeader,
  TopAdRail,
} from "@/components/SiteChrome";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Mini games",
    template: "%s · Mini games",
  },
  description:
    "Quick browser mini-games: angle, rhythm, count, grid, and word memory. No account required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bricolage.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-bg font-sans text-fg">
        <ThemeProvider>
          <SiteHeader />
          <TopAdRail />
          <div className="flex flex-1 flex-col">{children}</div>
          <BottomAdRail />
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
  );
}
