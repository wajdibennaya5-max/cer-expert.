import { getSettings } from "@/lib/settings";
import { TitrePage } from "@/components/admin/Ui";
import { FormParametres } from "@/components/admin/FormParametres";

export const dynamic = "force-dynamic";

export default async function PageParametres() {
  const settings = await getSettings();
  return (
    <>
      <TitrePage titre="Paramètres du site" sous="Tout ce qui est modifiable ici s'applique au site public sans toucher au code." />
      <FormParametres initial={settings} />
    </>
  );
}
