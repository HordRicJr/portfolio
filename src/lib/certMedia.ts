const IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_CERT_TYPES = new Set([
  "application/pdf",
  ...IMAGE_TYPES,
]);

export function isPdfFile(file: { type?: string; name?: string; url?: string }) {
  const type = (file.type || "").toLowerCase();
  if (type === "application/pdf") return true;
  const name = (file.name || file.url || "").toLowerCase().split("?")[0];
  return name.endsWith(".pdf");
}

export function isImageFile(file: { type?: string; name?: string; url?: string }) {
  const type = (file.type || "").toLowerCase();
  if (IMAGE_TYPES.has(type)) return true;
  const name = (file.name || file.url || "").toLowerCase().split("?")[0];
  return /\.(jpe?g|png|webp|gif)$/.test(name);
}

export function isAllowedCertFile(file: File) {
  if (ALLOWED_CERT_TYPES.has(file.type)) return true;
  // Some browsers send empty type — fall back to extension
  return isPdfFile(file) || isImageFile(file);
}

export function certContentType(file: File): string {
  if (file.type && ALLOWED_CERT_TYPES.has(file.type)) return file.type;
  if (isImageFile(file)) {
    const name = file.name.toLowerCase();
    if (name.endsWith(".png")) return "image/png";
    if (name.endsWith(".webp")) return "image/webp";
    if (name.endsWith(".gif")) return "image/gif";
    return "image/jpeg";
  }
  return "application/pdf";
}

export function certFilename(originalName: string, contentType: string) {
  const safe = `${Date.now()}-${originalName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const lower = safe.toLowerCase();
  if (contentType === "application/pdf") {
    return lower.endsWith(".pdf") ? safe : `${safe}.pdf`;
  }
  if (contentType === "image/png" && !lower.endsWith(".png")) return `${safe}.png`;
  if (contentType === "image/webp" && !lower.endsWith(".webp"))
    return `${safe}.webp`;
  if (contentType === "image/gif" && !lower.endsWith(".gif")) return `${safe}.gif`;
  if (
    (contentType === "image/jpeg" || contentType === "image/jpg") &&
    !/\.jpe?g$/.test(lower)
  ) {
    return `${safe}.jpg`;
  }
  return safe;
}

export function certKindLabel(url: string) {
  if (isImageFile({ url })) return "IMG";
  return "PDF";
}
