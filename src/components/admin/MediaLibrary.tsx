"use client";

import Image from "next/image";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, CheckSquare, GripVertical, Search, ShieldAlert, Square, Star, Upload } from "lucide-react";
import {
  bulkAssignCategoryAction,
  reorderImagesAction,
  setArchivedAction,
  setFeaturedAction,
  setPublicationAction,
  trashImagesAction,
  type ItemOutcome,
} from "@/app/admin/actions/media";
import { ImageEditorDrawer, type MediaPermissions } from "@/components/admin/ImageEditorDrawer";
import { UploadPanel } from "@/components/admin/UploadPanel";
import { AdminButton, categoryLabel, EmptyState, StatusBadge } from "@/components/admin/ui";
import { CATEGORY_LABELS, CMS_CATEGORIES } from "@/lib/cms/constants";
import type { ActionResult, AdminMediaItem } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 48;
type SortKey = "manual" | "newest" | "oldest" | "title";

export interface MediaFilters {
  category: string; // "all" | category | "needs-classification"
  status: string; // "all" | draft | published | archived | review | featured
  q: string;
  sort: SortKey;
}

function summarise(result: ActionResult<ItemOutcome[]>, verb: string): string {
  if (!result.ok) return result.error;
  const failed = result.data.filter((o) => !o.ok);
  const okCount = result.data.length - failed.length;
  return failed.length === 0
    ? `${okCount} photograph(s) ${verb}.`
    : `${okCount} ${verb}; ${failed.length} skipped — ${failed[0].error ?? "error"}`;
}

