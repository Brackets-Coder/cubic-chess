import * as THREE from 'three/webgpu';
import { scene, logo, controls, setGameMode } from './main.js';

export let isMenu = true;

function setControls() {
  controls.autoRotate = false;
  controls.enableRotate = true;
  controls.enableDamping = true;
  controls.object.position.set(0, 0.25, -1.25);
}

function playMenu() {
  document.getElementById('main-menu').style.display = 'none';
  document.getElementById('play-container').style.display = 'block';
}

function playLocal() {
  document.getElementById('menu-container').style.display = 'none';
  setGameMode('local');
  isMenu = false;

  scene.remove(logo);

  setControls();
}

function playBack() {
  document.getElementById('play-container').style.display = 'none';
  document.getElementById('main-menu').style.display = 'block';
}

document.getElementById('play-button').addEventListener('click', playMenu);
document.getElementById('play-local').addEventListener('click', playLocal);
document.getElementById('play-back').addEventListener('click', playBack);