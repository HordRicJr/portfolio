"use client";

import { useMemo } from "react";
import { useGLTF, Clone, Sky } from "@react-three/drei";
import { STAIR } from "@/lib/world/stairs";
import { useSandMaps } from "@/lib/world/realTextures";
import { Aircraft } from "@/components/world/Aircraft";

useGLTF.preload("/models/boulder/boulder_01_1k.gltf");
useGLTF.preload("/models/plane.glb");

function RealRocks() {
  const { scene } = useGLTF("/models/boulder/boulder_01_1k.gltf");
  const placements = useMemo(() => {
    const items: { pos: [number, number, number]; s: number; r: number }[] = [];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const rad = 34 + (i % 3) * 12;
      items.push({
        pos: [Math.cos(a) * rad, 0, Math.sin(a) * rad - 28],
        s: 5.5 + (i % 2) * 2.5,
        r: i * 0.9,
      });
    }
    return items;
  }, []);

  return (
    <group>
      {placements.map((p, i) => (
        <Clone
          key={i}
          object={scene}
          position={p.pos}
          scale={p.s}
          rotation={[0, p.r, 0]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
}

function ControlTower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 5, 0]}>
        <cylinderGeometry args={[1, 1.4, 10, 16]} />
        <meshStandardMaterial color="#4a5560" roughness={0.55} metalness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 10.2, 0]}>
        <boxGeometry args={[3.4, 1.5, 3.4]} />
        <meshStandardMaterial color="#6d7d8c" roughness={0.4} metalness={0.4} />
      </mesh>
    </group>
  );
}

export function WorldEnvironment() {
  const sand = useSandMaps(10);
  const topY = (STAIR.count - 1) * STAIR.rise;

  return (
    <group>
      <Sky
        distance={450000}
        sunPosition={[100, 32, -50]}
        inclination={0.49}
        azimuth={0.22}
        mieCoefficient={0.004}
        rayleigh={1}
        turbidity={5}
      />
      <fog attach="fog" args={["#d2c0ac", 40, 180]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow>
        <planeGeometry args={[320, 320]} />
        <meshStandardMaterial
          map={sand.map}
          normalMap={sand.normalMap}
          roughnessMap={sand.roughnessMap}
          roughness={0.95}
          metalness={0.02}
          envMapIntensity={0.3}
        />
      </mesh>

      <RealRocks />
      <ControlTower position={[42, 0, -95]} />

      <mesh
        rotation={[-Math.PI / 2, 0, 0.1]}
        position={[8, 0.03, -STAIR.run * 5 - 10]}
        receiveShadow
      >
        <planeGeometry args={[12, 80]} />
        <meshStandardMaterial color="#3a4048" roughness={0.75} metalness={0.2} />
      </mesh>

      <Aircraft />

      <mesh position={[-40, topY * 0.5, -70]}>
        <sphereGeometry args={[12, 12, 10]} />
        <meshBasicMaterial color="#f0e8df" transparent opacity={0.1} depthWrite={false} />
      </mesh>
    </group>
  );
}
