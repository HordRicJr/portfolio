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

// Square source (640x640): face sits in the upper-middle band
const size = Math.min(w, h, Math.floor(Math.min(w, h) * 0.58));
const left = Math.max(0, Math.floor((w - size) / 2));
const top = Math.max(0, Math.floor(h * 0.06));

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

console.log("favicon set", { w, h, size, left, top });
