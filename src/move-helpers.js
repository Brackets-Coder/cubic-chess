// Generate visual helpers to show where the selected piece can move.
import * as THREE from 'three/webgpu';

export let helpers = [];

function placeHelper(scene, {x, y, z}) {
  const geometry = new THREE.SphereGeometry(1/32)
  const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x00ff00), transparent: true, opacity: 0.25 });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  scene.add(mesh);
  helpers.push(mesh);
}

export function clearHelpers(scene) {
  helpers.forEach(e => {
    scene.remove(e);
  });

  helpers.length = 0;
}

function clipHelpers(scene) {
  helpers = helpers.filter((e) => {
    const p = e.getWorldPosition(new THREE.Vector3());
    const inside = Math.abs(p.x) <= 0.5 && Math.abs(p.y) <= 0.5 && Math.abs(p.z) <= 0.5;

    if (!inside) scene.remove(e);
    return inside;
  });
}

export function generateRookHelpers(scene, rook) {
  const position = rook.getWorldPosition(new THREE.Vector3());

  // TODO: if a loop hits an occupied cell in any direction, stop it.

  for (let i = -7; i < 8; i++) {
    if (i == 0) continue;

    let location = {
      x: position.x - (i * 1/8),
      y: position.y + 0.01,
      z: position.z,
    }

    placeHelper(scene, location);

    location = {
      x: position.x,
      y: position.y - (i * 1/8) + 0.01,
      z: position.z,
    }

    placeHelper(scene, location);

    location = {
      x: position.x,
      y: position.y + 0.01,
      z: position.z - (i * 1/8),
    }

    placeHelper(scene, location);


    clipHelpers(scene);
  }
}