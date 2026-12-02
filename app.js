/* =========================================================
   AD MUSIC v5.3.0 FRONTEND — SYNCED WITH CODE.GS (JSONP + POST)
   ========================================================= */

const CONFIG = {
  // Yahan apna Apps Script Web App Deployment URL paste karein:
  GAS_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbwSr-j8h-BR8mgzU2c-9K0yuLokz7qcTAV8uxsW3ih8XLOADPCamdIg6OxIt7sNsZqQ/exec",
  DEFAULT_LOGO: "thumb/logo.png",
  STORAGE_KEYS: {
    USER: "ad_music_user_v53",
    DEVICE_ID: "ad_music_device_id_v53",
    FAVS: "ad_music_favs_v53",
    OFFLINE: "ad_music_offline_v53",
    SONGS_CACHE: "ad_music_songs_v53",
    EQ: "ad_music_eq_v53",
    LAST_STATE: "ad_music_last_v53",
    DISMISSED_BCAST: "ad_music_bcast_dismissed_v53"
  },
  PRESETS: {
    flat: [0, 0, 0, 0, 0],
    bass: [8, 6, 2, -1, 0],
    vocal: [-2, 1, 5, 4, 2],
    pop: [3, 5, 2, 1, 4],
    club: [7, 5, 1, 3, 5]
  },
  RADIO_STATIONS: [
    { id: "r1", name: "CINA Radio 1650 AM", stream: "https://listen.cineradio.ca:8000/stream", thumb: "thumb/logo.png", genre: "Live Radio" },
    { id: "r2", name: "Radio Mirchi Non-Stop", stream: "https://streams.ilovemusic.de/iloveradio17.mp3", thumb: "thumb/logo.png", genre: "Hits" },
    { id: "r3", name: "Chill & Beats FM", stream: "https://streams.ilovemusic.de/iloveradio6.mp3", thumb: "thumb/logo.png", genre: "Beats" }
  ]
};

const state = {
  songs: [],
  radio: [...CONFIG.RADIO_STATIONS],
  currentIndex: -1,
  isRadio: false,
  currentRadio: null,
  isPlaying: false,
  shuffle: false,
  repeatMode: 0,
  activeFilter: "all",
  favorites: new Set(),
  offlineList: [],
  user: null,
  deviceId: "",
  sleepTimerId: null,
  audioCtx: null,
  analyser: null,
  sourceNode: null,
  eqFilters: [],
  bassFilter: null,
  triedJsonpStreamFallback: false
};

const $ = (id) => document.getElementById(id);

const dom = {
  audio: $("audio-player"),
  loginScreen: $("login-screen"),
  loginNameInput: $("login-name-input"),
  loginEmailInput: $("login-email-input"),
  accessInput: $("access-code-input"),
  loginBtn: $("login-btn"),
  loginError: $("login-error"),

  userDisplayName: $("user-display-name"),
  userRoleBadge: $("user-role-badge"),
  adminPanelCard: $("admin-panel-card"),

  broadcastBanner: $("broadcast-banner"),
  broadcastText: $("broadcast-text"),
  dismissBroadcastBtn: $("dismiss-broadcast-btn"),

  tabs: document.querySelectorAll(".tab-btn"),
  views: document.querySelectorAll(".view"),

  canvas: $("visualizer-canvas"),
  cover: $("player-cover"),
  title: $("track-title"),
  artist: $("track-artist"),

  radioStatusBar: $("radio-status-bar"),
  radioMuteBtn: $("radio-mute-btn"),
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

  adminDriveSyncBtn: $("admin-drive-sync-btn"),
  broadcastInput: $("broadcast-input"),
  sendBroadcastBtn: $("send-broadcast-btn"),
  newCodeInput: $("new-code-input"),
  newCodeEmail: $("new-code-email"),
  createCodeBtn: $("create-code-btn"),
  loadAdminDataBtn: $("load-admin-data-btn"),
  adminListsBox: $("admin-lists-box"),

  driveOverlay: $("drive-overlay"),
  driveTitle: $("drive-title"),
  driveArtist: $("drive-artist"),
  drivePlay: $("drive-play"),
  drivePrev: $("drive-prev"),
  driveNext: $("drive-next"),
  exitDriveBtn: $("exit-drive-btn")
};

