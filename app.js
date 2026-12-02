/* =========================================================
   AD MUSIC - CORE PLAYER, VISUALIZER, EQ, RADIO & CACHE ENGINE
   ========================================================= */

const CONFIG = {
  // Apna Google Apps Script Web App URL yahan daalein (agar backend use kar rahe hain)
  GAS_WEBAPP_URL: "",
  DEFAULT_LOGO: "thumb/logo.png",
  STORAGE_KEYS: {
    AUTH: "ad_music_auth_v2",
    FAVS: "ad_music_favs_v2",
    OFFLINE: "ad_music_offline_v2",
    TRACKS_META: "ad_music_tracks_meta_v2",
    RADIO_META: "ad_music_radio_meta_v2",
    EQ: "ad_music_eq_v2",
    LAST_STATE: "ad_music_last_state_v2"
  },
  PRESETS: {
    flat: [0, 0, 0, 0, 0],
    bass: [8, 6, 2, -1, 0],
    vocal: [-2, 1, 5, 4, 2],
    pop: [3, 5, 2, 1, 4],
    club: [7, 5, 1, 3, 5]
  },
  // Fallback Radio Stations (taaki GAS empty ya offline ho tab bhi list dikhe)
  DEFAULT_RADIO: [
    { id: "r1", name: "CINA Radio 1650 AM", stream: "https://listen.cineradio.ca:8000/stream", thumb: "thumb/logo.png", genre: "Live Radio" },
    { id: "r2", name: "Radio Mirchi Non-Stop", stream: "https://streams.ilovemusic.de/iloveradio17.mp3", thumb: "thumb/logo.png", genre: "Hits" },
    { id: "r3", name: "Chill & Beats FM", stream: "https://streams.ilovemusic.de/iloveradio6.mp3", thumb: "thumb/logo.png", genre: "Beats" }
  ]
};

const state = {
  tracks: [],
  radio: [],
  currentIndex: -1,
  isRadio: false,
  currentRadio: null,
  isPlaying: false,
  shuffle: false,
  repeatMode: 0, // 0: off, 1: all, 2: one
  activeFilter: "all",
  favorites: new Set(),
  offlineList: [],
  user: { name: "Guest", code: "" },
  sleepTimerId: null,
  audioCtx: null,
  analyser: null,
  sourceNode: null,
  eqFilters: [],
  bassFilter: null,
  animFrameId: null
};

const $ = (id) => document.getElementById(id);

const dom = {
  audio: $("audio-player"),
  loginScreen: $("login-screen"),
  accessInput: $("access-code-input"),
  loginBtn: $("login-btn"),
  loginError: $("login-error"),
  userDisplayName: $("user-display-name"),

  tabs: document.querySelectorAll(".tab-btn"),
  views: document.querySelectorAll(".view"),

  canvas: $("visualizer-canvas"),
  cover: $("player-cover"),
  title: $("track-title"),
  artist: $("track-artist"),

  radioStatusBar: $("radio-status-bar"),
  radioMuteBtn: $("radio-mute-btn"),
  liveDot: $("live-dot"),
  liveStatusText: $("live-status-text"),
  radioFavBtn: $("radio-fav-btn"),

  seekSection: $("seek-section"),
  seekBar: $("seek-bar"),
  currentTime: $("current-time"),
  totalDuration: $("total-duration"),

  playPauseBtn: $("play-pause-btn"),
  prevBtn: $("prev-btn"),
  nextBtn: $("next-btn"),
  shuffleBtn: $("shuffle-btn"),
  repeatBtn: $("repeat-btn"),

  favTrackBtn: $("fav-track-btn"),
  offlineSaveBtn: $("offline-save-btn"),
  driveModeBtn: $("drive-mode-btn"),

  trackSearch: $("track-search"),
  filterPills: document.querySelectorAll(".pill"),
  tracksList: $("tracks-list"),

  radioSearch: $("radio-search"),
  radioCount: $("radio-count"),
  radioList: $("radio-list"),

  eqPreset: $("eq-preset"),
  eqSliders: document.querySelectorAll(".eq-slider"),
  bassBoost: $("bass-boost"),

  syncBtn: $("sync-library-btn"),
  clearCacheBtn: $("clear-cache-btn"),
  logoutBtn: $("logout-btn"),
  timerOpts: document.querySelectorAll(".timer-opt"),
  timerStatus: $("timer-status"),

  driveOverlay: $("drive-overlay"),
  driveTitle: $("drive-title"),
  driveArtist: $("drive-artist"),
  drivePlay: $("drive-play"),
  drivePrev: $("drive-prev"),
  driveNext: $("drive-next"),
  exitDriveBtn: $("exit-drive-btn")
};

