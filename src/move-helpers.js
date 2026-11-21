// Generate visual helpers to show where the selected piece can move.
import * as THREE from 'three/webgpu';

const helpers = [];

function placeHelper(scene, {x, y, z}) {
  const geometry = new THREE.BoxGeometry(1/8, 1/8, 1/8, 1, 1, 1);
  const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x00ff00), transparent: true, opacity: 0.5 });
  const mesh = new THREE.Mesh(geometry, material);

  mesh.position.set(x, y, z);
  scene.add(mesh);
  helpers.push(mesh);
}

export function clearHelpers(scene) {
  helpers.forEach(e => {
    scene.remove(e);
  });
}

export function generateRookHelpers(scene, rook) {
  const position = rook.getWorldPosition(new THREE.Vector3());

  // x axis
  for (let i = -8; i < 16, i++;) {
    const location = {
      x: position.x - (i * 1/8),
      y: position.y + 0.01,
      z: position.z,
    }

    placeHelper(scene, location);
  }

  // y axis
}