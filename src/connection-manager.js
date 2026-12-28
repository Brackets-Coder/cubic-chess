import { Peer } from 'peerjs';
import { setPlayerSideLight } from './main.js';

let peer, conn;
export let player_count = 2;
export let active_players = 0;

export function constructData(pieceID, {x, y, z}, capturedID) {
  //* Make a structure that tells the opponent's turn.

  const data = {
    pieceID: pieceID,
    position: {
      x: x,
      y: y,
      z: z,
    },
    captured: capturedID
  }

  return data;
}

export function initOnline() {
  peer = new Peer();

  peer.on('open', id => {
    active_players = 1;
    const url = new URL(window.location.href);
    url.searchParams.set('join', id);

    //* Host always starts first.
    setPlayerSideLight(true);

    document.getElementById('invite-code').value = url.toString();

    document.getElementById('invite-modal').showModal();

    //* The host manages the connection.
    peer.on('connection', c => {
      conn = c;

      conn.on('open', () => {
        document.getElementById('online-status-message').innerHTML = 'Opponent Joined! Your turn.';
        active_players = 2;
      
        conn.on('data', (data) => {
          const event = new CustomEvent('recieveddata', { detail: data });
          window.dispatchEvent(event);
        });
      });
    });

  });
  peer.on('error', err => console.error(err));
}

function makeConnection(peer, id) {
  conn = peer.connect(id);

  if (conn) {
    conn.on('open', () => {
      active_players = 2;
      setPlayerSideLight(false);

      conn.on('data', (data) => {
        const event = new CustomEvent('recieveddata', { detail: data });
        window.dispatchEvent(event);
      });
    });
  }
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
  let joinId = document.getElementById('join-code-input').value.trim();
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
  console.log("sent: ", data);
  if (conn?.open) conn.send(data);
}

document.getElementById('copy-invite-code').addEventListener('click', copyInviteCode);