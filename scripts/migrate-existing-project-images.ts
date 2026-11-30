/**
 * Import the existing repository photographs into the Supabase CMS.
 *
 *   npm run cms:migrate                 # dry run (default): inventory + plan + report, no writes
 *   npm run cms:migrate -- --execute    # import (idempotent), after a backup copy is made
 *   npm run cms:migrate -- --verify     # re-check DB + both buckets against the plan
 *   npm run cms:migrate -- --cutover    # only after a passing --verify: move static files out of public/
 *
 * Requires (execute/verify/cutover): NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
 * SUPABASE_SERVICE_ROLE_KEY and CMS_MIGRATION_ACTOR_EMAIL (an active Owner) in .env.local.
 */
import { randomUUID } from "node:crypto";
import { copyFile, mkdir, readdir, readFile, rename, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { PRIVATE_BUCKET } from "../src/lib/cms/constants";
import { createPreviewDerivative, inspectImage, sha256Hex } from "../src/lib/cms/imageProcessing";
import {
  buildMigrationPlan,
  MIGRATION_SOURCE_ROOTS,
  type MigrationPlan,
  type PlanEntry,
  type SourceFile,
} from "../src/lib/cms/migrationPlan";
import { originalObjectPath, previewObjectPath, publicObjectUrl } from "../src/lib/cms/storagePaths";

const ROOT = process.cwd();
const REPORT_DIR = path.join(ROOT, "migration-reports");
const IMAGE_EXT = /\.(webp|png|jpe?g)$/i;
const mode = process.argv.includes("--execute")
  ? "execute"
  : process.argv.includes("--verify")
    ? "verify"
    : process.argv.includes("--cutover")
      ? "cutover"
      : "dry-run";

// ------------------------------------------------------------------------------------------
async function loadEnvLocal() {
  try {
    const text = await readFile(path.join(ROOT, ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* .env.local is optional for dry runs */
  }
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries: import("node:fs").Dirent[] = [];
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "backups") continue; // never re-import our own backups
      out.push(...(await walk(full)));
    } else if (IMAGE_EXT.test(e.name)) out.push(full);
  }
  return out;
}

async function inventory(): Promise<SourceFile[]> {
  const files: SourceFile[] = [];
  for (const root of MIGRATION_SOURCE_ROOTS) {
    for (const full of await walk(path.join(ROOT, root))) {
      const data = await readFile(full);
      const info = await inspectImage(data);
      if (!info.ok) throw new Error(`Unreadable image ${full}: ${info.error}`);
      files.push({
        relPath: path.relative(ROOT, full).split(path.sep).join("/"),
        sha256: sha256Hex(data),
        bytes: data.length,
        width: info.width,
        height: info.height,
      });
    }
  }
  return files;
}

