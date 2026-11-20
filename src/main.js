import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generateBoard } from '/src/generate-board.js';

//* Setup

const playerSideLight = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 90, window.innerWidth / window.innerHeight, 0.001, 1000 );

scene.background = new THREE.Color(0x222222)

const renderer = new THREE.WebGPURenderer({ antialias: true }); 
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

//* Controls

const controls = new OrbitControls( camera, renderer.domElement );
camera.position.set(0, 0, -1.25);
controls.enableDamping = true;
controls.enablePan = false;
controls.maxDistance = 1.25;
controls.minDistance = 0.75;

//* Picking pieces
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hovered = null;
const hoverMaterial = new THREE.MeshStandardMaterial({ color: new THREE.Color(0x00ff00) })

//* Render

window.addEventListener("resize", onWindowResize);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize( window.innerWidth, window.innerHeight );
}

window.addEventListener("pointermove", (e) => {
  mouse.x = (e.clientX / innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / innerHeight) * 2 + 1;
});

renderer.setAnimationLoop( animate );

function animate() {
  raycaster.setFromCamera(mouse, camera);
  const hit = raycaster.intersectObjects(playerSideLight ? piecesLight : piecesDark, false)[0]?.object ?? null;

  if (hit !== hovered) {
    if (hovered) hovered.material = hovered.userData.orgMat;
    if (hit) hit.material = hoverMaterial;
    hovered = hit;
  }

  controls.update();
  renderer.render(scene, camera);
}