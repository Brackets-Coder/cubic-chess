import * as THREE from 'three/webgpu';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { generateBoard } from '/src/generate-board.js';

//* Setup

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera( 90, window.innerWidth / window.innerHeight, 0.001, 1000 );

scene.background = new THREE.Color(0x000000)

const renderer = new THREE.WebGPURenderer({ antialias: true }); 
renderer.setPixelRatio( window.devicePixelRatio );
renderer.setAnimationLoop( animate );
renderer.setSize( window.innerWidth, window.innerHeight );
renderer.shadowMap.enabled = false;
document.body.appendChild(renderer.domElement)

//* Scene

const light = new THREE.DirectionalLight();
light.intensity = 2;
light.position.set(-5, 3, -6);
scene.add(light);

const ambient = new THREE.AmbientLight();
ambient.intensity = 1;
scene.add(ambient);

generateBoard(scene);

console.log(scene.children)

//* Controls

const controls = new OrbitControls( camera, renderer.domElement );
camera.position.set(0, 0, -1.5);
controls.enableDamping = true;
controls.enablePan = false;
controls.maxDistance = 1.5;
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