"use client";

import { useMemo } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

type Maps = {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
};

function prep(tex: THREE.Texture, repeat: number, colorSpace?: string) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 4;
  if (colorSpace) tex.colorSpace = colorSpace as THREE.ColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Real Polyhaven PBR maps (not hand-drawn). */
export function useStoneMaps(repeat = 2.5): Maps {
  const [map, normalMap, roughnessMap] = useTexture([
    "/textures/stone_diff.jpg",
    "/textures/stone_nor.jpg",
    "/textures/stone_rough.jpg",
  ]);
  return useMemo(() => {
    prep(map, repeat, THREE.SRGBColorSpace);
    prep(normalMap, repeat);
    prep(roughnessMap, repeat);
    roughnessMap.colorSpace = THREE.NoColorSpace;
    normalMap.colorSpace = THREE.NoColorSpace;
    return { map, normalMap, roughnessMap };
  }, [map, normalMap, roughnessMap, repeat]);
}

export function useSandMaps(repeat = 8): Maps {
  const [map, normalMap, roughnessMap] = useTexture([
    "/textures/sand_diff.jpg",
    "/textures/sand_nor.jpg",
    "/textures/sand_rough.jpg",
  ]);
  return useMemo(() => {
    prep(map, repeat, THREE.SRGBColorSpace);
    prep(normalMap, repeat);
    prep(roughnessMap, repeat);
    roughnessMap.colorSpace = THREE.NoColorSpace;
    normalMap.colorSpace = THREE.NoColorSpace;
    return { map, normalMap, roughnessMap };
  }, [map, normalMap, roughnessMap, repeat]);
}

export function useConcreteMaps(repeat = 3): Maps {
  const [map, normalMap, roughnessMap] = useTexture([
    "/textures/concrete_diff.jpg",
    "/textures/concrete_nor.jpg",
    "/textures/concrete_rough.jpg",
  ]);
  return useMemo(() => {
    prep(map, repeat, THREE.SRGBColorSpace);
    prep(normalMap, repeat);
    prep(roughnessMap, repeat);
    roughnessMap.colorSpace = THREE.NoColorSpace;
    normalMap.colorSpace = THREE.NoColorSpace;
    return { map, normalMap, roughnessMap };
  }, [map, normalMap, roughnessMap, repeat]);
}
