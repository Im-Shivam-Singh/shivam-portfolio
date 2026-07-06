import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { SpotlightBg } from "@/components/portfolio/spotlight-bg";
import { EnergyBeam } from "@/components/portfolio/energy-beam";
import { CustomCursor } from "@/components/portfolio/custom-cursor";
import { ScrollProgress } from "@/components/portfolio/scroll-progress";
import {
  CommandPalette,
  CommandHint,
} from "@/components/portfolio/command-palette";
import { EasterEgg } from "@/components/portfolio/easter-egg";
import { ProjectModal } from "@/components/portfolio/project-modal";
import { BootPreloader } from "@/components/portfolio/boot-preloader";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shivam Singh — Full-Stack Developer",
  description:
    "Shivam Singh is a Full-Stack Developer and SDE at Tata Communications, building scalable, dynamic, and visually compelling digital solutions with React, Node.js, and AWS.",
  keywords: [
    "Shivam Singh",
    "Full-Stack Developer",
    "Software Engineer",
    "React",
    "Node.js",
    "AWS",
    "Portfolio",
    "Tata Communications",
  ],
  authors: [{ name: "Shivam Singh" }],
  openGraph: {
    title: "Shivam Singh — Full-Stack Developer",
    description:
      "Building scalable, dynamic, and visually compelling digital solutions. SDE @ Tata Communications.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shivam Singh — Full-Stack Developer",
    description:
      "Building scalable, dynamic, and visually compelling digital solutions.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${geistMono.variable} min-h-screen bg-background font-sans text-foreground antialiased`}
      >
        <SpotlightBg />
        <EnergyBeam />
        <CustomCursor />
        <ScrollProgress />
        <CommandHint />
        <BootPreloader />
        {children}
        <ProjectModal />
        <CommandPalette />
        <EasterEgg />
        <Toaster />
        <SonnerToaster position="bottom-right" richColors />
      </body>
    </html>
  );
}
