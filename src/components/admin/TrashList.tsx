"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePermanentlyAction, restoreImagesAction } from "@/app/admin/actions/media";
import { AdminButton, categoryLabel, EmptyState, formatDateTime } from "@/components/admin/ui";
import { PERMANENT_DELETE_PHRASE } from "@/lib/cms/constants";
import type { AdminMediaItem } from "@/lib/cms/types";

export function TrashList({ items, canDeletePermanently }: { items: AdminMediaItem[]; canDeletePermanently: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [phrase, setPhrase] = useState("");

  if (items.length === 0) return <EmptyState title="Trash is empty">Deleted photographs appear here and can be restored.</EmptyState>;

  const run = (task: () => Promise<{ ok: boolean; error?: string; data?: { ok: boolean; error?: string }[] }>, success: string) =>
    startTransition(async () => {
      const result = await task();
      const failed = result.ok ? result.data?.find((o) => !o.ok) : null;
      setMessage(!result.ok ? result.error ?? "Failed." : failed ? failed.error ?? "Failed." : success);
      setConfirming(null);
      setPhrase("");
      router.refresh();
    });

  return (
    <div className="space-y-4">
      {message && <p role="status" className="rounded-sm border border-white/12 bg-carbon-900 px-3 py-2 text-sm text-steel-200">{message}</p>}
      <ul className="divide-y divide-white/[0.06] rounded-md border border-white/10">
        {items.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-sm bg-carbon-950">
              {item.previewUrl && <Image src={item.previewUrl} alt={item.altText} fill unoptimized sizes="112px" className="object-contain" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-white">{item.title}</p>
              <p className="font-mono text-[11px] uppercase tracking-wider text-steel-400">
                {categoryLabel(item.category)} · deleted {item.deletedAt ? formatDateTime(item.deletedAt) : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <AdminButton disabled={pending} onClick={() => run(() => restoreImagesAction([item.id]), "Restored as a draft.")}>Restore</AdminButton>
              {canDeletePermanently &&
                (confirming === item.id ? (
                  <>
                    <label className="sr-only" htmlFor={`confirm-${item.id}`}>Type {PERMANENT_DELETE_PHRASE} to confirm</label>
                    <input
                      id={`confirm-${item.id}`}
                      value={phrase}
                      onChange={(e) => setPhrase(e.target.value)}
                      placeholder={`Type ${PERMANENT_DELETE_PHRASE}`}
                      className="min-h-10 w-32 rounded-sm border border-red-500/40 bg-carbon-950 px-3 text-sm text-white"
                    />
                    <AdminButton
                      variant="danger"
                      disabled={pending || phrase !== PERMANENT_DELETE_PHRASE}
                      onClick={() => run(() => deletePermanentlyAction([item.id], phrase), "Permanently deleted.")}
                    >
                      Delete forever
                    </AdminButton>
                    <AdminButton variant="ghost" onClick={() => setConfirming(null)}>Cancel</AdminButton>
                  </>
                ) : (
                  <AdminButton variant="danger" disabled={pending} onClick={() => { setConfirming(item.id); setPhrase(""); }}>
                    Delete permanently
                  </AdminButton>
                ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
