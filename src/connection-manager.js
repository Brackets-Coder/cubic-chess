import { Peer } from 'peerjs';

let peer, conn;

export function initOnline() {
  peer = new Peer();

  peer.on('open', id => {
    const url = new URL(window.location.href);
    url.searchParams.set('join', id);

    document.getElementById('invite-code').value = url.toString();

    document.getElementById('invite-modal').showModal();

    //* The host manages the connection.
    peer.on('connection', c => {
      conn = c;
    });

  });
  peer.on('error', err => console.error(err));
}

function makeConnection(peer, id) {
  conn = peer.connect(id);
}

export function joinOnline() {
  const urlParams = new URLSearchParams(window.location.search);
  const joinId = urlParams.get('join');
  
  if (joinId) {
    //* Automatically attempt to join when the URL parameter is available.
    peer = new Peer();

    peer.on('open', () => {
      makeConnection(peer, joinId);
    });
    peer.on('error', err => {
      console.error(err);
      alert('Error: Failed to join online game.')
    });

    return;
  }

  //* Otherwise, show dialog for manual code entering.

  console.log("join");
  document.getElementById('join-modal').showModal();
  document.getElementById('join-game-button').addEventListener("click", joinGameManually);
}

function joinGameManually() {
  const joinId = document.getElementById('join-code-input').value.trim();
  if (joinId.startsWith('http')) joinId = new URL(joinId).searchParams.get('join').trim();

  if (joinId) {
    peer = new Peer();

    peer.on('open', () => {
      makeConnection(peer, joinId);
    });

    peer.on('error', err => console.log(err));
  }
}

async function copyInviteCode() {
  const inviteCodeInput = document.getElementById('invite-code');
  inviteCodeInput.select();
  await navigator.clipboard.writeText(inviteCodeInput.value);
  const clipboardIcon = document.getElementById('clipboard-icon');
  clipboardIcon.classList.remove('bi-clipboard');
  clipboardIcon.classList.add('bi-clipboard-check');
  document.getElementById('copy-invite-code').disabled = true;
}

export function sendData(data) {
  if (conn?.open) conn.send(data);
}

document.getElementById('copy-invite-code').addEventListener('click', copyInviteCode);