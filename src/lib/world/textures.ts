"use client";

import { useMemo } from "react";
import * as THREE from "three";

function makeNoiseCanvas(size = 512, opts?: { warm?: boolean; contrast?: number }) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const contrast = opts?.contrast ?? 1;
  const warm = opts?.warm ?? true;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const n =
        (Math.sin(x * 0.07 + y * 0.03) * 0.5 +
          Math.sin(x * 0.021 - y * 0.041) * 0.35 +
          Math.sin((x + y) * 0.11) * 0.15 +
          Math.random() * 0.25) /
        1.25;
      const v = Math.min(255, Math.max(0, (120 + n * 90 * contrast) | 0));
      if (warm) {
        img.data[i] = Math.min(255, v + 18);
        img.data[i + 1] = Math.min(255, v - 4);
        img.data[i + 2] = Math.min(255, v - 28);
      } else {
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
      }
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function canvasToTexture(canvas: HTMLCanvasElement, repeat = 4) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Procedural PBR maps so surfaces stop looking like plastic toys. */
export function useStoneTextures() {
  return useMemo(() => {
    if (typeof document === "undefined") {
      return { map: null as THREE.Texture | null, rough: null as THREE.Texture | null };
    }
    const map = canvasToTexture(makeNoiseCanvas(512, { warm: true, contrast: 1.1 }), 3);
    const rough = canvasToTexture(makeNoiseCanvas(512, { warm: false, contrast: 1.4 }), 5);
    rough.colorSpace = THREE.NoColorSpace;
    return { map, rough };
  }, []);
}

export function useSandTextures() {
  return useMemo(() => {
    if (typeof document === "undefined") {
      return { map: null as THREE.Texture | null, rough: null as THREE.Texture | null };
    }
    const map = canvasToTexture(makeNoiseCanvas(512, { warm: true, contrast: 0.7 }), 8);
    const rough = canvasToTexture(makeNoiseCanvas(256, { warm: false, contrast: 0.9 }), 10);
    rough.colorSpace = THREE.NoColorSpace;
    return { map, rough };
  }, []);
}