async function writeReport(name: string, payload: unknown, markdown: string) {
  await mkdir(REPORT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  await writeFile(path.join(REPORT_DIR, `${stamp}-${name}.json`), JSON.stringify(payload, null, 2));
  await writeFile(path.join(REPORT_DIR, `${stamp}-${name}.md`), markdown);
  await writeFile(path.join(REPORT_DIR, `latest-${name}.json`), JSON.stringify(payload, null, 2));
  console.log(`Report written to migration-reports/${stamp}-${name}.{json,md}`);
}

function planMarkdown(plan: MigrationPlan, title: string): string {
  const rows = plan.entries
    .map((e) => `| ${e.relPath} | ${e.action} | ${e.category ?? "—"} | ${e.width}×${e.height} | ${e.isFeatured ? "★" : ""} | ${e.reason}${e.duplicateOf ? ` (of ${e.duplicateOf})` : ""} |`)
    .join("\n");
  return `# ${title}\n\nGenerated ${new Date().toISOString()}\n\n` +
    `- Publish: **${plan.counts.publish}**\n- Private drafts (held): **${plan.counts.private_draft}**\n` +
    `- Needs Classification: **${plan.counts.needs_classification}**\n- Excluded: **${plan.counts.excluded}**\n` +
    `- Per category: ${JSON.stringify(plan.perCategory)}\n- Unmatched files: ${plan.unmatched.length ? plan.unmatched.join(", ") : "none"}\n\n` +
    `| File | Action | Category | Size | Featured | Reason |\n|---|---|---|---|---|---|\n${rows}\n`;
}

function adminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function resolveActor(admin: SupabaseClient) {
  const email = process.env.CMS_MIGRATION_ACTOR_EMAIL?.trim().toLowerCase();
  if (!email) throw new Error("Set CMS_MIGRATION_ACTOR_EMAIL to the bootstrapped Owner's email.");
  const { data } = await admin
    .from("staff_members")
    .select("user_id, email, role, is_active")
    .eq("email", email)
    .maybeSingle<{ user_id: string; email: string; role: string; is_active: boolean }>();
  if (!data || !data.is_active || data.role !== "owner") throw new Error(`${email} is not an active Owner.`);
  return { userId: data.user_id, email: data.email };
}

// ------------------------------------------------------------------------------------------
async function execute(plan: MigrationPlan) {
  const admin = adminClient();
  const actor = await resolveActor(admin);
  // Reuse the exact production publishing pipeline (run with --conditions=react-server).
  const { publishImage } = await import("../src/lib/cms/publishing");

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(ROOT, "asset-sources", "backups", `pre-migration-${stamp}`);
  const results: Record<string, string>[] = [];

  for (const entry of plan.entries.filter((e) => e.action !== "excluded")) {
    const source = path.join(ROOT, entry.relPath);
    const backupPath = path.join(backupDir, entry.relPath);
    await mkdir(path.dirname(backupPath), { recursive: true });
    await copyFile(source, backupPath);

    const { data: existing } = await admin
      .from("project_images")
      .select("*")
      .eq("source_key", entry.sourceKey)
      .maybeSingle();
    if (existing) {
      results.push({ file: entry.relPath, result: existing.content_hash === entry.sha256 ? "already-imported" : "CONFLICT: hash differs" });
      continue;
    }
    const { data: sameContent } = await admin
      .from("project_images")
      .select("id, title")
      .eq("content_hash", entry.sha256)
      .is("deleted_at", null)
      .maybeSingle();
    if (sameContent) {
      results.push({ file: entry.relPath, result: `skipped: duplicate of ${sameContent.id}` });
      continue;
    }

    const data = await readFile(source);
    const info = await inspectImage(data);
    if (!info.ok) {
      results.push({ file: entry.relPath, result: `FAILED: ${info.error}` });
      continue;
    }
    const id = randomUUID();
    const originalPath = originalObjectPath(id, info.mime);
    const previewPath = previewObjectPath(id);
    const preview = await createPreviewDerivative(data);
    const up1 = await admin.storage.from(PRIVATE_BUCKET).upload(originalPath, data, { contentType: info.mime, upsert: false });
    const up2 = await admin.storage.from(PRIVATE_BUCKET).upload(previewPath, preview.data, { contentType: "image/webp", upsert: true });
    if (up1.error || up2.error) {
      await admin.storage.from(PRIVATE_BUCKET).remove([originalPath, previewPath]);
      results.push({ file: entry.relPath, result: `FAILED: private upload (${up1.error?.message ?? up2.error?.message})` });
      continue;
    }

    const row = {
      id,
      title: entry.title,
      alt_text: entry.altText,
      description: entry.description,
      category: entry.category,
      status: "draft",
      project_stage: entry.projectStage,
      private_storage_path: originalPath,
      preview_storage_path: previewPath,
      original_filename: path.basename(entry.relPath),
      mime_type: info.mime,
      file_size: data.length,
      width: info.width,
      height: info.height,
      content_hash: entry.sha256,
      source_key: entry.sourceKey,
      sort_order: entry.sortOrder,
      is_featured: entry.isFeatured,
      privacy_review_required: entry.privacyReviewRequired,
      hold_reason: entry.holdReason,
      created_by: actor.userId,
      updated_by: actor.userId,
    };
    const { error: insertError } = await admin.from("project_images").insert(row);
    if (insertError) {
      await admin.storage.from(PRIVATE_BUCKET).remove([originalPath, previewPath]);
      results.push({ file: entry.relPath, result: `FAILED: insert (${insertError.message})` });
      continue;
    }
    await admin.from("audit_logs").insert({
      actor_id: actor.userId,
      actor_email: actor.email,
      action: "image.migrate",
      target_type: "image",
      target_id: id,
      metadata: { title: entry.title, sourceKey: entry.sourceKey, action: entry.action },
    });

    if (entry.action === "publish") {
      const { data: fresh } = await admin.from("project_images").select("*").eq("id", id).single();
      const published = await publishImage(admin, fresh, actor);
      results.push({ file: entry.relPath, result: published.ok ? "imported+published" : `imported (publish FAILED: ${published.error})` });
    } else {
      results.push({ file: entry.relPath, result: `imported (${entry.action})` });
    }
    console.log(`${entry.relPath}: ${results[results.length - 1].result}`);
  }

  const failures = results.filter((r) => /FAILED|CONFLICT/.test(r.result));
  await writeReport("execute", { mode, backupDir: path.relative(ROOT, backupDir), results, failures: failures.length },
    `# Migration execute\n\nBackup: ${path.relative(ROOT, backupDir)}\n\nFailures: ${failures.length}\n\n` +
      results.map((r) => `- ${r.file}: ${r.result}`).join("\n"));
  if (failures.length) process.exitCode = 1;
}

async function verify(plan: MigrationPlan) {
  const admin = adminClient();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
  const { data } = await admin.from("project_images").select("*").like("source_key", "static:%");
  const rows = new Map((data ?? []).map((r: Record<string, unknown>) => [r.source_key as string, r]));
  const problems: string[] = [];
  const eligible = plan.entries.filter((e) => e.action !== "excluded");

  for (const entry of eligible) {
    const row = rows.get(entry.sourceKey) as Record<string, unknown> | undefined;
    if (!row) { problems.push(`${entry.relPath}: missing in database`); continue; }
    if (row.content_hash !== entry.sha256) problems.push(`${entry.relPath}: hash mismatch`);
    if (row.width !== entry.width || row.height !== entry.height) problems.push(`${entry.relPath}: dimensions differ`);
    if ((row.category ?? null) !== entry.category) problems.push(`${entry.relPath}: category differs`);
    if (row.is_featured !== entry.isFeatured || row.sort_order !== entry.sortOrder) problems.push(`${entry.relPath}: featured/order differs`);
    const shouldPublish = entry.action === "publish";
    if ((row.status === "published") !== shouldPublish) problems.push(`${entry.relPath}: publication state differs`);
    if (!shouldPublish && row.public_storage_path) problems.push(`${entry.relPath}: PRIVATE ITEM HAS A PUBLIC COPY`);
    const signed = await admin.storage.from(PRIVATE_BUCKET).createSignedUrl(row.private_storage_path as string, 60);
    if (signed.error) problems.push(`${entry.relPath}: private original missing`);
    if (shouldPublish && row.public_storage_path) {
      const res = await fetch(publicObjectUrl(url, row.public_storage_path as string), { method: "HEAD" });
      if (!res.ok) problems.push(`${entry.relPath}: public object not reachable (${res.status})`);
    }
  }
  const extra = [...rows.keys()].filter((k) => !eligible.some((e) => e.sourceKey === k));
  extra.forEach((k) => problems.push(`${k}: unexpected migrated row`));

  // Privacy-held / unpublished items must never be returned to visitors.
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (anonKey) {
    const anon = createClient(url, anonKey, { auth: { persistSession: false } });
    const { data: pub } = await anon.rpc("list_published_project_images");
    const expected = eligible.filter((e) => e.action === "publish").length;
    if ((pub ?? []).length < expected) problems.push(`public RPC returns ${(pub ?? []).length}, expected at least ${expected}`);
  }

  const ok = problems.length === 0;
  await writeReport("verify", { mode, ok, checked: eligible.length, problems },
    `# Migration verify\n\nResult: **${ok ? "PASS" : "FAIL"}**\n\nChecked ${eligible.length} records.\n\n${problems.map((p) => `- ${p}`).join("\n")}`);
  console.log(ok ? "VERIFY PASS" : `VERIFY FAIL (${problems.length} problems)`);
  if (!ok) process.exitCode = 1;
}

async function cutover(plan: MigrationPlan) {
  let latest: { ok?: boolean } = {};
  try {
    latest = JSON.parse(await readFile(path.join(REPORT_DIR, "latest-verify.json"), "utf8"));
  } catch { /* no report */ }
  if (!latest.ok) throw new Error("Cut-over refused: run --verify first and make sure it passes.");
  if (process.env.PORTFOLIO_SOURCE !== "cms") {
    throw new Error("Cut-over refused: set PORTFOLIO_SOURCE=cms (locally and in Netlify) first.");
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dest = path.join(ROOT, "asset-sources", "backups", `cutover-${stamp}`);
  let moved = 0;
  for (const entry of plan.entries.filter((e) => e.relPath.startsWith("public/") && e.action !== "excluded")) {
    const src = path.join(ROOT, entry.relPath);
    try { await stat(src); } catch { continue; }
    const target = path.join(dest, entry.relPath);
    await mkdir(path.dirname(target), { recursive: true });
    await rename(src, target);
    moved += 1;
  }
  await writeReport("cutover", { mode, moved, backup: path.relative(ROOT, dest) },
    `# Cut-over\n\nMoved ${moved} static portfolio files out of public/ into ${path.relative(ROOT, dest)}.\n`);
  console.log(`Moved ${moved} files. Commit the removal, then deploy.`);
}

// ------------------------------------------------------------------------------------------
async function main() {
  await loadEnvLocal();
  console.log(`Mode: ${mode}`);
  const files = await inventory();
  const plan = buildMigrationPlan(files);
  console.log(
    `Inventory: ${files.length} files → publish ${plan.counts.publish}, private drafts ${plan.counts.private_draft}, ` +
      `needs classification ${plan.counts.needs_classification}, excluded ${plan.counts.excluded}`
  );

  if (mode === "dry-run") {
    await writeReport("dry-run", { mode, inventory: files, plan }, planMarkdown(plan, "Migration dry run"));
    return;
  }
  if (mode === "execute") return execute(plan);
  if (mode === "verify") return verify(plan);
  return cutover(plan);
}

main().catch((error: unknown) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});

export type { PlanEntry };
