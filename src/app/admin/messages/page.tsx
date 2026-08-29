import { prisma } from "@/lib/db";
import { TitrePage } from "@/components/admin/Ui";
import { ListeMessages, type MessageItem } from "@/components/admin/ListeMessages";

export const dynamic = "force-dynamic";

export default async function PageMessagesAdmin() {
  const messages = await prisma.message.findMany({ where: { archived: false }, orderBy: { createdAt: "desc" }, take: 200 });
  const donnees = messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })) as unknown as MessageItem[];

  return (
    <>
      <TitrePage titre="Messages" sous="Formulaire de contact du site." />
      <ListeMessages messages={donnees} />
    </>
  );
}