/* ---------------- SAFE STORAGE & DEVICE ID ---------------- */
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
  } catch {
    try {
      localStorage.removeItem(CONFIG.STORAGE_KEYS.SONGS_CACHE);
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
}

function getOrCreateDeviceId() {
  let id = localStorage.getItem(CONFIG.STORAGE_KEYS.DEVICE_ID);
  if (!id) {
    id = "DEV-" + Math.random().toString(36).slice(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
    localStorage.setItem(CONFIG.STORAGE_KEYS.DEVICE_ID, id);
  }
  return id;
}

function resolveImg(src) {
  if (!src || typeof src !== "string") return CONFIG.DEFAULT_LOGO;
  const clean = src.trim();
  if (!clean) return CONFIG.DEFAULT_LOGO;
  if (clean.startsWith("http://") || clean.startsWith("https://") || clean.startsWith("thumb/")) {
    return clean;
  }
  return CONFIG.DEFAULT_LOGO;
}

/* ---------------- JSONP & POST TRANSPORT (MATCHES CODE.GS) ---------------- */
function callGasJsonp(params) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.GAS_WEBAPP_URL) return reject(new Error("GAS_WEBAPP_URL missing"));
    const cbName = "adGasCb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const url = new URL(CONFIG.GAS_WEBAPP_URL);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
    url.searchParams.set("callback", cbName);

    const script = document.createElement("script");
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error("Request timeout"));
    }, 25000);

    function cleanup() {
      clearTimeout(timeout);
      delete window[cbName];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cbName] = (data) => {
      cleanup();
      resolve(data);
    };

    script.onerror = () => {
      cleanup();
      reject(new Error("Network/JSONP error"));
    };

    script.src = url.toString();
    document.body.appendChild(script);
  });
}

