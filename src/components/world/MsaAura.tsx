"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getPlatformPose, sectionProgress } from "@/lib/world/stairs";
import { useScrollWorld } from "@/components/world/ScrollWorldProvider";

export function MsaAura() {
  const pose = useMemo(() => getPlatformPose(4), []);
  const { progressRef } = useScrollWorld();
  const light = useRef<THREE.PointLight>(null);
  const intensity = useRef(0);

  useFrame((_, delta) => {
    const target = sectionProgress(progressRef.current, 4);
    intensity.current += (target - intensity.current) * Math.min(1, delta * 3);
    if (light.current) light.current.intensity = 2 + intensity.current * 10;
  });

  return (
    <group position={pose.position}>
      <pointLight ref={light} position={[0, 3.5, 0]} color="#4da3ff" distance={28} intensity={3} />
    </group>
  );
}
