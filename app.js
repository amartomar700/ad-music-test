/* =========================================================================
   AD MUSIC — UNIFIED APP ENGINE (360° SVG VISUALIZER + 200% BOOST + EQ)
   ========================================================================= */

import { createEqEngine } from "./eq-engine.js";

const CONFIG = {
  GAS_WEBAPP_URL: "https://script.google.com/macros/s/AKfycbwSr-j8h-BR8mgzU2c-9K0yuLokz7qcTAV8uxsW3ih8XLOADPCamdIg6OxIt7sNsZqQ/exec",
  DEFAULT_LOGO: "thumb/logo.png",
  STORAGE_KEYS: {
    USER: "ad_music_ng_user_v2",
    DEVICE_ID: "ad_music_ng_device_v2",
    FAVS: "ad_music_ng_favs_v2",
    OFFLINE: "ad_music_ng_offline_v2",
    SONGS: "ad_music_ng_songs_v2",
    ENGINE_PREFS: "ad_music_ng_engine_v2",
    DISMISSED_BCAST: "ad_music_ng_bcast_v2"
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
  repeatMode: 0,
  activeFilter: "all",
  selectedAlbum: "",
  favorites: new Set(),
  offlineIds: [],
  user: null,
  deviceId: "",
  sleepTimerId: null,
  fading: false,
  triedJsonpFallback: false,
  volumePct: 100,
  isMuted: false,
  lastNonZeroVol: 100
};

const $ = (id) => document.getElementById(id);

const dom = {
  audio: $("audio-player") || new Audio(),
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

  segMusicBtn: $("seg-music-btn"),
  segRadioBtn: $("seg-radio-btn"),

  radialRing: $("radialRing"),
  trackThumb: $("trackThumb") || $("player-cover"),
  appShell: $("appShell") || document.querySelector(".app-shell"),
  title: $("track-title"),
  artist: $("track-artist"),

  volSlider: $("volSlider"),
  volPct: $("volPct"),
  volumePill: $("volumePill"),
  muteBtn: $("rowMuteBtn") || $("vol-toggle-btn"),
  repeatBtn: $("repeat-btn"),
  shuffleBtn: $("shuffle-btn"),
  favTrackBtn: $("fav-track-btn"),
  offlineSaveBtn: $("offline-save-btn"),
  shareTrackBtn: $("share-track-btn"),

  seekSection: $("seek-section"),
  seekBar: $("seekBar") || $("seek-bar"),
  currentTime: $("seekCur") || $("current-time"),
  totalDuration: $("total-duration"),

  rewind10Btn: $("rewind-10-btn"),
  prevBtn: $("prev-btn"),
  playPauseBtn: $("play-pause-btn"),
  playPauseGlyph: $("play-pause-glyph"),
  nextBtn: $("next-btn"),
  forward10Btn: $("forward-10-btn"),

  trackSearch: $("track-search"),
  filterChips: document.querySelectorAll("[data-filter]"),
  tracksList: $("tracks-list"),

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

const eqEngine = createEqEngine({
  audioEl: dom.audio,
  onPrefsChange: () => applyBoostGain()
});

/* ---------------- HELPERS & STORAGE ---------------- */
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

function applyCover(imgEl, src) {
  if (!imgEl) return;
  const resolved = resolveCover(src);
  imgEl.src = resolved;
  imgEl.onerror = () => {
    const fallbackUrl = new URL(CONFIG.DEFAULT_LOGO, location.href).href;
    if (imgEl.src !== fallbackUrl) {
      imgEl.src = CONFIG.DEFAULT_LOGO;
    }
  };
}

function setStatusPill(text, isOnline = true) {
  if (dom.serverStatusText) dom.serverStatusText.textContent = text;
  if (dom.statusDot) dom.statusDot.classList.toggle("active", !!isOnline);
}

function updateFilterPill() {
  if (!dom.activeFilterBadge) return;
  const fMap = { all: "All Tracks", favorites: "Favorites", offline: "Offline", albums: "Albums" };
  if (state.isRadio) {
    dom.activeFilterBadge.textContent = `📻 Radio • ${state.currentRadio ? state.currentRadio.name : "All Stations"}`;
    return;
  }
  const sub = state.selectedAlbum || fMap[state.activeFilter] || "All Tracks";
  dom.activeFilterBadge.textContent = `🌐 All • ${sub}`;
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

function triggerPressGlow(el) {
  if (!el) return;
  el.classList.remove("press-glow");
  void el.offsetWidth;
  el.classList.add("press-glow");
  clearTimeout(el._glowTimer);
  el._glowTimer = setTimeout(() => el.classList.remove("press-glow"), 240);
}

/* ---------------- 0% - 200% BOOST VOLUME ENGINE ---------------- */
function ensureAudioContextReady() {
  if (!dom.audio) return;
  if (!eqEngine.dsp.ctx) {
    try {
      eqEngine.connectAudioGraph(dom.audio);
    } catch {}
  }
  if (eqEngine.dsp.ctx && eqEngine.dsp.ctx.state === "suspended") {
    eqEngine.dsp.ctx.resume().catch(() => {});
  }
}

function applyBoostGain() {
  const effectivePct = state.isMuted ? 0 : state.volumePct;
  const gainFactor = effectivePct / 100; // 100 = 1.0x, 200 = 2.0x boost

  if (eqEngine.dsp.ctx && eqEngine.dsp.gain) {
    // HTMLAudioElement volume capped at 1.0; GainNode handles up to 2.0x (200%)
    dom.audio.volume = Math.min(1, gainFactor);
    eqEngine.dsp.gain.gain.setTargetAtTime(gainFactor, eqEngine.dsp.ctx.currentTime, 0.015);
  } else {
    dom.audio.volume = Math.min(1, gainFactor);
  }
}

function updateVolumeVisuals(val) {
  const num = Math.max(0, Math.min(200, Number(val)));
  state.volumePct = num;
  state.isMuted = num === 0;
  if (num > 0) state.lastNonZeroVol = num;

  if (dom.volSlider && Number(dom.volSlider.value) !== num) {
    dom.volSlider.value = String(num);
  }
  if (dom.volPct) {
    dom.volPct.textContent = `${num}%`;
  }

  const pctOfBar = (num / 200) * 100;
  if (dom.volSlider) {
    if (num <= 100) {
      // 0% - 100%: Green Neon
      dom.volSlider.style.background = `linear-gradient(90deg, #00c853 0%, #00ff66 ${pctOfBar}%, rgba(255, 255, 255, 0.16) ${pctOfBar}%)`;
      dom.volSlider.style.boxShadow = num > 0 ? "0 0 10px rgba(0, 255, 102, 0.55)" : "none";
      dom.volSlider.classList.remove("boost-thumb");
      dom.volumePill?.classList.remove("boost-active");
      dom.volPct?.classList.remove("boost-glow");
      dom.volPct?.classList.add("normal-glow");
    } else {
      // 101% - 200%: 0-50% Green Neon + 50%-pctOfBar Red Boost Neon
      dom.volSlider.style.background = `linear-gradient(90deg, #00c853 0%, #00ff66 50%, #ff1e42 50.5%, #ff1e42 ${pctOfBar}%, rgba(255, 255, 255, 0.16) ${pctOfBar}%)`;
      dom.volSlider.style.boxShadow = "0 0 14px rgba(255, 30, 66, 0.75)";
      dom.volSlider.classList.add("boost-thumb");
      dom.volumePill?.classList.add("boost-active");
      dom.volPct?.classList.remove("normal-glow");
      dom.volPct?.classList.add("boost-glow");
    }
  }

  dom.muteBtn?.classList.toggle("muted-btn", state.isMuted);
  applyBoostGain();
}

function toggleMuteVolume() {
  if (!state.isMuted && state.volumePct > 0) {
    state.lastNonZeroVol = state.volumePct;
    updateVolumeVisuals(0);
  } else {
    updateVolumeVisuals(state.lastNonZeroVol || 100);
  }
}

/* ---------------- 360° SVG RADIAL VISUALIZER ---------------- */
let svgBars = [];

function build360SvgRing() {
  if (!dom.radialRing) return;
  dom.radialRing.innerHTML = "";
  svgBars = [];

  const totalBars = 92;
  const cx = 130;
  const cy = 130;
  const innerR = 94;

  for (let i = 0; i < totalBars; i++) {
    const angle = (i / totalBars) * Math.PI * 2;
    const baseLen = 14 + Math.sin(i * 0.45) * 5;
    const x1 = cx + Math.cos(angle) * innerR;
    const y1 = cy + Math.sin(angle) * innerR;
    const x2 = cx + Math.cos(angle) * (innerR + baseLen);
    const y2 = cy + Math.sin(angle) * (innerR + baseLen);

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", x1.toFixed(1));
    line.setAttribute("y1", y1.toFixed(1));
    line.setAttribute("x2", x2.toFixed(1));
    line.setAttribute("y2", y2.toFixed(1));
    line.setAttribute("stroke", i < totalBars / 2 ? "#c429ff" : "#00f0ff");
    line.setAttribute("stroke-width", "2.7");
    line.setAttribute("stroke-linecap", "round");

    dom.radialRing.appendChild(line);
    svgBars.push({ line, angle, innerR, cx, cy, baseLen });
  }
}

function startSvgVisualizerLoop() {
  build360SvgRing();
  const freqData = new Uint8Array(128);
  let phase = 0;

  function renderRing() {
    requestAnimationFrame(renderRing);
    dom.appShell?.classList.toggle("paused-state", !state.isPlaying);

    if (!svgBars.length) return;
    const analyser = eqEngine.dsp.analyser;
    if (state.isPlaying && analyser && !state.isRadio) {
      analyser.getByteFrequencyData(freqData);
    }

    phase += state.isPlaying ? 0.08 : 0.01;

    for (let i = 0; i < svgBars.length; i++) {
      const b = svgBars[i];
      let len = b.baseLen;

      if (state.isPlaying) {
        if (analyser && !state.isRadio) {
          const bin = Math.min(freqData.length - 1, i % 64);
          len = 9 + (freqData[bin] / 255) * 24;
        } else {
          len = 10 + Math.abs(Math.sin(phase + i * 0.25)) * 18;
        }
      }

      const x2 = b.cx + Math.cos(b.angle) * (b.innerR + len);
      const y2 = b.cy + Math.sin(b.angle) * (b.innerR + len);
      b.line.setAttribute("x2", x2.toFixed(1));
      b.line.setAttribute("y2", y2.toFixed(1));
    }
  }

  renderRing();
}

/* ---------------- GAS JSONP & POST ---------------- */
function gasJsonp(params) {
  return new Promise((resolve, reject) => {
    if (!CONFIG.GAS_WEBAPP_URL) return reject(new Error("GAS_WEBAPP_URL not configured"));
    const cb = "adNgCb_" + Date.now() + "_" + Math.floor(Math.random() * 100000);
    const url = new URL(CONFIG.GAS_WEBAPP_URL);
    Object.entries(params || {}).forEach(([k, v]) => {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    });
    url.searchParams.set("callback", cb);

    const script = document.createElement("script");
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Request timeout"));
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
  if (!CONFIG.GAS_WEBAPP_URL) throw new Error("GAS_WEBAPP_URL not configured");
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
  loadPersistedPrefs();
  eqEngine.loadSavedPrefs();
  eqEngine.bindEqEvents(() => ({ isRadio: state.isRadio }));
  bindEvents();
  updateVolumeVisuals(state.volumePct);
  updateFilterPill();
  renderTracksList();
  renderRadioList();
  startSvgVisualizerLoop();
  registerSW();

  if (CONFIG.GAS_WEBAPP_URL) {
    if (state.user && state.user.email) {
      applyUserProfile(state.user);
      syncLibrary(false);
    } else {
      setStatusPill("SIGN IN REQUIRED", false);
      dom.loginScreen?.classList.remove("hidden");
    }
  } else {
    setStatusPill("READY • Local / Demo Mode", true);
  }
}

function loadPersistedPrefs() {
  state.favorites = new Set(safeGet(CONFIG.STORAGE_KEYS.FAVS, []));
  state.offlineIds = safeGet(CONFIG.STORAGE_KEYS.OFFLINE, []);
  state.songs = safeGet(CONFIG.STORAGE_KEYS.SONGS, []);
  state.user = safeGet(CONFIG.STORAGE_KEYS.USER, null);

  if (dom.offlineCountNum) dom.offlineCountNum.textContent = String(state.offlineIds.length);
  if (state.user) applyUserProfile(state.user);

  const eng = safeGet(CONFIG.STORAGE_KEYS.ENGINE_PREFS, {
    preloadNext: true,
    skipSilence: true,
    accent: "#00f0ff",
    volumePct: 100
  });
  if (dom.preloadNextChk) dom.preloadNextChk.checked = eng.preloadNext !== false;
  if (dom.skipSilenceChk) dom.skipSilenceChk.checked = eng.skipSilence !== false;
  if (eng.accent) applyAccent(eng.accent);
  state.volumePct = typeof eng.volumePct === "number" ? eng.volumePct : 100;
}

function saveEnginePrefs() {
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--neon-cyan").trim();
  safeSet(CONFIG.STORAGE_KEYS.ENGINE_PREFS, {
    preloadNext: dom.preloadNextChk ? dom.preloadNextChk.checked : true,
    skipSilence: dom.skipSilenceChk ? dom.skipSilenceChk.checked : true,
    accent,
    volumePct: state.volumePct
  });
}

function applyAccent(colorHex) {
  document.documentElement.style.setProperty("--neon-cyan", colorHex);
}

/* ---------------- AUTH & LIBRARY SYNC ---------------- */
function applyUserProfile(user) {
  dom.loginScreen?.classList.add("hidden");
  if (dom.profileName) dom.profileName.textContent = user.name || user.email;
  if (dom.profileEmail) dom.profileEmail.textContent = user.email || "";
  const role = String(user.role || "USER").toUpperCase();
  if (dom.profileRoleBadge) dom.profileRoleBadge.textContent = role;
  dom.adminControlCard?.classList.toggle("hidden", role !== "ADMIN");
}

async function handleSignIn() {
  const name = dom.loginNameInput?.value.trim() || "";
  const email = dom.loginEmailInput?.value.trim().toLowerCase() || "";
  const accessCode = dom.accessInput?.value.trim().toUpperCase() || "";

  if (!email) {
    if (dom.loginError) dom.loginError.textContent = "Email address zaroori hai.";
    return;
  }

  if (dom.loginBtn) dom.loginBtn.disabled = true;
  if (dom.loginError) dom.loginError.textContent = "Signing in...";
  setStatusPill("AUTH • Verifying...", false);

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
      if (dom.loginError) dom.loginError.textContent = "";
      applyUserProfile(res.user);
      syncLibrary(false);
    } else {
      if (dom.loginError) dom.loginError.textContent = (res && res.error) || "Sign in failed.";
      setStatusPill("AUTH ERROR", false);
    }
  } catch (err) {
    if (dom.loginError) dom.loginError.textContent = "Network error: " + err.message;
  } finally {
    if (dom.loginBtn) dom.loginBtn.disabled = false;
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
  if (dom.profileName) dom.profileName.textContent = "Guest";
  if (dom.profileEmail) dom.profileEmail.textContent = "Not signed in";
  if (dom.profileRoleBadge) dom.profileRoleBadge.textContent = "USER";
  dom.adminControlCard?.classList.add("hidden");
  if (CONFIG.GAS_WEBAPP_URL) {
    setStatusPill("SIGNED OUT", false);
    dom.loginScreen?.classList.remove("hidden");
  }
}

async function syncLibrary(showAlert = true) {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user || !state.user.email) return;
  setStatusPill("SYNCING • Server...", false);

  try {
    const res = await gasJsonp({
      action: "getLibrary",
      email: state.user.email,
      deviceId: state.deviceId
    });

    if (!res || !res.ok) {
      if (res && (res.error === "DEVICE_MISMATCH" || res.error === "Unauthorized")) {
        localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
        dom.loginScreen?.classList.remove("hidden");
      }
      setStatusPill("SYNC FAILED", false);
      return;
    }

    if (Array.isArray(res.songs)) {
      state.songs = res.songs.map((s, idx) => ({
        id: s.id || `song_${idx}`,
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
      if (dismissed !== res.broadcast.id && dom.broadcastBanner && dom.broadcastText) {
        dom.broadcastText.textContent = "📢 " + res.broadcast.message;
        dom.broadcastBanner.dataset.bid = res.broadcast.id;
        dom.broadcastBanner.classList.remove("hidden");
      }
    }

    setStatusPill("PLAYING • Server Stream", true);
    if (String(state.user.role || "").toUpperCase() === "ADMIN") {
      loadAdminData();
    }
    if (showAlert) alert(`Synced ${state.songs.length} tracks.`);
  } catch (err) {
    setStatusPill("OFFLINE CACHE", false);
    if (showAlert) alert("Sync error: " + err.message);
  }
}

/* ---------------- PLAYBACK (MUSIC & RADIO) ---------------- */
function setSegmentedMode(radioMode) {
  state.isRadio = !!radioMode;
  dom.segMusicBtn?.classList.toggle("active", !state.isRadio);
  dom.segRadioBtn?.classList.toggle("active", state.isRadio);
  dom.driveMusicPill?.classList.toggle("active", !state.isRadio);
  dom.driveRadioPill?.classList.toggle("active", state.isRadio);
  dom.seekSection?.classList.toggle("hidden", state.isRadio);
  eqEngine.applyToUiAndDsp(eqEngine.getCurrentSettings(), { isRadio: state.isRadio });
  updateFilterPill();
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
  setSegmentedMode(false);
  ensureAudioContextReady();

  const srcUrl = song.audioUrl || (song.fileId ? `https://drive.usercontent.google.com/download?id=${encodeURIComponent(song.fileId)}&export=download&confirm=t` : "");
  dom.audio.src = srcUrl;
  eqEngine.applyToUiAndDsp(eqEngine.getCurrentSettings(), { isRadio: false });
  applyBoostGain();

  if (dom.title) dom.title.textContent = song.title;
  if (dom.artist) dom.artist.textContent = `♫ ${song.artist} - ${song.album}`;
  applyCover(dom.trackThumb, song.coverUrl);
  setStatusPill("PLAYING • Server Stream", true);

  updateButtonsAndDrive();
  dom.audio.play().catch(() => tryStreamFallback(song));
  renderTracksList();
}

async function tryStreamFallback(song) {
  if (state.triedJsonpFallback || !CONFIG.GAS_WEBAPP_URL || !song || !song.fileId || !state.user) return;
  state.triedJsonpFallback = true;
  setStatusPill("STREAMING • Fallback...", true);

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

function playRadio(station) {
  if (!station || !station.stream) return;
  state.currentRadio = station;
  state.currentIndex = -1;
  setSegmentedMode(true);
  ensureAudioContextReady();

  dom.audio.src = station.stream;
  eqEngine.applyToUiAndDsp(eqEngine.getCurrentSettings(), { isRadio: true });
  applyBoostGain();

  if (dom.title) dom.title.textContent = station.name;
  if (dom.artist) dom.artist.textContent = `📻 ${station.genre || "Live Radio"}`;
  applyCover(dom.trackThumb, station.thumb);
  setStatusPill("LIVE • Radio Stream", true);

  updateButtonsAndDrive();
  dom.audio.play().catch(() => setStatusPill("RADIO OFFLINE", false));
  renderRadioList();
}

function togglePlayPause() {
  ensureAudioContextReady();
  if (!dom.audio.src) {
    if (state.isRadio && state.radio.length) playRadio(state.radio[0]);
    else if (state.songs.length) playSongByFilteredIndex(0);
    else if (state.radio.length) playRadio(state.radio[0]);
    return;
  }
  if (dom.audio.paused) dom.audio.play().catch(() => {});
  else dom.audio.pause();
}

function playNext() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadio(state.radio[(cur + 1) % state.radio.length]);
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

function playPrev() {
  if (state.isRadio) {
    const cur = state.radio.findIndex((r) => state.currentRadio && r.id === state.currentRadio.id);
    playRadio(state.radio[(cur - 1 + state.radio.length) % state.radio.length]);
    return;
  }
  const list = getFilteredSongs();
  if (!list.length) return;
  const active = state.songs[state.currentIndex];
  const cur = list.findIndex((s) => active && s.id === active.id);
  playSongByFilteredIndex((cur - 1 + list.length) % list.length);
}

/* ---------------- TRACKS & RADIO RENDER ---------------- */
function getFilteredSongs() {
  const q = (dom.trackSearch?.value || "").trim().toLowerCase();
  return state.songs.filter((s) => {
    const hit = !q ||
      s.title.toLowerCase().includes(q) ||
      s.artist.toLowerCase().includes(q) ||
      s.album.toLowerCase().includes(q);
    if (!hit) return false;
    if (state.selectedAlbum && s.album !== state.selectedAlbum) return false;
    if (state.activeFilter === "favorites") return state.favorites.has(s.id);
    if (state.activeFilter === "offline") return state.offlineIds.includes(s.id);
    return true;
  });
}

function renderTracksList() {
  if (!dom.tracksList) return;
  dom.tracksList.innerHTML = "";

  if (state.activeFilter === "albums" && !state.selectedAlbum) {
    const map = new Map();
    state.songs.forEach((s) => {
      const k = s.album || "General";
      map.set(k, (map.get(k) || 0) + 1);
    });
    if (!map.size) {
      dom.tracksList.innerHTML = `<div class="muted" style="padding:18px;text-align:center;">Koi album nahi mila.</div>`;
      return;
    }
    map.forEach((count, alb) => {
      const card = document.createElement("div");
      card.className = "glass-item-card";
      card.innerHTML = `<img src="${CONFIG.DEFAULT_LOGO}" class="glass-item-thumb" /><div class="glass-item-info"><div class="glass-item-title">${escapeHtml(alb)}</div><div class="glass-item-sub">${count} tracks</div></div><span>›</span>`;
      card.addEventListener("click", () => {
        state.selectedAlbum = alb;
        updateFilterPill();
        renderTracksList();
      });
      dom.tracksList.appendChild(card);
    });
    return;
  }

  if (state.selectedAlbum) {
    const backCard = document.createElement("div");
    backCard.className = "glass-item-card";
    backCard.innerHTML = `<div class="glass-item-info"><div class="glass-item-title">← All Albums (${escapeHtml(state.selectedAlbum)})</div><div class="glass-item-sub">Tap to go back</div></div>`;
    backCard.addEventListener("click", () => {
      state.selectedAlbum = "";
      updateFilterPill();
      renderTracksList();
    });
    dom.tracksList.appendChild(backCard);
  }

  const list = getFilteredSongs();
  if (!list.length) {
    dom.tracksList.innerHTML += `<div class="muted" style="padding:18px;text-align:center;">Koi song nahi mila.</div>`;
    return;
  }

  const activeSong = state.songs[state.currentIndex];
  const frag = document.createDocumentFragment();

  list.forEach((song, idx) => {
    const isNow = !state.isRadio && activeSong && activeSong.id === song.id;
    const isFav = state.favorites.has(song.id);

    const card = document.createElement("div");
    card.className = "glass-item-card" + (isNow ? " active-song" : "");

    const thumb = document.createElement("img");
    thumb.className = "glass-item-thumb";
    thumb.src = resolveCover(song.coverUrl);
    thumb.loading = "lazy";
    thumb.onerror = () => { thumb.src = CONFIG.DEFAULT_LOGO; };

    const info = document.createElement("div");
    info.className = "glass-item-info";
    info.innerHTML = `<div class="glass-item-title">${escapeHtml(song.title)}</div><div class="glass-item-sub">${escapeHtml(song.album)}</div>`;

    const favBtn = document.createElement("button");
    favBtn.type = "button";
    favBtn.className = "neon-circle-btn" + (isFav ? " glow-pink" : "");
    favBtn.style.width = "36px";
    favBtn.style.height = "36px";
    favBtn.textContent = isFav ? "♥" : "♡";
    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(song.id);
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
  if (!dom.radioList) return;
  const q = (dom.radioSearch?.value || "").trim().toLowerCase();
  const list = state.radio.filter((r) => !q || r.name.toLowerCase().includes(q) || (r.genre || "").toLowerCase().includes(q));
  if (dom.radioCountBadge) dom.radioCountBadge.textContent = `${list.length} Stations`;
  dom.radioList.innerHTML = "";

  const frag = document.createDocumentFragment();
  list.forEach((st) => {
    const active = state.isRadio && state.currentRadio && state.currentRadio.id === st.id;
    const card = document.createElement("div");
    card.className = "glass-item-card" + (active ? " active-song" : "");

    const thumb = document.createElement("img");
    thumb.className = "glass-item-thumb";
    thumb.src = resolveCover(st.thumb);
    thumb.onerror = () => { thumb.src = CONFIG.DEFAULT_LOGO; };

    const info = document.createElement("div");
    info.className = "glass-item-info";
    info.innerHTML = `<div class="glass-item-title">${escapeHtml(st.name)}</div><div class="glass-item-sub">${escapeHtml(st.genre || "Live Radio")}</div>`;

    card.appendChild(thumb);
    card.appendChild(info);
    card.addEventListener("click", () => {
      playRadio(st);
      switchTab("player");
    });
    frag.appendChild(card);
  });
  dom.radioList.appendChild(frag);
}

/* ---------------- UPLOAD & ADMIN ---------------- */
async function handleUpload() {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user) return alert("Pehle sign in karein.");
  const title = dom.uploadTitle?.value.trim() || "";
  const artist = dom.uploadArtist?.value.trim() || "AD Music";
  const album = dom.uploadAlbum?.value.trim() || "[HI-BW] New Music Hindi";
  const file = dom.uploadFileInput?.files && dom.uploadFileInput.files[0];

  if (!title || !file) {
    if (dom.uploadStatusMsg) dom.uploadStatusMsg.textContent = "Song Title aur file dono zaroori hain.";
    return;
  }

  if (dom.uploadSongBtn) dom.uploadSongBtn.disabled = true;
  if (dom.uploadStatusMsg) dom.uploadStatusMsg.textContent = "Uploading...";

  try {
    const base64 = await readFileBase64(file);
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
      if (dom.uploadStatusMsg) dom.uploadStatusMsg.textContent = res.message || "Uploaded!";
      if (dom.uploadTitle) dom.uploadTitle.value = "";
      if (dom.uploadFileInput) dom.uploadFileInput.value = "";
      syncLibrary(false);
    } else {
      if (dom.uploadStatusMsg) dom.uploadStatusMsg.textContent = (res && res.error) || "Upload failed.";
    }
  } catch (err) {
    if (dom.uploadStatusMsg) dom.uploadStatusMsg.textContent = "Error: " + err.message;
  } finally {
    if (dom.uploadSongBtn) dom.uploadSongBtn.disabled = false;
  }
}

function readFileBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const s = String(reader.result || "");
      const idx = s.indexOf(",");
      resolve(idx >= 0 ? s.slice(idx + 1) : s);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function loadAdminData() {
  if (!CONFIG.GAS_WEBAPP_URL || !state.user || String(state.user.role).toUpperCase() !== "ADMIN") return;

  try {
    const res = await gasJsonp({
      action: "getAdminData",
      email: state.user.email,
      deviceId: state.deviceId
    });
    if (!res || !res.ok) return;

    const pending = res.pendingSongs || [];
    if (dom.pendingCount) dom.pendingCount.textContent = String(pending.length);
    if (dom.pendingList) {
      dom.pendingList.innerHTML = pending.length
        ? pending.map((p) => `
            <div class="glass-item-card" style="justify-content:space-between;">
              <span>${escapeHtml(p.title)}</span>
              <div class="inline-flex-row">
                <button class="primary-btn sm" onclick="reviewSong('${escapeHtml(p.id)}','APPROVE')">Approve</button>
                <button class="danger-btn" style="padding:6px 10px;font-size:0.75rem;" onclick="reviewSong('${escapeHtml(p.id)}','REJECT')">Reject</button>
              </div>
            </div>
          `).join("")
        : "No pending songs";
    }

    const codes = res.codes || [];
    if (dom.activeCodesList) {
      dom.activeCodesList.innerHTML = codes.map((c) => `
        <div class="glass-item-card" style="justify-content:space-between;">
          <span><strong>${escapeHtml(c.code)}</strong> (${escapeHtml(c.role)}) • ${c.usedCount}/${c.maxUses}</span>
          <button class="secondary-btn" style="padding:5px 10px;font-size:0.75rem;" onclick="revokeCode('${escapeHtml(c.code)}')">Revoke</button>
        </div>
      `).join("");
    }

    const users = res.users || [];
    if (dom.registeredUsersList) {
      dom.registeredUsersList.innerHTML = users.map((u) => `
        <div class="glass-item-card" style="justify-content:space-between;flex-wrap:wrap;">
          <div>
            <div class="glass-item-title">${escapeHtml(u.name)} (${escapeHtml(u.role)})</div>
            <div class="glass-item-sub">${escapeHtml(u.email)} • ${u.status}</div>
          </div>
          <div class="inline-flex-row">
            <button class="secondary-btn" style="padding:6px 10px;font-size:0.75rem;" onclick="resetDev('${escapeHtml(u.email)}')">Reset Dev</button>
            <button class="secondary-btn" style="padding:6px 10px;font-size:0.75rem;" onclick="toggleBlock('${escapeHtml(u.email)}','${u.status === "BLOCKED" ? "ACTIVE" : "BLOCKED"}')">${u.status === "BLOCKED" ? "Unblock" : "Block"}</button>
          </div>
        </div>
      `).join("");
    }
  } catch {}
}

window.reviewSong = async (songId, decision) => {
  await gasPost({ action: "reviewSong", email: state.user.email, songId, decision });
  loadAdminData();
  syncLibrary(false);
};

window.revokeCode = async (code) => {
  await gasPost({ action: "manageCode", subAction: "REVOKE", email: state.user.email, code });
  loadAdminData();
};

window.resetDev = async (targetEmail) => {
  const res = await gasPost({ action: "manageUser", subAction: "RESET_DEVICE", email: state.user.email, targetEmail });
  alert((res && res.message) || "Device reset.");
  loadAdminData();
};

window.toggleBlock = async (targetEmail, status) => {
  await gasPost({ action: "manageUser", email: state.user.email, targetEmail, status });
  loadAdminData();
};

/* ---------------- UI & EVENTS ---------------- */
function switchTab(tab) {
  dom.topTabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  dom.views.forEach((v) => v.classList.toggle("active", v.id === `view-${tab}`));
}

function getActiveId() {
  if (state.isRadio) return state.currentRadio ? state.currentRadio.id : null;
  const s = state.songs[state.currentIndex];
  return s ? s.id : null;
}

function toggleFavorite(id) {
  if (!id) return;
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  safeSet(CONFIG.STORAGE_KEYS.FAVS, Array.from(state.favorites));
  updateButtonsAndDrive();
  renderTracksList();
}

function updateButtonsAndDrive() {
  const id = getActiveId();
  const isFav = !!(id && state.favorites.has(id));
  if (dom.favTrackBtn) {
    dom.favTrackBtn.textContent = isFav ? "♥" : "♡";
    dom.favTrackBtn.classList.toggle("glow-pink", isFav);
  }

  const isOff = !state.isRadio && !!(id && state.offlineIds.includes(id));
  dom.offlineSaveBtn?.classList.toggle("glow-cyan", isOff);
  if (dom.offlineCountNum) dom.offlineCountNum.textContent = String(state.offlineIds.length);

  if (dom.driveTrackTitle && dom.title) dom.driveTrackTitle.textContent = dom.title.textContent;
  if (dom.driveTrackSub && dom.artist) dom.driveTrackSub.textContent = dom.artist.textContent;
}

function bindEvents() {
  dom.topTabs.forEach((btn) => btn.addEventListener("click", () => switchTab(btn.dataset.tab)));
  dom.loginBtn?.addEventListener("click", handleSignIn);
  dom.signOutBtn?.addEventListener("click", handleSignOut);

  dom.dismissBroadcastBtn?.addEventListener("click", () => {
    localStorage.setItem(CONFIG.STORAGE_KEYS.DISMISSED_BCAST, dom.broadcastBanner?.dataset.bid || "");
    dom.broadcastBanner?.classList.add("hidden");
  });

  dom.segMusicBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.segMusicBtn);
    setSegmentedMode(false);
    if (state.songs.length) playSongByFilteredIndex(state.currentIndex >= 0 ? state.currentIndex : 0);
  });

  dom.segRadioBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.segRadioBtn);
    setSegmentedMode(true);
    if (state.radio.length) playRadio(state.radio[0]);
  });

  dom.playPauseBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.playPauseBtn);
    togglePlayPause();
  });

  dom.nextBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.nextBtn);
    playNext();
  });

  dom.prevBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.prevBtn);
    playPrev();
  });

  dom.rewind10Btn?.addEventListener("click", () => {
    triggerPressGlow(dom.rewind10Btn);
    if (!state.isRadio && Number.isFinite(dom.audio.currentTime)) {
      dom.audio.currentTime = Math.max(0, dom.audio.currentTime - 10);
    }
  });

  dom.forward10Btn?.addEventListener("click", () => {
    triggerPressGlow(dom.forward10Btn);
    if (!state.isRadio && Number.isFinite(dom.audio.currentTime)) {
      dom.audio.currentTime = Math.min(dom.audio.duration || dom.audio.currentTime + 10, dom.audio.currentTime + 10);
    }
  });

  dom.volSlider?.addEventListener("input", () => {
    ensureAudioContextReady();
    updateVolumeVisuals(dom.volSlider.value);
    saveEnginePrefs();
  });

  dom.muteBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.muteBtn);
    ensureAudioContextReady();
    toggleMuteVolume();
    saveEnginePrefs();
  });

  dom.repeatBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.repeatBtn);
    state.repeatMode = (state.repeatMode + 1) % 3;
    dom.repeatBtn.classList.toggle("glow-cyan", state.repeatMode > 0);
    dom.repeatBtn.textContent = state.repeatMode === 2 ? "🔂" : "🔁";
  });

  dom.shuffleBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.shuffleBtn);
    state.shuffle = !state.shuffle;
    dom.shuffleBtn.classList.toggle("glow-blue", state.shuffle);
  });

  dom.favTrackBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.favTrackBtn);
    toggleFavorite(getActiveId());
  });

  dom.offlineSaveBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.offlineSaveBtn);
    if (state.isRadio) return;
    const song = state.songs[state.currentIndex];
    if (!song) return;
    if (state.offlineIds.includes(song.id)) {
      state.offlineIds = state.offlineIds.filter((x) => x !== song.id);
    } else {
      state.offlineIds.push(song.id);
    }
    safeSet(CONFIG.STORAGE_KEYS.OFFLINE, state.offlineIds);
    updateButtonsAndDrive();
    renderTracksList();
  });

  // Share button kept ready for future action
  dom.shareTrackBtn?.addEventListener("click", () => {
    triggerPressGlow(dom.shareTrackBtn);
  });

  dom.audio.addEventListener("play", () => {
    ensureAudioContextReady();
    state.isPlaying = true;
    if (dom.playPauseGlyph) dom.playPauseGlyph.textContent = "❚❚";
    if (dom.drivePlayBtn) dom.drivePlayBtn.innerHTML = "⏸<div style=\"font-size:0.7rem;\">PLAY / PAUSE</div>";
  });

  dom.audio.addEventListener("pause", () => {
    state.isPlaying = false;
    if (dom.playPauseGlyph) dom.playPauseGlyph.textContent = "▶";
    if (dom.drivePlayBtn) dom.drivePlayBtn.innerHTML = "▶<div style=\"font-size:0.7rem;\">PLAY / PAUSE</div>";
  });

  dom.audio.addEventListener("error", () => {
    if (!state.isRadio && state.songs[state.currentIndex]) {
      tryStreamFallback(state.songs[state.currentIndex]);
    }
  });

  dom.audio.addEventListener("timeupdate", () => {
    if (state.isRadio) return;
    const cur = dom.audio.currentTime || 0;
    const dur = dom.audio.duration || 0;
    if (dom.currentTime) dom.currentTime.textContent = formatTime(cur);
    if (dom.totalDuration) dom.totalDuration.textContent = formatTime(dur);
    if (dur > 0 && dom.seekBar) {
      const pct = (cur / dur) * 100;
      dom.seekBar.value = pct;
      dom.seekBar.style.background = `linear-gradient(90deg, #b829ff 0%, #00f0ff ${pct}%, rgba(255, 255, 255, 0.18) ${pct}%)`;
    }
    if (dom.skipSilenceChk?.checked && dur > 5 && dur - cur <= 2 && !state.fading) {
      state.fading = true;
      playNext();
      setTimeout(() => { state.fading = false; }, 1500);
    }
  });

  dom.seekBar?.addEventListener("input", () => {
    const pct = Number(dom.seekBar.value);
    dom.seekBar.style.background = `linear-gradient(90deg, #b829ff 0%, #00f0ff ${pct}%, rgba(255, 255, 255, 0.18) ${pct}%)`;
    if (!state.isRadio && dom.audio.duration) {
      dom.audio.currentTime = (pct / 100) * dom.audio.duration;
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

  dom.trackSearch?.addEventListener("input", renderTracksList);
  dom.filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      dom.filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.activeFilter = chip.dataset.filter;
      if (state.activeFilter !== "albums") state.selectedAlbum = "";
      updateFilterPill();
      renderTracksList();
    });
  });

  dom.radioSearch?.addEventListener("input", renderRadioList);

  dom.clearOfflineBtn?.addEventListener("click", () => {
    state.offlineIds = [];
    safeSet(CONFIG.STORAGE_KEYS.OFFLINE, []);
    updateButtonsAndDrive();
    renderTracksList();
    alert("Offline list cleared.");
  });

  dom.preloadNextChk?.addEventListener("change", saveEnginePrefs);
  dom.skipSilenceChk?.addEventListener("change", saveEnginePrefs);

  dom.accentDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      applyAccent(dot.dataset.accent);
      saveEnginePrefs();
    });
  });

  dom.uploadSongBtn?.addEventListener("click", handleUpload);

  dom.openMessagesBtn?.addEventListener("click", () => {
    alert(dom.broadcastText?.textContent || "Koi naya broadcast message nahi hai.");
  });

  dom.openInfoBtn?.addEventListener("click", () => {
    alert("AD Music • Maruthi Technologies\nNeon Glass Audio & Live Radio PWA");
  });

  dom.syncDriveBtn?.addEventListener("click", async () => {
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

  dom.sendBroadcastBtn?.addEventListener("click", async () => {
    if (!state.user) return;
    const message = dom.broadcastTextarea?.value.trim() || "";
    const res = await gasPost({ action: "sendBroadcast", email: state.user.email, message });
    alert((res && res.message) || "Broadcast updated.");
  });

  dom.generateCodeBtn?.addEventListener("click", async () => {
    if (!state.user) return;
    const code = dom.genCodeInput?.value.trim().toUpperCase() || "";
    const recipientEmail = dom.genEmailInput?.value.trim().toLowerCase() || "";
    const role = dom.genRoleSelect?.value || "USER";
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
      if (dom.genCodeInput) dom.genCodeInput.value = "";
      if (dom.genEmailInput) dom.genEmailInput.value = "";
      alert(`Code ${res.code} created!` + (res.mailSent ? " Email sent." : ""));
      loadAdminData();
    } else {
      alert((res && res.error) || "Code creation failed.");
    }
  });

  // Drive Mode
  dom.closeDriveBtn?.addEventListener("click", () => dom.driveOverlay?.classList.add("hidden"));
  dom.driveMusicPill?.addEventListener("click", () => {
    setSegmentedMode(false);
    if (state.songs.length) playSongByFilteredIndex(state.currentIndex >= 0 ? state.currentIndex : 0);
  });
  dom.driveRadioPill?.addEventListener("click", () => {
    setSegmentedMode(true);
    if (state.radio.length) playRadio(state.radio[0]);
  });
  dom.drivePlayBtn?.addEventListener("click", togglePlayPause);
  dom.driveNextBtn?.addEventListener("click", playNext);
  dom.drivePrevBtn?.addEventListener("click", playPrev);
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

document.addEventListener("DOMContentLoaded", init);
