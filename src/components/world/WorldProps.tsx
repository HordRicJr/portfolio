"use client";

import { useMemo } from "react";
import { Instances, Instance, RoundedBox } from "@react-three/drei";
import { getPlatformPose } from "@/lib/world/stairs";

export function ProjectStructures() {
  const base = useMemo(() => getPlatformPose(3).position, []);

  const blocks = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      return {
        position: [
          base.x + side * (8 + (i % 3) * 2.2),
          base.y + 1.6 + (i % 3) * 1.35,
          base.z - 4 - Math.floor(i / 2) * 3.5,
        ] as [number, number, number],
        scale: [
          2.2 + (i % 2) * 0.8,
          2.8 + (i % 3) * 1.2,
          2.0 + (i % 2) * 0.5,
        ] as [number, number, number],
        color: i % 3 === 0 ? "#7a5340" : i % 3 === 1 ? "#5c534a" : "#8f6b52",
      };
    });
  }, [base]);

  return (
    <group>
      {blocks.map((b, i) => (
        <RoundedBox
          key={i}
          args={b.scale}
          radius={0.12}
          smoothness={3}
          position={b.position}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color={b.color}
            roughness={0.78}
            metalness={0.1}
            envMapIntensity={0.65}
            clearcoat={0.12}
            clearcoatRoughness={0.55}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

export function VegetationField() {
  const points = useMemo(() => {
    const out: { p: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2 + 0.4;
      const r = 30 + (i % 5) * 7;
      out.push({
        p: [Math.cos(a) * r, 0.9, Math.sin(a) * r - 35],
        s: 0.75 + (i % 4) * 0.25,
      });
    }
    return out;
  }, []);

  return (
    <Instances limit={32} castShadow receiveShadow>
      <coneGeometry args={[0.5, 1.7, 7]} />
      <meshPhysicalMaterial color="#2f5c3a" roughness={0.9} envMapIntensity={0.3} />
      {points.map((item, i) => (
        <Instance
          key={i}
          position={item.p}
          scale={item.s}
          rotation={[0, i * 0.5, 0]}
        />
      ))}
    </Instances>
  );
}

export function PathBeacons() {
  const beacons = useMemo(() => {
    return Array.from({ length: 8 }, (_, i) => {
      const pose = getPlatformPose(i);
      return {
        position: [
          pose.position.x + pose.side * 12,
          pose.position.y + 2.2,
          pose.position.z,
        ] as [number, number, number],
      };
    });
  }, []);

  return (
    <group>
      {beacons.map((b, i) => (
        <group key={i} position={b.position}>
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.18, 2.4, 10]} />
            <meshPhysicalMaterial color="#3a342e" roughness={0.82} metalness={0.15} />
          </mesh>
          <mesh position={[0, 1.35, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshPhysicalMaterial
              color={i % 2 === 0 ? "#e8c48a" : "#9fd0ff"}
              emissive={i % 2 === 0 ? "#c4896e" : "#2b7de0"}
              emissiveIntensity={1.4}
              roughness={0.25}
              metalness={0.35}
              toneMapped={false}
            />
          </mesh>
          <pointLight
            position={[0, 1.4, 0]}
            intensity={2.2}
            distance={12}
            color={i % 2 === 0 ? "#ffd7a8" : "#9fd0ff"}
          />
        </group>
      ))}
    </group>
  );
}
