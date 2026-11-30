"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Archive, ExternalLink, Eye, Star, Trash2, X } from "lucide-react";
import {
  getOriginalUrlAction,
  setArchivedAction,
  setPublicationAction,
  trashImagesAction,
  updateImageAction,
} from "@/app/admin/actions/media";
import { AdminButton, categoryLabel, formatBytes, formatDateTime, StatusBadge } from "@/components/admin/ui";
import { CATEGORY_LABELS, CMS_CATEGORIES } from "@/lib/cms/constants";
import type { ItemOutcome } from "@/app/admin/actions/media";
import type { ActionResult, AdminMediaItem } from "@/lib/cms/types";
import { useScrollLock } from "@/lib/useScrollLock";

export interface MediaPermissions {
  canEdit: boolean;
  canPublish: boolean;
  canFeature: boolean;
  canReorder: boolean;
  canTrash: boolean;
  canRestore: boolean;
  canPrivacyRelease: boolean;
  canUpload: boolean;
}

const field = "mt-1.5 w-full rounded-sm border border-white/15 bg-carbon-950 px-3 py-2.5 text-base text-white focus:border-forge-500 focus:outline-none sm:text-sm";
const label = "block font-mono text-[11px] uppercase tracking-wider text-steel-300";

export function ImageEditorDrawer({
  item,
  permissions,
  onClose,
}: {
  item: AdminMediaItem | null;
  permissions: MediaPermissions;
  onClose: () => void;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    altText: "",
    description: "",
    category: "",
    projectStage: "",
    isFeatured: false,
    privacyReviewRequired: false,
    holdReason: "",
  });
  useScrollLock(Boolean(item));

  useEffect(() => {
    if (!item) return;
    setError(null);
    setNotice(null);
    setForm({
      title: item.title,
      altText: item.altText,
      description: item.description ?? "",
      category: item.category ?? "",
      projectStage: item.projectStage ?? "",
      isFeatured: item.isFeatured,
      privacyReviewRequired: item.privacyReviewRequired,
      holdReason: item.holdReason ?? "",
    });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  const run = (task: () => Promise<{ ok: boolean; error?: string }>, success: string, close = false) => {
    setError(null);
    setNotice(null);
    startTransition(async () => {
      const result = await task();
      if (!result.ok) setError(result.error ?? "Something went wrong.");
      else {
        setNotice(success);
        router.refresh();
        if (close) onClose();
      }
    });
  };

  const firstOutcomeError = (r: ActionResult<ItemOutcome[]>): { ok: boolean; error?: string } => {
    if (!r.ok) return r;
    const failed = r.data.find((o) => !o.ok);
    return failed ? { ok: false, error: failed.error } : { ok: true };
  };

  const classifyLocked = item?.category === null && !permissions.canPrivacyRelease;
  const holdLocked = Boolean(item?.privacyReviewRequired) && !permissions.canPrivacyRelease;

  return (
    <AnimatePresence>
      {item && (
        <>
          <motion.div
            key="editor-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.16 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            key="editor-panel"
            role="dialog"
            aria-modal="true"
            aria-label={`Edit ${item.title}`}
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-white/10 bg-carbon-950 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <StatusBadge status={item.status} />
                <span className="truncate font-mono text-[11px] uppercase tracking-wider text-steel-400">{categoryLabel(item.category)}</span>
              </div>
              <button type="button" onClick={onClose} aria-label="Close editor" className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/15 text-steel-100 hover:border-forge-500">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <div className="relative overflow-hidden rounded-sm border border-white/10 bg-carbon-900" style={{ aspectRatio: `${item.width} / ${item.height}`, maxHeight: "44vh" }}>
                {item.previewUrl ? (
                  <Image src={item.previewUrl} alt={item.altText} fill unoptimized sizes="560px" className="object-contain" />
                ) : (
                  <p className="p-6 text-sm text-steel-400">Preview unavailable.</p>
                )}
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-steel-400">
                <span>{item.width} × {item.height}px</span>
                <span>{formatBytes(item.fileSize)}</span>
                <span>{item.mimeType}</span>
                <span>Added {formatDateTime(item.createdAt)}</span>
                {item.originalFilename && <span title="Private — never shown publicly">File: {item.originalFilename}</span>}
              </div>
              <div className="flex flex-wrap gap-2">
                <AdminButton
                  variant="ghost"
                  onClick={() =>
                    startTransition(async () => {
                      const r = await getOriginalUrlAction(item.id);
                      if (r.ok) window.open(r.data, "_blank", "noopener,noreferrer");
                      else setError(r.error);
                    })
                  }
                >
                  <Eye className="h-4 w-4" aria-hidden="true" /> View original
                </AdminButton>
                {item.publicUrl && (
                  <a href={item.publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-sm px-3.5 font-display text-xs font-semibold uppercase tracking-wider text-steel-300 hover:bg-white/[0.06] hover:text-white">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" /> Public copy
                  </a>
                )}
              </div>

              {(error || notice) && (
                <p role={error ? "alert" : "status"} className={error ? "rounded-sm border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200" : "rounded-sm border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-200"}>
                  {error ?? notice}
                </p>
              )}

              <fieldset disabled={!permissions.canEdit || pending} className="space-y-4">
                <div>
                  <label htmlFor="title" className={label}>Title</label>
                  <input id="title" className={field} maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="alt" className={label}>Alt text (describes the photo for screen readers & SEO)</label>
                  <input id="alt" className={field} maxLength={300} value={form.altText} onChange={(e) => setForm({ ...form, altText: e.target.value })} />
                </div>
                <div>
                  <label htmlFor="desc" className={label}>Description (optional, shown in the lightbox)</label>
                  <textarea id="desc" rows={3} className={field} maxLength={2000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cat" className={label}>Category</label>
                    <select id="cat" className={field} value={form.category} disabled={classifyLocked} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      <option value="">Needs Classification (internal)</option>
                      {CMS_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                      ))}
                    </select>
                    {classifyLocked && <p className="mt-1 text-xs text-amber-200">An Owner or Administrator must confirm this photo&apos;s category.</p>}
                  </div>
                  <div>
                    <label htmlFor="stage" className={label}>Project stage</label>
                    <select id="stage" className={field} value={form.projectStage} onChange={(e) => setForm({ ...form, projectStage: e.target.value })}>
                      <option value="">Not specified</option>
                      <option value="completed">Completed body / product</option>
                      <option value="fabrication">Workshop &amp; fabrication</option>
                    </select>
                  </div>
                </div>
                <label className="flex min-h-11 items-center gap-3 text-sm text-steel-100">
                  <input type="checkbox" className="h-5 w-5 accent-forge-500" checked={form.isFeatured} disabled={!permissions.canFeature} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
                  <Star className="h-4 w-4 text-forge-400" aria-hidden="true" /> Feature on the homepage showcase
                </label>
                <div className="rounded-sm border border-amber-400/25 bg-amber-400/[0.06] p-3">
                  <label className="flex min-h-10 items-center gap-3 text-sm text-amber-100">
                    <input type="checkbox" className="h-5 w-5 accent-amber-400" checked={form.privacyReviewRequired} disabled={holdLocked} onChange={(e) => setForm({ ...form, privacyReviewRequired: e.target.checked })} />
                    Privacy review hold (never public while set)
                  </label>
                  {form.privacyReviewRequired && (
                    <input className={field} placeholder="Reason (private)" maxLength={500} value={form.holdReason} disabled={holdLocked} onChange={(e) => setForm({ ...form, holdReason: e.target.value })} />
                  )}
                  {holdLocked && <p className="mt-1 text-xs text-amber-200">Only an Owner or Administrator can clear this hold.</p>}
                </div>
              </fieldset>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-white/10 px-5 py-4">
              {permissions.canEdit && (
                <AdminButton
                  variant="primary"
                  disabled={pending}
                  onClick={() =>
                    run(
                      () =>
                        updateImageAction(item.id, {
                          title: form.title,
                          altText: form.altText,
                          description: form.description,
                          ...(classifyLocked ? {} : { category: form.category || null }),
                          projectStage: form.projectStage || null,
                          isFeatured: form.isFeatured,
                          ...(holdLocked ? {} : { privacyReviewRequired: form.privacyReviewRequired, holdReason: form.holdReason || null }),
                        }),
                      "Changes saved."
                    )
                  }
                >
                  Save changes
                </AdminButton>
              )}
              {permissions.canPublish && item.status !== "published" && item.status !== "archived" && (
                <AdminButton disabled={pending} onClick={() => run(async () => firstOutcomeError(await setPublicationAction([item.id], true)), "Published to the website.")}>
                  Publish
                </AdminButton>
              )}
              {permissions.canPublish && item.status === "published" && (
                <AdminButton disabled={pending} onClick={() => run(async () => firstOutcomeError(await setPublicationAction([item.id], false)), "Unpublished. The original is kept privately.")}>
                  Unpublish
                </AdminButton>
              )}
              {permissions.canPublish && (
                <AdminButton variant="ghost" disabled={pending} onClick={() => run(async () => firstOutcomeError(await setArchivedAction([item.id], item.status !== "archived")), item.status === "archived" ? "Moved back to Draft." : "Archived.")}>
                  <Archive className="h-4 w-4" aria-hidden="true" /> {item.status === "archived" ? "Unarchive" : "Archive"}
                </AdminButton>
              )}
              {permissions.canTrash && (
                <AdminButton variant="danger" className="ml-auto" disabled={pending} onClick={() => run(async () => firstOutcomeError(await trashImagesAction([item.id])), "Moved to Trash.", true)}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Trash
                </AdminButton>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
