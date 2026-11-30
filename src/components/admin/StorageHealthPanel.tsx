"use client";

import { useState, useTransition } from "react";
import { checkStorageHealthAction, removeOrphanedPublicObjectsAction, type StorageHealth } from "@/app/admin/actions/system";
import { AdminButton } from "@/components/admin/ui";

export function StorageHealthPanel() {
  const [pending, startTransition] = useTransition();
  const [health, setHealth] = useState<StorageHealth | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const check = () =>
    startTransition(async () => {
      const r = await checkStorageHealthAction();
      if (r.ok) {
        setHealth(r.data);
        setMessage(null);
      } else setMessage(r.error);
    });

  return (
    <div className="space-y-3">
      <AdminButton disabled={pending} onClick={check}>{pending ? "Checking…" : "Check storage consistency"}</AdminButton>
      {health && (
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-steel-400">Public objects</dt><dd className="text-white">{health.publicObjects}</dd></div>
          <div><dt className="text-steel-400">Published records</dt><dd className="text-white">{health.publishedRows}</dd></div>
          <div><dt className="text-steel-400">Orphaned public objects</dt><dd className={health.orphanedPublicObjects.length ? "text-amber-200" : "text-white"}>{health.orphanedPublicObjects.length}</dd></div>
          <div><dt className="text-steel-400">Published records missing a file (hidden from site)</dt><dd className={health.missingPublicObjects.length ? "text-red-300" : "text-white"}>{health.missingPublicObjects.length}</dd></div>
        </dl>
      )}
      {health && health.orphanedPublicObjects.length > 0 && (
        <AdminButton
          variant="danger"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const r = await removeOrphanedPublicObjectsAction();
              setMessage(r.ok ? `Removed ${r.data} orphaned public file(s).` : r.error);
              if (r.ok) check();
            })
          }
        >
          Remove orphaned public files
        </AdminButton>
      )}
      {health && health.missingPublicObjects.length > 0 && (
        <p className="text-sm text-steel-300">Unpublish and re-publish the affected images from the media library to regenerate their web copies.</p>
      )}
      {message && <p role="status" className="text-sm text-steel-200">{message}</p>}
    </div>
  );
}