/* ---------------- SAFE STORAGE HELPERS ---------------- */
function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // QuotaExceededError aaye toh purana metadata trim karke dubara koshish
    console.warn("Storage quota tight, trimming cache:", err.name);
    try {
      localStorage.removeItem(CONFIG.STORAGE_KEYS.TRACKS_META);
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore if still full
    }
  }
}

function resolveImg(src) {
  if (!src || typeof src !== "string") return CONFIG.DEFAULT_LOGO;
  const clean = src.trim();
  if (!clean) return CONFIG.DEFAULT_LOGO;
  if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("thumb/") || clean.startsWith("./")) {
    return clean;
  }
  return CONFIG.DEFAULT_LOGO;
}

/* ---------------- INITIALIZATION ---------------- */
function init() {
  applyInitialLogos();
  loadSavedState();
  bindEvents();
  initAudioGraph();
  renderRadioList();
  renderTracksList();
  restoreLastTrackMeta();
  startVisualizerLoop();
  registerSW();

  if (CONFIG.GAS_WEBAPP_URL) {
    checkAuthOnStart();
    syncLibrary(false);
  }
}

function applyInitialLogos() {
  dom.cover.src = CONFIG.DEFAULT_LOGO;
  document.querySelectorAll("img").forEach((img) => {
    if (!img.getAttribute("src") || img.getAttribute("src") === "logo.png") {
      img.src = CONFIG.DEFAULT_LOGO;
    }
    img.onerror = () => {
      if (img.src !== location.origin + "/" + CONFIG.DEFAULT_LOGO) {
        img.src = CONFIG.DEFAULT_LOGO;
      }
    };
  });
}

function loadSavedState() {
  const favArr = safeGet(CONFIG.STORAGE_KEYS.FAVS, []);
  state.favorites = new Set(Array.isArray(favArr) ? favArr : []);

  const offArr = safeGet(CONFIG.STORAGE_KEYS.OFFLINE, []);
  state.offlineList = Array.isArray(offArr) ? offArr : [];

  const cachedTracks = safeGet(CONFIG.STORAGE_KEYS.TRACKS_META, []);
  state.tracks = Array.isArray(cachedTracks) ? cachedTracks : [];

  const cachedRadio = safeGet(CONFIG.STORAGE_KEYS.RADIO_META, null);
  state.radio = Array.isArray(cachedRadio) && cachedRadio.length ? cachedRadio : [...CONFIG.DEFAULT_RADIO];

  const eqSaved = safeGet(CONFIG.STORAGE_KEYS.EQ, { bands: [0, 0, 0, 0, 0], bass: 0, preset: "flat" });
  dom.eqPreset.value = eqSaved.preset || "flat";
  dom.bassBoost.value = eqSaved.bass || 0;
  dom.eqSliders.forEach((slider, idx) => {
    slider.value = eqSaved.bands[idx] ?? 0;
  });

  const auth = safeGet(CONFIG.STORAGE_KEYS.AUTH, null);
  if (auth && auth.name) {
    state.user = auth;
    dom.userDisplayName.textContent = auth.name;
  }
}

function restoreLastTrackMeta() {
  const last = safeGet(CONFIG.STORAGE_KEYS.LAST_STATE, null);
  if (!last) return;
  state.shuffle = !!last.shuffle;
  state.repeatMode = last.repeatMode || 0;
  dom.shuffleBtn.classList.toggle("active-mode", state.shuffle);
  dom.repeatBtn.classList.toggle("active-mode", state.repeatMode > 0);
  if (last.title) {
    dom.title.textContent = last.title;
    dom.artist.textContent = last.artist || "AD Music";
    dom.cover.src = resolveImg(last.cover);
  }
}

