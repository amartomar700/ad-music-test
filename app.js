/* =====================================================================
   AD MUSIC — COMPLETE FRONTEND ENGINE (SYNCED WITH CODE.GS v5.3.0)
   ===================================================================== */

const CONFIG = {
  // Apna Google Apps Script Web App URL yahan daalein:
  GAS_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbwSr-j8h-BR8mgzU2c-9K0yuLokz7qcTAV8uxsW3ih8XLOADPCamdIg6OxIt7sNsZqQ/exec",
  DEFAULT_LOGO: "thumb/logo.png",
  STORAGE_KEYS: {
    USER: "ad_music_user_v7",
    DEVICE_ID: "ad_music_device_v7",
    FAVS: "ad_music_favs_v7",
    OFFLINE: "ad_music_offline_v7",
    SONGS: "ad_music_songs_v7",
    AUDIO_PREFS: "ad_music_audio_prefs_v7",
    ENGINE_PREFS: "ad_music_engine_prefs_v7",
    DISMISSED_BCAST: "ad_music_bcast_v7"
  },
  EQ_PRESETS: {
    normal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    dance: [6, 5, 3, 0, -1, 1, 4, 5, 4, 2],
    folk: [2, 3, 2, 1, 2, 3, 3, 2, 1, 0],
    hiphop: [7, 6, 3, 1, -1, 1, 2, 1, 3, 4],
    pop: [-1, 2, 5, 6, 4, 1, -1, 1, 3, 4]
  },
  FX_MODES: {
    pure: { bass: 0, treble: 0, punch: 2, q: 1.0 },
    solid: { bass: 4, treble: 1, punch: 5, q: 1.4 },
    around: { bass: 2, treble: 3, punch: 4, q: 0.8 },
    strong: { bass: 6, treble: 3, punch: 7, q: 1.6 },
    steady: { bass: 2, treble: 1, punch: 3, q: 1.1 },
    resonant: { bass: 3, treble: -2, punch: 4, q: 1.8 },
    amiable: { bass: 2, treble: 2, punch: 3, q: 1.0 },
    tall: { bass: 1, treble: 5, punch: 4, q: 1.2 },
    color: { bass: 4, treble: 4, punch: 5, q: 1.3 },
    crisp: { bass: 0, treble: 6, punch: 4, q: 1.5 },
    bright: { bass: -1, treble: 7, punch: 3, q: 1.2 },
    express: { bass: 5, treble: 5, punch: 6, q: 1.4 }
  },
  RADIO_STATIONS: [
    { id: "rad_1", name: "CINA Radio 1650 AM", genre: "Live Radio • World", stream: "https://listen.cineradio.ca:8000/stream", thumb: "thumb/logo.png" },
    { id: "rad_2", name: "Radio Mirchi Hits", genre: "Hindi & Bollywood", stream: "https://streams.ilovemusic.de/iloveradio17.mp3", thumb: "thumb/logo.png" },
    { id: "rad_3", name: "Chill & Beats FM", genre: "Lounge & Beats", stream: "https://streams.ilovemusic.de/iloveradio6.mp3", thumb: "thumb/logo.png" },
    { id: "rad_4", name: "Non-Stop Dance Radio", genre: "Electronic & Club", stream: "https://streams.ilovemusic.de/iloveradio2.mp3", thumb: "thumb/logo.png" }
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
  repeatMode: 0, // 0: off, 1: all, 2: one
  activeFilter: "all",
  selectedAlbum: "",
  favorites: new Set(),
  offlineIds: [],
  user: null,
  deviceId: "",
  sleepTimerId: null,
  crossfadeSec: 0,
  fading: false,
  audioCtx: null,
  analyser: null,
  sourceNode: null,
  eqNodes: [],
  bassNode: null,
  trebleNode: null,
  preampNode: null,
  compressorNode: null,
  triedJsonpFallback: false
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

  topTabs: document.querySelectorAll(".top-tab"),
  views: document.querySelectorAll(".view"),

  broadcastBanner: $("broadcast-banner"),
  broadcastText: $("broadcast-text"),
  dismissBroadcastBtn: $("dismiss-broadcast-btn"),

  statusDot: $("status-dot"),
  serverStatusText: $("server-status-text"),
  activeFilterBadge: $("active-filter-badge"),

  labelMusic: $("label-music"),
  labelRadio: $("label-radio"),
  modeToggleSwitch: $("mode-toggle-switch"),

  canvas: $("visualizer-canvas"),
  cover: $("player-cover"),
  discAdLabel: $("disc-ad-label"),
  title: $("track-title"),
  artist: $("track-artist"),

  volToggleBtn: $("vol-toggle-btn"),
  repeatBtn: $("repeat-btn"),
  shuffleBtn: $("shuffle-btn"),
  favTrackBtn: $("fav-track-btn"),
  offlineSaveBtn: $("offline-save-btn"),
  trimBtn: $("trim-btn"),

  seekSection: $("seek-section"),
  seekBar: $("seek-bar"),
  currentTime: $("current-time"),
  totalDuration: $("total-duration"),

  rewind10Btn: $("rewind-10-btn"),
  prevBtn: $("prev-btn"),
  playPauseBtn: $("play-pause-btn"),
  playPauseGlyph: $("play-pause-glyph"),
  nextBtn: $("next-btn"),
  forward10Btn: $("forward-10-btn"),

  trackSearch: $("track-search"),
  chipBtns: document.querySelectorAll(".chip-btn"),
  tracksList: $("tracks-list"),

  eqEnableToggle: $("eq-enable-toggle"),
  presetPills: document.querySelectorAll(".preset-pill"),
  eq10Sliders: document.querySelectorAll(".eq-10-slider"),
  sfxEnableToggle: $("sfx-enable-toggle"),
  tempoSlider: $("tempo-slider"),
  tempoValText: $("tempo-val-text"),
  punchSlider: $("punch-slider"),
  punchValText: $("punch-val-text"),
  extraBassToggle: $("extra-bass-toggle"),
  fxChips: document.querySelectorAll(".fx-chip"),
  bassDialSlider: $("bass-dial-slider"),
  bassDialPill: $("bass-dial-pill"),
  trebleDialSlider: $("treble-dial-slider"),
  trebleDialPill: $("treble-dial-pill"),
  masterVolSlider: $("master-vol-slider"),
  masterVolText: $("master-vol-text"),
  preampSlider: $("preamp-slider"),
  preampValText: $("preamp-val-text"),
  sleepTimerLabel: $("sleep-timer-label"),
  sleepChips: document.querySelectorAll("[data-sleep]"),
  crossfadeLabel: $("crossfade-label"),
  fadeChips: document.querySelectorAll("[data-fade]"),
  openCarModeBtn: $("open-car-mode-btn"),
  autodjToggle: $("autodj-toggle"),

  profileName: $("profile-name"),
  profileEmail: $("profile-email"),
  profileRoleBadge: $("profile-role-badge"),
  clearOfflineBtn: $("clear-offline-btn"),
  offlineCountNum: $("offline-count-num"),
  signOutBtn: $("sign-out-btn"),

  preloadNextChk: $("preload-next-chk"),
  skipSilenceChk: $("skip-silence-chk"),
  accentDots: document.querySelectorAll(".accent-dot"),

  uploadTitle: $("upload-title"),
  uploadArtist: $("upload-artist"),
  uploadAlbum: $("upload-album"),
  uploadFileInput: $("upload-file-input"),
  uploadSongBtn: $("upload-song-btn"),
  uploadStatusMsg: $("upload-status-msg"),

  openMessagesBtn: $("open-messages-btn"),
  openInfoBtn: $("open-info-btn"),

  adminControlCard: $("admin-control-card"),
  syncDriveBtn: $("sync-drive-btn"),
  broadcastTextarea: $("broadcast-textarea"),
  sendBroadcastBtn: $("send-broadcast-btn"),
  pendingCount: $("pending-count"),
  pendingList: $("pending-list"),
  genCodeInput: $("gen-code-input"),
  genEmailInput: $("gen-email-input"),
  genRoleSelect: $("gen-role-select"),
  generateCodeBtn: $("generate-code-btn"),
  activeCodesList: $("active-codes-list"),
  registeredUsersList: $("registered-users-list"),

  radioSearch: $("radio-search"),
  radioCountBadge: $("radio-count-badge"),
  radioList: $("radio-list"),

  driveOverlay: $("drive-mode-overlay"),
  closeDriveBtn: $("close-drive-btn"),
  driveMusicPill: $("drive-music-pill"),
  driveRadioPill: $("drive-radio-pill"),
  driveTrackTitle: $("drive-track-title"),
  driveTrackSub: $("drive-track-sub"),
  drivePrevBtn: $("drive-prev-btn"),
  drivePlayBtn: $("drive-play-btn"),
  driveNextBtn: $("drive-next-btn")
};

/* ---------------- STORAGE & UTILITIES ---------------- */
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
      localStorage.removeItem(CONFIG.STORAGE_KEYS.SONGS);
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
}

