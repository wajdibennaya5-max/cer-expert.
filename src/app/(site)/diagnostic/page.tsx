import type { Metadata } from "next";
import { Diagnostic } from "@/components/Diagnostic";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Diagnostic guidé — décrivez votre panne",
  description: "Décrivez votre problème électrique ou de plomberie en quelques questions. Nous vous rappelons avec le bon matériel.",
};

export default async function PageDiagnostic({ searchParams }: { searchParams: Promise<{ metier?: string }> }) {
  const { metier } = await searchParams;
  const settings = await getSettings();

  return (
    <div className="px-5 py-14">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <p className="eyebrow justify-center">Diagnostic guidé</p>
        <h1 className="titre mt-4 text-4xl sm:text-5xl">Quel problème rencontrez-vous&nbsp;?</h1>
        <p className="mt-4 text-fumee">Deux minutes de questions, et nous arrivons préparés.</p>
      </div>
      <Diagnostic metierInitial={metier} creneaux={settings.slots} />
    </div>
  );
}
