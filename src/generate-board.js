import * as THREE from 'three/webgpu';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';

const GRID_DIVISIONS = 8;
const SQUARE = 1 / GRID_DIVISIONS;

// File (column) index 0..7 -> x position. Matches the original offsets.
const fileX = (f) => 0.5 - 1 / 16 - f * SQUARE;

// Per-side placement, color, and facing (rotation around Y).
const SIDES = {
  light: {
    color: null, // default MeshStandardMaterial (white)
    facing: Math.PI,
    backY: -0.5 + 1 / 16 - 0.01,
    backZ: -0.5 + 1 / 16,
    pawnY: -0.5 + 1 / 8,
    pawnZ: -0.5 + 1 / 8 + 1 / 16,
  },
  dark: {
    color: 0x222222,
    facing: 0,
    backY: 0.5 - 1 / 16 - 0.01,
    backZ: 0.5 - 1 / 16,
    pawnY: 0.5 - 2 / 8,
    pawnZ: 0.5 - 1 / 8 - 1 / 16,
  },
};

// Back-rank pieces: type -> file indices. Add knight once its mesh exists.
const BACK_RANK = {
  rook: [0, 7],
  // knight: [1, 6],
  bishop: [2, 5],
  queen: [3],
  king: [4],
};

function addLattice(scene) {
  for (let i = 0; i <= GRID_DIVISIONS; i++) {
    const gy = new THREE.GridHelper(1, GRID_DIVISIONS);
    gy.position.setY(-0.5 + i * SQUARE);
    scene.add(gy);

    const gx = new THREE.GridHelper(1, GRID_DIVISIONS);
    gx.rotation.set(0, 0, Math.PI / 2);
    gx.position.setX(-0.5 + i * SQUARE);
    scene.add(gx);
  }
}

// yOffset: local vertical correction. facing: rotation around the piece's own Y axis.
function spawn(template, material, type, x, y, z, scene, bucket, facing = 0, yOffset = 0) {
  const obj = template.clone();
  obj.position.y = yOffset;

  const group = new THREE.Group();
  group.add(obj);
  group.position.set(x, y, z);
  group.rotation.y = facing;

  obj.traverse((child) => {
    if (!child.isMesh) return;
    child.material = material;
    child.userData.orgMat = material;
    child.userData.type = type;
    bucket.push(child);
  });
  scene.add(group);
}

export async function generateBoard(scene) {
  addLattice(scene);

  const loader = new OBJLoader();
  const types = ['pawn', ...Object.keys(BACK_RANK)];
  const models = Object.fromEntries(
    await Promise.all(
      types.map(async (t) => [t, await loader.loadAsync(`resources/meshes/${t}.obj`)])
    )
  );

  // Measure each mesh's lowest point and line every back-rank piece up with the rook's base.
  const minY = {};
  for (const t of types) {
    minY[t] = new THREE.Box3().setFromObject(models[t]).min.y;
    console.log(t, 'minY', minY[t]);
  }
  const yOffset = {};
  for (const t of Object.keys(BACK_RANK)) {
    yOffset[t] = minY.rook - minY[t];
  }

  const pieces = { light: [], dark: [] };

  for (const [side, cfg] of Object.entries(SIDES)) {
    const material = new THREE.MeshStandardMaterial(
      cfg.color === null ? {} : { color: new THREE.Color(cfg.color) }
    );
    const bucket = pieces[side];

    for (let f = 0; f < GRID_DIVISIONS; f++) {
      spawn(models.pawn, material, 'pawn', fileX(f), cfg.pawnY, cfg.pawnZ, scene, bucket, cfg.facing);
    }

    for (const [type, files] of Object.entries(BACK_RANK)) {
      for (const f of files) {
        spawn(
          models[type], material, type,
          fileX(f), cfg.backY, cfg.backZ,
          scene, bucket, cfg.facing, yOffset[type]
        );
      }
    }
  }

  return { piecesLight: pieces.light, piecesDark: pieces.dark };
}