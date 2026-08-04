"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  AdaptiveDpr,
  ContactShadows,
  Environment,
  PerformanceMonitor,
} from "@react-three/drei";
import * as THREE from "three";
import { MonumentalStairs } from "@/components/world/MonumentalStairs";
import { WorldEnvironment } from "@/components/world/WorldEnvironment";
import { CameraRig } from "@/components/world/CameraRig";
import { FloatingSkills } from "@/components/world/FloatingSkills";
import { MsaAura } from "@/components/world/MsaAura";

/**
 * Lean render path for 60fps:
 * no AccumulativeShadows, no N8AO, no Bloom stack, low shadow maps,
 * Environment preset only, AdaptiveDpr caps pixels.
 */
function SceneContent({ mobile }: { mobile: boolean }) {
  return (
    <>
      <color attach="background" args={["#d2c0ac"]} />
      <ambientLight intensity={0.35} color="#f2e6d8" />
      <hemisphereLight args={["#c8daf0", "#8a5a3a", 0.5]} />
      <directionalLight
        castShadow={!mobile}
        position={[50, 60, 20]}
        intensity={2.1}
        color="#ffe4c4"
        shadow-mapSize={mobile ? [512, 512] : [1024, 1024]}
        shadow-camera-far={180}
        shadow-camera-left={-60}
        shadow-camera-right={60}
        shadow-camera-top={60}
        shadow-camera-bottom={-60}
        shadow-bias={-0.0002}
      />

      <CameraRig mobile={mobile} />
      <Suspense fallback={null}>
        <WorldEnvironment />
        <MonumentalStairs />
      </Suspense>
      {!mobile ? <FloatingSkills /> : null}
      <MsaAura />

      <ContactShadows
        position={[0, 0.01, -30]}
        opacity={0.35}
        scale={120}
        blur={2.2}
        far={35}
        resolution={mobile ? 256 : 512}
        color="#2a1c14"
      />

      <Environment preset="sunset" environmentIntensity={0.4} />
    </>
  );
}

export function WorldScene() {
  const [mobile, setMobile] = useState(false);
  const [dpr, setDpr] = useState<[number, number]>([1, 1.25]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const apply = () => {
      const isMobile = mq.matches;
      setMobile(isMobile);
      setDpr(isMobile ? [1, 1.1] : [1, 1.35]);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  return (
    <Canvas
      className="pointer-events-none !fixed inset-0 z-0 h-[100svh] w-screen"
      shadows={!mobile}
      dpr={dpr}
      flat={false}
      gl={{
        antialias: !mobile,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        depth: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      camera={{
        fov: mobile ? 48 : 42,
        near: 0.3,
        far: 280,
        position: [0, 12, 30],
      }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr([1, 1])}
        onIncline={() => setDpr(mobile ? [1, 1.1] : [1, 1.35])}
      />
      <AdaptiveDpr />
      <Suspense fallback={null}>
        <SceneContent mobile={mobile} />
      </Suspense>
    </Canvas>
  );
}
