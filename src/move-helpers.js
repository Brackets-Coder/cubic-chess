// Generate visual helpers to show where the selected piece can move.
import * as THREE from 'three/webgpu';
import { pieces } from './generate-board.js';

export let helpers = [];

const geometry = new THREE.SphereGeometry(1/32)

function placeHelper(scene, {x, y, z}, color) {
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

export function isPieceAt({x, y, z}) {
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

export function getPieceAt({x, y, z}) {
  const p = new THREE.Vector3(x, y, z);
  for (const color of ['light', 'dark']) {
    for (const piece of pieces[color]) {
      if (piece.getWorldPosition(new THREE.Vector3()).distanceTo(p) <= 1/16) {
        return piece;
      }
    }
  }
  
  return null;
}

function clipHelpers(scene) {
  helpers = helpers.filter((e) => {
    const p = e.getWorldPosition(new THREE.Vector3());
    const inside = Math.abs(p.x) <= 0.5 && Math.abs(p.y) <= 0.5 && Math.abs(p.z) <= 0.5;

    if (!inside) scene.remove(e);
    return inside;
  });
}

function straightLines(scene, position, ownColor, iterations) {
  // straight lines
  for (const axis of ['x', 'y', 'z']) {
    for (const dir of [-1, 1]) {
      for (let i = 1; i < iterations; i++) {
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

function planarDiagonals(scene, position, ownColor, iterations) {
  // planar diagonals
  const pairs = [['x', 'y'], ['x', 'z'], ['y', 'z']];

  for (const [a, b] of pairs) {
    for (const dir of [-1, 1]) for (const sign of [-1, 1]) {
      for (let i = 1; i < iterations; i++) {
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

function spatialDiagonals(scene, position, ownColor, iterations) {
  // spatial diagonals

  for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const dz of [-1, 1]) {
    for (let i = 1; i < iterations; i++) {
      const location = {
        x: position.x + (dx * i) / 8, 
        y: position.y + (dy * i) / 8 + 0.01, 
        z: position.z + (dz * i) / 8,
      }

      const piece = isPieceAt(location);
      if (piece == ownColor) break;

      placeHelper(scene, location, new THREE.Color(0xffff00), 1/32);
      if (piece) break;
    }
  }
}

//* Piece helper generation
export function generatePawnHelpers(scene, pawn) {
  const position = pawn.getWorldPosition(new THREE.Vector3());
  const dir = pawn.userData.color == 'light' ? 1 : -1;

  // forward move
  for (let i = -1; i < 2; i++) {
    const location = {
      x: position.x,
      y: position.y + ( i / 8 ) + 0.01,
      z: position.z + ( dir / 8 ),
    }

    // capturing is unavailable in the immediate front 3 cells
    const piece = isPieceAt(location);
    if (!piece) placeHelper(scene, location, new THREE.Color(0x00ff00));
  }

  // Check the 6 cells diagonal front of the pawn for captures
  for (const dx of [-1, 1]) for (const dy of [-1, 0, 1]) {
    const location = {
      x: position.x + (dx / 8),
      y: position.y + (dy / 8) + 0.01,
      z: position.z + (dir / 8),
    };

    const piece = isPieceAt(location);

    if (piece && piece != pawn.userData.color) {
      placeHelper(scene, location, new THREE.Color(0x00ff00));
    }
  }

  clipHelpers(scene);

  if (pawn.userData.hasMoved) return;

  let location = {
    x: position.x,
    y: position.y + 0.01,
    z: position.z + ( dir * 2 / 8 ),
  }
  placeHelper(scene, location, new THREE.Color(0x00ff00));

  location.y += dir * ( 2 / 8 );
  placeHelper(scene, location, new THREE.Color(0x00ff00));
}

export function generateRookHelpers(scene, rook) {
  const position = rook.getWorldPosition(new THREE.Vector3());

  straightLines(scene, position, rook.userData.color, 8);

  clipHelpers(scene);
}

export function generateKnightHelpers(scene, knight) {
  const position = knight.getWorldPosition(new THREE.Vector3());

  for (const [dx, dy, dz] of [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 1, 0],
    [2, 0, 1]
  ]) {

    for (const signA of [-1, 1]) {
      for (const signB of [1, -1]) {
        const location = {
          x: position.x + (signA * dx / 8),
          y: position.y + (signB * dy / 8) + 0.01,
          z: position.z + ((dx === 0 ? signA : signB) * dz / 8),
        }

        const piece = isPieceAt(location);

        if (piece == knight.userData.color) break;

        placeHelper(scene, location, new THREE.Color(0x00ff00), 1/32);
      }
    }

  }

  clipHelpers(scene);
}

export function generateBishopHelpers(scene, bishop) {
  const position = bishop.getWorldPosition(new THREE.Vector3());

  planarDiagonals(scene, position, bishop.userData.color, 8);
  spatialDiagonals(scene, position, bishop.userData.color, 8);

  clipHelpers(scene);
}

export function generateQueenHelpers(scene, queen) {
  const position = queen.getWorldPosition(new THREE.Vector3());

  straightLines(scene, position, queen.userData.color, 8);

  planarDiagonals(scene, position, queen.userData.color, 8);

  spatialDiagonals(scene, position, queen.userData.color, 8);

  clipHelpers(scene);
}

export function generateKingHelpers(scene, queen) {
  const position = queen.getWorldPosition(new THREE.Vector3());

  straightLines(scene, position, queen.userData.color, 2);

  planarDiagonals(scene, position, queen.userData.color, 2);

  spatialDiagonals(scene, position, queen.userData.color, 2);

  clipHelpers(scene);
}