/** Turns drawings of the page into images, without a server. */

/** Reads an SVG of the page as an image of the given size; `zoom` enlarges its content. */
export async function svgImage(svg: SVGSVGElement, width: number, height: number, zoom: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.setAttribute("width", String(width));
  copy.setAttribute("height", String(height));
  copy.setAttribute("viewBox", `0 0 ${width / zoom} ${height / zoom}`);
  const source = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml" }),
  );
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext("2d")! };
}

/** Breaks a text between its parts, in the current font. What exceeds `max` lines ends in "…". */
export function wrapLines(
  context: CanvasRenderingContext2D,
  parts: string[],
  glue: string,
  width: number,
  max = Infinity,
) {
  const lines: string[] = [];
  for (const part of parts) {
    const longer = lines.length ? lines[lines.length - 1] + glue + part : part;
    if (lines.length && context.measureText(longer).width <= width) lines[lines.length - 1] = longer;
    else lines.push(part);
  }
  if (lines.length <= max) return lines;
  return [...lines.slice(0, max - 1), `${lines[max - 1]}…`];
}

export async function pngFile(canvas: HTMLCanvasElement, name: string) {
  const png = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  if (!png) throw new Error("PNG export failed");
  return new File([png], name, { type: "image/png" });
}

/** "Zoé Lawson-Body" → "zoé-lawson-body" */
export const fileSlug = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\d]+/gu, "-").replace(/^-|-$/g, "");

export function saveFile(file: File) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}