/* ---------------- AUTH & GAS BACKEND ---------------- */
async function callGas(payload) {
  if (!CONFIG.GAS_WEBAPP_URL) throw new Error("GAS_WEBAPP_URL not configured");
  const res = await fetch(CONFIG.GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

function checkAuthOnStart() {
  const auth = safeGet(CONFIG.STORAGE_KEYS.AUTH, null);
  if (!auth || !auth.code) {
    dom.loginScreen.classList.remove("hidden");
  } else {
    dom.loginScreen.classList.add("hidden");
    dom.userDisplayName.textContent = auth.name || "Member";
  }
}

async function handleLogin() {
  const code = dom.accessInput.value.trim();
  if (!code) {
    dom.loginError.textContent = "Access code daalein.";
    return;
  }
  dom.loginBtn.disabled = true;
  dom.loginError.textContent = "Verifying...";

  try {
    const data = await callGas({ action: "login", code });
    if (data && data.ok) {
      const userObj = { name: data.name || "Member", code };
      state.user = userObj;
      safeSet(CONFIG.STORAGE_KEYS.AUTH, userObj);
      dom.userDisplayName.textContent = userObj.name;
      dom.loginScreen.classList.add("hidden");
      dom.loginError.textContent = "";
      syncLibrary(true);
    } else {
      dom.loginError.textContent = (data && data.message) || "Invalid or inactive code.";
    }
  } catch {
    dom.loginError.textContent = "Server connect nahi ho paaya. Dobara try karein.";
  } finally {
    dom.loginBtn.disabled = false;
  }
}

async function syncLibrary(showAlert = true) {
  if (!CONFIG.GAS_WEBAPP_URL) return;
  try {
    const data = await callGas({ action: "getLibrary" });
    if (data && Array.isArray(data.tracks) && data.tracks.length) {
      // Sirf compact fields save karein taaki localStorage full na ho
      state.tracks = data.tracks.map((t, i) => ({
        id: t.id || `tr_${i}`,
        title: t.title || "Untitled Track",
        artist: t.artist || "Unknown Artist",
        album: t.album || "Library",
        folder: t.folder || "General",
        url: t.url || "",
        cover: resolveImg(t.cover)
      }));
      safeSet(CONFIG.STORAGE_KEYS.TRACKS_META, state.tracks.slice(0, 800));
      renderTracksList();
    }

    if (data && Array.isArray(data.radio) && data.radio.length) {
      state.radio = data.radio.map((r, i) => ({
        id: r.id || `rd_${i}`,
        name: r.name || `Station ${i + 1}`,
        stream: r.stream || r.url || "",
        thumb: resolveImg(r.thumb || r.cover),
        genre: r.genre || "Live"
      })).filter((r) => !!r.stream);
      safeSet(CONFIG.STORAGE_KEYS.RADIO_META, state.radio);
      renderRadioList();
    }

    if (showAlert) alert("Library sync ho gayi!");
  } catch (err) {
    console.warn("Sync skipped/failed:", err.message);
  }
}

/* ---------------- WEB AUDIO ENGINE & 5-BAND EQ ---------------- */
function initAudioGraph() {
  if (state.audioCtx) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  try {
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;

    const source = ctx.createMediaElementSource(dom.audio);
    const freqs = [60, 230, 910, 3600, 14000];
    const eqSaved = safeGet(CONFIG.STORAGE_KEYS.EQ, { bands: [0, 0, 0, 0, 0], bass: 0 });

    const filters = freqs.map((freq, i) => {
      const f = ctx.createBiquadFilter();
      f.type = i === 0 ? "lowshelf" : i === freqs.length - 1 ? "highshelf" : "peaking";
      f.frequency.value = freq;
      f.Q.value = 1.2;
      f.gain.value = Number(eqSaved.bands[i] || 0);
      return f;
    });

    const bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 110;
    bass.gain.value = Number(eqSaved.bass || 0);

    // Connect chain: source -> bass -> eq[0..4] -> analyser -> destination
    let node = source;
    node.connect(bass);
    node = bass;

    filters.forEach((filter) => {
      node.connect(filter);
      node = filter;
    });

    node.connect(analyser);
    analyser.connect(ctx.destination);

    state.audioCtx = ctx;
    state.analyser = analyser;
    state.sourceNode = source;
    state.eqFilters = filters;
    state.bassFilter = bass;
  } catch (err) {
    // CORS-restricted streams ke liye fallback: bina Web Audio graph ke bhi audio bajega
    console.warn("Web Audio graph fallback active:", err.message);
  }
}

function resumeAudioCtx() {
  if (state.audioCtx && state.audioCtx.state === "suspended") {
    state.audioCtx.resume().catch(() => {});
  }
}

function applyEqSettings() {
  const bands = Array.from(dom.eqSliders).map((s) => Number(s.value));
  const bass = Number(dom.bassBoost.value);
  const preset = dom.eqPreset.value;

  state.eqFilters.forEach((filter, i) => {
    filter.gain.value = bands[i] ?? 0;
  });
  if (state.bassFilter) {
    state.bassFilter.gain.value = bass;
  }
  safeSet(CONFIG.STORAGE_KEYS.EQ, { bands, bass, preset });
}

/* ---------------- PLAYBACK (TRACKS & RADIO) ---------------- */
function setRadioModeUI(active) {
  state.isRadio = active;
  dom.radioStatusBar.classList.toggle("hidden", !active);
  dom.seekSection.classList.toggle("hidden", active);
}

function playTrackAtIndex(index) {
  const list = getFilteredTracks();
  if (!list.length) return;
  const safeIdx = ((index % list.length) + list.length) % list.length;
  const track = list[safeIdx];

  // Original state.tracks mein index find karein
  const globalIdx = state.tracks.findIndex((t) => t.id === track.id);
  state.currentIndex = globalIdx >= 0 ? globalIdx : safeIdx;
  state.currentRadio = null;
  setRadioModeUI(false);

  const offlineEntry = state.offlineList.find((o) => o.id === track.id);
  dom.audio.src = offlineEntry && offlineEntry.url ? offlineEntry.url : track.url;
  dom.title.textContent = track.title;
  dom.artist.textContent = track.artist;
  dom.cover.src = resolveImg(track.cover);

  updateFavAndDriveUI();
  safeSet(CONFIG.STORAGE_KEYS.LAST_STATE, {
    title: track.title,
    artist: track.artist,
    cover: resolveImg(track.cover),
    shuffle: state.shuffle,
    repeatMode: state.repeatMode
  });

  resumeAudioCtx();
  dom.audio.play().catch((err) => console.warn("Play error:", err));
  renderTracksList();
}

function playRadioStation(station) {
  if (!station || !station.stream) return;
  state.currentRadio = station;
  state.currentIndex = -1;
  setRadioModeUI(true);

  dom.audio.src = station.stream;
  dom.title.textContent = station.name;
  dom.artist.textContent = station.genre || "Live Radio";
  dom.cover.src = resolveImg(station.thumb);
  dom.liveStatusText.textContent = "CONNECTING...";

  updateFavAndDriveUI();
  resumeAudioCtx();
  dom.audio.play()
    .then(() => {
      dom.liveStatusText.textContent = "LIVE STREAM";
    })
    .catch(() => {
      dom.liveStatusText.textContent = "STREAM UNAVAILABLE";
    });
  renderRadioList();
}

function togglePlayPause() {
  resumeAudioCtx();
  if (!dom.audio.src) {
    if (state.tracks.length) {
      playTrackAtIndex(0);
    } else if (state.radio.length) {
      playRadioStation(state.radio[0]);
    }
    return;
  }

  if (dom.audio.paused) {
    dom.audio.play().catch(() => {});
  } else {
    dom.audio.pause();
  }
}

function playNext() {
  if (state.isRadio) {
    if (!state.radio.length) return;
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur + 1) % state.radio.length]);
    return;
  }
  const list = getFilteredTracks();
  if (!list.length) return;
  if (state.shuffle) {
    playTrackAtIndex(Math.floor(Math.random() * list.length));
  } else {
    const cur = list.findIndex((t) => state.tracks[state.currentIndex] && t.id === state.tracks[state.currentIndex].id);
    playTrackAtIndex((cur + 1) % list.length);
  }
}

