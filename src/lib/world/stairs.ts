import * as THREE from "three";

/** Monumental zigzag staircase layout (world units). */
export const STAIR = {
  count: 8,
  width: 28,
  depth: 18,
  thickness: 1.35,
  rise: 7.2,
  run: 14,
  zigzag: 16,
} as const;

export type StairSectionId =
  | "hero"
  | "about"
  | "skills"
  | "projects"
  | "msa"
  | "aviation"
  | "vision"
  | "contact";

export const SECTION_IDS: StairSectionId[] = [
  "hero",
  "about",
  "skills",
  "projects",
  "msa",
  "aviation",
  "vision",
  "contact",
];

export type PlatformPose = {
  index: number;
  id: StairSectionId;
  position: THREE.Vector3;
  /** Side of zigzag: -1 left, 1 right */
  side: -1 | 1;
};

export function getPlatformPose(index: number): PlatformPose {
  const side: -1 | 1 = index % 2 === 0 ? -1 : 1;
  const x = side * STAIR.zigzag * 0.55;
  const y = index * STAIR.rise;
  const z = -index * STAIR.run;
  return {
    index,
    id: SECTION_IDS[index] ?? "contact",
    position: new THREE.Vector3(x, y, z),
    side,
  };
}

export function getAllPlatforms(): PlatformPose[] {
  return Array.from({ length: STAIR.count }, (_, i) => getPlatformPose(i));
}

/** Smooth camera look-at + eye for a given climb progress 0..1 */
export function sampleCameraPath(progress: number, mobile = false) {
  const t = THREE.MathUtils.clamp(progress, 0, 1);
  const maxIndex = STAIR.count - 1;
  const f = t * maxIndex;
  const i0 = Math.floor(f);
  const i1 = Math.min(i0 + 1, maxIndex);
  const local = f - i0;

  const a = getPlatformPose(i0).position;
  const b = getPlatformPose(i1).position;
  const look = new THREE.Vector3().lerpVectors(a, b, local);
  look.y += 1.2;

  const back = mobile ? 22 : 28;
  const height = mobile ? 9 : 11;
  const eye = look.clone().add(new THREE.Vector3(0, height, back));

  // Subtle lateral follow of zigzag
  eye.x += THREE.MathUtils.lerp(
    getPlatformPose(i0).side * 2.5,
    getPlatformPose(i1).side * 2.5,
    local
  );

  return { eye, look, sectionIndex: i0, sectionBlend: local };
}

export function sectionProgress(progress: number, index: number) {
  const span = 1 / STAIR.count;
  const start = index * span;
  const mid = start + span * 0.45;
  const end = start + span;
  if (progress < start || progress > end) return 0;
  if (progress < mid) {
    return THREE.MathUtils.smoothstep(progress, start, mid);
  }
  return 1 - THREE.MathUtils.smoothstep(progress, mid, end);
}
