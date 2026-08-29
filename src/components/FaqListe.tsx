/** Accordeon natif : aucun JavaScript, accessible et indexable par Google. */
export function FaqListe({ items }: { items: { id: string; question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-white/8 border-y border-white/8">
      {items.map((item) => (
        <details key={item.id} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-left">
            <span className="titre text-lg">{item.question}</span>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 text-fumee transition group-open:rotate-45 group-open:border-cuivre group-open:text-cuivre">
              +
            </span>
          </summary>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-fumee">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