function playPrev() {
  if (state.isRadio) {
    if (!state.radio.length) return;
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur - 1 + state.radio.length) % state.radio.length]);
    return;
  }
  const list = getFilteredTracks();
  if (!list.length) return;
  const cur = list.findIndex((t) => state.tracks[state.currentIndex] && t.id === state.tracks[state.currentIndex].id);
  playTrackAtIndex((cur - 1 + list.length) % list.length);
}

/* ---------------- LISTS & FILTERS ---------------- */
function getFilteredTracks() {
  const q = (dom.trackSearch.value || "").trim().toLowerCase();
  return state.tracks.filter((t) => {
    const matchQuery =
      !q ||
      (t.title && t.title.toLowerCase().includes(q)) ||
      (t.artist && t.artist.toLowerCase().includes(q)) ||
      (t.album && t.album.toLowerCase().includes(q)) ||
      (t.folder && t.folder.toLowerCase().includes(q));

    if (!matchQuery) return false;
    if (state.activeFilter === "favorites") return state.favorites.has(t.id);
    if (state.activeFilter === "offline") return state.offlineList.some((o) => o.id === t.id);
    return true;
  });
}

function renderTracksList() {
  const list = getFilteredTracks();
  dom.tracksList.innerHTML = "";

  if (!list.length) {
    dom.tracksList.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Koi track nahi mila. Settings mein jaakar Sync karein ya search badlein.</div>`;
    return;
  }

  const activeTrack = state.tracks[state.currentIndex];
  const frag = document.createDocumentFragment();

  list.forEach((track, idx) => {
    const item = document.createElement("div");
    item.className = "list-item" + (!state.isRadio && activeTrack && activeTrack.id === track.id ? " playing" : "");

    const img = document.createElement("img");
    img.className = "list-thumb";
    img.src = resolveImg(track.cover);
    img.loading = "lazy";
    img.onerror = () => { img.src = CONFIG.DEFAULT_LOGO; };

    const meta = document.createElement("div");
    meta.className = "list-meta";
    meta.innerHTML = `<div class="list-title">${escapeHtml(track.title)}</div><div class="list-sub">${escapeHtml(track.artist)} · ${escapeHtml(track.folder || track.album || "")}</div>`;

    item.appendChild(img);
    item.appendChild(meta);
    item.addEventListener("click", () => {
      playTrackAtIndex(idx);
      switchTab("player");
    });
    frag.appendChild(item);
  });

  dom.tracksList.appendChild(frag);
}

function renderRadioList() {
  const q = (dom.radioSearch.value || "").trim().toLowerCase();
  const filtered = state.radio.filter((r) => {
    if (!q) return true;
    return (r.name && r.name.toLowerCase().includes(q)) || (r.genre && r.genre.toLowerCase().includes(q));
  });

  dom.radioCount.textContent = `${filtered.length} Stations`;
  dom.radioList.innerHTML = "";

  if (!filtered.length) {
    dom.radioList.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Koi radio station nahi mila.</div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  filtered.forEach((st) => {
    const isCurrent = state.isRadio && state.currentRadio && state.currentRadio.id === st.id;
    const item = document.createElement("div");
    item.className = "list-item" + (isCurrent ? " playing" : "");

    const img = document.createElement("img");
    img.className = "list-thumb";
    img.src = resolveImg(st.thumb);
    img.loading = "lazy";
    img.onerror = () => { img.src = CONFIG.DEFAULT_LOGO; };

    const meta = document.createElement("div");
    meta.className = "list-meta";
    meta.innerHTML = `<div class="list-title">${escapeHtml(st.name)}</div><div class="list-sub">${escapeHtml(st.genre || "Live Radio")}</div>`;

    item.appendChild(img);
    item.appendChild(meta);
    item.addEventListener("click", () => {
      playRadioStation(st);
      switchTab("player");
    });
    frag.appendChild(item);
  });

  dom.radioList.appendChild(frag);
}

/* ---------------- 360° VISUALIZER ---------------- */
function startVisualizerLoop() {
  const canvas = dom.canvas;
  const ctx = canvas.getContext("2d");
  const freqData = new Uint8Array(64);
  let pulsePhase = 0;

  function draw() {
    state.animFrameId = requestAnimationFrame(draw);
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseRadius = Math.min(w, h) * 0.295;

    ctx.clearRect(0, 0, w, h);

    let hasAudioBars = false;
    if (state.analyser && state.isPlaying && !state.isRadio) {
      state.analyser.getByteFrequencyData(freqData);
      hasAudioBars = freqData.some((v) => v > 4);
    }

    const bars = 64;
    for (let i = 0; i < bars; i++) {
      let amp = 3;
      if (hasAudioBars) {
        const val = freqData[i % freqData.length] / 255;
        amp = 4 + val * 36;
      } else if (state.isPlaying) {
        pulsePhase += 0.0018;
        amp = 5 + Math.abs(Math.sin(pulsePhase + i * 0.25)) * (state.isRadio ? 16 : 10);
      }

      const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + Math.cos(angle) * baseRadius;
      const y1 = cy + Math.sin(angle) * baseRadius;
      const x2 = cx + Math.cos(angle) * (baseRadius + amp);
      const y2 = cy + Math.sin(angle) * (baseRadius + amp);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, "#00f5d4");
      grad.addColorStop(1, "#a855f7");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }

  draw();
}

/* ---------------- UI & EVENTS ---------------- */
function switchTab(tabName) {
  dom.tabs.forEach((btn) => btn.classList.toggle("active", btn.dataset.tab === tabName));
  dom.views.forEach((v) => v.classList.toggle("active", v.id === `view-${tabName}`));
}

function updateFavAndDriveUI() {
  const currentId = state.isRadio
    ? (state.currentRadio && state.currentRadio.id)
    : (state.tracks[state.currentIndex] && state.tracks[state.currentIndex].id);

  const isFav = !!(currentId && state.favorites.has(currentId));
  dom.favTrackBtn.textContent = isFav ? "♥ Favorited" : "♡ Favorite";
  dom.favTrackBtn.classList.toggle("active-state", isFav);
  dom.radioFavBtn.textContent = isFav ? "♥" : "♡";

  const isOff = !state.isRadio && currentId && state.offlineList.some((o) => o.id === currentId);
  dom.offlineSaveBtn.textContent = isOff ? "✓ Saved Offline" : "⬇ Save Offline";
  dom.offlineSaveBtn.classList.toggle("active-state", !!isOff);

  dom.driveTitle.textContent = dom.title.textContent;
  dom.driveArtist.textContent = dom.artist.textContent;
}

function toggleCurrentFavorite() {
  const currentId = state.isRadio
    ? (state.currentRadio && state.currentRadio.id)
    : (state.tracks[state.currentIndex] && state.tracks[state.currentIndex].id);
  if (!currentId) return;

  if (state.favorites.has(currentId)) {
    state.favorites.delete(currentId);
  } else {
    state.favorites.add(currentId);
  }
  safeSet(CONFIG.STORAGE_KEYS.FAVS, Array.from(state.favorites));
  updateFavAndDriveUI();
  renderTracksList();
}

function toggleSaveOffline() {
  if (state.isRadio) return;
  const track = state.tracks[state.currentIndex];
  if (!track || !track.url) return;

  const exists = state.offlineList.some((o) => o.id === track.id);
  if (exists) {
    state.offlineList = state.offlineList.filter((o) => o.id !== track.id);
  } else {
    state.offlineList.push({ id: track.id, title: track.title, url: track.url });
  }
  safeSet(CONFIG.STORAGE_KEYS.OFFLINE, state.offlineList);
  updateFavAndDriveUI();
  renderTracksList();
}

function formatTime(sec) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function bindEvents() {
  dom.tabs.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));

  dom.playPauseBtn.addEventListener("click", togglePlayPause);
  dom.nextBtn.addEventListener("click", playNext);
  dom.prevBtn.addEventListener("click", playPrev);

  dom.shuffleBtn.addEventListener("click", () => {
    state.shuffle = !state.shuffle;
    dom.shuffleBtn.classList.toggle("active-mode", state.shuffle);
  });

  dom.repeatBtn.addEventListener("click", () => {
    state.repeatMode = (state.repeatMode + 1) % 3;
    dom.repeatBtn.classList.toggle("active-mode", state.repeatMode > 0);
    dom.repeatBtn.title = state.repeatMode === 2 ? "Repeat One" : state.repeatMode === 1 ? "Repeat All" : "Repeat Off";
  });

  dom.favTrackBtn.addEventListener("click", toggleCurrentFavorite);
  dom.radioFavBtn.addEventListener("click", toggleCurrentFavorite);
  dom.offlineSaveBtn.addEventListener("click", toggleSaveOffline);

  dom.radioMuteBtn.addEventListener("click", () => {
    dom.audio.muted = !dom.audio.muted;
    dom.radioMuteBtn.textContent = dom.audio.muted ? "🔇" : "🔊";
  });

  dom.audio.addEventListener("play", () => {
    state.isPlaying = true;
    dom.playPauseBtn.textContent = "⏸";
    dom.drivePlay.textContent = "⏸";
    if (state.isRadio) dom.liveStatusText.textContent = "LIVE STREAM";
  });

  dom.audio.addEventListener("pause", () => {
    state.isPlaying = false;
    dom.playPauseBtn.textContent = "▶";
    dom.drivePlay.textContent = "▶";
  });

  dom.audio.addEventListener("timeupdate", () => {
    if (state.isRadio) return;
    const cur = dom.audio.currentTime || 0;
    const dur = dom.audio.duration || 0;
    dom.currentTime.textContent = formatTime(cur);
    dom.totalDuration.textContent = formatTime(dur);
    if (dur > 0) {
      dom.seekBar.value = (cur / dur) * 100;
    }
  });

  dom.seekBar.addEventListener("input", () => {
    if (state.isRadio || !dom.audio.duration) return;
    dom.audio.currentTime = (Number(dom.seekBar.value) / 100) * dom.audio.duration;
  });

  dom.audio.addEventListener("ended", () => {
    if (state.repeatMode === 2) {
      dom.audio.currentTime = 0;
      dom.audio.play().catch(() => {});
    } else {
      playNext();
    }
  });

  dom.trackSearch.addEventListener("input", renderTracksList);
  dom.filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      dom.filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      state.activeFilter = pill.dataset.filter;
      renderTracksList();
    });
  });

  dom.radioSearch.addEventListener("input", renderRadioList);

  dom.eqPreset.addEventListener("change", () => {
    const vals = CONFIG.PRESETS[dom.eqPreset.value] || [0, 0, 0, 0, 0];
    dom.eqSliders.forEach((s, i) => { s.value = vals[i] ?? 0; });
    applyEqSettings();
  });

  dom.eqSliders.forEach((s) => {
    s.addEventListener("input", () => {
      dom.eqPreset.value = "flat";
      applyEqSettings();
    });
  });
  dom.bassBoost.addEventListener("input", applyEqSettings);

  dom.syncBtn.addEventListener("click", () => syncLibrary(true));
  dom.clearCacheBtn.addEventListener("click", () => {
    Object.values(CONFIG.STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    alert("Cache clear ho gaya. Page reload karein.");
  });

  dom.logoutBtn.addEventListener("click", () => {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.AUTH);
    state.user = { name: "Guest", code: "" };
    dom.userDisplayName.textContent = "Guest";
    if (CONFIG.GAS_WEBAPP_URL) dom.loginScreen.classList.remove("hidden");
  });

  dom.loginBtn.addEventListener("click", handleLogin);

  dom.timerOpts.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.mins || 0);
      if (state.sleepTimerId) {
        clearTimeout(state.sleepTimerId);
        state.sleepTimerId = null;
      }
      if (mins > 0) {
        state.sleepTimerId = setTimeout(() => {
          dom.audio.pause();
          dom.timerStatus.textContent = "Sleep timer complete — playback paused.";
        }, mins * 60 * 1000);
        dom.timerStatus.textContent = `Sleep timer set for ${mins} minutes.`;
      } else {
        dom.timerStatus.textContent = "Sleep timer off.";
      }
    });
  });

  dom.driveModeBtn.addEventListener("click", () => {
    updateFavAndDriveUI();
    dom.driveOverlay.classList.remove("hidden");
  });
  dom.exitDriveBtn.addEventListener("click", () => dom.driveOverlay.classList.add("hidden"));
  dom.drivePlay.addEventListener("click", togglePlayPause);
  dom.driveNext.addEventListener("click", playNext);
  dom.drivePrev.addEventListener("click", playPrev);
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

document.addEventListener("DOMContentLoaded", init);
