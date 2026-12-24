import type { Metadata } from "next";
import localFont from "next/font/local";
import { PiedDePage } from "@/components/PiedDePage";
import { Annonces } from "@/components/Annonce";
import { Session } from "@/components/Session";
import { Navigation } from "@/components/Navigation";
import "./globals.css";

const inter = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900" });
const bricolage = localFont({
  src: "../fonts/bricolage-grotesque-latin-opsz-normal.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
});

export const metadata: Metadata = {
  title: { default: "Lisungi · Étudier loin. Avancer ensemble.", template: "%s · Lisungi" },
  description:
    "Trouve des étudiants expérimentés et des diplômés qui peuvent te conseiller ou t’aider dans tes cours au Maroc.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} ${bricolage.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Session>
          <Navigation />
          <main className="flex-1">{children}</main>
          <PiedDePage />
          <Annonces />
        </Session>
      </body>
    </html>
  );
}
