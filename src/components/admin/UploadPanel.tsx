"use client";

import { useCallback, useRef, useState, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, CircleAlert, Copy, RotateCcw, UploadCloud, X } from "lucide-react";
import { createUploadTicketsAction, finalizeUploadAction } from "@/app/admin/actions/media";
import { AdminButton, formatBytes } from "@/components/admin/ui";
import {
  CATEGORY_LABELS,
  CMS_CATEGORIES,
  MAX_FILES_PER_BATCH,
  MAX_UPLOAD_BYTES,
} from "@/lib/cms/constants";
import { validateUploadDeclaration } from "@/lib/cms/validation";
import { cn } from "@/lib/utils";

type ItemStatus = "queued" | "uploading" | "processing" | "done" | "duplicate" | "error" | "cancelled";

interface QueueItem {
  key: string;
  file: File;
  status: ItemStatus;
  progress: number;
  message?: string;
}

const CONCURRENCY = 3;

/** PUT the file to the signed upload URL with real progress events (fetch has none). */
function uploadWithProgress(
  signedUrl: string,
  file: File,
  onProgress: (fraction: number) => void,
  register: (xhr: XMLHttpRequest) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    register(xhr);
    xhr.open("PUT", signedUrl);
    xhr.setRequestHeader("x-upsert", "false");
    const publishable = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (publishable) xhr.setRequestHeader("apikey", publishable);
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status}).`)));
    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.onabort = () => reject(new DOMException("Cancelled", "AbortError"));
    const body = new FormData();
    body.append("cacheControl", "3600");
    body.append("", file);
    xhr.send(body);
  });
}

export function UploadPanel({ onUploaded }: { onUploaded?: () => void }) {
  const router = useRouter();
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [category, setCategory] = useState<string>("");
  const [stage, setStage] = useState<string>("");
  const [dragging, setDragging] = useState(false);
  const [running, setRunning] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const xhrs = useRef(new Map<string, XMLHttpRequest>());
  const cancelled = useRef(new Set<string>());

  const patch = useCallback((key: string, update: Partial<QueueItem>) => {
    setQueue((q) => q.map((item) => (item.key === key ? { ...item, ...update } : item)));
  }, []);

  const addFiles = (list: FileList | File[]) => {
    const incoming = Array.from(list).slice(0, MAX_FILES_PER_BATCH);
    setQueue((q) => [
      ...q,
      ...incoming.map((file): QueueItem => {
        const check = validateUploadDeclaration({ name: file.name, size: file.size, type: file.type });
        return {
          key: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
          file,
          status: check.ok ? "queued" : "error",
          progress: 0,
          message: check.ok ? undefined : check.error,
        };
      }),
    ]);
  };

  const processItem = async (item: QueueItem, ticket: { ok: boolean; error?: string; path?: string; signedUrl?: string }) => {
    if (cancelled.current.has(item.key)) return;
    if (!ticket.ok || !ticket.path || !ticket.signedUrl) {
      patch(item.key, { status: "error", message: ticket.error ?? "Upload could not be prepared." });
      return;
    }
    patch(item.key, { status: "uploading", progress: 0, message: undefined });
    try {
      await uploadWithProgress(
        ticket.signedUrl,
        item.file,
        (p) => patch(item.key, { progress: p }),
        (xhr) => xhrs.current.set(item.key, xhr)
      );
    } catch (error) {
      xhrs.current.delete(item.key);
      const aborted = error instanceof DOMException && error.name === "AbortError";
      patch(item.key, { status: aborted ? "cancelled" : "error", message: aborted ? "Cancelled." : (error as Error).message });
      return;
    }
    xhrs.current.delete(item.key);
    patch(item.key, { status: "processing", progress: 1 });
    const result = await finalizeUploadAction({
      path: ticket.path,
      originalName: item.file.name,
      category: category || null,
      projectStage: stage || null,
    });
    if (!result.ok) patch(item.key, { status: "error", message: result.error });
    else if (result.data.duplicateOf) {
      patch(item.key, { status: "duplicate", message: `Already in the library as “${result.data.duplicateOf.title}”.` });
    } else patch(item.key, { status: "done" });
  };

  const run = async (items: QueueItem[]) => {
    if (items.length === 0) return;
    setRunning(true);
    items.forEach((i) => cancelled.current.delete(i.key));
    items.forEach((i) => patch(i.key, { status: "uploading", progress: 0, message: "Preparing…" }));
    const tickets = await createUploadTicketsAction(
      items.map((i) => ({ name: i.file.name, size: i.file.size, type: i.file.type }))
    );
    if (!tickets.ok) {
      items.forEach((i) => patch(i.key, { status: "error", message: tickets.error }));
      setRunning(false);
      return;
    }
    let cursor = 0;
    const worker = async () => {
      while (cursor < items.length) {
        const index = cursor++;
        await processItem(items[index], tickets.data[index] ?? { ok: false });
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, items.length) }, worker));
    setRunning(false);
    onUploaded?.();
    router.refresh();
  };

  const cancel = (key: string) => {
    cancelled.current.add(key);
    xhrs.current.get(key)?.abort();
    setQueue((q) => q.map((i) => (i.key === key && (i.status === "queued" || i.status === "uploading") ? { ...i, status: "cancelled", message: "Cancelled." } : i)));
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const queued = queue.filter((i) => i.status === "queued");
  const active = queue.filter((i) => i.status !== "error" || i.progress > 0);
  const overall = active.length ? active.reduce((sum, i) => sum + (i.status === "done" || i.status === "duplicate" ? 1 : i.progress * 0.9), 0) / active.length : 0;
  const counts = {
    done: queue.filter((i) => i.status === "done").length,
    failed: queue.filter((i) => i.status === "error").length,
    duplicates: queue.filter((i) => i.status === "duplicate").length,
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-wider text-steel-300">Category for this batch</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-sm border border-white/15 bg-carbon-950 px-3 text-base text-white sm:text-sm"
          >
            <option value="">Needs Classification (decide later)</option>
            {CMS_CATEGORIES.map((c) => (
              <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="font-mono text-[11px] uppercase tracking-wider text-steel-300">Project stage (optional)</span>
          <select
            value={stage}
            onChange={(e) => setStage(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-sm border border-white/15 bg-carbon-950 px-3 text-base text-white sm:text-sm"
          >
            <option value="">Not specified</option>
            <option value="completed">Completed body / product</option>
            <option value="fabrication">Workshop &amp; fabrication</option>
          </select>
        </label>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center justify-center gap-3 rounded-md border-2 border-dashed px-6 py-10 text-center transition-colors",
          dragging ? "border-forge-500 bg-forge-500/10" : "border-white/15 bg-carbon-950/60"
        )}
      >
        <UploadCloud className="h-8 w-8 text-forge-400" aria-hidden="true" />
        <p className="font-display text-base font-semibold text-white">Drag &amp; drop photographs here</p>
        <p className="text-sm text-steel-400">
          JPEG, PNG or WebP · up to {Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB each · {MAX_FILES_PER_BATCH} per batch. Uploads stay private as drafts.
        </p>
        <AdminButton onClick={() => inputRef.current?.click()}>Choose files</AdminButton>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {queue.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-steel-300">
              {queue.length} file(s) · {counts.done} uploaded · {counts.duplicates} duplicate · {counts.failed} failed
            </p>
            <div className="flex flex-wrap gap-2">
              <AdminButton variant="primary" disabled={running || queued.length === 0} onClick={() => run(queued)}>
                Upload {queued.length > 0 ? queued.length : ""}
              </AdminButton>
              <AdminButton variant="ghost" disabled={running} onClick={() => setQueue((q) => q.filter((i) => i.status === "uploading" || i.status === "processing"))}>
                Clear list
              </AdminButton>
            </div>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Overall upload progress" aria-valuenow={Math.round(overall * 100)} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full bg-forge-500 transition-[width] duration-300" style={{ width: `${Math.round(overall * 100)}%` }} />
          </div>
          <ul className="divide-y divide-white/[0.06] rounded-md border border-white/10">
            {queue.map((item) => (
              <li key={item.key} className="flex items-center gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {item.status === "done" && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />}
                    {item.status === "duplicate" && <Copy className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />}
                    {item.status === "error" && <CircleAlert className="h-4 w-4 shrink-0 text-red-400" aria-hidden="true" />}
                    <p className="truncate text-sm text-steel-100" title={item.file.name}>{item.file.name}</p>
                    <span className="shrink-0 font-mono text-[11px] text-steel-500">{formatBytes(item.file.size)}</span>
                  </div>
                  {(item.status === "uploading" || item.status === "processing") && (
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full bg-forge-400 transition-[width]" style={{ width: `${Math.round(item.progress * 100)}%` }} />
                    </div>
                  )}
                  <p className={cn("mt-1 text-xs", item.status === "error" ? "text-red-300" : item.status === "duplicate" ? "text-amber-200" : "text-steel-400")}>
                    {item.message ??
                      (item.status === "processing"
                        ? "Verifying image & creating preview…"
                        : item.status === "uploading"
                          ? `Uploading ${Math.round(item.progress * 100)}%`
                          : item.status === "done"
                            ? "Uploaded as a private draft."
                            : item.status === "queued"
                              ? "Ready"
                              : "")}
                  </p>
                </div>
                {(item.status === "queued" || item.status === "uploading") && (
                  <button type="button" onClick={() => cancel(item.key)} aria-label={`Cancel ${item.file.name}`} className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-steel-400 hover:bg-white/[0.06] hover:text-white">
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                {(item.status === "error" || item.status === "cancelled") &&
                  validateUploadDeclaration({ name: item.file.name, size: item.file.size, type: item.file.type }).ok && (
                    <button type="button" disabled={running} onClick={() => run([item])} aria-label={`Retry ${item.file.name}`} className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-steel-300 hover:bg-white/[0.06] hover:text-white disabled:opacity-50">
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