async function callGasPost(payload) {
  if (!CONFIG.GAS_WEBAPP_URL) throw new Error("GAS_WEBAPP_URL missing");
  const res = await fetch(CONFIG.GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

/* ---------------- INIT ---------------- */
function init() {
  state.deviceId = getOrCreateDeviceId();
  loadLocalState();
  bindEvents();
  initAudioGraph();
  renderRadioList();
  renderTracksList();
  startVisualizerLoop();
  registerSW();

  if (CONFIG.GAS_WEBAPP_URL) {
    if (state.user && state.user.email) {
      applyUserUI(state.user);
      fetchLibraryFromGas(false);
    } else {
      dom.loginScreen.classList.remove("hidden");
    }
  }
}

function loadLocalState() {
  state.favorites = new Set(safeGet(CONFIG.STORAGE_KEYS.FAVS, []));
  state.offlineList = safeGet(CONFIG.STORAGE_KEYS.OFFLINE, []);
  state.songs = safeGet(CONFIG.STORAGE_KEYS.SONGS_CACHE, []);
  state.user = safeGet(CONFIG.STORAGE_KEYS.USER, null);

  const eqSaved = safeGet(CONFIG.STORAGE_KEYS.EQ, { bands: [0, 0, 0, 0, 0], bass: 0, preset: "flat" });
  dom.eqPreset.value = eqSaved.preset || "flat";
  dom.bassBoost.value = eqSaved.bass || 0;
  dom.eqSliders.forEach((s, i) => { s.value = eqSaved.bands[i] ?? 0; });

  const last = safeGet(CONFIG.STORAGE_KEYS.LAST_STATE, null);
  if (last && last.title) {
    dom.title.textContent = last.title;
    dom.artist.textContent = last.artist || "AD Music";
    dom.cover.src = resolveImg(last.cover);
  }
}

function applyUserUI(user) {
  dom.loginScreen.classList.add("hidden");
  dom.userDisplayName.textContent = user.name || user.email;
  const isAdmin = String(user.role || "").toUpperCase() === "ADMIN";
  dom.userRoleBadge.textContent = isAdmin ? "ADMIN" : "USER";
  dom.adminPanelCard.classList.toggle("hidden", !isAdmin);
}

/* ---------------- UNIFIED AUTH (handleUnifiedAuth_) ---------------- */
async function handleSignIn() {
  const name = dom.loginNameInput.value.trim();
  const email = dom.loginEmailInput.value.trim().toLowerCase();
  const accessCode = dom.accessInput.value.trim().toUpperCase();

  if (!email) {
    dom.loginError.textContent = "Email address zaroori hai.";
    return;
  }

  dom.loginBtn.disabled = true;
  dom.loginError.textContent = "Signing in...";

  try {
    const res = await callGasPost({
      action: "auth",
      email,
      name,
      accessCode,
      deviceId: state.deviceId
    });

    if (res && res.ok && res.user) {
      state.user = res.user;
      safeSet(CONFIG.STORAGE_KEYS.USER, res.user);
      dom.loginError.textContent = "";
      applyUserUI(res.user);
      fetchLibraryFromGas(false);
    } else {
      dom.loginError.textContent = (res && res.error) || "Sign in failed.";
    }
  } catch (err) {
    dom.loginError.textContent = "Server connect nahi ho paaya: " + err.message;
  } finally {
    dom.loginBtn.disabled = false;
  }
}

async function handleSignOut() {
  if (CONFIG.GAS_WEBAPP_URL && state.user && state.user.email) {
    try {
      await callGasPost({
        action: "manageUser",
        subAction: "SELF_SIGNOUT",
        email: state.user.email,
        deviceId: state.deviceId
      });
    } catch {}
  }
  localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
  state.user = null;
  dom.userDisplayName.textContent = "Guest";
  dom.userRoleBadge.textContent = "USER";
  dom.adminPanelCard.classList.add("hidden");
  if (CONFIG.GAS_WEBAPP_URL) dom.loginScreen.classList.remove("hidden");
}

/* ---------------- FETCH LIBRARY & BROADCAST (handleGetLibrary_) ---------------- */
async function fetchLibraryFromGas(showAlert = true) {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user || !state.user.email) return;

  try {
    const res = await callGasJsonp({
      action: "getLibrary",
      email: state.user.email,
      deviceId: state.deviceId
    });

    if (!res || !res.ok) {
      if (res && (res.error === "DEVICE_MISMATCH" || res.error === "Unauthorized")) {
        alert("Session expired ya device mismatch. Dobara sign in karein.");
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
        dom.loginScreen.classList.remove("hidden");
      }
      return;
    }

    if (Array.isArray(res.songs)) {
      state.songs = res.songs.map((s, idx) => ({
        id: s.id || `song_${idx}`,
        title: s.title || "Untitled",
        artist: s.artist || "AD Music",
        album: s.album || "General",
        fileId: s.fileId || "",
        audioUrl: s.audioUrl || "",
        coverUrl: resolveImg(s.coverUrl)
      }));
      safeSet(CONFIG.STORAGE_KEYS.SONGS_CACHE, state.songs.slice(0, 700));
      renderTracksList();
    }

    if (res.broadcast && res.broadcast.message) {
      const dismissedId = localStorage.getItem(CONFIG.STORAGE_KEYS.DISMISSED_BCAST);
      if (dismissedId !== res.broadcast.id) {
        dom.broadcastText.textContent = "📢 " + res.broadcast.message;
        dom.broadcastBanner.dataset.bcastId = res.broadcast.id;
        dom.broadcastBanner.classList.remove("hidden");
      }
    }

    if (showAlert) alert(`Library updated (${state.songs.length} songs).`);
  } catch (err) {
    if (showAlert) alert("Library sync error: " + err.message);
  }
}

/* ---------------- WEB AUDIO EQ ---------------- */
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

    let node = source;
    node.connect(bass);
    node = bass;
    filters.forEach((f) => { node.connect(f); node = f; });
    node.connect(analyser);
    analyser.connect(ctx.destination);

    state.audioCtx = ctx;
    state.analyser = analyser;
    state.sourceNode = source;
    state.eqFilters = filters;
    state.bassFilter = bass;
  } catch {}
}

function resumeAudioCtx() {
  if (state.audioCtx && state.audioCtx.state === "suspended") {
    state.audioCtx.resume().catch(() => {});
  }
}

function applyEqSettings() {
  const bands = Array.from(dom.eqSliders).map((s) => Number(s.value));
  const bass = Number(dom.bassBoost.value);
  state.eqFilters.forEach((f, i) => { f.gain.value = bands[i] ?? 0; });
  if (state.bassFilter) state.bassFilter.gain.value = bass;
  safeSet(CONFIG.STORAGE_KEYS.EQ, { bands, bass, preset: dom.eqPreset.value });
}

/* ---------------- PLAYBACK + JSONP STREAM FALLBACK ---------------- */
function setRadioModeUI(active) {
  state.isRadio = active;
  dom.radioStatusBar.classList.toggle("hidden", !active);
  dom.seekSection.classList.toggle("hidden", active);
}

