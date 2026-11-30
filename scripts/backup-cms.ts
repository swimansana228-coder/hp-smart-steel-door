/**
 * Full CMS backup to a local folder:  npm run cms:backup
 * Writes cms-backups/<timestamp>/ with metadata.json, audit-log.json, originals/, public/ and SHA256SUMS.
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local. Keep backups off-site.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const ROOT = process.cwd();

async function loadEnvLocal() {
  try {
    const text = await readFile(path.join(ROOT, ".env.local"), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch { /* optional */ }
}

async function main() {
  await loadEnvLocal();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const dir = path.join(ROOT, "cms-backups", new Date().toISOString().replace(/[:.]/g, "-"));
  await mkdir(path.join(dir, "originals"), { recursive: true });
  await mkdir(path.join(dir, "public"), { recursive: true });

  const { data: images, error } = await admin.from("project_images").select("*").order("created_at");
  if (error) throw new Error(`Metadata export failed: ${error.message}`);
  const { data: audit } = await admin.from("audit_logs").select("*").order("created_at");
  await writeFile(path.join(dir, "metadata.json"), JSON.stringify(images, null, 2));
  await writeFile(path.join(dir, "audit-log.json"), JSON.stringify(audit ?? [], null, 2));

  const sums: string[] = [];
  let failures = 0;
  for (const image of images ?? []) {
    const jobs: [string, string | null, string][] = [
      ["project-media-private", image.private_storage_path, "originals"],
      ["project-media-public", image.public_storage_path, "public"],
    ];
    for (const [bucket, objectPath, folder] of jobs) {
      if (!objectPath) continue;
      const { data, error: dlError } = await admin.storage.from(bucket).download(objectPath);
      if (dlError || !data) {
        failures += 1;
        console.error(`Could not download ${bucket}/${objectPath}`);
        continue;
      }
      const bytes = Buffer.from(await data.arrayBuffer());
      const file = path.join(folder, path.basename(objectPath));
      await writeFile(path.join(dir, file), bytes);
      sums.push(`${createHash("sha256").update(bytes).digest("hex")}  ${file.split(path.sep).join("/")}`);
    }
  }
  await writeFile(path.join(dir, "SHA256SUMS"), `${sums.join("\n")}\n`);
  console.log(`Backup written to ${path.relative(ROOT, dir)} (${images?.length ?? 0} records, ${sums.length} files, ${failures} failures).`);
  if (failures) process.exitCode = 1;
}

main().catch((e: unknown) => {
  console.error((e as Error).message);
  process.exitCode = 1;
});
