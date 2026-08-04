"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF, Clone } from "@react-three/drei";
import * as THREE from "three";

function LoadedAircraft({ url }: { url: string }) {
  const ref = useRef<THREE.Group>(null);
  const gltf = useGLTF(url);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * 0.035;
    ref.current.position.set(
      Math.sin(t) * 95,
      32 + Math.sin(t * 1.2) * 1.4,
      -88 + Math.cos(t * 0.6) * 28
    );
    ref.current.rotation.y = -t + Math.PI * 0.5;
  });

  // Procedural glTF 2.0 airliner (~18 m wingspan units).
  return (
    <group ref={ref} scale={1.15} rotation={[0, Math.PI, 0]}>
      <Clone object={gltf.scene} castShadow />
    </group>
  );
}

/** Real aircraft asset from /public/models (plane.glb or plane.gltf). Hidden until file exists. */
export function Aircraft() {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (const candidate of ["/models/plane.glb", "/models/plane.gltf"]) {
        try {
          const res = await fetch(candidate, { method: "GET", headers: { Range: "bytes=0-0" } });
          if ((res.ok || res.status === 206) && !cancelled) {
            setUrl(candidate);
            return;
          }
        } catch {
          /* try next */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!url) return null;

  return (
    <Suspense fallback={null}>
      <LoadedAircraft url={url} />
    </Suspense>
  );
}
