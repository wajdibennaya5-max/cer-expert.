import { getSession } from "@/lib/auth";
import { TitrePage } from "@/components/admin/Ui";
import { FormProfil } from "@/components/admin/FormProfil";

export const dynamic = "force-dynamic";

export default async function PageProfil() {
  const session = await getSession();
  if (!session) return null;
  return (
    <>
      <TitrePage titre="Mon compte" />
      <FormProfil nom={session.name} email={session.email} />
    </>
  );
}
