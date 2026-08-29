import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ActionsFlottantes } from "@/components/ActionsFlottantes";
import { getSettings } from "@/lib/settings";

/** Habillage commun a toutes les pages publiques (l'administration a le sien). */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();

  // Donnees structurees : aide le referencement local (Google Business, Maps).
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["Electrician", "Plumber"],
    name: s.businessName,
    description: s.seoDescription,
    telephone: s.phone,
    email: s.email,
    address: { "@type": "PostalAddress", streetAddress: s.addressLine },
    areaServed: s.zones.map((zone) => ({ "@type": "City", name: zone })),
    openingHours: s.hours,
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  };

  return (
    <>
      <a href="#contenu" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-cuivre focus:px-4 focus:py-2 focus:text-nuit">
        Aller au contenu
      </a>
      <Header businessName={s.businessName} phone={s.phone} />
      <main id="contenu" className="pt-16">{children}</main>
      <Footer settings={s} />
      <ActionsFlottantes phone={s.phone} whatsapp={s.whatsapp} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
