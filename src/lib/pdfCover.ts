import { createCanvas, DOMMatrix, ImageData, Path2D } from "@napi-rs/canvas";

/** The first sheet of a PDF as a small WebP image, no larger than the box. */
export async function pdfCover(data: Uint8Array, box = { width: 800, height: 600 }) {
  // pdf.js looks for these browser classes as soon as it loads.
  Object.assign(globalThis, { DOMMatrix, ImageData, Path2D });
  // Left out of the bundle: from there, pdf.js could not find its worker or its canvas.
  const { getDocument } = (await import(
    /* webpackIgnore: true */ "pdfjs-dist/legacy/build/pdf.mjs"
  )) as typeof import("pdfjs-dist");
  // pdf.js only takes folders written with forward slashes, on Windows too.
  const root = process.cwd().replaceAll("\\", "/");
  const assets = (folder: string) => `${root}/node_modules/pdfjs-dist/${folder}/`;
  const task = getDocument({
    data,
    standardFontDataUrl: assets("standard_fonts"),
    cMapUrl: assets("cmaps"),
    wasmUrl: assets("wasm"),
    iccUrl: assets("iccs"),
  });
  try {
    const page = await (await task.promise).getPage(1);
    const { width, height } = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(box.width / width, box.height / height) });
    const canvas = createCanvas(Math.round(viewport.width), Math.round(viewport.height));
    await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
    return await canvas.encode("webp", 82);
  } finally {
    await task.destroy();
  }
}
