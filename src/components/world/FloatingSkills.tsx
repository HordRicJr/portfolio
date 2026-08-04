"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getPlatformPose, sectionProgress } from "@/lib/world/stairs";
import { useScrollWorld } from "@/components/world/ScrollWorldProvider";

const SKILLS = ["Flutter", "FastAPI", "Azure", "PyTorch", "Docker", "Product"];

/** Lightweight skill tags (HTML), no heavy meshes. */
export function FloatingSkills() {
  const base = useMemo(() => getPlatformPose(2).position, []);
  const { progressRef } = useScrollWorld();
  const group = useRef<THREE.Group>(null);
  const visibility = useRef(0);

  const tags = useMemo(
    () =>
      SKILLS.map((label, i) => {
        const a = (i / SKILLS.length) * Math.PI * 2;
        return {
          label,
          offset: new THREE.Vector3(Math.cos(a) * 6.5, 2 + (i % 2) * 0.8, Math.sin(a) * 4.5),
          phase: i * 0.6,
        };
      }),
    []
  );

  useFrame(({ clock }, delta) => {
    const target = sectionProgress(progressRef.current, 2);
    visibility.current += (target - visibility.current) * Math.min(1, delta * 4);
    if (!group.current) return;
    group.current.visible = visibility.current > 0.05;
    const t = clock.elapsedTime;
    group.current.children.forEach((child, i) => {
      const o = tags[i];
      if (!o) return;
      child.position.set(
        base.x + o.offset.x,
        base.y + o.offset.y + Math.sin(t * 0.5 + o.phase) * 0.2,
        base.z + o.offset.z
      );
    });
  });

  return (
    <group ref={group}>
      {tags.map((o) => (
        <Html key={o.label} center distanceFactor={22} style={{ pointerEvents: "none" }}>
          <span className="whitespace-nowrap text-xs font-semibold tracking-wide text-[#1f1a16]/90">
            {o.label}
          </span>
        </Html>
      ))}
    </group>
  );
}
