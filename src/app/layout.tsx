import type { Metadata } from "next";
import { Inter } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import ViewportGate from "@/components/ViewportGate";
import Visits from "@/components/track/Visits";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// The home page, About and the case studies are set in Inter. The others are only for the stories and for Review Settings on a
// phone, so they aren't preloaded: a browser fetches them where something is set in them.
const anthropicSerif = localFont({
  src: [
    {
      path: "../../public/Anthropic Serif/AnthropicSerif-Display-Regular-Static.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/Anthropic Serif/AnthropicSerif-Display-RegularItalic-Static.otf",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-anthropic-serif",
  display: "swap",
  preload: false,
});

const anthropicSans = localFont({
  src: [
    {
      path: "../../public/Anthropic Sans/AnthropicSans-Text-Regular-Static.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/Anthropic Sans/AnthropicSans-Text-Medium-Static.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/Anthropic Sans/AnthropicSans-Text-Semibold-Static.otf",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-anthropic-sans",
  display: "swap",
  preload: false,
});

const perfectlyNineties = localFont({
  src: [
    {
      path: "../../public/fonts/perfectlynineties-regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/perfectlynineties-regularitalic.otf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../public/fonts/perfectlynineties-semibold.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/fonts/perfectlynineties-semibolditalic.otf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../../public/fonts/perfectlynineties-bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../public/fonts/perfectlynineties-bolditalic.otf",
      weight: "700",
      style: "italic",
    },
    {
      path: "../../public/fonts/perfectlynineties-extrabold.otf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../public/fonts/perfectlynineties-extrabolditalic.otf",
      weight: "800",
      style: "italic",
    },
    {
      path: "../../public/fonts/perfectlynineties-black.otf",
      weight: "900",
      style: "normal",
    },
    {
      path: "../../public/fonts/perfectlynineties-blackitalic.otf",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-perfectly-nineties",
  preload: false,
});

export const metadata: Metadata = {
  title: "Harsha Peddinti",
  description: "Harsha Peddinti is a product designer who builds. Nine years, always joining while the product was bare bones and staying until people relied on it.",
  icons: {
    // src/app/favicon.ico is picked up on its own as the fallback
    icon: { url: "/logo.svg", type: "image/svg+xml" },
    apple: "/apple-touch-icon.png",
  },
  // A shared link (X, WhatsApp, LinkedIn) shows src/app/opengraph-image.jpg with the title and description of its own page.
  metadataBase: new URL("https://www.harshapeddinti.in"),
  openGraph: { type: "website", siteName: "Harsha Peddinti" },
  twitter: { card: "summary_large_image", site: "@surelyharsha", creator: "@surelyharsha" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${anthropicSerif.variable} ${anthropicSans.variable} ${perfectlyNineties.variable} font-sans antialiased text-[#3D495A] bg-white`}>
        <ViewportGate>{children}</ViewportGate>
        <Visits />
      </body>
    </html>
  );
}
