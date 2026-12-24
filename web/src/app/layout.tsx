import type { Metadata } from "next";
import localFont from "next/font/local";
import { PiedDePage } from "@/components/PiedDePage";
import { Annonces } from "@/components/Annonce";
import { Session } from "@/components/Session";
import { Navigation } from "@/components/Navigation";
import { Traduction } from "@/components/Traduction";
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
    <html lang="fr" className={`${inter.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        {/* Le rideau d’accueil ne s’ouvre qu’une fois. « anime » : le JavaScript marche, les blocs peuvent apparaître en descendant. */}
        {/* Évite de montrer un instant la page en français quand l’anglais est choisi. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("lisungi-ouvert"))document.documentElement.classList.add("deja-ouvert")}catch(e){}document.documentElement.classList.add("anime");try{if(localStorage.getItem("lisungi-langue")==="en"){var h=document.documentElement;h.classList.add("attend-langue");setTimeout(function(){h.classList.remove("attend-langue")},2000)}}catch(e){}` }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Session>
          <Navigation />
          <main className="flex-1">{children}</main>
          <PiedDePage />
          <Annonces />
          <Traduction />
        </Session>
      </body>
    </html>
  );
}
