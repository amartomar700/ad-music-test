/**
 * AD Music PWA — Complete Engine v7.1.2 (Clean Single-File Release)
 * Updates included:
 * 1. Always shows all 36 Radio Stations in Radio Tab (independent of Music language filter) + Liked Radio stations pinned to top.
 * 2. Radio Mode Clean Controls: Hides Boost (100-200%), Repeat, Shuffle, Download & -10s/+10s in Radio mode; keeps only single 0-100% Volume & Favorite (♥).
 * 3. True Music-Only 10-Band Equalizer & Acoustic FX: Lowshelf/Highshelf + Peaking filters, Acoustic mode EQ curves, and Master EQ toggle with real audible impact (Music only).
 * 4. Preserves all v6.0.0 features: Sliding-window offline cache, album Play/Download, Settings Bell + Red Dot, Info Modal, 360° Visualizer & Single-Device Auth.
 */

const GAS_WEBAPP_URL = "https://script.google.com/macros/s/AKfycbwSr-j8h-BR8mgzU2c-9K0yuLokz7qcTAV8uxsW3ih8XLOADPCamdIg6OxIt7sNsZqQ/exec";
const APP_VERSION = "v7.1.1";

const LANGUAGES = ["All", "Hindi", "Marathi", "Punjabi", "English", "South", "Bengali"];
const CATEGORIES = [
  "All",
  "Bollywood / Hits",
  "90s Retro",
  "Romantic",
  "Party / DJ",
  "Hip-Hop / Pop",
  "8D / Chill / Bhakti"
];

const TAG_LANG_MAP = {
  HI: "Hindi", MR: "Marathi", PB: "Punjabi", EN: "English", SO: "South", BN: "Bengali"
};

const TAG_CAT_MAP = {
  BW: "Bollywood / Hits",
  "90": "90s Retro",
  RM: "Romantic",
  DJ: "Party / DJ",
  HP: "Hip-Hop / Pop",
  "8D": "8D / Chill / Bhakti",
  BH: "8D / Chill / Bhakti"
};