function getDeviceId() {
  let id = localStorage.getItem(CONFIG.STORAGE_KEYS.DEVICE_ID);
  if (!id) {
    id = "DEV-" + Math.random().toString(36).slice(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
    localStorage.setItem(CONFIG.STORAGE_KEYS.DEVICE_ID, id);
  }
  return id;
}

function resolveCover(src) {
  if (!src || typeof src !== "string") return CONFIG.DEFAULT_LOGO;
  const s = src.trim();
  if (!s) return CONFIG.DEFAULT_LOGO;
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("thumb/")) return s;
  return CONFIG.DEFAULT_LOGO;
}

function setCoverWithFallback(imgEl, src, showAdOverlay) {
  const resolved = resolveCover(src);
  imgEl.src = resolved;
  imgEl.onerror = () => {
    if (imgEl.src !== location.origin + "/" + CONFIG.DEFAULT_LOGO) {
      imgEl.src = CONFIG.DEFAULT_LOGO;
    }
    if (showAdOverlay && dom.discAdLabel) dom.discAdLabel.classList.remove("hidden");
  };
  if (showAdOverlay && dom.discAdLabel) {
    const isCustomTrackArt = resolved !== CONFIG.DEFAULT_LOGO && !state.isRadio && state.currentIndex >= 0;
    dom.discAdLabel.classList.toggle("hidden", isCustomTrackArt);
  }
}

function setStatusPill(text, isLive = false) {
  dom.serverStatusText.textContent = text;
  dom.statusDot.classList.toggle("live", !!isLive);
}

function updateFilterBadge() {
  const fMap = { all: "All", favorites: "Favorites", offline: "Offline", albums: "Albums" };
  const modeLabel = state.isRadio ? "Radio" : "All";
  const subLabel = state.selectedAlbum ? state.selectedAlbum : (fMap[state.activeFilter] || "All");
  dom.activeFilterBadge.textContent = `🌐 ${modeLabel} • ${subLabel}`;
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

/* ---------------- GAS JSONP & POST ---------------- */
function gasJsonp(params) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.GAS_WEBAPP_URL) return reject(new Error("GAS_WEBAPP_URL not set"));
    const cb = "adMusicCb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const url = new URL(CONFIG.GAS_WEBAPP_URL);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
    url.searchParams.set("callback", cb);

    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Timeout"));
    }, 25000);

    function cleanup() {
      clearTimeout(timer);
      delete window[cb];
      if (script.parentNode) script.parentNode.removeChild(script);
    }

    window[cb] = (data) => {
      cleanup();
      resolve(data);
    };
    script.onerror = () => {
      cleanup();
      reject(new Error("JSONP network error"));
    };
    script.src = url.toString();
    document.body.appendChild(script);
  });
}