export function MediaLibrary({
  items,
  permissions,
  initialFilters,
}: {
  items: AdminMediaItem[];
  permissions: MediaPermissions;
  initialFilters: MediaFilters;
}) {
  const router = useRouter();
  const [filters, setFilters] = useState<MediaFilters>(initialFilters);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [order, setOrder] = useState<string[] | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const list = items.filter((item) => {
      if (filters.category === "needs-classification" ? item.category !== null : filters.category !== "all" && item.category !== filters.category) return false;
      if (filters.status === "review" && !(item.privacyReviewRequired || item.category === null)) return false;
      if (filters.status === "featured" && !item.isFeatured) return false;
      if (["draft", "published", "archived"].includes(filters.status) && item.status !== filters.status) return false;
      if (q && !`${item.title} ${item.altText} ${item.description ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const sorted = [...list];
    if (filters.sort === "newest") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (filters.sort === "oldest") sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    else if (filters.sort === "title") sorted.sort((a, b) => a.title.localeCompare(b.title));
    else sorted.sort((a, b) => (a.category ?? "").localeCompare(b.category ?? "") || a.sortOrder - b.sortOrder);
    return sorted;
  }, [items, filters]);

  const canReorderView =
    permissions.canReorder && filters.category !== "all" && filters.sort === "manual" && filters.status === "all" && !filters.q.trim();
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const displayed = order ? order.map((id) => byId.get(id)).filter((i): i is AdminMediaItem => Boolean(i)) : filtered;
  const editing = editingId ? byId.get(editingId) ?? null : null;
  const selectedIds = [...selected];

  const updateFilters = (patch: Partial<MediaFilters>) => {
    setFilters((f) => ({ ...f, ...patch }));
    setVisible(PAGE_SIZE);
    setOrder(null);
    setSelected(new Set());
  };

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const bulk = (task: () => Promise<ActionResult<ItemOutcome[]> | ActionResult>, verb: string) => {
    setMessage(null);
    startTransition(async () => {
      const result = await task();
      setMessage(
        "data" in result && Array.isArray(result.data)
          ? summarise(result as ActionResult<ItemOutcome[]>, verb)
          : result.ok
            ? `Done: ${verb}.`
            : result.error
      );
      setSelected(new Set());
      router.refresh();
    });
  };

  const move = (id: string, delta: number) => {
    const ids = order ?? filtered.map((i) => i.id);
    const from = ids.indexOf(id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= ids.length) return;
    const next = [...ids];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setOrder(next);
  };

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const ids = order ?? filtered.map((i) => i.id);
    const next = ids.filter((x) => x !== dragId);
    next.splice(next.indexOf(targetId), 0, dragId);
    setOrder(next);
    setDragId(null);
  };

  const selectClass = "min-h-11 rounded-sm border border-white/15 bg-carbon-950 px-3 text-base text-white sm:text-sm";

  return (
    <div className="space-y-5">
      {permissions.canUpload && (
        <div className="rounded-md border border-white/10 bg-carbon-900/70">
          <button
            type="button"
            onClick={() => setShowUpload((v) => !v)}
            aria-expanded={showUpload}
            className="flex min-h-12 w-full items-center justify-between gap-3 px-4 font-display text-sm font-semibold text-white"
          >
            <span className="inline-flex items-center gap-2"><Upload className="h-4 w-4 text-forge-400" aria-hidden="true" /> Upload photographs</span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-steel-400">{showUpload ? "Hide" : "Show"}</span>
          </button>
          {showUpload && (
            <div className="border-t border-white/10 p-4">
              <UploadPanel />
            </div>
          )}
        </div>
      )}

      {/* Filters */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Search photographs</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel-500" aria-hidden="true" />
          <input
            type="search"
            value={filters.q}
            onChange={(e) => updateFilters({ q: e.target.value })}
            placeholder="Search title, alt text…"
            className={cn(selectClass, "w-full pl-9")}
          />
        </label>
        <select aria-label="Category" value={filters.category} onChange={(e) => updateFilters({ category: e.target.value })} className={selectClass}>
          <option value="all">All categories</option>
          {CMS_CATEGORIES.map((c) => (
            <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
          ))}
          <option value="needs-classification">Needs Classification (internal)</option>
        </select>
        <select aria-label="Status" value={filters.status} onChange={(e) => updateFilters({ status: e.target.value })} className={selectClass}>
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
          <option value="review">Awaiting review</option>
          <option value="featured">Featured</option>
        </select>
        <select aria-label="Sort" value={filters.sort} onChange={(e) => updateFilters({ sort: e.target.value as SortKey })} className={selectClass}>
          <option value="manual">Website order</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>

      {filters.category === "aluminium-lorry-bodies" && filtered.length === 0 && (
        <EmptyState title="No confirmed Aluminium Lorry Bodies photographs yet">
          The public Aluminium Lorry Bodies section shows an &ldquo;awaiting confirmed photography&rdquo; message until
          real company photographs are uploaded and published here. No stock or substitute images are used.
        </EmptyState>
      )}

      {/* Bulk toolbar */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-2 rounded-md border border-white/10 bg-carbon-950/95 p-2 backdrop-blur lg:top-0">
        <AdminButton
          variant="ghost"
          onClick={() =>
            setSelected(selected.size === displayed.slice(0, visible).length ? new Set() : new Set(displayed.slice(0, visible).map((i) => i.id)))
          }
        >
          {selected.size > 0 ? <CheckSquare className="h-4 w-4" aria-hidden="true" /> : <Square className="h-4 w-4" aria-hidden="true" />}
          {selected.size > 0 ? `${selected.size} selected` : "Select visible"}
        </AdminButton>
        {selected.size > 0 && (
          <>
            {permissions.canPublish && (
              <>
                <AdminButton disabled={pending} onClick={() => bulk(() => setPublicationAction(selectedIds, true), "published")}>Publish</AdminButton>
                <AdminButton disabled={pending} onClick={() => bulk(() => setPublicationAction(selectedIds, false), "unpublished")}>Unpublish</AdminButton>
                <AdminButton disabled={pending} onClick={() => bulk(() => setArchivedAction(selectedIds, true), "archived")}>Archive</AdminButton>
              </>
            )}
            {permissions.canFeature && (
              <AdminButton disabled={pending} onClick={() => bulk(() => setFeaturedAction(selectedIds, true), "featured")}>
                <Star className="h-4 w-4" aria-hidden="true" /> Feature
              </AdminButton>
            )}
            {permissions.canEdit && (
              <select
                aria-label="Assign category to selected"
                className={selectClass}
                value=""
                disabled={pending}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value) bulk(() => bulkAssignCategoryAction(selectedIds, value === "needs-classification" ? null : value), "re-categorised");
                }}
              >
                <option value="">Assign category…</option>
                {CMS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                ))}
                <option value="needs-classification">Needs Classification</option>
              </select>
            )}
            {permissions.canTrash && (
              <AdminButton variant="danger" disabled={pending} onClick={() => bulk(() => trashImagesAction(selectedIds), "moved to Trash")}>
                Move to Trash
              </AdminButton>
            )}
          </>
        )}
        {canReorderView && order && (
          <div className="ml-auto flex gap-2">
            <AdminButton variant="ghost" onClick={() => setOrder(null)}>Cancel order</AdminButton>
            <AdminButton
              variant="primary"
              disabled={pending}
              onClick={() =>
                bulk(async () => {
                  const result = await reorderImagesAction(filters.category === "needs-classification" ? null : filters.category, order);
                  if (result.ok) setOrder(null);
                  return result;
                }, "order saved")
              }
            >
              Save order
            </AdminButton>
          </div>
        )}
      </div>

      {message && (
        <p role="status" className="rounded-sm border border-white/12 bg-carbon-900 px-3 py-2 text-sm text-steel-200">{message}</p>
      )}
      {canReorderView && !order && displayed.length > 1 && (
        <p className="font-mono text-[11px] uppercase tracking-wider text-steel-500">Drag cards (or use the arrows) to change the website order, then Save order.</p>
      )}

      {displayed.length === 0 ? (
        filters.category !== "aluminium-lorry-bodies" && <EmptyState title="No photographs match these filters" />
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {displayed.slice(0, visible).map((item, index) => {
            const isSelected = selected.has(item.id);
            return (
              <li
                key={item.id}
                draggable={canReorderView}
                onDragStart={() => setDragId(item.id)}
                onDragOver={(e) => canReorderView && e.preventDefault()}
                onDrop={() => dropOn(item.id)}
                className={cn(
                  "group relative flex flex-col overflow-hidden rounded-md border bg-carbon-900 transition-colors",
                  isSelected ? "border-forge-500 ring-1 ring-forge-500" : "border-white/10 hover:border-white/25",
                  dragId === item.id && "opacity-50"
                )}
              >
                <button type="button" onClick={() => setEditingId(item.id)} aria-label={`Edit ${item.title}`} className="relative block aspect-[4/3] w-full bg-carbon-950">
                  {item.previewUrl && (
                    <Image src={item.previewUrl} alt={item.altText} fill unoptimized loading="lazy" sizes="(max-width: 640px) 50vw, 20vw" className="object-contain" />
                  )}
                  {item.isFeatured && <Star className="absolute right-2 top-2 h-4 w-4 fill-forge-400 text-forge-400" aria-label="Featured" />}
                  {item.privacyReviewRequired && (
                    <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-sm bg-amber-400/90 px-1.5 py-0.5 font-mono text-[10px] uppercase text-carbon-950">
                      <ShieldAlert className="h-3 w-3" aria-hidden="true" /> Hold
                    </span>
                  )}
                </button>
                <label className="absolute left-1 top-1 inline-flex h-10 w-10 cursor-pointer items-center justify-center">
                  <span className="sr-only">Select {item.title}</span>
                  <input type="checkbox" checked={isSelected} onChange={() => toggle(item.id)} className="h-5 w-5 accent-forge-500" />
                </label>
                <div className="flex flex-1 flex-col gap-1.5 p-2.5">
                  <p className="line-clamp-2 text-xs font-medium leading-snug text-steel-100" title={item.title}>{item.title}</p>
                  <div className="mt-auto flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={item.status} />
                    <span className={cn("truncate font-mono text-[10px] uppercase tracking-wider", item.category ? "text-steel-400" : "text-amber-200")}>
                      {categoryLabel(item.category)}
                    </span>
                  </div>
                  {canReorderView && (
                    <div className="flex items-center justify-between pt-1">
                      <GripVertical className="h-4 w-4 cursor-grab text-steel-500" aria-hidden="true" />
                      <div className="flex">
                        <button type="button" onClick={() => move(item.id, -1)} disabled={index === 0} aria-label={`Move ${item.title} earlier`} className="inline-flex h-10 w-10 items-center justify-center text-steel-300 hover:text-white disabled:opacity-30">
                          <ArrowUp className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => move(item.id, 1)} disabled={index === displayed.length - 1} aria-label={`Move ${item.title} later`} className="inline-flex h-10 w-10 items-center justify-center text-steel-300 hover:text-white disabled:opacity-30">
                          <ArrowDown className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {visible < displayed.length && (
        <div className="flex justify-center">
          <AdminButton onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Load more ({displayed.length - visible} remaining)
          </AdminButton>
        </div>
      )}

      <ImageEditorDrawer item={editing} permissions={permissions} onClose={() => setEditingId(null)} />
    </div>
  );
}
