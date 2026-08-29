import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { MenuAdmin } from "@/components/admin/MenuAdmin";

export const metadata: Metadata = { title: "Espace propriétaire", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  // Page de connexion : pas de menu, pas de session.
  if (!session) return <div className="min-h-screen">{children}</div>;

  const s = await getSettings();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <MenuAdmin nom={session.name} enseigne={s.businessName} />
      <div className="px-5 pb-24 pt-6 lg:px-10 lg:pt-10">{children}</div>
    </div>
  );
}