async function gasPost(payload) {
  if (!CONFIG.GAS_WEBAPP_URL) throw new Error("GAS_WEBAPP_URL not set");
  const res = await fetch(CONFIG.GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  return res.json();
}

/* ---------------- INIT & PERSISTED PREFS ---------------- */
function init() {
  state.deviceId = getDeviceId();
  loadPersistedState();
  bindEvents();
  initAudioEngine();
  applyAudioControlsToEngine();
  updateFilterBadge();
  renderTracksList();
  renderRadioList();
  startVisualizer();
  registerServiceWorker();

  if (CONFIG.GAS_WEBAPP_URL) {
    if (state.user && state.user.email) {
      applyProfileUI(state.user);
      syncLibrary(false);
    } else {
      setStatusPill("SIGN IN REQUIRED", false);
      dom.loginScreen.classList.remove("hidden");
    }
  } else {
    setStatusPill("LOCAL READY • Set Web App URL", true);
  }
}

function loadPersistedState() {
  state.favorites = new Set(safeGet(CONFIG.STORAGE_KEYS.FAVS, []));
  state.offlineIds = safeGet(CONFIG.STORAGE_KEYS.OFFLINE, []);
  state.songs = safeGet(CONFIG.STORAGE_KEYS.SONGS, []);
  state.user = safeGet(CONFIG.STORAGE_KEYS.USER, null);

  dom.offlineCountNum.textContent = String(state.offlineIds.length);
  if (state.user) applyProfileUI(state.user);

  const eng = safeGet(CONFIG.STORAGE_KEYS.ENGINE_PREFS, {
    preloadNext: true,
    skipSilence: true,
    accent: "#f59e0b"
  });
  dom.preloadNextChk.checked = eng.preloadNext !== false;
  dom.skipSilenceChk.checked = eng.skipSilence !== false;
  if (eng.accent) applyAccentColor(eng.accent);

  const ap = safeGet(CONFIG.STORAGE_KEYS.AUDIO_PREFS, {
    eqEnabled: true,
    sfxEnabled: true,
    bands: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    tempo: 1,
    punch: 4,
    extraBass: false,
    fx: "resonant",
    bass: 3,
    treble: -2,
    volume: 25,
    preamp: 100,
    crossfade: 0,
    autodj: false
  });

  dom.eqEnableToggle.checked = ap.eqEnabled !== false;
  dom.sfxEnableToggle.checked = ap.sfxEnabled !== false;
  dom.eq10Sliders.forEach((sl, idx) => { sl.value = ap.bands[idx] ?? 0; });
  dom.tempoSlider.value = ap.tempo ?? 1;
  dom.tempoValText.textContent = `${Number(dom.tempoSlider.value).toFixed(1)}x`;
  dom.punchSlider.value = ap.punch ?? 4;
  dom.punchValText.textContent = String(dom.punchSlider.value);
  dom.extraBassToggle.checked = !!ap.extraBass;

  dom.fxChips.forEach((c) => c.classList.toggle("active", c.dataset.fx === (ap.fx || "resonant")));
  dom.bassDialSlider.value = ap.bass ?? 3;
  dom.trebleDialSlider.value = ap.treble ?? -2;
  updateDialBadges();

  dom.masterVolSlider.value = ap.volume ?? 25;
  dom.masterVolText.textContent = `${dom.masterVolSlider.value}%`;
  dom.preampSlider.value = ap.preamp ?? 100;
  dom.preampValText.textContent = `${dom.preampSlider.value}%`;

  state.crossfadeSec = Number(ap.crossfade || 0);
  dom.crossfadeLabel.textContent = state.crossfadeSec ? `${state.crossfadeSec}s` : "Off";
  dom.fadeChips.forEach((b) => b.classList.toggle("active", Number(b.dataset.fade) === state.crossfadeSec));

  dom.autodjToggle.checked = !!ap.autodj;
}

function saveAudioPrefs() {
  const activeFx = document.querySelector(".fx-chip.active");
  safeSet(CONFIG.STORAGE_KEYS.AUDIO_PREFS, {
    eqEnabled: dom.eqEnableToggle.checked,
    sfxEnabled: dom.sfxEnableToggle.checked,
    bands: Array.from(dom.eq10Sliders).map((s) => Number(s.value)),
    tempo: Number(dom.tempoSlider.value),
    punch: Number(dom.punchSlider.value),
    extraBass: dom.extraBassToggle.checked,
    fx: activeFx ? activeFx.dataset.fx : "resonant",
    bass: Number(dom.bassDialSlider.value),
    treble: Number(dom.trebleDialSlider.value),
    volume: Number(dom.masterVolSlider.value),
    preamp: Number(dom.preampSlider.value),
    crossfade: state.crossfadeSec,
    autodj: dom.autodjToggle.checked
  });
}

function saveEnginePrefs() {
  const currentAccent = getComputedStyle(document.documentElement).getPropertyValue("--amber").trim();
  safeSet(CONFIG.STORAGE_KEYS.ENGINE_PREFS, {
    preloadNext: dom.preloadNextChk.checked,
    skipSilence: dom.skipSilenceChk.checked,
    accent: currentAccent
  });
}

function applyAccentColor(hex) {
  document.documentElement.style.setProperty("--amber", hex);
}

/* ---------------- AUTH & BACKEND SYNC ---------------- */
function applyProfileUI(user) {
  dom.loginScreen.classList.add("hidden");
  dom.profileName.textContent = user.name || user.email;
  dom.profileEmail.textContent = user.email || "";
  const role = String(user.role || "USER").toUpperCase();
  dom.profileRoleBadge.textContent = role;
  dom.adminControlCard.classList.toggle("hidden", role !== "ADMIN");
}

async function handleAuthLogin() {
  const name = dom.loginNameInput.value.trim();
  const email = dom.loginEmailInput.value.trim().toLowerCase();
  const accessCode = dom.accessInput.value.trim().toUpperCase();

  if (!email) {
    dom.loginError.textContent = "Email address zaroori hai.";
    return;
  }

  dom.loginBtn.disabled = true;
  dom.loginError.textContent = "Verifying...";
  setStatusPill("AUTH • Connecting...", false);

  try {
    const res = await gasPost({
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
      applyProfileUI(res.user);
      syncLibrary(false);
    } else {
      dom.loginError.textContent = (res && res.error) || "Sign in failed.";
      setStatusPill("AUTH FAILED", false);
    }
  } catch (err) {
    dom.loginError.textContent = "Network error: " + err.message;
  } finally {
    dom.loginBtn.disabled = false;
  }
}

async function handleSignOut() {
  if (CONFIG.GAS_WEBAPP_URL && state.user && state.user.email) {
    try {
      await gasPost({
        action: "manageUser",
        subAction: "SELF_SIGNOUT",
        email: state.user.email,
        deviceId: state.deviceId
      });
    } catch {}
  }
  localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
  state.user = null;
  dom.profileName.textContent = "Guest";
  dom.profileEmail.textContent = "";
  dom.profileRoleBadge.textContent = "USER";
  if (CONFIG.GAS_WEBAPP_URL) {
    setStatusPill("SIGNED OUT", false);
    dom.loginScreen.classList.remove("hidden");
  }
}

async function syncLibrary(showFeedback = true) {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user || !state.user.email) return;
  setStatusPill("SYNCING • Fetching Library...", false);

  try {
    const res = await gasJsonp({
      action: "getLibrary",
      email: state.user.email,
      deviceId: state.deviceId
    });

    if (!res || !res.ok) {
      if (res && (res.error === "DEVICE_MISMATCH" || res.error === "Unauthorized")) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
        dom.loginScreen.classList.remove("hidden");
      }
      setStatusPill("SYNC ERROR", false);
      return;
    }

    if (Array.isArray(res.songs)) {
      state.songs = res.songs.map((s, idx) => ({
        id: s.id || `tr_${idx}`,
        title: s.title || "Untitled Track",
        artist: s.artist || "AD Music",
        album: s.album || "General",
        fileId: s.fileId || "",
        audioUrl: s.audioUrl || "",
        coverUrl: resolveCover(s.coverUrl)
      }));
      safeSet(CONFIG.STORAGE_KEYS.SONGS, state.songs.slice(0, 700));
      renderTracksList();
    }

    if (res.broadcast && res.broadcast.message) {
      const dismissed = localStorage.getItem(CONFIG.STORAGE_KEYS.DISMISSED_BCAST);
      if (dismissed !== res.broadcast.id) {
        dom.broadcastText.textContent = "📢 " + res.broadcast.message;
        dom.broadcastBanner.dataset.bid = res.broadcast.id;
        dom.broadcastBanner.classList.remove("hidden");
      }
    }

    setStatusPill(`ONLINE • ${state.songs.length} Tracks`, true);
    if (String(state.user.role || "").toUpperCase() === "ADMIN") {
      loadAdminPanelData();
    }
    if (showFeedback) alert(`Synced ${state.songs.length} tracks!`);
  } catch (err) {
    setStatusPill("OFFLINE CACHE READY", false);
    if (showFeedback) alert("Sync failed: " + err.message);
  }
}

