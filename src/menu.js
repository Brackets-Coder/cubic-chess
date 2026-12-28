import * as THREE from 'three/webgpu';
import { scene, logo, controls, setGameMode } from './main.js';
import { initOnline, joinOnline } from './connection-manager.js';

export let isMenu = true;

function setControls(side) {
  controls.autoRotate = false;
  controls.enableRotate = true;
  controls.enableDamping = true;
  controls.object.position.set(0, 0.25, -1.25 * side);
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

  setControls(1);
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

  document.getElementById("online-status-message").style.display = 'block';

  setControls(1);
}

document.getElementById('play-button').addEventListener('click', playMenu);
document.getElementById('play-local').addEventListener('click', playLocal);
document.getElementById('play-back').addEventListener('click', playBack);

document.getElementById('create-private').addEventListener('click', createPrivateMatch);
document.getElementById('join-code').addEventListener('click', () => {
  
  document.getElementById('menu-container').style.display = 'none';
  setGameMode('online');
  isMenu = false;

  scene.remove(logo);
  
  joinOnline();

  setControls(-1);
});

export function joinFromURL() {
  const url = new URLSearchParams(window.location.search);
  const joinId = url.get('join');

  if (joinId) {

    document.getElementById('menu-container').style.display = 'none';
    setGameMode('online');
    isMenu = false;

    scene.remove(logo);

    joinOnline();

    setControls(-1);
  }
}