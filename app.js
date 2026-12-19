// ===== PRESET LIBRARY (FLEX-STYLE CATEGORIES) =====
const PRESETS = [
  // INSTRUMENTS
  { id: 'inst_grand', tab: 'instruments', name: 'Austrian Grand Piano', tag: 'Keys & Pianos', type: 'triangle', harmonic: 2 },
  { id: 'inst_ep', tab: 'instruments', name: 'Electric Rhodes Keys', tag: 'Keys & Pianos', type: 'sine', harmonic: 3 },
  { id: 'inst_lofi', tab: 'instruments', name: 'Lo-Fi Vintage Keys', tag: 'Keys & Pianos', type: 'triangle', harmonic: 1.5 },
  { id: 'inst_lead', tab: 'instruments', name: 'Hypertrance Supersaw', tag: 'Synths & Leads', type: 'sawtooth', harmonic: 1.005 },
  { id: 'inst_analog', tab: 'instruments', name: 'Analog Monster Lead', tag: 'Synths & Leads', type: 'square', harmonic: 0.5 },
  { id: 'inst_pad', tab: 'instruments', name: 'Warm Analog Pad', tag: 'Pads & Atmospheres', type: 'sawtooth', harmonic: 0.5 },
  { id: 'inst_atmos', tab: 'instruments', name: 'Aurora Shimmer Scape', tag: 'Pads & Atmospheres', type: 'sine', harmonic: 2 },
  { id: 'inst_sub', tab: 'instruments', name: 'Deep Sine 808 Bass', tag: 'Bass & 808s', type: 'sine', harmonic: 0.5 },
  { id: 'inst_reese', tab: 'instruments', name: 'Neuro Reese Bass', tag: 'Bass & 808s', type: 'sawtooth', harmonic: 0.25 },
  { id: 'inst_pluck', tab: 'instruments', name: 'Muted Synth Pluck', tag: 'Plucks & Bells', type: 'triangle', harmonic: 2 },
  { id: 'inst_bell', tab: 'instruments', name: 'CrystalFM Bell', tag: 'Plucks & Bells', type: 'sine', harmonic: 4 },
  { id: 'inst_strings', tab: 'instruments', name: 'Dark Orchestra Strings', tag: 'Strings & Orchestra', type: 'sawtooth', harmonic: 1.01 },
  { id: 'inst_vox', tab: 'instruments', name: 'Harmony Choir Pad', tag: 'Vocals & Choir', type: 'triangle', harmonic: 1.5 },

  // DRUM & PERCUSSION
  { id: 'drm_kick_punch', tab: 'drums', name: 'Punchy Trap Kick', tag: 'Kicks', drum: 'kick' },
  { id: 'drm_kick_ac', tab: 'drums', name: 'Acoustic Studio Kick', tag: 'Kicks', drum: 'kick' },
  { id: 'drm_snare', tab: 'drums', name: 'Crisp Layered Snare', tag: 'Snares & Claps', drum: 'snare' },
  { id: 'drm_clap', tab: 'drums', name: 'Wide Club Clap', tag: 'Snares & Claps', drum: 'snare' },
  { id: 'drm_hat_c', tab: 'drums', name: 'Tight Closed Hi-Hat', tag: 'Hi-Hats & Cymbals', drum: 'hat' },
  { id: 'drm_hat_o', tab: 'drums', name: 'Open Metallic Hat', tag: 'Hi-Hats & Cymbals', drum: 'hat_open' },
  { id: 'drm_808', tab: 'drums', name: 'Hard Glide 808 Hit', tag: 'Tuned 808s', type: 'sine', harmonic: 0.5 },
  { id: 'drm_perc', tab: 'drums', name: 'Woodblock / Rim Perc', tag: 'Percussion', drum: 'perc' },

  // EFFECTS / FX
  { id: 'fx_riser', tab: 'fx', name: 'Tension White Riser', tag: 'Risers & Sweeps', fx: 'riser' },
  { id: 'fx_impact', tab: 'fx', name: 'Cinematic Sub Impact', tag: 'Impacts & Hits', fx: 'impact' },
  { id: 'fx_whoosh', tab: 'fx', name: 'Transition Whoosh', tag: 'Transitions', fx: 'riser' },
  { id: 'fx_zap', tab: 'fx', name: 'Sci-Fi Laser Zap', tag: 'Glitches & Scratches', fx: 'zap' }
];

// ===== STATE =====
let currentTab = 'instruments';
let selectedPreset = PRESETS[0];
let favorites = new Set(JSON.parse(localStorage.getItem('tripto_favs') || '[]'));

// ===== AUDIO ENGINE =====
let audioCtx, masterGain, panner, filter, analyser, delayNode, delayGain, reverbGain;

