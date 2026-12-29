import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generateBoard, lattice, addLattice, pieces } from './generate-board.js';
import { OBJLoader }  from 'three/addons/loaders/OBJLoader.js';
import * as MoveHelpers from './move-helpers.js';
import { isMenu, joinFromURL } from './menu.js';
import { active_players, constructData, player_count, sendData } from './connection-manager.js';

//* Setup

/*
 * Available game modes:
 * local: two-person game on the same device.
 * local-bot: person vs. computer. Currently unavailable.
 * online: P2P online.
 */

let GAME_MODE = 'dev';
window.GAME_MODE = GAME_MODE;

// TODO: when game mode is 'online', wait until player joins before enabling piece movement.

export function setGameMode(mode) {
  GAME_MODE = mode;
}

let dimGrid = false;

let playerSideLight = true;

export function setPlayerSideLight(bool) {
  playerSideLight = bool;
}

export const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 90, window.innerWidth / window.innerHeight, 0.001, 1000 );

scene.background = new THREE.Color(0x222222)

const renderer = new THREE.WebGPURenderer({ antialias: true, logarithmicDepthBuffer: true }); 
renderer.setPixelRatio( window.devicePixelRatio );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = false;
document.body.appendChild(renderer.domElement);

//* Scene

const light = new THREE.DirectionalLight();
light.intensity = 2;
light.position.set(-5, 3, -6);
scene.add(light);

const ambient = new THREE.AmbientLight();
ambient.intensity = 1;
scene.add(ambient);

const { piecesLight, piecesDark } = await generateBoard(scene);

//* Menu Logo

const loader = new OBJLoader();
export const logo = await loader.loadAsync('resources/meshes/logo.obj');
logo.traverse((child) => {
  if (child.isMesh) {
    child.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff), depthWrite: false, depthTest: false });
  }
});
logo.renderOrder = 999;
logo.scale.set(0.25, 0.25, 0.25);
logo.position.setY(1/3);
scene.add(logo);

//* Controls

export const controls = new OrbitControls( camera, renderer.domElement );
camera.position.set(0, 0.25, -1.25);
controls.enableDamping = !isMenu;
controls.enablePan = false;
controls.maxDistance = 1.25;
controls.minDistance = 1;
controls.autoRotate = isMenu;
controls.enableRotate = !isMenu;
controls.autoRotateSpeed = 0.5;

//* Picking pieces
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const selectedMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x00ff00) });
let selected = null;
let hoveredHelper = null;

const helperFunctions = {
  "pawn": "generatePawnHelpers",
  "rook": "generateRookHelpers",
  "knight": "generateKnightHelpers",
  "bishop": "generateBishopHelpers",
  "queen": "generateQueenHelpers",
  "king": "generateKingHelpers",
}

//* Render

window.addEventListener("resize", onWindowResize);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize( window.innerWidth, window.innerHeight );
}

function toggleSelected(mesh) {
  // when the object clicked is already selected, deselect it
  MoveHelpers.clearHelpers(scene);

  if (mesh && mesh == selected) {
    mesh.material = mesh.userData.orgMat;
    selected = null;
    return;
  }

  if (selected) selected.material = selected.userData.orgMat;
  if (mesh) mesh.material = selectedMaterial;
  selected = mesh;

  if (!selected) return;

  // generate the move helpers for the selected piece
  MoveHelpers[helperFunctions[selected.userData.type]](scene, selected);
}

function promotePawn(pawn) {
  const modal = document.getElementById('promote-pawn-modal');
  modal.showModal();

  document.getElementsByName('promote-pawn-button').forEach(button => {
    button.onclick = async () => {
      modal.close();

      const type = button.id.split('promote-pawn-')[1];
      const { color, id, orgMat } = pawn.userData;
      const piece = await new OBJLoader().loadAsync(`resources/meshes/${type}.obj`);

      pawn.getWorldPosition(piece.position);
      if (type === 'bishop' && color === 'light') piece.rotation.y = Math.PI;

      pawn.removeFromParent();
      pieces[color].splice(pieces[color].indexOf(pawn), 1);

      piece.traverse(child => {
        if (!child.isMesh) return;
        child.material = orgMat;
        child.userData = { orgMat, type, color, id };
        pieces[color].push(child);
      });

      scene.add(piece);
    };
  });
}