/* ---------------- WEB AUDIO 10-BAND EQ & SOUND EFFECTS ---------------- */
function initAudioEngine() {
  if (state.audioCtx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;

    const source = ctx.createMediaElementSource(dom.audio);
    const preamp = ctx.createGain();
    const bass = ctx.createBiquadFilter();
    bass.type = "lowshelf";
    bass.frequency.value = 110;

    const treble = ctx.createBiquadFilter();
    treble.type = "highshelf";
    treble.frequency.value = 4500;

    const freqs = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    const eqNodes = freqs.map((f, idx) => {
      const node = ctx.createBiquadFilter();
      node.type = idx === 0 ? "lowshelf" : idx === freqs.length - 1 ? "highshelf" : "peaking";
      node.frequency.value = f;
      node.Q.value = 1.4;
      node.gain.value = 0;
      return node;
    });

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;

    let chain = source;
    chain.connect(preamp);
    chain = preamp;
    chain.connect(bass);
    chain = bass;
    eqNodes.forEach((n) => { chain.connect(n); chain = n; });
    chain.connect(treble);
    chain = treble;
    chain.connect(compressor);
    chain = compressor;
    chain.connect(analyser);
    analyser.connect(ctx.destination);

    state.audioCtx = ctx;
    state.analyser = analyser;
    state.sourceNode = source;
    state.preampNode = preamp;
    state.bassNode = bass;
    state.trebleNode = treble;
    state.eqNodes = eqNodes;
    state.compressorNode = compressor;
  } catch {}
}

function resumeAudioEngine() {
  if (state.audioCtx && state.audioCtx.state === "suspended") {
    state.audioCtx.resume().catch(() => {});
  }
}

function updateDialBadges() {
  const b = Number(dom.bassDialSlider.value);
  const t = Number(dom.trebleDialSlider.value);
  dom.bassDialPill.textContent = `Bass ${b >= 0 ? "+" : ""}${b} dB`;
  dom.trebleDialPill.textContent = `Treble ${t >= 0 ? "+" : ""}${t} dB`;
}

function applyAudioControlsToEngine() {
  updateDialBadges();

  const volRatio = Number(dom.masterVolSlider.value) / 100;
  dom.masterVolText.textContent = `${dom.masterVolSlider.value}%`;
  dom.audio.volume = Math.max(0, Math.min(1, volRatio));

  const preampPct = Number(dom.preampSlider.value);
  dom.preampValText.textContent = `${preampPct}%`;
  if (state.preampNode) {
    state.preampNode.gain.value = dom.sfxEnableToggle.checked ? (preampPct / 100) : 1;
  }

  const tempoVal = Number(dom.tempoSlider.value);
  dom.tempoValText.textContent = `${tempoVal.toFixed(1)}x`;
  if (!state.isRadio) {
    dom.audio.playbackRate = dom.sfxEnableToggle.checked ? tempoVal : 1;
  }

  const punchVal = Number(dom.punchSlider.value);
  dom.punchValText.textContent = String(punchVal);
  if (state.compressorNode) {
    state.compressorNode.ratio.value = dom.sfxEnableToggle.checked ? (1.5 + punchVal * 1.1) : 1;
  }

  const eqOn = dom.eqEnableToggle.checked;
  state.eqNodes.forEach((node, i) => {
    node.gain.value = eqOn ? Number(dom.eq10Sliders[i]?.value || 0) : 0;
  });

  const sfxOn = dom.sfxEnableToggle.checked;
  const activeFxChip = document.querySelector(".fx-chip.active");
  const fxMode = CONFIG.FX_MODES[activeFxChip?.dataset.fx || "resonant"] || CONFIG.FX_MODES.resonant;
  const extraBassBoost = dom.extraBassToggle.checked ? 5 : 0;

  if (state.bassNode) {
    state.bassNode.gain.value = sfxOn ? (Number(dom.bassDialSlider.value) + fxMode.bass * 0.35 + extraBassBoost) : 0;
  }
  if (state.trebleNode) {
    state.trebleNode.gain.value = sfxOn ? (Number(dom.trebleDialSlider.value) + fxMode.treble * 0.35) : 0;
  }
}

/* ---------------- PLAYBACK (MUSIC & RADIO) ---------------- */
function setPlayerMode(isRadioMode) {
  state.isRadio = !!isRadioMode;
  dom.modeToggleSwitch.classList.toggle("radio-active", state.isRadio);
  dom.labelMusic.classList.toggle("active", !state.isRadio);
  dom.labelRadio.classList.toggle("active", state.isRadio);
  dom.driveMusicPill.classList.toggle("active", !state.isRadio);
  dom.driveRadioPill.classList.toggle("active", state.isRadio);
  dom.seekSection.classList.toggle("hidden", state.isRadio);
  updateFilterBadge();
}

function playSongByFilteredIndex(idx) {
  const list = getFilteredSongs();
  if (!list.length) return;
  const safeIdx = ((idx % list.length) + list.length) % list.length;
  const song = list[safeIdx];

  const globalIdx = state.songs.findIndex((s) => s.id === song.id);
  state.currentIndex = globalIdx >= 0 ? globalIdx : safeIdx;
  state.currentRadio = null;
  state.triedJsonpFallback = false;
  setPlayerMode(false);

  const url = song.audioUrl || (song.fileId ? `https://drive.usercontent.google.com/download?id=${encodeURIComponent(song.fileId)}&export=download&confirm=t` : "");
  dom.audio.src = url;
  dom.audio.playbackRate = dom.sfxEnableToggle.checked ? Number(dom.tempoSlider.value) : 1;
  dom.title.textContent = song.title;
  dom.artist.textContent = `${song.artist} · ${song.album}`;
  setCoverWithFallback(dom.cover, song.coverUrl, true);
  setStatusPill("PLAYING • Music", true);

  syncActionButtonsAndDriveUI();
  resumeAudioEngine();
  dom.audio.play().catch(() => tryJsonpStream(song));
  renderTracksList();
}

