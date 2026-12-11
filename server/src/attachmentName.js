import path from "node:path";

export function attachmentDisposition(filename) {
  const base = path.basename(String(filename || "")).replace(/[\r\n"]/g, "") || "download";
  const ascii = base.replace(/[^\x20-\x7E]/g, "_") || "download";
  const encoded = encodeURIComponent(base).replace(
    /[!'()*]/g,
    (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}
