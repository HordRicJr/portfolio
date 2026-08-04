"use client";

import { useMemo } from "react";
import { getPlatformPose } from "@/lib/world/stairs";

/**
 * Subtle extruded Africa-inspired relief near the vision summit.
 * Abstract geometric continent, not a cartoon map.
 */
export function AfricaRelief() {
  const base = useMemo(() => getPlatformPose(6).position, []);

  return (
    <group position={[base.x - 10, base.y + 3.5, base.z - 8]} rotation={[0.1, 0.4, 0]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[7.5, 0.35, 10]} />
        <meshStandardMaterial color="#6b3a28" roughness={0.88} metalness={0.06} />
      </mesh>
      <mesh position={[0.4, 0.45, -0.8]} castShadow>
        <boxGeometry args={[4.2, 0.55, 5.5]} />
        <meshStandardMaterial color="#8f5a45" roughness={0.82} metalness={0.08} />
      </mesh>
      <mesh position={[-1.2, 0.7, 1.6]} castShadow>
        <boxGeometry args={[2.4, 0.7, 3.2]} />
        <meshStandardMaterial color="#a56b52" roughness={0.8} metalness={0.1} />
      </mesh>
      <pointLight position={[0, 4, 0]} intensity={6} distance={22} color="#ffd7a8" />
    </group>
  );
}