function initAudio() {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContext();

  filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = Number(document.getElementById('filterCtrl').value);

  delayNode = audioCtx.createDelay(1.0);
  delayNode.delayTime.value = 0.28;
  delayGain = audioCtx.createGain();
  delayGain.gain.value = Number(document.getElementById('delayCtrl').value);

  reverbGain = audioCtx.createGain();
  reverbGain.gain.value = Number(document.getElementById('reverbCtrl').value);

  panner = audioCtx.createStereoPanner();
  panner.pan.value = Number(document.getElementById('panCtrl').value);

  masterGain = audioCtx.createGain();
  masterGain.gain.value = Number(document.getElementById('volumeCtrl').value);

  analyser = audioCtx.createAnalyser();
  analyser.fftSize = 64;

  // Routing
  filter.connect(masterGain);
  filter.connect(delayNode);
  delayNode.connect(delayGain);
  delayGain.connect(delayNode);
  delayGain.connect(masterGain);

  masterGain.connect(panner);
  panner.connect(analyser);
  analyser.connect(audioCtx.destination);

  drawVisualizer();
}

function playNoise(duration, filterFreq, type = 'highpass') {
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const nf = audioCtx.createBiquadFilter();
  nf.type = type;
  nf.frequency.value = filterFreq;

  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.6, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  noise.connect(nf);
  nf.connect(g);
  g.connect(filter);
  noise.start();
}

function triggerNote(freq) {
  initAudio();
  const now = audioCtx.currentTime;
  const atk = Number(document.getElementById('attackCtrl').value);
  const rel = Number(document.getElementById('releaseCtrl').value) + Number(reverbGain.gain.value);

  // Drum handling
  if (selectedPreset.drum === 'kick') {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.14);
    g.gain.setValueAtTime(0.9, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.connect(g); g.connect(filter);
    osc.start(now); osc.stop(now + 0.34);
    return;
  }
  if (selectedPreset.drum === 'snare') {
    playNoise(0.18, 1200, 'highpass');
    return;
  }
  if (selectedPreset.drum === 'hat') {
    playNoise(0.06, 6500, 'highpass');
    return;
  }
  if (selectedPreset.drum === 'hat_open') {
    playNoise(0.28, 5500, 'highpass');
    return;
  }
  if (selectedPreset.drum === 'perc') {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 1.4, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, now + 0.08);
    g.gain.setValueAtTime(0.6, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g); g.connect(filter);
    osc.start(now); osc.stop(now + 0.11);
    return;
  }

  // FX handling
  if (selectedPreset.fx === 'riser') {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 1.0);
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.35, now + 0.9);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    osc.connect(g); g.connect(filter);
    osc.start(now); osc.stop(now + 1.2);
    playNoise(1.0, 900, 'bandpass');
    return;
  }
  if (selectedPreset.fx === 'impact') {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.9);
    g.gain.setValueAtTime(0.95, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
    osc.connect(g); g.connect(filter);
    osc.start(now); osc.stop(now + 1.15);
    return;
  }
  if (selectedPreset.fx === 'zap') {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.2);
    g.gain.setValueAtTime(0.5, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g); g.connect(filter);
    osc.start(now); osc.stop(now + 0.25);
    return;
  }

  // Standard melodic instrument synth
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const env = audioCtx.createGain();

  osc1.type = selectedPreset.type || 'triangle';
  osc2.type = selectedPreset.type || 'sine';
  osc1.frequency.setValueAtTime(freq, now);
  osc2.frequency.setValueAtTime(freq * (selectedPreset.harmonic || 1), now);

  env.gain.setValueAtTime(0.001, now);
  env.gain.linearRampToValueAtTime(0.42, now + atk);
  env.gain.exponentialRampToValueAtTime(0.001, now + atk + rel);

  osc1.connect(env);
  osc2.connect(env);
  env.connect(filter);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + atk + rel + 0.05);
  osc2.stop(now + atk + rel + 0.05);
}

// ===== VISUALIZER & METERS =====
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

function drawVisualizer() {
  requestAnimationFrame(drawVisualizer);
  const w = (canvas.width = canvas.clientWidth);
  const h = (canvas.height = canvas.clientHeight);
  ctx.clearRect(0, 0, w, h);

  const data = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(data);

  const barW = (w / data.length) - 2;
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum += data[i];
    const barH = (data[i] / 255) * h * 0.9;
    const grad = ctx.createLinearGradient(0, h, 0, h - barH);
    grad.addColorStop(0, '#0055ff');
    grad.addColorStop(1, '#00e5ff');
    ctx.fillStyle = grad;
    ctx.fillRect(i * (barW + 2), h - barH, barW, barH);
  }

  const avg = Math.min(100, Math.round((sum / data.length / 255) * 140));
  document.getElementById('meterL').style.height = Math.max(5, avg) + '%';
  document.getElementById('meterR').style.height = Math.max(5, avg * 0.95) + '%';
}

// ===== RENDER PRESET LIST =====
const listEl = document.getElementById('presetList');
const searchEl = document.getElementById('searchInput');
const nowEl = document.getElementById('nowPlaying');

function getVisiblePresets() {
  const q = searchEl.value.trim().toLowerCase();
  return PRESETS.filter((p) => {
    const inTab = currentTab === 'favorites' ? favorites.has(p.id) : p.tab === currentTab;
    const match = !q || p.name.toLowerCase().includes(q) || p.tag.toLowerCase().includes(q);
    return inTab && match;
  });
}

