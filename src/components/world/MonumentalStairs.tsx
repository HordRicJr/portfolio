"use client";

import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { STAIR, getAllPlatforms } from "@/lib/world/stairs";
import { useConcreteMaps, useStoneMaps } from "@/lib/world/realTextures";

function Platform({
  position,
  side,
  index,
  stone,
  concrete,
}: {
  position: THREE.Vector3;
  side: -1 | 1;
  index: number;
  stone: ReturnType<typeof useStoneMaps>;
  concrete: ReturnType<typeof useConcreteMaps>;
}) {
  const tint =
    index === 4 ? "#8aa4c4" : index === 5 ? "#9aa8b0" : index === 7 ? "#c4a882" : "#ffffff";

  return (
    <group position={position}>
      <RoundedBox
        args={[STAIR.width, STAIR.thickness, STAIR.depth]}
        radius={0.12}
        smoothness={2}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={tint}
          map={concrete.map}
          normalMap={concrete.normalMap}
          roughnessMap={concrete.roughnessMap}
          roughness={0.92}
          metalness={0.05}
          envMapIntensity={0.45}
        />
      </RoundedBox>

      <mesh
        castShadow
        receiveShadow
        position={[0, -STAIR.rise * 0.4, STAIR.depth * 0.4]}
      >
        <boxGeometry args={[STAIR.width * 0.94, STAIR.rise * 0.82, 1.2]} />
        <meshStandardMaterial
          map={stone.map}
          normalMap={stone.normalMap}
          roughnessMap={stone.roughnessMap}
          roughness={0.95}
          metalness={0.03}
          envMapIntensity={0.35}
        />
      </mesh>

      <mesh position={[side * (STAIR.width * 0.47), 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.38, 1.55, STAIR.depth * 0.85]} />
        <meshStandardMaterial
          map={stone.map}
          normalMap={stone.normalMap}
          roughnessMap={stone.roughnessMap}
          roughness={0.9}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

function ConnectingSlab({
  from,
  to,
  stone,
}: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  stone: ReturnType<typeof useStoneMaps>;
}) {
  const mid = useMemo(() => {
    const m = from.clone().lerp(to, 0.5);
    m.y -= STAIR.rise * 0.12;
    return m;
  }, [from, to]);
  const len = from.distanceTo(to);
  const quat = useMemo(() => {
    const dir = to.clone().sub(from).normalize();
    const q = new THREE.Quaternion();
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    return q;
  }, [from, to]);

  return (
    <mesh position={mid} quaternion={quat} castShadow receiveShadow>
      <boxGeometry args={[STAIR.width * 0.68, STAIR.thickness * 0.7, len * 0.9]} />
      <meshStandardMaterial
        map={stone.map}
        normalMap={stone.normalMap}
        roughnessMap={stone.roughnessMap}
        roughness={0.93}
        metalness={0.03}
      />
    </mesh>
  );
}

export function MonumentalStairs() {
  const platforms = useMemo(() => getAllPlatforms(), []);
  const stone = useStoneMaps(2.2);
  const concrete = useConcreteMaps(2.8);

  return (
    <group>
      {platforms.map((p, i) => (
        <group key={p.id}>
          <Platform
            position={p.position}
            side={p.side}
            index={i}
            stone={stone}
            concrete={concrete}
          />
          {i < platforms.length - 1 ? (
            <ConnectingSlab from={p.position} to={platforms[i + 1].position} stone={stone} />
          ) : null}
        </group>
      ))}
    </group>
  );
}