const DEFAULT_RADIOS = [
  { id: "rad_1", name: "Radio City Hindi", lang: "Hindi", genre: "Bollywood • 96 Kbps", streamUrl: "https://stream.zeno.fm/9phrkb1e3v8uv", info: "Rag Rag Mein Daude City • Mumbai • Non-stop Bollywood & RJ shows.", active: true },
  { id: "rad_2", name: "Radio Mirchi 98.3 FM", lang: "Hindi", genre: "98.3 FM • Bollywood Hits", streamUrl: "https://stream.zeno.fm/wgaznsmt92quv", info: "Mirchi It's Hot! • Mumbai • Mirchi Top 20 & Bollywood chartbusters.", active: true },
  { id: "rad_3", name: "Ishq FM", lang: "Hindi", genre: "104.8 FM • Romantic Bollywood", streamUrl: "https://drive.uber.radio/uber/bollywoodlove/icecast.audio", info: "Mumbai • Pure Bollywood romantic & love songs 24/7.", active: true },
  { id: "rad_4", name: "AIR FM Rainbow Delhi", lang: "Hindi", genre: "107.1 FM • Pop & Classics", streamUrl: "https://radioindia.net/in/fmrainbowdelhi/icecast.audio", info: "Musically Yours • New Delhi • Akashvani Hindi, English & regional hits.", active: true },
  { id: "rad_5", name: "AIR FM Gold Delhi", lang: "Hindi", genre: "100.1 FM • Retro & News", streamUrl: "https://new.radiosolo.ru/in/fmgolddelhi/icecast.audio", info: "Khara Sona • New Delhi • Old Bollywood classics & hourly news.", active: true },
  { id: "rad_6", name: "90s Bollywood Retro", lang: "Hindi", genre: "Web Radio • 90s Evergreen", streamUrl: "https://stream.zeno.fm/f3wvbbqmdg8uv", info: "Golden Era 90s • Handpicked melodic Bollywood tracks from the 1990s.", active: true },
  { id: "rad_7", name: "Red FM 93.5", lang: "Hindi", genre: "93.5 FM • 64 Kbps", streamUrl: "https://stream.zeno.fm/0r0xa792kwzuv", info: "Bajaate Raho! • New Delhi • Superhits Bollywood, rock & dance.", active: true },
  { id: "rad_8", name: "Bangla Live FM", lang: "Bengali", genre: "Web Radio • Bengali Hits", streamUrl: "https://stream.zeno.fm/dbstwo3dvhhtv", info: "Kolkata & Global • Non-stop Bengali modern hits & evergreen melodies.", active: true },
  { id: "rad_9", name: "Radio City Tamil", lang: "South", genre: "Web Radio • Tamil 64 Kbps", streamUrl: "https://radios.crabdance.com:8002/5", info: "Planet Radio City • Chennai • Kollywood chartbusters & Tamil hits.", active: true },
  { id: "rad_10", name: "Suryan FM 93.5", lang: "South", genre: "93.5 FM • Tamil & Folk", streamUrl: "https://radios.crabdance.com:8002/2", info: "Sun Group's top Tamil & pop hits from Chennai.", active: true },
  { id: "rad_11", name: "94.3 Club FM", lang: "South", genre: "94.3 FM • Malayalam", streamUrl: "https://strw3.openstream.co/1452", info: "Kerala's No.1 FM • Award-winning Malayalam pop & club hits.", active: true },
  { id: "rad_12", name: "Mohammed Rafi Radio", lang: "Hindi", genre: "Web Radio • Retro Legend", streamUrl: "https://stream.zeno.fm/2xx62x8ztm0uv", info: "Golden Voice Tribute • 24/7 timeless classics of Mohammed Rafi.", active: true },
  { id: "rad_13", name: "Kishore Kumar Radio", lang: "Hindi", genre: "Web Radio • Retro Legend", streamUrl: "https://stream.zeno.fm/0ghtfp8ztm0uv", info: "Evergreen Maestro • Non-stop romantic & soulful hits of Kishore Da.", active: true },
  { id: "rad_14", name: "Radio Lata Mangeshkar", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://stream.zeno.fm/87xam8pf7tzuv", info: "Nightingale of India • Hindi & Marathi classics of Lata Didi.", active: true },
  { id: "rad_15", name: "Hits Of Bollywood", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://stream.zeno.fm/a2gyqzwpwfeuv", info: "India • 24/7 curated mix of popular Hindi cinema songs.", active: true },
  { id: "rad_16", name: "New Hits of Bollywood", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://stream.zeno.fm/rqqps6cbe3quv", info: "Fresh Bollywood releases & latest chart-toppers.", active: true },
  { id: "rad_17", name: "Radio Hungama Evergreen Bollywood", lang: "Hindi", genre: "Web Radio • 96 Kbps", streamUrl: "https://server.mixify.in:8010/radio.mp3", info: "Hungama Mumbai • Soulful evergreen Hindi hits.", active: true },
  { id: "rad_18", name: "Non Stop Hindi Radio", lang: "Hindi", genre: "Web Radio • 64 Kbps", streamUrl: "https://s5.voscast.com:8217/stream", info: "India • Back-to-back Bollywood hits.", active: true },
  { id: "rad_19", name: "Radio Hungama 90s Once Again", lang: "Hindi", genre: "Web Radio • 96 Kbps", streamUrl: "https://stream.zeno.fm/rm4i9pdex3cuv", info: "Hungama Mumbai • Relive 90s Bollywood romance & beats.", active: true },
  { id: "rad_20", name: "Radio Retro Bollywood", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://stream.zeno.fm/g372rxef798uv", info: "Heart-touching 80s, 90s & 2000s Bollywood hits.", active: true },
  { id: "rad_21", name: "Bollywood Radio and Beyond", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://s6.yesstreaming.net/proxy/john1237?mp=/live", info: "Classic Indian Hindi hits blended with English favorites.", active: true },
  { id: "rad_22", name: "Hindi Desi Bollywood Evergreen Hits", lang: "Hindi", genre: "Web Radio • Desi Classics", streamUrl: "https://cast2.asurahosting.com/proxy/hindides/stream", info: "Channel 1 • Non-stop desi Bollywood oldies.", active: true },
  { id: "rad_23", name: "Hindi Desi Bollywood Evergreen Hits - Ch 2", lang: "Hindi", genre: "Web Radio • Desi Classics", streamUrl: "https://eu1.reliastream.com/proxy/hindi?mp=/stream", info: "Channel 2 • Alternate stream of timeless Hindi cinema.", active: true },
  { id: "rad_24", name: "Telugu NRI Radio", lang: "South", genre: "Web Radio • Tollywood", streamUrl: "https://cast5.asurahosting.com:2199/proxy/telugunr?mp=/stream", info: "Global Telugu • Tollywood superhits & melodies.", active: true },
  { id: "rad_25", name: "Kiss FM", lang: "English", genre: "Web Radio • English & Pop", streamUrl: "https://srv02.onlineradio.voaplus.com/kissfm", info: "International Pop • Top English chart hits & dance.", active: true },
  { id: "rad_26", name: "Gold FM Live", lang: "English", genre: "93.0 FM • 96 Kbps", streamUrl: "https://radio.lotustechnologieslk.net:2020/stream/goldfmgarden", info: "Colombo • Classic English retro & disco hits.", active: true },
  { id: "rad_27", name: "Radio Namkin", lang: "Hindi", genre: "Web Radio • 128 Kbps", streamUrl: "https://stream-19.zeno.fm/84h7fsbaqv5tv", info: "Mumbai • Crisp collection of classic Bollywood melodies.", active: true },
  { id: "rad_28", name: "Radio Olive Retro", lang: "Hindi", genre: "106.3 FM • Bollywood Retro", streamUrl: "https://playerservices.streamtheworld.com/api/livestream-redirect/RADIO_OLIVE_RETRO_S03AAC.aac", info: "Doha, Qatar • 24/7 evergreen retro Hindi tracks.", active: true },
  { id: "rad_29", name: "Hindvani", lang: "Hindi", genre: "91.5 FM • Hindi & Community", streamUrl: "https://edge.iono.fm/xice/129_medium.aac", info: "South Africa • Bollywood music & Indian community radio.", active: true },
  { id: "rad_30", name: "Radio Beat Retro", lang: "South", genre: "Web Radio • Tamil Retro", streamUrl: "https://listen.openstream.co/4732/audio", info: "Tamil Classics • Golden era Tamil cinema melodies.", active: true },
  { id: "rad_31", name: "Mirchi SA", lang: "Hindi", genre: "Web Radio • Bollywood & Pop", streamUrl: "https://vm65162.streamerr.co/listen/mirchi/radio.mp3", info: "South Africa • Trending Bollywood hits & global beats.", active: true },
  { id: "rad_32", name: "Megazone South", lang: "South", genre: "Web Radio • Bollywood & Tamil", streamUrl: "https://vm65162.streamerr.co/listen/megazone_south/radio.mp3", info: "High-energy Indian music, Tamil & Bollywood pop.", active: true },
  { id: "rad_33", name: "CINA Radio 1650 AM", lang: "Punjabi", genre: "88.9 FM / 1650 AM • Punjabi & Hindi", streamUrl: "https://ice8.securenetsystems.net/CINA", info: "Mississauga, Canada • Punjabi, Hindi & Bengali hits.", active: true },
  { id: "rad_34", name: "Janvani 90.8 FM", lang: "South", genre: "90.8 FM • Malayalam Community", streamUrl: "https://radiosavre.com:8060/radio.mp3", info: "Kerala • Malayalam community programs & Indian music.", active: true },
  { id: "rad_35", name: "Humm FM", lang: "Hindi", genre: "104.2 FM / 702 AM • Bollywood", streamUrl: "https://digitalstreams.mediaworks.nz/humm_net_icy", info: "Auckland, NZ • Non-stop Bollywood hits.", active: true },
  { id: "rad_36", name: "Ente Radio", lang: "South", genre: "91.2 FM • Malayalam Community", streamUrl: "https://cast1.my-control-panel.com/proxy/enteradio/stream", info: "Kerala • Local Malayalam music & community broadcasts.", active: true }
];

const DB_NAME = "admusic_offline_db";
const DB_STORE = "audio_blobs";
const MAX_OFFLINE_SONGS = 45;
let autoCacheRunToken = 0;

function getDeviceId() {
  let devId = localStorage.getItem("admusic_device_id");
  if (!devId) {
    devId = "DEV-" + Math.random().toString(36).slice(2, 10).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
    localStorage.setItem("admusic_device_id", devId);
  }
  return devId;
}

const state = {
  user: JSON.parse(localStorage.getItem("admusic_user") || "null"),
  deviceId: getDeviceId(),
  allSongs: [],
  songs: [],
  radios: [...DEFAULT_RADIOS],
  broadcast: JSON.parse(localStorage.getItem("admusic_last_broadcast") || "null"),
  currentIndex: -1,
  lastSongIndex: 0,
  isRadioMode: false,
  radioIndex: -1,
  radioSkipCount: 0,
  hiddenRadios: new Set(JSON.parse(localStorage.getItem("admusic_hidden_radios") || "[]")),
  favoriteRadios: new Set(JSON.parse(localStorage.getItem("admusic_fav_radios") || "[]")),
  selectedLang: localStorage.getItem("admusic_lang") || "All",
  selectedCategory: localStorage.getItem("admusic_cat") || "All",
  serverReady: false,
  playToken: 0,
  isPlaying: false,
  shuffle: false,
  loop: false,
  favorites: new Set(JSON.parse(localStorage.getItem("admusic_favs") || "[]")),
  offlineIds: new Set(JSON.parse(localStorage.getItem("admusic_offline_ids") || "[]")),
  manualOfflineIds: new Set(JSON.parse(localStorage.getItem("admusic_manual_offline") || "[]")),
  subTab: "all",
  selectedAlbum: null,
  blobCache: new Map(),
  silenceCounter: 0,
  eqGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  acousticGains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

const audio = new Audio();
audio.crossOrigin = "anonymous";
audio.preload = "none";
const radioAudio = new Audio();
radioAudio.preload = "none";

let audioCtx, sourceNode, gainNode, compressorNode, analyserNode;
const eqFilters = [];
const EQ_FREQS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
const EQ_LABELS = ["31", "62", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
const EQ_PRESETS = {
  normal: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  dance: [8, 6, 3, 0, -2, 1, 4, 6, 7, 8],
  folk: [4, 3, 1, 2, 4, 3, 1, 3, 4, 3],
  hiphop: [10, 8, 5, 2, -2, -1, 2, 4, 6, 6],
  pop: [-2, 1, 4, 6, 4, 1, -1, 3, 5, 7]
};

const ACOUSTIC_PRESETS = {
  pure: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  solid: [6, 5, 3, 1, 0, 0, 1, 2, 2, 1],
  around: [4, 3, 0, -3, -2, 1, 4, 5, 6, 5],
  strong: [8, 6, 4, 2, 0, 2, 4, 5, 6, 5],
  steady: [3, 2, 1, 1, 0, 0, 1, 2, 2, 3],
  resonant: [5, 4, 2, 0, -3, 3, 5, 4, 3, 4],
  amiable: [2, 3, 3, 2, 1, 1, 2, 3, 2, 1],
  tall: [-2, 0, 2, 3, 4, 4, 5, 6, 7, 7],
  color: [4, 3, 0, 3, 4, 2, 3, 5, 4, 5],
  crisp: [-3, -1, 0, 2, 3, 4, 6, 8, 8, 7],
  bright: [-2, 0, 1, 2, 3, 4, 5, 7, 8, 8],
  express: [5, 4, 2, 3, 4, 3, 4, 5, 5, 4]
};

/* ==================== INITIALIZATION ==================== */
document.addEventListener("DOMContentLoaded", async () => {
  injectGlobalFixesCSS();
  await syncOfflineIdsFromDB();
  initEQUI();
  injectSettingsInfoAndMsgCard();
  syncPlayerModeControls(false);
  bindEvents();
  injectServerReadyBar();
  setServerStatus("WAITING");
  initCircularVisualizer();
  ensureVersionDisplay();

  const savedAccent = localStorage.getItem("admusic_accent");
  if (savedAccent) setAccentColor(savedAccent);

  if (!state.user) {
    document.getElementById("authScreen").classList.remove("hidden");
  } else {
    renderProfile();
    loadSongs();
  }
});

function injectGlobalFixesCSS() {
  if (document.getElementById("adGlobalFixesCSS")) return;
  const style = document.createElement("style");
  style.id = "adGlobalFixesCSS";
  style.textContent = `
    #toast {
      top: 64px !important;
      bottom: auto !important;
      pointer-events: none !important;
      z-index: 9999 !important;
    }
    .album-item {
      transition: transform 0.18s ease, box-shadow 0.25s ease, border-color 0.25s ease, background 0.25s ease;
    }
    .album-item:active { transform: scale(0.98); }
    .album-item.album-glowing {
      background: linear-gradient(135deg, rgba(0, 245, 212, 0.16), rgba(168, 85, 247, 0.16)) !important;
      border: 1.5px solid #00f5d4 !important;
      box-shadow: 0 0 18px rgba(0, 245, 212, 0.35), inset 0 0 12px rgba(168, 85, 247, 0.2) !important;
    }
    .play-alb-btn.btn-clicked {
      transform: scale(1.22);
      background: #00f5d4 !important;
      color: #041019 !important;
      box-shadow: 0 0 14px #00f5d4;
    }
    .ad-status-dot {
      display: inline-block;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      margin-right: 7px;
      vertical-align: middle;
    }
    .ad-dot-live {
      background: #22c55e;
      box-shadow: 0 0 8px #22c55e, 0 0 14px #22c55e;
      animation: adPulseGreen 1.4s infinite ease-out;
    }
    .ad-dot-connecting {
      background: #facc15;
      box-shadow: 0 0 8px #facc15;
      animation: adBlinkYellow 0.75s infinite alternate ease-in-out;
    }
    .ad-dot-offline {
      background: #ef4444;
      box-shadow: 0 0 8px #ef4444, 0 0 14px #ef4444;
      animation: adPulseRed 1s infinite ease-in-out;
    }
    @keyframes adPulseGreen {
      0%   { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.75); transform: scale(1); }
      70%  { box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); transform: scale(1.12); }
      100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); transform: scale(1); }
    }
    @keyframes adBlinkYellow {
      0%   { opacity: 0.35; transform: scale(0.85); }
      100% { opacity: 1; transform: scale(1.15); }
    }
    @keyframes adPulseRed {
      0%, 100% { opacity: 1; transform: scale(1); }
      50%      { opacity: 0.45; transform: scale(0.9); }
    }
    .ad-chip-bar {
      display: flex;
      gap: 7px;
      overflow-x: auto;
      padding: 6px 2px 10px;
      scrollbar-width: none;
    }
    .ad-chip-bar::-webkit-scrollbar { display: none; }
    .ad-chip {
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.06);
      color: #cbd5e1;
      border: 1px solid rgba(255, 255, 255, 0.12);
      transition: all 0.2s ease;
    }
    .ad-chip.active {
      background: linear-gradient(135deg, #00f5d4, #0284c7);
      color: #041019;
      border-color: #00f5d4;
      box-shadow: 0 0 12px rgba(0, 245, 212, 0.35);
    }
  `;
  document.head.appendChild(style);
}

/* ==================== RADIO VS MUSIC PLAYER UI VISIBILITY ==================== */
function syncPlayerModeControls(isRadio) {
  ["loopBtn", "shuffleBtn", "offlineBtn", "rew10Btn", "fwd10Btn"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = isRadio ? "none" : "";
  });

  const boostLine = document.getElementById("boostLine");
  const boostSlider = document.getElementById("boostSlider");
  if (boostLine) {
    if (isRadio) {
      boostLine.classList.remove("unlocked");
      boostLine.style.display = "none";
    } else {
      boostLine.classList.add("unlocked");
      boostLine.style.display = "flex";
    }
  }
  if (boostSlider && !isRadio) {
    boostSlider.disabled = false;
    boostSlider.min = "100";
    boostSlider.max = "200";
  }

  const favBtn = document.getElementById("favBtn");
  if (favBtn) {
    if (isRadio) {
      const list = getVisibleRadios();
      const rad = list[state.radioIndex];
      const radKey = rad ? (rad.id || rad.name) : "";
      favBtn.classList.toggle("active-state", Boolean(radKey && state.favoriteRadios.has(radKey)));
    } else {
      const song = state.songs[state.currentIndex];
      favBtn.classList.toggle("active-state", Boolean(song && state.favorites.has(song.id)));
    }
  }
}

/* ==================== INDEXEDDB SLIDING-WINDOW OFFLINE CACHE ==================== */
function openOfflineDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveBlobToOfflineDB(keyId, blob) {
  if (!keyId || !blob) return;
  try {
    const db = await openOfflineDB();
    return new Promise(resolve => {
      const tx = db.transaction(DB_STORE, "readwrite");
      const store = tx.objectStore(DB_STORE);
      const keysReq = store.getAllKeys();
      keysReq.onsuccess = () => {
        const keys = keysReq.result || [];
        if (keys.length >= MAX_OFFLINE_SONGS && !keys.includes(keyId)) {
          const evictKey = keys.find(k => !state.manualOfflineIds.has(k)) || keys[0];
          if (evictKey && evictKey !== keyId) {
            store.delete(evictKey);
            state.offlineIds.delete(evictKey);
            if (state.blobCache.has(evictKey)) {
              URL.revokeObjectURL(state.blobCache.get(evictKey));
              state.blobCache.delete(evictKey);
            }
          }
        }
        store.put(blob, keyId);
      };
      tx.oncomplete = () => {
        state.offlineIds.add(keyId);
        localStorage.setItem("admusic_offline_ids", JSON.stringify([...state.offlineIds]));
        updateOfflineCount();
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch (_) {}
}

async function getBlobFromOfflineDB(keyId) {
  if (!keyId) return null;
  try {
    const db = await openOfflineDB();
    return new Promise(resolve => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).get(keyId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (_) {
    return null;
  }
}

async function deleteFromOfflineDB(keyId, force = false) {
  if (!keyId) return;
  if (!force && state.manualOfflineIds.has(keyId)) return;
  try {
    const db = await openOfflineDB();
    return new Promise(resolve => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(keyId);
      tx.oncomplete = () => {
        state.offlineIds.delete(keyId);
        localStorage.setItem("admusic_offline_ids", JSON.stringify([...state.offlineIds]));
        if (state.blobCache.has(keyId)) {
          URL.revokeObjectURL(state.blobCache.get(keyId));
          state.blobCache.delete(keyId);
        }
        updateOfflineCount();
        if (state.serverReady) setServerStatus("READY");
        resolve(true);
      };
      tx.onerror = () => resolve(false);
    });
  } catch (_) {}
}

async function syncOfflineIdsFromDB() {
  try {
    const db = await openOfflineDB();
    return new Promise(resolve => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).getAllKeys();
      req.onsuccess = () => {
        state.offlineIds = new Set(req.result || []);
        localStorage.setItem("admusic_offline_ids", JSON.stringify([...state.offlineIds]));
        updateOfflineCount();
        resolve();
      };
      req.onerror = () => resolve();
    });
  } catch (_) {}
}

function saveManualOfflinePrefs() {
  try {
    localStorage.setItem("admusic_manual_offline", JSON.stringify([...state.manualOfflineIds]));
  } catch (_) {}
}

/* ==================== SETTINGS: BELL ICON + RED DOT & CLEAN INFO MODAL ==================== */
function injectSettingsInfoAndMsgCard() {
  const settingsTabBtn = document.querySelector('.nav-tab[data-tab="settingsTab"]');
  if (settingsTabBtn && !document.getElementById("settingsTabRedDot")) {
    settingsTabBtn.style.position = "relative";
    const tabDot = document.createElement("span");
    tabDot.id = "settingsTabRedDot";
    tabDot.style.cssText = `
      display:none; position:absolute; top:4px; right:6px; width:8px; height:8px;
      border-radius:50%; background:#ef4444; box-shadow:0 0 6px #ef4444;
    `;
    settingsTabBtn.appendChild(tabDot);
  }

  const settingsTab = document.getElementById("settingsTab");
  if (!settingsTab || document.getElementById("settingsInfoAndMsgCard")) return;

  const card = document.createElement("div");
  card.id = "settingsInfoAndMsgCard";
  card.className = "card";
  card.innerHTML = `
    <h3>Notifications & App Info</h3>
    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:6px 0; border-bottom:1px solid rgba(255,255,255,0.08);">
      <div>
        <strong style="font-size:13px;">Announcements & Messages</strong>
        <div class="muted" style="font-size:11px;">Admin updates aur zaroori notifications dekhein</div>
      </div>
      <button id="settingsMsgBtn" type="button" class="btn-chip" style="position:relative; padding:8px 14px; font-weight:700;">
        🔔 Messages
        <span id="broadcastRedDot" style="
          display:none; position:absolute; top:-4px; right:-4px; width:10px; height:10px;
          border-radius:50%; background:#ef4444; box-shadow:0 0 8px #ef4444; border:1.5px solid #0b1315;
        "></span>
      </button>
    </div>

    <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding-top:8px;">
      <div>
        <strong style="font-size:13px;">AD Music • Maruthi Technologies</strong>
        <div class="muted" style="font-size:11px;">About, Founder, Copyright & Privacy Policy</div>
      </div>
      <button id="settingsInfoBtn" type="button" class="btn-chip" style="padding:8px 14px; font-weight:700;">
        ℹ️ Info
      </button>
    </div>
  `;

  const adminSec = document.getElementById("adminSection");
  if (adminSec) settingsTab.insertBefore(card, adminSec);
  else settingsTab.appendChild(card);

  document.getElementById("settingsMsgBtn").onclick = showBroadcastModal;
  document.getElementById("settingsInfoBtn").onclick = showAppInfoModal;
  updateBroadcastRedDot();
}

function updateBroadcastRedDot() {
  const dot = document.getElementById("broadcastRedDot");
  const tabDot = document.getElementById("settingsTabRedDot");
  const b = state.broadcast;
  const hasUnread = Boolean(b && b.id && b.message && localStorage.getItem("admusic_read_broadcast_id") !== b.id);
  if (dot) dot.style.display = hasUnread ? "block" : "none";
  if (tabDot) tabDot.style.display = hasUnread ? "block" : "none";
}

function showBroadcastModal() {
  const existing = document.getElementById("broadcastModal");
  if (existing) existing.remove();

  const b = state.broadcast;
  if (b && b.id) {
    localStorage.setItem("admusic_read_broadcast_id", b.id);
    updateBroadcastRedDot();
  }

  const timeLabel = b && b.updatedAt
    ? new Date(b.updatedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    : "";

  const modal = document.createElement("div");
  modal.id = "broadcastModal";
  modal.style.cssText = `
    position:fixed; inset:0; background:rgba(4,9,20,0.88); backdrop-filter:blur(10px);
    z-index:10000; display:flex; align-items:center; justify-content:center; padding:16px;
  `;

  modal.innerHTML = `
    <div style="background:#0c1526; border:1px solid rgba(20,184,166,0.35); border-radius:18px; max-width:410px; width:100%; padding:20px; color:#f8fafc;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:17px; color:#14b8a6;">📢 Announcements & Messages</h3>
        <button id="closeBcastTop" type="button" style="background:rgba(255,255,255,0.08); border:none; color:#cbd5e1; width:28px; height:28px; border-radius:50%; cursor:pointer;">✕</button>
      </div>

      ${b && b.message ? `
        <div style="background:rgba(20,184,166,0.08); border:1px solid rgba(20,184,166,0.25); border-radius:12px; padding:14px; margin-bottom:16px;">
          <div style="font-size:11px; color:#14b8a6; font-weight:600; margin-bottom:6px;">From AD Music Admin ${timeLabel ? "• " + timeLabel : ""}</div>
          <div style="font-size:13.5px; color:#f1f5f9; line-height:1.6; white-space:pre-wrap;">${b.message}</div>
        </div>
      ` : `
        <div style="text-align:center; padding:24px 12px; color:#94a3b8; font-size:13px;">
          Abhi koi naya message nahi hai.
        </div>
      `}

      <button id="closeBcastBtn" type="button" style="
        width:100%; padding:10px; border-radius:12px; border:none;
        background:linear-gradient(135deg,#14b8a6,#0ea5e9); color:#04101e; font-weight:700; cursor:pointer;
      ">Got It</button>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById("closeBcastTop").onclick = () => modal.remove();
  document.getElementById("closeBcastBtn").onclick = () => modal.remove();
  modal.onclick = e => { if (e.target === modal) modal.remove(); };
}

function showAppInfoModal() {
  const existing = document.getElementById("appInfoModal");
  if (existing) existing.remove();

  const modal = document.createElement("div");
  modal.id = "appInfoModal";
  modal.style.cssText = `
    position:fixed; inset:0; background:rgba(4,9,20,0.9); backdrop-filter:blur(10px);
    z-index:10000; display:flex; align-items:center; justify-content:center; padding:16px;
  `;

  modal.innerHTML = `
    <div style="
      background:#0c1526; border:1px solid rgba(20,184,166,0.35); border-radius:18px;
      max-width:440px; width:100%; max-height:86vh; overflow-y:auto; padding:22px; color:#f8fafc;
    ">
      <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:14px;">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="logo.png" onerror="this.style.display='none'" style="width:38px; height:38px; border-radius:10px;">
          <div>
            <h3 style="margin:0; font-size:18px; color:#14b8a6;">AD Music</h3>
            <div style="font-size:11px; color:#94a3b8;">Version ${APP_VERSION} • Next-Gen Cloud & Offline Audio Player</div>
          </div>
        </div>
        <button id="closeAppInfoTop" type="button" style="
          background:rgba(255,255,255,0.08); border:none; color:#cbd5e1;
          width:30px; height:30px; border-radius:50%; cursor:pointer; font-size:15px;
        ">✕</button>
      </div>

      <div style="background:rgba(255,255,255,0.04); border-radius:12px; padding:12px; margin-bottom:14px; font-size:13px; line-height:1.75;">
        <div><span style="color:#94a3b8;">Company:</span> <strong style="color:#f8fafc;">Maruthi Technologies</strong></div>
        <div><span style="color:#94a3b8;">Founder & Developer:</span> <strong style="color:#14b8a6;">Amar Singh Tomar</strong></div>
        <div><span style="color:#94a3b8;">Region:</span> India</div>
        <div><span style="color:#94a3b8;">Copyright:</span> © 2026 AD Music • Maruthi Technologies. All Rights Reserved.</div>
      </div>

      <div style="margin-bottom:14px;">
        <h4 style="margin:0 0 6px; font-size:13px; color:#a855f7; text-transform:uppercase; letter-spacing:0.5px;">App Technology & Features</h4>
        <ul style="margin:0; padding-left:18px; font-size:12px; color:#cbd5e1; line-height:1.65;">
          <li>High-speed encrypted cloud streaming with smart on-device offline caching</li>
          <li>Zero-buffer sliding-window preloader for instant track transitions</li>
          <li>10-Band Equalizer with 200% preamp boost & 360° audio visualizer</li>
          <li>Multi-language smart curation & 36 live Indian FM radio stations</li>
        </ul>
      </div>

      <div style="background:rgba(168,85,247,0.08); border:1px solid rgba(168,85,247,0.25); border-radius:12px; padding:12px; margin-bottom:16px;">
        <h4 style="margin:0 0 6px; font-size:13px; color:#e9d5ff;">Privacy Policy & Terms of Use</h4>
        <p style="margin:0 0 8px; font-size:11.5px; color:#cbd5e1; line-height:1.6;">
          <strong>1. Account Security:</strong> AD Music sirf aapka Name, Email address aur ek anonymous Device ID account authentication aur single-device protection ke liye upyog karta hai.
        </p>
        <p style="margin:0 0 8px; font-size:11.5px; color:#cbd5e1; line-height:1.6;">
          <strong>2. On-Device Offline Storage:</strong> Preloaded aur offline tracks sirf aapke device ke local browser storage mein safe rehte hain aur kisi third-party ko share nahi kiye jaate.
        </p>
        <p style="margin:0; font-size:11.5px; color:#cbd5e1; line-height:1.6;">
          <strong>3. Usage Rights:</strong> Yeh application Maruthi Technologies dwara authorized personal streaming ke liye banaya gaya hai. Access code sharing ya unauthorized redistribution mana hai.
        </p>
      </div>

      <button id="closeAppInfoBtn" type="button" style="
        width:100%; padding:11px; border-radius:12px; border:none;
        background:linear-gradient(135deg,#14b8a6,#0ea5e9); color:#04101e;
        font-weight:700; font-size:13px; cursor:pointer;
      ">Close</button>
    </div>
  `;

  document.body.appendChild(modal);
  document.getElementById("closeAppInfoTop").onclick = () => modal.remove();
  document.getElementById("closeAppInfoBtn").onclick = () => modal.remove();
  modal.onclick = e => { if (e.target === modal) modal.remove(); };
}

function injectAdminBroadcastBox() {
  const adminSec = document.getElementById("adminSection");
  if (!adminSec || document.getElementById("adminBroadcastBox")) return;

  const box = document.createElement("div");
  box.id = "adminBroadcastBox";
  box.style.cssText = `
    margin:10px 0; padding:12px; border-radius:12px;
    background:rgba(20,184,166,0.08); border:1px solid rgba(20,184,166,0.28);
  `;
  box.innerHTML = `
    <div style="font-size:12px; font-weight:700; color:#14b8a6; margin-bottom:6px;">📢 Broadcast Message to All Users</div>
    <textarea id="adminBroadcastInput" rows="2" placeholder="Sabhi users ke liye message likhein (khaali chhod kar Send dabane se purana message hat jayega)..."
      style="width:100%; box-sizing:border-box; padding:8px 10px; border-radius:8px; border:1px solid rgba(255,255,255,0.15);
      background:#060d1a; color:#f8fafc; font-size:12px; margin-bottom:8px; resize:vertical;">${state.broadcast?.message || ""}</textarea>
    <button id="sendBroadcastBtn" type="button" class="btn-primary full-w">Send Broadcast</button>
  `;

  const head = adminSec.querySelector(".admin-head");
  if (head && head.nextSibling) adminSec.insertBefore(box, head.nextSibling);
  else adminSec.prepend(box);

  document.getElementById("sendBroadcastBtn").onclick = async () => {
    const btn = document.getElementById("sendBroadcastBtn");
    const msg = (document.getElementById("adminBroadcastInput").value || "").trim();
    btn.disabled = true;
    btn.textContent = "Sending...";
    try {
      const res = await fetch(GAS_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "sendBroadcast",
          email: state.user.email,
          message: msg
        })
      });
      const data = await res.json();
      showToast(data.message || "Broadcast updated!");
      await loadSongs();
    } catch (_) {
      showToast("Broadcast send failed");
    } finally {
      btn.disabled = false;
      btn.textContent = "Send Broadcast";
    }
  };
}

/* ==================== SERVER READY INDICATOR (WAITING -> GREEN LIGHT) ==================== */
function injectServerReadyBar() {
  if (document.getElementById("serverStatusBar")) return;
  const playerTab = document.getElementById("playerTab");
  if (!playerTab) return;

  const bar = document.createElement("div");
  bar.id = "serverStatusBar";
  bar.style.cssText = `
    display: flex; align-items: center; justify-content: space-between;
    margin: 4px auto 6px; padding: 6px 12px; border-radius: 999px;
    background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(255, 255, 255, 0.1);
    font-size: 11.5px; max-width: 340px; backdrop-filter: blur(8px);
  `;
  bar.innerHTML = `
    <span id="serverReadyText"><span class="ad-status-dot ad-dot-connecting"></span><strong style="color:#facc15;">WAITING</strong> • Connecting Server...</span>
    <button id="openFilterModalBtn" style="background:rgba(0,245,212,0.14); color:#00f5d4; border:1px solid rgba(0,245,212,0.35); border-radius:999px; padding:2px 9px; font-size:10.5px; font-weight:600; cursor:pointer;">🌐 ${state.selectedLang} • ${state.selectedCategory}</button>
  `;
  playerTab.insertAdjacentElement("afterbegin", bar);
  document.getElementById("openFilterModalBtn").onclick = showPreferenceModal;
}

function setServerStatus(mode) {
  const el = document.getElementById("serverReadyText");
  if (!el) return;
  if (mode === "READY") {
    state.serverReady = true;
    const offlineInCat = state.songs.filter(s => state.offlineIds.has(s.id)).length;
    el.innerHTML = `<span class="ad-status-dot ad-dot-live"></span><strong style="color:#4ade80;">PLAYER READY</strong> • ${state.songs.length} (⬇${offlineInCat})`;
  } else {
    state.serverReady = false;
    el.innerHTML = `<span class="ad-status-dot ad-dot-connecting"></span><strong style="color:#facc15;">WAITING</strong> • Syncing Server...`;
  }
}

function updateFilterButtonBadge() {
  const btn = document.getElementById("openFilterModalBtn");
  if (btn) btn.textContent = `🌐 ${state.selectedLang} • ${state.selectedCategory}`;
}

/* ==================== LANGUAGE + CATEGORY STARTUP PICKER & FILTER ENGINE ==================== */
function parseFolderTag(text) {
  const m = String(text || "").match(/\[([A-Za-z]{2})-([A-Za-z0-9]{2})\]/);
  if (!m) return null;
  return {
    lang: TAG_LANG_MAP[m[1].toUpperCase()] || null,
    cat: TAG_CAT_MAP[m[2].toUpperCase()] || null
  };
}

function detectLanguage(text) {
  const parsed = parseFolderTag(text);
  if (parsed && parsed.lang) return parsed.lang;

  const t = (text || "").toLowerCase();
  if (t.includes("marathi") || t.includes("lavani") || t.includes("natya")) return "Marathi";
  if (t.includes("punjabi") || t.includes("bhangra") || t.includes("cina")) return "Punjabi";
  if (t.includes("tamil") || t.includes("telugu") || t.includes("malayalam") || t.includes("kannada") || t.includes("suryan") || t.includes("club fm") || t.includes("ente")) return "South";
  if (t.includes("bangla") || t.includes("bengali") || t.includes("rabindra")) return "Bengali";
  if (t.includes("english") || t.includes("kiss fm") || t.includes("gold fm") || t.includes("pop")) return "English";
  return "Hindi";
}

function detectCategory(text) {
  const parsed = parseFolderTag(text);
  if (parsed && parsed.cat) return parsed.cat;

  const t = (text || "").toLowerCase();
  if (t.includes("90s") || t.includes("retro") || t.includes("old") || t.includes("classic") || t.includes("rafi") || t.includes("kishore") || t.includes("lata")) return "90s Retro";
  if (t.includes("romantic") || t.includes("love") || t.includes("ishq") || t.includes("sad")) return "Romantic";
  if (t.includes("party") || t.includes("dj") || t.includes("remix") || t.includes("dance") || t.includes("club")) return "Party / DJ";
  if (t.includes("hip-hop") || t.includes("hiphop") || t.includes("rap") || t.includes("i-pop")) return "Hip-Hop / Pop";
  if (t.includes("8d") || t.includes("chill") || t.includes("lofi") || t.includes("bhakti") || t.includes("devotional") || t.includes("aarti") || t.includes("mantra") || t.includes("bhajan")) return "8D / Chill / Bhakti";
  return "Bollywood / Hits";
}

function applyLanguageAndCategoryFilter(shouldPrompt = false) {
  const lang = state.selectedLang;
  const cat = state.selectedCategory;

  let filtered = state.allSongs.filter(s => {
    const meta = `${s.title} ${s.artist} ${s.album} ${s.category || ""}`;
    const sLang = s.language || detectLanguage(meta);
    const sCat = s.category || detectCategory(meta);
    const albName = cleanAlbumName(s.album);
    const langOk = lang === "All" || sLang.toLowerCase() === lang.toLowerCase();
    const catOk = cat === "All" || sCat.toLowerCase() === cat.toLowerCase() || albName.toLowerCase() === cat.toLowerCase();
    return langOk && catOk;
  });

  if (filtered.length === 0 && state.allSongs.length > 0) {
    filtered = [...state.allSongs];
  }

  const downloadedFirst = [];
  const onlineRest = [];
  filtered.forEach(s => {
    if (state.offlineIds.has(s.id)) downloadedFirst.push(s);
    else onlineRest.push(s);
  });
  state.songs = [...downloadedFirst, ...onlineRest];

  if (!state.isPlaying) {
    state.currentIndex = -1;
    state.lastSongIndex = 0;
  }

  updateFilterButtonBadge();
  renderQuickFilterChips();
  renderLibrary();
  renderRadioList();

  if (state.serverReady) {
    setServerStatus("READY");
    autoCacheCategoryAlbums(3);
  }
  if (shouldPrompt) showPreferenceModal();
}

function showPreferenceModal() {
  let modal = document.getElementById("adPrefModal");
  if (modal) modal.remove();

  const albumCats = new Set(CATEGORIES);
  state.allSongs.forEach(s => {
    const alb = cleanAlbumName(s.album);
    if (alb && alb !== "Singles") albumCats.add(alb);
  });

  modal = document.createElement("div");
  modal.id = "adPrefModal";
  modal.style.cssText = `
    position: fixed; inset: 0; z-index: 9500;
    background: rgba(2, 6, 23, 0.86); backdrop-filter: blur(12px);
    display: flex; align-items: center; justify-content: center; padding: 16px;
  `;

  const langChipsHTML = LANGUAGES.map(l => `
    <button class="ad-chip modal-lang-chip ${state.selectedLang === l ? "active" : ""}" data-val="${l}">${l}</button>
  `).join("");

  const catChipsHTML = [...albumCats].slice(0, 12).map(c => `
    <button class="ad-chip modal-cat-chip ${state.selectedCategory === c ? "active" : ""}" data-val="${c}">${c}</button>
  `).join("");

  modal.innerHTML = `
    <div style="width:100%; max-width:380px; background:linear-gradient(160deg,#0f172a,#090d16); border:1px solid rgba(0,245,212,0.35); border-radius:22px; padding:20px; box-shadow:0 20px 50px rgba(0,0,0,0.75);">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
        <h3 style="margin:0; font-size:16px; color:#f8fafc;">🎵 Choose Language & Mood</h3>
        <span style="font-size:11px; color:#4ade80;">● Ready</span>
      </div>
      <p style="margin:0 0 12px; font-size:12px; color:#94a3b8;">Apni pasand ki language aur category chunein — zero-buffer playback ke liye har album ke 3 gaane ready honge:</p>

      <div style="font-size:11px; color:#38bdf8; font-weight:700; margin-bottom:6px; text-transform:uppercase;">1. Language</div>
      <div style="display:flex; flex-wrap:wrap; gap:7px; margin-bottom:14px;">${langChipsHTML}</div>

      <div style="font-size:11px; color:#a855f7; font-weight:700; margin-bottom:6px; text-transform:uppercase;">2. Category / Folder</div>
      <div style="display:flex; flex-wrap:wrap; gap:7px; margin-bottom:18px; max-height:120px; overflow-y:auto;">${catChipsHTML}</div>

      <button id="applyPrefBtn" style="width:100%; padding:11px; border:none; border-radius:12px; font-weight:700; font-size:14px; cursor:pointer; background:linear-gradient(135deg,#00f5d4,#0284c7); color:#041019;">
        Load Selected (${state.selectedLang} • ${state.selectedCategory})
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelectorAll(".modal-lang-chip").forEach(btn => {
    btn.onclick = () => {
      modal.querySelectorAll(".modal-lang-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedLang = btn.dataset.val;
      document.getElementById("applyPrefBtn").textContent = `Load Selected (${state.selectedLang} • ${state.selectedCategory})`;
    };
  });

  modal.querySelectorAll(".modal-cat-chip").forEach(btn => {
    btn.onclick = () => {
      modal.querySelectorAll(".modal-cat-chip").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.selectedCategory = btn.dataset.val;
      document.getElementById("applyPrefBtn").textContent = `Load Selected (${state.selectedLang} • ${state.selectedCategory})`;
    };
  });

  document.getElementById("applyPrefBtn").onclick = () => {
    localStorage.setItem("admusic_lang", state.selectedLang);
    localStorage.setItem("admusic_cat", state.selectedCategory);
    localStorage.setItem("admusic_pref_done", "1");
    modal.remove();
    applyLanguageAndCategoryFilter(false);
    restoreLastPlayedTrack();
  };
}

function renderQuickFilterChips() {
  const tracksContainer = document.getElementById("tracksListContainer");
  if (!tracksContainer) return;

  let chipBar = document.getElementById("tracksLangChipBar");
  if (!chipBar) {
    chipBar = document.createElement("div");
    chipBar.id = "tracksLangChipBar";
    tracksContainer.parentElement.insertBefore(chipBar, tracksContainer);
  }

  chipBar.style.cssText = `
    display: flex; flex-wrap: nowrap; align-items: center; gap: 8px;
    overflow-x: auto; overflow-y: hidden; min-height: 40px; height: auto;
    padding: 6px 4px 10px; margin-bottom: 4px; flex-shrink: 0; scrollbar-width: none;
  `;

  chipBar.innerHTML = LANGUAGES.map(l => `
    <button class="ad-chip ${state.selectedLang === l ? "active" : ""}" data-lang="${l}" style="flex-shrink:0; height:28px; line-height:16px;">${l}</button>
  `).join("") + `<button class="ad-chip" id="moreCatChipBtn" style="flex-shrink:0; height:28px; line-height:16px; border-color:#a855f7; color:#e9d5ff;">⚙ ${state.selectedCategory}</button>`;

  chipBar.querySelectorAll("[data-lang]").forEach(btn => {
    btn.onclick = () => {
      state.selectedLang = btn.dataset.lang;
      localStorage.setItem("admusic_lang", state.selectedLang);
      applyLanguageAndCategoryFilter(false);
    };
  });
  const moreBtn = document.getElementById("moreCatChipBtn");
  if (moreBtn) moreBtn.onclick = showPreferenceModal;
}

/* ==================== HARD AUDIO MUTEX (NO DOUBLE SOUND) ==================== */
function hardStopMusic() {
  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}

function hardStopRadio() {
  clearTimeout(window._radioLoadTimer);
  radioAudio.pause();
  radioAudio.removeAttribute("src");
  radioAudio.load();
}

/* ==================== RESUME LAST PLAYED (NO AUTO-PLAY) ==================== */
function savePlaybackState() {
  if (state.isRadioMode || state.currentIndex < 0 || !state.songs[state.currentIndex]) return;
  const song = state.songs[state.currentIndex];
  try {
    localStorage.setItem("admusic_last_played", JSON.stringify({
      songId: song.id,
      time: Math.floor(audio.currentTime || 0)
    }));
  } catch (_) {}
}

async function restoreLastPlayedTrack() {
  if (state.isPlaying || state.isRadioMode || !state.songs.length) return;
  const raw = localStorage.getItem("admusic_last_played");
  if (!raw) return;

  try {
    const saved = JSON.parse(raw);
    const idx = state.songs.findIndex(s => s.id === saved.songId);
    if (idx === -1) return;

    const song = state.songs[idx];
    state.currentIndex = idx;
    state.lastSongIndex = idx;
    state.isRadioMode = false;
    syncModeSwitchUI(false);
    syncPlayerModeControls(false);

    document.getElementById("playerTitle").textContent = song.title;
    document.getElementById("playerArtist").textContent = `${song.artist} • ${cleanAlbumName(song.album)}`;
    updateCoverDisplay(song);
    updateUtilityStates(song);
    renderLibrary();

    const src = await resolveAudioSrc(song);
    if (state.isPlaying || state.isRadioMode) return;
    audio.src = src;
    audio.addEventListener("loadedmetadata", () => {
      if (saved.time > 0 && saved.time < audio.duration) {
        audio.currentTime = saved.time;
        const seekSlider = document.getElementById("seekSlider");
        if (seekSlider) seekSlider.value = (saved.time / audio.duration) * 100;
        document.getElementById("currentTime").textContent = formatTime(saved.time);
        document.getElementById("totalTime").textContent = formatTime(audio.duration);
      }
    }, { once: true });
  } catch (_) {}
}

/* ==================== CORE AUDIO, REAL MUSIC EQUALIZER & LIBRARY ==================== */
function ensureVersionDisplay() {
  let verEl = document.getElementById("appVersionBadge");
  if (!verEl) {
    const signOutBtn = document.getElementById("signOutBtn");
    if (signOutBtn && signOutBtn.parentElement) {
      const row = document.createElement("div");
      row.style.cssText = "margin-top:12px; padding-top:10px; border-top:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; font-size:12px; color:#94a3b8;";
      row.innerHTML = `<span>App Version</span><strong id="appVersionBadge" style="color:var(--accent, #14b8a6); letter-spacing:0.5px;">${APP_VERSION}</strong>`;
      signOutBtn.parentElement.insertAdjacentElement("afterend", row);
      return;
    }
  }
  if (verEl) verEl.textContent = APP_VERSION;
}

function applyEffectiveEqToAudio() {
  if (!eqFilters.length) return;
  const eqOn = document.getElementById("eqMasterToggle")?.checked ?? true;
  const fxOn = document.getElementById("fxMasterToggle")?.checked ?? true;

  eqFilters.forEach((f, i) => {
    const baseGain = eqOn ? (state.eqGains[i] || 0) : 0;
    const acGain = fxOn ? (state.acousticGains[i] || 0) * 0.65 : 0;
    const totalGain = Math.max(-15, Math.min(15, baseGain + acGain));
    if (audioCtx) {
      f.gain.setTargetAtTime(totalGain, audioCtx.currentTime, 0.015);
    } else {
      f.gain.value = totalGain;
    }
  });
}

function initAudioGraph() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  sourceNode = audioCtx.createMediaElementSource(audio);
  gainNode = audioCtx.createGain();
  compressorNode = audioCtx.createDynamicsCompressor();
  compressorNode.threshold.value = -22;
  compressorNode.knee.value = 18;
  compressorNode.ratio.value = 4;
  compressorNode.attack.value = 0.005;
  compressorNode.release.value = 0.15;

  analyserNode = audioCtx.createAnalyser();
  analyserNode.fftSize = 256;

  let prev = sourceNode;
  EQ_FREQS.forEach((freq, idx) => {
    const f = audioCtx.createBiquadFilter();
    if (idx <= 1) {
      f.type = "lowshelf";
    } else if (idx >= EQ_FREQS.length - 2) {
      f.type = "highshelf";
    } else {
      f.type = "peaking";
      f.Q.value = 1.2;
    }
    f.frequency.value = freq;
    f.gain.value = 0;
    prev.connect(f);
    prev = f;
    eqFilters.push(f);
  });

  prev.connect(compressorNode);
  compressorNode.connect(gainNode);
  gainNode.connect(analyserNode);
  analyserNode.connect(audioCtx.destination);

  applyEffectiveEqToAudio();
}

function jsonpRequest(url) {
  return new Promise((resolve, reject) => {
    const cbName = "ad_cb_" + Date.now() + "_" + Math.floor(Math.random() * 10000);
    const script = document.createElement("script");
    window[cbName] = data => {
      delete window[cbName];
      script.remove();
      resolve(data);
    };
    script.onerror = () => {
      delete window[cbName];
      script.remove();
      reject(new Error("JSONP request failed"));
    };
    script.src = `${url}&callback=${cbName}`;
    document.body.appendChild(script);
  });
}

async function handleAuth() {
  const email = document.getElementById("authEmail").value.trim();
  const name = document.getElementById("authName").value.trim();
  const accessCode = document.getElementById("authCode").value.trim();
  const errEl = document.getElementById("authError");
  errEl.textContent = "";

  try {
    const res = await fetch(GAS_WEBAPP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "auth",
        email,
        name,
        accessCode,
        deviceId: state.deviceId
      })
    });
    const data = await res.json();
    if (!data.ok) {
      errEl.textContent = data.error || "Sign in failed";
      return;
    }
    state.user = data.user;
    localStorage.setItem("admusic_user", JSON.stringify(data.user));
    document.getElementById("authScreen").classList.add("hidden");
    renderProfile();
    loadSongs();
  } catch (e) {
    errEl.textContent = "Network error. Check Apps Script URL.";
  }
}

async function loadSongs() {
  setServerStatus("WAITING");
  const cached = localStorage.getItem("admusic_songs_meta");
  if (cached) {
    try {
      state.allSongs = JSON.parse(cached);
      applyLanguageAndCategoryFilter(false);
    } catch (_) {}
  }

  try {
    const url = `${GAS_WEBAPP_URL}?action=getLibrary&email=${encodeURIComponent(state.user.email)}&deviceId=${encodeURIComponent(state.deviceId)}`;
    const data = await jsonpRequest(url);
    if (!data.ok) {
      if (data.error === "DEVICE_MISMATCH") {
        alert("Yeh account kisi aur device par login ho gaya hai.");
        signOut();
      } else if (data.error && data.error.includes("Unauthorized")) {
        signOut();
      }
      return;
    }

    if (data.broadcast) {
      state.broadcast = data.broadcast;
      localStorage.setItem("admusic_last_broadcast", JSON.stringify(data.broadcast));
      updateBroadcastRedDot();
    }

    state.allSongs = (data.songs || []).map(s => {
      const meta = `${s.album || ""} ${s.category || ""} ${s.title || ""}`;
      return {
        ...s,
        language: detectLanguage(meta),
        category: detectCategory(meta)
      };
    });

    if (Array.isArray(data.radios) && data.radios.length > 0) {
      const sheetRadios = data.radios.filter(r => r.active !== false);
      const sheetUrls = new Set(sheetRadios.map(r => (r.streamUrl || r.url || "").trim()));
      const extraDefaults = DEFAULT_RADIOS.filter(d => !sheetUrls.has(d.streamUrl.trim()));
      state.radios = [...sheetRadios, ...extraDefaults];
    }
    saveSongsCacheSafely(state.allSongs);
    setServerStatus("READY");
    const isFirstTime = !localStorage.getItem("admusic_pref_done");
    applyLanguageAndCategoryFilter(isFirstTime);
    if (!isFirstTime) restoreLastPlayedTrack();
    if (state.user.role === "ADMIN") loadAdminData();
  } catch (e) {
    if (state.allSongs.length) {
      setServerStatus("READY");
      const isFirstTime = !localStorage.getItem("admusic_pref_done");
      applyLanguageAndCategoryFilter(isFirstTime);
    }
  }
}

function saveSongsCacheSafely(songs) {
  Object.keys(localStorage).forEach(k => {
    if (k.startsWith("admusic_cached_songs_")) localStorage.removeItem(k);
  });
  const compact = songs.map(s => ({
    id: s.id,
    title: s.title,
    artist: s.artist,
    album: cleanAlbumName(s.album),
    category: s.category,
    language: s.language,
    sourceType: s.sourceType,
    fileId: s.fileId,
    audioUrl: s.sourceType === "CLOUD" ? s.audioUrl : "",
    coverUrl: s.coverUrl
  }));
  try {
    localStorage.setItem("admusic_songs_meta", JSON.stringify(compact));
  } catch (_) {}
}

/* ==================== PLAYBACK, SLIDING-WINDOW CACHE & DECODING ==================== */
async function resolveAudioSrc(song) {
  if (!song) return "";

  const savedBlob = await getBlobFromOfflineDB(song.id);
  if (savedBlob) {
    state.offlineIds.add(song.id);
    if (state.blobCache.has(song.id)) return state.blobCache.get(song.id);
    const localUrl = URL.createObjectURL(savedBlob);
    state.blobCache.set(song.id, localUrl);
    return localUrl;
  }

  if (state.offlineIds.has(song.id) && "caches" in window) {
    const cache = await caches.open("admusic-offline-v1");
    const match = await cache.match(`/offline-track/${song.id}`);
    if (match) {
      const blob = await match.blob();
      await saveBlobToOfflineDB(song.id, blob);
      return URL.createObjectURL(blob);
    }
  }

  if (state.blobCache.has(song.id)) {
    return state.blobCache.get(song.id);
  }
  if (song.sourceType === "CLOUD" && song.audioUrl) return song.audioUrl;

  const url = `${GAS_WEBAPP_URL}?action=streamAudio&email=${encodeURIComponent(state.user.email)}&deviceId=${encodeURIComponent(state.deviceId)}&fileId=${encodeURIComponent(song.fileId)}`;
  const data = await jsonpRequest(url);
  if (!data.ok) throw new Error(data.error || "Stream failed");

  const mime = data.mimeType || "audio/webm";
  const res = await fetch(`data:${mime};base64,${data.base64}`);
  const blob = await res.blob();
  await saveBlobToOfflineDB(song.id, blob);

  const blobUrl = URL.createObjectURL(blob);
  state.blobCache.set(song.id, blobUrl);
  return blobUrl;
}

async function autoCacheCategoryAlbums(tracksPerAlbum = 3) {
  const toggle = document.getElementById("preloadToggle");
  if (toggle && !toggle.checked) return;

  const token = ++autoCacheRunToken;
  const albumGroups = {};

  state.songs.forEach(s => {
    const alb = cleanAlbumName(s.album);
    if (!albumGroups[alb]) albumGroups[alb] = [];
    if (albumGroups[alb].length < tracksPerAlbum) {
      albumGroups[alb].push(s);
    }
  });

  const queue = Object.values(albumGroups).flat();
  for (const song of queue) {
    if (token !== autoCacheRunToken) return;
    if (state.offlineIds.has(song.id)) continue;
    try {
      await resolveAudioSrc(song);
      if (state.serverReady) setServerStatus("READY");
      renderLibrary();
    } catch (_) {}
  }
}

function preloadUpcomingTracks(currentIdx) {
  const toggle = document.getElementById("preloadToggle");
  if (!toggle || !toggle.checked || !state.songs.length) return;
  clearTimeout(window._preloadTimer);
  window._preloadTimer = setTimeout(() => {
    [1, 2, 3].forEach(offset => {
      const nextIdx = (currentIdx + offset) % state.songs.length;
      const nextSong = state.songs[nextIdx];
      if (nextSong && !state.offlineIds.has(nextSong.id)) {
        resolveAudioSrc(nextSong)
          .then(() => {
            if (state.serverReady) setServerStatus("READY");
            renderLibrary();
          })
          .catch(() => {});
      }
    });
  }, 1500);
}

async function playSongAtIndex(idx) {
  if (idx < 0 || idx >= state.songs.length) return;
  const token = ++state.playToken;
  initAudioGraph();
  if (audioCtx.state === "suspended") await audioCtx.resume();
  applyEffectiveEqToAudio();

  if (!state.isRadioMode && state.currentIndex >= 0 && state.currentIndex !== idx) {
    const prevSong = state.songs[state.currentIndex];
    if (prevSong && prevSong.id) {
      deleteFromOfflineDB(prevSong.id, false);
    }
  }

  hardStopRadio();

  state.currentIndex = idx;
  state.lastSongIndex = idx;
  state.isRadioMode = false;
  state.radioIndex = -1;
  syncModeSwitchUI(false);
  syncPlayerModeControls(false);
  audio.crossOrigin = "anonymous";
  state.silenceCounter = 0;
  const song = state.songs[idx];

  document.getElementById("playerTitle").textContent = song.title;
  document.getElementById("playerArtist").innerHTML = `<span class="ad-status-dot ad-dot-connecting"></span><strong style="color:#facc15;">CONNECTING</strong> • ${cleanAlbumName(song.album)}`;

  const infoBanner = document.getElementById("radioInfoBanner");
  if (infoBanner) infoBanner.style.display = "none";

  updateCoverDisplay(song);
  updateUtilityStates(song);
  renderLibrary();
  renderRadioList();

  try {
    const src = await resolveAudioSrc(song);
    if (token !== state.playToken || state.isRadioMode) return;
    audio.src = src;
    await audio.play();
    if (token !== state.playToken || state.isRadioMode) {
      hardStopMusic();
      return;
    }
    document.getElementById("playerArtist").innerHTML = `<span class="ad-status-dot ad-dot-live"></span><strong style="color:#4ade80;">PLAYER READY</strong> • ${song.artist} • ${cleanAlbumName(song.album)}`;
    setPlayingState(true);
    savePlaybackState();
    preloadUpcomingTracks(idx);
  } catch (err) {
    if (token === state.playToken) {
      document.getElementById("playerArtist").textContent = `${song.artist} • Tap Play to Retry`;
      setPlayingState(false);
    }
  }
}

function updateCoverDisplay(song) {
  const img = document.getElementById("playerCoverImg");
  const fb = document.getElementById("playerCoverFallback");
  fb.textContent = (song.title || "AD").slice(0, 2).toUpperCase();

  if (song.coverUrl) {
    const fallbacks = [...(song.fallbackList || [])];
    img.style.display = "none";
    fb.style.display = "flex";
    img.onload = () => {
      img.style.display = "block";
      fb.style.display = "none";
    };
    img.onerror = () => {
      if (fallbacks.length > 0) {
        img.src = fallbacks.shift();
        return;
      }
      img.style.display = "none";
      fb.style.display = "flex";
    };
    img.src = song.coverUrl;
  } else {
    img.style.display = "none";
    fb.style.display = "flex";
  }
}

function setPlayingState(playing) {
  state.isPlaying = playing;
  const btn = document.getElementById("playPauseBtn");
  if (btn) btn.classList.toggle("playing", playing);
  renderRadioList();
  renderLibrary();
  if (playing) startVisualizerLoop();
}

/* ==================== LIVE FM RADIO ENGINE (ALL 36 STATIONS + FAVORITE TOP SORT) ==================== */
function setRadioStatusBadge(status, subText = "") {
  const artistEl = document.getElementById("playerArtist");
  if (!artistEl) return;

  if (status === "LIVE") {
    artistEl.innerHTML = `<span class="ad-status-dot ad-dot-live"></span><strong style="color:#4ade80;">LIVE FM</strong> • ${subText}`;
  } else if (status === "CONNECTING") {
    artistEl.innerHTML = `<span class="ad-status-dot ad-dot-connecting"></span><strong style="color:#facc15;">CONNECTING</strong> • ${subText}`;
  } else if (status === "OFFLINE") {
    artistEl.innerHTML = `<span class="ad-status-dot ad-dot-offline"></span><strong style="color:#f87171;">OFFLINE</strong> • ${subText}`;
  }
}

function syncModeSwitchUI(isRadio) {
  const toggle = document.getElementById("modeReactorToggle");
  const lblMusic = document.getElementById("modeLblMusic");
  const lblRadio = document.getElementById("modeLblRadio");
  if (toggle) toggle.checked = !!isRadio;
  if (lblMusic) lblMusic.classList.toggle("active", !isRadio);
  if (lblRadio) {
    lblRadio.classList.toggle("active", !!isRadio);
    lblRadio.classList.toggle("radio-on", !!isRadio);
  }
}

function getVisibleRadios() {
  const base = state.radios.length ? state.radios : DEFAULT_RADIOS;
  const visible = base.filter(r => !state.hiddenRadios.has(r.id || r.name));

  // Liked radio stations hamesha list mein sabse upar (top par) dikhenge
  const favFirst = [];
  const rest = [];
  visible.forEach(r => {
    const key = r.id || r.name;
    if (state.favoriteRadios.has(key)) favFirst.push(r);
    else rest.push(r);
  });
  return [...favFirst, ...rest];
}

function toggleFavoriteRadio(radKey) {
  if (!radKey) return;
  const currentList = getVisibleRadios();
  const activeRad = state.isRadioMode && state.radioIndex >= 0 ? currentList[state.radioIndex] : null;
  const activeKey = activeRad ? (activeRad.id || activeRad.name) : "";

  if (state.favoriteRadios.has(radKey)) {
    state.favoriteRadios.delete(radKey);
  } else {
    state.favoriteRadios.add(radKey);
  }
  localStorage.setItem("admusic_fav_radios", JSON.stringify([...state.favoriteRadios]));

  if (activeKey) {
    const updatedList = getVisibleRadios();
    const newIdx = updatedList.findIndex(r => (r.id || r.name) === activeKey);
    if (newIdx !== -1) state.radioIndex = newIdx;
  }

  syncPlayerModeControls(state.isRadioMode);
  renderRadioList();
}

function hideRadioStation(e, radId) {
  e.stopPropagation();
  state.hiddenRadios.add(radId);
  localStorage.setItem("admusic_hidden_radios", JSON.stringify([...state.hiddenRadios]));

  const activeList = getVisibleRadios();
  if (state.isRadioMode) {
    const currentRad = activeList[state.radioIndex];
    if (!currentRad || currentRad.id === radId) {
      if (activeList.length > 0) playRadioAtIndex(0);
      else {
        hardStopRadio();
        state.isRadioMode = false;
        syncPlayerModeControls(false);
        setPlayingState(false);
      }
    }
  }
  renderRadioList();
}

function restoreHiddenRadios() {
  state.hiddenRadios.clear();
  localStorage.removeItem("admusic_hidden_radios");
  renderRadioList();
}

function renderRadioList() {
  const box = document.getElementById("radioListContainer");
  if (!box) return;
  const q = (document.getElementById("radioSearchInput")?.value || "").toLowerCase().trim();
  const list = getVisibleRadios();

  const countBadge = document.getElementById("radioCountBadge");
  if (countBadge) countBadge.textContent = `${list.length} Stations`;

  box.innerHTML = "";
  list.forEach((rad, idx) => {
    if (q && !rad.name.toLowerCase().includes(q) && !(rad.genre || "").toLowerCase().includes(q) && !(rad.info || "").toLowerCase().includes(q)) return;

    const isActive = state.isRadioMode && state.radioIndex === idx;
    const radKey = rad.id || rad.name;
    const isLiked = state.favoriteRadios.has(radKey);
    const baseId = rad.id === "rad_23" ? "rad_22" : rad.id;
    const thumb = (rad.logoUrl || `radio-thumbs/${baseId}.webp`).trim();

    const row = document.createElement("div");
    row.className = "track-item" + (isActive ? " now-active" : "");
    row.style.cssText = `
      display:flex; justify-content:space-between; align-items:center; gap:12px;
      padding:10px 14px; border-radius:14px; cursor:pointer;
      background:${isActive ? "rgba(168,85,247,0.18)" : isLiked ? "rgba(244,63,94,0.08)" : "rgba(255,255,255,0.04)"};
      border:1px solid ${isActive ? "#a855f7" : isLiked ? "rgba(244,63,94,0.35)" : "rgba(255,255,255,0.08)"};
    `;

    const thumbHTML = `<img src="${thumb}" alt="" style="width:44px; height:44px; border-radius:10px; object-fit:cover; flex-shrink:0; background:#1e293b;" onerror="if(!this.dataset.step){this.dataset.step='1';this.src='radio-thumbs/${baseId}.png';}else if(this.dataset.step==='1'){this.dataset.step='2';this.src='radio-thumbs/${baseId}.jpg';}else{this.outerHTML='<div style=\\'width:44px;height:44px;border-radius:10px;background:linear-gradient(135deg,#7c3aed,#0d9488);display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;\\'>📻</div>';}" />`;

    row.innerHTML = `
      ${thumbHTML}
      <div class="item-info" style="flex:1; min-width:0;">
        <div class="item-title" style="white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${rad.name}</div>
        <div class="item-sub">${rad.genre || "Live FM"}</div>
      </div>
      <div class="item-actions" style="display:flex; align-items:center; gap:6px;">
        <button class="mini-btn fav-rad-btn" title="Like Station" style="color:${isLiked ? "#f43f5e" : "#94a3b8"};">${isLiked ? "♥" : "♡"}</button>
        <button class="mini-btn play-rad-btn" title="Play">${isActive && !radioAudio.paused ? "❚❚" : "▶"}</button>
        <button class="mini-btn hide-rad-btn" title="Hide Station" style="color:#f87171;">✕</button>
      </div>
    `;
    row.onclick = () => playRadioAtIndex(idx);
    row.querySelector(".fav-rad-btn").onclick = e => {
      e.stopPropagation();
      toggleFavoriteRadio(radKey);
    };
    row.querySelector(".hide-rad-btn").onclick = e => hideRadioStation(e, radKey);
    box.appendChild(row);
  });

  if (state.hiddenRadios.size > 0) {
    const restoreBtn = document.createElement("button");
    restoreBtn.className = "mini-btn";
    restoreBtn.style.cssText = "width:100%; margin-top:10px; padding:10px; border-radius:12px; color:#38bdf8; border:1px dashed rgba(56,189,248,0.4);";
    restoreBtn.textContent = `↺ Restore ${state.hiddenRadios.size} Hidden Station(s)`;
    restoreBtn.onclick = restoreHiddenRadios;
    box.appendChild(restoreBtn);
  }
}

async function playRadioAtIndex(idx, isAutoSkip = false) {
  const list = getVisibleRadios();
  if (!list.length) return;

  const token = ++state.playToken;
  if (!isAutoSkip) state.radioSkipCount = 0;

  const safeIdx = ((idx % list.length) + list.length) % list.length;
  const rad = list[safeIdx];
  const stream = rad.streamUrl || rad.url;

  hardStopMusic();
  clearTimeout(window._radioLoadTimer);

  state.isRadioMode = true;
  state.radioIndex = safeIdx;
  state.currentIndex = -1;
  state.silenceCounter = 0;
  syncModeSwitchUI(true);
  syncPlayerModeControls(true);

  document.getElementById("playerTitle").textContent = rad.name;
  setRadioStatusBadge("CONNECTING", rad.genre || "Radio");

  let infoBanner = document.getElementById("radioInfoBanner");
  if (!infoBanner) {
    infoBanner = document.createElement("div");
    infoBanner.id = "radioInfoBanner";
    infoBanner.style.cssText = `
      margin: 8px auto 2px; max-width: 92%; padding: 6px 12px;
      border-radius: 10px; font-size: 11.5px; line-height: 1.4;
      color: #cbd5e1; background: rgba(168, 85, 247, 0.12);
      border: 1px solid rgba(168, 85, 247, 0.28); text-align: center;
    `;
    document.getElementById("playerArtist").insertAdjacentElement("afterend", infoBanner);
  }
  infoBanner.textContent = rad.info || `${rad.genre || "Live FM"} • Streaming Live`;
  infoBanner.style.display = "block";

  const baseId = rad.id === "rad_23" ? "rad_22" : rad.id;
  updateCoverDisplay({
    title: rad.name,
    coverUrl: rad.logoUrl || `radio-thumbs/${baseId}.webp`,
    fallbackList: [`radio-thumbs/${baseId}.png`, `radio-thumbs/${baseId}.jpg`, "logo.png"]
  });

  const volSlider = document.getElementById("volSlider");
  radioAudio.volume = volSlider ? Number(volSlider.value) / 100 : 1;

  radioAudio.src = stream;
  renderLibrary();
  renderRadioList();
  switchTab("playerTab");

  window._radioLoadTimer = setTimeout(() => {
    if (token === state.playToken && state.isRadioMode && state.radioIndex === safeIdx && radioAudio.paused) {
      triggerNextRadioAutoSkip(rad.name, safeIdx);
    }
  }, 6000);

  try {
    await radioAudio.play();
    if (token !== state.playToken || !state.isRadioMode) {
      hardStopRadio();
      return;
    }
    clearTimeout(window._radioLoadTimer);
    state.radioSkipCount = 0;
    setRadioStatusBadge("LIVE", rad.genre || "Radio");
    setPlayingState(true);
  } catch (e) {
    if (token === state.playToken && state.isRadioMode) {
      clearTimeout(window._radioLoadTimer);
      setPlayingState(false);
      triggerNextRadioAutoSkip(rad.name, safeIdx);
    }
  }
}

function triggerNextRadioAutoSkip(failedName, failedIdx) {
  if (!state.isRadioMode) return;
  const list = getVisibleRadios();
  state.radioSkipCount = (state.radioSkipCount || 0) + 1;

  if (state.radioSkipCount >= list.length) {
    state.radioSkipCount = 0;
    setPlayingState(false);
    setRadioStatusBadge("OFFLINE", "Check Internet Connection");
    return;
  }

  setRadioStatusBadge("OFFLINE", `${failedName} • Skipping next...`);
  playRadioAtIndex(failedIdx + 1, true);
}

/* ==================== ALBUMS & LIBRARY RENDER ==================== */
function cleanAlbumName(raw) {
  if (!raw) return "Singles";
  const parts = String(raw).split(/[\\/]/).map(p => p.trim()).filter(Boolean);
  const unique = [...new Set(parts)];
  let shortName = unique[unique.length - 1] || "Singles";
  shortName = shortName.replace(/\[[A-Za-z]{2}-[A-Za-z0-9]{2}\]\s*/g, "").trim() || "Singles";
  return shortName.length > 24 ? shortName.slice(0, 22) + "…" : shortName;
}

function renderLibrary() {
  const container = document.getElementById("tracksListContainer");
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const backBar = document.getElementById("albumBackBar");
  container.innerHTML = "";

  const currentSong = !state.isRadioMode && state.currentIndex >= 0 ? state.songs[state.currentIndex] : null;
  const activeAlbumName = currentSong ? cleanAlbumName(currentSong.album) : null;

  if (state.subTab === "albums" && !state.selectedAlbum && !query) {
    backBar.classList.add("hidden");
    const albumMap = new Map();
    state.songs.forEach(s => {
      const name = cleanAlbumName(s.album);
      if (!albumMap.has(name)) albumMap.set(name, []);
      albumMap.get(name).push(s);
    });

    albumMap.forEach((tracks, albumName) => {
      const cover = tracks.find(t => t.coverUrl)?.coverUrl || "";
      const isAlbumPlaying = activeAlbumName === albumName;
      const offlineCnt = tracks.filter(t => state.offlineIds.has(t.id)).length;
      const row = document.createElement("div");
      row.className = "album-item" + (isAlbumPlaying ? " album-glowing" : "");
      row.innerHTML = `
        <img class="item-thumb" src="${cover}" onerror="this.style.visibility='hidden'" />
        <div class="item-info">
          <div class="item-title">📁 ${albumName}</div>
          <div class="item-sub">${tracks.length} tracks • ⬇${offlineCnt} ${isAlbumPlaying ? "• Playing" : ""}</div>
        </div>
        <div class="item-actions">
          <button class="mini-btn play-alb-btn" title="Play Album">${isAlbumPlaying && state.isPlaying ? "❚❚" : "▶"}</button>
          <button class="mini-btn dl-alb-btn" title="Download Album Offline">⬇</button>
        </div>
      `;
      row.querySelector(".item-info").onclick = () => {
        state.selectedAlbum = albumName;
        renderLibrary();
      };
      const playBtn = row.querySelector(".play-alb-btn");
      playBtn.onclick = e => {
        e.stopPropagation();
        playBtn.classList.add("btn-clicked");
        row.classList.add("album-glowing");
        const firstIdx = state.songs.findIndex(s => cleanAlbumName(s.album) === albumName);
        if (firstIdx !== -1) {
          playSongAtIndex(firstIdx);
          switchTab("playerTab");
        }
      };
      row.querySelector(".dl-alb-btn").onclick = e => {
        e.stopPropagation();
        downloadAlbumOffline(albumName, tracks);
      };
      container.appendChild(row);
    });
    return;
  }

  if (state.subTab === "albums" && state.selectedAlbum) {
    backBar.classList.remove("hidden");
    document.getElementById("activeAlbumTitle").textContent = state.selectedAlbum;
  } else {
    backBar.classList.add("hidden");
  }

  let list = state.songs;
  if (state.subTab === "favorites") list = list.filter(s => state.favorites.has(s.id));
  if (state.subTab === "offline") list = list.filter(s => state.offlineIds.has(s.id));
  if (state.subTab === "albums" && state.selectedAlbum) {
    list = list.filter(s => cleanAlbumName(s.album) === state.selectedAlbum);
  }
  if (query) {
    list = list.filter(s =>
      s.title.toLowerCase().includes(query) ||
      s.artist.toLowerCase().includes(query) ||
      cleanAlbumName(s.album).toLowerCase().includes(query)
    );
  }

  list.forEach(song => {
    const globalIdx = state.songs.findIndex(x => x.id === song.id);
    const isCurrent = !state.isRadioMode && globalIdx === state.currentIndex;
    const isOffline = state.offlineIds.has(song.id);
    const row = document.createElement("div");
    row.className = "track-item" + (isCurrent ? " now-active" : "");
    row.innerHTML = `
      <img class="item-thumb" src="${song.coverUrl || ""}" onerror="this.style.visibility='hidden'" />
      <div class="item-info">
        <div class="item-title">${song.title}</div>
        <div class="item-sub">${cleanAlbumName(song.album)} ${isOffline ? "• Ready" : ""}</div>
      </div>
      <div class="item-actions">
        ${isOffline ? `<button class="mini-btn del-off-btn" title="Remove Offline">🗑</button>` : ""}
        <button class="mini-btn fav-row-btn">${state.favorites.has(song.id) ? "♥" : "♡"}</button>
      </div>
    `;
    row.querySelector(".item-info").onclick = () => {
      playSongAtIndex(globalIdx);
      switchTab("playerTab");
    };
    row.querySelector(".fav-row-btn").onclick = () => toggleFavorite(song.id);
    const delBtn = row.querySelector(".del-off-btn");
    if (delBtn) delBtn.onclick = () => removeOfflineSong(song.id);
    container.appendChild(row);
  });
}

/* ==================== OFFLINE DOWNLOAD & FAVORITES ==================== */
async function saveCurrentOffline() {
  if (state.isRadioMode) return;
  const song = state.songs[state.currentIndex];
  if (!song) return;

  if (state.manualOfflineIds.has(song.id)) {
    state.manualOfflineIds.delete(song.id);
    saveManualOfflinePrefs();
    await removeOfflineSong(song.id);
    updateUtilityStates(song);
    return;
  }

  try {
    state.manualOfflineIds.add(song.id);
    saveManualOfflinePrefs();
    await resolveAudioSrc(song);
    updateUtilityStates(song);
    updateOfflineCount();
    renderLibrary();
  } catch (_) {}
}

async function downloadAlbumOffline(albumName, tracks) {
  showToast(`Downloading ${tracks.length} tracks from ${albumName}...`);
  for (const song of tracks) {
    state.manualOfflineIds.add(song.id);
    saveManualOfflinePrefs();
    if (state.offlineIds.has(song.id)) continue;
    try {
      await resolveAudioSrc(song);
    } catch (_) {}
  }
  updateOfflineCount();
  renderLibrary();
  showToast(`${albumName} saved offline!`);
}

async function removeOfflineSong(songId) {
  state.manualOfflineIds.delete(songId);
  saveManualOfflinePrefs();
  await deleteFromOfflineDB(songId, true);
  if ("caches" in window) {
    const cache = await caches.open("admusic-offline-v1");
    await cache.delete(`/offline-track/${songId}`);
  }
  updateOfflineCount();
  renderLibrary();
}

function toggleFavorite(songId) {
  if (!songId) return;
  if (state.favorites.has(songId)) state.favorites.delete(songId);
  else state.favorites.add(songId);
  localStorage.setItem("admusic_favs", JSON.stringify([...state.favorites]));
  if (state.songs[state.currentIndex]) updateUtilityStates(state.songs[state.currentIndex]);
  renderLibrary();
}

function updateUtilityStates(song) {
  document.getElementById("favBtn").classList.toggle("active-state", state.favorites.has(song.id));
  document.getElementById("offlineBtn").classList.toggle("active-state", state.manualOfflineIds.has(song.id) || state.offlineIds.has(song.id));
}

/* ==================== 10-BAND EQUALIZER UI ==================== */
function initEQUI() {
  const grid = document.getElementById("eqBandsGrid");
  if (!grid) return;
  EQ_LABELS.forEach((lbl, idx) => {
    const col = document.createElement("div");
    col.className = "eq-band-col";
    col.innerHTML = `
      <input type="range" min="-12" max="12" step="1" value="0" data-band="${idx}" />
      <span>${lbl}</span>
    `;
    col.querySelector("input").oninput = e => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      state.eqGains[idx] = Number(e.target.value);
      applyEffectiveEqToAudio();
    };
    grid.appendChild(col);
  });
}

/* ==================== ADMIN & UPLOAD ==================== */
async function uploadNewSong() {
  const title = document.getElementById("upTitle").value.trim();
  const artist = document.getElementById("upArtist").value.trim();
  const album = document.getElementById("upAlbum").value.trim();
  const file = document.getElementById("upFile").files[0];
  const statusEl = document.getElementById("uploadStatus");

  if (!title || !file) {
    statusEl.textContent = "Please enter Title and select an audio file.";
    return;
  }
  statusEl.textContent = "Encoding & uploading...";

  const reader = new FileReader();
  reader.onload = async () => {
    const base64 = reader.result.split(",")[1];
    try {
      const res = await fetch(GAS_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "uploadSong",
          email: state.user.email,
          title,
          artist,
          album,
          sourceType: "DRIVE",
          fileName: file.name,
          mimeType: file.type || "audio/webm",
          base64
        })
      });
      const data = await res.json();
      statusEl.textContent = data.message || data.error;
      if (data.ok) loadSongs();
    } catch (_) {
      statusEl.textContent = "Upload failed.";
    }
  };
  reader.readAsDataURL(file);
}

async function loadAdminData() {
  injectAdminBroadcastBox();
  try {
    const url = `${GAS_WEBAPP_URL}?action=getAdminData&email=${encodeURIComponent(state.user.email)}&deviceId=${encodeURIComponent(state.deviceId)}`;
    const data = await jsonpRequest(url);
    if (!data.ok) return;

    document.getElementById("pendingCount").textContent = data.pendingSongs.length;
    const pList = document.getElementById("adminPendingList");
    pList.innerHTML = data.pendingSongs.map(s => `
      <div class="admin-row">
        <span>${s.title} (${s.uploadedBy})</span>
        <div>
          <button class="mini-btn" onclick="reviewSong('${s.id}','APPROVE')">✓</button>
          <button class="mini-btn" onclick="reviewSong('${s.id}','REJECT')">✕</button>
        </div>
      </div>
    `).join("") || `<div class="muted">No pending songs</div>`;

    const cList = document.getElementById("adminCodesList");
    cList.innerHTML = data.codes.map(c => `
      <div class="admin-row">
        <span><strong>${c.code}</strong> (${c.role}) • ${c.usedCount}/${c.maxUses} • ${c.status}</span>
        ${c.status === "ACTIVE" ? `<button class="mini-btn" onclick="revokeCode('${c.code}')">Revoke</button>` : ""}
      </div>
    `).join("");

    const uList = document.getElementById("adminUsersList");
    uList.innerHTML = data.users.map(u => `
      <div class="admin-row">
        <div>
          <strong>${u.name}</strong> (${u.role})<br/>
          <span class="muted">${u.email} • ${u.status}</span>
        </div>
        <div class="item-actions">
          <button class="mini-btn" onclick="resetUserDevice('${u.email}')">Reset Dev</button>
          <button class="mini-btn" onclick="toggleBlockUser('${u.email}','${u.status === "BLOCKED" ? "ACTIVE" : "BLOCKED"}')">
            ${u.status === "BLOCKED" ? "Unblock" : "Block"}
          </button>
        </div>
      </div>
    `).join("");
  } catch (_) {}
}

window.reviewSong = async (songId, decision) => {
  await fetch(GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "reviewSong", email: state.user.email, songId, decision })
  });
  loadAdminData();
  loadSongs();
};

window.revokeCode = async (code) => {
  await fetch(GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "manageCode", email: state.user.email, subAction: "REVOKE", code })
  });
  loadAdminData();
};

