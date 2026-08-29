"use client";
import { useState } from "react";
import { Vide } from "./Ui";
import { formatDateTime } from "@/lib/utils";

export type MessageItem = {
  id: string; name: string; phone: string; email: string | null;
  subject: string; body: string; read: boolean; createdAt: string;
};

export function ListeMessages({ messages }: { messages: MessageItem[] }) {
  const [items, setItems] = useState(messages);

  async function maj(id: string, patch: Record<string, unknown>) {
    setItems((l) => (patch.archived ? l.filter((m) => m.id !== id) : l.map((m) => (m.id === id ? { ...m, ...patch } as MessageItem : m))));
    await fetch(`/api/messages/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) });
  }

  if (items.length === 0) return <Vide texte="Aucun message non archivé." />;

  return (
    <ul className="space-y-3">
      {items.map((m) => (
        <li key={m.id} className={`verre-clair p-5 ${m.read ? "opacity-70" : ""}`}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="titre text-lg">{m.subject}</p>
              <p className="mt-1 text-sm text-fumee">
                {m.name} · <a href={`tel:${m.phone}`} className="text-patine-clair hover:underline">{m.phone}</a>
                {m.email && <> · <a href={`mailto:${m.email}`} className="hover:underline">{m.email}</a></>}
              </p>
            </div>
            <p className="font-mono text-xs text-fumee">{formatDateTime(m.createdAt)}</p>
          </div>
          <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{m.body}</p>
          <div className="mt-4 flex gap-4 text-xs">
            {!m.read && <button type="button" onClick={() => void maj(m.id, { read: true })} className="text-patine hover:underline">Marquer comme lu</button>}
            <button type="button" onClick={() => void maj(m.id, { archived: true })} className="text-fumee hover:underline">Archiver</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
