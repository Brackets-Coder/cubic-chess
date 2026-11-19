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
  const pieces = [];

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

  for (let i = 1; i < 9; i++) addPawn(pawn, i, scene, pieces, "pawnLight");

  //* Pawns Dark
  pawn.traverse((child) => {
    if (child.isMesh) child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
  });
  
  pawn.position.x = 0.5 - 1 / 16;
  pawn.position.y = 0.5 - 3 / 16;
  pawn.position.z = (0.5 - (1 / 8)) - 1 / 16;

  for (let i = 1; i < 9; i++) addPawn(pawn, i, scene, pieces, "pawnDark");

  //* Core pieces

  //* Kings

  const king = await loader.loadAsync( 'resources/meshes/king.obj' );
  king.position.x = 0.5 - (1 / 16) - (4 / 8);
  king.scale.set(0.1, 0.1, 0.1);

  const kingLight = king.clone();
  kingLight.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial();
      child.userData.orgMat = child.material;
      child.userData.type = "kingLight";
      pieces.push(child);
    }
  });

  kingLight.position.y = -0.5 + 1 / 16;
  kingLight.position.z = -0.5 + 1 / 16;
  scene.add(kingLight);

  const kingDark = king.clone();

  kingDark.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
      child.userData.orgMat = child.material;
      child.userData.type = "kingDark";
      pieces.push(child);
    }
  });

  kingDark.position.y = 0.5 - 1 / 16;
  kingDark.position.z = 0.5 - 1 / 16;
  scene.add(kingDark);
  
  //* Queens

  const queen = await loader.loadAsync( 'resources/meshes/queen.obj' ); 
  queen.position.x = 0.5 - (1 / 16) - (3 / 8);
  queen.scale.set(0.1, 0.1, 0.1);

  const queenLight = queen.clone();
  queenLight.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial();
      child.userData.orgMat = child.material;
      child.userData.type = "queenLight";
      pieces.push(child);
    }
  });

  queenLight.position.y = -0.5 + 1 / 16;
  queenLight.position.z = -0.5 + 1 / 16;
  scene.add(queenLight);

  const queenDark = queen.clone();

  queenDark.traverse((child) => {
    if (child.isMesh) {
      child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
      child.userData.orgMat = child.material;
      child.userData.type = "queenDark";
      pieces.push(child);
    }
  });

  queenDark.position.y = 0.5 - 1 / 16;
  queenDark.position.z = 0.5 - 1 / 16;
  scene.add(queenDark);

  // Knights
  
  // Bishops

  // Rooks

  return pieces;
}