import { randomUUID } from "node:crypto";
const RULES: Record<string, { mime: string[]; max: number; magic: number[][] }> = {
  pdf: { mime: ["application/pdf"], max: 20e6, magic: [[0x25, 0x50, 0x44, 0x46]] },
  png: { mime: ["image/png"], max: 5e6, magic: [[0x89, 0x50, 0x4e, 0x47]] },
  jpg: { mime: ["image/jpeg"], max: 5e6, magic: [[0xff, 0xd8, 0xff]] },
  jpeg: { mime: ["image/jpeg"], max: 5e6, magic: [[0xff, 0xd8, 0xff]] },
  mp4: { mime: ["video/mp4"], max: 200e6, magic: [] }, // container check done by scanner service
};
export function validateUpload(f: { name: string; mime: string; sizeBytes: number; head: Uint8Array }): { ok: true; ext: string; storageKey: string } | { ok: false; error: string } {
  const parts = f.name.toLowerCase().split(".");
  if (parts.length > 2) return { ok: false, error: "double extensions are not allowed" };
  const ext = parts.length === 2 ? parts[1] : "", r = RULES[ext];
  if (!r) return { ok: false, error: "file type not allowed" };
  if (!r.mime.includes(f.mime)) return { ok: false, error: "MIME type does not match extension" };
  if (f.sizeBytes <= 0 || f.sizeBytes > r.max) return { ok: false, error: "file size out of range" };
  if (r.magic.length && !r.magic.some((m) => m.every((b, i) => f.head[i] === b))) return { ok: false, error: "file content does not match its type" };
  return { ok: true, ext, storageKey: `private/${randomUUID()}.${ext}` }; // user-supplied name is never used as a path
}