let pointerDown = {x: 0, y: 0};

window.addEventListener("keyup", (e) => {
  if (e.key == ' ') {
    dimGrid = !dimGrid;

    lattice.forEach(e => {
      scene.remove(e);
    });

    addLattice(scene, dimGrid ? new THREE.Color(0x222222) : new THREE.Color(0x555555));
  }
});

window.addEventListener("pointermove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
});

window.addEventListener("pointerdown", (e) => {
  pointerDown.x = e.clientX;
  pointerDown.y = e.clientY;
});

window.addEventListener("pointerup", (e) => {
  if (isMenu) return;
  
  if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 5) return;

  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;

  // check to see if a move helper was clicked.

  let hit = raycaster.intersectObjects(MoveHelpers.helpers, false)[0]?.object ?? null;
  
  if (hit) {
    const target = hit.getWorldPosition(new THREE.Vector3());
    
    // Capture the piece before moving the turn to prevent piece overlap.
    let captured;
    if (MoveHelpers.isPieceAt(target)) {
      captured = MoveHelpers.getPieceAt(target);

      if (captured) {
        captured.parent.remove(captured);
        const pieces = captured.userData.color === 'light' ? piecesLight : piecesDark;
        pieces.splice(pieces.indexOf(captured), 1);
      }
    }

    selected.parent.worldToLocal(target);
    selected.position.copy(target);
    selected.position.y -= 0.01;

    if (selected.userData.type == 'pawn') {
      selected.userData.hasMoved = true;
      
      //* Handle pawn promotion if it reached the other side.
      const dir = selected.userData.color == 'light' ? 1 : -1;
      const z = selected.getWorldPosition(new THREE.Vector3()).z;

      if (Math.abs(z * dir - 0.45) < 1/16) {
        promotePawn(selected);
      }
    }

    //* In local gamemode, change the player side for turns.
    if (GAME_MODE == 'local') playerSideLight = !playerSideLight; 

    if (GAME_MODE == 'online') sendData(constructData(selected.userData.id, target, captured?.userData.id));

    toggleSelected(selected);
    return;
  }

  // Check to see if a piece was clicked. 
  // In online mode, only allow piece selection when all players are active.
  if (GAME_MODE == 'online' && (active_players != player_count)) return;

  raycaster.setFromCamera(mouse, camera);
  hit = raycaster.intersectObjects(playerSideLight ? piecesLight : piecesDark, false)[0]?.object ?? null;

  if (hit) {
    toggleSelected(hit);
    return;
  };

  // if nothing was clicked, deselect the currently selected piece
  if (selected) {
    toggleSelected(selected);
  } else {
    toggleSelected(null);
  }
});

window.addEventListener('recieveddata', ({ detail }) => {
  console.log("recieved: ", detail);
  const pieces = playerSideLight ? piecesDark : piecesLight;
  pieces.find(p => p.userData.id == detail.pieceID)?.position.copy(detail.position);

  if (detail.captured) {
    const pieces = playerSideLight ? piecesLight : piecesDark;
    const index = pieces.findIndex(p => p.userData.id == detail.captured);

    if (index != -1) {
      pieces[index].removeFromParent();
      pieces.splice(index, 1);
    }
  }
  
});

renderer.setAnimationLoop( animate );

function animate() {

  raycaster.setFromCamera(mouse, camera);
  let hit = raycaster.intersectObjects(MoveHelpers.helpers, false)[0]?.object ?? null;

  if (hit !== hoveredHelper) {
    if (hoveredHelper) hoveredHelper.material.opacity = 0.25;
    if (hit) hit.material.opacity = 1;
    hoveredHelper = hit;
  }

  if (isMenu && logo) {
    logo.lookAt(camera.position);
    logo.rotateX(Math.PI / 2);

    logo.rotateX(Math.sin(Date.now() / 1000) * 0.1);
    logo.rotateY(Math.sin(Date.now() / 1000 + 2000) * 0.01);
    logo.rotateZ(Math.sin(Date.now() / 1000 + 1000) * 0.01);
  }

  controls.update();
  renderer.render(scene, camera);
}

//* Check if there is a join link

joinFromURL();