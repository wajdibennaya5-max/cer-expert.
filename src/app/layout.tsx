import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { getSettings } from "@/lib/settings";

// Display : grotesque variable, un peu massive, pour les titres.
const titre = Bricolage_Grotesque({ subsets: ["latin"], variable: "--police-titre", display: "swap", weight: ["400", "600", "700", "800"] });
// Texte courant : lisible a petite taille sur telephone.
const texte = Inter({ subsets: ["latin"], variable: "--police-texte", display: "swap" });
// Donnees : references, creneaux, chiffres.
const data = IBM_Plex_Mono({ subsets: ["latin"], variable: "--police-data", display: "swap", weight: ["400", "500"] });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(base),
    title: { default: `${s.businessName} — ${s.seoTitle}`, template: `%s — ${s.businessName}` },
    description: s.seoDescription,
    applicationName: s.businessName,
    keywords: ["électricien", "plombier", "dépannage", "urgence", "installation", "rénovation", ...s.zones],
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: s.businessName,
      title: `${s.businessName} — ${s.seoTitle}`,
      description: s.seoDescription,
      url: base,
    },
    twitter: { card: "summary_large_image", title: s.businessName, description: s.seoDescription },
    robots: { index: true, follow: true },
    alternates: { canonical: base },
  };
}

export const viewport: Viewport = {
  themeColor: "#0a0c10",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={`${titre.variable} ${texte.variable} ${data.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