function playSongAtIndex(filteredIdx) {
  const list = getFilteredSongs();
  if (!list.length) return;
  const safeIdx = ((filteredIdx % list.length) + list.length) % list.length;
  const song = list[safeIdx];

  const globalIdx = state.songs.findIndex((s) => s.id === song.id);
  state.currentIndex = globalIdx >= 0 ? globalIdx : safeIdx;
  state.currentRadio = null;
  state.triedJsonpStreamFallback = false;
  setRadioModeUI(false);

  const primaryUrl = song.audioUrl || (song.fileId ? `https://drive.usercontent.google.com/download?id=${encodeURIComponent(song.fileId)}&export=download&confirm=t` : "");
  dom.audio.src = primaryUrl;
  dom.title.textContent = song.title;
  dom.artist.textContent = `${song.artist} · ${song.album}`;
  dom.cover.src = resolveImg(song.coverUrl);

  updateFavAndDriveUI();
  safeSet(CONFIG.STORAGE_KEYS.LAST_STATE, {
    title: song.title,
    artist: song.artist,
    cover: resolveImg(song.coverUrl)
  });

  resumeAudioCtx();
  dom.audio.play().catch(() => {
    tryStreamViaGasJsonp(song);
  });
  renderTracksList();
}

async function tryStreamViaGasJsonp(song) {
  if (state.triedJsonpStreamFallback || !CONFIG.GAS_WEBAPP_URL || !song || !song.fileId || !state.user) return;
  state.triedJsonpStreamFallback = true;
  dom.artist.textContent = "Loading stream via server...";

  try {
    const res = await callGasJsonp({
      action: "streamAudio",
      email: state.user.email,
      deviceId: state.deviceId,
      fileId: song.fileId
    });
    if (res && res.ok && res.base64) {
      dom.audio.src = `data:${res.mimeType || "audio/mp3"};base64,${res.base64}`;
      dom.artist.textContent = `${song.artist} · ${song.album}`;
      await dom.audio.play();
    } else {
      dom.artist.textContent = "Audio unavailable";
    }
  } catch {
    dom.artist.textContent = "Audio unavailable";
  }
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
    .then(() => { dom.liveStatusText.textContent = "LIVE STREAM"; })
    .catch(() => { dom.liveStatusText.textContent = "STREAM OFFLINE"; });
  renderRadioList();
}

function togglePlayPause() {
  resumeAudioCtx();
  if (!dom.audio.src) {
    if (state.songs.length) playSongAtIndex(0);
    else if (state.radio.length) playRadioStation(state.radio[0]);
    return;
  }
  if (dom.audio.paused) dom.audio.play().catch(() => {});
  else dom.audio.pause();
}

function playNext() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur + 1) % state.radio.length]);
    return;
  }
  const list = getFilteredSongs();
  if (!list.length) return;
  if (state.shuffle) {
    playSongAtIndex(Math.floor(Math.random() * list.length));
  } else {
    const curSong = state.songs[state.currentIndex];
    const cur = list.findIndex((s) => curSong && s.id === curSong.id);
    playSongAtIndex((cur + 1) % list.length);
  }
}

function playPrev() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur - 1 + state.radio.length) % state.radio.length]);
    return;
  }
  const list = getFilteredSongs();
  if (!list.length) return;
  const curSong = state.songs[state.currentIndex];
  const cur = list.findIndex((s) => curSong && s.id === curSong.id);
  playSongAtIndex((cur - 1 + list.length) % list.length);
}

/* ---------------- LISTS ---------------- */
function getFilteredSongs() {
  const q = (dom.trackSearch.value || "").trim().toLowerCase();
  return state.songs.filter((s) => {
    const match = !q ||
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q);
    if (!match) return false;
    if (state.activeFilter === "favorites") return state.favorites.has(s.id);
    if (state.activeFilter === "offline") return state.offlineList.includes(s.id);
    return true;
  });
}

