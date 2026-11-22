// Generate visual helpers to show where the selected piece can move.
import * as THREE from 'three/webgpu';
import { pieces } from './generate-board.js';

export let helpers = [];

function placeHelper(scene, {x, y, z}, color, radius) {
  const geometry = new THREE.SphereGeometry(radius)
  const material = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.25 });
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

function isPieceAt({x, y, z}) {
  const p = new THREE.Vector3(x, y, z);
  for (const color of ['light', 'dark']) {
    for (const piece of pieces[color]) {
      if (piece.getWorldPosition(new THREE.Vector3()).distanceTo(p) <= 1/16) {
        return color;
      }
    }
  }
  
  return false;
}

function clipHelpers(scene) {
  helpers = helpers.filter((e) => {
    const p = e.getWorldPosition(new THREE.Vector3());
    const inside = Math.abs(p.x) <= 0.5 && Math.abs(p.y) <= 0.5 && Math.abs(p.z) <= 0.5;

    if (!inside) scene.remove(e);
    return inside;
  });
}

function straightLines(scene, position, ownColor) {
  // straight lines
  for (const axis of ['x', 'y', 'z']) {
    for (const dir of [-1, 1]) {
      for (let i = 1; i < 8; i++) {
        const location = {x: position.x, y: position.y, z: position.z}
        location[axis] += dir * i/8;
        location.y += 0.01;

        const piece = isPieceAt(location);

        if (piece == ownColor) break;

        placeHelper(scene, location, new THREE.Color(0x00ff00), 1/32);
        
        if (piece) break;
      }
    }
  }
}

function planarDiagonals(scene, position, ownColor) {
  // planar diagonals
  const pairs = [['x', 'y'], ['x', 'z'], ['y', 'z']];

  for (const [a, b] of pairs) {
    for (const dir of [-1, 1]) {
      for (const sign of [-1, 1]) {
        for (let i = 1; i < 8; i++) {
          const location = {x: position.x, y: position.y, z: position.z}
          location[a] += (dir * i) / 8;
          location[b] += (sign * i) / 8;
          location.y += 0.01;

          const piece = isPieceAt(location);

          if (piece == ownColor) break;

          placeHelper(scene, location, new THREE.Color(0xff00ff), 1/32);

          if (piece) break;
        }
      }
    }
  }
}

function spatialDiagonals(scene, position, ownColor) {
  // spatial diagonals
  const triplets = [['x', 'y', 'z'], ['x', 'z', 'y'], ['y', 'z', 'x']];

  for (const [a, b, c] of triplets) {
    for (const dir of [-1, 1]) {
      for (const sign of [-1, 1]) {
        for (const dir2 of [-1, 1]) {
          for (let i = 1; i < 8; i++) {
            const location = {x: position.x, y: position.y, z: position.z}
            location[a] += (dir * i) /8;
            location[b] += (dir2 * i) / 8;
            location[c] += (sign * i) / 8;
            location.y += 0.01;

            const piece = isPieceAt(location);

            if (piece == ownColor) break;

            placeHelper(scene, location, new THREE.Color(0xffff00), 1/32);

            if (piece) break;
          }
        }
      }
    }
  }
}

//* Piece helper generation

export function generateBishopHelpers(scene, bishop) {
  const position = bishop.getWorldPosition(new THREE.Vector3());

  planarDiagonals(scene, position, bishop.userData.color);
  spatialDiagonals(scene, position, bishop.userData.color);

  clipHelpers(scene);
}

export function generateRookHelpers(scene, rook) {
  const position = rook.getWorldPosition(new THREE.Vector3());

  straightLines(scene, position, rook.userData.color);

  clipHelpers(scene);
}

export function generateQueenHelpers(scene, queen) {
  const position = queen.getWorldPosition(new THREE.Vector3());

  straightLines(scene, position, queen.userData.color);

  planarDiagonals(scene, position, queen.userData.color);

  spatialDiagonals(scene, position, queen.userData.color);

  clipHelpers(scene);
}

export function generateKingHelpers(scene, queen) {
  const position = queen.getWorldPosition(new THREE.Vector3());

  // straight lines
  for (const axis of ['x', 'y', 'z']) {

    for (let i = -1; i < 2; i++) {
      if (i == 0) continue;

      const location = {x: position.x, y: position.y, z: position.z}
      location[axis] += i/8;
      location.y += 0.01;

      placeHelper(scene, location, new THREE.Color(0x00ff00), 1/32);
    }
  }

  // planar diagonals
  const pairs = [['x', 'y'], ['x', 'z'], ['y', 'z']];

  for (const [a, b] of pairs) {
    for (let i = -1; i < 2; i++) {
      if (i == 0) continue;

      for (const sign of [-1, 1]) {
        const location = {x: position.x, y: position.y, z: position.z}
        location[a] += i / 8;
        location[b] += (sign * i) / 8;
        location.y += 0.01;

        placeHelper(scene, location, new THREE.Color(0xff00ff), 1/48);
      }
    }
  }

  // spatial diagonals
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) {
    placeHelper(scene,
      { x: position.x + dx/8, y: position.y + dy/8 + 0.01, z: position.z + dz/8 },
      new THREE.Color(0x0000ff), 1/32);
  }

  clipHelpers(scene);
}