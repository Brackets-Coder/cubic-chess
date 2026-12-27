import * as THREE from 'three/webgpu';
import { scene, logo, controls, setGameMode } from './main.js';
import { initOnline, joinOnline } from './connection-manager.js';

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

function createPrivateMatch() {
  document.getElementById('menu-container').style.display = 'none';
  setGameMode('online');
  isMenu = false;

  scene.remove(logo);

  initOnline();

  // TODO: show "waiting for player" message

  setControls();
}

document.getElementById('play-button').addEventListener('click', playMenu);
document.getElementById('play-local').addEventListener('click', playLocal);
document.getElementById('play-back').addEventListener('click', playBack);
document.getElementById('create-private').addEventListener('click', createPrivateMatch);
document.getElementById('join-code').addEventListener('click', joinOnline);


// if there are valid URL parameters, attempt to join

const url = new URLSearchParams(window.location.search);
const joinId = url.get('join');

if (joinId) {
  joinOnline();
}