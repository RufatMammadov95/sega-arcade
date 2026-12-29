const params = new URLSearchParams(location.search);
const baseUrl = new URL('.', location.href);
const $ = selector => document.querySelector(selector);
const status = $('#status');
const errorBox = $('#error');

function showError(message) {
  errorBox.hidden = false;
  errorBox.textContent = message;
  status.textContent = 'XƏTA';
}

function installTouchStick() {
  document.documentElement.classList.toggle('touch-device', navigator.maxTouchPoints > 0 || 'ontouchstart' in window);
  const game = $('#game');
  const zone = document.createElement('div');
  zone.className = 'dynamic-stick-zone';
  zone.setAttribute('aria-label', 'İstiqamət joystick-i');

  const base = document.createElement('div');
  base.className = 'dynamic-stick-base';
  const knob = document.createElement('div');
  knob.className = 'dynamic-stick-knob';
  base.append(knob);
  zone.append(base);

  // EmulatorJS rebuilds #game while booting; keep the touch overlay mounted.
  const observer = new MutationObserver(() => {
    if (!zone.isConnected) game.append(zone);
  });
  observer.observe(game, { childList: true });
  game.append(zone);

  const buttons = { up: 4, down: 5, left: 6, right: 7 };
  const held = new Set();
  let pointerId = null;
  let originX = 0;
  let originY = 0;
  let bounds;

  function input(direction, pressed) {
    const manager = window.EJS_emulator?.gameManager;
    if (manager) manager.simulateInput(0, buttons[direction], pressed ? 1 : 0);
  }

  function update(next) {
    for (const direction of held) if (!next.has(direction)) input(direction, false);
    for (const direction of next) if (!held.has(direction)) input(direction, true);
    held.clear();
    next.forEach(direction => held.add(direction));
  }

  function release() {
    if (pointerId === null) return;
    update(new Set());
    pointerId = null;
    bounds = null;
    base.classList.remove('visible');
  }

  zone.addEventListener('pointerdown', event => {
    if (pointerId !== null) return;
    pointerId = event.pointerId;
    bounds = zone.getBoundingClientRect();
    originX = event.clientX - bounds.left;
    originY = event.clientY - bounds.top;
    base.style.left = `${originX}px`;
    base.style.top = `${originY}px`;
    base.classList.add('visible');
    knob.style.transform = 'translate(0, 0)';
    zone.setPointerCapture(pointerId);
    event.preventDefault();
  });

  zone.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId || !bounds) return;
    const dx = event.clientX - bounds.left - originX;
    const dy = event.clientY - bounds.top - originY;
    const distance = Math.hypot(dx, dy);
    const ratio = distance > 42 ? 42 / distance : 1;
    knob.style.transform = `translate(${dx * ratio}px, ${dy * ratio}px)`;

    const next = new Set();
    if (dx > 15) next.add('right');
    if (dx < -15) next.add('left');
    if (dy > 15) next.add('down');
    if (dy < -15) next.add('up');
    update(next);
    event.preventDefault();
  });

  zone.addEventListener('pointerup', release);
  zone.addEventListener('pointercancel', release);
  zone.addEventListener('lostpointercapture', release);
}

async function start() {
  try {
    const response = await fetch(new URL('games.json', baseUrl));
    if (!response.ok) throw new Error('games.json yüklənmədi.');
    const games = await response.json();
    const slug = params.get('game') || Object.keys(games)[0];
    const game = games[slug];
    if (!game) throw new Error(`Oyun tapılmadı: ${slug}`);

    $('#game-title').textContent = game.title;
    $('#game-description').textContent = game.description || 'Sega Mega Drive / Genesis oyunu';
    document.title = `${game.title} — SEGA Browser Arcade`;

    window.EJS_player = '#game';
    window.EJS_core = 'segaMD';
    window.EJS_gameUrl = new URL(game.rom, baseUrl).href;
    window.EJS_gameName = game.title;
    window.EJS_gameID = game.id;
    window.EJS_language = 'en-US';
    window.EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
    window.EJS_color = '#ff334f';
    window.EJS_backgroundColor = '#03050a';
    window.EJS_startOnLoaded = true;
    window.EJS_screenCapture = {
      video: { format: 'detect', fps: 60, upscale: 1, videoBitrate: 2621440, audioBitrate: 196608 }
    };
    window.EJS_VirtualGamepadSettings = [
      { type: 'button', text: 'A', id: 'genesis-a', location: 'right', right: 110, top: 58, bold: true, fontSize: 38, input_value: 0 },
      { type: 'button', text: 'B', id: 'genesis-b', location: 'right', right: 58, top: 30, bold: true, fontSize: 38, input_value: 8 },
      { type: 'button', text: 'C', id: 'genesis-c', location: 'right', right: 6, top: 58, bold: true, fontSize: 38, input_value: 9 },
      { type: 'button', text: 'START', id: 'genesis-start', location: 'right', right: 58, top: 112, fontSize: 12, block: true, input_value: 3 }
    ];

    installTouchStick();
    status.textContent = 'EMULATOR YÜKLƏNİR';
    const loader = document.createElement('script');
    loader.src = 'https://cdn.emulatorjs.org/stable/data/loader.js';
    loader.onerror = () => showError('EmulatorJS CDN-ə qoşulmaq olmadı. İnterneti yoxla.');
    document.body.append(loader);
  } catch (error) {
    showError(`${error.message} Oyun adını və ROM yolunu yoxla.`);
  }
}

start();
