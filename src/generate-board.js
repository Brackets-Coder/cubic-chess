import * as THREE from 'three/webgpu';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

const GRID_DIVISIONS = 8;
const SQUARE = 1 / GRID_DIVISIONS;

export let lattice = []

// File (column) index 0..7 -> x position. Matches the original offsets.
const fileX = (f) => 0.5 - 1 / 16 - f * SQUARE;

// Per-side placement and color. Values preserved from the original.
const SIDES = {
  light: {
    color: null, // default MeshStandardMaterial (white)
    backY: -0.5 + 1 / 16 - 0.01,
    backZ: -0.5 + 1 / 16,
    pawnY: -0.5 + 3 / 16 - 0.01,
    pawnZ: -0.5 + 1 / 8 + 1 / 16,
  },
  dark: {
    color: 0x40260d,
    backY: 0.5 - 1 / 16 - 0.01,
    backZ: 0.5 - 1 / 16,
    pawnY: 0.5 - 3 / 16 -0.01,
    pawnZ: 0.5 - 1 / 8 - 1 / 16,
  },
};

// Back-rank pieces: type -> file indices.
const BACK_RANK = {
  rook: [0, 7],
  knight: [1, 6],
  bishop: [2, 5],
  queen: [3],
  king: [4],
};

export function addLattice(scene, color) {
  for (let i = 0; i <= GRID_DIVISIONS; i++) {
    // Stacked along Y
    const gy = new THREE.GridHelper(1, GRID_DIVISIONS, color, color);
    gy.position.setY(-0.5 + i * SQUARE);
    scene.add(gy);

    lattice.push(gy);

    // Stacked along X
    const gx = new THREE.GridHelper(1, GRID_DIVISIONS, color, color);
    gx.rotation.set(0, 0, Math.PI / 2);
    gx.position.setX(-0.5 + i * SQUARE);
    scene.add(gx);

    lattice.push(gx);
  }
}

function spawn(template, id, material, type, color, x, y, z, scene, bucket, rotY = 0) {
  const obj = template.clone();
  obj.position.set(x, y, z);
  obj.rotation.y = rotY;
  obj.traverse((child) => {
    if (!child.isMesh) return;
    child.material = material;
    child.userData.orgMat = material;
    child.userData.type = type;
    child.userData.id = id;
    child.userData.color = color;
    bucket.push(child);
  });
  scene.add(obj);
}

export let pieces = { light: [], dark: [] };
export let models = [];

export async function generateBoard(scene) {
  addLattice(scene, new THREE.Color(0x555555));

  const loader = new OBJLoader();
  const types = ['pawn', ...Object.keys(BACK_RANK)];
  models = Object.fromEntries(
    await Promise.all(
      types.map(async (t) => [t, await loader.loadAsync(`resources/meshes/${t}.obj`)])
    )
  );

  pieces = { light: [], dark: [] };

  let i = 0;

  for (const [side, cfg] of Object.entries(SIDES)) {
    const material = new THREE.MeshStandardMaterial(
      cfg.color === null ? {} : { color: new THREE.Color(cfg.color) }
    );
    const bucket = pieces[side];

    for (let f = 0; f < GRID_DIVISIONS; f++) {
      spawn(models.pawn, i, material, 'pawn', side, fileX(f), cfg.pawnY, cfg.pawnZ, scene, bucket);
      i++;
    }

    for (const [type, files] of Object.entries(BACK_RANK)) {
      for (const f of files) {
        const rotY = (type == 'bishop' && side == 'light') ? Math.PI : 0;
        spawn(models[type], i, material, type, side, fileX(f), cfg.backY, cfg.backZ, scene, bucket, rotY);
        i++;
      }
    }
  }

  return { piecesLight: pieces.light, piecesDark: pieces.dark };
}