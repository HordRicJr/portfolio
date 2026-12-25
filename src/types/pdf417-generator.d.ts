declare module "pdf417-generator" {
  /** What the library uses of a canvas. */
  type Canvas = {
    width: number;
    height: number;
    getContext(kind: "2d"): {
      fillStyle: string;
      scale(x: number, y: number): void;
      fillRect(x: number, y: number, width: number, height: number): void;
    };
  };
  export const PDF417: {
    ROWHEIGHT: number;
    QUIETV: number;
    draw(code: string, canvas: Canvas, aspectRatio?: number, errorLevel?: number, pixelRatio?: number): void;
  };
}