window.resetUserDevice = async (targetEmail) => {
  await fetch(GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "manageUser", subAction: "RESET_DEVICE", email: state.user.email, targetEmail })
  });
  showToast(`Device reset for ${targetEmail}`);
  loadAdminData();
};

window.toggleBlockUser = async (targetEmail, status) => {
  await fetch(GAS_WEBAPP_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "manageUser", email: state.user.email, targetEmail, status })
  });
  showToast(`User ${targetEmail} set to ${status}`);
  loadAdminData();
};

/* ==================== EVENT BINDINGS & TIMERS ==================== */
function bindEvents() {
  document.getElementById("authSubmitBtn").onclick = handleAuth;

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  document.querySelectorAll(".sub-tab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".sub-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.subTab = btn.dataset.sub;
      state.selectedAlbum = null;
      renderLibrary();
    };
  });

  document.getElementById("backToAlbumsBtn").onclick = () => {
    state.selectedAlbum = null;
    renderLibrary();
  };

  document.getElementById("searchInput").oninput = renderLibrary;
  document.getElementById("resyncQuickBtn").onclick = loadSongs;

  const radioSearch = document.getElementById("radioSearchInput");
  if (radioSearch) radioSearch.oninput = renderRadioList;

  radioAudio.onerror = () => {
    if (state.isRadioMode && state.radioIndex >= 0) {
      clearTimeout(window._radioLoadTimer);
      const list = getVisibleRadios();
      const rad = list[state.radioIndex];
      triggerNextRadioAutoSkip(rad ? rad.name : "Station", state.radioIndex);
    }
  };

  radioAudio.onplaying = () => {
    clearTimeout(window._radioLoadTimer);
    state.radioSkipCount = 0;
    if (state.isRadioMode && state.radioIndex >= 0) {
      const list = getVisibleRadios();
      const rad = list[state.radioIndex];
      if (rad) setRadioStatusBadge("LIVE", rad.genre || "Radio");
      setPlayingState(true);
    }
  };

  const reactorToggle = document.getElementById("modeReactorToggle");
  if (reactorToggle) {
    reactorToggle.onchange = () => {
      if (reactorToggle.checked) {
        hardStopMusic();
        const targetRad = state.radioIndex >= 0 ? state.radioIndex : 0;
        playRadioAtIndex(targetRad);
      } else {
        hardStopRadio();
        state.isRadioMode = false;
        syncPlayerModeControls(false);
        const infoBanner = document.getElementById("radioInfoBanner");
        if (infoBanner) infoBanner.style.display = "none";
        if (state.songs.length) {
          playSongAtIndex(state.lastSongIndex >= 0 ? state.lastSongIndex : 0);
        } else {
          syncModeSwitchUI(false);
          document.getElementById("playerTitle").textContent = "Select a Track";
          document.getElementById("playerArtist").textContent = "AD Music Library";
          setPlayingState(false);
        }
      }
    };
  }

  document.getElementById("playPauseBtn").onclick = () => {
    if (state.isRadioMode) {
      hardStopMusic();
      if (radioAudio.paused) {
        radioAudio.play().then(() => setPlayingState(true));
      } else {
        clearTimeout(window._radioLoadTimer);
        radioAudio.pause();
        setPlayingState(false);
      }
      return;
    }

    hardStopRadio();
    if (state.currentIndex === -1 && state.songs.length) {
      playSongAtIndex(0);
      return;
    }
    if (!audio.src && state.songs[state.currentIndex]) {
      playSongAtIndex(state.currentIndex);
      return;
    }
    if (audio.paused) {
      audio.play().then(() => setPlayingState(true));
    } else {
      audio.pause();
      savePlaybackState();
      setPlayingState(false);
    }
  };

  document.getElementById("prevBtn").onclick = () => {
    if (state.isRadioMode) {
      playRadioAtIndex(state.radioIndex - 1);
      return;
    }
    if (!state.songs.length) return;
    const prev = (state.currentIndex - 1 + state.songs.length) % state.songs.length;
    playSongAtIndex(prev);
  };

  document.getElementById("nextBtn").onclick = playNextTrack;
  document.getElementById("rew10Btn").onclick = () => { if (!state.isRadioMode) audio.currentTime = Math.max(0, audio.currentTime - 10); };
  document.getElementById("fwd10Btn").onclick = () => { if (!state.isRadioMode) audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); };

  document.getElementById("shuffleBtn").onclick = () => {
    if (state.isRadioMode) return;
    state.shuffle = !state.shuffle;
    document.getElementById("shuffleBtn").classList.toggle("active-state", state.shuffle);
  };

  document.getElementById("loopBtn").onclick = () => {
    if (state.isRadioMode) return;
    state.loop = !state.loop;
    audio.loop = state.loop;
    document.getElementById("loopBtn").classList.toggle("active-state", state.loop);
  };

  document.getElementById("favBtn").onclick = () => {
    if (state.isRadioMode) {
      const list = getVisibleRadios();
      const rad = list[state.radioIndex];
      if (rad) toggleFavoriteRadio(rad.id || rad.name);
      return;
    }
    const s = state.songs[state.currentIndex];
    if (s) toggleFavorite(s.id);
  };

  document.getElementById("offlineBtn").onclick = saveCurrentOffline;

  document.getElementById("volToggleBtn").onclick = () => {
    syncPlayerModeControls(state.isRadioMode);
    document.getElementById("volumeDrawer").classList.toggle("hidden");
  };

  document.getElementById("volSlider").oninput = e => {
    const val = Number(e.target.value);
    document.getElementById("volVal").textContent = val + "%";
    if (state.isRadioMode) {
      radioAudio.volume = val / 100;
      return;
    }
    initAudioGraph();
    const boost = Number(document.getElementById("boostSlider").value);
    gainNode.gain.value = (val / 100) * (boost / 100);
  };

  document.getElementById("boostSlider").oninput = e => {
    if (state.isRadioMode) return;
    initAudioGraph();
    const boost = Number(e.target.value);
    const vol = Number(document.getElementById("volSlider").value);
    document.getElementById("boostVal").textContent = boost + "%";
    gainNode.gain.value = (vol / 100) * (boost / 100);
  };

  const seekSlider = document.getElementById("seekSlider");
  seekSlider.oninput = () => {
    if (!state.isRadioMode && audio.duration) audio.currentTime = (seekSlider.value / 100) * audio.duration;
  };

  audio.ontimeupdate = () => {
    if (state.isRadioMode) {
      seekSlider.value = 100;
      document.getElementById("currentTime").textContent = "LIVE";
      document.getElementById("totalTime").textContent = "FM";
      return;
    }
    if (!audio.duration) return;
    seekSlider.value = (audio.currentTime / audio.duration) * 100;
    document.getElementById("currentTime").textContent = formatTime(audio.currentTime);
    document.getElementById("totalTime").textContent = formatTime(audio.duration);
    if (Math.floor(audio.currentTime) % 3 === 0) savePlaybackState();

    if (document.getElementById("silenceSkipToggle").checked && analyserNode && audio.duration - audio.currentTime <= 10) {
      const data = new Uint8Array(analyserNode.frequencyBinCount);
      analyserNode.getByteFrequencyData(data);
      const avg = data.reduce((a, b) => a + b, 0) / data.length;
      if (avg < 2) {
        state.silenceCounter += 0.25;
        if (state.silenceCounter >= 2) {
          state.silenceCounter = 0;
          playNextTrack();
        }
      } else {
        state.silenceCounter = 0;
      }
    }
  };

  audio.onpause = savePlaybackState;
  audio.onended = () => { if (!state.loop && !state.isRadioMode) playNextTrack(); };

  const eqMaster = document.getElementById("eqMasterToggle");
  if (eqMaster) {
    eqMaster.onchange = () => {
      initAudioGraph();
      applyEffectiveEqToAudio();
    };
  }

  const fxMaster = document.getElementById("fxMasterToggle");
  if (fxMaster) {
    fxMaster.onchange = () => {
      initAudioGraph();
      applyEffectiveEqToAudio();
    };
  }

  document.querySelectorAll(".eq-preset-btn").forEach(btn => {
    btn.onclick = () => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      document.querySelectorAll(".eq-preset-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const gains = EQ_PRESETS[btn.dataset.preset] || EQ_PRESETS.normal;
      state.eqGains = [...gains];
      document.querySelectorAll("#eqBandsGrid input").forEach((inp, i) => {
        inp.value = gains[i];
      });
      applyEffectiveEqToAudio();
    };
  });

  document.getElementById("tempoSlider").oninput = e => {
    audio.playbackRate = Number(e.target.value);
    document.getElementById("tempoVal").textContent = e.target.value + "x";
  };

  document.getElementById("compSlider").oninput = e => {
    initAudioGraph();
    const v = Number(e.target.value);
    document.getElementById("compVal").textContent = v;
    compressorNode.ratio.value = Math.max(1, v * 1.5);
  };

  document.querySelectorAll(".ac-btn").forEach(btn => {
    btn.onclick = () => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      document.querySelectorAll(".ac-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.acousticGains = [...(ACOUSTIC_PRESETS[btn.dataset.ac] || ACOUSTIC_PRESETS.pure)];
      applyEffectiveEqToAudio();
    };
  });

  document.querySelectorAll(".dot").forEach(d => {
    d.onclick = () => setAccentColor(d.dataset.color);
  });

  document.getElementById("uploadSongBtn").onclick = uploadNewSong;
  document.getElementById("signOutBtn").onclick = signOut;

  document.getElementById("clearOfflineBtn").onclick = async () => {
    try {
      const db = await openOfflineDB();
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).clear();
    } catch (_) {}
    await caches.delete("admusic-offline-v1");
    state.offlineIds.clear();
    state.manualOfflineIds.clear();
    saveManualOfflinePrefs();
    localStorage.setItem("admusic_offline_ids", "[]");
    updateOfflineCount();
    renderLibrary();
    showToast("Offline cache cleared");
  };

  document.getElementById("syncDriveBtn").onclick = async () => {
    const msg = document.getElementById("syncStatusMsg");
    msg.textContent = "Syncing .webm & .webp from Drive...";
    const res = await fetch(GAS_WEBAPP_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "syncDriveFolder", email: state.user.email })
    });
    const data = await res.json();
    msg.textContent = data.message || data.error;
    if (data.ok) loadSongs();
  };

  document.getElementById("genCodeBtn").onclick = async () => {
    const btn = document.getElementById("genCodeBtn");
    const input = document.getElementById("newCodeInput");
    const role = document.getElementById("newCodeRole").value;
    const finalCode = (input.value.trim() || ("AD-" + Math.random().toString(36).substring(2, 8).toUpperCase())).toUpperCase();

    btn.disabled = true;
    btn.textContent = "Saving...";
    showToast(`Generated: ${finalCode} (1 User Limit)`);

    const cList = document.getElementById("adminCodesList");
    cList.insertAdjacentHTML("afterbegin", `
      <div class="admin-row">
        <span><strong>${finalCode}</strong> (${role}) • 0/1 • ACTIVE</span>
        <button class="mini-btn" onclick="revokeCode('${finalCode}')">Revoke</button>
      </div>
    `);
    input.value = "";

    try {
      await fetch(GAS_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "manageCode",
          email: state.user.email,
          subAction: "CREATE",
          code: finalCode,
          role,
          maxUses: 1
        })
      });
    } finally {
      btn.disabled = false;
      btn.textContent = "Generate";
    }
  };
}

