/**
 * Build favicon / apple-icon from profile photo (tight face crop).
 * Run: node scripts/make-favicon.mjs
 */
import sharp from "sharp";
import { mkdirSync } from "fs";
import { dirname, resolve } from "path";
import { fileURLToPath } from "url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const input = resolve(root, "public/images/profile.jpg");

const meta = await sharp(input).metadata();
const w = meta.width ?? 1000;
const h = meta.height ?? 1000;

// Tight square around the face (upper band of the portrait)
const size = Math.min(w, Math.floor(h * 0.36));
const left = Math.max(0, Math.floor((w - size) / 2 + w * 0.01));
const top = Math.max(0, Math.floor(h * 0.055));

async function writePng(file, dim) {
  const dest = resolve(root, file);
  mkdirSync(dirname(dest), { recursive: true });
  await sharp(input)
    .extract({ left, top, width: size, height: size })
    .resize(dim, dim, { fit: "cover" })
    .png({ quality: 92, compressionLevel: 8 })
    .toFile(dest);
  console.log("wrote", file, `${dim}x${dim}`);
}

await writePng("src/app/icon.png", 512);
await writePng("src/app/apple-icon.png", 180);
await writePng("public/icon.png", 512);
await writePng("public/apple-icon.png", 180);
await writePng("public/favicon-32.png", 32);
await writePng("public/favicon-16.png", 16);

console.log("favicon set from profile photo");