function renderList() {
  const items = getVisiblePresets();
  listEl.innerHTML = '';
  if (!items.length) {
    listEl.innerHTML = `<div class="empty-msg">${
      currentTab === 'favorites'
        ? 'No favorites yet. Tap the ★ on any sound to save it here.'
        : 'No presets match your search.'
    }</div>`;
    return;
  }

  items.forEach((p) => {
    const row = document.createElement('div');
    row.className = 'preset-item' + (selectedPreset.id === p.id ? ' selected' : '');

    const info = document.createElement('div');
    info.className = 'preset-info';
    info.innerHTML = `<span class="preset-name">${p.name}</span><span class="preset-meta">${p.tag}</span>`;

    const star = document.createElement('button');
    star.className = 'star-btn' + (favorites.has(p.id) ? ' starred' : '');
    star.textContent = favorites.has(p.id) ? '★' : '☆';
    star.title = 'Toggle Favorite';
    star.addEventListener('click', (e) => {
      e.stopPropagation();
      if (favorites.has(p.id)) favorites.delete(p.id);
      else favorites.add(p.id);
      localStorage.setItem('tripto_favs', JSON.stringify([...favorites]));
      renderList();
    });

    row.addEventListener('click', () => {
      selectedPreset = p;
      nowEl.textContent = `${p.name} • ${p.tag}`;
      renderList();
      triggerNote(261.63); // preview C4
    });

    row.append(info, star);
    listEl.appendChild(row);
  });
}

// ===== CONTROLS =====
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    renderList();
  });
});

searchEl.addEventListener('input', renderList);

document.getElementById('volumeCtrl').addEventListener('input', (e) => {
  if (masterGain) masterGain.gain.value = Number(e.target.value);
});
document.getElementById('panCtrl').addEventListener('input', (e) => {
  if (panner) panner.pan.value = Number(e.target.value);
});
document.getElementById('filterCtrl').addEventListener('input', (e) => {
  if (filter) filter.frequency.value = Number(e.target.value);
});
document.getElementById('delayCtrl').addEventListener('input', (e) => {
  if (delayGain) delayGain.gain.value = Number(e.target.value);
});
document.getElementById('reverbCtrl').addEventListener('input', (e) => {
  if (reverbGain) reverbGain.gain.value = Number(e.target.value);
});

function stepPreset(dir) {
  const items = getVisiblePresets();
  if (!items.length) return;
  const idx = items.findIndex((p) => p.id === selectedPreset.id);
  const next = items[(idx + dir + items.length) % items.length];
  selectedPreset = next;
  nowEl.textContent = `${next.name} • ${next.tag}`;
  renderList();
  triggerNote(261.63);
}
document.getElementById('prevPresetBtn').addEventListener('click', () => stepPreset(-1));
document.getElementById('nextPresetBtn').addEventListener('click', () => stepPreset(1));

// ===== BUILD PLAYABLE KEYBOARD =====
const NOTES = [
  { label: 'C4', freq: 261.63, key: 'a', black: false },
  { label: 'C#', freq: 277.18, key: 'w', black: true },
  { label: 'D4', freq: 293.66, key: 's', black: false },
  { label: 'D#', freq: 311.13, key: 'e', black: true },
  { label: 'E4', freq: 329.63, key: 'd', black: false },
  { label: 'F4', freq: 349.23, key: 'f', black: false },
  { label: 'F#', freq: 369.99, key: 't', black: true },
  { label: 'G4', freq: 392.00, key: 'g', black: false },
  { label: 'G#', freq: 415.30, key: 'y', black: true },
  { label: 'A4', freq: 440.00, key: 'h', black: false },
  { label: 'A#', freq: 466.16, key: 'u', black: true },
  { label: 'B4', freq: 493.88, key: 'j', black: false },
  { label: 'C5', freq: 523.25, key: 'k', black: false },
  { label: 'D5', freq: 587.33, key: 'l', black: false }
];

const kb = document.getElementById('keyboard');
const keyMap = {};

NOTES.forEach((n) => {
  const el = document.createElement('div');
  if (n.black) {
    el.className = 'key black';
    const cap = document.createElement('span');
    el.appendChild(cap);
  } else {
    el.className = 'key white';
    el.textContent = n.label;
  }

  const press = (e) => {
    e.preventDefault();
    el.classList.add('active');
    triggerNote(n.freq);
  };
  const release = () => el.classList.remove('active');

  el.addEventListener('pointerdown', press);
  el.addEventListener('pointerup', release);
  el.addEventListener('pointerleave', release);
  kb.appendChild(el);
  keyMap[n.key] = { note: n, el };
});

window.addEventListener('keydown', (e) => {
  if (e.repeat || document.activeElement === searchEl) return;
  const entry = keyMap[e.key.toLowerCase()];
  if (entry) {
    entry.el.classList.add('active');
    triggerNote(entry.note.freq);
  }
});

window.addEventListener('keyup', (e) => {
  const entry = keyMap[e.key.toLowerCase()];
  if (entry) entry.el.classList.remove('active');
});

// Init
nowEl.textContent = `${selectedPreset.name} • ${selectedPreset.tag}`;
renderList();