function renderTracksList() {
  const list = getFilteredSongs();
  dom.tracksList.innerHTML = "";
  if (!list.length) {
    dom.tracksList.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Koi song nahi mila. Settings mein Refresh Library karein.</div>`;
    return;
  }

  const activeSong = state.songs[state.currentIndex];
  const frag = document.createDocumentFragment();
  list.forEach((song, idx) => {
    const item = document.createElement("div");
    item.className = "list-item" + (!state.isRadio && activeSong && activeSong.id === song.id ? " playing" : "");

    const img = document.createElement("img");
    img.className = "list-thumb";
    img.src = resolveImg(song.coverUrl);
    img.loading = "lazy";
    img.onerror = () => { img.src = CONFIG.DEFAULT_LOGO; };

    const meta = document.createElement("div");
    meta.className = "list-meta";
    meta.innerHTML = `<div class="list-title">${escapeHtml(song.title)}</div><div class="list-sub">${escapeHtml(song.artist)} · ${escapeHtml(song.album)}</div>`;

    item.appendChild(img);
    item.appendChild(meta);
    item.addEventListener("click", () => {
      playSongAtIndex(idx);
      switchTab("player");
    });
    frag.appendChild(item);
  });
  dom.tracksList.appendChild(frag);
}

function renderRadioList() {
  const q = (dom.radioSearch.value || "").trim().toLowerCase();
  const filtered = state.radio.filter((r) => !q || r.name.toLowerCase().includes(q));
  dom.radioCount.textContent = `${filtered.length} Stations`;
  dom.radioList.innerHTML = "";

  const frag = document.createDocumentFragment();
  filtered.forEach((st) => {
    const isCur = state.isRadio && state.currentRadio && state.currentRadio.id === st.id;
    const item = document.createElement("div");
    item.className = "list-item" + (isCur ? " playing" : "");

    const img = document.createElement("img");
    img.className = "list-thumb";
    img.src = resolveImg(st.thumb);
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

/* ---------------- ADMIN ACTIONS (MATCHES CODE.GS) ---------------- */
async function adminScanDrive() {
  if (!state.user) return;
  dom.adminDriveSyncBtn.disabled = true;
  dom.adminDriveSyncBtn.textContent = "Scanning Drive...";
  try {
    const res = await callGasPost({ action: "syncDriveFolder", email: state.user.email });
    alert((res && res.message) || (res && res.error) || "Done");
    fetchLibraryFromGas(false);
  } finally {
    dom.adminDriveSyncBtn.disabled = false;
    dom.adminDriveSyncBtn.textContent = "☁️ Scan Drive Folder & Import Songs";
  }
}

async function adminSendBroadcast() {
  if (!state.user) return;
  const message = dom.broadcastInput.value.trim();
  const res = await callGasPost({ action: "sendBroadcast", email: state.user.email, message });
  alert((res && res.message) || (res && res.error) || "Updated");
}

async function adminCreateCode() {
  if (!state.user) return;
  const code = dom.newCodeInput.value.trim().toUpperCase();
  const recipientEmail = dom.newCodeEmail.value.trim().toLowerCase();
  if (!code) return alert("Code likhein.");

  const res = await callGasPost({
    action: "manageCode",
    subAction: "CREATE",
    email: state.user.email,
    code,
    role: "USER",
    maxUses: 1,
    recipientEmail
  });
  if (res && res.ok) {
    dom.newCodeInput.value = "";
    dom.newCodeEmail.value = "";
    alert(`Code ${res.code} created!` + (res.mailSent ? " Email bhi bhej diya gaya." : ""));
    adminLoadData();
  } else {
    alert((res && res.error) || "Failed");
  }
}

async function adminLoadData() {
  if (!state.user) return;
  dom.adminListsBox.innerHTML = "Loading...";
  const res = await callGasJsonp({
    action: "getAdminData",
    email: state.user.email,
    deviceId: state.deviceId
  });
  if (!res || !res.ok) {
    dom.adminListsBox.textContent = (res && res.error) || "Failed";
    return;
  }

  let html = `<strong>Active Codes (${res.codes.length}):</strong>`;
  res.codes.forEach((c) => {
    html += `<div style="display:flex;justify-content:space-between;align-items:center;background:var(--surface-2);padding:6px 10px;border-radius:8px;">
      <span>${escapeHtml(c.code)} (${c.usedCount}/${c.maxUses})</span>
      <button class="danger-btn" style="padding:4px 8px;font-size:0.75rem;" onclick="adminRevokeCode('${escapeHtml(c.code)}')">Revoke</button>
    </div>`;
  });

  html += `<strong style="margin-top:6px;">Users (${res.users.length}):</strong>`;
  res.users.forEach((u) => {
    html += `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;background:var(--surface-2);padding:6px 10px;border-radius:8px;flex-wrap:wrap;">
      <span>${escapeHtml(u.name)} (${escapeHtml(u.email)}) · ${u.status}${u.deviceLocked ? " 🔒" : ""}</span>
      <div style="display:flex;gap:4px;">
        <button class="secondary-btn" style="padding:4px 8px;font-size:0.75rem;" onclick="adminResetDevice('${escapeHtml(u.email)}')">Reset Device</button>
        <button class="danger-btn" style="padding:4px 8px;font-size:0.75rem;" onclick="adminToggleBlock('${escapeHtml(u.email)}','${u.status === "BLOCKED" ? "ACTIVE" : "BLOCKED"}')">${u.status === "BLOCKED" ? "Unblock" : "Block"}</button>
      </div>
    </div>`;
  });
  dom.adminListsBox.innerHTML = html;
}

window.adminRevokeCode = async (code) => {
  await callGasPost({ action: "manageCode", subAction: "REVOKE", email: state.user.email, code });
  adminLoadData();
};

window.adminResetDevice = async (targetEmail) => {
  const res = await callGasPost({ action: "manageUser", subAction: "RESET_DEVICE", email: state.user.email, targetEmail });
  alert((res && res.message) || "Device reset");
  adminLoadData();
};

window.adminToggleBlock = async (targetEmail, status) => {
  await callGasPost({ action: "manageUser", email: state.user.email, targetEmail, status });
  adminLoadData();
};

/* ---------------- 360° VISUALIZER ---------------- */
function startVisualizerLoop() {
  const canvas = dom.canvas;
  const ctx = canvas.getContext("2d");
  const freqData = new Uint8Array(64);
  let phase = 0;

  function draw() {
    requestAnimationFrame(draw);
    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const baseR = Math.min(w, h) * 0.295;

    ctx.clearRect(0, 0, w, h);

    let hasBars = false;
    if (state.analyser && state.isPlaying && !state.isRadio) {
      state.analyser.getByteFrequencyData(freqData);
      hasBars = freqData.some((v) => v > 4);
    }

    const bars = 64;
    for (let i = 0; i < bars; i++) {
      let amp = 3;
      if (hasBars) {
        amp = 4 + (freqData[i % freqData.length] / 255) * 36;
      } else if (state.isPlaying) {
        phase += 0.0018;
        amp = 5 + Math.abs(Math.sin(phase + i * 0.25)) * 14;
      }

      const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + Math.cos(angle) * baseR;
      const y1 = cy + Math.sin(angle) * baseR;
      const x2 = cx + Math.cos(angle) * (baseR + amp);
      const y2 = cy + Math.sin(angle) * (baseR + amp);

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

/* ---------------- UI HELPERS & EVENTS ---------------- */
function switchTab(tab) {
  dom.tabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  dom.views.forEach((v) => v.classList.toggle("active", v.id === `view-${tab}`));
}

function updateFavAndDriveUI() {
  const id = state.isRadio
    ? (state.currentRadio && state.currentRadio.id)
    : (state.songs[state.currentIndex] && state.songs[state.currentIndex].id);
  const isFav = !!(id && state.favorites.has(id));
  dom.favTrackBtn.textContent = isFav ? "♥ Favorited" : "♡ Favorite";
  dom.favTrackBtn.classList.toggle("active-state", isFav);
  dom.radioFavBtn.textContent = isFav ? "♥" : "♡";

  const isOff = !state.isRadio && id && state.offlineList.includes(id);
  dom.offlineSaveBtn.textContent = isOff ? "✓ Saved Offline" : "⬇ Save Offline";
  dom.offlineSaveBtn.classList.toggle("active-state", !!isOff);

  dom.driveTitle.textContent = dom.title.textContent;
  dom.driveArtist.textContent = dom.artist.textContent;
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
  dom.tabs.forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
  dom.loginBtn.addEventListener("click", handleSignIn);
  dom.logoutBtn.addEventListener("click", handleSignOut);

  dom.dismissBroadcastBtn.addEventListener("click", () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.DISMISSED_BCAST, dom.broadcastBanner.dataset.bcastId || "");
    dom.broadcastBanner.classList.add("hidden");
  });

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
  });

  const toggleFav = () => {
    const id = state.isRadio
      ? (state.currentRadio && state.currentRadio.id)
      : (state.songs[state.currentIndex] && state.songs[state.currentIndex].id);
    if (!id) return;
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    safeSet(CONFIG.STORAGE_KEYS.FAVS, Array.from(state.favorites));
    updateFavAndDriveUI();
    renderTracksList();
  };
  dom.favTrackBtn.addEventListener("click", toggleFav);
  dom.radioFavBtn.addEventListener("click", toggleFav);

  dom.offlineSaveBtn.addEventListener("click", () => {
    if (state.isRadio) return;
    const song = state.songs[state.currentIndex];
    if (!song) return;
    if (state.offlineList.includes(song.id)) {
      state.offlineList = state.offlineList.filter((x) => x !== song.id);
    } else {
      state.offlineList.push(song.id);
    }
    safeSet(CONFIG.STORAGE_KEYS.OFFLINE, state.offlineList);
    updateFavAndDriveUI();
    renderTracksList();
  });

  dom.radioMuteBtn.addEventListener("click", () => {
    dom.audio.muted = !dom.audio.muted;
    dom.radioMuteBtn.textContent = dom.audio.muted ? "🔇" : "🔊";
  });

  dom.audio.addEventListener("play", () => {
    state.isPlaying = true;
    dom.playPauseBtn.textContent = "⏸";
    dom.drivePlay.textContent = "⏸";
  });

  dom.audio.addEventListener("pause", () => {
    state.isPlaying = false;
    dom.playPauseBtn.textContent = "▶";
    dom.drivePlay.textContent = "▶";
  });

  dom.audio.addEventListener("error", () => {
    if (!state.isRadio && state.songs[state.currentIndex]) {
      tryStreamViaGasJsonp(state.songs[state.currentIndex]);
    }
  });

  dom.audio.addEventListener("timeupdate", () => {
    if (state.isRadio) return;
    const cur = dom.audio.currentTime || 0;
    const dur = dom.audio.duration || 0;
    dom.currentTime.textContent = formatTime(cur);
    dom.totalDuration.textContent = formatTime(dur);
    if (dur > 0) dom.seekBar.value = (cur / dur) * 100;
  });

  dom.seekBar.addEventListener("input", () => {
    if (!state.isRadio && dom.audio.duration) {
      dom.audio.currentTime = (Number(dom.seekBar.value) / 100) * dom.audio.duration;
    }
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
  dom.filterPills.forEach((p) => {
    p.addEventListener("click", () => {
      dom.filterPills.forEach((x) => x.classList.remove("active"));
      p.classList.add("active");
      state.activeFilter = p.dataset.filter;
      renderTracksList();
    });
  });

  dom.radioSearch.addEventListener("input", renderRadioList);

  dom.eqPreset.addEventListener("change", () => {
    const vals = CONFIG.PRESETS[dom.eqPreset.value] || [0, 0, 0, 0, 0];
    dom.eqSliders.forEach((s, i) => { s.value = vals[i] ?? 0; });
    applyEqSettings();
  });
  dom.eqSliders.forEach((s) => s.addEventListener("input", () => { dom.eqPreset.value = "flat"; applyEqSettings(); }));
  dom.bassBoost.addEventListener("input", applyEqSettings);

  dom.syncBtn.addEventListener("click", () => fetchLibraryFromGas(true));
  dom.clearCacheBtn.addEventListener("click", () => {
    Object.values(CONFIG.STORAGE_KEYS).forEach((k) => {
      if (k !== CONFIG.STORAGE_KEYS.USER && k !== CONFIG.STORAGE_KEYS.DEVICE_ID) localStorage.removeItem(k);
    });
    alert("Cache cleared! Refreshing library...");
    fetchLibraryFromGas(false);
  });

  dom.adminDriveSyncBtn.addEventListener("click", adminScanDrive);
  dom.sendBroadcastBtn.addEventListener("click", adminSendBroadcast);
  dom.createCodeBtn.addEventListener("click", adminCreateCode);
  dom.loadAdminDataBtn.addEventListener("click", adminLoadData);

  dom.timerOpts.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mins = Number(btn.dataset.mins || 0);
      if (state.sleepTimerId) clearTimeout(state.sleepTimerId);
      if (mins > 0) {
        state.sleepTimerId = setTimeout(() => {
          dom.audio.pause();
          dom.timerStatus.textContent = "Sleep timer finished.";
        }, mins * 60000);
        dom.timerStatus.textContent = `Timer active: ${mins} mins`;
      } else {
        dom.timerStatus.textContent = "Timer off.";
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