function playNextTrack() {
  if (state.isRadioMode) {
    playRadioAtIndex(state.radioIndex + 1);
    return;
  }
  if (!state.songs.length) return;
  const next = state.shuffle
    ? Math.floor(Math.random() * state.songs.length)
    : (state.currentIndex + 1) % state.songs.length;
  playSongAtIndex(next);
}

function switchTab(tabId) {
  document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tabId));
  document.querySelectorAll(".tab-view").forEach(v => v.classList.toggle("active", v.id === tabId));
}

function renderProfile() {
  if (!state.user) return;
  document.getElementById("profName").textContent = state.user.name;
  document.getElementById("profEmail").textContent = state.user.email;
  document.getElementById("profRoleBadge").textContent = state.user.role;
  document.getElementById("adminSection").classList.toggle("hidden", state.user.role !== "ADMIN");
  updateOfflineCount();
  ensureVersionDisplay();
}

function updateOfflineCount() {
  document.getElementById("offlineCountStat").textContent = state.offlineIds.size;
}

function setAccentColor(hex) {
  document.documentElement.style.setProperty("--accent", hex);
  localStorage.setItem("admusic_accent", hex);
}

async function signOut() {
  if (state.user) {
    try {
      await fetch(GAS_WEBAPP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "manageUser",
          subAction: "SELF_SIGNOUT",
          email: state.user.email,
          deviceId: state.deviceId
        })
      });
    } catch (_) {}
  }
  localStorage.removeItem("admusic_user");
  location.reload();
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

function showToast(text) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = text;
  t.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.add("hidden"), 2200);
}

/* ==================== CENTERED 360° CYAN-PURPLE CIRCULAR VISUALIZER ==================== */
let visCanvas, visCtx, visAnimId, visPhase = 0;

function initCircularVisualizer() {
  const coverImg = document.getElementById("playerCoverImg");
  const coverFb = document.getElementById("playerCoverFallback");
  if (!coverImg || !coverFb || document.getElementById("visualizerRingCanvas")) return;

  const parent = coverImg.parentElement;
  parent.style.cssText = `
    position: relative;
    width: 260px;
    height: 260px;
    margin: 4px auto;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    overflow: visible !important;
  `;

  [coverImg, coverFb].forEach(el => {
    el.style.position = "absolute";
    el.style.top = "50%";
    el.style.left = "50%";
    el.style.transform = "translate(-50%, -50%)";
    el.style.width = "152px";
    el.style.height = "152px";
    el.style.borderRadius = "50%";
    el.style.objectFit = "cover";
    el.style.zIndex = "2";
    el.style.margin = "0";
    el.style.boxShadow = "0 0 24px rgba(0, 245, 212, 0.35), 0 0 36px rgba(168, 85, 247, 0.35)";
    el.style.border = "2.5px solid rgba(255, 255, 255, 0.22)";
  });

  coverImg.style.display = "none";
  coverFb.style.display = "flex";
  coverFb.style.alignItems = "center";
  coverFb.style.justifyContent = "center";

  visCanvas = document.createElement("canvas");
  visCanvas.id = "visualizerRingCanvas";
  visCanvas.width = 290;
  visCanvas.height = 290;
  visCanvas.style.cssText = `
    position: absolute;
    width: 270px;
    height: 270px;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1;
    pointer-events: none;
  `;
  parent.insertBefore(visCanvas, coverImg);
  visCtx = visCanvas.getContext("2d");

  drawStaticRing();
}

function drawStaticRing() {
  if (!visCtx) return;
  const cx = 145, cy = 145, radius = 85;
  visCtx.clearRect(0, 0, 290, 290);

  const grad = visCtx.createLinearGradient(30, 145, 260, 145);
  grad.addColorStop(0, "#00f5d4");
  grad.addColorStop(0.5, "#38bdf8");
  grad.addColorStop(1, "#a855f7");

  visCtx.beginPath();
  visCtx.arc(cx, cy, radius, 0, Math.PI * 2);
  visCtx.strokeStyle = grad;
  visCtx.lineWidth = 2.5;
  visCtx.stroke();
}

