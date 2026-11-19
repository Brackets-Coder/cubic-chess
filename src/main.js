import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

//* Setup

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 90, window.innerWidth / window.innerHeight, 0.1, 1000 );

scene.background = new THREE.Color(0x000000)

const renderer = new THREE.WebGPURenderer({ antialias: true }); 
renderer.setPixelRatio( window.devicePixelRatio );
renderer.setAnimationLoop( animate );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = false;
document.body.appendChild(renderer.domElement)

//* Scene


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

//* Controls
const controls = new OrbitControls( camera, renderer.domElement );
camera.position.set(0, 0, -1.5);
controls.enableDamping = true;
controls.maxDistance = 2
controls.minDistance = 1;

//* Render

window.addEventListener("resize", onWindowResize);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize( window.innerWidth, window.innerHeight );
}

function animate() {
  controls.update();
  renderer.render( scene, camera )
}