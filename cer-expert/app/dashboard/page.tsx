"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, FolderKanban } from "lucide-react";
import { api } from "@/convex/_generated/api";
import RequireAuth from "@/components/auth/RequireAuth";
import ProjectCard from "@/components/dashboard/ProjectCard";
import ProjectFormModal from "@/components/dashboard/ProjectFormModal";
import type { Doc } from "@/convex/_generated/dataModel";

function DashboardContent() {
  const router = useRouter();
  const projects = useQuery(api.projects.list);
  const remove = useMutation(api.projects.remove);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Doc<"projects"> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Doc<"projects"> | null>(null);

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="label-eyebrow mb-1">Vue d'ensemble</p>
          <h1 className="font-display text-2xl font-bold text-white md:text-3xl">Projets</h1>
        </div>
        <button
          onClick={() => {
            setEditing(null);
            setModalOpen(true);
          }}
          className="btn-primary"
        >
          <Plus className="h-4 w-4" /> Nouveau projet
        </button>
      </div>

      {projects === undefined ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass-card h-[148px] animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
          <FolderKanban className="h-8 w-8 text-white/20" />
          <p className="text-sm text-white/50">Aucun projet pour le moment.</p>
          <button
            onClick={() => {
              setEditing(null);
              setModalOpen(true);
            }}
            className="btn-ghost mt-1"
          >
            <Plus className="h-4 w-4" /> Créer le premier projet
          </button>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onOpen={() => router.push(`/dashboard/${project._id}`)}
                onEdit={() => {
                  setEditing(project);
                  setModalOpen(true);
                }}
                onDelete={() => setConfirmDelete(project)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      <ProjectFormModal open={modalOpen} onClose={() => setModalOpen(false)} project={editing} />

      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/60 px-4 backdrop-blur-sm"
            onClick={() => setConfirmDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card w-full max-w-sm p-6"
            >
              <h3 className="font-display text-base font-semibold text-white">Supprimer le projet ?</h3>
              <p className="mt-2 text-sm text-white/50">
                « {confirmDelete.name} » et tous ses rapports journaliers seront définitivement
                supprimés. Cette action est irréversible.
              </p>
              <div className="mt-5 flex justify-end gap-2">
                <button onClick={() => setConfirmDelete(null)} className="btn-ghost">
                  Annuler
                </button>
                <button
                  onClick={async () => {
                    await remove({ projectId: confirmDelete._id });
                    setConfirmDelete(null);
                  }}
                  className="btn-primary"
                >
                  Supprimer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
