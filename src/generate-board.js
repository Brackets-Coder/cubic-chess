import * as THREE from 'three/webgpu';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js'

export async function generateBoard(scene) {
  // Lattice vertical
  for (let i = 0; i < 9; i++) {
    const grid = new THREE.GridHelper(1, 8);
    grid.position.setY(-0.5 + (i / 8));
    scene.add(grid);
  }

  // Lattice horizontal
  for (let i = 0; i < 9; i++) {
    const grid = new THREE.GridHelper(1, 8);
    grid.rotation.set(0, 0, Math.PI / 2);
    grid.position.setX(-0.5 + (i / 8));
    scene.add(grid);
  }

  const loader = new OBJLoader();

  // Pawns White
  let pawn = await loader.loadAsync( 'resources/meshes/pawn.obj' );
  pawn.traverse((child) => {
    if (child.isMesh) child.material = new THREE.MeshStandardMaterial();
  });

  pawn.position.x = 0.5 - 1 / 16;
  pawn.position.y = -0.5 + 3 / 16;
  pawn.position.z = (-0.5 + (1 / 8)) + 1 / 16;

  for (let i = 1; i < 9; i++) {
    const p = pawn.clone();
    p.position.x = (0.5 - i / 8) + (1 / 16)
    scene.add(p);
  }

  // Pawns Dark
  pawn.traverse((child) => {
    if (child.isMesh) child.material = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x222222) });
  });
  
  pawn.position.x = 0.5 - 1 / 16;
  pawn.position.y = 0.5 - 3 / 16;
  pawn.position.z = (0.5 - (1 / 8)) - 1 / 16;

  for (let i = 1; i < 9; i++) {
    const p = pawn.clone();
    p.position.x = (0.5 - i / 8) + (1 / 16)
    scene.add(p);
  }
}