async function tryJsonpStream(song) {
  if (state.triedJsonpFallback || !CONFIG.GAS_WEBAPP_URL || !song || !song.fileId || !state.user) return;
  state.triedJsonpFallback = true;
  setStatusPill("STREAMING • Via Server...", true);

  try {
    const res = await gasJsonp({
      action: "streamAudio",
      email: state.user.email,
      deviceId: state.deviceId,
      fileId: song.fileId
    });
    if (res && res.ok && res.base64) {
      dom.audio.src = `data:${res.mimeType || "audio/mp3"};base64,${res.base64}`;
      await dom.audio.play();
      setStatusPill("PLAYING • Server Stream", true);
    } else {
      setStatusPill("STREAM ERROR", false);
    }
  } catch {
    setStatusPill("STREAM ERROR", false);
  }
}

function playRadioStation(station) {
  if (!station || !station.stream) return;
  state.currentRadio = station;
  state.currentIndex = -1;
  setPlayerMode(true);

  dom.audio.src = station.stream;
  dom.audio.playbackRate = 1;
  dom.title.textContent = station.name;
  dom.artist.textContent = station.genre || "Live Radio";
  setCoverWithFallback(dom.cover, station.thumb, true);
  setStatusPill("LIVE • Radio Stream", true);

  syncActionButtonsAndDriveUI();
  resumeAudioEngine();
  dom.audio.play().catch(() => setStatusPill("RADIO UNAVAILABLE", false));
  renderRadioList();
}

function togglePlayPause() {
  resumeAudioEngine();
  if (!dom.audio.src) {
    if (state.isRadio && state.radio.length) {
      playRadioStation(state.radio[0]);
    } else if (state.songs.length) {
      playSongByFilteredIndex(0);
    } else if (state.radio.length) {
      playRadioStation(state.radio[0]);
    }
    return;
  }
  if (dom.audio.paused) dom.audio.play().catch(() => {});
  else dom.audio.pause();
}

function playNextTrack() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur + 1) % state.radio.length]);
    return;
  }
  const list = getFilteredSongs();
  if (!list.length) return;
  if (state.shuffle) {
    playSongByFilteredIndex(Math.floor(Math.random() * list.length));
  } else {
    const active = state.songs[state.currentIndex];
    const cur = list.findIndex((s) => active && s.id === active.id);
    playSongByFilteredIndex((cur + 1) % list.length);
  }
}

function playPrevTrack() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadioStation(state.radio[(cur - 1 + state.radio.length) % state.radio.length]);
    return;
  }
  const list = getFilteredSongs();
  if (!list.length) return;
  const active = state.songs[state.currentIndex];
  const cur = list.findIndex((s) => active && s.id === active.id);
  playSongByFilteredIndex((cur - 1 + list.length) % list.length);
}

/* ---------------- TRACKS & RADIO LISTS ---------------- */
function getFilteredSongs() {
  const q = (dom.trackSearch.value || "").trim().toLowerCase();
  return state.songs.filter((s) => {
    const matchesQ = !q ||
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q);
    if (!matchesQ) return false;
    if (state.selectedAlbum && s.album !== state.selectedAlbum) return false;
    if (state.activeFilter === "favorites") return state.favorites.has(s.id);
    if (state.activeFilter === "offline") return state.offlineIds.includes(s.id);
    return true;
  });
}

