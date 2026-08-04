"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { sampleCameraPath } from "@/lib/world/stairs";
import { useScrollWorld } from "@/components/world/ScrollWorldProvider";

/**
 * Cinematic camera: Lenis progress → GSAP quickTo path (no per-frame tween alloc).
 */
export function CameraRig({ mobile = false }: { mobile?: boolean }) {
  const { progressRef } = useScrollWorld();
  const { camera } = useThree();

  const eyeProxy = useRef({ x: 0, y: 12, z: 30 });
  const lookProxy = useRef({ x: 0, y: 1, z: 0 });
  const progressSmooth = useRef(0);

  const eyeX = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const eyeY = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const eyeZ = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const lookX = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const lookY = useRef<ReturnType<typeof gsap.quickTo> | null>(null);
  const lookZ = useRef<ReturnType<typeof gsap.quickTo> | null>(null);

  useEffect(() => {
    const ease = "power2.out";
    const duration = 0.7;
    eyeX.current = gsap.quickTo(eyeProxy.current, "x", { duration, ease });
    eyeY.current = gsap.quickTo(eyeProxy.current, "y", { duration, ease });
    eyeZ.current = gsap.quickTo(eyeProxy.current, "z", { duration, ease });
    lookX.current = gsap.quickTo(lookProxy.current, "x", { duration, ease });
    lookY.current = gsap.quickTo(lookProxy.current, "y", { duration, ease });
    lookZ.current = gsap.quickTo(lookProxy.current, "z", { duration, ease });
  }, []);

  useFrame(({ clock }, delta) => {
    const damp = 1 - Math.exp(-3.5 * delta);
    progressSmooth.current += (progressRef.current - progressSmooth.current) * damp;

    const sample = sampleCameraPath(progressSmooth.current, mobile);
    eyeX.current?.(sample.eye.x);
    eyeY.current?.(sample.eye.y);
    eyeZ.current?.(sample.eye.z);
    lookX.current?.(sample.look.x);
    lookY.current?.(sample.look.y);
    lookZ.current?.(sample.look.z);

    const t = clock.elapsedTime;
    camera.position.set(
      eyeProxy.current.x + Math.sin(t * 0.28) * 0.07,
      eyeProxy.current.y + Math.cos(t * 0.22) * 0.045,
      eyeProxy.current.z + Math.sin(t * 0.17) * 0.03
    );
    camera.lookAt(lookProxy.current.x, lookProxy.current.y, lookProxy.current.z);
  });

  return null;
}
