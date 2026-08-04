/**
 * Writes a valid glTF 2.0 binary airliner to public/models/plane.glb
 * (FR24 models are glTF 1.0 and break three.js GLTFLoader.)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";

// three/GLTFExporter still expects browser FileReader under Node.
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class FileReader {
    result = null;
    onloadend = null;
    onerror = null;
    readAsArrayBuffer(blob) {
      Promise.resolve(blob.arrayBuffer())
        .then((buf) => {
          this.result = buf;
          this.onloadend?.({ target: this });
        })
        .catch((err) => this.onerror?.(err));
    }
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, "..", "public", "models", "plane.glb");

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metalness ?? 0.35,
    roughness: opts.roughness ?? 0.45,
    ...opts,
  });
}

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

function cyl(rTop, rBot, h, material, x, y, z, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 16), material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = true;
  return m;
}

const white = mat(0xf2f4f7, { metalness: 0.55, roughness: 0.32 });
const belly = mat(0xd7dde5, { metalness: 0.4, roughness: 0.4 });
const accent = mat(0xb85c38, { metalness: 0.25, roughness: 0.4 }); // clay accent
const dark = mat(0x1a1f26, { metalness: 0.6, roughness: 0.35 });
const glass = mat(0x7ec8e3, { metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.85 });

const root = new THREE.Group();
root.name = "Airliner";

// Fuselage (nose → +Z in local space; we'll orient in the scene)
const fuselage = cyl(1.05, 1.05, 14.5, white, 0, 0, 0, Math.PI / 2, 0, 0);
root.add(fuselage);
root.add(cyl(0.15, 1.05, 2.8, white, 0, 0, 8.2, Math.PI / 2, 0, 0)); // nose taper
root.add(box(2.05, 0.08, 12, belly, 0, -1.0, 0)); // belly stripe
root.add(box(2.08, 0.22, 12.5, accent, 0, 0.15, 0.2)); // window band

// Cockpit glass
root.add(box(1.4, 0.55, 1.1, glass, 0, 0.55, 7.6));

// Main wings
root.add(box(18.5, 0.22, 3.2, white, 0, -0.15, -0.8));
root.add(box(18.5, 0.06, 0.35, accent, 0, -0.02, 0.5));
// Winglets
root.add(box(0.12, 1.1, 0.9, white, 9.1, 0.45, -0.6));
root.add(box(0.12, 1.1, 0.9, white, -9.1, 0.45, -0.6));

// Engines
for (const x of [-4.2, 4.2]) {
  root.add(cyl(0.55, 0.62, 2.4, dark, x, -0.95, 0.2, Math.PI / 2, 0, 0));
  root.add(cyl(0.48, 0.48, 0.15, accent, x, -0.95, 1.35, Math.PI / 2, 0, 0));
}

// Tail
root.add(box(0.18, 3.4, 2.2, white, 0, 1.7, -6.4));
root.add(box(4.8, 0.16, 1.5, white, 0, 0.35, -6.6));
root.add(box(0.2, 1.6, 0.9, accent, 0, 2.4, -6.1));

// Landing gear (stowed-ish stubs)
root.add(box(0.15, 0.7, 0.15, dark, 0, -1.35, 4.2));
root.add(box(0.15, 0.7, 0.15, dark, -1.6, -1.35, -0.4));
root.add(box(0.15, 0.7, 0.15, dark, 1.6, -1.35, -0.4));

const exporter = new GLTFExporter();
const glb = await exporter.parseAsync(root, {
  binary: true,
  onlyVisible: true,
});

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, Buffer.from(glb));

const magic = Buffer.from(glb).subarray(0, 4).toString("ascii");
console.log(`Wrote ${outPath} (${Buffer.from(glb).length} bytes, magic=${magic})`);
