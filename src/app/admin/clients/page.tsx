import { prisma } from "@/lib/db";
import { TitrePage, Vide } from "@/components/admin/Ui";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function PageClients() {
  const clients = await prisma.client.findMany({
    include: { _count: { select: { interventions: true, quotes: true, bookings: true } } },
    orderBy: { updatedAt: "desc" },
    take: 300,
  });

  return (
    <>
      <TitrePage titre="Clients" sous="Créés automatiquement à la première demande, regroupés par numéro de téléphone." />

      {clients.length === 0 ? (
        <Vide texte="Aucun client enregistré pour le moment." />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left font-mono text-xs uppercase tracking-wider text-fumee">
                <th className="py-3 pr-4">Nom</th>
                <th className="py-3 pr-4">Téléphone</th>
                <th className="py-3 pr-4">Ville</th>
                <th className="py-3 pr-4">Demandes</th>
                <th className="py-3">Dernier contact</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id} className="border-b border-white/6">
                  <td className="py-3 pr-4">{c.name}</td>
                  <td className="py-3 pr-4"><a href={`tel:${c.phone}`} className="text-patine-clair hover:underline">{c.phone}</a></td>
                  <td className="py-3 pr-4 text-fumee">{c.city ?? "—"}</td>
                  <td className="py-3 pr-4 font-mono text-xs text-fumee">
                    {c._count.interventions} int. · {c._count.quotes} devis · {c._count.bookings} RDV
                  </td>
                  <td className="py-3 text-fumee">{formatDate(c.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
