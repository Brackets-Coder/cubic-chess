import * as THREE from 'three/webgpu';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'

function addPawn(template, i, scene, pieces, type) {
  const p = template.clone();
  p.position.x = (0.5 - i / 8) + (1 / 16);
  p.traverse((child) => {
    if (child.isMesh) {
      child.userData = {
        orgMat: child.material,
        type: type
      };

      pieces.push(child);
    }
  });
  scene.add(p);
}

export async function generateBoard(scene) {
  const piecesLight = [];
  const piecesDark = []

  //* Lattice vertical
  for (let i = 0; i < 9; i++) {
    const grid = new THREE.GridHelper(1, 8);
    grid.position.setY(-0.5 + (i / 8));
    scene.add(grid);
  }

  //* Lattice horizontal
  for (let i = 0; i < 9; i++) {
    const grid = new THREE.GridHelper(1, 8);
    grid.rotation.set(0, 0, Math.PI / 2);
    grid.position.setX(-0.5 + (i / 8));
    scene.add(grid);
  }

  const loader = new OBJLoader();

  //* Pawns Light
  let pawn = await loader.loadAsync( 'resources/meshes/pawn.obj' );
  pawn.traverse((child) => {
    if (child.isMesh) child.material = new THREE.MeshStandardMaterial();
  });

  pawn.position.x = 0.5 - 1 / 16;
  pawn.position.y = -0.5 + 3 / 16;
  pawn.position.z = (-0.5 + (1 / 8)) + 1 / 16;

  for (let i = 1; i < 9; i++) addPawn(pawn, i, scene, piecesLight, "pawnLight");

  //* Pawns Dark
  pawn.traverse((child) => {
    if (child.isMesh) child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
  });
  
  pawn.position.x = 0.5 - 1 / 16;
  pawn.position.y = 0.5 - 3 / 16;
  pawn.position.z = (0.5 - (1 / 8)) - 1 / 16;

  for (let i = 1; i < 9; i++) addPawn(pawn, i, scene, piecesDark, "pawnDark");

  //* Core pieces

  //* Kings

  const king = await loader.loadAsync( 'resources/meshes/king.obj' );
  king.position.x = 0.5 - (1 / 16) - (4 / 8);

  const kingLight = king.clone();
  kingLight.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial();
      child.userData.orgMat = child.material;
      child.userData.type = "kingLight";
      piecesLight.push(child);
    }
  });

  kingLight.position.y = -0.5 + 1 / 16 - 0.01;
  kingLight.position.z = -0.5 + 1 / 16;
  scene.add(kingLight);

  const kingDark = king.clone();

  kingDark.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
      child.userData.orgMat = child.material;
      child.userData.type = "kingDark";
      piecesDark.push(child);
    }
  });

  kingDark.position.y = 0.5 - 1 / 16 - 0.01;
  kingDark.position.z = 0.5 - 1 / 16;
  scene.add(kingDark);
  
  //* Queens

  const queen = await loader.loadAsync( 'resources/meshes/queen.obj' ); 
  queen.position.x = 0.5 - (1 / 16) - (3 / 8);

  const queenLight = queen.clone();
  queenLight.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial();
      child.userData.orgMat = child.material;
      child.userData.type = "queenLight";
      piecesLight.push(child);
    }
  });

  queenLight.position.y = -0.5 + 1 / 16 - 0.01;
  queenLight.position.z = -0.5 + 1 / 16;
  scene.add(queenLight);

  const queenDark = queen.clone();

  queenDark.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
      child.userData.orgMat = child.material;
      child.userData.type = "queenDark";
      piecesDark.push(child);
    }
  });

  queenDark.position.y = 0.5 - 1 / 16 - 0.01;
  queenDark.position.z = 0.5 - 1 / 16;
  scene.add(queenDark);

  // Knights
  
  // Bishops

  // Rooks

  return { piecesLight, piecesDark };
}