function renderTracksList() {
  dom.tracksList.innerHTML = "";

  // Agar Albums filter active hai aur koi album select nahi hui, toh albums dikhayein
  if (state.activeFilter === "albums" && !state.selectedAlbum) {
    const albumMap = new Map();
    state.songs.forEach((s) => {
      const alb = s.album || "General";
      albumMap.set(alb, (albumMap.get(alb) || 0) + 1);
    });
    if (!albumMap.size) {
      dom.tracksList.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Koi album nahi mila.</div>`;
      return;
    }
    albumMap.forEach((count, albName) => {
      const card = document.createElement("div");
      card.className = "song-row-card";
      card.innerHTML = `<img src="${CONFIG.DEFAULT_LOGO}" class="song-row-thumb" /><div class="song-row-info"><div class="song-row-title">${escapeHtml(albName)}</div><div class="song-row-sub">${count} tracks</div></div><span>›</span>`;
      card.addEventListener("click", () => {
        state.selectedAlbum = albName;
        updateFilterBadge();
        renderTracksList();
      });
      dom.tracksList.appendChild(card);
    });
    return;
  }

  if (state.selectedAlbum) {
    const backBar = document.createElement("div");
    backBar.className = "song-row-card";
    backBar.innerHTML = `<div class="song-row-info"><div class="song-row-title">← All Albums (${escapeHtml(state.selectedAlbum)})</div><div class="song-row-sub">Tap to return to album list</div></div>`;
    backBar.addEventListener("click", () => {
      state.selectedAlbum = "";
      updateFilterBadge();
      renderTracksList();
    });
    dom.tracksList.appendChild(backBar);
  }

  const list = getFilteredSongs();
  if (!list.length) {
    dom.tracksList.innerHTML += `<div class="muted" style="padding:18px;text-align:center;">Koi track nahi mila.</div>`;
    return;
  }

  const activeSong = state.songs[state.currentIndex];
  const frag = document.createDocumentFragment();

  list.forEach((song, idx) => {
    const isPlayingNow = !state.isRadio && activeSong && activeSong.id === song.id;
    const isFav = state.favorites.has(song.id);

    const card = document.createElement("div");
    card.className = "song-row-card" + (isPlayingNow ? " active-track" : "");

    const thumb = document.createElement("img");
    thumb.className = "song-row-thumb";
    thumb.src = resolveCover(song.coverUrl);
    thumb.loading = "lazy";
    thumb.onerror = () => { thumb.src = CONFIG.DEFAULT_LOGO; };

    const info = document.createElement("div");
    info.className = "song-row-info";
    info.innerHTML = `<div class="song-row-title">${escapeHtml(song.title)}</div><div class="song-row-sub">${escapeHtml(song.album)}</div>`;

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "row-fav-btn" + (isFav ? " active" : "");
    favBtn.textContent = isFav ? "♥" : "♡";
    favBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleFavoriteId(song.id);
    });

    card.appendChild(thumb);
    card.appendChild(info);
    card.appendChild(favBtn);
    card.addEventListener("click", () => {
      playSongByFilteredIndex(idx);
      switchTab("player");
    });

    frag.appendChild(card);
  });

  dom.tracksList.appendChild(frag);
}

function renderRadioList() {
  const q = (dom.radioSearch.value || "").trim().toLowerCase();
  const list = state.radio.filter((r) => !q || r.name.toLowerCase().includes(q) || (r.genre || "").toLowerCase().includes(q));
  dom.radioCountBadge.textContent = `${list.length} Stations`;
  dom.radioList.innerHTML = "";

  const frag = document.createDocumentFragment();
  list.forEach((st) => {
    const active = state.isRadio && state.currentRadio && state.currentRadio.id === st.id;
    const card = document.createElement("div");
    card.className = "song-row-card" + (active ? " active-track" : "");

    const thumb = document.createElement("img");
    thumb.className = "song-row-thumb";
    thumb.src = resolveCover(st.thumb);
    thumb.onerror = () => { thumb.src = CONFIG.DEFAULT_LOGO; };

    const info = document.createElement("div");
    info.className = "song-row-info";
    info.innerHTML = `<div class="song-row-title">${escapeHtml(st.name)}</div><div class="song-row-sub">${escapeHtml(st.genre || "Live Radio")}</div>`;

    card.appendChild(thumb);
    card.appendChild(info);
    card.addEventListener("click", () => {
      playRadioStation(st);
      switchTab("player");
    });
    frag.appendChild(card);
  });
  dom.radioList.appendChild(frag);
}

/* ---------------- UPLOAD & ADMIN PANEL (MATCHES CODE.GS) ---------------- */
async function handleUploadSong() {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user) {
    return alert("Pehle sign in karein.");
  }
  const title = dom.uploadTitle.value.trim();
  const artist = dom.uploadArtist.value.trim() || "AD Music";
  const album = dom.uploadAlbum.value.trim() || "[HI-BW] New Music Hindi";
  const file = dom.uploadFileInput.files && dom.uploadFileInput.files[0];

  if (!title || !file) {
    dom.uploadStatusMsg.textContent = "Song Title aur audio file dono zaroori hain.";
    return;
  }

  dom.uploadSongBtn.disabled = true;
  dom.uploadStatusMsg.textContent = "Uploading file...";

  try {
    const base64 = await fileToBase64(file);
    const res = await gasPost({
      action: "uploadSong",
      email: state.user.email,
      title,
      artist,
      album,
      fileName: file.name,
      mimeType: file.type || "audio/webm",
      base64
    });

    if (res && res.ok) {
      dom.uploadStatusMsg.textContent = res.message || "Uploaded!";
      dom.uploadTitle.value = "";
      dom.uploadFileInput.value = "";
      syncLibrary(false);
    } else {
      dom.uploadStatusMsg.textContent = (res && res.error) || "Upload failed.";
    }
  } catch (err) {
    dom.uploadStatusMsg.textContent = "Upload error: " + err.message;
  } finally {
    dom.uploadSongBtn.disabled = false;
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadAdminPanelData() {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user || String(state.user.role).toUpperCase() !== "ADMIN") return;

  try {
    const res = await gasJsonp({
      action: "getAdminData",
      email: state.user.email,
      deviceId: state.deviceId
    });
    if (!res || !res.ok) return;

    const pending = res.pendingSongs || [];
    dom.pendingCount.textContent = String(pending.length);
    if (!pending.length) {
      dom.pendingList.textContent = "No pending songs";
    } else {
      dom.pendingList.innerHTML = pending.map((p) => `
        <div class="song-row-card" style="justify-content:space-between;">
          <span>${escapeHtml(p.title)} <small class="muted">(${escapeHtml(p.uploadedBy)})</small></span>
          <div class="inline-row">
            <button class="amber-btn sm-btn" onclick="adminReviewSong('${escapeHtml(p.id)}','APPROVE')">Approve</button>
            <button class="red-ghost-btn" style="padding:6px 10px;font-size:0.76rem;" onclick="adminReviewSong('${escapeHtml(p.id)}','REJECT')">Reject</button>
          </div>
        </div>
      `).join("");
    }

    const codes = res.codes || [];
    dom.activeCodesList.innerHTML = codes.map((c) => `
      <div class="song-row-card" style="justify-content:space-between;">
        <span><strong>${escapeHtml(c.code)}</strong> (${escapeHtml(c.role)}) • ${c.usedCount}/${c.maxUses} • ${c.status}</span>
        <button class="ghost-btn" style="padding:5px 10px;font-size:0.75rem;" onclick="adminRevokeCode('${escapeHtml(c.code)}')">Revoke</button>
      </div>
    `).join("");

    const users = res.users || [];
    dom.registeredUsersList.innerHTML = users.map((u) => `
      <div class="song-row-card" style="justify-content:space-between;flex-wrap:wrap;">
        <div>
          <div class="song-row-title">${escapeHtml(u.name)} (${escapeHtml(u.role)})</div>
          <div class="song-row-sub">${escapeHtml(u.email)} • ${u.status}</div>
        </div>
        <div class="inline-row">
          <button class="ghost-btn" style="padding:6px 10px;font-size:0.75rem;" onclick="adminResetDev('${escapeHtml(u.email)}')">Reset Dev</button>
          <button class="ghost-btn" style="padding:6px 10px;font-size:0.75rem;" onclick="adminToggleBlock('${escapeHtml(u.email)}','${u.status === "BLOCKED" ? "ACTIVE" : "BLOCKED"}')">${u.status === "BLOCKED" ? "Unblock" : "Block"}</button>
        </div>
      </div>
    `).join("");
  } catch {}
}

window.adminReviewSong = async (songId, decision) => {
  await gasPost({ action: "reviewSong", email: state.user.email, songId, decision });
  loadAdminPanelData();
  syncLibrary(false);
};

window.adminRevokeCode = async (code) => {
  await gasPost({ action: "manageCode", subAction: "REVOKE", email: state.user.email, code });
  loadAdminPanelData();
};

window.adminResetDev = async (targetEmail) => {
  const res = await gasPost({ action: "manageUser", subAction: "RESET_DEVICE", email: state.user.email, targetEmail });
  alert((res && res.message) || "Device reset done.");
  loadAdminPanelData();
};

window.adminToggleBlock = async (targetEmail, status) => {
  await gasPost({ action: "manageUser", email: state.user.email, targetEmail, status });
  loadAdminPanelData();
};

/* ---------------- VISUALIZER ---------------- */
function startVisualizer() {
  const ctx = dom.canvas.getContext("2d");
  const data = new Uint8Array(64);
  let phase = 0;

  function render() {
    requestAnimationFrame(render);
    const w = dom.canvas.width;
    const h = dom.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = Math.min(w, h) * 0.36;

    ctx.clearRect(0, 0, w, h);

    let hasFreq = false;
    if (state.analyser && state.isPlaying && !state.isRadio) {
      state.analyser.getByteFrequencyData(data);
      hasFreq = data.some((v) => v > 5);
    }

    const bars = 48;
    for (let i = 0; i < bars; i++) {
      let len = 2;
      if (hasFreq) {
        len = 3 + (data[i % data.length] / 255) * 20;
      } else if (state.isPlaying) {
        phase += 0.0015;
        len = 3 + Math.abs(Math.sin(phase + i * 0.25)) * 8;
      }

      const ang = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const x1 = cx + Math.cos(ang) * radius;
      const y1 = cy + Math.sin(ang) * radius;
      const x2 = cx + Math.cos(ang) * (radius + len);
      const y2 = cy + Math.sin(ang) * (radius + len);

      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, "#22d3ee");
      grad.addColorStop(1, "#a855f7");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  }
  render();
}

/* ---------------- UI & EVENTS ---------------- */
function switchTab(tabName) {
  dom.topTabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  dom.views.forEach((v) => v.classList.toggle("active", v.id === `view-${tabName}`));
}

function getCurrentMediaId() {
  if (state.isRadio) return state.currentRadio ? state.currentRadio.id : null;
  const s = state.songs[state.currentIndex];
  return s ? s.id : null;
}

function toggleFavoriteId(id) {
  if (!id) return;
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  safeSet(CONFIG.STORAGE_KEYS.FAVS, Array.from(state.favorites));
  syncActionButtonsAndDriveUI();
  renderTracksList();
}

function syncActionButtonsAndDriveUI() {
  const id = getCurrentMediaId();
  const isFav = !!(id && state.favorites.has(id));
  dom.favTrackBtn.textContent = isFav ? "♥" : "♡";
  dom.favTrackBtn.classList.toggle("active", isFav);

  const isOff = !state.isRadio && !!(id && state.offlineIds.includes(id));
  dom.offlineSaveBtn.classList.toggle("active", isOff);
  dom.offlineCountNum.textContent = String(state.offlineIds.length);

  dom.driveTrackTitle.textContent = dom.title.textContent;
  dom.driveTrackSub.textContent = `♫ ${dom.artist.textContent}`;
}

function bindEvents() {
  dom.topTabs.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  dom.loginBtn.addEventListener("click", handleAuthLogin);
  dom.signOutBtn.addEventListener("click", handleSignOut);

  dom.dismissBroadcastBtn.addEventListener("click", () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.DISMISSED_BCAST, dom.broadcastBanner.dataset.bid || "");
    dom.broadcastBanner.classList.add("hidden");
  });

  dom.modeToggleSwitch.addEventListener("click", () => {
    const nextRadio = !state.isRadio;
    setPlayerMode(nextRadio);
    if (nextRadio && state.radio.length) {
      playRadioStation(state.radio[0]);
    } else if (!nextRadio && state.songs.length) {
      playSongByFilteredIndex(state.currentIndex >= 0 ? state.currentIndex : 0);
    }
  });

  dom.playPauseBtn.addEventListener("click", togglePlayPause);
  dom.nextBtn.addEventListener("click", playNextTrack);
  dom.prevBtn.addEventListener("click", playPrevTrack);

  dom.rewind10Btn.addEventListener("click", () => {
    if (!state.isRadio && Number.isFinite(dom.audio.currentTime)) {
      dom.audio.currentTime = Math.max(0, dom.audio.currentTime - 10);
    }
  });

  dom.forward10Btn.addEventListener("click", () => {
    if (!state.isRadio && Number.isFinite(dom.audio.currentTime)) {
      dom.audio.currentTime = Math.min(dom.audio.duration || dom.audio.currentTime + 10, dom.audio.currentTime + 10);
    }
  });

  dom.volToggleBtn.addEventListener("click", () => {
    dom.audio.muted = !dom.audio.muted;
    dom.volToggleBtn.textContent = dom.audio.muted ? "🔇" : "🔊";
    dom.volToggleBtn.classList.toggle("active", dom.audio.muted);
  });

  dom.repeatBtn.addEventListener("click", () => {
    state.repeatMode = (state.repeatMode + 1) % 3;
    dom.repeatBtn.classList.toggle("active", state.repeatMode > 0);
    dom.repeatBtn.textContent = state.repeatMode === 2 ? "🔂" : "🔁";
  });

  dom.shuffleBtn.addEventListener("click", () => {
    state.shuffle = !state.shuffle;
    dom.shuffleBtn.classList.toggle("active", state.shuffle);
  });

  dom.favTrackBtn.addEventListener("click", () => toggleFavoriteId(getCurrentMediaId()));

  dom.offlineSaveBtn.addEventListener("click", () => {
    if (state.isRadio) return;
    const song = state.songs[state.currentIndex];
    if (!song) return;
    if (state.offlineIds.includes(song.id)) {
      state.offlineIds = state.offlineIds.filter((x) => x !== song.id);
    } else {
      state.offlineIds.push(song.id);
    }
    safeSet(CONFIG.STORAGE_KEYS.OFFLINE, state.offlineIds);
    syncActionButtonsAndDriveUI();
    renderTracksList();
  });

  dom.trimBtn.addEventListener("click", () => {
    if (!state.isRadio && Number.isFinite(dom.audio.currentTime)) {
      dom.audio.currentTime = Math.min(dom.audio.duration || 0, dom.audio.currentTime + 30);
    }
  });

  dom.audio.addEventListener("play", () => {
    state.isPlaying = true;
    dom.playPauseGlyph.textContent = "❚❚";
    dom.drivePlayBtn.innerHTML = "⏸<small>PLAY / PAUSE</small>";
  });

  dom.audio.addEventListener("pause", () => {
    state.isPlaying = false;
    dom.playPauseGlyph.textContent = "AD";
    dom.drivePlayBtn.innerHTML = "▶<small>PLAY / PAUSE</small>";
  });

  dom.audio.addEventListener("timeupdate", () => {
    if (state.isRadio) return;
    const cur = dom.audio.currentTime || 0;
    const dur = dom.audio.duration || 0;
    dom.currentTime.textContent = formatTime(cur);
    dom.totalDuration.textContent = formatTime(dur);
    if (dur > 0) dom.seekBar.value = (cur / dur) * 100;

    if (dom.skipSilenceChk.checked && dur > 5 && dur - cur <= 2 && !state.fading) {
      state.fading = true;
      playNextTrack();
      setTimeout(() => { state.fading = false; }, 1500);
    }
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
      playNextTrack();
    }
  });

  dom.trackSearch.addEventListener("input", renderTracksList);
  dom.chipBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      dom.chipBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeFilter = btn.dataset.filter;
      if (state.activeFilter !== "albums") state.selectedAlbum = "";
      updateFilterBadge();
      renderTracksList();
    });
  });

  dom.radioSearch.addEventListener("input", renderRadioList);

  // EQ & Sound Effect listeners
  dom.presetPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      dom.presetPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      const presetArr = CONFIG.EQ_PRESETS[pill.dataset.preset] || CONFIG.EQ_PRESETS.normal;
      dom.eq10Sliders.forEach((s, i) => { s.value = presetArr[i] ?? 0; });
      applyAudioControlsToEngine();
      saveAudioPrefs();
    });
  });

  [
    dom.eqEnableToggle, dom.sfxEnableToggle, dom.extraBassToggle,
    dom.tempoSlider, dom.punchSlider, dom.bassDialSlider,
    dom.trebleDialSlider, dom.masterVolSlider, dom.preampSlider,
    dom.autodjToggle
  ].forEach((el) => {
    el.addEventListener("input", () => {
      applyAudioControlsToEngine();
      saveAudioPrefs();
    });
    el.addEventListener("change", () => {
      applyAudioControlsToEngine();
      saveAudioPrefs();
    });
  });

  dom.eq10Sliders.forEach((s) => {
    s.addEventListener("input", () => {
      applyAudioControlsToEngine();
      saveAudioPrefs();
    });
  });

  dom.fxChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      dom.fxChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      applyAudioControlsToEngine();
      saveAudioPrefs();
    });
  });

  dom.sleepChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      dom.sleepChips.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const mins = Number(btn.dataset.sleep || 0);
      if (state.sleepTimerId) clearTimeout(state.sleepTimerId);
      if (mins > 0) {
        dom.sleepTimerLabel.textContent = `${mins}m`;
        state.sleepTimerId = setTimeout(() => {
          dom.audio.pause();
          dom.sleepTimerLabel.textContent = "Off";
          dom.sleepChips.forEach((b) => b.classList.toggle("active", Number(b.dataset.sleep) === 0));
        }, mins * 60000);
      } else {
        dom.sleepTimerLabel.textContent = "Off";
      }
    });
  });

  dom.fadeChips.forEach((btn) => {
    btn.addEventListener("click", () => {
      dom.fadeChips.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.crossfadeSec = Number(btn.dataset.fade || 0);
      dom.crossfadeLabel.textContent = state.crossfadeSec ? `${state.crossfadeSec}s` : "Off";
      saveAudioPrefs();
    });
  });

  // Settings & Admin listeners
  dom.clearOfflineBtn.addEventListener("click", () => {
    state.offlineIds = [];
    safeSet(CONFIG.STORAGE_KEYS.OFFLINE, []);
    syncActionButtonsAndDriveUI();
    renderTracksList();
    alert("Offline cache cleared.");
  });

  dom.preloadNextChk.addEventListener("change", saveEnginePrefs);
  dom.skipSilenceChk.addEventListener("change", saveEnginePrefs);

  dom.accentDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      applyAccentColor(dot.dataset.accent);
      saveEnginePrefs();
    });
  });

  dom.uploadSongBtn.addEventListener("click", handleUploadSong);

  dom.openMessagesBtn.addEventListener("click", () => {
    alert(dom.broadcastText.textContent || "No active broadcast messages.");
  });

  dom.openInfoBtn.addEventListener("click", () => {
    alert("AD Music • Maruthi Technologies\nPersonal Audio & Live Radio PWA");
  });

  dom.syncDriveBtn.addEventListener("click", async () => {
    if (!state.user) return;
    dom.syncDriveBtn.disabled = true;
    try {
      const res = await gasPost({ action: "syncDriveFolder", email: state.user.email });
      alert((res && res.message) || "Drive sync complete.");
      syncLibrary(false);
    } finally {
      dom.syncDriveBtn.disabled = false;
    }
  });

  dom.sendBroadcastBtn.addEventListener("click", async () => {
    if (!state.user) return;
    const message = dom.broadcastTextarea.value.trim();
    const res = await gasPost({ action: "sendBroadcast", email: state.user.email, message });
    alert((res && res.message) || "Broadcast updated.");
  });

  dom.generateCodeBtn.addEventListener("click", async () => {
    if (!state.user) return;
    const code = dom.genCodeInput.value.trim().toUpperCase();
    const recipientEmail = dom.genEmailInput.value.trim().toLowerCase();
    const role = dom.genRoleSelect.value || "USER";
    if (!code) return alert("Code enter karein.");

    const res = await gasPost({
      action: "manageCode",
      subAction: "CREATE",
      email: state.user.email,
      code,
      role,
      maxUses: 1,
      recipientEmail
    });
    if (res && res.ok) {
      dom.genCodeInput.value = "";
      dom.genEmailInput.value = "";
      alert(`Code ${res.code} generated!` + (res.mailSent ? " Email sent." : ""));
      loadAdminPanelData();
    } else {
      alert((res && res.error) || "Code creation failed.");
    }
  });

  // Car / Drive Mode listeners
  const openDrive = () => {
    syncActionButtonsAndDriveUI();
    dom.driveOverlay.classList.remove("hidden");
  };
  dom.openCarModeBtn.addEventListener("click", openDrive);
  dom.closeDriveBtn.addEventListener("click", () => dom.driveOverlay.classList.add("hidden"));

  dom.driveMusicPill.addEventListener("click", () => {
    setPlayerMode(false);
    if (state.songs.length) playSongByFilteredIndex(state.currentIndex >= 0 ? state.currentIndex : 0);
  });

  dom.driveRadioPill.addEventListener("click", () => {
    setPlayerMode(true);
    if (state.radio.length) playRadioStation(state.radio[0]);
  });

  dom.drivePlayBtn.addEventListener("click", togglePlayPause);
  dom.driveNextBtn.addEventListener("click", playNextTrack);
  dom.drivePrevBtn.addEventListener("click", playPrevTrack);
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

document.addEventListener("DOMContentLoaded", init);
