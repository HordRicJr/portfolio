/** Helpers of the admin forms. No browser API here, except in shrinkImage. */

export type Values = Record<string, string | boolean>;

/** "Été à Lomé !" → "ete-a-lome", with a number when the address is already used. */
export function slugFor(title: string, used: string[]): string {
  const base =
    title
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "sans-titre";
  let slug = base;
  for (let n = 2; used.includes(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** An empty English field takes the French text, so that no page is left with a hole. */
export function withEnglish(values: Values): Values {
  const filled = { ...values };
  for (const [name, value] of Object.entries(values)) {
    if (name.endsWith("En") && typeof value === "string" && !value.trim()) {
      filled[name] = values[name.replace(/En$/, "Fr")] ?? "";
    }
  }
  return filled;
}

export type DateParts = { year: string; month: string; day: string };

export function splitDate(date: string): DateParts {
  const [year = "", month = "", day = ""] = date.slice(0, 10).split("-");
  return { year, month, day };
}

/** As precise as what was filled in: "2026", "2026-06" or "2026-06-20". */
export function joinDate({ year, month, day }: DateParts): string {
  if (!year) return "";
  if (!month) return year;
  if (!day) return `${year}-${month}`;
  const last = new Date(Date.UTC(+year, +month, 0)).getUTCDate();
  return `${year}-${month}-${String(Math.min(+day, last)).padStart(2, "0")}`;
}

export const splitList = (text: string) => text.split(",").map((item) => item.trim()).filter(Boolean);

const MAX_SIDE = 2200;
/** The host refuses requests above 4.5 MB, and the form adds a little to the file. */
export const MAX_UPLOAD = 4.3 * 1024 * 1024;

/** Phone photos weigh more than the host accepts: they are made smaller before being sent. */
export async function shrinkImage(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext("2d")!;
  // JPEG has no transparency.
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!blob || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}