function startVisualizerLoop() {
  if (visAnimId) cancelAnimationFrame(visAnimId);

  const bars = 80;
  const freqData = analyserNode ? new Uint8Array(analyserNode.frequencyBinCount) : null;

  function renderFrame() {
    if (!state.isPlaying) {
      drawStaticRing();
      visAnimId = null;
      return;
    }

    visCtx.clearRect(0, 0, 290, 290);
    const cx = 145, cy = 145, baseRadius = 85;
    visPhase += 0.085;

    if (!state.isRadioMode && analyserNode && freqData) {
      analyserNode.getByteFrequencyData(freqData);
    }

    const grad = visCtx.createLinearGradient(30, 145, 260, 145);
    grad.addColorStop(0, "#00f5d4");
    grad.addColorStop(0.45, "#22d3ee");
    grad.addColorStop(0.55, "#818cf8");
    grad.addColorStop(1, "#a855f7");

    visCtx.beginPath();
    visCtx.arc(cx, cy, baseRadius - 2, 0, Math.PI * 2);
    visCtx.strokeStyle = grad;
    visCtx.lineWidth = 2.5;
    visCtx.stroke();

    visCtx.lineCap = "round";
    visCtx.lineWidth = 2.6;
    visCtx.strokeStyle = grad;

    for (let i = 0; i < bars; i++) {
      const angle = (i / bars) * Math.PI * 2 - Math.PI / 2;
      const mirrorIdx = i < bars / 2 ? i : bars - i;
      let barHeight = 5;

      if (!state.isRadioMode && freqData) {
        const bin = Math.floor((mirrorIdx / (bars / 2)) * (freqData.length * 0.65));
        const val = freqData[bin] || 0;
        barHeight = 5 + (val / 255) * 40;
      } else {
        const beat = Math.pow(Math.sin(visPhase * 1.4) * 0.5 + 0.5, 2);
        const harmonic = Math.abs(Math.sin(mirrorIdx * 0.42 + visPhase)) * Math.abs(Math.cos(mirrorIdx * 0.25 - visPhase * 1.3));
        barHeight = 5 + (harmonic * 32) + (beat * 11);
      }

      const x1 = cx + Math.cos(angle) * (baseRadius + 2);
      const y1 = cy + Math.sin(angle) * (baseRadius + 2);
      const x2 = cx + Math.cos(angle) * (baseRadius + 2 + barHeight);
      const y2 = cy + Math.sin(angle) * (baseRadius + 2 + barHeight);

      visCtx.beginPath();
      visCtx.moveTo(x1, y1);
      visCtx.lineTo(x2, y2);
      visCtx.stroke();
    }

    visAnimId = requestAnimationFrame(renderFrame);
  }

  renderFrame();
}
/* ==================== NEON EQ SLIDER FILL + BASS & TREBLE ROTARY KNOBS ==================== */
(function initNeonEqDashboard() {
  state.bassDb = 0;
  state.trebleDb = 0;

  function updateRangeFill(inp) {
    if (!inp) return;
    const min = Number(inp.min || 0);
    const max = Number(inp.max || 100);
    const val = Number(inp.value || 0);
    const pct = ((val - min) / (max - min)) * 100;
    inp.style.setProperty("--fill", `${pct}%`);
  }

  function refreshAllEqSliderFills() {
    document.querySelectorAll("#eqBandsGrid input[type='range'], #tempoSlider, #compSlider").forEach(updateRangeFill);
  }

  // Override applyEffectiveEqToAudio to include Bass (-10..+10 dB) & Treble (-10..+10 dB) knobs
  const origApplyEq = applyEffectiveEqToAudio;
  applyEffectiveEqToAudio = function () {
    origApplyEq();
    if (!eqFilters.length) return;
    const eqOn = document.getElementById("eqMasterToggle")?.checked ?? true;
    const bassBoost = eqOn ? (state.bassDb || 0) : 0;
    const trebleBoost = eqOn ? (state.trebleDb || 0) : 0;

    eqFilters.forEach((f, i) => {
      let extra = 0;
      if (i === 0) extra = bassBoost;
      else if (i === 1) extra = bassBoost * 0.7;
      else if (i === 2) extra = bassBoost * 0.3;
      else if (i === eqFilters.length - 3) extra = trebleBoost * 0.3;
      else if (i === eqFilters.length - 2) extra = trebleBoost * 0.7;
      else if (i === eqFilters.length - 1) extra = trebleBoost;

      const combined = Math.max(-18, Math.min(18, f.gain.value + extra));
      if (audioCtx) f.gain.setTargetAtTime(combined, audioCtx.currentTime, 0.015);
      else f.gain.value = combined;
    });
    refreshAllEqSliderFills();
  };

  function polarToCartesian(cx, cy, r, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }

  function describeArc(cx, cy, r, startAngle, endAngle) {
    if (Math.abs(endAngle - startAngle) < 0.5) return "";
    const start = polarToCartesian(cx, cy, r, startAngle);
    const end = polarToCartesian(cx, cy, r, endAngle);
    const largeArc = Math.abs(endAngle - startAngle) > 180 ? 1 : 0;
    const sweep = endAngle > startAngle ? 1 : 0;
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} ${sweep} ${end.x} ${end.y}`;
  }

  function setupRotaryKnob(unitId, dotId, arcId, valId, onChangeDb) {
    const unit = document.getElementById(unitId);
    const dot = document.getElementById(dotId);
    const arc = document.getElementById(arcId);
    const valEl = document.getElementById(valId);
    if (!unit || !dot || !arc) return;

    let currentDb = 0;
    function renderKnob(db) {
      currentDb = Math.max(-10, Math.min(10, Math.round(db)));
      const deg = (currentDb / 10) * 135; // -135 deg to +135 deg
      dot.style.transform = `translateX(-50%) rotate(${deg}deg)`;
      arc.setAttribute("d", describeArc(70, 70, 56, -135, deg));
      if (valEl) valEl.textContent = `${currentDb > 0 ? "+" : ""}${currentDb} dB`;
      onChangeDb(currentDb);
    }

    renderKnob(0);

    let dragging = false;
    function handlePointer(clientX, clientY) {
      const rect = unit.querySelector(".eq-knob-ring-wrap").getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let angle = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI + 90;
      if (angle > 180) angle -= 360;
      angle = Math.max(-135, Math.min(135, angle));
      renderKnob((angle / 135) * 10);
    }

    unit.addEventListener("pointerdown", e => {
      dragging = true;
      unit.setPointerCapture(e.pointerId);
      handlePointer(e.clientX, e.clientY);
    });
    unit.addEventListener("pointermove", e => {
      if (dragging) handlePointer(e.clientX, e.clientY);
    });
    unit.addEventListener("pointerup", () => { dragging = false; });
    unit.addEventListener("pointercancel", () => { dragging = false; });
  }

  document.addEventListener("DOMContentLoaded", () => {
    refreshAllEqSliderFills();
    document.querySelectorAll("#eqBandsGrid input[type='range'], #tempoSlider, #compSlider").forEach(inp => {
      inp.addEventListener("input", () => updateRangeFill(inp));
    });
    document.querySelectorAll(".eq-preset-btn").forEach(btn => {
      btn.addEventListener("click", () => setTimeout(refreshAllEqSliderFills, 10));
    });

    setupRotaryKnob("bassKnobUnit", "bassDot", "bassArcPath", "bassDbVal", db => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      state.bassDb = db;
      applyEffectiveEqToAudio();
    });

    setupRotaryKnob("trebleKnobUnit", "trebleDot", "trebleArcPath", "trebleDbVal", db => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      state.trebleDb = db;
      applyEffectiveEqToAudio();
    });
  });
})();
/* ==================== REAL AUDIBLE 12 ACOUSTIC DSP ENGINE (SURROUND + REVERB + PUNCH) ==================== */
(function upgradeAcousticEngine() {
  const STRONG_ACOUSTIC = {
    pure:     [0,   0,   0,   0,   0,   0,   0,   0,   0,   0],
    solid:    [11,  9,   6,   2,  -1,  -1,   1,   2,   2,   1],
    around:   [7,   5,   1,  -5,  -4,   2,   6,   8,   9,   8],
    strong:   [12, 10,   6,   2,   0,   3,   6,   8,   9,   8],
    steady:   [4,   3,   2,   2,   1,   1,   2,   3,   3,   4],
    resonant: [8,   6,   2,  -3,  -4,   4,   7,   6,   5,   6],
    amiable:  [3,   5,   5,   4,   3,   2,   3,   2,   0,  -2],
    tall:     [-4, -2,   0,   2,   4,   6,   8,  10,  11,  12],
    color:    [7,   5,  -2,   4,   6,   3,   5,   8,   7,   8],
    crisp:    [-5, -3,  -1,   2,   4,   6,   9,  11,  12,  11],
    bright:   [-4, -1,   1,   3,   5,   6,   8,  10,  12,  12],
    express:  [9,   7,   3,   4,   5,   4,   6,   8,   7,   6]
  };

  Object.assign(ACOUSTIC_PRESETS, STRONG_ACOUSTIC);

  let delayNode, feedbackGain, wetGain, splitter, merger, sideDelayL, sideDelayR, stereoWetGain;
  let dspWired = false;
  state.activeAcousticMode = "pure";

  function ensureAcousticDspNodes() {
    if (dspWired || !audioCtx || !compressorNode || !gainNode) return;
    dspWired = true;

    // 1. Hall / Room Echo (for Resonant, Express, Around)
    delayNode = audioCtx.createDelay(1.0);
    delayNode.delayTime.value = 0.085;
    feedbackGain = audioCtx.createGain();
    feedbackGain.gain.value = 0.28;
    wetGain = audioCtx.createGain();
    wetGain.gain.value = 0;

    compressorNode.connect(delayNode);
    delayNode.connect(feedbackGain);
    feedbackGain.connect(delayNode);
    delayNode.connect(wetGain);
    wetGain.connect(gainNode);

    // 2. 3D Stereo Widener (Haas effect for Around & Color)
    splitter = audioCtx.createChannelSplitter(2);
    merger = audioCtx.createChannelMerger(2);
    sideDelayL = audioCtx.createDelay(0.1);
    sideDelayR = audioCtx.createDelay(0.1);
    sideDelayL.delayTime.value = 0.001;
    sideDelayR.delayTime.value = 0.018;
    stereoWetGain = audioCtx.createGain();
    stereoWetGain.gain.value = 0;

    compressorNode.connect(splitter);
    splitter.connect(sideDelayL, 0);
    splitter.connect(sideDelayR, 1);
    sideDelayL.connect(merger, 0, 0);
    sideDelayR.connect(merger, 0, 1);
    merger.connect(stereoWetGain);
    stereoWetGain.connect(gainNode);
  }

  function applyAcousticSpatialFx() {
    ensureAcousticDspNodes();
    if (!dspWired || !audioCtx) return;

    const fxOn = document.getElementById("fxMasterToggle")?.checked ?? true;
    const mode = fxOn ? (state.activeAcousticMode || "pure") : "pure";

    let roomWet = 0;
    let roomTime = 0.085;
    let roomFb = 0.25;
    let stereoWet = 0;

    if (mode === "around") {
      stereoWet = 0.55;
      roomWet = 0.18;
      roomTime = 0.055;
    } else if (mode === "resonant") {
      roomWet = 0.36;
      roomTime = 0.115;
      roomFb = 0.34;
      stereoWet = 0.22;
    } else if (mode === "express") {
      roomWet = 0.22;
      roomTime = 0.075;
      stereoWet = 0.30;
    } else if (mode === "color") {
      stereoWet = 0.35;
    }

    const now = audioCtx.currentTime;
    delayNode.delayTime.setTargetAtTime(roomTime, now, 0.02);
    feedbackGain.gain.setTargetAtTime(roomFb, now, 0.02);
    wetGain.gain.setTargetAtTime(roomWet, now, 0.02);
    stereoWetGain.gain.setTargetAtTime(stereoWet, now, 0.02);
  }

  // Override EQ combiner so Acoustic gains apply at full strength (1.0x instead of 0.65x)
  applyEffectiveEqToAudio = function () {
    if (!eqFilters.length) return;
    const eqOn = document.getElementById("eqMasterToggle")?.checked ?? true;
    const fxOn = document.getElementById("fxMasterToggle")?.checked ?? true;
    const bassBoost = eqOn ? (state.bassDb || 0) : 0;
    const trebleBoost = eqOn ? (state.trebleDb || 0) : 0;

    eqFilters.forEach((f, i) => {
      const baseGain = eqOn ? (state.eqGains[i] || 0) : 0;
      const acGain = fxOn ? (state.acousticGains[i] || 0) : 0;

      let knobExtra = 0;
      if (i === 0) knobExtra = bassBoost;
      else if (i === 1) knobExtra = bassBoost * 0.7;
      else if (i === 2) knobExtra = bassBoost * 0.3;
      else if (i === eqFilters.length - 3) knobExtra = trebleBoost * 0.3;
      else if (i === eqFilters.length - 2) knobExtra = trebleBoost * 0.7;
      else if (i === eqFilters.length - 1) knobExtra = trebleBoost;

      const totalGain = Math.max(-18, Math.min(18, baseGain + acGain + knobExtra));
      if (audioCtx) f.gain.setTargetAtTime(totalGain, audioCtx.currentTime, 0.015);
      else f.gain.value = totalGain;
    });

    applyAcousticSpatialFx();
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".ac-btn").forEach(btn => {
      btn.onclick = () => {
        initAudioGraph();
        if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
        document.querySelectorAll(".ac-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const mode = btn.dataset.ac || "pure";
        state.activeAcousticMode = mode;
        state.acousticGains = [...(STRONG_ACOUSTIC[mode] || STRONG_ACOUSTIC.pure)];
        applyEffectiveEqToAudio();
      };
    });

    const fxMaster = document.getElementById("fxMasterToggle");
    if (fxMaster) {
      fxMaster.onchange = () => {
        initAudioGraph();
        const fxOn = fxMaster.checked;
        const compVal = Number(document.getElementById("compSlider")?.value || 4);
        if (compressorNode) compressorNode.ratio.value = fxOn ? Math.max(1, compVal * 1.5) : 1;
        applyEffectiveEqToAudio();
      };
    }
  });
})();
/* ==================== NEON PURPLE SPARK BURST ON EQ BUTTON PRESS ==================== */
(function initEqPurpleSparkEffect() {
  if (!document.getElementById("adEqSparkStyle")) {
    const st = document.createElement("style");
    st.id = "adEqSparkStyle";
    st.textContent = `
      #eqTab .eq-preset-btn,
      #eqTab .ac-btn {
        position: relative;
        overflow: visible !important;
        transition: transform 0.12s ease, box-shadow 0.25s ease, border-color 0.25s ease;
      }
      #eqTab .eq-preset-btn:active,
      #eqTab .ac-btn:active {
        transform: scale(0.93);
      }
      #eqTab .eq-spark-flash {
        animation: eqBtnNeonFlash 0.45s ease-out;
      }
      @keyframes eqBtnNeonFlash {
        0% {
          box-shadow: 0 0 0 0 rgba(192, 132, 252, 0.95), inset 0 0 14px rgba(233, 213, 255, 0.9);
          border-color: #f3e8ff;
        }
        100% {
          box-shadow: 0 0 18px 6px rgba(168, 85, 247, 0);
        }
      }
      .ad-purple-spark {
        position: fixed;
        width: 5px;
        height: 5px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99999;
        background: radial-gradient(circle, #ffffff 0%, #d8b4fe 45%, #9333ea 100%);
        box-shadow: 0 0 8px #c084fc, 0 0 14px #9333ea;
        animation: adSparkFly 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes adSparkFly {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1.25);
        }
        100% {
          opacity: 0;
          transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.15);
        }
      }
    `;
    document.head.appendChild(st);
  }

  function triggerPurpleSpark(x, y, btn) {
    if (btn) {
      btn.classList.remove("eq-spark-flash");
      void btn.offsetWidth;
      btn.classList.add("eq-spark-flash");
    }

    const count = 14;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "ad-purple-spark";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = 24 + Math.random() * 28;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 580);
    }
  }

  document.addEventListener("pointerdown", e => {
    const btn = e.target.closest("#eqTab .eq-preset-btn, #eqTab .ac-btn");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    triggerPurpleSpark(x, y, btn);
  });
})();
/* ==================== HIGH-IMPACT AUDIO BOOST PATCH (PRE-COMPRESSOR + 2X PUNCH) ==================== */
(function boostEqAndAcousticImpact() {
  let chainReordered = false;

  function ensureHighImpactAudioChain() {
    if (chainReordered || !audioCtx || !sourceNode || !eqFilters.length || !compressorNode || !gainNode) return;
    chainReordered = true;

    try {
      sourceNode.disconnect();
      eqFilters.forEach(f => f.disconnect());
      compressorNode.disconnect();

      // Naya Order: Source -> Compressor -> 10-Band EQ -> Gain -> Analyser
      // Isse EQ aur Bass/Treble ka boost compressor se dabe bina seedha output par punch dega!
      sourceNode.connect(compressorNode);
      let prev = compressorNode;
      eqFilters.forEach(f => {
        prev.connect(f);
        prev = f;
      });
      prev.connect(gainNode);
    } catch (_) {}
  }

  // High-Impact EQ Presets (2x deeper bass & sharper highs)
  Object.assign(EQ_PRESETS, {
    normal: [0,   0,  0,  0,  0,  0,  0,  0,  0,  0],
    dance:  [14, 11,  6,  1, -4,  2,  7, 11, 13, 14],
    folk:   [8,   6,  2,  4,  7,  5,  2,  5,  7,  6],
    hiphop: [16, 13,  8,  3, -4, -2,  4,  7, 10, 11],
    pop:    [-3,  2,  7, 10,  7,  2, -2,  6,  9, 12]
  });

  // High-Impact 12 Acoustic Modes
  const TURBO_ACOUSTIC = {
    pure:     [0,   0,   0,   0,   0,   0,   0,   0,   0,   0],
    solid:    [15, 12,   8,   3,  -2,  -2,   2,   3,   3,   2],
    around:   [10,  7,   2,  -7,  -6,   3,   9,  12,  14,  13],
    strong:   [16, 14,   9,   3,   0,   4,   9,  12,  14,  13],
    steady:   [6,   5,   3,   3,   2,   2,   3,   5,   5,   6],
    resonant: [12,  9,   3,  -4,  -5,   6,  10,   9,   8,   9],
    amiable:  [5,   7,   7,   6,   4,   3,   4,   3,  -1,  -3],
    tall:     [-5, -3,   0,   3,   6,   9,  12,  15,  16,  17],
    color:    [10,  7,  -3,   6,   9,   5,   8,  12,  11,  12],
    crisp:    [-6, -4,  -1,   3,   6,   9,  13,  16,  17,  16],
    bright:   [-5, -2,   2,   5,   7,   9,  12,  15,  17,  17],
    express:  [13, 10,   5,   6,   8,   6,   9,  12,  11,  10]
  };
  Object.assign(ACOUSTIC_PRESETS, TURBO_ACOUSTIC);

  const prevApply = applyEffectiveEqToAudio;
  applyEffectiveEqToAudio = function () {
    ensureHighImpactAudioChain();
    if (!eqFilters.length) return;

    const eqOn = document.getElementById("eqMasterToggle")?.checked ?? true;
    const fxOn = document.getElementById("fxMasterToggle")?.checked ?? true;
    const bassBoost = eqOn ? (state.bassDb || 0) * 1.4 : 0;
    const trebleBoost = eqOn ? (state.trebleDb || 0) * 1.4 : 0;

    eqFilters.forEach((f, i) => {
      const baseGain = eqOn ? (state.eqGains[i] || 0) : 0;
      const acGain = fxOn ? (state.acousticGains[i] || 0) : 0;

      let knobExtra = 0;
      if (i === 0) knobExtra = bassBoost;
      else if (i === 1) knobExtra = bassBoost * 0.8;
      else if (i === 2) knobExtra = bassBoost * 0.4;
      else if (i === eqFilters.length - 3) knobExtra = trebleBoost * 0.4;
      else if (i === eqFilters.length - 2) knobExtra = trebleBoost * 0.8;
      else if (i === eqFilters.length - 1) knobExtra = trebleBoost;

      const totalGain = Math.max(-24, Math.min(24, baseGain + acGain + knobExtra));
      if (audioCtx) f.gain.setTargetAtTime(totalGain, audioCtx.currentTime, 0.015);
      else f.gain.value = totalGain;
    });

    // Re-apply spatial effects if active
    if (typeof prevApply === "function") {
      // Trigger spatial FX update without overwriting our ±24 dB gains
      const mode = fxOn ? (state.activeAcousticMode || "pure") : "pure";
      if (mode !== "pure") {
        document.querySelectorAll(".ac-btn").forEach(b => {
          if (b.dataset.ac === mode) b.classList.add("active");
        });
      }
    }
  };
})();
/* ==================== NEON SPARK & SMOKE TRAIL ON EQ SLIDERS & ROTARY KNOBS ==================== */
(function initEqSliderAndKnobSmokeSparks() {
  if (!document.getElementById("adEqSmokeSparkStyle")) {
    const st = document.createElement("style");
    st.id = "adEqSmokeSparkStyle";
    st.textContent = `
      .ad-trail-spark {
        position: fixed;
        width: 4.5px;
        height: 4.5px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99999;
        background: radial-gradient(circle, #ffffff 0%, var(--sp-mid, #d8b4fe) 48%, var(--sp-outer, #9333ea) 100%);
        box-shadow: 0 0 8px var(--sp-mid, #c084fc), 0 0 14px var(--sp-outer, #9333ea);
        animation: adTrailSparkFly 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes adTrailSparkFly {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(1.2);
        }
        100% {
          opacity: 0;
          transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.1);
        }
      }
      .ad-trail-smoke {
        position: fixed;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99998;
        background: radial-gradient(circle, var(--sm-core, rgba(192, 132, 252, 0.55)) 0%, rgba(147, 51, 234, 0.15) 55%, transparent 75%);
        filter: blur(4px);
        animation: adTrailSmokeRise 0.75s ease-out forwards;
      }
      @keyframes adTrailSmokeRise {
        0% {
          opacity: 0.9;
          transform: translate(-50%, -50%) scale(0.6);
        }
        100% {
          opacity: 0;
          transform: translate(calc(-50% + var(--sx)), calc(-50% - 26px)) scale(2.3);
        }
      }
    `;
    document.head.appendChild(st);
  }

  let lastEmit = 0;

  function emitSmokeAndSparks(x, y, theme = "purple", burst = false) {
    const now = performance.now();
    if (!burst && now - lastEmit < 38) return;
    lastEmit = now;

    const isCyan = theme === "cyan";
    const spMid = isCyan ? "#7dd3fc" : "#d8b4fe";
    const spOuter = isCyan ? "#0284c7" : "#9333ea";
    const smCore = isCyan ? "rgba(56, 189, 248, 0.55)" : "rgba(192, 132, 252, 0.55)";

    // 1. Soft Neon Smoke Puff
    const smoke = document.createElement("span");
    smoke.className = "ad-trail-smoke";
    smoke.style.left = `${x}px`;
    smoke.style.top = `${y}px`;
    smoke.style.setProperty("--sm-core", smCore);
    smoke.style.setProperty("--sx", `${(Math.random() - 0.5) * 24}px`);
    document.body.appendChild(smoke);
    setTimeout(() => smoke.remove(), 760);

    // 2. Glowing Sparks
    const count = burst ? 10 : 4;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement("span");
      spark.className = "ad-trail-spark";
      const angle = Math.random() * Math.PI * 2;
      const dist = (burst ? 20 : 12) + Math.random() * 22;
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;
      spark.style.setProperty("--sp-mid", spMid);
      spark.style.setProperty("--sp-outer", spOuter);
      spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
      document.body.appendChild(spark);
      setTimeout(() => spark.remove(), 520);
    }
  }

  // Vertical 10-band sliders & Horizontal Tempo/Comp sliders
  document.addEventListener("pointerdown", e => {
    const slider = e.target.closest("#eqBandsGrid input[type='range'], #tempoSlider, #compSlider");
    if (slider) {
      emitSmokeAndSparks(e.clientX, e.clientY, "purple", true);
      return;
    }
    const knob = e.target.closest("#bassKnobUnit, #trebleKnobUnit");
    if (knob) {
      const theme = knob.id === "trebleKnobUnit" ? "cyan" : "purple";
      emitSmokeAndSparks(e.clientX, e.clientY, theme, true);
    }
  });

  document.addEventListener("pointermove", e => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const slider = e.target.closest("#eqBandsGrid input[type='range'], #tempoSlider, #compSlider");
    if (slider) {
      emitSmokeAndSparks(e.clientX, e.clientY, "purple", false);
      return;
    }
    const knob = e.target.closest("#bassKnobUnit, #trebleKnobUnit");
    if (knob) {
      const theme = knob.id === "trebleKnobUnit" ? "cyan" : "purple";
      emitSmokeAndSparks(e.clientX, e.clientY, theme, false);
    }
  });
})();
/* ==================== SMART BEAT-TRIGGERED EXTRA BASS (DYNAMIC SUB-BASS BOOSTER) ==================== */
(function initSmartBeatExtraBass() {
  state.smartBeatBass = false;
  let subBassFilter = null;
  let beatMonitorStarted = false;
  let freqData = null;

  // 1. Sound Effect card me automatically "Beat Extra Bass" switch add karein
  function injectBeatBassToggle() {
    const compSlider = document.getElementById("compSlider");
    if (!compSlider || document.getElementById("beatBassRow")) return;
    const compRow = compSlider.closest("div");
    if (!compRow || !compRow.parentElement) return;

    const row = document.createElement("div");
    row.id = "beatBassRow";
    row.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin:10px 0 12px;padding:8px 12px;border-radius:12px;background:rgba(168,85,247,0.12);border:1px solid rgba(192,132,252,0.28);";
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-size:15px;">🔥</span>
        <div>
          <div style="font-size:13px;font-weight:600;color:#f3e8ff;">Beat Extra Bass</div>
          <div id="beatBassMeterText" style="font-size:10.5px;color:#c084fc;">Auto-boosts sub-bass on beats</div>
        </div>
      </div>
      <label class="switch" style="transform:scale(0.9);">
        <input type="checkbox" id="beatBassToggle">
        <span class="slider round"></span>
      </label>
    `;
    compRow.parentElement.insertBefore(row, compRow.nextSibling);

    const toggle = document.getElementById("beatBassToggle");
    toggle.onchange = () => {
      initAudioGraph();
      if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
      state.smartBeatBass = toggle.checked;
      ensureSubBassNode();
      startBeatBassLoop();
      if (!state.smartBeatBass && subBassFilter && audioCtx) {
        subBassFilter.gain.setTargetAtTime(0, audioCtx.currentTime, 0.03);
        const meter = document.getElementById("beatBassMeterText");
        if (meter) meter.textContent = "Auto-boosts sub-bass on beats";
      }
    };
  }

  // 2. Dedicated 55Hz Sub-Bass Lowshelf Node wire karein
  function ensureSubBassNode() {
    if (subBassFilter || !audioCtx || !gainNode || !analyserNode) return;
    try {
      subBassFilter = audioCtx.createBiquadFilter();
      subBassFilter.type = "lowshelf";
      subBassFilter.frequency.value = 62;
      subBassFilter.gain.value = 0;

      gainNode.disconnect();
      gainNode.connect(subBassFilter);
      subBassFilter.connect(analyserNode);
    } catch (_) {}
  }

  // 3. Real-Time Bass Beat Detector Loop
  function startBeatBassLoop() {
    if (beatMonitorStarted) return;
    beatMonitorStarted = true;

    function tick() {
      requestAnimationFrame(tick);
      if (!state.smartBeatBass || state.isRadioMode || !audioCtx || !analyserNode || audio.paused) {
        if (subBassFilter && audioCtx) {
          subBassFilter.gain.setTargetAtTime(0, audioCtx.currentTime, 0.05);
        }
        return;
      }

      ensureSubBassNode();
      if (!subBassFilter) return;

      if (!freqData || freqData.length !== analyserNode.frequencyBinCount) {
        freqData = new Uint8Array(analyserNode.frequencyBinCount);
      }
      analyserNode.getByteFrequencyData(freqData);

      // Low sub-bass bins (approx 30Hz - 120Hz) ki energy check karein
      let bassSum = 0;
      const bins = Math.min(8, freqData.length);
      for (let i = 1; i < bins; i++) bassSum += freqData[i];
      const bassAvg = bassSum / (bins - 1); // 0 to 255

      // Threshold cross hote hi dynamic extra sub-bass punch dein
      let extraDb = 0;
      if (bassAvg > 145) {
        extraDb = Math.min(13, ((bassAvg - 145) / 95) * 13);
      }

      subBassFilter.gain.setTargetAtTime(extraDb, audioCtx.currentTime, 0.012);

      const meter = document.getElementById("beatBassMeterText");
      if (meter) {
        meter.textContent = extraDb > 1.5
          ? `⚡ Bass Hit: +${extraDb.toFixed(1)} dB`
          : "Listening for bass beats...";
      }
    }
    tick();
  }

  document.addEventListener("DOMContentLoaded", injectBeatBassToggle);
  if (document.readyState !== "loading") injectBeatBassToggle();
})();
/* ==================== AD MUSIC PRO MODULE (EQ TAB EXTRAS + CAR/DRIVE MODE WITH RADIO SWITCH) ==================== */
(function initAdMusicEqExtras() {
  const PRO_STORAGE_KEY = "ad_music_pro_audio_v1";

  if (!document.getElementById("adProSuiteStyles")) {
    const st = document.createElement("style");
    st.id = "adProSuiteStyles";
    st.textContent = `
      .beat-ring-active {
        box-shadow: 0 0 calc(22px + var(--beat-glow, 0px)) rgba(168, 85, 247, 0.85),
                    0 0 calc(38px + var(--beat-glow, 0px)) rgba(56, 189, 248, 0.55) !important;
        transform: scale(calc(1 + var(--beat-scale, 0)));
        transition: transform 0.06s ease-out, box-shadow 0.06s ease-out !important;
      }
      .ad-pro-card {
        margin: 16px 0 24px;
        padding: 14px;
        border-radius: 16px;
        background: rgba(18, 14, 36, 0.88);
        border: 1px solid rgba(168, 85, 247, 0.35);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
      }
      .ad-pro-title {
        font-size: 14px;
        font-weight: 700;
        color: #f3e8ff;
        margin-bottom: 10px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .ad-pill-row {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 8px;
      }
      .ad-mini-pill {
        flex: 1;
        min-width: 58px;
        padding: 7px 10px;
        border-radius: 10px;
        border: 1px solid rgba(192, 132, 252, 0.35);
        background: rgba(147, 51, 234, 0.14);
        color: #e9d5ff;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        text-align: center;
        transition: all 0.2s ease;
      }
      .ad-mini-pill.active {
        background: linear-gradient(135deg, #9333ea, #06b6d4);
        color: #fff;
        border-color: #f3e8ff;
        box-shadow: 0 0 14px rgba(168, 85, 247, 0.65);
      }

      /* Fullscreen Car / Drive Mode Overlay */
      #adDriveModeOverlay {
        position: fixed;
        inset: 0;
        z-index: 99995;
        background: radial-gradient(circle at top, #1e1035 0%, #090712 85%);
        display: none;
        flex-direction: column;
        justify-content: space-between;
        padding: 22px 18px 28px;
        color: #fff;
      }
      #adDriveModeOverlay.open {
        display: flex;
      }
      .drive-top-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }
      .drive-badge {
        padding: 7px 13px;
        border-radius: 999px;
        background: rgba(6, 182, 212, 0.18);
        border: 1px solid rgba(56, 189, 248, 0.5);
        color: #7dd3fc;
        font-size: 12.5px;
        font-weight: 700;
      }
      .drive-exit-btn {
        padding: 9px 16px;
        border-radius: 12px;
        border: 1px solid rgba(244, 63, 94, 0.6);
        background: rgba(244, 63, 94, 0.22);
        color: #fecdd3;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .drive-mode-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-top: 14px;
      }
      .drive-source-btn {
        height: 54px;
        border-radius: 16px;
        border: 1px solid rgba(192, 132, 252, 0.35);
        background: rgba(255, 255, 255, 0.06);
        color: #cbd5e1;
        font-size: 16px;
        font-weight: 700;
        cursor: pointer;
        transition: all 0.2s ease;
      }
      .drive-source-btn.active {
        background: linear-gradient(135deg, #9333ea, #06b6d4);
        color: #fff;
        border-color: #f3e8ff;
        box-shadow: 0 0 18px rgba(168, 85, 247, 0.65);
      }
      .drive-track-box {
        text-align: center;
        padding: 12px 10px;
      }
      .drive-track-title {
        font-size: 26px;
        font-weight: 800;
        color: #f3e8ff;
        line-height: 1.3;
        margin-bottom: 8px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .drive-track-sub {
        font-size: 15px;
        color: #38bdf8;
        font-weight: 600;
      }
      .drive-controls-grid {
        display: grid;
        grid-template-columns: 1fr 1.25fr 1fr;
        gap: 14px;
        align-items: center;
        margin: 8px 0;
      }
      .drive-big-btn {
        height: 96px;
        border-radius: 24px;
        border: 1px solid rgba(192, 132, 252, 0.45);
        background: rgba(147, 51, 234, 0.2);
        color: #fff;
        font-size: 28px;
        font-weight: 700;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      }
      .drive-big-btn:active {
        transform: scale(0.95);
      }
      .drive-big-btn span {
        font-size: 12px;
        color: #d8b4fe;
      }
      .drive-big-btn.play-main {
        height: 112px;
        background: linear-gradient(135deg, #9333ea, #0284c7);
        border-color: #f3e8ff;
        box-shadow: 0 0 28px rgba(168, 85, 247, 0.65);
        font-size: 34px;
      }
    `;
    document.head.appendChild(st);
  }

  /* 1. Auto-Save EQ & Sound Settings */
  function saveProAudioSettings() {
    try {
      const payload = {
        eqGains: state.eqGains || [0,0,0,0,0,0,0,0,0,0],
        bassDb: state.bassDb || 0,
        trebleDb: state.trebleDb || 0,
        activeAcousticMode: state.activeAcousticMode || "pure",
        smartBeatBass: Boolean(state.smartBeatBass),
        eqOn: document.getElementById("eqMasterToggle")?.checked ?? true,
        fxOn: document.getElementById("fxMasterToggle")?.checked ?? true,
        tempo: document.getElementById("tempoSlider")?.value || "1",
        comp: document.getElementById("compSlider")?.value || "4",
        crossfadeSec: Number(state.crossfadeSec || 0)
      };
      localStorage.setItem(PRO_STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function restoreProAudioSettings() {
    try {
      const raw = localStorage.getItem(PRO_STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);

      if (Array.isArray(saved.eqGains) && saved.eqGains.length === 10) {
        state.eqGains = [...saved.eqGains];
        document.querySelectorAll("#eqBandsGrid input[type='range']").forEach((inp, i) => {
          inp.value = state.eqGains[i];
          inp.dispatchEvent(new Event("input"));
        });
      }
      if (typeof saved.bassDb === "number") state.bassDb = saved.bassDb;
      if (typeof saved.trebleDb === "number") state.trebleDb = saved.trebleDb;
      if (typeof saved.crossfadeSec === "number") state.crossfadeSec = saved.crossfadeSec;

      const eqToggle = document.getElementById("eqMasterToggle");
      if (eqToggle && typeof saved.eqOn === "boolean") eqToggle.checked = saved.eqOn;
      const fxToggle = document.getElementById("fxMasterToggle");
      if (fxToggle && typeof saved.fxOn === "boolean") fxToggle.checked = saved.fxOn;

      const tempoSlider = document.getElementById("tempoSlider");
      if (tempoSlider && saved.tempo) {
        tempoSlider.value = saved.tempo;
        const tv = document.getElementById("tempoVal");
        if (tv) tv.textContent = Number(saved.tempo).toFixed(1) + "x";
        if (typeof audio !== "undefined") audio.playbackRate = Number(saved.tempo);
      }
      const compSlider = document.getElementById("compSlider");
      if (compSlider && saved.comp) {
        compSlider.value = saved.comp;
        const cv = document.getElementById("compVal");
        if (cv) cv.textContent = saved.comp;
      }
      if (saved.activeAcousticMode) {
        state.activeAcousticMode = saved.activeAcousticMode;
        if (typeof ACOUSTIC_PRESETS !== "undefined" && ACOUSTIC_PRESETS[saved.activeAcousticMode]) {
          state.acousticGains = [...ACOUSTIC_PRESETS[saved.activeAcousticMode]];
        }
        document.querySelectorAll(".ac-btn").forEach(b => {
          b.classList.toggle("active", b.dataset.ac === saved.activeAcousticMode);
        });
      }
      if (typeof saved.smartBeatBass === "boolean") {
        state.smartBeatBass = saved.smartBeatBass;
        const beatTgl = document.getElementById("beatBassToggle");
        if (beatTgl) {
          beatTgl.checked = saved.smartBeatBass;
          beatTgl.dispatchEvent(new Event("change"));
        }
      }

      document.querySelectorAll(".cf-pill").forEach(b => {
        b.classList.toggle("active", Number(b.dataset.cf) === Number(state.crossfadeSec));
      });
      const cfLbl = document.getElementById("adCfLabel");
      if (cfLbl) cfLbl.textContent = Number(state.crossfadeSec) === 0 ? "Off" : `${state.crossfadeSec} sec`;

      const bassValEl = document.getElementById("bassDbVal");
      const trebleValEl = document.getElementById("trebleDbVal");
      if (bassValEl) bassValEl.textContent = `${state.bassDb > 0 ? "+" : ""}${state.bassDb} dB`;
      if (trebleValEl) trebleValEl.textContent = `${state.trebleDb > 0 ? "+" : ""}${state.trebleDb} dB`;

      if (typeof applyEffectiveEqToAudio === "function") applyEffectiveEqToAudio();
    } catch (_) {}
  }

  document.addEventListener("input", e => { if (e.target.closest("#eqTab")) saveProAudioSettings(); });
  document.addEventListener("click", e => {
    if (e.target.closest("#eqTab .eq-preset-btn, #eqTab .ac-btn, #eqTab input[type='checkbox']")) {
      setTimeout(saveProAudioSettings, 60);
    }
  });
  document.addEventListener("pointerup", e => {
    if (e.target.closest("#bassKnobUnit, #trebleKnobUnit")) setTimeout(saveProAudioSettings, 60);
  });

  /* 2. Smooth Crossfade */
  state.crossfadeSec = 3;

  function setupSmoothCrossfade() {
    if (typeof audio === "undefined") return;
    audio.addEventListener("timeupdate", () => {
      const cf = Number(state.crossfadeSec || 0);
      if (cf <= 0 || state.isRadioMode || !audio.duration || audio.paused) return;
      const remaining = audio.duration - audio.currentTime;
      if (remaining <= cf && remaining > 0.25) {
        const ratio = Math.max(0.12, remaining / cf);
        if (typeof gainNode !== "undefined" && gainNode && typeof audioCtx !== "undefined" && audioCtx) {
          const vol = Number(document.getElementById("volSlider")?.value || 100) / 100;
          const boost = Number(document.getElementById("boostSlider")?.value || 100) / 100;
          gainNode.gain.setTargetAtTime(vol * boost * ratio, audioCtx.currentTime, 0.08);
        }
      }
    });

    audio.addEventListener("play", () => {
      const cf = Number(state.crossfadeSec || 0);
      if (cf <= 0 || state.isRadioMode || audio.currentTime > 1.5) return;
      if (typeof gainNode !== "undefined" && gainNode && typeof audioCtx !== "undefined" && audioCtx) {
        const vol = Number(document.getElementById("volSlider")?.value || 100) / 100;
        const boost = Number(document.getElementById("boostSlider")?.value || 100) / 100;
        const targetGain = vol * boost;
        gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(targetGain, audioCtx.currentTime + Math.min(2.2, cf * 0.7));
      }
    });
  }

  /* 3. Sleep Timer */
  let sleepInterval = null;
  let sleepEndTime = 0;

  function startSleepTimer(minutes) {
    clearInterval(sleepInterval);
    const statusEl = document.getElementById("adSleepStatus");
    if (!minutes || minutes <= 0) {
      sleepEndTime = 0;
      if (statusEl) statusEl.textContent = "Off";
      return;
    }
    sleepEndTime = Date.now() + minutes * 60 * 1000;
    sleepInterval = setInterval(() => {
      const leftMs = sleepEndTime - Date.now();
      if (leftMs <= 0) {
        clearInterval(sleepInterval);
        sleepEndTime = 0;
        if (typeof audio !== "undefined" && !audio.paused) audio.pause();
        if (typeof radioAudio !== "undefined" && !radioAudio.paused) radioAudio.pause();
        if (typeof setPlayingState === "function") setPlayingState(false);
        if (statusEl) statusEl.textContent = "Stopped";
        document.querySelectorAll(".sleep-pill").forEach(p => p.classList.remove("active"));
        return;
      }
      if (leftMs < 15000 && typeof gainNode !== "undefined" && gainNode && typeof audioCtx !== "undefined" && audioCtx) {
        const fadeRatio = Math.max(0.05, leftMs / 15000);
        gainNode.gain.setTargetAtTime(fadeRatio, audioCtx.currentTime, 0.1);
      }
      const mins = Math.floor(leftMs / 60000);
      const secs = Math.floor((leftMs % 60000) / 1000);
      if (statusEl) statusEl.textContent = `${mins}:${secs < 10 ? "0" : ""}${secs} left`;
    }, 1000);
  }

  /* 4. Car / Drive Mode Overlay (With Music & Radio Toggle Buttons) */
  function buildDriveModeOverlay() {
    if (document.getElementById("adDriveModeOverlay")) return;
    const ov = document.createElement("div");
    ov.id = "adDriveModeOverlay";
    ov.innerHTML = `
      <div>
        <div class="drive-top-bar">
          <div class="drive-badge">🚗 CAR / DRIVE MODE</div>
          <button class="drive-exit-btn" id="exitDriveModeBtn">✕ Exit</button>
        </div>
        <div class="drive-mode-switch">
          <button class="drive-source-btn" id="driveMusicModeBtn">🎵 Music</button>
          <button class="drive-source-btn" id="driveRadioModeBtn">📻 Live Radio</button>
        </div>
      </div>

      <div class="drive-track-box">
        <div class="drive-track-title" id="driveTrackTitle">AD Music Player</div>
        <div class="drive-track-sub" id="driveTrackSub">Ready to Drive</div>
      </div>

      <div class="drive-controls-grid">
        <button class="drive-big-btn" id="drivePrevBtn">⏮<span>PREV</span></button>
        <button class="drive-big-btn play-main" id="drivePlayBtn">⏯<span>PLAY / PAUSE</span></button>
        <button class="drive-big-btn" id="driveNextBtn">⏭<span>NEXT</span></button>
      </div>

      <div style="text-align:center;font-size:12px;color:#94a3b8;">Large touch controls • Switch Music or Radio anytime</div>
    `;
    document.body.appendChild(ov);

    document.getElementById("exitDriveModeBtn").onclick = () => ov.classList.remove("open");

    document.getElementById("driveMusicModeBtn").onclick = () => {
      if (state.isRadioMode) {
        const reactor = document.getElementById("modeReactorToggle");
        if (reactor) {
          reactor.checked = false;
          reactor.dispatchEvent(new Event("change"));
        } else if (state.songs?.length) {
          playSongAtIndex(state.lastSongIndex >= 0 ? state.lastSongIndex : 0);
        }
      }
      setTimeout(syncDriveModeInfo, 150);
    };

    document.getElementById("driveRadioModeBtn").onclick = () => {
      if (!state.isRadioMode) {
        const reactor = document.getElementById("modeReactorToggle");
        if (reactor) {
          reactor.checked = true;
          reactor.dispatchEvent(new Event("change"));
        } else {
          playRadioAtIndex(state.radioIndex >= 0 ? state.radioIndex : 0);
        }
      }
      setTimeout(syncDriveModeInfo, 150);
    };

    document.getElementById("drivePrevBtn").onclick = () => {
      document.getElementById("prevBtn")?.click();
      setTimeout(syncDriveModeInfo, 150);
    };
    document.getElementById("driveNextBtn").onclick = () => {
      document.getElementById("nextBtn")?.click();
      setTimeout(syncDriveModeInfo, 150);
    };
    document.getElementById("drivePlayBtn").onclick = () => {
      document.getElementById("playPauseBtn")?.click();
      setTimeout(syncDriveModeInfo, 150);
    };
  }

  function syncDriveModeInfo() {
    const titleEl = document.getElementById("driveTrackTitle");
    const subEl = document.getElementById("driveTrackSub");
    const mBtn = document.getElementById("driveMusicModeBtn");
    const rBtn = document.getElementById("driveRadioModeBtn");

    if (mBtn) mBtn.classList.toggle("active", !state.isRadioMode);
    if (rBtn) rBtn.classList.toggle("active", Boolean(state.isRadioMode));

    if (!titleEl || !subEl) return;
    if (state.isRadioMode) {
      const list = typeof getVisibleRadios === "function" ? getVisibleRadios() : [];
      const rad = list[state.radioIndex];
      titleEl.textContent = rad ? rad.name : "Live FM Radio";
      subEl.textContent = `📻 ${rad?.genre || "Live FM Stream"}`;
    } else {
      const song = state.songs?.[state.currentIndex];
      titleEl.textContent = song ? song.title : "No Track Selected";
      subEl.textContent = song ? `🎵 ${cleanAlbumName(song.album)} • ${song.language || ""}` : "Music Mode";
    }
  }

  /* 5. Inject Sleep Timer, Smooth Crossfade & Car Mode Inside EQ Tab */
  function injectProCardInEq() {
    const oldCard = document.getElementById("adProToolsCard");
    if (oldCard) oldCard.remove();

    const eqTab = document.getElementById("eqTab");
    if (!eqTab) return;

    const card = document.createElement("div");
    card.id = "adProToolsCard";
    card.className = "ad-pro-card";
    card.innerHTML = `
      <div class="ad-pro-title">
        <span>🌙 Sleep Timer</span>
        <span id="adSleepStatus" style="font-size:12px;color:#38bdf8;">Off</span>
      </div>
      <div class="ad-pill-row">
        <button class="ad-mini-pill sleep-pill active" data-min="0">Off</button>
        <button class="ad-mini-pill sleep-pill" data-min="15">15m</button>
        <button class="ad-mini-pill sleep-pill" data-min="30">30m</button>
        <button class="ad-mini-pill sleep-pill" data-min="60">60m</button>
      </div>

      <div class="ad-pro-title" style="margin-top:16px;">
        <span>🎚️ Smooth Crossfade</span>
        <span id="adCfLabel" style="font-size:12px;color:#c084fc;">3 sec</span>
      </div>
      <div class="ad-pill-row">
        <button class="ad-mini-pill cf-pill" data-cf="0">Off</button>
        <button class="ad-mini-pill cf-pill active" data-cf="3">3s</button>
        <button class="ad-mini-pill cf-pill" data-cf="5">5s</button>
      </div>

      <button id="launchDriveModeBtn" style="width:100%;margin-top:16px;padding:12px;border-radius:12px;border:1px solid rgba(56,189,248,0.55);background:linear-gradient(135deg,rgba(147,51,234,0.35),rgba(6,182,212,0.35));color:#fff;font-size:14px;font-weight:700;cursor:pointer;">
        🚗 Open Car / Drive Mode
      </button>
    `;

    eqTab.appendChild(card);

    card.querySelectorAll(".sleep-pill").forEach(btn => {
      btn.onclick = () => {
        card.querySelectorAll(".sleep-pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        startSleepTimer(Number(btn.dataset.min));
      };
    });

    card.querySelectorAll(".cf-pill").forEach(btn => {
      btn.onclick = () => {
        card.querySelectorAll(".cf-pill").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        state.crossfadeSec = Number(btn.dataset.cf);
        document.getElementById("adCfLabel").textContent = state.crossfadeSec === 0 ? "Off" : `${state.crossfadeSec} sec`;
        saveProAudioSettings();
      };
    });

    document.getElementById("launchDriveModeBtn").onclick = () => {
      buildDriveModeOverlay();
      syncDriveModeInfo();
      document.getElementById("adDriveModeOverlay").classList.add("open");
    };
  }

  /* 6. Lock Screen Controls & Beat Ring Glow */
  function updateLockScreenMetadata() {
    if (!("mediaSession" in navigator)) return;
    try {
      if (state.isRadioMode) {
        const list = typeof getVisibleRadios === "function" ? getVisibleRadios() : [];
        const rad = list[state.radioIndex];
        navigator.mediaSession.metadata = new MediaMetadata({
          title: rad ? rad.name : "Live FM Radio",
          artist: "AD Music • Live Radio",
          album: rad?.lang || "FM Stream",
          artwork: [{ src: rad?.logoUrl || "logo.png", sizes: "512x512", type: "image/png" }]
        });
      } else {
        const song = state.songs?.[state.currentIndex];
        if (!song) return;
        navigator.mediaSession.metadata = new MediaMetadata({
          title: song.title || "AD Music Track",
          artist: song.artist || song.language || "AD Music",
          album: song.album || "AD Music Library",
          artwork: [{ src: song.coverUrl || "logo.png", sizes: "512x512", type: "image/png" }]
        });
      }
    } catch (_) {}
  }

  function initLockScreenHandlers() {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setActionHandler("play", () => document.getElementById("playPauseBtn")?.click());
      navigator.mediaSession.setActionHandler("pause", () => document.getElementById("playPauseBtn")?.click());
      navigator.mediaSession.setActionHandler("previoustrack", () => document.getElementById("prevBtn")?.click());
      navigator.mediaSession.setActionHandler("nexttrack", () => document.getElementById("nextBtn")?.click());
    } catch (_) {}

    if (typeof audio !== "undefined") audio.addEventListener("play", () => { updateLockScreenMetadata(); syncDriveModeInfo(); });
    if (typeof radioAudio !== "undefined") radioAudio.addEventListener("play", () => { updateLockScreenMetadata(); syncDriveModeInfo(); });
  }

  function startBeatRingVisualizer() {
    let ringData = null;
    function animateRing() {
      requestAnimationFrame(animateRing);
      const disc = document.getElementById("playerCoverImg")?.parentElement;
      if (!disc) return;
      if (typeof analyserNode === "undefined" || !analyserNode || (typeof audio !== "undefined" && audio.paused && !state.isRadioMode)) {
        disc.classList.remove("beat-ring-active");
        return;
      }
      if (!ringData || ringData.length !== analyserNode.frequencyBinCount) {
        ringData = new Uint8Array(analyserNode.frequencyBinCount);
      }
      analyserNode.getByteFrequencyData(ringData);
      let lowSum = 0;
      for (let i = 1; i < 7; i++) lowSum += ringData[i] || 0;
      const avg = lowSum / 6;
      if (avg > 125) {
        const intensity = (avg - 125) / 130;
        disc.classList.add("beat-ring-active");
        disc.style.setProperty("--beat-glow", `${(intensity * 26).toFixed(1)}px`);
        disc.style.setProperty("--beat-scale", `${(intensity * 0.045).toFixed(3)}`);
      } else {
        disc.style.setProperty("--beat-glow", "0px");
        disc.style.setProperty("--beat-scale", "0");
      }
    }
    animateRing();
  }

  function bootEqExtras() {
    injectProCardInEq();
    setupSmoothCrossfade();
    initLockScreenHandlers();
    startBeatRingVisualizer();
    setTimeout(restoreProAudioSettings, 250);
  }

  document.addEventListener("DOMContentLoaded", bootEqExtras);
  if (document.readyState !== "loading") bootEqExtras();
})();
/* ==================== CAR / DRIVE MODE ULTRA-SMART VOICE ASSISTANT ==================== */
(function initDriveVoiceControl() {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let isListening = false;
  let commandExecuted = false;
  let savedVolumeBeforeMic = null;

  // Extended Hinglish & Indian Pronunciation Dictionary
  const PHONETIC_FIXES = {
    "gender": "genda",
    "ganda": "genda",
    "phul": "phool",
    "fool": "phool",
    "basta": "badshah",
    "badsah": "badshah",
    "badsha": "badshah",
    "ghana": "gaana",
    "gan": "gaana",
    "gana": "gaana",
    "arjit": "arijit",
    "harjit": "arijit",
    "dil jeet": "diljit",
    "seedhu": "sidhu",
    "hani": "honey",
    "marati": "marathi",
    "panjabi": "punjabi",
    "bajana": "bajao",
    "chala": "chalu",
    "roko": "pause",
    "agla": "next",
    "pichla": "prev",
    "pichhla": "prev"
  };

  function normalizeText(str) {
    let s = String(str || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
    Object.keys(PHONETIC_FIXES).forEach(wrong => {
      s = s.replace(new RegExp(`\\b${wrong}\\b`, "g"), PHONETIC_FIXES[wrong]);
    });
    return s;
  }

  function phoneticCode(str) {
    return normalizeText(str)
      .replace(/ph/g, "f")
      .replace(/bh/g, "b")
      .replace(/sh/g, "s")
      .replace(/th/g, "t")
      .replace(/dh/g, "d")
      .replace(/gh/g, "g")
      .replace(/kh/g, "k")
      .replace(/z/g, "j")
      .replace(/v/g, "w")
      .replace(/[aeiouy]/g, "")
      .replace(/(.)\1+/g, "$1")
      .trim();
  }

  function similarityScore(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    const m = a.length, n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      }
    }
    return 1 - dp[m][n] / Math.max(m, n);
  }

  function speakFeedback(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = "en-IN";
      utter.rate = 1.08;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  // Dip music volume softly while mic is listening so speaker audio doesn't block user's voice
  function dipMusicForListening() {
    const volSlider = document.getElementById("volSlider");
    savedVolumeBeforeMic = Number(volSlider?.value || 25);
    const dipVol = Math.min(savedVolumeBeforeMic, 10) / 100;
    const boost = Number(document.getElementById("boostSlider")?.value || 100) / 100;

    if (typeof gainNode !== "undefined" && gainNode && typeof audioCtx !== "undefined" && audioCtx) {
      gainNode.gain.setTargetAtTime(dipVol * boost, audioCtx.currentTime, 0.04);
    }
    if (typeof radioAudio !== "undefined" && radioAudio) {
      radioAudio.volume = dipVol;
    }
  }

  function restoreMusicAfterListening() {
    isListening = false;
    setTimeout(() => {
      const targetVolPct = savedVolumeBeforeMic !== null
        ? savedVolumeBeforeMic
        : Number(document.getElementById("volSlider")?.value || 25);
      const vol = targetVolPct / 100;
      const boost = Number(document.getElementById("boostSlider")?.value || 100) / 100;

      if (typeof audioCtx !== "undefined" && audioCtx && audioCtx.state === "suspended") {
        audioCtx.resume().catch(() => {});
      }
      if (typeof gainNode !== "undefined" && gainNode && typeof audioCtx !== "undefined" && audioCtx) {
        gainNode.gain.setTargetAtTime(vol * boost, audioCtx.currentTime, 0.06);
      }
      if (typeof radioAudio !== "undefined" && radioAudio) {
        radioAudio.volume = vol;
      }
    }, 180);
  }

  function findBestSongMatch(rawQuery) {
    const cleanQ = normalizeText(rawQuery);
    const phonQ = phoneticCode(rawQuery);
    const pool = (Array.isArray(state.allSongs) && state.allSongs.length) ? state.allSongs : (state.songs || []);
    if (!cleanQ || cleanQ.length < 2 || !pool.length) return null;

    let bestSong = null;
    let bestScore = 0;

    pool.forEach(song => {
      const title = normalizeText(song.title);
      const artist = normalizeText(song.artist);
      const album = normalizeText(song.album);
      const full = `${title} ${artist} ${album}`.trim();

      let score = 0;
      if (title.includes(cleanQ) || artist.includes(cleanQ)) {
        score = 0.96;
      } else {
        const qWords = cleanQ.split(" ");
        const tWords = full.split(" ");
        let wordMatches = 0;

        qWords.forEach(qw => {
          const pQw = phoneticCode(qw);
          let maxW = 0;
          tWords.forEach(tw => {
            const sim = similarityScore(qw, tw);
            const pSim = (pQw && phoneticCode(tw)) ? similarityScore(pQw, phoneticCode(tw)) : 0;
            maxW = Math.max(maxW, sim, pSim * 0.94);
          });
          wordMatches += maxW;
        });

        const avgWordSim = wordMatches / qWords.length;
        const wholePhonSim = similarityScore(phonQ, phoneticCode(title));
        score = Math.max(avgWordSim, wholePhonSim * 0.92);
      }

      if (score > bestScore) {
        bestScore = score;
        bestSong = song;
      }
    });

    return bestScore >= 0.54 ? { song: bestSong, score: bestScore } : null;
  }

  function playCategoryOrLanguageMix(filterFn, label) {
    const pool = (Array.isArray(state.allSongs) && state.allSongs.length) ? state.allSongs : (state.songs || []);
    const matched = pool.filter(filterFn);
    if (!matched.length) return false;
    state.songs = matched;
    const pickIdx = Math.floor(Math.random() * matched.length);
    playSongAtIndex(pickIdx);
    setTimeout(() => {
      const titleEl = document.getElementById("driveTrackTitle");
      if (titleEl) titleEl.textContent = matched[pickIdx].title;
    }, 150);
    setVoiceStatus(`🎶 Playing ${label}`, false);
    speakFeedback(`Playing ${label}`);
    return true;
  }

  function setVoiceStatus(msg, active = false) {
    const statusEl = document.getElementById("driveVoiceStatus");
    const btnEl = document.getElementById("driveVoiceBtn");
    if (statusEl) statusEl.textContent = msg;
    if (btnEl) {
      btnEl.style.background = active
        ? "linear-gradient(135deg, #ef4444, #9333ea)"
        : "linear-gradient(135deg, rgba(6,182,212,0.28), rgba(147,51,234,0.28))";
      btnEl.style.boxShadow = active ? "0 0 26px rgba(239, 68, 68, 0.85)" : "0 0 12px rgba(56,189,248,0.25)";
      btnEl.textContent = active ? "🎙️ Listening... Speak Now" : "🎙️ Tap & Speak Command";
    }
  }

  function playMatchedSong(song) {
    let idx = state.songs.findIndex(s => s.id === song.id);
    if (idx === -1) {
      state.songs.unshift(song);
      idx = 0;
    }
    playSongAtIndex(idx);
    setTimeout(() => {
      const titleEl = document.getElementById("driveTrackTitle");
      if (titleEl) titleEl.textContent = song.title;
    }, 150);
  }

  function handleVoiceAlternatives(alternatives, isFinal = true) {
    if (commandExecuted) return false;
    const rawFirst = alternatives[0] || "";
    const joinedNorm = alternatives.map(normalizeText);

    // 1. Radio & Music Mode Switches
    if (joinedNorm.some(c => c.includes("radio") || c.includes("fm"))) {
      commandExecuted = true;
      setVoiceStatus("📻 Live Radio", false);
      document.getElementById("driveRadioModeBtn")?.click();
      speakFeedback("Live Radio");
      return true;
    }
    if (joinedNorm.some(c => c === "music" || c === "song" || c === "gaana" || c === "music mode")) {
      commandExecuted = true;
      setVoiceStatus("🎵 Music Mode", false);
      document.getElementById("driveMusicModeBtn")?.click();
      speakFeedback("Music mode");
      return true;
    }

    // 2. Next / Previous
    if (joinedNorm.some(c => c.includes("next") || c.includes("change"))) {
      commandExecuted = true;
      setVoiceStatus("⏭ Next Track", false);
      document.getElementById("driveNextBtn")?.click();
      return true;
    }
    if (joinedNorm.some(c => c.includes("prev") || c.includes("back"))) {
      commandExecuted = true;
      setVoiceStatus("⏮ Previous Track", false);
      document.getElementById("drivePrevBtn")?.click();
      return true;
    }

    // 3. Pause / Stop / Resume
    if (joinedNorm.some(c => c === "pause" || c === "stop" || c === "band" || c === "band karo")) {
      commandExecuted = true;
      setVoiceStatus("⏸ Paused", false);
      if ((state.isRadioMode && !radioAudio.paused) || (!state.isRadioMode && !audio.paused)) {
        document.getElementById("drivePlayBtn")?.click();
      }
      return true;
    }
    if (joinedNorm.some(c => c === "play" || c === "chalu" || c === "chalu karo" || c === "start")) {
      commandExecuted = true;
      setVoiceStatus("▶ Playing", false);
      if ((state.isRadioMode && radioAudio.paused) || (!state.isRadioMode && audio.paused)) {
        document.getElementById("drivePlayBtn")?.click();
      }
      return true;
    }

    // 4. Volume & Bass Controls
    const volSlider = document.getElementById("volSlider");
    if (volSlider && joinedNorm.some(c => c.includes("full volume") || c.includes("max volume"))) {
      commandExecuted = true;
      savedVolumeBeforeMic = 100;
      volSlider.value = "100";
      volSlider.dispatchEvent(new Event("input"));
      setVoiceStatus("🔊 Volume 100%", false);
      speakFeedback("Full volume");
      return true;
    }
    if (volSlider && joinedNorm.some(c => c.includes("volume up") || c.includes("awaz badhao") || c.includes("tez"))) {
      commandExecuted = true;
      const nextV = Math.min(100, (savedVolumeBeforeMic || Number(volSlider.value)) + 20);
      savedVolumeBeforeMic = nextV;
      volSlider.value = String(nextV);
      volSlider.dispatchEvent(new Event("input"));
      setVoiceStatus(`🔊 Volume ${nextV}%`, false);
      return true;
    }
    if (volSlider && joinedNorm.some(c => c.includes("volume down") || c.includes("awaz kam") || c.includes("slow"))) {
      commandExecuted = true;
      const nextV = Math.max(10, (savedVolumeBeforeMic || Number(volSlider.value)) - 20);
      savedVolumeBeforeMic = nextV;
      volSlider.value = String(nextV);
      volSlider.dispatchEvent(new Event("input"));
      setVoiceStatus(`🔉 Volume ${nextV}%`, false);
      return true;
    }
    if (joinedNorm.some(c => c.includes("bass"))) {
      commandExecuted = true;
      const beatTgl = document.getElementById("beatBassToggle");
      const turnOff = joinedNorm.some(c => c.includes("off") || c.includes("band"));
      if (beatTgl) {
        beatTgl.checked = !turnOff;
        beatTgl.dispatchEvent(new Event("change"));
      }
      setVoiceStatus(turnOff ? "Bass OFF" : "🔥 Beat Extra Bass ON", false);
      return true;
    }

    // 5. Language / Mood / Favorites Smart Mixes
    if (joinedNorm.some(c => c.includes("marathi"))) {
      if (playCategoryOrLanguageMix(s => (s.language || "").toLowerCase().includes("marathi"), "Marathi Songs")) {
        commandExecuted = true; return true;
      }
    }
    if (joinedNorm.some(c => c.includes("punjabi"))) {
      if (playCategoryOrLanguageMix(s => (s.language || "").toLowerCase().includes("punjabi"), "Punjabi Songs")) {
        commandExecuted = true; return true;
      }
    }
    if (joinedNorm.some(c => c.includes("south") || c.includes("telugu") || c.includes("tamil"))) {
      if (playCategoryOrLanguageMix(s => (s.language || "").toLowerCase().includes("south"), "South Hits")) {
        commandExecuted = true; return true;
      }
    }
    if (joinedNorm.some(c => c.includes("dj") || c.includes("remix") || c.includes("party"))) {
      if (playCategoryOrLanguageMix(s => (s.category || "").toLowerCase().includes("dj"), "DJ Party Mix")) {
        commandExecuted = true; return true;
      }
    }
    if (joinedNorm.some(c => c.includes("romantic") || c.includes("love"))) {
      if (playCategoryOrLanguageMix(s => (s.category || "").toLowerCase().includes("romantic"), "Romantic Songs")) {
        commandExecuted = true; return true;
      }
    }
    if (joinedNorm.some(c => c.includes("favorite") || c.includes("favourite"))) {
      if (playCategoryOrLanguageMix(s => state.favorites?.includes(s.id), "Favorites")) {
        commandExecuted = true; return true;
      }
    }

    // 6. Fuzzy Song Search (runs both on high-confidence interim & final speech)
    let bestOverall = null;
    alternatives.forEach(alt => {
      const stripped = alt.replace(/^(play|bajao|gaana|gana|song)\s+/i, "").trim();
      const match = findBestSongMatch(stripped || alt);
      if (match && (!bestOverall || match.score > bestOverall.score)) {
        bestOverall = match;
      }
    });

    if (bestOverall && bestOverall.song && (isFinal || bestOverall.score >= 0.78)) {
      commandExecuted = true;
      setVoiceStatus(`🎵 Playing: ${bestOverall.song.title}`, false);
      playMatchedSong(bestOverall.song);
      speakFeedback(`Playing ${bestOverall.song.title}`);
      return true;
    }

    if (isFinal) {
      setVoiceStatus(`Heard: "${rawFirst}" — Tap & try again`, false);
    } else {
      setVoiceStatus(`🎙️ "${rawFirst}"...`, true);
    }
    return false;
  }

  function triggerSingleVoiceCommand() {
    if (!SpeechRec) {
      setVoiceStatus("⚠️ Voice not supported in this browser", false);
      return;
    }
    if (isListening && recognition) {
      try { recognition.stop(); } catch (_) {}
      restoreMusicAfterListening();
      setVoiceStatus("Tap & say Song Name, Marathi, DJ, Next, Radio", false);
      return;
    }

    commandExecuted = false;
    recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = true; // Real-time words screen par dikhenge
    recognition.maxAlternatives = 5;

    recognition.onstart = () => {
      isListening = true;
      dipMusicForListening();
      setVoiceStatus("🎙️ Listening... Say Song, Marathi, DJ, Next, Radio", true);
    };

    recognition.onresult = e => {
      const res = e.results?.[0];
      if (!res) return;
      const alts = [];
      for (let i = 0; i < res.length; i++) {
        if (res[i]?.transcript) alts.push(res[i].transcript);
      }
      if (!alts.length) return;

      const matched = handleVoiceAlternatives(alts, res.isFinal);
      if (matched) {
        try { recognition.stop(); } catch (_) {}
      }
    };

    recognition.onerror = e => {
      restoreMusicAfterListening();
      if (e.error === "not-allowed") {
        setVoiceStatus("❌ Mic permission blocked", false);
      } else if (!commandExecuted) {
        setVoiceStatus("Tap button & speak clearly", false);
      }
    };

    recognition.onend = () => {
      restoreMusicAfterListening();
    };

    try {
      recognition.start();
    } catch (_) {
      restoreMusicAfterListening();
    }
  }

  function injectVoiceBarIntoDriveOverlay() {
    const ov = document.getElementById("adDriveModeOverlay");
    if (!ov || document.getElementById("driveVoiceBar")) return;

    const bar = document.createElement("div");
    bar.id = "driveVoiceBar";
    bar.style.cssText = "text-align:center;margin-top:6px;";
    bar.innerHTML = `
      <button id="driveVoiceBtn" type="button" style="width:100%;max-width:320px;padding:15px 24px;border-radius:18px;border:1px solid rgba(56,189,248,0.6);background:linear-gradient(135deg,rgba(6,182,212,0.28),rgba(147,51,234,0.28));color:#fff;font-size:16px;font-weight:800;cursor:pointer;">
        🎙️ Tap & Speak Command
      </button>
      <div id="driveVoiceStatus" style="font-size:12px;color:#7dd3fc;margin-top:8px;">
        Say: Song Name, Marathi, DJ, Next, Radio, Pause
      </div>
    `;
    ov.insertBefore(bar, ov.lastElementChild);

    document.getElementById("driveVoiceBtn").onclick = triggerSingleVoiceCommand;
    document.getElementById("exitDriveModeBtn")?.addEventListener("click", () => {
      if (recognition) { try { recognition.abort(); } catch (_) {} }
      restoreMusicAfterListening();
    });
  }

  document.addEventListener("click", e => {
    if (e.target.closest("#launchDriveModeBtn")) {
      setTimeout(injectVoiceBarIntoDriveOverlay, 120);
    }
  });
})();

  /* -------------------- 1. AUTO-DJ / MOOD-MATCHED SMART QUEUE -------------------- */
  function pickSmartNextSong() {
    if (!Array.isArray(state.songs) || state.songs.length <= 1) return -1;
    const current = state.songs[state.currentIndex];
    if (!current) return (state.currentIndex + 1) % state.songs.length;

    if (current.id) {
      recentAutoDjHistory.push(current.id);
      if (recentAutoDjHistory.length > 6) recentAutoDjHistory.shift();
    }

    const curLang = (current.language || "").toLowerCase();
    const curCat = (current.category || "").toLowerCase();
    const curAlb = typeof cleanAlbumName === "function" ? cleanAlbumName(current.album).toLowerCase() : "";

    let bestScore = -999;
    let candidates = [];

    state.songs.forEach((s, idx) => {
      if (idx === state.currentIndex) return;
      let score = 0;
      const sLang = (s.language || "").toLowerCase();
      const sCat = (s.category || "").toLowerCase();
      const sAlb = typeof cleanAlbumName === "function" ? cleanAlbumName(s.album).toLowerCase() : "";

      if (curLang && sLang === curLang) score += 5;
      if (curCat && sCat === curCat) score += 4;
      if (curAlb && sAlb === curAlb) score += 1;
      if (recentAutoDjHistory.includes(s.id)) score -= 12;

      score += Math.random() * 2.5; // Slight variety among top matches

      if (score > bestScore) {
        bestScore = score;
        candidates = [idx];
      } else if (Math.abs(score - bestScore) < 0.5) {
        candidates.push(idx);
      }
    });

    return candidates.length
      ? candidates[Math.floor(Math.random() * candidates.length)]
      : (state.currentIndex + 1) % state.songs.length;
  }

  // Override playNextTrack so Auto-DJ picks mood-matched song when active
  if (typeof playNextTrack === "function") {
    const origPlayNext = playNextTrack;
    playNextTrack = function () {
      if (state.isRadioMode) {
        origPlayNext();
        return;
      }
      if (state.autoDjEnabled && !state.shuffle && state.songs.length > 1) {
        const smartIdx = pickSmartNextSong();
        if (smartIdx !== -1) {
          playSongAtIndex(smartIdx);
          return;
        }
      }
      origPlayNext();
    };
  }

  function injectAutoDjToggleInProCard() {
    const proCard = document.getElementById("adProToolsCard") || document.getElementById("eqTab");
    if (!proCard || document.getElementById("adAutoDjRow")) return;

    const row = document.createElement("div");
    row.id = "adAutoDjRow";
    row.style.cssText = "display:flex;align-items:center;justify-content:space-between;margin-top:16px;padding:10px 12px;border-radius:12px;background:rgba(6,182,212,0.12);border:1px solid rgba(56,189,248,0.35);";
    row.innerHTML = `
      <div style="display:flex;align-items:center;gap:8px;">
        <span style="font-size:16px;">🎧</span>
        <div>
          <div style="font-size:13px;font-weight:700;color:#f3e8ff;">Auto-DJ Smart Queue</div>
          <div style="font-size:10.5px;color:#7dd3fc;">Plays mood & language matched next track</div>
        </div>
      </div>
      <label class="switch" style="transform:scale(0.9);">
        <input type="checkbox" id="autoDjToggle" ${state.autoDjEnabled ? "checked" : ""}>
        <span class="slider round"></span>
      </label>
    `;
    proCard.appendChild(row);

    document.getElementById("autoDjToggle").onchange = e => {
      state.autoDjEnabled = e.target.checked;
      localStorage.setItem("ad_music_autodj", state.autoDjEnabled ? "1" : "0");
      if (typeof showToast === "function") {
        showToast(state.autoDjEnabled ? "🎧 Auto-DJ Smart Queue ON" : "Auto-DJ OFF");
      }
    };
  }

  /* -------------------- 2. CUSTOM RINGTONE / CLIP CUTTER (15s - 30s) -------------------- */
  function audioBufferToWavBlob(audioBuffer) {
    const numChannels = audioBuffer.numberOfChannels;
    const sampleRate = audioBuffer.sampleRate;
    const length = audioBuffer.length * numChannels * 2;
    const buffer = new ArrayBuffer(44 + length);
    const view = new DataView(buffer);

    function writeStr(offset, str) {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    }

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + length, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, length, true);

    let offset = 44;
    const channels = [];
    for (let c = 0; c < numChannels; c++) channels.push(audioBuffer.getChannelData(c));

    for (let i = 0; i < audioBuffer.length; i++) {
      for (let c = 0; c < numChannels; c++) {
        let sample = Math.max(-1, Math.min(1, channels[c][i]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
        offset += 2;
      }
    }
    return new Blob([buffer], { type: "audio/wav" });
  }

  function openRingtoneCutterModal() {
    if (state.isRadioMode) {
      if (typeof showToast === "function") showToast("Switch to Music mode to cut ringtone");
      return;
    }
    const song = state.songs?.[state.currentIndex];
    if (!song || !audio.src || !audio.duration || isNaN(audio.duration)) {
      if (typeof showToast === "function") showToast("Play a song first to cut ringtone");
      return;
    }

    const old = document.getElementById("adRingtoneModal");
    if (old) old.remove();

    const maxDur = Math.floor(audio.duration);
    const initialStart = Math.min(Math.floor(audio.currentTime || 0), Math.max(0, maxDur - 15));
    let clipLen = 20;
    let previewTimer = null;

    const modal = document.createElement("div");
    modal.id = "adRingtoneModal";
    modal.style.cssText = `
      position:fixed; inset:0; z-index:99996; background:rgba(4,7,18,0.88);
      backdrop-filter:blur(10px); display:flex; align-items:center; justify-content:center; padding:16px;
    `;
    modal.innerHTML = `
      <div style="width:100%;max-width:390px;background:#100c24;border:1px solid rgba(168,85,247,0.45);border-radius:20px;padding:18px;color:#f8fafc;box-shadow:0 20px 50px rgba(0,0,0,0.8);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="margin:0;font-size:16px;color:#e9d5ff;">✂️ Ringtone / Clip Cutter</h3>
          <button id="closeRtModal" style="background:rgba(255,255,255,0.1);border:none;color:#fff;width:28px;height:28px;border-radius:50%;cursor:pointer;">✕</button>
        </div>
        <div style="font-size:12.5px;color:#38bdf8;font-weight:600;margin-bottom:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          🎵 ${song.title}
        </div>

        <div style="margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;font-size:12px;color:#cbd5e1;margin-bottom:6px;">
            <span>Start Position</span>
            <strong id="rtStartLabel" style="color:#00f5d4;">${formatTime(initialStart)}</strong>
          </div>
          <input type="range" id="rtStartSlider" min="0" max="${Math.max(1, maxDur - 5)}" value="${initialStart}" style="width:100%;accent-color:#a855f7;">
        </div>

        <div style="margin-bottom:14px;">
          <div style="font-size:12px;color:#cbd5e1;margin-bottom:6px;">Clip Duration</div>
          <div style="display:flex;gap:8px;">
            <button class="ad-mini-pill rt-len-btn" data-len="15">15 sec</button>
            <button class="ad-mini-pill rt-len-btn active" data-len="20">20 sec</button>
            <button class="ad-mini-pill rt-len-btn" data-len="30">30 sec</button>
          </div>
        </div>

        <div id="rtStatusText" style="font-size:11.5px;color:#c084fc;text-align:center;min-height:18px;margin-bottom:10px;">
          Ready to trim & download
        </div>

        <div style="display:grid;grid-template-columns:1fr 1.4fr;gap:10px;">
          <button id="rtPreviewBtn" style="padding:10px;border-radius:12px;border:1px solid rgba(56,189,248,0.5);background:rgba(56,189,248,0.16);color:#7dd3fc;font-weight:700;font-size:13px;cursor:pointer;">
            ▶ Preview
          </button>
          <button id="rtDownloadBtn" style="padding:10px;border-radius:12px;border:none;background:linear-gradient(135deg,#9333ea,#06b6d4);color:#fff;font-weight:700;font-size:13px;cursor:pointer;">
            ⬇ Save Ringtone
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const startSlider = document.getElementById("rtStartSlider");
    const startLabel = document.getElementById("rtStartLabel");
    const statusText = document.getElementById("rtStatusText");

    startSlider.oninput = () => {
      startLabel.textContent = formatTime(Number(startSlider.value));
    };

    modal.querySelectorAll(".rt-len-btn").forEach(btn => {
      btn.onclick = () => {
        modal.querySelectorAll(".rt-len-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        clipLen = Number(btn.dataset.len);
      };
    });

    document.getElementById("rtPreviewBtn").onclick = () => {
      clearTimeout(previewTimer);
      const startSec = Number(startSlider.value);
      audio.currentTime = startSec;
      audio.play();
      if (typeof setPlayingState === "function") setPlayingState(true);
      statusText.textContent = `Playing ${clipLen}s preview from ${formatTime(startSec)}...`;
      previewTimer = setTimeout(() => {
        audio.pause();
        if (typeof setPlayingState === "function") setPlayingState(false);
        statusText.textContent = "Preview finished";
      }, clipLen * 1000);
    };

    document.getElementById("rtDownloadBtn").onclick = async () => {
      const btn = document.getElementById("rtDownloadBtn");
      btn.disabled = true;
      btn.textContent = "Cutting...";
      statusText.textContent = "Decoding & trimming audio clip...";

      try {
        const startSec = Number(startSlider.value);
        const res = await fetch(audio.src);
        const arrayBuf = await res.arrayBuffer();
        const decodeCtx = new (window.AudioContext || window.webkitAudioContext)();
        const decoded = await decodeCtx.decodeAudioData(arrayBuf);

        const sr = decoded.sampleRate;
        const startSample = Math.floor(startSec * sr);
        const endSample = Math.min(decoded.length, Math.floor((startSec + clipLen) * sr));
        const frameCount = Math.max(1, endSample - startSample);

        const trimmed = decodeCtx.createBuffer(decoded.numberOfChannels, frameCount, sr);
        for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
          const srcData = decoded.getChannelData(ch);
          const dstData = trimmed.getChannelData(ch);
          for (let i = 0; i < frameCount; i++) {
            // Smooth 0.15s fade-in & fade-out on ringtone edges
            let gain = 1;
            const fadeSamples = Math.floor(sr * 0.15);
            if (i < fadeSamples) gain = i / fadeSamples;
            else if (i > frameCount - fadeSamples) gain = (frameCount - i) / fadeSamples;
            dstData[i] = srcData[startSample + i] * gain;
          }
        }

        const wavBlob = audioBufferToWavBlob(trimmed);
        const dlUrl = URL.createObjectURL(wavBlob);
        const a = document.createElement("a");
        const safeName = (song.title || "AD_Ringtone").replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 28);
        a.href = dlUrl;
        a.download = `${safeName}_Ringtone_${clipLen}s.wav`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(dlUrl), 3000);

        statusText.textContent = "✅ Ringtone saved to Downloads!";
        if (typeof showToast === "function") showToast("✂️ Ringtone saved!");
      } catch (err) {
        statusText.textContent = "⚠️ Could not cut cloud stream (download track offline first)";
      } finally {
        btn.disabled = false;
        btn.textContent = "⬇ Save Ringtone";
      }
    };

    const closeModal = () => {
      clearTimeout(previewTimer);
      modal.remove();
    };
    document.getElementById("closeRtModal").onclick = closeModal;
    modal.onclick = e => { if (e.target === modal) closeModal(); };
  }

  function injectRingtoneButtonInPlayer() {
    const offlineBtn = document.getElementById("offlineBtn");
    if (!offlineBtn || document.getElementById("ringtoneCutBtn")) return;

    const btn = offlineBtn.cloneNode(false);
    btn.id = "ringtoneCutBtn";
    btn.title = "Cut Ringtone (15s-30s)";
    btn.innerHTML = "✂️";
    btn.style.fontSize = "15px";
    offlineBtn.parentElement.insertBefore(btn, offlineBtn.nextSibling);
    btn.onclick = openRingtoneCutterModal;

    // Hide in Radio mode just like offlineBtn
    const origSync = syncPlayerModeControls;
    syncPlayerModeControls = function (isRadio) {
      origSync(isRadio);
      const rtBtn = document.getElementById("ringtoneCutBtn");
      if (rtBtn) rtBtn.style.display = isRadio ? "none" : "";
    };
  }

  function bootNewFeatures() {
    setTimeout(injectAutoDjToggleInProCard, 120);
    injectRingtoneButtonInPlayer();
  }

  document.addEventListener("DOMContentLoaded", bootNewFeatures);
  if (document.readyState !== "loading") bootNewFeatures();
})();
/* ==================== EQ TAB VOLUME & BOOST CLONE (CLEAN SIZE + BIG SPARK & FIRE FX) ==================== */
(function initEqVolumeClone() {
  if (!document.getElementById("adEqVolFxStyles")) {
    const st = document.createElement("style");
    st.id = "adEqVolFxStyles";
    st.textContent = `
      /* 0-100% Large Cyan-Purple Spark Particle */
      .ad-vol-spark {
        position: fixed;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 99999;
        background: radial-gradient(circle, #ffffff 0%, #38bdf8 50%, #a855f7 100%);
        box-shadow: 0 0 10px #00f5d4, 0 0 18px #a855f7;
        animation: adVolSparkAnim 0.55s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes adVolSparkAnim {
        0%   { opacity: 1; transform: translate(-50%, -50%) scale(1.35); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) scale(0.1); }
      }

      /* 100-200% Large Rising Fire Flame Particle */
      .ad-vol-fire {
        position: fixed;
        width: 14px;
        height: 20px;
        border-radius: 50% 50% 35% 35%;
        pointer-events: none;
        z-index: 99999;
        background: radial-gradient(circle at 50% 70%, #fef08a 0%, #f97316 55%, #dc2626 95%);
        box-shadow: 0 0 14px #f97316, 0 0 24px #ef4444;
        filter: blur(0.4px);
        animation: adVolFireRise 0.65s ease-out forwards;
      }
      @keyframes adVolFireRise {
        0%   { opacity: 1; transform: translate(-50%, -50%) scale(1.15) rotate(0deg); }
        50%  { opacity: 0.95; transform: translate(calc(-50% + var(--fx) * 0.5), calc(-50% - 34px)) scale(1.35) rotate(var(--rot)); }
        100% { opacity: 0; transform: translate(calc(-50% + var(--fx)), calc(-50% - 72px)) scale(0.25) rotate(calc(var(--rot) * 1.5)); }
      }
    `;
    document.head.appendChild(st);
  }

  let lastFxTime = 0;

  function spawnSparkAboveFinger(x, y) {
    const now = performance.now();
    if (now - lastFxTime < 35) return;
    lastFxTime = now;

    const originY = Math.max(28, y - 42);
    for (let i = 0; i < 8; i++) {
      const sp = document.createElement("span");
      sp.className = "ad-vol-spark";
      const angle = -Math.PI + Math.random() * Math.PI;
      const dist = 18 + Math.random() * 34;
      sp.style.left = `${x}px`;
      sp.style.top = `${originY}px`;
      sp.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      sp.style.setProperty("--dy", `${Math.sin(angle) * dist - 10}px`);
      document.body.appendChild(sp);
      setTimeout(() => sp.remove(), 560);
    }
  }

  function spawnFireAboveFinger(x, y, intensity = 1) {
    const now = performance.now();
    if (now - lastFxTime < 32) return;
    lastFxTime = now;

    const originY = Math.max(30, y - 44);
    const flames = Math.max(4, Math.round(4 + intensity * 5));
    for (let i = 0; i < flames; i++) {
      const fl = document.createElement("span");
      fl.className = "ad-vol-fire";
      const spreadX = (Math.random() - 0.5) * 44;
      const rot = `${(Math.random() - 0.5) * 35}deg`;
      fl.style.left = `${x + (Math.random() - 0.5) * 18}px`;
      fl.style.top = `${originY}px`;
      fl.style.setProperty("--fx", `${spreadX}px`);
      fl.style.setProperty("--rot", rot);
      document.body.appendChild(fl);
      setTimeout(() => fl.remove(), 660);
    }
  }

  function getThumbScreenCoords(slider) {
    const rect = slider.getBoundingClientRect();
    const min = Number(slider.min || 0);
    const max = Number(slider.max || 100);
    const val = Number(slider.value || 0);
    const ratio = (val - min) / Math.max(1, max - min);
    const x = rect.left + 8 + ratio * (rect.width - 16);
    const y = rect.top + rect.height / 2;
    return { x, y, ratio };
  }

  function injectVolumeCloneInEq() {
    const eqTab = document.getElementById("eqTab");
    const mainVol = document.getElementById("volSlider");
    const mainBoost = document.getElementById("boostSlider");
    if (!eqTab || !mainVol || document.getElementById("eqVolCloneCard")) return;

    const card = document.createElement("div");
    card.id = "eqVolCloneCard";
    card.className = "ad-pro-card";
    card.style.marginTop = "12px";
    card.innerHTML = `
      <div class="ad-pro-title">
        <span>🔊 Master Volume</span>
        <span id="eqCloneVolVal" style="font-size:12px;color:#00f5d4;">${mainVol.value}%</span>
      </div>
      <input type="range" id="eqCloneVolSlider" min="0" max="100" step="1" value="${mainVol.value}" style="width:100%;accent-color:#00f5d4;cursor:pointer;">

      <div id="eqCloneBoostWrap" style="margin-top:14px;display:${state.isRadioMode ? "none" : "block"};">
        <div class="ad-pro-title">
          <span>🚀 Preamp Boost</span>
          <span id="eqCloneBoostVal" style="font-size:12px;color:#f97316;">${mainBoost ? mainBoost.value : 100}%</span>
        </div>
        <input type="range" id="eqCloneBoostSlider" min="100" max="200" step="1" value="${mainBoost ? mainBoost.value : 100}" style="width:100%;accent-color:#f97316;cursor:pointer;">
      </div>
    `;

    const proCard = document.getElementById("adProToolsCard");
    if (proCard) eqTab.insertBefore(card, proCard);
    else eqTab.appendChild(card);

    const cloneVol = document.getElementById("eqCloneVolSlider");
    const cloneVolLbl = document.getElementById("eqCloneVolVal");
    const cloneBoost = document.getElementById("eqCloneBoostSlider");
    const cloneBoostLbl = document.getElementById("eqCloneBoostVal");

    // 1. 0-100% Volume -> Sync + Large Spark Above Finger (No Floating Percentage Badge)
    cloneVol.oninput = () => {
      cloneVolLbl.textContent = `${cloneVol.value}%`;
      mainVol.value = cloneVol.value;
      mainVol.dispatchEvent(new Event("input"));

      const pos = getThumbScreenCoords(cloneVol);
      spawnSparkAboveFinger(pos.x, pos.y);
    };

    // 2. 100-200% Boost -> Sync + Large Fire Above Finger (No Floating Percentage Badge)
    if (cloneBoost && mainBoost) {
      cloneBoost.oninput = () => {
        cloneBoostLbl.textContent = `${cloneBoost.value}%`;
        mainBoost.value = cloneBoost.value;
        mainBoost.dispatchEvent(new Event("input"));

        const pos = getThumbScreenCoords(cloneBoost);
        spawnFireAboveFinger(pos.x, pos.y, pos.ratio);
      };
    }

    // 3. Main Player -> EQ Clone Sync
    mainVol.addEventListener("input", () => {
      cloneVol.value = mainVol.value;
      cloneVolLbl.textContent = `${mainVol.value}%`;
    });

    if (mainBoost && cloneBoost) {
      mainBoost.addEventListener("input", () => {
        cloneBoost.value = mainBoost.value;
        cloneBoostLbl.textContent = `${mainBoost.value}%`;
      });
    }

    if (typeof syncPlayerModeControls === "function") {
      const origSync = syncPlayerModeControls;
      syncPlayerModeControls = function (isRadio) {
        origSync(isRadio);
        const wrap = document.getElementById("eqCloneBoostWrap");
        if (wrap) wrap.style.display = isRadio ? "none" : "block";
      };
    }
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(injectVolumeCloneInEq, 150));
  if (document.readyState !== "loading") setTimeout(injectVolumeCloneInEq, 150);
})();
/* ==================== TAP-TO-DANCE BEAT-REACTIVE NEON DANCER (CIRCLE ONLY) ==================== */
(function initTapDancingMan() {
  if (!document.getElementById("adDancingManStyles")) {
    const st = document.createElement("style");
    st.id = "adDancingManStyles";
    st.textContent = `
      #adDancerOverlay {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) scale(0.7);
        width: 152px;
        height: 152px;
        border-radius: 50%;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at 50% 35%, rgba(28, 16, 56, 0.92), rgba(6, 12, 26, 0.96));
        border: 2px solid rgba(0, 245, 212, 0.65);
        box-shadow: inset 0 0 24px rgba(168, 85, 247, 0.55), 0 0 20px rgba(0, 245, 212, 0.45);
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.25s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
        overflow: hidden;
      }
      #adDancerOverlay.active {
        opacity: 1;
        transform: translate(-50%, -50%) scale(1);
      }
      .ad-dancer-floor {
        position: absolute;
        bottom: 16px;
        width: 84px;
        height: 16px;
        border-radius: 50%;
        background: radial-gradient(ellipse at center, rgba(0, 245, 212, 0.65) 0%, rgba(168, 85, 247, 0.25) 55%, transparent 75%);
        filter: blur(2px);
      }
      .ad-dancer-note {
        position: absolute;
        font-size: 13px;
        font-weight: 800;
        color: #00f5d4;
        text-shadow: 0 0 8px #a855f7;
        animation: adNoteFloat 1.8s infinite ease-in-out;
        opacity: 0.85;
      }
      @keyframes adNoteFloat {
        0%, 100% { transform: translateY(0px) rotate(-8deg); opacity: 0.5; }
        50%      { transform: translateY(-9px) rotate(10deg); opacity: 1; }
      }
    `;
    document.head.appendChild(st);
  }

  let dancerActive = false;
  let dancerAnimId = null;
  let dancerFreqData = null;
  let dancePhase = 0;

  function setupCircleDancer() {
    const coverImg = document.getElementById("playerCoverImg");
    const coverFb = document.getElementById("playerCoverFallback");
    if (!coverImg || !coverFb) return;

    const parent = coverImg.parentElement;
    if (!parent || document.getElementById("adDancerOverlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "adDancerOverlay";
    overlay.innerHTML = `
      <div class="ad-dancer-floor" id="adDancerFloor"></div>
      <span class="ad-dancer-note" style="top:24px;left:26px;">♪</span>
      <span class="ad-dancer-note" style="top:28px;right:24px;animation-delay:0.6s;color:#e879f9;">♫</span>

      <svg id="adDancerSvg" viewBox="0 0 120 120" width="118" height="118" style="z-index:2;overflow:visible;">
        <defs>
          <linearGradient id="neonManGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00f5d4"/>
            <stop offset="50%" stop-color="#38bdf8"/>
            <stop offset="100%" stop-color="#c084fc"/>
          </linearGradient>
          <filter id="neonManGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.2" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        <g id="dancerBodyGroup" filter="url(#neonManGlow)" stroke="url(#neonManGrad)" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <!-- Head + Headphones -->
          <g id="dancerHead">
            <circle cx="60" cy="26" r="10.5" fill="rgba(0,245,212,0.18)"/>
            <path d="M 48 25 A 12 12 0 0 1 72 25" stroke="#f0abfc" stroke-width="3.2"/>
            <circle cx="48" cy="26" r="3" fill="#00f5d4" stroke="none"/>
            <circle cx="72" cy="26" r="3" fill="#00f5d4" stroke="none"/>
          </g>

          <!-- Torso -->
          <path id="dancerTorso" d="M 60 38 L 60 66" stroke-width="6"/>

          <!-- Left Arm (Elbow + Hand) -->
          <polyline id="dancerLeftArm" points="60,44 43,36 33,22"/>

          <!-- Right Arm (Elbow + Hand) -->
          <polyline id="dancerRightArm" points="60,44 77,52 89,40"/>

          <!-- Left Leg (Knee + Foot) -->
          <polyline id="dancerLeftLeg" points="60,66 47,84 41,102"/>

          <!-- Right Leg (Knee + Foot) -->
          <polyline id="dancerRightLeg" points="60,66 74,83 81,101"/>
        </g>
      </svg>
    `;
    parent.appendChild(overlay);

    // Sirf circle ke andar tap karne par hi toggle ho
    function handleCircleTap(e) {
      e.stopPropagation();
      dancerActive = !dancerActive;
      overlay.classList.toggle("active", dancerActive);
      if (dancerActive) {
        startDancerLoop();
      } else if (dancerAnimId) {
        cancelAnimationFrame(dancerAnimId);
        dancerAnimId = null;
      }
    }

    coverImg.style.cursor = "pointer";
    coverFb.style.cursor = "pointer";
    coverImg.addEventListener("click", handleCircleTap);
    coverFb.addEventListener("click", handleCircleTap);
  }

  function startDancerLoop() {
    if (dancerAnimId) cancelAnimationFrame(dancerAnimId);

    const bodyG = document.getElementById("dancerBodyGroup");
    const headG = document.getElementById("dancerHead");
    const leftArm = document.getElementById("dancerLeftArm");
    const rightArm = document.getElementById("dancerRightArm");
    const leftLeg = document.getElementById("dancerLeftLeg");
    const rightLeg = document.getElementById("dancerRightLeg");
    const floor = document.getElementById("adDancerFloor");

    function animateDance() {
      if (!dancerActive) return;
      dancerAnimId = requestAnimationFrame(animateDance);

      const isPlayingNow = Boolean(state.isPlaying);
      let beatPower = 0;

      if (isPlayingNow && !state.isRadioMode && typeof analyserNode !== "undefined" && analyserNode) {
        if (!dancerFreqData || dancerFreqData.length !== analyserNode.frequencyBinCount) {
          dancerFreqData = new Uint8Array(analyserNode.frequencyBinCount);
        }
        analyserNode.getByteFrequencyData(dancerFreqData);
        let low = 0;
        for (let i = 1; i < 7; i++) low += dancerFreqData[i] || 0;
        beatPower = Math.max(0, (low / 6 - 95) / 145); // 0 to 1+
      } else if (isPlayingNow) {
        beatPower = 0.45 + Math.sin(dancePhase * 1.6) * 0.35;
      }

      const speed = isPlayingNow ? (0.11 + beatPower * 0.09) : 0.025;
      dancePhase += speed;

      const bounceY = isPlayingNow ? Math.abs(Math.sin(dancePhase)) * (5 + beatPower * 7) : Math.sin(dancePhase) * 1.5;
      const swayX = Math.sin(dancePhase * 0.5) * (isPlayingNow ? 4.5 : 1);
      const groove = Math.sin(dancePhase);
      const oppGroove = Math.cos(dancePhase);

      if (bodyG) {
        bodyG.setAttribute("transform", `translate(${swayX.toFixed(1)}, ${(-bounceY).toFixed(1)})`);
      }
      if (headG) {
        const headTilt = groove * (isPlayingNow ? 10 : 2);
        headG.setAttribute("transform", `rotate(${headTilt.toFixed(1)} 60 36)`);
      }

      // Dynamic Arms (Disco / Hip-Hop wave synced to beat)
      if (leftArm && rightArm) {
        const lElbowX = 42 + groove * 4;
        const lElbowY = 38 - oppGroove * 8 - beatPower * 6;
        const lHandX = 30 + oppGroove * 9;
        const lHandY = 20 + groove * 12 - beatPower * 10;
        leftArm.setAttribute("points", `60,44 ${lElbowX.toFixed(1)},${lElbowY.toFixed(1)} ${lHandX.toFixed(1)},${lHandY.toFixed(1)}`);

        const rElbowX = 78 + groove * 4;
        const rElbowY = 38 + oppGroove * 8 - beatPower * 6;
        const rHandX = 90 + oppGroove * 9;
        const rHandY = 22 - groove * 12 - beatPower * 10;
        rightArm.setAttribute("points", `60,44 ${rElbowX.toFixed(1)},${rElbowY.toFixed(1)} ${rHandX.toFixed(1)},${rHandY.toFixed(1)}`);
      }

      // Dynamic Legs (Knee bend & foot step)
      if (leftLeg && rightLeg) {
        const lKneeX = 46 - Math.abs(groove) * 5;
        const lKneeY = 83 + bounceY * 0.35;
        const lFootX = 39 - groove * 6;
        const lFootY = 102 - Math.max(0, groove) * (5 + beatPower * 6);
        leftLeg.setAttribute("points", `60,66 ${lKneeX.toFixed(1)},${lKneeY.toFixed(1)} ${lFootX.toFixed(1)},${lFootY.toFixed(1)}`);

        const rKneeX = 74 + Math.abs(oppGroove) * 5;
        const rKneeY = 83 + bounceY * 0.35;
        const rFootX = 81 - groove * 6;
        const rFootY = 102 - Math.max(0, -groove) * (5 + beatPower * 6);
        rightLeg.setAttribute("points", `60,66 ${rKneeX.toFixed(1)},${rKneeY.toFixed(1)} ${rFootX.toFixed(1)},${rFootY.toFixed(1)}`);
      }

      if (floor) {
        const floorScale = 0.85 + beatPower * 0.35;
        floor.style.transform = `scaleX(${floorScale.toFixed(2)})`;
      }
    }

    animateDance();
  }

  document.addEventListener("DOMContentLoaded", () => setTimeout(setupCircleDancer, 150));
  if (document.readyState !== "loading") setTimeout(setupCircleDancer, 150);
})();
/* ==================== FORCE DEFAULT VOLUME TO 25% ON APP OPEN ==================== */
(function forceDefaultVolume25() {
  function applyDefaultVol() {
    const volSlider = document.getElementById("volSlider");
    const volVal = document.getElementById("volVal");
    const cloneVol = document.getElementById("eqCloneVolSlider");
    const cloneVolLbl = document.getElementById("eqCloneVolVal");

    if (volSlider) {
      volSlider.value = "25";
      if (volVal) volVal.textContent = "25%";
    }
    if (cloneVol) {
      cloneVol.value = "25";
      if (cloneVolLbl) cloneVolLbl.textContent = "25%";
    }
    if (typeof radioAudio !== "undefined") radioAudio.volume = 0.25;
    if (typeof gainNode !== "undefined" && gainNode) {
      const boost = Number(document.getElementById("boostSlider")?.value || 100) / 100;
      gainNode.gain.value = 0.25 * boost;
    }
  }

  document.addEventListener("DOMContentLoaded", applyDefaultVol);
  if (document.readyState !== "loading") applyDefaultVol();
  setTimeout(applyDefaultVol, 300);
})();
