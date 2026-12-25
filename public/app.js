(() => {
  const TOKEN_KEY = 'arabic_chat_token_v3';
  const SESSION_ID_KEY = 'arabic_chat_session_id_v1';
  const ROOM_KEY = 'arabic_chat_room_v3';
  const DEVICE_ID_KEY = 'arabic_chat_device_id_v1';
  const REF_KEY = 'arabic_chat_ref_v1';
  const GUEST_PROFILE_KEY = 'arabic_chat_guest_profile_v1';
  const SOUND_MUTE_KEY = 'arabic_chat_sound_muted';
  const SOUND_VOL_KEY = 'arabic_chat_sound_volume_v1';
  const FINGERPRINT_KEY = 'arabic_chat_fp_v1';
  const USER_CACHE_KEY = 'arabic_chat_user_cache_v1';
  const MIRROR_CACHE_KEY = 'arabic_chat_mirror_v1';
  const SEEN_BROADCASTS_KEY = 'asil_seen_broadcasts_v1';
  const SIMPLE_MODE_KEY = 'asil_simple_mode_v1';
  const QUIZ_POINTS_VISIBLE_KEY = 'asil_show_quiz_points_v1';
  const PRESENCE_STATUS_KEY = 'asil_presence_status_v1';
  const CUSTOM_UI_CACHE_KEY = 'asil_ui_style_cache_v1';
  const PAGE_BOOT_TS = Date.now();
  const CLIENT_BUILD_VERSION = String(window.__APP_BUILD_VERSION__ || '').trim();

  const UI_FONT_FAMILIES = [
    { id: 'Cairo', label: 'Cairo' },
    { id: 'Tajawal', label: 'Tajawal' },
    { id: 'Amiri', label: 'Amiri' },
    { id: 'Lemonada', label: 'Lemonada' },
    { id: 'Kalam', label: 'Kalam' },
    { id: 'Comfortaa', label: 'Comfortaa' },
    { id: 'Orbitron', label: 'Orbitron' }
  ];

  const UI_WEIGHT_STYLES = [
    { id: 'Normal', label: 'Normal (عادي)' },
    { id: 'Bold', label: 'Bold (عريض)' },
    { id: 'Heavy', label: 'Heavy (ثقيل جداً)' },
    { id: 'Italic', label: 'Italic (مائل)' },
    { id: 'BoldItalic', label: 'Bold italic (عريض مائل)' },
    { id: 'HeavyItalic', label: 'Heavy italic (ثقيل مائل)' }
  ];

  const QUICK_STATUS_META = {
    online: { key: 'online', label: 'متصل', dotClass: 'status-online' },
    busy: { key: 'busy', label: 'مشغول', dotClass: 'status-busy' },
    away: { key: 'away', label: 'خامل', dotClass: 'status-away' }
  };

  // Strip temporary cache-bust query param cleanly without affecting deep-link params
  try {
    const _bootUrl = new URL(window.location.href);
    if (_bootUrl.searchParams.has('_upd')) {
      _bootUrl.searchParams.delete('_upd');
      const _cleanQuery = _bootUrl.searchParams.toString();
      window.history.replaceState(null, '', _bootUrl.pathname + (_cleanQuery ? `?${_cleanQuery}` : '') + _bootUrl.hash);
    }
  } catch {
    // ignore URL rewrite errors
  }

  let earlyDeferredInstallPrompt = null;
  function updateInstallModalUiState() {
    const btn = document.getElementById('installPwaTriggerBtn');
    const hint = document.getElementById('installPwaHintText');
    const promptReady = Boolean((typeof state !== 'undefined' && state?.deferredInstallPrompt) || earlyDeferredInstallPrompt);
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-download"></i> تثبيت التطبيق الآن';
    }
    if (hint) {
      hint.textContent = promptReady
        ? 'اضغط "تثبيت التطبيق الآن" لتثبيت التطبيق بشعاره الرسمي مباشرة على جهازك.'
        : 'جاري تجهيز التثبيت المباشر للتطبيق بشعاره الرسمي...';
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    earlyDeferredInstallPrompt = e;
    if (typeof state !== 'undefined' && state) state.deferredInstallPrompt = e;
    updateInstallModalUiState();
  });
  window.addEventListener('appinstalled', () => {
    earlyDeferredInstallPrompt = null;
    if (typeof state !== 'undefined' && state) state.deferredInstallPrompt = null;
    try {
      document.getElementById('downloadAppModal')?.classList.add('hidden');
    } catch {
      // ignore modal close errors
    }
  });

  async function ensureLightweightServiceWorkerRegistered() {
    try {
      if (window.caches && typeof window.caches.keys === 'function') {
        window.caches.keys().then((keys) => {
          keys.forEach((k) => {
            window.caches.delete(k).catch(() => {});
          });
        }).catch(() => {});
      }
      if ('serviceWorker' in navigator && typeof navigator.serviceWorker.register === 'function') {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' });
        if (reg && typeof reg.update === 'function') {
          reg.update().catch(() => {});
        }
        return reg;
      }
    } catch {
      // ignore service worker registration errors
    }
    return null;
  }
  ensureLightweightServiceWorkerRegistered();


  const NAME_ANIM_OPTIONS = [
    { id: 'none', label: 'ثابت (بدون حركة)' },
    { id: 'pulse', label: 'نبض ملكي' },
    { id: 'color_wave', label: 'تموج ألوان الطيف' },
    { id: 'gradient_glow', label: 'تدرج ذهبي' },
    { id: 'gentle_shake', label: 'اهتزاز خفيف' },
    { id: 'float_bounce', label: 'طفو ناعم' },
    { id: 'neon_flicker', label: 'وميض النيون' }
  ];

  const DEFAULT_AVATAR_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(#g)"/><circle cx="50" cy="38" r="17" fill="#93c5fd"/><path d="M22 86c4-17 17-25 28-25s24 8 28 25" fill="#93c5fd"/></svg>'
  );
  const DEFAULT_LOGO_SVG = '/icon-512.png';
  const DEFAULT_ROOM_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f2342"/><stop offset="100%" stop-color="#2563eb"/></linearGradient></defs><rect width="100" height="100" rx="20" fill="url(#rg)"/><path d="M24 34h52v32a6 6 0 0 1-6 6H42l-14 10V66h-4a6 6 0 0 1-6-6V40a6 6 0 0 1 6-6z" fill="#f8fafc" opacity="0.92"/><circle cx="39" cy="50" r="4" fill="#1d4ed8"/><circle cx="50" cy="50" r="4" fill="#1d4ed8"/><circle cx="61" cy="50" r="4" fill="#1d4ed8"/></svg>'
  );

  const MSG_REACTION_META = [
    { key: 'heart', emoji: '❤️', label: 'أحببته' },
    { key: 'ok', emoji: '👍', label: 'أعجبني' },
    { key: 'broken', emoji: '💔', label: 'حزين' },
    { key: 'laugh', emoji: '😂', label: 'أضحكني' },
    { key: 'fire', emoji: '🔥', label: 'ناري' }
  ];

  function getOrCreateDeviceId() {
    let did = localStorage.getItem(DEVICE_ID_KEY);
    if (!did) {
      did = `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem(DEVICE_ID_KEY, did);
    }
    return did;
  }

  function getClientFingerprint() {
    let fp = localStorage.getItem(FINGERPRINT_KEY);
    if (fp) return fp;
    try {
      const raw = [
        navigator.userAgent || '',
        navigator.language || '',
        `${screen.width || 0}x${screen.height || 0}x${screen.colorDepth || 24}`,
        Intl.DateTimeFormat().resolvedOptions().timeZone || '',
        String(navigator.hardwareConcurrency || 0),
        String(navigator.maxTouchPoints || 0)
      ].join('|');
      let hash = 2166136261;
      for (let i = 0; i < raw.length; i += 1) {
        hash ^= raw.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      fp = `fp_${(hash >>> 0).toString(36)}_${raw.length.toString(36)}`;
    } catch {
      fp = `fp_${Math.random().toString(36).slice(2, 10)}`;
    }
    localStorage.setItem(FINGERPRINT_KEY, fp);
    return fp;
  }

  const SESSION_COOKIE_NAME = 'ac_session_token';
  const IDB_NAME = 'arabic_chat_persistence_v1';
  const IDB_STORE = 'session';
  const IDB_KEY = 'active_session';

  function readSessionCookie() {
    try {
      const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]+)`));
      return m ? decodeURIComponent(m[1]) : '';
    } catch {
      return '';
    }
  }

  function writeSessionCookie(token) {
    try {
      if (!token) return;
      document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
  }

  function clearSessionCookie() {
    try {
      document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    } catch {
      // ignore
    }
  }

  function openSessionIdb() {
    return new Promise((resolve) => {
      try {
        if (typeof indexedDB === 'undefined') return resolve(null);
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function readSessionFromIdb() {
    const db = await openSessionIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async function writeSessionToIdb(payload) {
    const db = await openSessionIdb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(payload, IDB_KEY);
    } catch {
      // ignore
    }
  }

  async function clearSessionFromIdb() {
    const db = await openSessionIdb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(IDB_KEY);
    } catch {
      // ignore
    }
  }

  function persistSessionState(user, token, sessionId = '') {
    const tok = String(token || state?.token || '').trim();
    const sid = String(sessionId || state?.sessionId || '').trim();
    if (sid) {
      if (state) state.sessionId = sid;
      try {
        localStorage.setItem(SESSION_ID_KEY, sid);
      } catch {
        // ignore
      }
    }
    if (tok) {
      try {
        localStorage.setItem(TOKEN_KEY, tok);
      } catch {
        // ignore
      }
      writeSessionCookie(tok);
    }
    if (user && typeof user === 'object') {
      try {
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
      } catch {
        // ignore
      }
      if (user.isGuest && user.key) {
        try {
          localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify({ key: user.key, name: user.name || '' }));
        } catch {
          // ignore
        }
      }
    }
    if (tok) {
      writeSessionToIdb({ token: tok, sessionId: sid, user: user || null, savedAt: Date.now() });
    }
  }

  function clearPersistedSession() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(SESSION_ID_KEY);
      localStorage.removeItem(USER_CACHE_KEY);
    } catch {
      // ignore
    }
    clearSessionCookie();
    clearSessionFromIdb();
  }

  let _mirrorSaveTimer = null;
  function syncLocalMirror(immediate = false) {
    const commit = () => {
      try {
        const snapshot = {
          v: 1,
          savedAt: Date.now(),
          roomId: state?.currentRoom?.id || localStorage.getItem(ROOM_KEY) || 'general',
          settings: state?.settings || {},
          ranks: Array.isArray(state?.ranks) ? state.ranks : [],
          rooms: Array.isArray(state?.rooms) ? state.rooms : [],
          emojis: Array.isArray(state?.emojis) ? state.emojis.slice(0, 120) : [],
          persistentMembers: Array.isArray(state?.persistentMembers) ? state.persistentMembers.slice(0, 80) : [],
          messages: Array.isArray(state?.messages) ? state.messages.slice(-60) : []
        };
        localStorage.setItem(MIRROR_CACHE_KEY, JSON.stringify(snapshot));
      } catch {
        // ignore storage quota errors gracefully
      }
    };
    if (immediate) {
      if (_mirrorSaveTimer) {
        clearTimeout(_mirrorSaveTimer);
        _mirrorSaveTimer = null;
      }
      commit();
      return;
    }
    if (_mirrorSaveTimer) clearTimeout(_mirrorSaveTimer);
    _mirrorSaveTimer = setTimeout(() => {
      _mirrorSaveTimer = null;
      commit();
    }, 250);
  }

  function hydrateLocalMirrorOnBoot() {
    try {
      const raw = JSON.parse(localStorage.getItem(MIRROR_CACHE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return false;
      if (Array.isArray(raw.ranks) && raw.ranks.length && !state.ranks.length) {
        state.ranks = raw.ranks;
      }
      if (Array.isArray(raw.rooms) && raw.rooms.length && !state.rooms.length) {
        state.rooms = raw.rooms;
      }
      if (Array.isArray(raw.emojis) && raw.emojis.length && !state.emojis.length) {
        state.emojis = raw.emojis;
      }
      if (Array.isArray(raw.persistentMembers) && raw.persistentMembers.length && !state.persistentMembers.length) {
        state.persistentMembers = raw.persistentMembers;
      }
      if (raw.settings && typeof raw.settings === 'object' && Object.keys(raw.settings).length) {
        applySiteSettings(raw.settings, true);
      }
      return true;
    } catch {
      return false;
    }
  }

  function parseHexRgb(hex) {
    const clean = String(hex || '').trim().replace('#', '');
    if (/^[0-9a-f]{3}$/i.test(clean)) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    if (/^[0-9a-f]{6}$/i.test(clean)) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ];
    }
    return null;
  }

  function isReadableOnDarkBg(hex) {
    const rgb = parseHexRgb(hex);
    if (!rgb) return true;
    const toLin = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * toLin(rgb[0]) + 0.7152 * toLin(rgb[1]) + 0.0722 * toLin(rgb[2]);
    return lum >= 0.2;
  }

  function isReadableOnLightBg(hex) {
    const rgb = parseHexRgb(hex);
    if (!rgb) return true;
    const toLin = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const lum = 0.2126 * toLin(rgb[0]) + 0.7152 * toLin(rgb[1]) + 0.0722 * toLin(rgb[2]);
    return lum <= 0.38;
  }

  function refreshLucideIcons(rootEl = document) {
    try {
      const scope = rootEl && typeof rootEl.querySelector === 'function' ? rootEl : document;
      if (!scope.querySelector('[data-lucide]')) return;
      if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
      }
    } catch {
      // ignore
    }
  }

  const EMOJI_CATEGORIES = {
    faces: [
      '😀', '😃', '😄', '😁', '😆', '🥹', '😂', '🤣', '😊', '😇', '🙂', '😉',
      '😍', '🥰', '😘', '😋', '😎', '🤩', '🥳', '😏', '😒', '😔', '😭', '😤',
      '😡', '🤯', '😳', '🥺', '🤔', '🤭', '🤫', '😴', '🤗', '🤝', '👏', '🙏'
    ],
    hearts: [
      '❤️', '🩷', '🧡', '💛', '💚', '💙', '🩵', '💜', '🤎', '🖤', '🩶', '🤍',
      '❤️‍🔥', '❤️‍🩹', '💔', '❣️', '💕', '💞', '💓', '💗', '💖', '💘', '💝', '🫶',
      '🌹', '🥀', '🌺', '🌸', '💐', '🌷', '🌻', '🌼'
    ],
    arabic_stickers: [
      '🕌 السلام عليكم',
      '🌹 أهلاً وسهلاً',
      '✨ منورين المكان',
      '☀️ صباح الخير',
      '🌙 مساء النور',
      '👑 تسلم يا غالي',
      '🔥 كفو والله',
      '💯 صح لسانك',
      '❤️ الله يسعدك',
      '🤝 حياك الله',
      '🎉 ألف مبروك',
      '☕ تفضلوا قهوة'
    ]
  };

  const ANIMATED_STICKERS = [
    {
      id: 'crown_king',
      glyph: '👑',
      label: 'تاج ملكي',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><defs><linearGradient id="stkCr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path fill="url(#stkCr)" stroke="#78350f" stroke-width="1.4" d="M5 27h26l-2.5-14-6.5 6L18 8l-4 11-6.5-6L5 27zm2 3h22v2.4H7z"/><circle cx="18" cy="6.8" r="2.2" fill="#e11d48"/><circle cx="6.8" cy="11.5" r="1.8" fill="#0ea5e9"/><circle cx="29.2" cy="11.5" r="1.8" fill="#0ea5e9"/></svg>'
    },
    {
      id: 'heart_fire',
      glyph: '❤️‍🔥',
      label: 'قلب متوهج',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><defs><linearGradient id="stkHr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb7185"/><stop offset="60%" stop-color="#e11d48"/><stop offset="100%" stop-color="#9f1239"/></linearGradient></defs><path fill="url(#stkHr)" stroke="#881337" stroke-width="1.2" d="M18 31.5S5.5 23.8 4 14.4C2.9 8.2 7.5 4.2 12.6 4.6c2.6.2 4.4 1.8 5.4 3.6 1-1.8 2.8-3.4 5.4-3.6 5.1-.4 9.7 3.6 8.6 9.8-1.5 9.4-14 17.1-14 17.1z"/><path fill="#fde047" opacity="0.88" d="M18 11c1.8 2.6 2.8 4.4 2.4 6.6 1.4-.6 2.4-2 2.4-3.8 2 1.8 2.5 4.8.8 7-1.4 2-4.2 2.8-6.4 2-2.6-.9-3.9-4-2.5-6.6 1-1.8 2.2-3 3.3-5.2z"/></svg>'
    },
    {
      id: 'diamond_vip',
      glyph: '💎',
      label: 'ألماس VIP',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><defs><linearGradient id="stkDm" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e0f2fe"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient></defs><path fill="url(#stkDm)" stroke="#1e3a8a" stroke-width="1.3" d="M9.5 6h17l6 8.5L18 31.5 3.5 14.5 9.5 6z"/><path fill="rgba(255,255,255,0.55)" d="M9.5 6 13 14.5 18 6zm8.5 0-5 8.5h10z"/></svg>'
    },
    {
      id: 'trophy_win',
      glyph: '🏆',
      label: 'كأس الفوز',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><defs><linearGradient id="stkTr" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fef08a"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/></linearGradient></defs><path fill="url(#stkTr)" stroke="#78350f" stroke-width="1.3" d="M10 6h16v9c0 4.4-3.6 8-8 8s-8-3.6-8-8V6zm-5 2h5v5c-2.8 0-5-2.2-5-5zm26 0h-5v5c2.8 0 5-2.2 5-5zm-15 15h4v4.5h5.5V31h-15v-3.5H16V23z"/></svg>'
    },
    {
      id: 'rose_gift',
      glyph: '🌹',
      label: 'وردة فاخرة',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#16a34a" d="M17 18h2v13h-2z"/><path fill="#22c55e" d="M18 24c3-2 6.5-1.5 7.5 1-3 .8-6 0-7.5-1zm0 3c-3-2-6.5-1.5-7.5 1 3 .8 6 0 7.5-1z"/><circle cx="18" cy="13" r="6.8" fill="#e11d48" stroke="#9f1239" stroke-width="1.2"/><path fill="#fb7185" d="M14 11c1.8-2 6-2 7.8 0-1.4 1.6-6.2 1.6-7.8 0z"/></svg>'
    },
    {
      id: 'rocket_boom',
      glyph: '🚀',
      label: 'انطلاق',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#ef4444" d="M18 4c4.5 4.2 6.5 9.8 6.2 16l-6.2 3-6.2-3C11.5 13.8 13.5 8.2 18 4z"/><path fill="#f8fafc" stroke="#1e293b" stroke-width="1.2" d="M18 5c3.5 4 5 8.8 4.8 14H13.2C13 13.8 14.5 9 18 5z"/><circle cx="18" cy="13" r="2.6" fill="#38bdf8"/><path fill="#f59e0b" d="M14.5 22h7l-3.5 9z"/></svg>'
    },
    {
      id: 'fire_hot',
      glyph: '🔥',
      label: 'حماس',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#ef4444" d="M19 4c2.8 5.2-.5 8.2 2.4 11.8 1.2-1.8 2.2-3.4 2.4-5.4 4.2 3 6.2 7.4 6.2 11.8a12 12 0 1 1-24 0c0-5.6 4-11.2 13-18.2z"/><path fill="#fde047" d="M18.2 16c2.6 2.8 3.8 5 3.8 7.8a4.2 4.2 0 1 1-8.4 0c0-2.6 1.4-5 4.6-7.8z"/></svg>'
    },
    {
      id: 'sparkle_star',
      glyph: '✨',
      label: 'نجمة لامعة',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#facc15" stroke="#b45309" stroke-width="1.2" d="M18 3.5l4.2 8.8 9.7 1.4-7 6.8 1.7 9.6-8.6-4.6-8.6 4.6 1.7-9.6-7-6.8 9.7-1.4z"/></svg>'
    },
    {
      id: 'party_pop',
      glyph: '🥳',
      label: 'احتفال',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#f59e0b" stroke="#92400e" stroke-width="1.2" d="M7 29l7-18 11 11z"/><circle cx="24" cy="9" r="2.2" fill="#ec4899"/><circle cx="29" cy="14" r="2" fill="#38bdf8"/><circle cx="18" cy="6" r="2" fill="#22c55e"/><circle cx="28" cy="23" r="2" fill="#a855f7"/></svg>'
    },
    {
      id: 'clap_bravo',
      glyph: '👏',
      label: 'تصفيق حار',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><circle cx="18" cy="18" r="13.5" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/><path fill="#d97706" d="M12.5 22.5l5-9 3.5 2-4.5 9.2c-1.4 1.2-3.4.4-4-.2zm5.5 2l5.2-9.5 3.2 1.8-4.8 9.4c-1.2 1-3 .5-3.6-.7z"/></svg>'
    },
    {
      id: 'kiss_love',
      glyph: '😘',
      label: 'محبة وتقدير',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><circle cx="18" cy="18" r="13" fill="#fde047" stroke="#ca8a04" stroke-width="1.2"/><circle cx="13.5" cy="14.5" r="1.8" fill="#1e293b"/><path fill="none" stroke="#1e293b" stroke-width="1.8" stroke-linecap="round" d="M20 14.5c1.2-1 2.8-1 4 0"/><path fill="#e11d48" d="M26 20c1.4-1.8 4.4-1 4.4 1.3 0 2.2-4.4 4.7-4.4 4.7s-4.4-2.5-4.4-4.7c0-2.3 3-3.1 4.4-1.3z"/></svg>'
    },
    {
      id: 'butterfly',
      glyph: '🦋',
      label: 'فراشة ملونة',
      svg: '<svg viewBox="0 0 36 36" class="stk-svg-art"><path fill="#38bdf8" stroke="#0284c7" stroke-width="1.1" d="M17 17C12 9 5 8 5 14c0 4 4 7 12 6zm2 0c5-8 12-9 12-3 0 4-4 7-12 6z"/><path fill="#a855f7" stroke="#6b21a8" stroke-width="1.1" d="M17 20c-6 1-10 5-7 9 2.5 3 6 .5 7-9zm2 0c6 1 10 5 7 9-2.5 3-6 .5-7-9z"/><rect x="17" y="10" width="2" height="17" rx="1" fill="#0f172a"/></svg>'
    }
  ];

  const NAME_COLOR_SWATCHES = [
    '#0f172a', '#1e293b', '#f8fafc', '#e2e8f0', '#fbbf24', '#f59e0b', '#fb7185',
    '#f43f5e', '#ef4444', '#fb923c', '#facc15', '#16a34a', '#2dd4bf',
    '#0284c7', '#38bdf8', '#60a5fa', '#7c3aed', '#c084fc'
  ];

  const RANK_ICON_PRESETS = [
    '👑', '💎', '⭐', '🏆', '🛡️', '🦅', '⚜️', '🌟',
    '✨', '🎖️', '💠', '💫', '🔱', '🏅', '🪄', '💍'
  ];

  const RANK_BADGE_STYLES = [
    { id: 'gold_crown', label: 'تاج ذهبي ملكي', iconClass: 'fa-solid fa-crown' },
    { id: 'crown_royal', label: 'تاج السيادة المرصع', iconClass: 'fa-solid fa-crown' },
    { id: 'ruby_crown', label: 'تاج الياقوت الأحمر', iconClass: 'fa-solid fa-crown' },
    { id: 'silver_crown', label: 'تاج فضي ملكي', iconClass: 'fa-solid fa-crown' },
    { id: 'royal_trophy', label: 'كأس البطولة الذهبي', iconClass: 'fa-solid fa-trophy' },
    { id: 'diamond_trophy', label: 'كأس الماس السماوي', iconClass: 'fa-solid fa-trophy' },
    { id: 'emerald_trophy', label: 'كأس الزمرد الفاخر', iconClass: 'fa-solid fa-trophy' },
    { id: 'gold_star', label: 'نجمة ذهبية متلألئة', iconClass: 'fa-solid fa-star' },
    { id: 'sapphire_star', label: 'نجمة الياقوت الأزرق', iconClass: 'fa-solid fa-star' },
    { id: 'royal_shield', label: 'درع ملكي', iconClass: 'fa-solid fa-shield-halved' },
    { id: 'silver_shield', label: 'درع فضي محصّن', iconClass: 'fa-solid fa-shield' },
    { id: 'diamond_gem', label: 'ماسة زرقاء براقة', iconClass: 'fa-solid fa-gem' },
    { id: 'vip_wings', label: 'أجنحة VIP ملكية', iconClass: 'fa-solid fa-feather-pointed' },
    { id: 'silver_wing', label: 'جناح فضي', iconClass: 'fa-solid fa-dove' },
    { id: 'gold_eagle', label: 'نسر ذهبي', iconClass: 'fa-solid fa-feather-pointed' },
    { id: 'neon_badge', label: 'شارة نيون متوهجة', iconClass: 'fa-solid fa-certificate' },
    { id: 'diamond_medal', label: 'وسام ماسي', iconClass: 'fa-solid fa-gem' }
  ];

  const BUILT_IN_RANK_SVGS = {
    gold_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#fbbf24" stroke="#78350f" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16a1 1 0 0 1 0 2H4a1 1 0 0 1 0-2z"/><circle cx="12" cy="4.2" r="1.5" fill="#e11d48"/><circle cx="4.4" cy="7.5" r="1.2" fill="#0ea5e9"/><circle cx="19.6" cy="7.5" r="1.2" fill="#0ea5e9"/></svg>',
    crown_royal: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#eab308" stroke="#713f12" stroke-width="1" d="M2.5 18.5h19L20 8l-4.8 4.2L12 4.5 8.8 12.2 4 8l-1.5 10.5zM4 20.5h16v1.8H4z"/><circle cx="12" cy="14" r="1.6" fill="#dc2626"/><circle cx="8" cy="14.5" r="1.1" fill="#38bdf8"/><circle cx="16" cy="14.5" r="1.1" fill="#38bdf8"/></svg>',
    ruby_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#f43f5e" stroke="#881337" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16v1.8H4z"/><circle cx="12" cy="4.2" r="1.5" fill="#fde047"/><circle cx="12" cy="14" r="1.6" fill="#fef08a"/></svg>',
    silver_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#cbd5e1" stroke="#334155" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16v1.8H4z"/><circle cx="12" cy="4.2" r="1.4" fill="#38bdf8"/></svg>',
    royal_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#fbbf24" stroke="#92400e" stroke-width="1" d="M7 4h10v6a5 5 0 0 1-10 0V4zm-3 1.5h3v3.5A3 3 0 0 1 4 6V5.5zm16 0h-3v3.5A3 3 0 0 0 20 6V5.5zM10.5 15h3v3h3.5v2H7v-2h3.5v-3z"/><circle cx="12" cy="8.2" r="1.5" fill="#dc2626"/></svg>',
    diamond_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#1e3a8a" stroke-width="1" d="M7 4h10v6a5 5 0 0 1-10 0V4zm-3 1.5h3v3.5A3 3 0 0 1 4 6V5.5zm16 0h-3v3.5A3 3 0 0 0 20 6V5.5zM10.5 15h3v3h3.5v2H7v-2h3.5v-3z"/><circle cx="12" cy="8.2" r="1.5" fill="#fef08a"/></svg>',
    emerald_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#10b981" stroke="#064e3b" stroke-width="1" d="M7 4h10v6a5 5 0 0 1-10 0V4zm-3 1.5h3v3.5A3 3 0 0 1 4 6V5.5zm16 0h-3v3.5A3 3 0 0 0 20 6V5.5zM10.5 15h3v3h3.5v2H7v-2h3.5v-3z"/><circle cx="12" cy="8.2" r="1.5" fill="#fde047"/></svg>',
    gold_star: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#facc15" stroke="#92400e" stroke-width="1.1" d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9z"/></svg>',
    sapphire_star: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#1e40af" stroke-width="1.1" d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9z"/></svg>',
    royal_shield: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#1e293b" stroke="#fbbf24" stroke-width="1.8" d="M12 2.5 4.5 5.6v6.2c0 4.9 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5 7.5-9.9V5.6L12 2.5z"/><path fill="#fbbf24" d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/></svg>',
    silver_shield: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#94a3b8" stroke="#1e293b" stroke-width="1.3" d="M12 2.5 4.5 5.6v6.2c0 4.9 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5 7.5-9.9V5.6L12 2.5z"/><path fill="#0ea5e9" d="M12 6.5l3 5.5-3 5.5-3-5.5z"/></svg>',
    diamond_gem: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#1e40af" stroke-width="1" d="M6.5 3.5h11l4 5.5L12 21 2.5 9l4-5.5z"/><path fill="rgba(255,255,255,0.45)" d="M6.5 3.5 9 9l3-5.5zm5.5 0L9 9h6z"/></svg>',
    diamond_medal: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#a855f7" stroke="#312e81" stroke-width="1" d="M7 3h10l4 5.5L12 21 3 8.5 7 3z"/><path fill="rgba(255,255,255,0.35)" d="M7 3l3 5.5 2-5.5z"/></svg>',
    vip_wings: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#fbbf24" stroke="#7c2d12" stroke-width="0.8" d="M2 7c4 0 6.5 2.5 8 5.5-2.5.8-5.5.2-7-2.2 1.2 2.5 3.8 4 6.5 4.2-2.2 1-4.5.7-6-.8.8 1.8 3.2 2.8 5.5 2.5L12 19l3-2.8c2.3.3 4.7-.7 5.5-2.5-1.5 1.5-3.8 1.8-6 .8 2.7-.2 5.3-1.7 6.5-4.2-1.5 2.4-4.5 3-7 2.2 1.5-3 4-5.5 8-5.5-4.5-.8-8 1-10 4.2C10 8 6.5 6.2 2 7z"/><circle cx="12" cy="11" r="2.2" fill="#facc15" stroke="#7c2d12" stroke-width="0.7"/></svg>',
    silver_wing: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#e2e8f0" stroke="#475569" stroke-width="0.9" d="M3 8c4.5 0 7.5 2.8 9 6-2.5.8-5.5.1-7-2 1.4 2.5 4 3.8 6.5 4-2.2 1-4.6.6-6-.8.9 1.8 3.4 2.7 5.8 2.3L12 19l8.5-7c-3.5-.3-6.5 1-8.5 3.3C10.5 10.5 7 7.7 3 8z"/></svg>',
    gold_eagle: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#fbbf24" stroke="#78350f" stroke-width="0.9" d="M12 4l2.2 3.2 7.3-1.7-3.5 5 2 3-5.2-1.2L12 20.5 9.2 12.3 4 13.5l2-3-3.5-5 7.3 1.7z"/></svg>',
    neon_badge: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#ec4899" stroke="#ffffff" stroke-width="0.9" d="M12 2l2.3 2.7 3.5-.5.8 3.4 3.2 1.5-1.3 3.3 1.3 3.3-3.2 1.5-.8 3.4-3.5-.5L12 22l-2.3-2.7-3.5.5-.8-3.4-3.2-1.5 1.3-3.3-1.3-3.3 3.2-1.5.8-3.4 3.5.5z"/><path fill="#ffffff" d="M12 7.5l1.3 2.9 3.1.4-2.2 2.2.5 3.1-2.7-1.5-2.7 1.5.5-3.1-2.2-2.2 3.1-.4z"/></svg>'
  };

  const FRAME_ORNAMENT_SVGS = {
    kings_crown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fbbf24" stroke="#78350f" stroke-width="1" d="M3 18h18l-1.5-9-4.5 4L12 5l-3 8-4.5-4L3 18z"/><circle cx="12" cy="4.3" r="1.4" fill="#ef4444"/></svg>',
    fire_gold: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fb923c" stroke="#fef08a" stroke-width="1" d="M12.5 2c1.5 3.5-.5 5.5 1.5 8 .8-1.4 1.5-2.3 1.7-3.6 2.8 2 4.3 4.8 4.3 7.8a8 8 0 1 1-16 0c0-3.8 2.6-7.6 8.5-12.2z"/></svg>',
    neon_rainbow: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5" fill="none" stroke="#ec4899" stroke-width="2.2" stroke-dasharray="6 3"/><path fill="#22d3ee" d="M12 4l1.5 3.5L17 9l-3.5 1.5L12 14l-1.5-3.5L7 9l3.5-1.5z"/></svg>',
    lightning_bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#38bdf8" stroke="#ffffff" stroke-width="1.2" d="M13 2L4.5 13.5H11L9.5 22 19.5 10.5H13z"/></svg>',
    royal_wings: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fbbf24" stroke="#78350f" stroke-width="0.9" d="M2 8c4 0 6.5 2.5 8 5.5-2.5.8-5.5.2-7-2.2 1.2 2.5 3.8 4 6.5 4.2L12 19l2.5-3.5c2.7-.2 5.3-1.7 6.5-4.2-1.5 2.4-4.5 3-7 2.2C15.5 10.5 18 8 22 8c-4.5-.8-8 1-10 4.2C10 9 6.5 7.2 2 8z"/></svg>',
    hearts_roses: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.1" d="M12 20.5s-7-4.4-9-8.8C1.5 8.4 3.7 4.8 7.3 4.8c2 0 3.7 1.1 4.7 2.7 1-1.6 2.7-2.7 4.7-2.7 3.6 0 5.8 3.6 4.3 6.9-2 4.4-9 8.8-9 8.8z"/></svg>',
    royal_flowers: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#f472b6" stroke="#fdf2f8" stroke-width="0.8"><circle cx="12" cy="6.5" r="3.2"/><circle cx="17.2" cy="10.2" r="3.2"/><circle cx="15.2" cy="16.2" r="3.2"/><circle cx="8.8" cy="16.2" r="3.2"/><circle cx="6.8" cy="10.2" r="3.2"/></g><circle cx="12" cy="11.8" r="2.6" fill="#fde047"/></svg>',
    diamond_ring: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.1" d="M6.5 3.5h11l4 5.5L12 21 2.5 9l4-5.5z"/><path fill="rgba(255,255,255,0.55)" d="M6.5 3.5 9 9l3-5.5zm5.5 0L9 9h6z"/></svg>',
    fire_dragon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ef4444" stroke="#fef08a" stroke-width="1" d="M12 2c2.5 2.5 5 5 5 8.5 0 1.4-.4 2.6-1 3.6 1.5-.8 2.5-2.3 2.7-4 1.6 1.7 2.3 3.9 2.3 6.1A9 9 0 1 1 5.6 9.8c.5 1.8 1.8 3 3.2 3.8C7.6 10.6 8.8 6 12 2z"/><path fill="#fbbf24" d="M12 10.5c1.8 2 2.5 3.5 2.5 5.2a2.5 2.5 0 0 1-5 0c0-1.7.7-3.2 2.5-5.2z"/></svg>',
    celestial_halo: '<svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="8" rx="8" ry="3" fill="none" stroke="#fde047" stroke-width="2"/><path fill="#a855f7" stroke="#e0e7ff" stroke-width="0.9" d="M12 11l1.6 3.5L17 16l-3.4 1.5L12 21l-1.6-3.5L7 16l3.4-1.5z"/></svg>'
  };

  const CLEAN_RADIO_STATIONS_V3 = [
    {
      id: 'quran_live',
      name: 'إذاعة القرآن الكريم المباشرة',
      genre: 'تلاوات عطرة على مدار الساعة',
      streamUrl: 'https://stream.radiojar.com/0tpy1h0kxtzuv'
    },
    {
      id: 'quran_tarateel',
      name: 'إذاعة تراتيل القرآن الكريم',
      genre: 'تلاوات خاشعة 24 ساعة',
      streamUrl: 'https://backup.qurango.net/radio/tarateel'
    },
    {
      id: 'aljazeera_news',
      name: 'إذاعة الجزيرة الإخبارية',
      genre: 'أخبار عالمية وعربية',
      streamUrl: 'https://live-hls-audio-web-aja.getaj.net/AJA/index.m3u8'
    },
    {
      id: 'monte_carlo_doualiya',
      name: 'إذاعة مونت كارلو الدولية',
      genre: 'أخبار عالمية ويمنية',
      streamUrl: 'https://montecarlodoualiya128k.ice.infomaniak.ch/mc-doualiya.mp3'
    },
    {
      id: 'rotana_arabic_hits',
      name: 'إذاعة الأغاني العربية المباشرة - روتانا',
      genre: 'طرب وأغاني عربية وخليجية',
      streamUrl: 'https://stream.radiojar.com/8s5u5tpdtwzuv'
    },
    {
      id: 'nogoum_fm',
      name: 'إذاعة نجوم FM',
      genre: 'أغاني عربية وخليجية منوعة',
      streamUrl: 'https://audio.nrpstream.com/listen/nogoumfm/radio.mp3'
    },
    {
      id: 'live_sports_radio',
      name: 'إذاعة الرياضة المباشرة',
      genre: 'أخبار الرياضة والمباريات',
      streamUrl: 'https://stream.zeno.fm/f3wvbbqmdg8uv'
    }
  ];

  const DEFAULT_RADIO_STATIONS = CLEAN_RADIO_STATIONS_V3;

  function normalizeRadioUrlKey(url) {
    return String(url || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  function sanitizeRadioStationsList(rawStations) {
    if (!Array.isArray(rawStations)) return [];
    const out = [];
    const seenUrls = new Set();
    rawStations.forEach((st, idx) => {
      const name = String(st?.name || '').trim().slice(0, 120);
      const genre = String(st?.genre || '').trim().slice(0, 80) || 'بث مباشر';
      const streamUrl = String(st?.streamUrl || '').trim().slice(0, 500);
      const urlKey = normalizeRadioUrlKey(streamUrl);
      if (!name || !/^https?:\/\/[^\s"'<>]+$/i.test(streamUrl) || seenUrls.has(urlKey)) return;
      seenUrls.add(urlKey);
      out.push({
        id: String(st?.id || `radio_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || `radio_${idx}`,
        name,
        genre,
        streamUrl
      });
    });
    return out;
  }

  function isLegacyUncleanedRadioList(rawStations) {
    if (!Array.isArray(rawStations) || !rawStations.length) return true;
    return rawStations.some((st) => {
      const u = normalizeRadioUrlKey(st?.streamUrl);
      const id = String(st?.id || '').trim().toLowerCase();
      return (
        u.includes('n0e.radiojar.com/8s5u5tpdtwzuv') ||
        u.includes('n0a.radiojar.com/0tpy1h0kxtzuv') ||
        u.includes('n09.radiojar.com/4wqre23fytzuv') ||
        u.includes('streams.fluxfm.de/chillhop') ||
        (id === 'ufm_sports' && u.includes('0tpy1h0kxtzuv'))
      );
    });
  }

  const ICE_CONFIG = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  const state = {
    deviceId: getOrCreateDeviceId(),
    fingerprint: getClientFingerprint(),
    token: localStorage.getItem(TOKEN_KEY) || readSessionCookie() || '',
    sessionId: localStorage.getItem(SESSION_ID_KEY) || '',
    user: null,
    settings: {},
    ranks: [],
    emojis: [],
    rooms: [],
    currentRoom: null,
    editingTargetRoom: null,
    returnToCustomizeFromPreview: false,
    isRoomManager: false,
    canStyleRoom: false,
    messages: [],
    mics: [],
    roomUsers: [],
    onlineUsers: [],
    persistentMembers: [],
    news: [],
    giftsCatalog: [],
    shopItems: { frames: [], nameplates: [], shines: [], profileBackgrounds: [], rankBadgeStyles: [], musicPresets: [], radioStations: DEFAULT_RADIO_STATIONS },
    social: { friends: [], privateMessages: [], wallPosts: [], notifications: [], unreadNotifCount: 0, myGifts: { received: [], sent: [] } },
    firebaseWebConfig: null,
    adminScriptLoadedToken: '',
    realtimeActive: false,
    adminNoticeMode: false,
    mentionedUserId: null,
    mentionedUserName: '',
    ytLocalMuted: localStorage.getItem('asil_mute_yt') === '1',
    listenerYtMuted: localStorage.getItem('asil_mute_yt') === '1',
    listenerMicsMuted: localStorage.getItem('asil_mute_mics') === '1',
    ytBarOpen: false,
    ytSearchTimer: null,
    ytForceVideo: false,
    ytMicPaused: false,
    ytLocalClosedVideoId: '',
    lastRoyalEntranceShownAt: 0,
    lastRankEntranceShownAt: 0,
    lastDiceRollAt: 0,
    diceCooldownTimer: null,
    roomGoldenDice: {},
    diceRollTracks: new Map(),
    _diceCoinsFloor: null,
    _suppressDiceAnimForBatch: false,
    quizBotState: { active: false, hintSent: false, enabledSetting: true },
    activeCustomizeTab: 'info',
    pendingAvatarDataUrl: undefined,
    pendingCoverDataUrl: undefined,
    pendingAvatarBlob: null,
    pendingCoverBlob: null,
    activeChatYtCardEl: null,
    chatYtSearchTimer: null,
    nameStyleMode: 'solid',
    activeNameStyleTab: 'color',
    activeLeaderboardTab: 'rich',
    activeAdminTab: 'ranks_matrix',
    activeAdminSubTab: {},
    activeEmojiTab: 'faces',
    giftTarget: null,
    adminOverview: null,
    editingRankKey: null,
    editingRoomId: null,
    editingQuizQuestionId: null,
    lastRoomMsgTs: 0,
    wasDisconnected: false,
    soundMuted: localStorage.getItem(SOUND_MUTE_KEY) === '1' || localStorage.getItem(SOUND_VOL_KEY) === '0',
    soundVolume: (() => {
      if (localStorage.getItem(SOUND_MUTE_KEY) === '1') return 0;
      const rawVol = localStorage.getItem(SOUND_VOL_KEY);
      if (rawVol !== null && rawVol !== '') {
        const n = Math.round(Number(rawVol));
        if (Number.isFinite(n)) return Math.max(0, Math.min(10, n));
      }
      return 8;
    })(),
    profileAudioEl: null,
    profileSynthTimer: null,
    activeMusicRef: '',
    radioAudioEl: null,
    radioHlsInstance: null,
    radioPlaySeq: 0,
    radioPausedForProfile: false,
    radioStationIdBeforeProfile: '',
    radioCleanedV3: null,
    radioServerSyncedV3: false,
    radioSynthTimer: null,
    selectedRadioId: DEFAULT_RADIO_STATIONS[0].id,
    radioPlaying: false,
    // WebRTC Voice Mics
    localStream: null,
    isSelfMicMuted: false,
    micPeers: new Map(), // remoteKey -> RTCPeerConnection
    micPendingIce: new Map(), // remoteKey -> RTCIceCandidateInit[]
    micOfferInFlight: new Map(), // remoteKey -> ts
    audioUnlocked: false,
    mediaRecorder: null,
    recordedChunks: [],
    isRecordingAudio: false,
    typingTimeout: null,
    micsCollapsed: true,
    olderHistoryLoading: false,
    olderHistoryHasMore: false,
    olderHistoryLoadedCount: 0,
    lastOlderHistoryFetchAt: 0,
    oldestHistoryCursorKey: '',
    deepLinkHandled: false,
    activeSlideDrawer: null,
    activeSlidePmTarget: null,
    activeOwnerSubTab: 'surveillance',
    ownerSuite: null,
    deferredInstallPrompt: earlyDeferredInstallPrompt,
    activeStoreTab: 'store',
    rankPickerTarget: null,
    typingUsers: new Map(),
    typingPruneTimer: null,
    micLevelBySlot: new Map(),
    micAnalysers: new Map(),
    micWaveRaf: null,
    micLastEmitTs: 0,
    userNightPref: localStorage.getItem('chat_night_atmos_pref') || 'follow',
    cinematicTimer: null,
    activeMute: null,
    muteTimer: null,
    ownerModAlertTimer: null,
    guestRegisterReturnToChat: false,
    returnToCustomizeFromGuestReg: false,
    replyTo: null,
    dismissedWelcomeBarKey: '',
    pendingResetMsgStyle: false,
    customizeInitialMsgStyle: null,
    simpleMode: localStorage.getItem(SIMPLE_MODE_KEY) === '1',
    showQuizPoints: localStorage.getItem(QUIZ_POINTS_VISIBLE_KEY) !== '0',
    presenceStatus: ['online', 'busy', 'away'].includes(localStorage.getItem(PRESENCE_STATUS_KEY) || '')
      ? localStorage.getItem(PRESENCE_STATUS_KEY)
      : 'online',
    cfpTarget: 'name',
    cfpColorTab: 'color',
    cfpDraft: null,
    externalLinkFilter: {
      blockAllExternal: false,
      blockedDomains: []
    },
    emojiSectionNames: {
      faces: '',
      hearts: '',
      arabic_stickers: '',
      animated: '',
      custom: ''
    },
    rolePermissions: {},
    roleCeilings: {},
    roleMaxMsgLengths: {},
    roomIconsById: {},
    ownerProfileIntro: {
      enabled: false,
      mediaUrl: '',
      updatedAt: 0,
      loaded: false
    },
    quizExchangeRate: 10,
    pmDraftByPartner: {}
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, isError = false) {
    const box = $('toastContainer');
    if (!box) return;
    const el = document.createElement('div');
    el.className = `toast-item${isError ? ' error' : ''}`;
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => {
      el.classList.add('toast-leaving');
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  function showCompactPmAlertCard(pm) {
    if (!pm || pm.from_key === state.user?.key) return;
    const container = $('pmCompactToastContainer');
    if (!container) {
      showToast(`✉️ ${pm.from_name || 'رسالة خاصة'}: ${pm.content || ''}`);
      return;
    }
    while (container.children.length >= 3) {
      container.firstElementChild?.remove();
    }
    const card = document.createElement('div');
    card.className = 'pm-compact-card';
    card.setAttribute('role', 'button');
    card.setAttribute('tabindex', '0');
    const senderName = String(pm.from_name || 'عضو').trim();
    const msgContent = String(pm.content || '').trim();
    card.innerHTML = `
      <div class="pm-compact-icon"><i class="fa-solid fa-envelope"></i></div>
      <div class="pm-compact-body">
        <div class="pm-compact-header">
          <span class="pm-compact-sender">${escapeHtml(senderName)}</span>
          <span class="pm-compact-hint">اضغط للرد</span>
        </div>
        <div class="pm-compact-msg">${escapeHtml(msgContent)}</div>
      </div>
      <button type="button" class="pm-compact-close" title="إغلاق" aria-label="إغلاق التنبيه"><i class="fa-solid fa-xmark"></i></button>
    `;
    const dismiss = () => {
      if (!card.isConnected) return;
      card.classList.add('is-leaving');
      setTimeout(() => card.remove(), 190);
    };
    const openThread = () => {
      dismiss();
      openSlideSheetDrawer('pm', { key: pm.from_key, name: senderName });
    };
    card.querySelector('.pm-compact-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      dismiss();
    });
    card.addEventListener('click', openThread);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openThread();
      }
    });
    container.appendChild(card);
    setTimeout(dismiss, 7200);
  }

  function dispatchWebPush(title, body) {
    try {
      if (!document.hidden) return;
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      new Notification(String(title || 'شات العرب الاصيل'), {
        body: String(body || '').slice(0, 140),
        icon: DEFAULT_ROOM_SVG,
        tag: 'arabic-chat-alert'
      });
    } catch {
      // ignore notification error
    }
  }

  async function requestWebPushPermission() {
    if (typeof Notification === 'undefined') {
      showToast('متصفحك لا يدعم إشعارات الدفع (Web Push).', true);
      return false;
    }
    if (Notification.permission === 'granted') {
      showToast('إشعارات المتصفح مفعّلة بالفعل!');
      return true;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        showToast('تم تفعيل إشعارات المتصفح عند الخلفية بنجاح!');
        return true;
      }
      showToast('لم يتم منح إذن الإشعارات من المتصفح.', true);
      return false;
    } catch {
      showToast('تعذر طلب إذن الإشعارات.', true);
      return false;
    }
  }

  let sharedSoundAudioCtx = null;
  const soundBufferCache = new Map(); // url -> { status: 'loading'|'ready'|'error', buffer: AudioBuffer|null, promise: Promise<void>|null }
  const htmlAudioPool = new Map(); // url -> HTMLAudioElement
  const recentSoundDedupMap = new Map(); // dedupKey -> ts
  const lastSoundKindAt = new Map(); // kind -> ts

  function ensureSharedSoundContext() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      if (!sharedSoundAudioCtx || sharedSoundAudioCtx.state === 'closed') {
        sharedSoundAudioCtx = new AudioCtx();
      }
      return sharedSoundAudioCtx;
    } catch {
      return null;
    }
  }

  function unlockSharedSoundContext() {
    const ctx = ensureSharedSoundContext();
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      // ignore unlock error
    }
  }

  function preloadCustomSoundUrl(rawUrl) {
    const url = String(rawUrl || '').trim();
    if (!url) return;
    if (!htmlAudioPool.has(url)) {
      try {
        const a = new Audio();
        a.preload = 'auto';
        a.playsInline = true;
        a.setAttribute('playsinline', '');
        a.muted = false;
        a.src = url;
        if (typeof a.load === 'function') a.load();
        htmlAudioPool.set(url, a);
      } catch {
        // ignore HTMLAudioElement creation failure
      }
    }
    const existing = soundBufferCache.get(url);
    if (existing && (existing.status === 'ready' || existing.status === 'loading')) return;
    const ctx = ensureSharedSoundContext();
    if (!ctx || typeof fetch !== 'function') return;
    const rec = { status: 'loading', buffer: null, promise: null };
    rec.promise = fetch(url, { cache: 'force-cache' })
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('HTTP ' + res.status))))
      .then((arrBuf) => ctx.decodeAudioData(arrBuf))
      .then((decoded) => {
        rec.status = 'ready';
        rec.buffer = decoded;
      })
      .catch(() => {
        rec.status = 'error';
      });
    soundBufferCache.set(url, rec);
  }

  function preloadCustomSounds(effectsObj) {
    if (!effectsObj || typeof effectsObj !== 'object') return;
    const activeUrls = new Set();
    for (const val of Object.values(effectsObj)) {
      const u = String(val || '').trim();
      if (u) {
        activeUrls.add(u);
        preloadCustomSoundUrl(u);
      }
    }
    for (const oldUrl of [...soundBufferCache.keys()]) {
      if (!activeUrls.has(oldUrl)) soundBufferCache.delete(oldUrl);
    }
    for (const oldUrl of [...htmlAudioPool.keys()]) {
      if (!activeUrls.has(oldUrl)) htmlAudioPool.delete(oldUrl);
    }
  }

  function readEffectiveSoundVolume(opts = {}) {
    if (opts.overrideVolume !== undefined && opts.overrideVolume !== null) {
      return Math.max(0, Math.min(10, Math.round(Number(opts.overrideVolume) || 0)));
    }
    if (!opts.ignoreMute && (state.soundMuted || localStorage.getItem(SOUND_MUTE_KEY) === '1')) {
      return 0;
    }
    const storedVol = localStorage.getItem(SOUND_VOL_KEY);
    if (storedVol !== null && storedVol !== '') {
      const n = Math.round(Number(storedVol));
      if (Number.isFinite(n)) return Math.max(0, Math.min(10, n));
    }
    if (Number.isFinite(Number(state.settings?.sound_default_volume))) {
      return Math.max(0, Math.min(10, Math.round(Number(state.settings.sound_default_volume))));
    }
    return Math.max(0, Math.min(10, Math.round(Number(state.soundVolume ?? 8))));
  }

  function syncMemberSoundVolumeUI() {
    const vol = state.soundMuted ? 0 : Math.max(0, Math.min(10, Math.round(Number(state.soundVolume ?? 8))));
    if ($('custMuteSoundsToggle')) {
      $('custMuteSoundsToggle').checked = Boolean(state.soundMuted || vol === 0);
    }
    if ($('custSoundVolumeRange')) {
      $('custSoundVolumeRange').value = String(vol);
    }
    if ($('custSoundVolumeVal')) {
      $('custSoundVolumeVal').textContent = vol === 0 ? 'صامت (0)' : `${vol} / 10`;
    }
  }

  function setMemberSoundVolume(vol, opts = {}) {
    const clamped = Math.max(0, Math.min(10, Math.round(Number(vol) || 0)));
    state.soundVolume = clamped;
    state.soundMuted = clamped === 0;
    if (opts.persist !== false) {
      localStorage.setItem(SOUND_VOL_KEY, String(clamped));
      localStorage.setItem(SOUND_MUTE_KEY, clamped === 0 ? '1' : '0');
    }
    syncMemberSoundVolumeUI();
    if (opts.showToastMsg) {
      showToast(clamped === 0 ? 'تم كتم أصوات التنبيهات (0).' : `تم ضبط مستوى الصوت على ${clamped} / 10.`);
    }
  }

  function playSynthNotificationTone(kind, volLevel) {
    try {
      const ctx = ensureSharedSoundContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const gainScalar = Math.min(1, Math.pow(volLevel / 10, 1.35));
      const peak = Math.max(0.015, gainScalar * (kind === 'mention' || kind === 'sanction' || kind === 'quiz_win' ? 0.22 : 0.16));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      let duration = 0.34;

      if (kind === 'gift') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        duration = 0.38;
      } else if (kind === 'admin_notice' || kind === 'broadcast') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(739.99, now + 0.11);
        osc.frequency.setValueAtTime(880.0, now + 0.22);
        duration = 0.44;
      } else if (kind === 'mention') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(783.99, now);
        osc.frequency.setValueAtTime(1046.5, now + 0.08);
        osc.frequency.setValueAtTime(1174.66, now + 0.16);
        duration = 0.36;
      } else if (kind === 'pm') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now);
        osc.frequency.setValueAtTime(880.0, now + 0.09);
        duration = 0.32;
      } else if (kind === 'room_msg') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.09);
        duration = 0.18;
      } else if (kind === 'sanction') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(349.23, now);
        osc.frequency.setValueAtTime(261.63, now + 0.12);
        osc.frequency.setValueAtTime(196.0, now + 0.24);
        duration = 0.45;
      } else if (kind === 'news_wall') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(698.46, now);
        osc.frequency.setValueAtTime(932.33, now + 0.1);
        duration = 0.32;
      } else if (kind === 'quiz_win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        osc.frequency.setValueAtTime(783.99, now + 0.16);
        osc.frequency.setValueAtTime(1046.5, now + 0.24);
        duration = 0.46;
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.setValueAtTime(880, now + 0.08);
        duration = 0.32;
      }

      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore audio context block
    }
  }

  function playDiceWinChime(dedupKey = '') {
    const volLevel = readEffectiveSoundVolume();
    if (volLevel <= 0) return;
    if (dedupKey) {
      const dk = `dice_win:${String(dedupKey)}`;
      const nowMs = Date.now();
      const prevTs = recentSoundDedupMap.get(dk) || 0;
      if (nowMs - prevTs < 4000) return;
      recentSoundDedupMap.set(dk, nowMs);
    }
    try {
      const ctx = ensureSharedSoundContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const gainScalar = Math.min(1, Math.pow(volLevel / 10, 1.35));
      const peak = Math.max(0.02, gainScalar * 0.18);
      const notes = [
        { freq: 523.25, start: 0.0, dur: 0.14, type: 'triangle' },
        { freq: 659.25, start: 0.07, dur: 0.14, type: 'triangle' },
        { freq: 783.99, start: 0.14, dur: 0.16, type: 'triangle' },
        { freq: 1046.5, start: 0.22, dur: 0.34, type: 'sine' }
      ];
      notes.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = n.type;
        osc.frequency.setValueAtTime(n.freq, now + n.start);
        gain.gain.setValueAtTime(0.0001, now + n.start);
        gain.gain.linearRampToValueAtTime(peak, now + n.start + 0.018);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + n.start);
        osc.stop(now + n.start + n.dur + 0.02);
      });
    } catch {
      // ignore audio context block
    }
  }

  function playNotificationChime(rawKind = 'notif', opts = {}) {
    const kind = rawKind === 'broadcast' ? 'admin_notice' : String(rawKind || 'notif');
    const volLevel = readEffectiveSoundVolume(opts);
    if (volLevel <= 0) return;

    const nowMs = Date.now();
    if (opts.dedupKey) {
      const dk = String(opts.dedupKey);
      const prevTs = recentSoundDedupMap.get(dk) || 0;
      if (nowMs - prevTs < 4000) return;
      recentSoundDedupMap.set(dk, nowMs);
      if (recentSoundDedupMap.size > 150) {
        for (const [k, t] of recentSoundDedupMap.entries()) {
          if (nowMs - t > 10000) recentSoundDedupMap.delete(k);
        }
      }
    }

    if (!opts.ignoreMute) {
      const cooldown = kind === 'room_msg' ? 280 : 180;
      const lastKindTs = lastSoundKindAt.get(kind) || 0;
      if (nowMs - lastKindTs < cooldown) return;
      lastSoundKindAt.set(kind, nowMs);
    }

    const customUrl = opts.overrideUrl !== undefined
      ? String(opts.overrideUrl || '').trim()
      : String(state.settings?.sound_effects?.[kind] || '').trim();

    if (customUrl) {
      const gainScalar = Math.min(1, Math.pow(volLevel / 10, 1.35));
      const ctx = ensureSharedSoundContext();
      const cached = soundBufferCache.get(customUrl);
      if (ctx && cached?.status === 'ready' && cached.buffer) {
        try {
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          const src = ctx.createBufferSource();
          src.buffer = cached.buffer;
          const gainNode = ctx.createGain();
          gainNode.gain.setValueAtTime(gainScalar, ctx.currentTime);
          src.connect(gainNode);
          gainNode.connect(ctx.destination);
          src.start(0);
          return;
        } catch {
          // fallback below
        }
      }
      preloadCustomSoundUrl(customUrl);
      try {
        let aud = htmlAudioPool.get(customUrl);
        if (!aud || aud.error) {
          aud = new Audio(customUrl);
          aud.preload = 'auto';
          aud.playsInline = true;
          aud.setAttribute('playsinline', '');
          aud.muted = false;
          htmlAudioPool.set(customUrl, aud);
        }
        aud.volume = gainScalar;
        if (aud.readyState >= 1) {
          try { aud.currentTime = 0; } catch {}
        }
        const pr = aud.play();
        if (pr && typeof pr.catch === 'function') {
          pr.catch(() => {
            try {
              const freshAud = new Audio(customUrl);
              freshAud.playsInline = true;
              freshAud.volume = gainScalar;
              const pr2 = freshAud.play();
              if (pr2 && typeof pr2.catch === 'function') {
                pr2.catch(() => playSynthNotificationTone(kind, volLevel));
              }
            } catch {
              playSynthNotificationTone(kind, volLevel);
            }
          });
        }
        return;
      } catch {
        // fallback to synth below
      }
    }

    playSynthNotificationTone(kind, volLevel);
  }

  function syncMusicButtonIcons(playingRef = '') {
    const isPlaying = Boolean(playingRef);
    const html = isPlaying ? '<i class="fa-solid fa-stop"></i>' : '<i class="fa-solid fa-play"></i>';
    const previewBtn = $('custMusicPreviewBtn');
    if (previewBtn) previewBtn.innerHTML = isPlaying ? '<i class="fa-solid fa-stop"></i> إيقاف' : '<i class="fa-solid fa-play"></i> تشغيل';
    const quBtn = $('quMusicToggleBtn');
    if (quBtn) quBtn.innerHTML = html;
  }

  function canUseModerationUi(userObj = state.user) {
    if (!userObj || userObj.isGuest) return false;
    if (isExclusiveOwnerObj(userObj)) return true;
    return Boolean(
      hasPerm('ban') ||
      hasPerm('mute') ||
      hasPerm('kick') ||
      hasPerm('room_ban') ||
      hasPerm('clear_room') ||
      hasPerm('manage_rooms') ||
      hasPerm('set_rank') ||
      hasPerm('access_panel') ||
      state.isRoomManager ||
      state.canStyleRoom ||
      canManageSpecificRoom(state.currentRoom) ||
      (Array.isArray(state.rooms) && state.rooms.some((r) => canManageSpecificRoom(r)))
    );
  }

  function ensureModReasonModalMounted() {
    if (!canUseModerationUi()) {
      $('modReasonModal')?.remove();
      return null;
    }
    let overlay = $('modReasonModal');
    if (overlay) return overlay;
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="modReasonModal" class="mod-reason-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="modReasonTitle">
        <div class="mod-reason-card">
          <div class="mod-reason-head">
            <div class="mod-reason-title-wrap">
              <span id="modReasonIcon" class="mod-reason-icon"><i class="fa-solid fa-shield-halved"></i></span>
              <h3 id="modReasonTitle">إجراء إداري</h3>
            </div>
            <button type="button" id="modReasonCloseX" class="mod-reason-close-btn" title="إغلاق" aria-label="إغلاق">
              <i class="fa-solid fa-xmark"></i>
            </button>
          </div>
          <div id="modReasonTargetBox" class="mod-reason-target hidden"></div>
          <div id="modReasonDurationWrap" class="mod-reason-field hidden">
            <label for="modReasonDurationSelect"><i class="fa-regular fa-clock"></i> مدة الكتم</label>
            <select id="modReasonDurationSelect">
              <option value="5">5 دقائق</option>
              <option value="10">10 دقائق</option>
              <option value="15" selected>15 دقيقة</option>
              <option value="30">30 دقيقة</option>
              <option value="60">ساعة واحدة (60 دقيقة)</option>
              <option value="180">3 ساعات</option>
              <option value="1440">24 ساعة</option>
            </select>
          </div>
          <div id="modReasonBanTypeWrap" class="mod-reason-field hidden">
            <label for="modReasonBanTypeSelect"><i class="fa-solid fa-ban"></i> نوع الحظر الذكي</label>
            <select id="modReasonBanTypeSelect">
              <option value="device" selected>حظر الحساب + الجهاز والمتصفح (Smart Ban - موصى به)</option>
              <option value="account">حظر الحساب فقط</option>
              <option value="xban">إكس باند شامل (الحساب + الجهاز + IP)</option>
            </select>
          </div>
          <div class="mod-reason-field">
            <label for="modReasonInput"><i class="fa-solid fa-pen-to-square"></i> السبب (اختياري — يظهر في السجل والتنبيهات)</label>
            <div id="modReasonPresets" class="mod-reason-presets">
              <button type="button" class="mod-reason-preset-chip" data-reason="إزعاج وتكرار غير مرغوب">إزعاج وتكرار</button>
              <button type="button" class="mod-reason-preset-chip" data-reason="إساءة أو ألفاظ مخالفة">إساءة وألفاظ</button>
              <button type="button" class="mod-reason-preset-chip" data-reason="نشر روابط أو إعلانات">روابط وإعلانات</button>
              <button type="button" class="mod-reason-preset-chip" data-reason="مخالفة قوانين الغرفة">مخالفة القوانين</button>
            </div>
            <textarea id="modReasonInput" rows="2" maxlength="240" placeholder="اكتب سبب الإجراء الإداري هنا..."></textarea>
          </div>
          <div class="mod-reason-actions">
            <button type="button" id="modReasonConfirmBtn" class="mod-reason-confirm-btn">تأكيد التنفيذ</button>
            <button type="button" id="modReasonCancelBtn" class="mod-reason-cancel-btn">إلغاء</button>
          </div>
        </div>
      </div>
    `.trim();
    overlay = host.firstElementChild;
    const anchor = $('toastContainer');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(overlay, anchor);
    else document.body.appendChild(overlay);
    return overlay;
  }

  function openModerationReasonModal(opts = {}) {
    return new Promise((resolve) => {
      if (!canUseModerationUi()) {
        resolve(null);
        return;
      }
      const overlay = ensureModReasonModalMounted();
      if (!overlay) {
        resolve(null);
        return;
      }
      const titleEl = $('modReasonTitle');
      const iconEl = $('modReasonIcon');
      const targetBox = $('modReasonTargetBox');
      const durationWrap = $('modReasonDurationWrap');
      const durationSelect = $('modReasonDurationSelect');
      const banTypeWrap = $('modReasonBanTypeWrap');
      const banTypeSelect = $('modReasonBanTypeSelect');
      const reasonInput = $('modReasonInput');
      const confirmBtn = $('modReasonConfirmBtn');
      const cancelBtn = $('modReasonCancelBtn');
      const closeX = $('modReasonCloseX');

      if (titleEl) titleEl.textContent = opts.title || 'تأكيد الإجراء الإداري';
      if (iconEl) {
        iconEl.className = `mod-reason-icon ${opts.danger ? 'danger' : ''}`;
        iconEl.innerHTML = opts.iconHtml || '<i class="fa-solid fa-shield-halved"></i>';
      }
      if (targetBox) {
        if (opts.targetName) {
          targetBox.classList.remove('hidden');
          targetBox.innerHTML = `<i class="fa-solid fa-user"></i> العضو المستهدف: <span>${escapeHtml(opts.targetName)}</span>`;
        } else {
          targetBox.classList.add('hidden');
          targetBox.textContent = '';
        }
      }
      if (durationWrap && durationSelect) {
        if (opts.showDuration) {
          durationWrap.classList.remove('hidden');
          durationSelect.value = String(opts.defaultDuration || 15);
        } else {
          durationWrap.classList.add('hidden');
        }
      }
      if (banTypeWrap && banTypeSelect) {
        if (opts.showBanType) {
          banTypeWrap.classList.remove('hidden');
          banTypeSelect.value = String(opts.defaultBanType || 'device');
        } else {
          banTypeWrap.classList.add('hidden');
        }
      }
      if (reasonInput) {
        reasonInput.value = String(opts.defaultReason || '');
      }
      if (confirmBtn) {
        confirmBtn.textContent = opts.confirmText || 'تأكيد التنفيذ';
        confirmBtn.className = `mod-reason-confirm-btn ${opts.danger ? 'danger' : opts.warning ? 'warning' : ''}`;
      }

      const cleanup = () => {
        overlay.classList.add('hidden');
        confirmBtn?.removeEventListener('click', onConfirm);
        cancelBtn?.removeEventListener('click', onCancel);
        closeX?.removeEventListener('click', onCancel);
        overlay.removeEventListener('click', onBackdrop);
        overlay.querySelectorAll('.mod-reason-preset-chip').forEach((chip) => {
          chip.onclick = null;
        });
      };

      const onCancel = () => {
        cleanup();
        resolve(null);
      };
      const onBackdrop = (e) => {
        if (e.target === overlay) onCancel();
      };
      const onConfirm = () => {
        const result = {
          confirmed: true,
          reason: (reasonInput?.value || '').trim().slice(0, 240),
          durationMinutes: Number(durationSelect?.value || opts.defaultDuration || 15) || 15,
          banType: banTypeSelect?.value || opts.defaultBanType || 'device'
        };
        cleanup();
        resolve(result);
      };

      overlay.querySelectorAll('.mod-reason-preset-chip').forEach((chip) => {
        chip.onclick = () => {
          if (reasonInput) reasonInput.value = chip.dataset.reason || chip.textContent || '';
        };
      });

      confirmBtn?.addEventListener('click', onConfirm);
      cancelBtn?.addEventListener('click', onCancel);
      closeX?.addEventListener('click', onCancel);
      overlay.addEventListener('click', onBackdrop);
      overlay.classList.remove('hidden');
      setTimeout(() => reasonInput?.focus(), 40);
    });
  }
  window.AsilOpenModerationReasonModal = openModerationReasonModal;

  function stopProfileMusic() {
    if (state.profileAudioEl) {
      try {
        state.profileAudioEl.pause();
        state.profileAudioEl.removeAttribute('src');
        state.profileAudioEl.load();
      } catch {
        // ignore
      }
      state.profileAudioEl = null;
    }
    if (state.profileSynthTimer) {
      clearInterval(state.profileSynthTimer);
      state.profileSynthTimer = null;
    }
    state.activeMusicRef = '';
    syncMusicButtonIcons('');
  }

  function playProfileMusic(musicRef, opts = {}) {
    const ref = String(musicRef || '').trim();
    const silentAutoplayError = Boolean(opts?.silentAutoplayError);
    if (!ref) {
      stopProfileMusic();
      return false;
    }
    if (state.activeMusicRef === ref && !opts?.forceRestart) {
      stopProfileMusic();
      return false;
    }
    stopProfileMusic();
    pauseRadioForProfileMusic();
    state.activeMusicRef = ref;

    if (ref.startsWith('preset:')) {
      const sequences = {
        'preset:calm_lofi': [261.63, 329.63, 392.0, 493.88],
        'preset:royal_oud': [293.66, 349.23, 440.0, 523.25],
        'preset:ambient_stars': [220.0, 277.18, 329.63, 440.0]
      };
      const notes = sequences[ref] || sequences['preset:calm_lofi'];
      let step = 0;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        stopProfileMusic();
        if (!silentAutoplayError) showToast('المتصفح لا يدعم تشغيل النغمات.', true);
        return false;
      }
      const playStep = () => {
        try {
          const ctx = new AudioCtx();
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = ref === 'preset:royal_oud' ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(notes[step % notes.length], now);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.56);
          setTimeout(() => ctx.close().catch(() => {}), 650);
          step += 1;
        } catch {
          // ignore
        }
      };
      playStep();
      state.profileSynthTimer = setInterval(playStep, 620);
      syncMusicButtonIcons(ref);
      return true;
    }

    try {
      const audio = new Audio(ref);
      audio.loop = true;
      audio.volume = 0.45;
      audio.onended = () => stopProfileMusic();
      state.profileAudioEl = audio;
      syncMusicButtonIcons(ref);
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          stopProfileMusic();
          if (!silentAutoplayError) {
            showToast('تعذر تشغيل مقطع الصوت مباشرة، اضغط تشغيل مجدداً.', true);
          }
        });
      }
      return true;
    } catch {
      stopProfileMusic();
      return false;
    }
  }

  async function probeProfileMusicDurationSec(file) {
    return new Promise((resolve, reject) => {
      const objUrl = URL.createObjectURL(file);
      const probe = new Audio();
      let settled = false;
      const cleanup = () => {
        clearTimeout(timer);
        probe.onloadedmetadata = null;
        probe.ondurationchange = null;
        probe.onerror = null;
        try { probe.src = ''; } catch {}
        URL.revokeObjectURL(objUrl);
      };
      const finish = (val, err) => {
        if (settled) return;
        settled = true;
        cleanup();
        if (err) reject(err);
        else resolve(val);
      };
      const timer = setTimeout(() => {
        finish(null, new Error('تعذر قراءة مدة الملف الصوتي. تأكد من أن الملف صوتي سليم بصيغة MP3 أو M4A أو OGG أو WAV.'));
      }, 8000);
      const checkReady = () => {
        const d = Number(probe.duration);
        if (Number.isFinite(d) && d > 0) {
          finish(d, null);
        } else if (d === Infinity) {
          try {
            probe.currentTime = 1e7;
          } catch {
            finish(null, new Error('تعذر تحديد مدة الملف الصوتي على هذا الجهاز.'));
          }
        }
      };
      probe.preload = 'metadata';
      probe.onloadedmetadata = checkReady;
      probe.ondurationchange = checkReady;
      probe.onerror = () => {
        finish(null, new Error('الملف الصوتي غير مدعوم أو تالف. يرجى اختيار ملف MP3 أو M4A أو OGG أو WAV صالح.'));
      };
      probe.src = objUrl;
    });
  }

  function setProfileMusicUploadUi({ loading = false, message = '', isError = false } = {}) {
    const btn = $('subUploadMp3Btn');
    const statusEl = $('subMusicUploadStatus');
    const inputEl = $('subMusicFileInput');
    if (btn) {
      btn.style.pointerEvents = loading ? 'none' : '';
      btn.style.opacity = loading ? '0.72' : '';
      btn.innerHTML = loading
        ? '<i class="fa-solid fa-spinner fa-spin"></i> <span>جاري رفع وحفظ الأغنية...</span>'
        : '<i class="fa-solid fa-upload"></i> <span>رفع أغنية من الجوال (حتى 60 ثانية • 4MB)</span>';
    }
    if (inputEl) inputEl.disabled = Boolean(loading);
    if (statusEl) {
      if (!message) {
        statusEl.classList.add('hidden');
        statusEl.innerHTML = '';
      } else {
        statusEl.classList.remove('hidden');
        statusEl.style.borderColor = isError ? 'rgba(239,68,68,0.55)' : 'rgba(56,189,248,0.45)';
        statusEl.style.color = isError ? '#fecaca' : '';
        const icon = loading
          ? '<i class="fa-solid fa-spinner fa-spin"></i>'
          : isError
            ? '<i class="fa-solid fa-circle-exclamation"></i>'
            : '<i class="fa-solid fa-circle-check"></i>';
        statusEl.innerHTML = `${icon}<span>${escapeHtml(message)}</span>`;
      }
    }
  }

  async function handleProfileMusicFileUpload(file) {
    if (!file) return;
    if (state.isUploadingProfileMusic) {
      showToast('جاري رفع أغنية حالياً، يرجى الانتظار لحظات...', true);
      return;
    }
    state.isUploadingProfileMusic = true;
    try {
      const MAX_MUSIC_BYTES = 4 * 1024 * 1024;
      const MAX_MUSIC_SECONDS = 60;
      const mime = String(file.type || '').toLowerCase();
      const fileName = String(file.name || '');
      const isAudio =
        mime.startsWith('audio/') ||
        (mime === 'video/mp4' && /\.(m4a|mp4|aac)$/i.test(fileName)) ||
        /\.(mp3|m4a|aac|ogg|wav|webm|opus)$/i.test(fileName);
      if (!isAudio) {
        throw new Error('صيغة الملف غير مدعومة. يرجى اختيار ملف صوتي صالح من الجوال (MP3, M4A, OGG, WAV, AAC).');
      }
      if (!file.size || file.size <= 0) {
        throw new Error('الملف الصوتي المختار فارغ ولا يمكن رفعه.');
      }
      if (file.size > MAX_MUSIC_BYTES) {
        const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
        throw new Error(`حجم المقطع (${sizeMb} ميجابايت) يتجاوز الحد الأقصى المسموح (4 ميجابايت).`);
      }
      setProfileMusicUploadUi({ loading: true, message: 'جاري فحص مدة وصيغة المقطع الصوتي...' });
      const duration = await probeProfileMusicDurationSec(file);
      if (!Number.isFinite(duration) || duration <= 0) {
        throw new Error('ملف صوتي غير صالح أو لا يحتوي على صوت.');
      }
      if (duration > MAX_MUSIC_SECONDS + 0.5) {
        throw new Error(`مدة المقطع (${Math.ceil(duration)} ثانية) تتجاوز الحد الأقصى المسموح (60 ثانية / دقيقة واحدة).`);
      }
      setProfileMusicUploadUi({ loading: true, message: `جاري رفع وحفظ الأغنية (${Math.ceil(duration)} ثانية) في قاعدة البيانات...` });
      showToast('جاري رفع وحفظ أغنية البروفايل...');
      const fd = new FormData();
      fd.append('file', file);
      fd.append('durationSeconds', String(Math.round(duration * 10) / 10));
      const res = await api('/api/upload/profile-music', { method: 'POST', body: fd, timeoutMs: 60000 });
      if (!res?.ok || !res?.url) {
        throw new Error(res?.error || 'تعذر حفظ أغنية البروفايل في الخادم، يرجى المحاولة مرة أخرى.');
      }
      if (res?.user) state.user = res.user;
      else if (state.user && res?.url) state.user.profileMusic = res.url;
      persistSessionState(state.user, state.token, state.sessionId);
      patchUserInLists(state.user);
      updateCustomizePreview();
      renderUserIdentity();
      if (state.activeCustSubEditor === 'addon_profile_music') {
        openCustomizeSubModal('addon_profile_music');
      }
      showToast('تم رفع وحفظ أغنية البروفايل بنجاح!');
    } catch (err) {
      const errMsg = err?.message || 'تعذر رفع الأغنية، يرجى التأكد من أن حجمها أقل من 4 ميجابايت ومدتها لا تتجاوز 60 ثانية.';
      setProfileMusicUploadUi({ loading: false, message: errMsg, isError: true });
      updateCustomizePreview();
      showToast(errMsg, true);
    } finally {
      state.isUploadingProfileMusic = false;
    }
  }

  async function api(url, opts = {}) {
    const headers = {
      ...(opts.headers || {}),
      'X-Device-Id': state.deviceId,
      'X-Client-Fingerprint': state.fingerprint
    };
    if (state.token) headers.Authorization = `Bearer ${state.token}`;
    if (state.sessionId) headers['X-Session-Id'] = state.sessionId;
    if (opts.body && !(opts.body instanceof FormData) && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    const hasExplicitTimeout = opts.timeoutMs !== undefined && opts.timeoutMs !== null;
    const timeoutMs = hasExplicitTimeout ? Math.max(0, Number(opts.timeoutMs) || 0) : 45000;
    const controller = !opts.signal && timeoutMs > 0 && typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    let res;
    try {
      res = await fetch(url, {
        ...opts,
        headers,
        signal: opts.signal || (controller ? controller.signal : undefined),
        body: opts.body && !(opts.body instanceof FormData) && typeof opts.body !== 'string'
          ? JSON.stringify(opts.body)
          : opts.body
      });
    } catch (netErr) {
      if (netErr?.name === 'AbortError') {
        throw new Error('انتهت مهلة الاتصال بالخادم، يرجى المحاولة مرة أخرى.');
      }
      throw new Error('تعذر الاتصال بالخادم حالياً، يرجى التحقق من الشبكة والمحاولة مرة أخرى.');
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
    const rawText = await res.text();
    let data = {};
    if (rawText) {
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {};
      }
    }
    if (!res.ok) {
      const snippet = !data?.error && rawText
        ? String(rawText).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140)
        : '';
      const fallbackErr = res.status === 413
        ? 'حجم الملف يتجاوز الحد الأقصى المسموح به للخادم (5 ميجابايت).'
        : (res.status === 401 ? 'انتهت جلسة تسجيل الدخول، يرجى إعادة تسجيل الدخول.' : (snippet || 'رد غير متوقع من الخادم.'));
      const realMsg = data?.error || data?.message || fallbackErr;
      const err = new Error(`HTTP ${res.status}: ${realMsg}`);
      err.status = res.status;
      err.data = data;
      err.banned = Boolean(data.banned);
      err.bannedBy = data.bannedBy || '';
      err.banReason = data.reason || '';
      err.banType = data.banType || '';
      err.autoMuted = Boolean(data.autoMuted);
      err.muteMins = Number(data.muteMins || 0);
      if (err.banned) {
        showBanBlockedScreen({ reason: err.banReason || err.message, banType: err.banType });
      }
      throw err;
    }
    return data;
  }

  function ensureBannedOverlayMounted() {
    let overlay = $('bannedOverlay');
    if (overlay) return overlay;
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="bannedOverlay" class="banned-fullscreen-overlay hidden" role="alertdialog" aria-modal="true">
        <div class="banned-fullscreen-card">
          <div class="banned-fullscreen-icon"><i class="fa-solid fa-ban"></i></div>
          <h2 id="bannedOverlayReasonText">تم حظرك من الشات</h2>
          <p id="bannedOverlaySubText" class="banned-fullscreen-sub"></p>
        </div>
      </div>
    `.trim();
    overlay = host.firstElementChild;
    const anchor = $('toastContainer');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(overlay, anchor);
    else document.body.appendChild(overlay);
    return overlay;
  }

  function showBanBlockedScreen(info = null) {
    stopProfileMusic();
    stopRadioStream();
    stopLocalMicStream();
    closeAllMicPeers();
    try {
      window.AsilRealtime?.stop?.({ keepServerPresence: true });
    } catch {
      // ignore
    }
    $('authView')?.classList.add('hidden');
    $('appView')?.classList.add('hidden');
    teardownStoreUi();
    teardownModerationUi();
    teardownAdminUi();
    hideGlobalBroadcastPopup();
    teardownChatAppShell();
    const overlay = ensureBannedOverlayMounted();
    const txtEl = $('bannedOverlayReasonText');
    const subEl = $('bannedOverlaySubText');
    const reasonText = String(info?.reason || '').trim();
    const banType = String(info?.banType || '').trim().toLowerCase();
    if (txtEl) {
      txtEl.textContent = reasonText || 'تم حظرك من الشات';
    }
    if (subEl) {
      subEl.textContent =
        banType === 'device'
          ? 'نوع الحظر: حظر ذكي للجهاز والمتصفح — لا يمكن الدخول من هذا الجهاز أو المتصفح.'
          : banType === 'xban'
            ? 'نوع الحظر: حظر شامل (حساب + جهاز + الشبكة).'
            : banType === 'account'
              ? 'نوع الحظر: حظر الحساب من الإدارة.'
              : '';
    }
    overlay?.classList.remove('hidden');
  }

  function hideBanBlockedScreen() {
    $('bannedOverlay')?.remove();
  }

  function formatRemainingMmSs(ms) {
    const totalSec = Math.max(0, Math.ceil(ms / 1000));
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  function updateMutedStateUI(muteObj) {
    const wasMuted = Boolean(state.activeMute?.muted && Number(state.activeMute?.expiresAtMs) > Date.now());
    if (state.muteTimer) {
      clearInterval(state.muteTimer);
      state.muteTimer = null;
    }
    const expiresAtMs = Number(muteObj?.expiresAtMs || muteObj?.expiresAt || 0);
    if (!muteObj || !muteObj.muted || expiresAtMs <= Date.now()) {
      state.activeMute = null;
      $('mutedAlertBanner')?.classList.add('hidden');
      if ($('mutedAlertBanner')) $('mutedAlertBanner').innerHTML = '';
      syncChatComposerLockState();
      return;
    }
    state.activeMute = { ...muteObj, muted: true, expiresAtMs };
    if (!wasMuted && Date.now() - PAGE_BOOT_TS > 2500) {
      playNotificationChime('sanction', { dedupKey: `sanction_mute:${expiresAtMs}` });
    }
    if (state.localStream || (state.micPeers && state.micPeers.size)) {
      stopLocalMicStream();
      closeAllMicPeers();
    }
    const renderMuteBanner = () => {
      const rem = (state.activeMute?.expiresAtMs || 0) - Date.now();
      if (rem <= 0) {
        updateMutedStateUI(null);
        showToast('انتهت مدة الكتم ويمكنك الكتابة الآن.');
        return;
      }
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      const banner = $('mutedAlertBanner');
      if (banner) {
        banner.classList.remove('hidden');
        banner.innerHTML = `
          <div class="muted-alert-main">
            <i class="fa-solid fa-volume-xmark"></i>
            <span>تم كتمك مؤقتاً — لا يمكنك الإرسال حتى انتهاء المدة</span>
          </div>
          <span class="muted-countdown-pill"><i class="fa-regular fa-clock"></i> ${formatRemainingMmSs(rem)}</span>
        `;
      }
      syncChatComposerLockState();
    };
    renderMuteBanner();
    state.muteTimer = setInterval(renderMuteBanner, 1000);
  }

  function isPmStaffExemptSelf() {
    if (!state.user) return false;
    if (state.user.role === 'site_owner' || Boolean(state.user.isSupremeOwner)) return true;
    if (String(state.user.email || '').toLowerCase() === 'a38125923@gmail.com') return true;
    if (state.user.isGuest) return false;
    return (
      hasPerm('access_panel') ||
      hasPerm('mute') ||
      hasPerm('kick') ||
      hasPerm('ban') ||
      hasPerm('manage_rooms') ||
      hasPerm('set_rank')
    );
  }

  function isPmLockedForMe() {
    return Number(state.settings?.pm_locked_all) === 1 && !isPmStaffExemptSelf();
  }

  function syncChatComposerLockState() {
    const isMuted = Boolean(state.activeMute && state.activeMute.expiresAtMs > Date.now());
    const isFrozen = Boolean(state.user?.isFrozen && state.user?.role !== 'site_owner');
    const isGlobalMuted = Number(state.settings?.global_chat_mute) === 1 && state.user?.role !== 'site_owner';
    const guestBlocked = Boolean(state.user?.isGuest && Number(state.settings?.guest_can_chat ?? 1) === 0);
    const locked = isMuted || isFrozen || isGlobalMuted;
    const input = $('messageInput');
    const sendBtn = $('sendMsgBtn');
    if (input) {
      input.disabled = locked;
      if (isMuted) input.placeholder = 'أنت مكتوم مؤقتاً — لا يمكنك الإرسال حتى انتهاء العداد...';
      else if (isGlobalMuted) input.placeholder = 'الدردشة العامة مكتومة مؤقتاً من قبل المالك...';
      else if (isFrozen) input.placeholder = 'حسابك مجمد حالياً (للقراءة فقط)...';
      else if (guestBlocked) input.placeholder = 'الكتابة للزوار مقيدة حالياً من المالك...';
      else input.placeholder = 'اكتب هنا...';
    }
    if (sendBtn) sendBtn.disabled = locked;
    const pmLockedAll = isPmLockedForMe();
    const pmInput = $('pmComposeInput');
    const pmBtn = $('pmComposeSendBtn');
    if (pmInput) {
      pmInput.disabled = isMuted || isFrozen || pmLockedAll;
      if (pmLockedAll) pmInput.placeholder = 'الرسائل الخاصة مقفلة مؤقتاً للجميع (للإدارة فقط)...';
      else if (isMuted) pmInput.placeholder = 'أنت مكتوم مؤقتاً — لا يمكنك الإرسال...';
      else if (isFrozen) pmInput.placeholder = 'حسابك مجمد حالياً (للقراءة فقط)...';
      else pmInput.placeholder = 'اكتب رسالتك الخاصة...';
    }
    if (pmBtn) pmBtn.disabled = isMuted || isFrozen || pmLockedAll;
    syncMessageCharLimitAndCounter();
  }

  function isOwnerUserObj(userObj = state.user) {
    if (!userObj) return false;
    if (userObj.role === 'site_owner' || Boolean(userObj.isSupremeOwner)) return true;
    return String(userObj.email || '').trim().toLowerCase() === 'a38125923@gmail.com';
  }

  function getUserMaxMessageLength(userObj = state.user, settingsObj = state.settings) {
    if (isOwnerUserObj(userObj)) return Infinity;
    const isGuest = Boolean(userObj?.isGuest || userObj?.role === 'guest');
    const roleKey = isGuest ? 'guest' : (String(userObj?.role || 'member').trim() || 'member');
    const perRankRaw = state.roleMaxMsgLengths && typeof state.roleMaxMsgLengths === 'object'
      ? state.roleMaxMsgLengths[roleKey]
      : undefined;
    const perRankParsed = perRankRaw !== undefined && perRankRaw !== null && String(perRankRaw).trim() !== ''
      ? Math.floor(Number(perRankRaw))
      : NaN;
    if (Number.isFinite(perRankParsed) && perRankParsed >= 1) {
      return perRankParsed;
    }
    const rk = typeof getRank === 'function' ? getRank(roleKey) : null;
    const rankObjLen = rk && rk.max_msg_length !== undefined && rk.max_msg_length !== null && String(rk.max_msg_length).trim() !== ''
      ? Math.floor(Number(rk.max_msg_length))
      : NaN;
    if (Number.isFinite(rankObjLen) && rankObjLen >= 1) {
      return rankObjLen;
    }
    const s = settingsObj || {};
    if (isGuest && Number.isFinite(Number(s.max_msg_length_guest)) && Number(s.max_msg_length_guest) >= 1) {
      return Math.floor(Number(s.max_msg_length_guest));
    }
    return 200;
  }

  function syncMessageCharLimitAndCounter() {
    const input = $('messageInput');
    const counter = $('msgCharCounter');
    const isOwner = isOwnerUserObj(state.user);
    const maxLen = getUserMaxMessageLength(state.user, state.settings);
    if (input) {
      if (isOwner || !Number.isFinite(maxLen)) {
        input.removeAttribute('maxlength');
      } else {
        input.setAttribute('maxlength', String(maxLen));
      }
    }
    if (counter) {
      if (isOwner || !Number.isFinite(maxLen)) {
        counter.textContent = '';
        counter.classList.add('hidden');
        counter.classList.remove('is-owner-unlimited', 'is-near-limit', 'is-at-limit');
        counter.style.display = 'none';
      } else {
        const curLen = input ? String(input.value || '').length : 0;
        counter.classList.remove('hidden', 'is-owner-unlimited');
        counter.style.display = '';
        counter.textContent = `${curLen}/${maxLen}`;
        counter.classList.toggle('is-at-limit', curLen >= maxLen);
        counter.classList.toggle('is-near-limit', curLen < maxLen && curLen >= Math.max(1, Math.floor(maxLen * 0.85)));
      }
    }
  }

  function showOwnerModAlert(payload) {
    if (!payload || !isExclusiveOwnerObj(state.user)) return;
    const alertTsMs = parseAlertTimestampMs(payload.at ?? payload.ts ?? payload.created_at_ms ?? payload.created_at);
    const alertDedupeId = payload.id
      ? `owner_alert:${String(payload.id)}`
      : (alertTsMs > 0 ? `owner_alert:${alertTsMs}:${String(payload.title || '').slice(0, 20)}` : '');
    if (alertTsMs > 0 && alertTsMs < sessionStartTime - SESSION_ALERT_GRACE_MS) return;
    if (alertDedupeId && !shouldShowLiveGlobalAlert({ id: alertDedupeId, timestampMs: alertTsMs })) return;
    playNotificationChime('mention');
    let banner = $('ownerModAlertBanner');
    if (!banner) {
      const topicSubbar = $('roomTopicSubbar');
      if (topicSubbar && topicSubbar.parentNode) {
        banner = document.createElement('div');
        banner.id = 'ownerModAlertBanner';
        banner.className = 'owner-mod-alert-banner hidden';
        topicSubbar.parentNode.insertBefore(banner, topicSubbar.nextSibling);
      }
    }
    const wordHtml = payload.violatingWord
      ? ` <span class="owner-alert-word-pill">الكلمة المخالفة: ${escapeHtml(payload.violatingWord)}</span>`
      : '';
    if (banner) {
      banner.classList.remove('hidden');
      banner.innerHTML = `
        <div class="owner-mod-alert-content">
          <i class="fa-solid fa-shield-halved"></i>
          <div>
            <strong>${escapeHtml(payload.title || 'تنبيه رقابي للمالك')}</strong>
            <div class="owner-mod-alert-body">${escapeHtml(payload.body || '')}${wordHtml}</div>
          </div>
        </div>
        <button type="button" id="closeOwnerModAlertBtn" class="yt-mini-btn" title="إغلاق"><i class="fa-solid fa-xmark"></i></button>
      `;
      $('closeOwnerModAlertBtn')?.addEventListener('click', () => banner.classList.add('hidden'));
      if (state.ownerModAlertTimer) clearTimeout(state.ownerModAlertTimer);
      state.ownerModAlertTimer = setTimeout(() => banner.classList.add('hidden'), 15000);
    }
    showToast(`🚨 ${payload.title || 'تنبيه'}: ${payload.body || ''}${payload.violatingWord ? ` [${payload.violatingWord}]` : ''}`, true);
    dispatchWebPush(payload.title || 'تنبيه رقابي للمالك', payload.body || '');
  }

  function openAuthRegisterForGuest() {
    state.guestRegisterReturnToChat = Boolean(state.token && state.user?.isGuest);
    $('profileDropdown')?.classList.add('hidden');
    closeModal('customizeModal');
    closeModal('quickUserModal');
    $('appView')?.classList.add('hidden');
    $('authView')?.classList.remove('hidden');
    document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b.dataset.authTab === 'register'));
    $('loginForm')?.classList.add('hidden');
    $('registerForm')?.classList.remove('hidden');
    $('guestForm')?.classList.add('hidden');
    $('authError')?.classList.add('hidden');
    $('authBackToChatBtn')?.classList.toggle('hidden', !state.guestRegisterReturnToChat);
  }

  function showGuestRegError(msg) {
    const el = $('guestRegError');
    if (!el) return;
    el.textContent = msg || '';
    el.classList.toggle('hidden', !msg);
  }

  function openGuestPermanentRegModal(opts = {}) {
    if (!state.token || !state.user || !state.user.isGuest) return;
    if (!ensureChatAppShellMounted()) return;
    const wasProfileOpen = Boolean(
      opts?.fromProfile ||
      ($('customizeModal') && !$('customizeModal').classList.contains('hidden'))
    );
    state.returnToCustomizeFromGuestReg = wasProfileOpen;
    $('profileDropdown')?.classList.add('hidden');
    closeModal('customizeModal');
    closeModal('quickUserModal');
    const nameInp = $('guestRegUsername');
    const emailInp = $('guestRegEmail');
    const passInp = $('guestRegPassword');
    if (nameInp) nameInp.value = String(state.user.displayName || state.user.name || '').trim();
    if (emailInp) emailInp.value = '';
    if (passInp) passInp.value = '';
    showGuestRegError('');
    openModal('guestPermanentRegModal');
    requestAnimationFrame(() => $('guestRegUsername')?.focus());
  }

  async function submitGuestPermanentReg(e) {
    e.preventDefault();
    if (!state.token || !state.user) return;
    showGuestRegError('');
    const username = String($('guestRegUsername')?.value || '').trim();
    const email = String($('guestRegEmail')?.value || '').trim().toLowerCase();
    const password = String($('guestRegPassword')?.value || '');
    const invitedBy = String(localStorage.getItem(REF_KEY) || '').trim();

    if (username.length < 2 || username.length > 24) {
      showGuestRegError('اسم المستخدم يجب أن يكون بين 2 و 24 حرفاً.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showGuestRegError('يرجى إدخال بريد إلكتروني صالح.');
      return;
    }
    if (password.length < 6) {
      showGuestRegError('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    if (Number(state.settings?.allow_register ?? 1) === 0 && email !== 'a38125923@gmail.com') {
      showGuestRegError('التسجيل الجديد مقفل حالياً من قبل صاحب الموقع.');
      return;
    }

    const btn = $('guestRegSubmitBtn');
    const origHtml = btn ? btn.innerHTML : '';
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري تثبيت العضوية...';
    }

    const prevGuestToken = state.token;
    const prevGuestKey = state.user?.key || '';
    const prevRoomId = state.currentRoom?.id || 'general';

    try {
      let firebaseUid = '';
      if (state._justCreatedGuestFb && state._justCreatedGuestFb.email === email && state._justCreatedGuestFb.uid) {
        firebaseUid = state._justCreatedGuestFb.uid;
      } else if (state.firebaseWebConfig?.apiKey && window.AsilRealtime?.registerWithEmailPassword) {
        const fbRes = await window.AsilRealtime.registerWithEmailPassword(state.firebaseWebConfig, {
          email,
          password,
          displayName: username
        });
        if (fbRes?.error) {
          throw new Error(fbRes.error);
        }
        firebaseUid = String(fbRes?.firebaseUid || '').trim();
        if (firebaseUid) {
          state._justCreatedGuestFb = { email, uid: firebaseUid };
        }
      }

      const res = await api('/api/register', {
        method: 'POST',
        body: { username, email, password, invitedBy, firebaseUid }
      });
      if (!res?.token || !res?.user) {
        throw new Error('تعذر تسجيل العضوية الدائمة.');
      }
      state._justCreatedGuestFb = null;

      // Immediately remove the temporary guest presence from server & Firestore before joining as registered member
      if (prevGuestToken) {
        await fetch('/api/chat/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${prevGuestToken}` }
        }).catch(() => {});
      }
      if (prevGuestKey) {
        state.roomUsers = (state.roomUsers || []).filter((u) => u && u.key !== prevGuestKey);
        state.onlineUsers = (state.onlineUsers || []).filter((u) => u && u.key !== prevGuestKey);
      }

      state.returnToCustomizeFromGuestReg = false;
      closeModal('guestPermanentRegModal');
      closeModal('customizeModal');
      enterApp(res.user, res.token, {
        freshLogin: false,
        roomId: prevRoomId,
        sessionId: res.sessionId
      });
      showToast('تم تسجيل عضويتك الدائمة وتثبيت حسابك في الغرفة بنجاح!');
    } catch (err) {
      showGuestRegError(err?.message || 'حدث خطأ أثناء تسجيل العضوية.');
    } finally {
      if (btn && document.body.contains(btn)) {
        btn.disabled = false;
        btn.innerHTML = origHtml || '<i class="fa-solid fa-check-circle"></i> تسجيل وتثبيت العضوية';
      }
    }
  }

  function getMiniPanelCapabilities(userObj = state.user) {
    if (!userObj || userObj.isGuest) {
      return {
        isOwner: false,
        canBan: false,
        canMute: false,
        canBanMute: false,
        canUpgrade: false,
        canRooms: false,
        canAds: false,
        canBot: false,
        canPanel: false
      };
    }
    const isOwner =
      userObj.role === 'site_owner' ||
      Boolean(userObj.isSupremeOwner) ||
      String(userObj.email || '').trim().toLowerCase() === 'a38125923@gmail.com';
    if (isOwner) {
      return {
        isOwner: true,
        canBan: true,
        canMute: true,
        canBanMute: true,
        canUpgrade: true,
        canRooms: true,
        canAds: true,
        canBot: true,
        canPanel: true
      };
    }
    const rk = getRank(userObj.role);
    const ownPower = Number(rk?.power || 0);
    const canBan = hasPerm('ban', userObj);
    const canMute = hasPerm('mute', userObj);
    const canBanMute = canBan || canMute;
    const ceiling = Number(rk?.max_assignable_rank || 0);
    const assignableList = Array.isArray(rk?.assignable_roles) ? rk.assignable_roles : [];
    const hasAssignableRole = assignableList.some((rKey) => {
      if (!rKey || rKey === 'site_owner' || rKey === 'guest') return false;
      const targetPower = Number(getRank(rKey)?.power || 0);
      return targetPower > 1 && targetPower < ownPower;
    });
    const canUpgrade = ownPower > 1 && (ceiling > 0 || hasAssignableRole || hasPerm('set_rank', userObj));
    const canRooms = hasPerm('manage_rooms', userObj);
    const canAds = hasPerm('manage_ads', userObj);
    const canBot = hasPerm('manage_bot', userObj);
    // "مركز القيادة والإدارة الموحّد" is strictly exclusive to Level 15 Owner (site_owner)
    return {
      isOwner: false,
      canBan,
      canMute,
      canBanMute,
      canUpgrade,
      canRooms,
      canAds,
      canBot,
      canPanel: false
    };
  }

  function canUseRankPickerUi(userObj = state.user) {
    if (!userObj || userObj.isGuest) return false;
    if (isExclusiveOwnerObj(userObj)) return true;
    return Boolean(hasPerm('set_rank') || getAssignableRanksForActor().length > 0);
  }

  function canUseRoomSettingsUi(targetRoom = state.currentRoom) {
    if (!state.user || state.user.isGuest) return false;
    if (isExclusiveOwnerObj(state.user) || hasPerm('manage_rooms')) return true;
    if (targetRoom && canManageSpecificRoom(targetRoom)) return true;
    if (state.currentRoom && canManageSpecificRoom(state.currentRoom)) return true;
    return Array.isArray(state.rooms) && state.rooms.some((r) => canManageSpecificRoom(r));
  }

  function teardownModerationUi() {
    ['modReasonModal', 'rankPickerModal', 'roomSettingsModal', 'topRoomGearBtn', 'roomSettingsBtn'].forEach((id) => {
      $(id)?.remove();
    });
    if (typeof teardownNewsPublisherUi === 'function') teardownNewsPublisherUi();
  }

  function syncConditionalModerationAndRoomUi() {
    if (!canUseModerationUi()) {
      $('modReasonModal')?.remove();
    }
    if (!canUseRankPickerUi()) {
      $('rankPickerModal')?.remove();
    }
    if (!canUseRoomSettingsUi()) {
      $('roomSettingsModal')?.remove();
      $('topRoomGearBtn')?.remove();
      $('roomSettingsBtn')?.remove();
    }
    if (typeof canPublishNewsUi === 'function' && !canPublishNewsUi()) {
      if (typeof teardownNewsPublisherUi === 'function') teardownNewsPublisherUi();
    }
  }

  let lastMountedAdminSig = '';
  function teardownAdminUi() {
    lastMountedAdminSig = '';
    state.adminNoticeMode = false;
    const wasOpen = Boolean($('adminModal') && !$('adminModal').classList.contains('hidden'));
    if (wasOpen) {
      closeModal('adminModal');
      showToast('تم سحب صلاحيات لوحة التحكم من رتبتك.', true);
    }
    [
      'adminModal',
      'ownerModAlertBanner',
      'adminNoticeModePill',
      'roomQuizToggleBtn',
      'topStealthBadge',
      'drawerStealthBtn',
      'drawerAdminNoticeBtn',
      'drawerClearRoomBtn',
      'drawerOwnerSuiteBtn',
      'drawerAdminBtn',
      'drawerLuckyBoxBtn',
      'drawerGuestRegisterBtn',
      'custStealthCard'
    ].forEach((id) => $(id)?.remove());
    if (typeof teardownNewsPublisherUi === 'function') teardownNewsPublisherUi();
  }

  function syncDrawerUserShortcuts(userObj = state.user) {
    const drawerNav = document.querySelector('#mainDrawer .drawer-nav');
    if (!drawerNav) return;
    const closeMainDrawerLocal = () => {
      $('drawerBackdrop')?.classList.add('hidden');
      $('mainDrawer')?.classList.add('hidden');
    };
    const anchor =
      drawerNav.querySelector('.drawer-item[data-drawer="download_app"]') ||
      drawerNav.querySelector('.drawer-item[data-drawer="logout"]') ||
      null;

    if (!userObj) {
      $('drawerLuckyBoxBtn')?.remove();
      $('drawerGuestRegisterBtn')?.remove();
      return;
    }

    if (!userObj.isGuest) {
      $('drawerGuestRegisterBtn')?.remove();
      if (!$('drawerLuckyBoxBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'drawerLuckyBoxBtn';
        btn.className = 'drawer-item';
        btn.innerHTML = '<i class="fa-solid fa-box-open" style="color:#ea580c;"></i> صندوق الحظ اليومي';
        btn.addEventListener('click', () => {
          closeMainDrawerLocal();
          claimDailyLuckyBox();
        });
        if (anchor && anchor.parentNode === drawerNav) drawerNav.insertBefore(btn, anchor);
        else drawerNav.appendChild(btn);
      }
    } else {
      $('drawerLuckyBoxBtn')?.remove();
      if (!$('drawerGuestRegisterBtn')) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'drawerGuestRegisterBtn';
        btn.className = 'drawer-item';
        btn.innerHTML = '<i class="fa-solid fa-user-plus" style="color:#16a34a;"></i> تسجيل عضوية دائمة';
        btn.addEventListener('click', () => {
          closeMainDrawerLocal();
          openGuestPermanentRegModal();
        });
        if (anchor && anchor.parentNode === drawerNav) drawerNav.insertBefore(btn, anchor);
        else drawerNav.appendChild(btn);
      }
    }
  }

  const STEALTH_SESSION_KEY = 'asil_stealth_state_v1';

  function saveStealthSessionPref(userKey, enabled) {
    if (!userKey) return;
    try {
      sessionStorage.setItem(STEALTH_SESSION_KEY, JSON.stringify({ key: String(userKey), isHidden: Boolean(enabled) }));
    } catch {
      // ignore storage errors
    }
  }

  function readStealthSessionPref(userKey) {
    if (!userKey) return null;
    try {
      const raw = sessionStorage.getItem(STEALTH_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || String(parsed.key) !== String(userKey)) return null;
      return Boolean(parsed.isHidden);
    } catch {
      return null;
    }
  }

  function clearStealthSessionPref() {
    try {
      sessionStorage.removeItem(STEALTH_SESSION_KEY);
    } catch {
      // ignore
    }
  }

  async function applyStealthState(enabled, { silent = false } = {}) {
    if (!state.user || state.user.isGuest) return;
    const next = Boolean(enabled);
    state._pendingStealthTarget = next;
    saveStealthSessionPref(state.user.key, next);
    try {
      const res = await api('/api/profile/stealth', { method: 'POST', body: { enabled: next } });
      if (res?.user) {
        state.user = { ...res.user, isStealth: next, isHidden: next };
        persistSessionState(state.user, state.token, state.sessionId);
        window.AsilRealtime?.updateUser(state.user);
      } else {
        state.user.isStealth = next;
        state.user.isHidden = next;
      }
      renderUserIdentity();
      renderRoomUsers();
      ensureAdminUiMounted();
      window.AsilRealtime?.triggerHeartbeatNow?.(false).catch(() => {});
      if (!silent) showToast(next ? 'تم تفعيل وضع التخفي بنجاح.' : 'تم إلغاء وضع التخفي.');
    } catch (err) {
      if (!silent) showToast(err.message, true);
    } finally {
      if (state._pendingStealthTarget === next) state._pendingStealthTarget = undefined;
    }
  }

  function ensureAdminUiMounted() {
    const u = state.user;
    if (!u || u.isGuest) {
      teardownAdminUi();
      teardownModerationUi();
      if (u) syncDrawerUserShortcuts(u);
      return;
    }
    syncDrawerUserShortcuts(u);
    const ranksReady = Array.isArray(state.ranks) && state.ranks.length > 0;
    const isOwnerPre = isExclusiveOwnerObj(u);
    if (!ranksReady && !isOwnerPre) {
      return;
    }
    syncConditionalModerationAndRoomUi();
    const caps = getMiniPanelCapabilities(u);
    const isOwner = caps.isOwner;
    const canStealth = isOwner || hasPerm('stealth');
    const canPanel = caps.canPanel;
    const canNotice = isOwner || hasPerm('access_panel');
    const canClearRoom = isOwner || hasPerm('clear_room') || state.isRoomManager;

    if (!canPanel && !canStealth && !canClearRoom && !canNotice) {
      teardownAdminUi();
      syncDrawerUserShortcuts(u);
      return;
    }
    const stealthNow = Boolean(u.isStealth || u.isHidden);
    const mountSig = `${u.key}|${isOwner ? 1 : 0}|${canStealth ? 1 : 0}|${stealthNow ? 1 : 0}|${canPanel ? 1 : 0}|${canNotice ? 1 : 0}|${canClearRoom ? 1 : 0}`;
    if (
      mountSig === lastMountedAdminSig &&
      (!canStealth || $('drawerStealthBtn')) &&
      (!isOwner || ($('drawerAdminBtn') && $('drawerOwnerSuiteBtn') && $('ownerModAlertBanner'))) &&
      (!canNotice || ($('adminNoticeModePill') && $('drawerAdminNoticeBtn'))) &&
      (!canClearRoom || $('drawerClearRoomBtn'))
    ) {
      return;
    }
    lastMountedAdminSig = mountSig;

    // 0) Owner Moderation Alert Banner & Admin Notice Pill (strictly conditional)
    if (isOwner) {
      if (!$('ownerModAlertBanner')) {
        const topicSubbar = $('roomTopicSubbar');
        if (topicSubbar && topicSubbar.parentNode) {
          const banner = document.createElement('div');
          banner.id = 'ownerModAlertBanner';
          banner.className = 'owner-mod-alert-banner hidden';
          topicSubbar.parentNode.insertBefore(banner, topicSubbar.nextSibling);
        }
      }
    } else {
      $('ownerModAlertBanner')?.remove();
    }

    if (canNotice) {
      if (!$('adminNoticeModePill')) {
        const inputBar = document.querySelector('#bottomBar .cody-input-bar');
        const sendBtn = $('sendMsgBtn');
        if (inputBar) {
          const pill = document.createElement('button');
          pill.type = 'button';
          pill.id = 'adminNoticeModePill';
          pill.className = 'admin-mode-pill hidden';
          pill.title = 'اضغط لإلغاء وضع إشعار الإدارة';
          pill.innerHTML = '<i class="fa-solid fa-bullhorn"></i> إشعار إدارة ×';
          pill.addEventListener('click', () => {
            state.adminNoticeMode = false;
            pill.classList.add('hidden');
          });
          if (sendBtn && sendBtn.parentNode === inputBar) inputBar.insertBefore(pill, sendBtn);
          else inputBar.prepend(pill);
        }
      }
      $('adminNoticeModePill')?.classList.toggle('hidden', !state.adminNoticeMode);
    } else {
      state.adminNoticeMode = false;
      $('adminNoticeModePill')?.remove();
    }

    // 1) Top Stealth Badge
    if (canStealth) {
      if (!$('topStealthBadge')) {
        const topbarRight = document.querySelector('#topBar .topbar-right');
        const goldRichBtn = $('goldRichBtn');
        if (topbarRight) {
          const badge = document.createElement('span');
          badge.id = 'topStealthBadge';
          badge.className = 'stealth-pill hidden';
          badge.title = 'وضع التخفي مفعل';
          badge.innerHTML = '<i class="fa-solid fa-user-secret"></i>';
          if (goldRichBtn && goldRichBtn.parentNode === topbarRight) topbarRight.insertBefore(badge, goldRichBtn);
          else topbarRight.appendChild(badge);
        }
      }
      $('topStealthBadge')?.classList.toggle('hidden', !Boolean(u.isStealth || u.isHidden));
    } else {
      $('topStealthBadge')?.remove();
    }

    // 2) Slide Main Drawer Conditional Admin, Moderation & Owner Shortcuts (zero duplication)
    const drawerNav = document.querySelector('#mainDrawer .drawer-nav');
    const drawerLogout = drawerNav?.querySelector('.drawer-item[data-drawer="logout"]');
    const closeMainDrawerLocal = () => {
      $('drawerBackdrop')?.classList.add('hidden');
      $('mainDrawer')?.classList.add('hidden');
    };
    if (drawerNav && drawerLogout) {
      if (canStealth) {
        if (!$('drawerStealthBtn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'drawerStealthBtn';
          btn.className = 'drawer-item';
          btn.addEventListener('click', async () => {
            closeMainDrawerLocal();
            const next = !Boolean(state.user?.isStealth || state.user?.isHidden);
            await applyStealthState(next);
          });
          drawerNav.insertBefore(btn, drawerLogout);
        }
        const isCurrentlyStealth = Boolean(u.isStealth || u.isHidden);
        $('drawerStealthBtn').innerHTML = isCurrentlyStealth
          ? '<i class="fa-solid fa-eye" style="color:#38bdf8;"></i> إلغاء وضع التخفي'
          : '<i class="fa-solid fa-user-secret" style="color:#94a3b8;"></i> تفعيل وضع التخفي';
      } else {
        $('drawerStealthBtn')?.remove();
      }

      if (canNotice) {
        if (!$('drawerAdminNoticeBtn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'drawerAdminNoticeBtn';
          btn.className = 'drawer-item';
          btn.innerHTML = '<i class="fa-solid fa-bullhorn" style="color:#fb923c;"></i> إرسال كإشعار إدارة';
          btn.addEventListener('click', () => {
            closeMainDrawerLocal();
            state.adminNoticeMode = true;
            $('adminNoticeModePill')?.classList.remove('hidden');
            $('messageInput')?.focus();
          });
          drawerNav.insertBefore(btn, drawerLogout);
        }
      } else {
        $('drawerAdminNoticeBtn')?.remove();
      }

      if (canClearRoom) {
        if (!$('drawerClearRoomBtn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'drawerClearRoomBtn';
          btn.className = 'drawer-item danger';
          btn.innerHTML = '<i class="fa-solid fa-broom" style="color:#f87171;"></i> مسح رسائل الغرفة';
          btn.addEventListener('click', async () => {
            closeMainDrawerLocal();
            if (!confirm('مسح جميع رسائل هذه الغرفة؟')) return;
            try {
              await api('/api/mod/clear-room', { method: 'POST', body: { roomId: state.currentRoom?.id } });
              state.messages = [];
              renderAllMessages();
            } catch (err) {
              showToast(err.message, true);
            }
          });
          drawerNav.insertBefore(btn, drawerLogout);
        }
      } else {
        $('drawerClearRoomBtn')?.remove();
      }

      if (isOwner) {
        if (!$('drawerOwnerSuiteBtn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'drawerOwnerSuiteBtn';
          btn.className = 'drawer-item';
          btn.innerHTML = '<i class="fa-solid fa-crown" style="color:#d97706"></i> جناح المالك الحصري';
          btn.addEventListener('click', () => {
            closeMainDrawerLocal();
            openAdminPanel('owner_suite');
          });
          drawerNav.insertBefore(btn, drawerLogout);
        }
        if (!$('drawerAdminBtn')) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.id = 'drawerAdminBtn';
          btn.className = 'drawer-item';
          btn.innerHTML = '<i class="fa-solid fa-crown" style="color:#F59E0B"></i> مركز القيادة والإدارة';
          btn.addEventListener('click', () => {
            closeMainDrawerLocal();
            openAdminPanel('ranks_matrix');
          });
          drawerNav.insertBefore(btn, drawerLogout);
        }
      } else {
        $('drawerOwnerSuiteBtn')?.remove();
        $('drawerAdminBtn')?.remove();
      }
    }

    // 5) Conditional Admin Quick Tab inside Profile Customizer (strictly mod/owner)
    const adminQuickTabBtn = $('custAdminQuickTabBtn');
    if (adminQuickTabBtn) {
      adminQuickTabBtn.classList.toggle('hidden', !(isOwner || hasPerm('access_panel') || hasPerm('publish_news')));
    }
    if ($('subStealthToggle')) {
      $('subStealthToggle').checked = Boolean(u.isStealth || u.isHidden);
    }

    // 6) Admin Panel access lives in external authorized bundle (/admin-panel.js) or dedicated /admin dashboard.
    const adminModalEl = $('adminModal');
    const wasAdminModalOpen = Boolean(adminModalEl && !adminModalEl.classList.contains('hidden'));
    if (!canPanel) {
      if (wasAdminModalOpen) {
        closeModal('adminModal');
        showToast('تم سحب صلاحيات لوحة التحكم من رتبتك.', true);
      }
      adminModalEl?.remove();
    } else if (wasAdminModalOpen && typeof window.__asilAdminPanelSync === 'function') {
      window.__asilAdminPanelSync();
    }
  }

  function normalizeCustomPermissionsMap(raw) {
    const out = {};
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((k) => {
      const cleanK = String(k || '').trim();
      if (!cleanK) return;
      const val = raw[k];
      if (val === true || val === 1 || val === '1' || val === 'true') {
        out[cleanK] = true;
      }
    });
    return out;
  }

  function getEffectiveCustomPermissions(userObj = state.user) {
    if (!userObj || typeof userObj !== 'object') return {};
    const cf = userObj.customFields && typeof userObj.customFields === 'object' ? userObj.customFields : null;
    return {
      ...normalizeCustomPermissionsMap(cf?.customPermissions),
      ...normalizeCustomPermissionsMap(userObj.custom_permissions),
      ...normalizeCustomPermissionsMap(userObj.customPermissions)
    };
  }

  function getRank(roleKey) {
    const cleanKey = String(roleKey || 'member').trim() || 'member';
    const found = state.ranks.find((r) => r.key === cleanKey);
    const matrixPerms = state.rolePermissions && typeof state.rolePermissions === 'object' ? state.rolePermissions[cleanKey] : null;
    const matrixCeil = state.roleCeilings && typeof state.roleCeilings === 'object' ? state.roleCeilings[cleanKey] : undefined;
    const matrixMaxLen = state.roleMaxMsgLengths && typeof state.roleMaxMsgLengths === 'object' ? state.roleMaxMsgLengths[cleanKey] : undefined;
    if (found) {
      let basePerms = found.permissions && typeof found.permissions === 'object' ? found.permissions : null;
      if (!basePerms) {
        const derived = {};
        Object.keys(found).forEach((k) => {
          if (k.startsWith('perm_')) {
            derived[k.slice(5)] = Number(found[k]) === 1 || found[k] === true;
          }
        });
        found.permissions = derived;
        basePerms = derived;
      }
      if ((matrixPerms && typeof matrixPerms === 'object') || matrixCeil !== undefined || matrixMaxLen !== undefined) {
        return {
          ...found,
          max_assignable_rank: matrixCeil !== undefined ? Math.max(0, Number(matrixCeil) || 0) : found.max_assignable_rank,
          max_msg_length: matrixMaxLen !== undefined && Number(matrixMaxLen) >= 1 ? Math.floor(Number(matrixMaxLen)) : found.max_msg_length,
          permissions: {
            ...basePerms,
            ...(matrixPerms && typeof matrixPerms === 'object' ? matrixPerms : {})
          }
        };
      }
      return found;
    }
    const fallbackPowerMap = {
      guest: 1,
      member: 2,
      bronze_member: 3,
      silver_member: 4,
      gold_member: 5,
      royal_member: 6,
      royal_vip: 7,
      premium: 8,
      admin: 9,
      super_admin: 10,
      owner: 11,
      super_owner: 12,
      general_admin: 13,
      co_owner: 14,
      site_owner: 15
    };
    if (cleanKey === 'guest') {
      return {
        key: 'guest',
        label: 'زائر',
        icon: '👤',
        badge_style: 'royal_shield',
        image_url: '',
        bg_color: '#475569',
        text_color: '#f8fafc',
        power: 1,
        permissions: matrixPerms && typeof matrixPerms === 'object' ? { ...matrixPerms } : {}
      };
    }
    return {
      key: cleanKey,
      label: cleanKey === 'site_owner' ? 'المالك' : 'عضو',
      icon: cleanKey === 'member' ? '' : (cleanKey === 'site_owner' ? '👑' : '👤'),
      badge_style: 'royal_shield',
      image_url: '',
      bg_color: '#334155',
      text_color: '#ffffff',
      power: fallbackPowerMap[cleanKey] || 2,
      max_assignable_rank: matrixCeil !== undefined ? Math.max(0, Number(matrixCeil) || 0) : 0,
      permissions: matrixPerms && typeof matrixPerms === 'object' ? { ...matrixPerms } : {}
    };
  }

  function isSafeHttpsOrLocalUrlClient(rawUrl, allowDataImage = false) {
    const val = String(rawUrl || '').trim();
    if (!val) return true;
    if (val.startsWith('/') && !val.startsWith('//')) return true;
    if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,[a-z0-9+/=]+$/i.test(val)) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }

  function hasPerm(perm, userObj = state.user) {
    if (!userObj) return false;
    if (userObj.role === 'site_owner' || Boolean(userObj.isSupremeOwner)) return true;
    const email = String(userObj.email || '').trim().toLowerCase();
    if (email === 'a38125923@gmail.com') return true;
    const customPerms = getEffectiveCustomPermissions(userObj);
    if (customPerms[perm] === true) return true;
    const cleanRole = String(userObj.role || 'member').trim() || 'member';
    const matrixRole = state.rolePermissions && typeof state.rolePermissions === 'object'
      ? state.rolePermissions[cleanRole]
      : null;
    if (matrixRole && typeof matrixRole === 'object' && Object.prototype.hasOwnProperty.call(matrixRole, perm)) {
      return Boolean(matrixRole[perm]);
    }
    const rk = getRank(cleanRole);
    return Boolean(rk.permissions && rk.permissions[perm]);
  }

  function passesSettingRankThreshold(settingKey, fallbackOrUser = 'member', explicitUser = state.user) {
    const userObj = fallbackOrUser && typeof fallbackOrUser === 'object' ? fallbackOrUser : explicitUser;
    const fallbackKey = typeof fallbackOrUser === 'string' && fallbackOrUser ? fallbackOrUser : 'member';
    if (!userObj) return false;
    if (userObj.role === 'site_owner' || userObj.isSupremeOwner) return true;
    const reqRoleKey = String(state.settings?.[settingKey] || fallbackKey || 'member');
    if (reqRoleKey === 'disabled' || reqRoleKey === 'owner_only') return false;
    if (reqRoleKey === 'guest') return true;
    if (userObj.isGuest || userObj.role === 'guest') return false;
    const reqPower = Number(getRank(reqRoleKey)?.power || 2);
    const myPower = Number(getRank(userObj.role || 'guest')?.power || userObj.level || 0);
    return myPower >= reqPower;
  }

  const userMediaSigByKey = new Map();
  const userMediaBustByKey = new Map();
  let settingsMediaBustSig = '';
  let settingsMediaBustToken = '';
  const roomMediaSigById = new Map();
  const roomMediaBustById = new Map();
  let framesCatalogSig = '';
  let framesCatalogBustToken = '';

  function withSafeExternalCacheBust(rawUrl, bustToken = '') {
    const s = String(rawUrl || '').trim();
    if (!s) return '';
    // Never alter Base64/data, blob, or preset URIs
    if (/^(data:|blob:|preset:)/i.test(s)) return s;
    if (!bustToken || !/^https?:\/\//i.test(s)) return s;
    try {
      const u = new URL(s);
      u.searchParams.set('_cb', String(bustToken));
      return u.toString();
    } catch {
      return s;
    }
  }

  function trackUserMediaUpdate(userObj) {
    const key = String(userObj?.key || '').trim();
    if (!key) return false;
    const av = String(userObj.avatarUrl ?? userObj.avatar_url ?? '').trim();
    const cov = String(userObj.coverUrl ?? userObj.cover_url ?? '').trim();
    const fr = String(userObj.avatarFrame ?? userObj.avatar_frame ?? 'none').trim();
    const sig = `${av}|${cov}|${fr}`;
    const prev = userMediaSigByKey.get(key);
    userMediaSigByKey.set(key, sig);
    if (prev !== undefined && prev !== sig) {
      userMediaBustByKey.set(key, String(Date.now()));
      return true;
    }
    return false;
  }

  function getUserMediaBustToken(userObj) {
    const key = String(userObj?.sender_key || userObj?.key || '').trim();
    return key ? (userMediaBustByKey.get(key) || '') : '';
  }

  function getSettingsMediaBustToken(s) {
    const logo = String(s?.site_logo || '').trim();
    if (settingsMediaBustSig && settingsMediaBustSig !== logo) {
      settingsMediaBustToken = String(Date.now());
    }
    settingsMediaBustSig = logo;
    return settingsMediaBustToken;
  }

  function getEffectiveRoomIconUrl(roomObj) {
    if (!roomObj || typeof roomObj !== 'object') return '';
    const rid = String(roomObj.id || '').trim();
    if (rid && state.roomIconsById && Object.prototype.hasOwnProperty.call(state.roomIconsById, rid)) {
      return String(state.roomIconsById[rid] || '').trim();
    }
    return String(roomObj.iconUrl || roomObj.image_url || '').trim();
  }

  function getEffectiveRoomWallpaperUrl(roomObj) {
    if (!roomObj || typeof roomObj !== 'object') return '';
    return String(
      roomObj.wallpaper_url ||
      roomObj.bg_image_url ||
      roomObj.wallpaperUrl ||
      roomObj.bgImageUrl ||
      roomObj.background ||
      roomObj.bg ||
      ''
    ).trim();
  }

  function getRoomMediaBustToken(r) {
    const rid = String(r?.id || '').trim();
    if (!rid) return '';
    const effIcon = getEffectiveRoomIconUrl(r);
    const effWp = getEffectiveRoomWallpaperUrl(r);
    const sig = `${effIcon}|${effWp}`;
    const prev = roomMediaSigById.get(rid);
    roomMediaSigById.set(rid, sig);
    if (prev !== undefined && prev !== sig) {
      roomMediaBustById.set(rid, String(Date.now()));
    }
    return roomMediaBustById.get(rid) || '';
  }

  function trackFramesCatalogUpdate(catalog) {
    const list = Array.isArray(catalog) ? catalog : [];
    const sig = list.map((f) => `${f?.id || ''}:${f?.imageUrl || ''}:${f?.name || ''}`).join('|');
    const changed = Boolean(framesCatalogSig && framesCatalogSig !== sig);
    if (changed) {
      framesCatalogBustToken = String(Date.now());
    }
    framesCatalogSig = sig;
    return changed;
  }

  function syncVisibleFeedUserMedia(userObj) {
    const uKey = String(userObj?.key || '').trim();
    if (!uKey) return;
    const nextAvatar = userObj.avatarUrl !== undefined ? userObj.avatarUrl : userObj.avatar_url;
    const nextFrame = userObj.avatarFrame !== undefined ? userObj.avatarFrame : userObj.avatar_frame;
    for (const m of state.messages || []) {
      if (!m || m.sender_key !== uKey) continue;
      if (nextAvatar !== undefined) m.avatar_url = nextAvatar;
      if (nextFrame !== undefined) m.avatar_frame = nextFrame;
    }
    const feed = $('chatFeed');
    if (!feed) return;
    for (const m of state.messages || []) {
      if (!m || !m.id || m.sender_key !== uKey) continue;
      const row = feed.querySelector(`[data-msg-id="${CSS.escape(String(m.id))}"]`);
      const avTrigger = row?.querySelector('.msg-avatar-trigger');
      if (avTrigger) {
        avTrigger.innerHTML = formatAvatarHTML(m, '');
      }
    }
  }

  function patchUserInLists(userPatch) {
    if (!userPatch || !userPatch.key) return;
    if (typeof cacheUserCustomUiStyles === 'function') cacheUserCustomUiStyles(userPatch);
    const mediaChanged = trackUserMediaUpdate(userPatch);
    const applyPatch = (arr) => {
      if (!Array.isArray(arr)) return;
      for (let i = 0; i < arr.length; i += 1) {
        if (arr[i] && arr[i].key === userPatch.key) {
          arr[i] = { ...arr[i], ...userPatch };
        }
      }
    };
    applyPatch(state.roomUsers);
    applyPatch(state.onlineUsers);
    applyPatch(state.persistentMembers);
    if (mediaChanged) {
      syncVisibleFeedUserMedia(userPatch);
    }
  }

  function canUploadAnimatedGif(userObj = state.user) {
    if (!userObj) return false;
    if (userObj.role === 'site_owner' || userObj.isSupremeOwner) return true;
    if (userObj.isGuest || userObj.role === 'guest') return false;
    const ranks = Array.isArray(state.ranks) ? state.ranks : [];
    const topNonOwnerRanks = ranks
      .filter((r) => r && r.key !== 'site_owner' && r.key !== 'guest')
      .sort((a, b) => Number(b.power || 0) - Number(a.power || 0))
      .slice(0, 2);
    if (topNonOwnerRanks.length >= 2) {
      if (topNonOwnerRanks.some((r) => r.key === userObj.role)) return true;
      const minTopPower = Number(topNonOwnerRanks[1].power || 13);
      return Number(getRank(userObj.role)?.power || 0) >= minTopPower;
    }
    return (
      userObj.role === 'co_owner' ||
      userObj.role === 'general_admin' ||
      Number(getRank(userObj.role)?.power || 0) >= 13
    );
  }

  function syncProfileUploadControlsForRole(userObj = state.user) {
    const gifAllowed = canUploadAnimatedGif(userObj);
    if ($('custCoverFile')) $('custCoverFile').setAttribute('accept', 'image/*');
    if ($('custAvatarFile')) $('custAvatarFile').setAttribute('accept', 'image/*');
    if ($('custUploadCoverBtn')) {
      $('custUploadCoverBtn').title = gifAllowed
        ? 'رفع غلاف (يدعم GIF المتحركة و PNG و JPG)'
        : 'رفع غلاف (صور ثابتة مضغوطة — GIF للمالك وأعلى رتبتين فقط)';
    }
    if ($('custUploadAvatarBtn')) {
      $('custUploadAvatarBtn').title = gifAllowed
        ? 'تغيير الصورة الشخصية (يدعم GIF المتحركة)'
        : 'تغيير الصورة الشخصية (صور ثابتة مضغوطة — GIF للمالك وأعلى رتبتين فقط)';
    }
  }

  function isFeatureEnabled(settingKey) {
    return Number(state.settings?.[settingKey] ?? 1) !== 0;
  }

  function getRankTierMeta(roleKey) {
    const rk = getRank(roleKey || 'member');
    const key = String(rk?.key || roleKey || 'member').toLowerCase();
    const power = Number(rk?.power || 0);
    if (key === 'site_owner' || power >= 15) {
      return { tierClass: 'tier-owner', msgClass: 'rank-tier-owner', glowColor: 'rgba(251, 191, 36, 0.65)', rank: rk };
    }
    if (key === 'co_owner' || key === 'general_admin' || key === 'senior_admin' || (power >= 13 && power < 15)) {
      return { tierClass: 'tier-senior-admin', msgClass: 'rank-tier-admin', glowColor: 'rgba(220, 38, 38, 0.52)', rank: rk };
    }
    if (
      key === 'super_owner' || key === 'owner' || key === 'super_admin' || key === 'admin' ||
      key === 'supervisor' || key === 'moderator' || (power >= 9 && power < 13)
    ) {
      return { tierClass: 'tier-supervisor', msgClass: 'rank-tier-admin', glowColor: 'rgba(37, 99, 235, 0.52)', rank: rk };
    }
    if (key === 'royal_vip' || key === 'vip' || power === 7) {
      return { tierClass: 'tier-vip', msgClass: 'rank-tier-vip', glowColor: 'rgba(234, 179, 8, 0.6)', rank: rk };
    }
    if (key === 'premium' || key === 'royal_member' || power === 8 || power === 6) {
      return { tierClass: 'tier-premium', msgClass: 'rank-tier-vip', glowColor: 'rgba(124, 58, 237, 0.52)', rank: rk };
    }
    if (key === 'guest' || power <= 1) {
      return { tierClass: 'tier-guest', msgClass: 'rank-tier-member', glowColor: 'rgba(148, 163, 184, 0.24)', rank: rk };
    }
    return { tierClass: 'tier-member', msgClass: 'rank-tier-member', glowColor: 'rgba(15, 118, 110, 0.36)', rank: rk };
  }

  function rankStyleIconHtml(r) {
    if (r.image_url) {
      return `<img src="${escapeHtml(r.image_url)}" class="rank-badge-img" loading="lazy" decoding="async" alt="" />`;
    }
    if (r.badge_style && BUILT_IN_RANK_SVGS[r.badge_style]) {
      return BUILT_IN_RANK_SVGS[r.badge_style];
    }
    const styleObj = RANK_BADGE_STYLES.find((s) => s.id === r.badge_style);
    if (styleObj) {
      return `<i class="${escapeHtml(styleObj.iconClass)}"></i>`;
    }
    if (r.key === 'member') {
      return r.icon && r.icon !== '⭐' ? `<span>${escapeHtml(r.icon)}</span>` : '<i class="fa-solid fa-user"></i>';
    }
    return `<span>${escapeHtml(r.icon || '⭐')}</span>`;
  }

  function roleBadgeHTML(roleKey, compact = false) {
    const r = getRank(roleKey);
    const meta = getRankTierMeta(roleKey);
    const styleClass = r.badge_style ? `rank-badge-style-${escapeHtml(r.badge_style)}` : '';
    const iconHtml = rankStyleIconHtml(r);
    if (compact) {
      return `<span class="rank-icon-mini ${meta.tierClass} ${styleClass}" title="${escapeHtml(r.label)}" style="background:${escapeHtml(r.bg_color)};color:${escapeHtml(r.text_color)}">${iconHtml}</span>`;
    }
    return `<span class="rank-badge rank-capsule ${meta.tierClass} ${styleClass}" style="background:${escapeHtml(r.bg_color)};color:${escapeHtml(r.text_color)}">${iconHtml}<span>${escapeHtml(r.label)}</span></span>`;
  }

  const uiCustomStyleByKey = new Map();
  try {
    const rawCache = JSON.parse(localStorage.getItem(CUSTOM_UI_CACHE_KEY) || '{}');
    if (rawCache && typeof rawCache === 'object') {
      Object.entries(rawCache).forEach(([k, v]) => {
        if (k && v && typeof v === 'object') uiCustomStyleByKey.set(String(k), v);
      });
    }
  } catch {
    // ignore storage errors
  }

  function persistUiCustomStyleCache() {
    try {
      const entries = Array.from(uiCustomStyleByKey.entries()).slice(-120);
      localStorage.setItem(CUSTOM_UI_CACHE_KEY, JSON.stringify(Object.fromEntries(entries)));
    } catch {
      // ignore quota errors
    }
  }

  function cacheUserCustomUiStyles(userObj) {
    if (!userObj) return;
    const uKey = String(userObj.sender_key || userObj.key || '').trim();
    if (!uKey) return;
    const cf = userObj.customFields || userObj.custom_fields;
    if (!cf || typeof cf !== 'object') return;
    const picked = {};
    [
      'ui_name_font_family', 'ui_msg_font_family', 'ui_name_font_style',
      'ui_msg_font_style', 'ui_msg_glow', 'ui_msg_bg', 'presence_status'
    ].forEach((k) => {
      if (cf[k] !== undefined) picked[k] = String(cf[k] || '').trim();
    });
    if (Object.keys(picked).length > 0) {
      const prev = uiCustomStyleByKey.get(uKey) || {};
      uiCustomStyleByKey.set(uKey, { ...prev, ...picked });
      persistUiCustomStyleCache();
    }
  }

  function getMergedUserCustomFields(userObj) {
    if (!userObj || typeof userObj !== 'object') return {};
    const uKey = String(userObj.sender_key || userObj.key || '').trim();
    const out = {};
    if (uKey && uiCustomStyleByKey.has(uKey)) {
      Object.assign(out, uiCustomStyleByKey.get(uKey));
    }
    if (uKey) {
      if (state.user?.key === uKey && state.user.customFields && typeof state.user.customFields === 'object') {
        Object.assign(out, state.user.customFields);
      } else {
        const listHit = (state.roomUsers || []).find((x) => x?.key === uKey && x.customFields)
          || (state.onlineUsers || []).find((x) => x?.key === uKey && x.customFields)
          || (state.persistentMembers || []).find((x) => x?.key === uKey && x.customFields);
        if (listHit?.customFields && typeof listHit.customFields === 'object') {
          Object.assign(out, listHit.customFields);
        }
      }
    }
    const directCf = userObj.customFields || userObj.custom_fields;
    if (directCf && typeof directCf === 'object') {
      Object.assign(out, directCf);
    }
    return out;
  }

  const IGNORED_USERS_STORAGE_PREFIX = 'asil_ignored_users_v1:';
  const LOGIN_AUTO_PREF_KEY = 'asil_auto_login_pref_v1';

  function parsePrivacySettings(userObj = state.user) {
    const cf = getMergedUserCustomFields(userObj);
    const mask = String(cf.priv_mask || '1111111').padEnd(7, '1');
    return {
      age: mask[0] !== '0',
      gender: mask[1] !== '0',
      location: mask[2] !== '0',
      friends: mask[3] !== '0',
      gifts: mask[4] !== '0',
      points: mask[5] !== '0',
      pmRequests: mask[6] !== '0' && userObj?.allowPm !== false
    };
  }

  function encodePrivacyMask(priv = {}) {
    return [
      priv.age !== false ? '1' : '0',
      priv.gender !== false ? '1' : '0',
      priv.location !== false ? '1' : '0',
      priv.friends !== false ? '1' : '0',
      priv.gifts !== false ? '1' : '0',
      priv.points !== false ? '1' : '0',
      priv.pmRequests !== false ? '1' : '0'
    ].join('');
  }

  function parseRecordFlags(userObj = state.user) {
    const cf = getMergedUserCustomFields(userObj);
    const raw = String(cf.rec_flags || '11').padEnd(2, '1');
    return {
      recordVisits: raw[0] !== '0',
      recordActivity: raw[1] !== '0'
    };
  }

  function getIgnoredStorageKey() {
    return `${IGNORED_USERS_STORAGE_PREFIX}${String(state.user?.key || 'anon')}`;
  }

  function getIgnoredUserKeys() {
    const set = new Set();
    const cf = state.user?.customFields && typeof state.user.customFields === 'object' ? state.user.customFields : {};
    const remoteList = String(cf.ignored_keys || '').split(',').map((s) => s.trim()).filter(Boolean);
    for (const k of remoteList) set.add(k);
    try {
      const localRaw = JSON.parse(localStorage.getItem(getIgnoredStorageKey()) || '[]');
      if (Array.isArray(localRaw)) {
        for (const k of localRaw) {
          if (k) set.add(String(k).trim());
        }
      }
    } catch {
      // ignore storage errors
    }
    return Array.from(set);
  }

  function isUserIgnored(targetKey) {
    const k = String(targetKey || '').trim();
    if (!k) return false;
    if (state.user?.key && k === state.user.key) return false;
    if (k.startsWith('system:') || k.startsWith('virtual:')) return false;
    return getIgnoredUserKeys().includes(k);
  }

  async function setUserIgnored(targetKey, shouldIgnore) {
    const k = String(targetKey || '').trim();
    if (!k) return [];
    const current = new Set(getIgnoredUserKeys());
    if (shouldIgnore) current.add(k);
    else current.delete(k);
    const list = Array.from(current).slice(0, 12);
    try {
      localStorage.setItem(getIgnoredStorageKey(), JSON.stringify(list));
    } catch {
      // ignore
    }
    if (state.user && !state.user.isGuest) {
      await commitUserCustomizationPatch({
        customFields: { ignored_keys: list.join(',').slice(0, 175) }
      }, { silentToast: true });
    }
    renderAllMessages({ preserveScrollIfReadingUp: true });
    renderRoomUsers(true);
    return list;
  }

  function parseColoredBorderConfig(userObj) {
    if (!userObj || state.simpleMode) return null;
    const cf = getMergedUserCustomFields(userObj);
    const raw = String(cf.colored_border || '').trim();
    if (!raw) return null;
    const [hexRaw, styleRaw, widthRaw] = raw.split('|');
    const color = /^#[0-9a-f]{6}$/i.test(String(hexRaw || '').trim()) ? String(hexRaw).trim() : '';
    if (!color) return null;
    const style = ['solid', 'double', 'dashed', 'glow'].includes(styleRaw) ? styleRaw : 'solid';
    const width = Math.max(2, Math.min(5, Number(widthRaw) || 3));
    return { color, style, width };
  }

  function getColoredBorderInlineStyle(userObj) {
    const cfg = parseColoredBorderConfig(userObj);
    if (!cfg) return '';
    if (cfg.style === 'glow') {
      return `border:${cfg.width}px solid ${cfg.color};box-shadow:0 0 10px ${cfg.color},0 0 18px ${cfg.color}88;`;
    }
    return `border:${cfg.width}px ${cfg.style} ${cfg.color};`;
  }

  function getProfileAccentColor(userObj) {
    if (!userObj || state.simpleMode) return '';
    const cf = getMergedUserCustomFields(userObj);
    const raw = String(cf.profile_accent || '').trim();
    return /^#[0-9a-f]{6}$/i.test(raw) ? raw : '';
  }

  async function commitUserCustomizationPatch(patchBody = {}, opts = {}) {
    if (!state.user || state.user.isGuest) {
      throw new Error('حفظ التعديلات متاح للأعضاء المسجلين فقط.');
    }
    if (patchBody && typeof patchBody.bio === 'string') {
      const bioCheck = checkTextAgainstChatProtections(patchBody.bio, state.user);
      if (bioCheck.blocked) {
        throw new Error(bioCheck.reason);
      }
    }
    const existingCf = (state.user.customFields && typeof state.user.customFields === 'object')
      ? { ...state.user.customFields }
      : {};
    const nextCf = patchBody.customFields && typeof patchBody.customFields === 'object'
      ? { ...existingCf, ...patchBody.customFields }
      : existingCf;
    const payload = {
      ...patchBody,
      customFields: nextCf
    };
    const res = await api('/api/profile/customize', { method: 'POST', body: payload });
    if (res?.user) {
      state.user = res.user;
    } else {
      state.user = { ...state.user, ...payload, customFields: nextCf };
    }
    cacheUserCustomUiStyles(state.user);
    patchUserInLists(state.user);
    persistSessionState(state.user, state.token, state.sessionId);
    window.AsilRealtime?.updateUser?.(state.user);
    syncLocalMirror();
    renderUserIdentity();
    renderRoomUsers();
    renderAllMessages({ preserveScrollIfReadingUp: true });
    if ($('customizeModal') && !$('customizeModal').classList.contains('hidden')) {
      updateCustomizePreview();
    }
    if (!opts.silentToast) {
      showToast(opts.toastMsg || 'تم حفظ التعديلات في Firebase بنجاح!');
    }
    return state.user;
  }

  function normalizeUiFontStyle(raw) {
    const clean = String(raw || '').trim().replace(/\s+/g, '');
    if (/^HeavyItalic$/i.test(clean)) return 'HeavyItalic';
    if (/^Heavy$/i.test(clean)) return 'Heavy';
    if (/^BoldItalic$/i.test(clean)) return 'BoldItalic';
    if (/^Bold$/i.test(clean)) return 'Bold';
    if (/^Italic$/i.test(clean)) return 'Italic';
    return 'Normal';
  }

  function mapUiStyleToServer(raw) {
    const norm = normalizeUiFontStyle(raw);
    if (norm === 'Heavy') return 'Bold';
    if (norm === 'HeavyItalic') return 'BoldItalic';
    return norm;
  }

  function mapUiFontToServer(raw) {
    const clean = String(raw || '').trim();
    const serverFonts = [
      'Lemonada', 'Cairo', 'Amiri', 'Aref Ruqaa', 'Reem Kufi',
      'Tajawal', 'Lalezar', 'Changa', 'Marhey', 'Rakkas', 'Almarai'
    ];
    return serverFonts.includes(clean) ? clean : 'Cairo';
  }

  function getFontWeightItalicCss(styleVal) {
    const norm = normalizeUiFontStyle(styleVal);
    if (norm === 'Heavy') return { weight: '900', style: 'normal' };
    if (norm === 'HeavyItalic') return { weight: '900', style: 'italic' };
    if (norm === 'Bold') return { weight: '800', style: 'normal' };
    if (norm === 'BoldItalic') return { weight: '800', style: 'italic' };
    if (norm === 'Italic') return { weight: '600', style: 'italic' };
    return { weight: '600', style: 'normal' };
  }

  function resolveFontFamilyCss(ff) {
    const clean = String(ff || '').trim();
    const allowed = [
      'Cairo', 'Tajawal', 'Amiri', 'Lemonada', 'Kalam', 'Comfortaa', 'Orbitron',
      'Aref Ruqaa', 'Reem Kufi', 'Lalezar', 'Changa', 'Marhey', 'Rakkas', 'Almarai'
    ];
    if (!clean || clean === 'Normal' || !allowed.includes(clean)) return "'Cairo', 'Tajawal', sans-serif";
    return `'${escapeHtml(clean)}', 'Cairo', 'Tajawal', sans-serif`;
  }

  function canManageTargetUser(target) {
    if (!state.user || !target) return false;
    if (target.key && target.key === state.user.key) return false;
    if (
      target.isSupremeOwner ||
      target.role === 'site_owner' ||
      String(target.email || '').toLowerCase() === 'a38125923@gmail.com'
    ) {
      return false;
    }
    if (state.user.role === 'site_owner') return true;
    const myPower = Number(getRank(state.user.role)?.power) || 0;
    const targetPower = Number(getRank(target.role)?.power) || 0;
    return myPower > targetPower;
  }

  function getAssignableRanksForActor(targetRoom = state.currentRoom) {
    if (!state.user || state.user.isGuest) return [];
    const isOwner = state.user.role === 'site_owner' || Boolean(state.user.isSupremeOwner);
    const allRanks = (state.ranks || []).filter((r) => r.key !== 'guest' && r.key !== 'site_owner');
    if (isOwner) {
      return [...allRanks].sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));
    }
    const myRank = getRank(state.user.role);
    const myPower = Number(myRank?.power || 0);
    const hasCustomSetRank = Boolean(getEffectiveCustomPermissions(state.user)?.set_rank);
    if (myPower <= 1 && !hasCustomSetRank) return [];
    const allowedSet = new Set();
    if (Array.isArray(myRank?.assignable_roles) && myRank.assignable_roles.length > 0) {
      myRank.assignable_roles.forEach((k) => {
        if (k) allowedSet.add(String(k));
      });
    } else {
      const ceiling = Number(myRank?.max_assignable_rank) || 0;
      allRanks.forEach((r) => {
        if (Number(r.power) <= ceiling) allowedSet.add(r.key);
      });
    }
    if ((hasCustomSetRank || hasPerm('set_rank')) && allowedSet.size === 0) {
      allRanks.forEach((r) => {
        if (Number(r.power) > 1 && Number(r.power) < myPower) allowedSet.add(r.key);
      });
    }
    const isRoomOwner = Boolean(
      targetRoom?.owner_user_id &&
      state.user?.userId &&
      Number(targetRoom.owner_user_id) === Number(state.user.userId)
    );
    if (isRoomOwner && targetRoom?.owner_perms?.assign_roles && Array.isArray(targetRoom.owner_allowed_roles)) {
      targetRoom.owner_allowed_roles.forEach((k) => {
        if (k) allowedSet.add(String(k));
      });
    }
    return allRanks
      .filter((r) => allowedSet.has(r.key) && Number(r.power) > 1 && Number(r.power) < myPower)
      .sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));
  }

  function isExclusiveOwnerObj(userObj) {
    if (!userObj) return false;
    const uKey = String(userObj.sender_key || userObj.key || '');
    if (uKey === 'system:quizbot' || uKey === 'system:official') return false;
    const role = userObj.sender_role || userObj.role || '';
    const email = String(userObj.email || '').toLowerCase();
    return role === 'site_owner' || Boolean(userObj.isSupremeOwner) || email === 'a38125923@gmail.com';
  }

  function isModerationBypassOwner(userObj = state.user) {
    if (!userObj) return false;
    if (isExclusiveOwnerObj(userObj)) return true;
    const role = String(userObj.sender_role || userObj.role || '').trim().toLowerCase();
    return role === 'site_owner' || role === 'owner' || Boolean(userObj.isSupremeOwner);
  }

  function normalizeModerationPhrase(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\u0640\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\s\u00A0]+/g, ' ')
      .trim();
  }

  function escapeModerationRegex(str) {
    return String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function normalizeExternalLinkFilterPayload(raw) {
    const obj = raw && typeof raw === 'object' ? raw : {};
    const list = Array.isArray(obj.blockedDomains)
      ? obj.blockedDomains.map((d) => String(d || '').trim().toLowerCase()).filter(Boolean)
      : [];
    const seen = new Set();
    const dedup = [];
    for (const item of list) {
      if (!seen.has(item)) {
        seen.add(item);
        dedup.push(item);
      }
    }
    return {
      blockAllExternal: Boolean(obj.blockAllExternal),
      blockedDomains: dedup
    };
  }

  let externalLinksFilterUnsub = null;

  function detachExternalLinksFilterListener() {
    if (typeof externalLinksFilterUnsub === 'function') {
      try { externalLinksFilterUnsub(); } catch { /* ignore */ }
    }
    externalLinksFilterUnsub = null;
  }

  async function attachExternalLinksFilterListener() {
    if (!state.token || !state.user) return;
    if (externalLinksFilterUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'external_links_filter');
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          state.externalLinkFilter = normalizeExternalLinkFilterPayload(snap.data());
        }
      } catch {
        // ignore initial read fallback
      }
      if (!state.token || externalLinksFilterUnsub) return;
      externalLinksFilterUnsub = onSnapshot(ref, (snap) => {
        if (!state.token) return;
        state.externalLinkFilter = normalizeExternalLinkFilterPayload(snap.exists() ? snap.data() : {});
      }, () => {});
    } catch {
      // ignore listener setup failure
    }
  }

  async function saveExternalLinksFilterToFirebase(nextFilter) {
    const clean = normalizeExternalLinkFilterPayload(nextFilter);
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      throw new Error('إعدادات Firebase غير متاحة حالياً.');
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    const ref = doc(sdk.db, 'site_settings', 'external_links_filter');
    const payload = {
      blockAllExternal: clean.blockAllExternal,
      blockedDomains: clean.blockedDomains,
      updatedAt: Date.now(),
      updatedBy: String(state.user?.key || state.user?.name || 'owner')
    };
    await setDoc(ref, payload, { merge: true });
    state.externalLinkFilter = clean;
    return clean;
  }

  const EMOJI_POP_TAB_DEFS = [
    { key: 'faces', defaultTitle: 'وجوه', iconClass: 'fa-regular fa-face-smile' },
    { key: 'hearts', defaultTitle: 'قلوب وحب', iconClass: 'fa-solid fa-heart' },
    { key: 'arabic_stickers', defaultTitle: 'ملصقات عربية', iconClass: 'fa-solid fa-star' },
    { key: 'animated', defaultTitle: 'متحركة', iconClass: 'fa-solid fa-wand-magic-sparkles' },
    { key: 'custom', defaultTitle: 'سمايلات الموقع', iconClass: 'fa-solid fa-crown' }
  ];

  function normalizeEmojiSectionNamesPayload(raw) {
    const src = raw && typeof raw === 'object' ? (raw.names && typeof raw.names === 'object' ? raw.names : raw) : {};
    const out = {};
    for (const def of EMOJI_POP_TAB_DEFS) {
      out[def.key] = String(src[def.key] || '').trim().slice(0, 32);
    }
    return out;
  }

  let emojiSectionNamesUnsub = null;
  let _lastEmojiTabsSig = '';

  function detachEmojiSectionNamesListener() {
    if (typeof emojiSectionNamesUnsub === 'function') {
      try { emojiSectionNamesUnsub(); } catch { /* ignore */ }
    }
    emojiSectionNamesUnsub = null;
  }

  async function attachEmojiSectionNamesListener() {
    if (!state.token || !state.user) return;
    if (emojiSectionNamesUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'emoji_section_names');
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          state.emojiSectionNames = normalizeEmojiSectionNamesPayload(snap.data());
          renderEmojiPopoverTabs();
        }
      } catch {
        // ignore initial read error
      }
      if (!state.token || emojiSectionNamesUnsub) return;
      emojiSectionNamesUnsub = onSnapshot(ref, (snap) => {
        if (!state.token) return;
        state.emojiSectionNames = normalizeEmojiSectionNamesPayload(snap.exists() ? snap.data() : {});
        renderEmojiPopoverTabs();
      }, () => {});
    } catch {
      // ignore listener errors
    }
  }

  async function saveEmojiSectionNamesToFirebase(nextNames) {
    const clean = normalizeEmojiSectionNamesPayload(nextNames);
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      throw new Error('إعدادات Firebase غير متاحة حالياً.');
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    const ref = doc(sdk.db, 'site_settings', 'emoji_section_names');
    await setDoc(ref, {
      names: clean,
      updatedAt: Date.now(),
      updatedBy: String(state.user?.key || state.user?.name || 'owner')
    }, { merge: true });
    state.emojiSectionNames = clean;
    renderEmojiPopoverTabs();
    return clean;
  }

  function renderEmojiPopoverTabs() {
    const tabsBar = $('emojiPopoverTabs');
    if (!tabsBar) return;
    const activeTab = VALID_EMOJI_SECTIONS.includes(state.activeEmojiTab) ? state.activeEmojiTab : 'faces';
    const names = normalizeEmojiSectionNamesPayload(state.emojiSectionNames);
    const sig = `${activeTab}|${JSON.stringify(names)}`;
    if (sig === _lastEmojiTabsSig && tabsBar.childElementCount === EMOJI_POP_TAB_DEFS.length) return;
    _lastEmojiTabsSig = sig;
    tabsBar.innerHTML = EMOJI_POP_TAB_DEFS.map((def) => {
      const customLabel = names[def.key];
      const titleText = customLabel || def.defaultTitle;
      const inner = customLabel
        ? `<span class="ep-tab-name">${escapeHtml(customLabel)}</span>`
        : `<i class="${def.iconClass}"></i>`;
      return `<button type="button" class="ep-tab${def.key === activeTab ? ' active' : ''}" data-ep-tab="${def.key}" title="${escapeHtml(titleText)}" aria-label="${escapeHtml(titleText)}">${inner}</button>`;
    }).join('');
  }

  // ==========================================
  // ROLE PERMISSIONS MATRIX, CUSTOM PERMISSIONS & ROOM ICONS (FIREBASE REALTIME)
  // ==========================================
  const CUSTOM_PERM_OPTIONS = [
    { key: 'mute', label: 'كتم' },
    { key: 'kick', label: 'طرد' },
    { key: 'ban', label: 'حظر' },
    { key: 'delete_msg', label: 'حذف رسالة' },
    { key: 'clear_room', label: 'مسح الغرفة' },
    { key: 'set_rank', label: 'تغيير الرتب' },
    { key: 'manage_rooms', label: 'إدارة الغرف' },
    { key: 'publish_news', label: 'نشر أخبار' },
    { key: 'stealth', label: 'تخفي' },
    { key: 'give_coins', label: 'منح روبي' },
    { key: 'use_addons', label: 'الإضافات' },
    { key: 'immune', label: 'الحصانة' },
    { key: 'send_links', label: 'إرسال الروابط' },
    { key: 'manage_ads', label: 'الإعلانات' },
    { key: 'manage_bot', label: 'البوت' },
    { key: 'paste_text', label: 'لصق الرسائل' }
  ];

  function normalizeRolePermissionsMatrixPayload(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const rawPerms = src.rolePermissions && typeof src.rolePermissions === 'object' ? src.rolePermissions : {};
    const rawCeil = src.roleCeilings && typeof src.roleCeilings === 'object' ? src.roleCeilings : {};
    const rawMaxLens = src.roleMaxMsgLengths && typeof src.roleMaxMsgLengths === 'object' ? src.roleMaxMsgLengths : {};
    const rolePermissions = {};
    const roleCeilings = {};
    const roleMaxMsgLengths = {};
    Object.keys(rawPerms).forEach((roleKey) => {
      const cleanRole = String(roleKey || '').trim();
      const map = rawPerms[roleKey];
      if (!cleanRole || !map || typeof map !== 'object') return;
      const cleanMap = {};
      Object.keys(map).forEach((pKey) => {
        const cleanP = String(pKey || '').trim();
        if (cleanP) cleanMap[cleanP] = Boolean(map[pKey]);
      });
      rolePermissions[cleanRole] = cleanMap;
    });
    Object.keys(rawCeil).forEach((roleKey) => {
      const cleanRole = String(roleKey || '').trim();
      if (!cleanRole) return;
      const num = Math.max(0, Math.floor(Number(rawCeil[roleKey]) || 0));
      roleCeilings[cleanRole] = num;
    });
    Object.keys(rawMaxLens).forEach((roleKey) => {
      const cleanRole = String(roleKey || '').trim();
      if (!cleanRole) return;
      const rawVal = rawMaxLens[roleKey];
      if (rawVal === undefined || rawVal === null || String(rawVal).trim() === '') return;
      const num = Math.floor(Number(rawVal));
      if (Number.isFinite(num) && num >= 1) {
        roleMaxMsgLengths[cleanRole] = num;
      }
    });
    return { rolePermissions, roleCeilings, roleMaxMsgLengths };
  }

  function mergeSavedRolePermissionsIntoRanks(ranksList) {
    const list = Array.isArray(ranksList) ? ranksList : [];
    const matrixPerms = state.rolePermissions && typeof state.rolePermissions === 'object' ? state.rolePermissions : {};
    const matrixCeils = state.roleCeilings && typeof state.roleCeilings === 'object' ? state.roleCeilings : {};
    const matrixMaxLens = state.roleMaxMsgLengths && typeof state.roleMaxMsgLengths === 'object' ? state.roleMaxMsgLengths : {};
    return list.map((r) => {
      if (!r || !r.key) return r;
      const rp = matrixPerms[r.key];
      const rc = matrixCeils[r.key];
      const rml = matrixMaxLens[r.key];
      if (!rp && rc === undefined && rml === undefined) return r;
      return {
        ...r,
        max_assignable_rank: rc !== undefined ? Math.max(0, Number(rc) || 0) : r.max_assignable_rank,
        max_msg_length: rml !== undefined && Number(rml) >= 1 ? Math.floor(Number(rml)) : r.max_msg_length,
        permissions: {
          ...(r.permissions && typeof r.permissions === 'object' ? r.permissions : {}),
          ...(rp && typeof rp === 'object' ? rp : {})
        }
      };
    });
  }

  function applyRolePermissionsMatrixToState(payload, opts = {}) {
    const norm = normalizeRolePermissionsMatrixPayload(payload);
    state.rolePermissions = norm.rolePermissions;
    state.roleCeilings = norm.roleCeilings;
    state.roleMaxMsgLengths = norm.roleMaxMsgLengths;
    if (Array.isArray(state.ranks) && state.ranks.length) {
      state.ranks = mergeSavedRolePermissionsIntoRanks(state.ranks);
    }
    state._lastRanksSig = '';
    if (opts.rerender !== false) {
      _lastIdentityRenderSig = '';
      renderUserIdentity();
      renderRoomUsers();
      renderRoomBanner();
      syncConditionalModerationAndRoomUi();
      syncMessageCharLimitAndCounter();
      ensureAdminUiMounted();
    }
    return norm;
  }

  let rolePermissionsUnsub = null;
  let userCustomPermsUnsub = null;
  let userCustomPermsUid = '';
  let roomIconsUnsub = null;

  function detachRolePermissionsListener() {
    if (typeof rolePermissionsUnsub === 'function') {
      try { rolePermissionsUnsub(); } catch { /* ignore */ }
    }
    rolePermissionsUnsub = null;
  }

  async function loadRolePermissionsFromFirebase() {
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      return { rolePermissions: state.rolePermissions || {}, roleCeilings: state.roleCeilings || {}, roleMaxMsgLengths: state.roleMaxMsgLengths || {} };
    }
    try {
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) {
        return { rolePermissions: state.rolePermissions || {}, roleCeilings: state.roleCeilings || {}, roleMaxMsgLengths: state.roleMaxMsgLengths || {} };
      }
      const { doc, getDoc } = sdk.mods.fsMod;
      const snap = await getDoc(doc(sdk.db, 'site_settings', 'rolePermissions'));
      if (snap.exists()) {
        return applyRolePermissionsMatrixToState(snap.data(), { rerender: true });
      }
    } catch {
      // ignore read failure
    }
    return { rolePermissions: state.rolePermissions || {}, roleCeilings: state.roleCeilings || {}, roleMaxMsgLengths: state.roleMaxMsgLengths || {} };
  }

  async function attachRolePermissionsListener() {
    if (!state.token || !state.user) return;
    if (rolePermissionsUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'rolePermissions');
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          applyRolePermissionsMatrixToState(snap.data(), { rerender: true });
        }
      } catch {
        // ignore initial read fallback
      }
      if (!state.token || rolePermissionsUnsub) return;
      rolePermissionsUnsub = onSnapshot(ref, (snap) => {
        if (!state.token) return;
        applyRolePermissionsMatrixToState(snap.exists() ? snap.data() : {}, { rerender: true });
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  async function saveRolePermissionsMatrixToFirebase(rolePermissions, roleCeilings, roleMaxMsgLengths) {
    const clean = normalizeRolePermissionsMatrixPayload({
      rolePermissions,
      roleCeilings,
      roleMaxMsgLengths: roleMaxMsgLengths !== undefined ? roleMaxMsgLengths : (state.roleMaxMsgLengths || {})
    });
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      throw new Error('إعدادات Firebase غير متاحة حالياً.');
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    const ref = doc(sdk.db, 'site_settings', 'rolePermissions');
    await setDoc(ref, {
      rolePermissions: clean.rolePermissions,
      roleCeilings: clean.roleCeilings,
      roleMaxMsgLengths: clean.roleMaxMsgLengths,
      updatedAt: Date.now(),
      updatedBy: String(state.user?.key || state.user?.name || 'owner')
    }, { merge: true });
    applyRolePermissionsMatrixToState(clean, { rerender: true });
    return clean;
  }

  let quizExchangeRateUnsub = null;

  function sanitizeQuizExchangeRateValue(raw) {
    const n = Math.floor(Number(raw));
    return (Number.isFinite(n) && n >= 1) ? n : 10;
  }

  function detachQuizExchangeRateListener() {
    if (typeof quizExchangeRateUnsub === 'function') {
      try { quizExchangeRateUnsub(); } catch { /* ignore */ }
    }
    quizExchangeRateUnsub = null;
  }

  async function loadQuizExchangeRateFromFirebase() {
    const fallback = Math.max(1, Number(state.quizExchangeRate) || 10);
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      return fallback;
    }
    try {
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return fallback;
      const { doc, getDoc } = sdk.mods.fsMod;
      const snap = await getDoc(doc(sdk.db, 'site_settings', 'quiz_exchange'));
      if (snap.exists()) {
        const rate = sanitizeQuizExchangeRateValue(snap.data()?.pointsPerRuby ?? snap.data()?.rate);
        state.quizExchangeRate = rate;
        return rate;
      }
    } catch {
      // ignore read failure
    }
    return fallback;
  }

  async function attachQuizExchangeRateListener() {
    if (!state.token || !state.user) return;
    if (quizExchangeRateUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'quiz_exchange');
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          state.quizExchangeRate = sanitizeQuizExchangeRateValue(snap.data()?.pointsPerRuby ?? snap.data()?.rate);
        }
      } catch {
        // ignore initial read fallback
      }
      if (!state.token || quizExchangeRateUnsub) return;
      quizExchangeRateUnsub = onSnapshot(ref, (snap) => {
        if (!state.token) return;
        if (snap.exists()) {
          state.quizExchangeRate = sanitizeQuizExchangeRateValue(snap.data()?.pointsPerRuby ?? snap.data()?.rate);
        }
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  async function saveQuizExchangeRateToFirebase(rawRate) {
    const cleanRate = sanitizeQuizExchangeRateValue(rawRate);
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      throw new Error('إعدادات Firebase غير متاحة حالياً.');
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    const ref = doc(sdk.db, 'site_settings', 'quiz_exchange');
    await setDoc(ref, {
      pointsPerRuby: cleanRate,
      updatedAt: Date.now(),
      updatedBy: String(state.user?.key || state.user?.name || 'owner')
    }, { merge: true });
    state.quizExchangeRate = cleanRate;
    return cleanRate;
  }

  let radioStationsV3Unsub = null;
  let radioV3ServerSyncInFlight = false;

  function detachRadioStationsV3Listener() {
    if (typeof radioStationsV3Unsub === 'function') {
      try { radioStationsV3Unsub(); } catch { /* ignore */ }
    }
    radioStationsV3Unsub = null;
  }

  function applyAuthoritativeRadioStations(stationsList) {
    const clean = sanitizeRadioStationsList(stationsList);
    if (!clean.length) return;
    state.shopItems.radioStations = clean;
    if (!state.radioPlaying && !clean.some((st) => st.id === state.selectedRadioId)) {
      state.selectedRadioId = clean[0].id;
    }
    renderRadioStationsPopover();
  }

  async function saveRadioStationsV3ToFirebase(stationsList, extraFields = {}) {
    const clean = sanitizeRadioStationsList(stationsList);
    if (!clean.length) return clean;
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      state.radioCleanedV3 = true;
      applyAuthoritativeRadioStations(clean);
      return clean;
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      state.radioCleanedV3 = true;
      applyAuthoritativeRadioStations(clean);
      return clean;
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    const ref = doc(sdk.db, 'site_settings', 'radio_stations_v3');
    await setDoc(ref, {
      radioCleanedV3: true,
      syncedToServerV3: true,
      stations: clean,
      updatedAt: Date.now(),
      updatedBy: String(state.user?.key || state.user?.name || 'owner'),
      ...extraFields
    }, { merge: true });
    state.radioCleanedV3 = true;
    state.radioServerSyncedV3 = true;
    applyAuthoritativeRadioStations(clean);
    return clean;
  }

  async function syncCleanedRadioStationsToServerOnce(stationsList, fsRef, setDocFn) {
    if (radioV3ServerSyncInFlight || !isExclusiveOwnerObj(state.user)) return false;
    const clean = sanitizeRadioStationsList(stationsList);
    if (!clean.length) return false;
    radioV3ServerSyncInFlight = true;
    try {
      const res = await api('/api/owner/command', {
        method: 'POST',
        body: { action: 'save_radio_stations', stations: clean }
      });
      if (res?.ok) {
        state.radioServerSyncedV3 = true;
        if (fsRef && typeof setDocFn === 'function') {
          await setDocFn(fsRef, {
            radioCleanedV3: true,
            syncedToServerV3: true,
            stations: clean,
            updatedAt: Date.now(),
            updatedBy: String(state.user?.key || state.user?.name || 'owner')
          }, { merge: true }).catch(() => {});
        }
        return true;
      }
    } catch {
      // ignore transient sync failure; will retry cleanly on next owner session
    } finally {
      radioV3ServerSyncInFlight = false;
    }
    return false;
  }

  async function attachRadioStationsV3Listener() {
    if (!state.token || !state.user) return;
    if (radioStationsV3Unsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, setDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'radio_stations_v3');
      const isOwner = isExclusiveOwnerObj(state.user);

      try {
        const snap = await getDoc(ref);
        const data = snap.exists() ? (snap.data() || {}) : {};
        const alreadyCleaned = data.radioCleanedV3 === true;
        const serverSynced = data.syncedToServerV3 === true;

        if (!alreadyCleaned) {
          const cleanList = CLEAN_RADIO_STATIONS_V3.map((x) => ({ ...x }));
          state.radioCleanedV3 = true;
          state.radioServerSyncedV3 = false;
          applyAuthoritativeRadioStations(cleanList);
          await setDoc(ref, {
            radioCleanedV3: true,
            syncedToServerV3: false,
            stations: cleanList,
            cleanedAt: Date.now(),
            updatedAt: Date.now(),
            updatedBy: String(state.user?.key || state.user?.name || 'system')
          }, { merge: true }).catch(() => {});
          if (isOwner) {
            await syncCleanedRadioStationsToServerOnce(cleanList, ref, setDoc);
          }
        } else {
          state.radioCleanedV3 = true;
          state.radioServerSyncedV3 = serverSynced;
          const savedStations = sanitizeRadioStationsList(data.stations);
          if (savedStations.length) {
            applyAuthoritativeRadioStations(savedStations);
            if (isOwner && !serverSynced) {
              await syncCleanedRadioStationsToServerOnce(savedStations, ref, setDoc);
            }
          }
        }
      } catch {
        // ignore initial read fallback
      }

      if (!state.token || radioStationsV3Unsub) return;
      radioStationsV3Unsub = onSnapshot(ref, (snap) => {
        if (!state.token || !snap.exists()) return;
        const data = snap.data() || {};
        if (data.radioCleanedV3 === true) {
          state.radioCleanedV3 = true;
          state.radioServerSyncedV3 = data.syncedToServerV3 === true;
          const savedStations = sanitizeRadioStationsList(data.stations);
          if (savedStations.length) {
            applyAuthoritativeRadioStations(savedStations);
          }
        }
      }, () => {});
    } catch {
      // ignore listener setup failure
    }
  }

  function detachUserCustomPermissionsListener() {
    if (typeof userCustomPermsUnsub === 'function') {
      try { userCustomPermsUnsub(); } catch { /* ignore */ }
    }
    userCustomPermsUnsub = null;
    userCustomPermsUid = '';
  }

  async function attachUserCustomPermissionsListener() {
    if (!state.token || !state.user || state.user.isGuest || !state.user.userId) return;
    const uid = String(state.user.userId);
    if (userCustomPermsUnsub && userCustomPermsUid === uid) return;
    detachUserCustomPermissionsListener();
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, onSnapshot } = sdk.mods.fsMod;
      userCustomPermsUid = uid;
      userCustomPermsUnsub = onSnapshot(doc(sdk.db, 'users', uid), (snap) => {
        if (!state.token || !state.user || !snap.exists()) return;
        const d = snap.data() || {};
        const nextCp = normalizeCustomPermissionsMap(d.customPermissions || d.custom_permissions);
        const prevCp = normalizeCustomPermissionsMap(state.user.customPermissions);
        if (JSON.stringify(nextCp) !== JSON.stringify(prevCp)) {
          state.user = { ...state.user, customPermissions: nextCp };
          if (state.token) persistSessionState(state.user, state.token, state.sessionId);
          _lastIdentityRenderSig = '';
          renderUserIdentity();
          renderRoomBanner();
          syncConditionalModerationAndRoomUi();
          ensureAdminUiMounted();
        }
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  async function saveUserCustomPermissionsToFirebase(targetUserId, customPermissions) {
    const cleanId = String(targetUserId || '').trim();
    if (!cleanId) throw new Error('معرّف العضو غير صالح.');
    const cleanMap = normalizeCustomPermissionsMap(customPermissions);
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      throw new Error('إعدادات Firebase غير متاحة حالياً.');
    }
    const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
    if (!sdk?.db || !sdk?.mods?.fsMod) {
      throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
    }
    const { doc, setDoc } = sdk.mods.fsMod;
    await setDoc(doc(sdk.db, 'users', cleanId), {
      customPermissions: cleanMap,
      updatedAt: Date.now()
    }, { merge: true });
    return cleanMap;
  }

  async function compressRoomIconFile(file) {
    const processed = await compressImageViaCanvas(file, 'room_icon');
    return processed.file;
  }

  async function uploadAndCompressRoomIcon(file, roomId = '') {
    const processed = await compressImageViaCanvas(file, 'room_icon');
    const qs = roomId ? `?roomId=${encodeURIComponent(roomId)}` : '';
    const up = await api(`/api/upload/wallpaper${qs}`, {
      method: 'POST',
      timeoutMs: 0,
      body: { imageData: processed.dataUrl, fileName: processed.fileName || 'room-icon.png' }
    });
    if (!up?.url) throw new Error('تعذر رفع أيقونة الغرفة.');
    return up.url;
  }

  const lastLocalRoomIconSetAt = new Map();

  function applyRoomIconsMapToState(iconsMap, { fromRemote = false } = {}) {
    const src = iconsMap && typeof iconsMap === 'object' ? iconsMap : {};
    const clean = {};
    const now = Date.now();
    Object.keys(src).forEach((rid) => {
      const k = String(rid || '').trim();
      if (!k) return;
      if (fromRemote) {
        const localAt = lastLocalRoomIconSetAt.get(k) || 0;
        if (localAt && now - localAt < 15000 && state.roomIconsById && Object.prototype.hasOwnProperty.call(state.roomIconsById, k)) {
          clean[k] = state.roomIconsById[k];
          return;
        }
      }
      clean[k] = String(src[rid] || '').trim();
    });
    if (fromRemote && state.roomIconsById) {
      Object.keys(state.roomIconsById).forEach((k) => {
        if (!Object.prototype.hasOwnProperty.call(clean, k)) {
          const localAt = lastLocalRoomIconSetAt.get(k) || 0;
          if (localAt && now - localAt < 15000) {
            clean[k] = state.roomIconsById[k];
          }
        }
      });
    }
    state.roomIconsById = clean;
    if (Array.isArray(state.rooms)) {
      state.rooms = state.rooms.map((r) => (r && r.id && Object.prototype.hasOwnProperty.call(clean, r.id)
        ? { ...r, iconUrl: clean[r.id], image_url: clean[r.id] }
        : r));
    }
    if (state.currentRoom?.id && Object.prototype.hasOwnProperty.call(clean, state.currentRoom.id)) {
      state.currentRoom = { ...state.currentRoom, iconUrl: clean[state.currentRoom.id], image_url: clean[state.currentRoom.id] };
    }
    renderRoomBanner();
    if (state.activeSlideDrawer === 'rooms' && $('slideSheetDrawer')?.classList.contains('open')) {
      openSlideSheetDrawer('rooms');
    }
  }

  function detachRoomIconsListener() {
    if (typeof roomIconsUnsub === 'function') {
      try { roomIconsUnsub(); } catch { /* ignore */ }
    }
    roomIconsUnsub = null;
  }

  async function attachRoomIconsListener() {
    if (!state.token || !state.user) return;
    if (roomIconsUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, getDoc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'room_icons');
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          applyRoomIconsMapToState(snap.data()?.icons || {}, { fromRemote: true });
        }
      } catch {
        // ignore initial read error
      }
      if (!state.token || roomIconsUnsub) return;
      roomIconsUnsub = onSnapshot(ref, (snap) => {
        if (!state.token) return;
        applyRoomIconsMapToState(snap.exists() ? (snap.data()?.icons || {}) : {}, { fromRemote: true });
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  function runPromiseWithSoftTimeout(promise, ms = 2500) {
    let timer = null;
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ __timedOut: true }), Math.max(200, Number(ms) || 2500));
    });
    return Promise.race([
      Promise.resolve(promise).catch(() => ({ __failed: true })),
      timeout
    ]).finally(() => {
      if (timer) clearTimeout(timer);
    });
  }

  async function saveRoomIconToFirebase(roomId, iconUrl) {
    const cleanId = String(roomId || '').trim();
    if (!cleanId) return '';
    const cleanUrl = String(iconUrl || '').trim();
    const nextIcons = { ...(state.roomIconsById || {}), [cleanId]: cleanUrl };
    lastLocalRoomIconSetAt.set(cleanId, Date.now());
    applyRoomIconsMapToState(nextIcons);

    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
      return cleanUrl;
    }
    try {
      const sdk = await runPromiseWithSoftTimeout(
        window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig),
        2500
      );
      if (!sdk || sdk.__timedOut || sdk.__failed || !sdk?.db || !sdk?.mods?.fsMod) {
        return cleanUrl;
      }
      const { doc, setDoc } = sdk.mods.fsMod;
      await runPromiseWithSoftTimeout(
        Promise.all([
          setDoc(doc(sdk.db, 'site_settings', 'room_icons'), {
            icons: { [cleanId]: cleanUrl },
            updatedAt: Date.now(),
            updatedBy: String(state.user?.key || state.user?.name || 'owner')
          }, { merge: true }),
          setDoc(doc(sdk.db, 'rooms', cleanId), {
            iconUrl: cleanUrl,
            image_url: cleanUrl,
            updatedAt: Date.now()
          }, { merge: true })
        ]),
        2500
      );
    } catch (err) {
      console.warn('[saveRoomIconToFirebase] background sync skipped:', err?.message || err);
    }
    return cleanUrl;
  }

  let ownerProfileIntroHideTimer = null;
  let ownerProfileIntroRemoveTimer = null;

  function clearOwnerProfileIntroTimers() {
    if (ownerProfileIntroHideTimer) {
      clearTimeout(ownerProfileIntroHideTimer);
      ownerProfileIntroHideTimer = null;
    }
    if (ownerProfileIntroRemoveTimer) {
      clearTimeout(ownerProfileIntroRemoveTimer);
      ownerProfileIntroRemoveTimer = null;
    }
    $('quOwnerIntroOverlay')?.remove();
  }

  function sanitizeOwnerProfileIntroUrl(raw) {
    const val = String(raw || '').trim();
    if (!val || val.length > 1500) return '';
    if (
      val.startsWith('/api/owner-intro') ||
      val.startsWith('/api/profile-media/') ||
      val.startsWith('/uploads/')
    ) {
      return val;
    }
    try {
      const u = new URL(val);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.toString();
    } catch {
      // invalid URL
    }
    return '';
  }

  async function loadOwnerProfileIntroFromFirebase({ force = false } = {}) {
    if (!force && state.ownerProfileIntro?.loaded) {
      return state.ownerProfileIntro;
    }
    try {
      if (state.firebaseWebConfig?.apiKey && window.AsilRealtime?.ensureFirebaseWebSdk) {
        const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig).catch(() => null);
        if (sdk?.db && sdk?.mods?.fsMod) {
          const { doc, getDoc } = sdk.mods.fsMod;
          const snap = await getDoc(doc(sdk.db, 'site_settings', 'owner_profile_intro'));
          const data = snap.exists() ? (snap.data() || {}) : {};
          const nextCfg = {
            enabled: Boolean(data.enabled),
            mediaUrl: sanitizeOwnerProfileIntroUrl(data.mediaUrl),
            updatedAt: Number(data.updatedAt) || 0,
            loaded: true
          };
          state.ownerProfileIntro = nextCfg;
          return nextCfg;
        }
      }
      const res = await api('/api/owner-intro/config', { timeoutMs: 45000 });
      const nextCfg = {
        enabled: Boolean(res?.enabled),
        mediaUrl: sanitizeOwnerProfileIntroUrl(res?.mediaUrl),
        updatedAt: Number(res?.updatedAt) || 0,
        loaded: true
      };
      state.ownerProfileIntro = nextCfg;
      return nextCfg;
    } catch {
      try {
        const res = await api('/api/owner-intro/config', { timeoutMs: 45000 });
        const nextCfg = {
          enabled: Boolean(res?.enabled),
          mediaUrl: sanitizeOwnerProfileIntroUrl(res?.mediaUrl),
          updatedAt: Number(res?.updatedAt) || 0,
          loaded: true
        };
        state.ownerProfileIntro = nextCfg;
        return nextCfg;
      } catch {
        return state.ownerProfileIntro || { enabled: false, mediaUrl: '', updatedAt: 0, loaded: false };
      }
    }
  }

  async function saveOwnerProfileIntroToFirebase({ enabled, mediaUrl } = {}) {
    const cleanUrl = sanitizeOwnerProfileIntroUrl(mediaUrl);
    if (String(mediaUrl || '').trim() && !cleanUrl) {
      throw new Error('يرجى إدخال رابط صورة صالح يبدأ بـ https:// أو رفع ملف GIF / WebP.');
    }
    const isDelete = !cleanUrl && !enabled;
    const res = isDelete
      ? await api('/api/owner-intro', { method: 'DELETE', timeoutMs: 45000 })
      : await api('/api/owner-intro', {
          method: 'POST',
          body: { enabled: Boolean(enabled) && Boolean(cleanUrl), mediaUrl: cleanUrl },
          timeoutMs: 45000
        });
    const cfg = res?.config || {};
    state.ownerProfileIntro = {
      enabled: Boolean(cfg.enabled) && Boolean(cfg.mediaUrl),
      mediaUrl: sanitizeOwnerProfileIntroUrl(cfg.mediaUrl),
      updatedAt: Number(cfg.updatedAt) || Date.now(),
      loaded: true
    };
    return state.ownerProfileIntro;
  }

  async function uploadOwnerProfileIntroFile(file) {
    if (!file) throw new Error('لم يتم اختيار صورة متحركة.');
    const maxBytes = 5 * 1024 * 1024;
    if ((Number(file.size) || 0) > maxBytes) {
      throw new Error('حجم الصورة المتحركة يجب ألا يتجاوز 5 ميجابايت.');
    }
    const mime = String(file.type || '').toLowerCase().split(';')[0].trim();
    const fname = String(file.name || '').toLowerCase();
    const isAllowedType =
      mime === 'image/gif' ||
      mime === 'image/webp' ||
      /\.(gif|webp)$/i.test(fname);
    if (!isAllowedType) {
      throw new Error('يُسمح برفع صور متحركة بصيغة GIF أو WebP فقط.');
    }
    const fd = new FormData();
    fd.append('file', file);
    fd.append('enabled', 'true');
    const up = await api('/api/owner-intro', { method: 'POST', body: fd, timeoutMs: 45000 });
    const cleanUrl = sanitizeOwnerProfileIntroUrl(up?.url || up?.config?.mediaUrl);
    if (!cleanUrl) throw new Error('تعذر رفع الصورة المتحركة.');
    state.ownerProfileIntro = {
      enabled: up?.config?.enabled !== undefined ? Boolean(up.config.enabled) : true,
      mediaUrl: cleanUrl,
      updatedAt: Number(up?.config?.updatedAt) || Date.now(),
      loaded: true
    };
    return cleanUrl;
  }

  function safeModFsId(raw) {
    return String(raw || '').replace(/[^a-zA-Z0-9:_-]/g, '_');
  }

  const SESSION_ALERT_GRACE_MS = 10000;
  let sessionStartTime = Date.now();
  const displayedIds = new Set();

  function resetSessionAlertGuard() {
    sessionStartTime = Date.now();
  }

  function parseAlertTimestampMs(raw) {
    if (raw === undefined || raw === null || raw === '') return 0;
    if (typeof raw === 'number') {
      return Number.isFinite(raw) && raw > 0 ? (raw < 1e12 ? raw * 1000 : raw) : 0;
    }
    if (typeof raw === 'object') {
      if (typeof raw.toMillis === 'function') {
        const ms = Number(raw.toMillis());
        return Number.isFinite(ms) ? ms : 0;
      }
      if (Number.isFinite(Number(raw.seconds))) {
        return Number(raw.seconds) * 1000 + Math.floor(Number(raw.nanoseconds || 0) / 1e6);
      }
    }
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) return num < 1e12 ? num * 1000 : num;
    const parsed = Date.parse(String(raw));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function recordDisplayedGlobalAlertId(idStr) {
    const cleanId = String(idStr || '').trim();
    if (!cleanId) return false;
    if (displayedIds.has(cleanId)) return false;
    if (displayedIds.size >= 20) {
      const oldest = displayedIds.values().next().value;
      if (oldest !== undefined) displayedIds.delete(oldest);
    }
    displayedIds.add(cleanId);
    return true;
  }

  function shouldShowLiveGlobalAlert({ id, timestampMs } = {}) {
    const cleanId = String(id || '').trim();
    if (cleanId && displayedIds.has(cleanId)) return false;
    const ts = parseAlertTimestampMs(timestampMs);
    if (ts > 0 && ts < sessionStartTime - SESSION_ALERT_GRACE_MS) {
      return false;
    }
    if (cleanId) recordDisplayedGlobalAlertId(cleanId);
    return true;
  }

  const seenClientNotifIds = new Set();
  const seenRankPromoEventIds = new Set();
  const sentProfileLikeNotifKeys = new Set();
  let clientNotifFirestoreUnsub = null;
  let rankPromoBroadcastUnsub = null;

  function deliverRealtimeNotificationToUi(notif, opts = {}) {
    if (!notif || notif.category === 'news') return false;
    const isOwnerOnlySecAlert = notif.category === 'security_multi_account' || notif.category === 'security_alert';
    if (isOwnerOnlySecAlert && !isExclusiveOwnerObj(state.user)) return false;
    const idStr = notif.id != null ? String(notif.id) : '';
    const tsMs = parseAlertTimestampMs(notif.created_at_ms ?? notif.createdAt ?? notif.at ?? notif.ts ?? notif.created_at);
    const alertDedupeId = idStr
      ? `notif:${idStr}`
      : `notif_anon:${tsMs || ''}:${String(notif.category || '')}:${String(notif.body || notif.title || '').slice(0, 24)}`;
    if (tsMs > 0 && tsMs < sessionStartTime - SESSION_ALERT_GRACE_MS) {
      if (idStr) seenClientNotifIds.add(idStr);
      return false;
    }
    if (idStr && seenClientNotifIds.has(idStr)) return false;
    if (!shouldShowLiveGlobalAlert({ id: alertDedupeId, timestampMs: tsMs })) {
      if (idStr) seenClientNotifIds.add(idStr);
      return false;
    }
    if (idStr) seenClientNotifIds.add(idStr);
    playNotificationChime(isOwnerOnlySecAlert ? 'admin_notice' : 'notif', { dedupKey: idStr ? `notif:${idStr}` : undefined });
    const cur = Array.isArray(state.social?.notifications) ? state.social.notifications : [];
    if (!idStr || !cur.some((n) => String(n?.id || '') === idStr)) {
      state.social.notifications = [notif, ...cur].slice(0, 50);
    }
    if (Number(notif.is_read) === 0 || notif.is_read === undefined || notif.is_read === false) {
      lastSeenNotifCount = Math.max(0, Number(lastSeenNotifCount || 0) + 1);
      updateNotificationBadge(lastSeenNotifCount);
    }
    if (opts.showToastAlert !== false) {
      if (notif.body) showToast(notif.body, isOwnerOnlySecAlert);
      else if (notif.title) showToast(notif.title, isOwnerOnlySecAlert);
    }
    const socialModalEl = $('socialModal');
    if (socialModalEl && !socialModalEl.classList.contains('hidden') && socialModalEl.dataset.mode === 'notifications') {
      renderNotificationsModalList();
    }
    return true;
  }

  function detachClientNotificationsFirestoreListener() {
    if (typeof clientNotifFirestoreUnsub === 'function') {
      try { clientNotifFirestoreUnsub(); } catch { /* ignore */ }
    }
    clientNotifFirestoreUnsub = null;
  }

  async function attachClientNotificationsFirestoreListener() {
    if (!state.token || !state.user?.key) return;
    if (clientNotifFirestoreUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token || !state.user?.key) return;
      const { collection, query, where, onSnapshot } = sdk.mods.fsMod;
      const myKey = String(state.user.key);
      const q = query(collection(sdk.db, 'notifications'), where('target_key', '==', myKey));
      if (!state.token || clientNotifFirestoreUnsub) return;
      let isInitialSnapshot = true;
      clientNotifFirestoreUnsub = onSnapshot(q, (snap) => {
        if (!state.token || !state.user?.key) return;
        const changes = snap.docChanges();
        if (isInitialSnapshot) {
          isInitialSnapshot = false;
          const bootList = [];
          snap.forEach((d) => {
            const data = d.data() || {};
            const nid = String(data.id ?? d.id ?? '');
            if (nid) seenClientNotifIds.add(nid);
            if (data.category !== 'news' && data.category !== 'pm') {
              if ((data.category === 'security_multi_account' || data.category === 'security_alert') && !isExclusiveOwnerObj(state.user)) return;
              bootList.push({ id: Number(nid) || nid, ...data });
            }
          });
          if (bootList.length) {
            const cur = Array.isArray(state.social?.notifications) ? state.social.notifications : [];
            const knownIds = new Set(cur.map((x) => String(x?.id || '')));
            const merged = [...cur];
            for (const item of bootList) {
              if (!knownIds.has(String(item.id))) merged.push(item);
            }
            merged.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
            state.social.notifications = merged.slice(0, 50);
          }
          return;
        }
        for (const ch of changes) {
          if (ch.type !== 'added') continue;
          const data = ch.doc.data() || {};
          if (data.category === 'news' || data.category === 'pm') continue;
          if ((data.category === 'security_multi_account' || data.category === 'security_alert') && !isExclusiveOwnerObj(state.user)) continue;
          const nid = data.id != null ? data.id : (Number(ch.doc.id) || ch.doc.id);
          const nidStr = String(nid);
          const tsMs = parseAlertTimestampMs(data.created_at_ms ?? data.createdAt ?? data.at ?? data.ts ?? data.created_at);
          if (tsMs > 0 && tsMs < sessionStartTime - SESSION_ALERT_GRACE_MS) {
            seenClientNotifIds.add(nidStr);
            const cur = Array.isArray(state.social?.notifications) ? state.social.notifications : [];
            if (!cur.some((x) => String(x?.id || '') === nidStr)) {
              state.social.notifications = [{ id: nid, ...data }, ...cur].slice(0, 50);
            }
            continue;
          }
          const notifObj = { id: nid, ...data };
          deliverRealtimeNotificationToUi(notifObj, { showToastAlert: true });
        }
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  function detachRankPromotionBroadcastListener() {
    if (typeof rankPromoBroadcastUnsub === 'function') {
      try { rankPromoBroadcastUnsub(); } catch { /* ignore */ }
    }
    rankPromoBroadcastUnsub = null;
  }

  async function attachRankPromotionBroadcastListener() {
    // Official rank promotion notices are emitted once by server.js as a single system notice.
    return;
  }

  async function broadcastRankPromotionAcrossAllPublicRooms() {
    // Disabled duplicate client bot rank promotion message; server.js emits the single official system notice + personal notification.
    return true;
  }

  async function sendProfileLikeNotificationIfFirstTime(targetUser, actorUser) {
    const actorKey = String(actorUser?.key || '').trim();
    const targetKey = String(targetUser?.key || '').trim();
    if (!actorKey || !targetKey || actorKey === targetKey) return false;
    const lockId = `plike_${safeModFsId(actorKey)}__${safeModFsId(targetKey)}`;
    if (sentProfileLikeNotifKeys.has(lockId)) return false;

    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return false;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return false;
      const { doc, getDoc, setDoc, runTransaction } = sdk.mods.fsMod;
      const lockRef = doc(sdk.db, 'site_settings', lockId);
      const actorName = String(actorUser?.name || actorUser?.displayName || 'عضو').trim() || 'عضو';
      const nowIsoStr = new Date().toISOString();
      const nowMs = Date.now();
      const notifId = nowMs * 100 + Math.floor(Math.random() * 80);
      const notifRef = doc(sdk.db, 'notifications', String(notifId));
      const notifDoc = {
        id: notifId,
        target_key: targetKey,
        recipientId: String(targetUser?.firebaseUid || targetKey),
        title: '👍 إعجاب بالملف الشخصي',
        body: `👍 قام ${actorName} بالإعجاب بملفك الشخصي`,
        category: 'profile_like',
        is_read: 0,
        read_by: [],
        created_at: nowIsoStr
      };

      let sent = false;
      if (typeof runTransaction === 'function') {
        sent = await runTransaction(sdk.db, async (tx) => {
          const existing = await tx.get(lockRef);
          if (existing.exists()) return false;
          tx.set(lockRef, {
            actorKey,
            targetKey,
            notifId,
            createdAt: nowMs
          });
          tx.set(notifRef, notifDoc);
          return true;
        });
      } else {
        const existing = await getDoc(lockRef);
        if (!existing.exists()) {
          await setDoc(lockRef, { actorKey, targetKey, notifId, createdAt: nowMs });
          await setDoc(notifRef, notifDoc);
          sent = true;
        }
      }
      sentProfileLikeNotifKeys.add(lockId);
      return sent;
    } catch {
      return false;
    }
  }

  const seenRubyGiftEventIds = new Set();
  let rubyGiftBroadcastUnsub = null;
  let _telemetryCapturedForKey = '';
  let _telemetryInFlight = false;
  let _ownerTelemetryCache = { ts: 0, telDocs: [], suiteData: null };

  function detectDeviceAndBrowserSummary(rawUa = '') {
    const ua = String(rawUa || (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '');
    let osLabel = 'كمبيوتر';
    if (/iPhone/i.test(ua)) osLabel = 'آيفون (iPhone • iOS)';
    else if (/iPad/i.test(ua)) osLabel = 'آيباد (iPadOS)';
    else if (/Android/i.test(ua)) {
      if (/Samsung|SM-/i.test(ua)) osLabel = 'أندرويد (Samsung)';
      else if (/Redmi|Mi\s|POCO|Xiaomi/i.test(ua)) osLabel = 'أندرويد (Xiaomi)';
      else if (/HUAWEI|Honor/i.test(ua)) osLabel = 'أندرويد (Huawei)';
      else osLabel = 'هاتف أندرويد';
    } else if (/Windows NT/i.test(ua)) osLabel = 'ويندوز (Windows)';
    else if (/Macintosh|Mac OS X/i.test(ua)) osLabel = 'ماك (macOS)';
    else if (/Linux/i.test(ua)) osLabel = 'لينكس (Linux)';

    let browserLabel = 'متصفح ويب';
    if (/EdgA?|EdgiOS/i.test(ua)) browserLabel = 'Edge';
    else if (/SamsungBrowser/i.test(ua)) browserLabel = 'Samsung Internet';
    else if (/OPR|Opera/i.test(ua)) browserLabel = 'Opera';
    else if (/CriOS|Chrome/i.test(ua)) browserLabel = 'Chrome';
    else if (/FxiOS|Firefox/i.test(ua)) browserLabel = 'Firefox';
    else if (/Safari/i.test(ua)) browserLabel = 'Safari';

    return `${osLabel} • ${browserLabel}`;
  }

  async function captureAndSyncDeviceTelemetryOnce(targetUser = state.user) {
    const u = targetUser && typeof targetUser === 'object' ? targetUser : null;
    if (!u || !u.key || _telemetryInFlight) return null;
    const uKey = String(u.key);
    if (_telemetryCapturedForKey === uKey) return null;
    _telemetryCapturedForKey = uKey;
    _telemetryInFlight = true;

    try {
      const deviceId = getOrCreateDeviceId();
      const fingerprint = getClientFingerprint();
      const ua = typeof navigator !== 'undefined' ? String(navigator.userAgent || '').slice(0, 240) : '';
      const deviceSummary = detectDeviceAndBrowserSummary(ua);

      let geo = null;
      try {
        const cached = JSON.parse(sessionStorage.getItem('asil_geo_ipwho_v1') || 'null');
        if (cached && cached.ts && Date.now() - Number(cached.ts) < 3600000 && cached.ip) {
          geo = cached;
        }
      } catch {
        // ignore storage parse failure
      }

      if (!geo) {
        try {
          const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
          const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch { /* ignore */ } }, 3200) : null;
          try {
            const resp = await fetch('https://ipwho.is/', {
              method: 'GET',
              cache: 'no-store',
              ...(ctrl ? { signal: ctrl.signal } : {})
            });
            if (resp && resp.ok) {
              const json = await resp.json().catch(() => null);
              if (json && json.success !== false && (json.ip || json.country || json.city)) {
                const flag = String(json.flag?.emoji || '').trim();
                const countryName = String(json.country || '').trim();
                const countryLabel = [flag, countryName].filter(Boolean).join(' ').trim();
                geo = {
                  ip: String(json.ip || '').trim(),
                  country: countryLabel || countryName,
                  city: String(json.city || '').trim(),
                  ts: Date.now()
                };
                try {
                  sessionStorage.setItem('asil_geo_ipwho_v1', JSON.stringify(geo));
                } catch {
                  // ignore storage quota error
                }
              }
            }
          } finally {
            if (timer) clearTimeout(timer);
          }
        } catch {
          // ignore ipwho.is timeout or network failure so login stays instant
        }
      }

      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return null;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return null;
      const { doc, setDoc } = sdk.mods.fsMod;

      const ipVal = String(geo?.ip || '').trim();
      const countryVal = String(geo?.country || '').trim();
      const cityVal = String(geo?.city || '').trim();
      const nowMs = Date.now();

      const telDoc = {
        userKey: uKey,
        userId: u.userId ? Number(u.userId) : (uKey.startsWith('user:') ? Number(uKey.replace('user:', '')) || null : null),
        isGuest: Boolean(u.isGuest || uKey.startsWith('guest:')),
        name: String(u.name || u.displayName || 'مستخدم'),
        username: String(u.username || ''),
        role: String(u.role || (u.isGuest ? 'guest' : 'member')),
        deviceId,
        fingerprint,
        deviceSummary,
        userAgent: ua,
        ...(ipVal ? { ip: ipVal } : {}),
        ...(countryVal ? { country: countryVal } : {}),
        ...(cityVal ? { city: cityVal } : {}),
        updatedAt: nowMs
      };

      const writes = [
        setDoc(doc(sdk.db, 'admin_secrets', `tel_${safeModFsId(uKey)}`), telDoc, { merge: true })
      ];

      const recordPatch = {
        last_device_id: deviceId,
        last_fingerprint: fingerprint,
        last_ua: ua,
        device_summary: deviceSummary,
        ...(ipVal ? { last_ip: ipVal } : {}),
        ...(countryVal ? { country: countryVal } : {}),
        ...(cityVal ? { city: cityVal } : {})
      };

      if (uKey.startsWith('user:') && !u.isGuest) {
        const uidNum = Number(u.userId || uKey.replace('user:', ''));
        if (Number.isFinite(uidNum) && uidNum > 0) {
          writes.push(setDoc(doc(sdk.db, 'users', String(uidNum)), recordPatch, { merge: true }));
        }
      } else {
        writes.push(setDoc(doc(sdk.db, 'guests', safeModFsId(uKey)), {
          key: uKey,
          name: String(u.name || 'زائر'),
          ...recordPatch
        }, { merge: true }));
      }

      await Promise.allSettled(writes);
      _ownerTelemetryCache.ts = 0;
      return telDoc;
    } catch {
      return null;
    } finally {
      _telemetryInFlight = false;
    }
  }

  async function loadOwnerDeviceInspectionIntoCard(targetUser) {
    const isOwnerActor = Boolean(
      state.user && (state.user.role === 'site_owner' || state.user.role === 'owner' || state.user.isSupremeOwner)
    );
    const bodyEl = $('quOwnerDeviceInspectBody');
    if (!isOwnerActor || !bodyEl || !targetUser?.key) return;

    bodyEl.innerHTML = '<div class="muted" style="font-size:11.5px;">جاري فحص بيانات الجهاز والحسابات...</div>';
    const targetKey = String(targetUser.key);
    const isRegTarget = targetKey.startsWith('user:');
    const targetUid = isRegTarget ? Number(targetKey.replace('user:', '')) : null;

    let sdk = null;
    try {
      if (state.firebaseWebConfig?.apiKey && window.AsilRealtime?.ensureFirebaseWebSdk) {
        sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      }
    } catch {
      sdk = null;
    }

    const now = Date.now();
    if (!_ownerTelemetryCache.ts || now - _ownerTelemetryCache.ts > 20000) {
      const [telSnapRes, suiteRes] = await Promise.allSettled([
        (sdk?.db && sdk?.mods?.fsMod)
          ? sdk.mods.fsMod.getDocs(sdk.mods.fsMod.collection(sdk.db, 'admin_secrets'))
          : Promise.resolve(null),
        api('/api/owner/suite?section=members_control')
      ]);
      const nextTelDocs = [];
      if (telSnapRes.status === 'fulfilled' && telSnapRes.value) {
        telSnapRes.value.forEach((d) => {
          if (String(d.id).startsWith('tel_')) {
            const data = d.data() || {};
            if (data.userKey) nextTelDocs.push(data);
          }
        });
      }
      _ownerTelemetryCache = {
        ts: Date.now(),
        telDocs: nextTelDocs,
        suiteData: suiteRes.status === 'fulfilled' ? suiteRes.value : _ownerTelemetryCache.suiteData
      };
    }

    let directTargetDoc = null;
    if (sdk?.db && sdk?.mods?.fsMod) {
      try {
        const { doc, getDoc } = sdk.mods.fsMod;
        const targetRef = targetUid
          ? doc(sdk.db, 'users', String(targetUid))
          : doc(sdk.db, 'guests', safeModFsId(targetKey));
        const directSnap = await getDoc(targetRef);
        if (directSnap.exists()) directTargetDoc = directSnap.data() || null;
      } catch {
        // ignore fallback read failure
      }
    }

    const telMap = new Map();
    for (const td of _ownerTelemetryCache.telDocs || []) {
      telMap.set(String(td.userKey), td);
    }
    const suiteUsers = Array.isArray(_ownerTelemetryCache.suiteData?.users) ? _ownerTelemetryCache.suiteData.users : [];
    const suiteLive = Array.isArray(_ownerTelemetryCache.suiteData?.liveSockets) ? _ownerTelemetryCache.suiteData.liveSockets : [];
    const suiteUser = suiteUsers.find((x) => x.key === targetKey || (targetUid && Number(x.id) === targetUid));
    const suiteSock = suiteLive.find((x) => x.key === targetKey);
    const telSelf = telMap.get(targetKey) || {};

    const ipAddr = String(telSelf.ip || directTargetDoc?.last_ip || suiteSock?.ipAddress || suiteUser?.lastIp || targetUser.ipAddress || '').trim();
    const countryStr = String(telSelf.country || directTargetDoc?.country || suiteSock?.country || suiteUser?.country || targetUser.country || '').trim();
    const cityStr = String(telSelf.city || directTargetDoc?.city || '').trim();
    const geoDisplay = [countryStr, cityStr].filter(Boolean).join(' — ') || 'غير متوفر بعد';
    const rawUa = String(telSelf.userAgent || directTargetDoc?.last_ua || suiteSock?.userAgent || suiteUser?.lastUa || '').trim();
    const deviceDisplay = String(telSelf.deviceSummary || directTargetDoc?.device_summary || (rawUa ? detectDeviceAndBrowserSummary(rawUa) : '')).trim() || 'غير محدد';
    const devId = String(telSelf.deviceId || directTargetDoc?.last_device_id || suiteSock?.deviceId || suiteUser?.lastDeviceId || '').trim();
    const fpId = String(telSelf.fingerprint || directTargetDoc?.last_fingerprint || suiteSock?.fingerprint || suiteUser?.lastFingerprint || '').trim();

    const isPublicIp = Boolean(ipAddr && !['127.0.0.1', '::1', 'localhost', '::ffff:127.0.0.1'].includes(ipAddr));
    const matchedAccountsMap = new Map();
    const registerCandidate = (candKey, candName, candUsername, candDev, candFp, candIp, isGuestFlag = false) => {
      const k = String(candKey || '').trim();
      if (!k || k === targetKey) return;
      const reasons = [];
      if (devId && candDev && devId === candDev) reasons.push('نفس الجهاز');
      if (fpId && candFp && fpId === candFp) reasons.push('نفس البصمة');
      if (isPublicIp && candIp && ipAddr === candIp) reasons.push('نفس IP');
      if (!reasons.length) return;
      const existing = matchedAccountsMap.get(k);
      const mergedReasons = existing ? Array.from(new Set([...existing.reasons, ...reasons])) : reasons;
      matchedAccountsMap.set(k, {
        key: k,
        name: String(candName || existing?.name || 'مستخدم'),
        username: String(candUsername || existing?.username || ''),
        isGuest: Boolean(isGuestFlag || existing?.isGuest || k.startsWith('guest:')),
        reasons: mergedReasons
      });
    };

    for (const td of _ownerTelemetryCache.telDocs || []) {
      registerCandidate(td.userKey, td.name, td.username, td.deviceId, td.fingerprint, td.ip, td.isGuest);
    }
    for (const su of suiteUsers) {
      registerCandidate(su.key, su.displayName || su.name, su.username, su.lastDeviceId, su.lastFingerprint, su.lastIp, false);
    }
    for (const ls of suiteLive) {
      registerCandidate(ls.key, ls.name, '', ls.deviceId, ls.fingerprint, ls.ipAddress, ls.isGuest);
    }

    const matchedAccounts = [...matchedAccountsMap.values()];
    if (!document.body.contains(bodyEl)) return;

    bodyEl.innerHTML = `
      <div class="qu-secret-meta-grid">
        <div class="qu-secret-meta-row"><span><i class="fa-solid fa-earth-asia"></i> البلد والمدينة</span><strong>${escapeHtml(geoDisplay)}</strong></div>
        <div class="qu-secret-meta-row"><span><i class="fa-solid fa-mobile-screen-button"></i> الجوال والنظام</span><strong>${escapeHtml(deviceDisplay)}</strong></div>
        <div class="qu-secret-meta-row"><span><i class="fa-solid fa-globe"></i> عنوان IP</span><strong dir="ltr">${escapeHtml(ipAddr || 'غير متوفر')}</strong></div>
        <div class="qu-secret-meta-row"><span><i class="fa-solid fa-microchip"></i> معرف الجهاز</span><strong dir="ltr">${escapeHtml(devId ? devId.slice(0, 22) : (fpId ? fpId.slice(0, 18) : 'غير مسجل'))}</strong></div>
      </div>
      <div class="qu-secret-accounts-wrap">
        <div class="qu-secret-accounts-title"><i class="fa-solid fa-users-viewfinder"></i> الحسابات المرتبطة بنفس الجهاز / IP (${matchedAccounts.length})</div>
        ${matchedAccounts.length
          ? `<div class="qu-secret-accounts-pills">${matchedAccounts.map((acc) => `
              <span class="qu-secret-acc-pill">
                <strong>${escapeHtml(acc.name)}</strong>${acc.username ? ` <small>@${escapeHtml(acc.username)}</small>` : ''}
                <em>${escapeHtml(acc.reasons.join(' + '))}</em>
              </span>
            `).join('')}</div>`
          : '<div class="muted" style="font-size:11px;">لا توجد حسابات أخرى مسجلة من نفس الجهاز أو IP حتى الآن.</div>'}
      </div>
    `;
  }

  function detachRubyGiftBroadcastListener() {
    if (typeof rubyGiftBroadcastUnsub === 'function') {
      try { rubyGiftBroadcastUnsub(); } catch { /* ignore */ }
    }
    rubyGiftBroadcastUnsub = null;
  }

  async function attachRubyGiftBroadcastListener() {
    if (!state.token || !state.user) return;
    if (rubyGiftBroadcastUnsub) return;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { doc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'latest_ruby_gift_broadcast');
      if (!state.token || rubyGiftBroadcastUnsub) return;
      let isInitialSnapshot = true;
      rubyGiftBroadcastUnsub = onSnapshot(ref, (snap) => {
        if (!state.token || !snap.exists()) {
          isInitialSnapshot = false;
          return;
        }
        const data = snap.data() || {};
        const evId = String(data.eventId || '').trim();
        if (isInitialSnapshot) {
          isInitialSnapshot = false;
          if (evId) seenRubyGiftEventIds.add(evId);
          return;
        }
        if (!evId || seenRubyGiftEventIds.has(evId)) return;
        const tsMs = parseAlertTimestampMs(data.at ?? data.ts ?? data.created_at_ms ?? data.created_at);
        if (!shouldShowLiveGlobalAlert({ id: `ruby_gift:${evId}`, timestampMs: tsMs })) {
          seenRubyGiftEventIds.add(evId);
          return;
        }
        seenRubyGiftEventIds.add(evId);
        const curRoomId = String(state.currentRoom?.id || '').trim();
        const targetRoomId = String(data.roomId || '').trim();
        const msgObj = data.message && typeof data.message === 'object' ? data.message : null;
        if (msgObj && msgObj.content && (!targetRoomId || targetRoomId === curRoomId)) {
          appendOrReconcileMessage(msgObj);
          handleIncomingRoomMessageEffects(msgObj, true);
          syncLocalMirror();
        }
      }, () => {});
    } catch {
      // ignore listener setup error
    }
  }

  async function broadcastRubyGiftDualNotifications({
    targetKey = '',
    targetName = 'عضو',
    targetFirebaseUid = '',
    amount = 0,
    roomId = '',
    roomName = ''
  } = {}) {
    const amt = Math.trunc(Number(amount) || 0);
    if (amt <= 0) return false;
    const memberName = String(targetName || 'عضو').trim() || 'عضو';
    const resolvedRoomId = String(roomId || state.currentRoom?.id || 'general').trim() || 'general';
    const roomChatText = `💎 قام المالك بإرسال ${amt} روبي إلى ${memberName} 🎉`;
    const bellBodyText = `🎁 مبروك! تم إضافة ${amt} روبي إلى رصيدك من قبل المالك`;

    const eventId = `ruby_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    seenRubyGiftEventIds.add(eventId);
    const nowIsoStr = new Date().toISOString();
    const nowMs = Date.now();
    const msgId = nowMs * 100 + Math.floor(Math.random() * 50);

    const roomMsg = {
      id: msgId,
      room_id: resolvedRoomId,
      sender_key: 'system:welcomebot',
      sender_name: 'بنك الروبي',
      sender_role: 'site_owner',
      avatar_url: '',
      avatar_frame: 'none',
      msg_type: 'text',
      content: roomChatText,
      is_welcome_bot: 1,
      welcome_bg_color: '#3b0764',
      welcome_text_color: '#fde68a',
      welcome_border_style: 'gold',
      client_msg_id: `ruby_gift:${eventId}:${resolvedRoomId}`,
      created_at: nowIsoStr,
      created_at_ms: nowMs,
      is_ruby_gift: true
    };

    const curRoomId = String(state.currentRoom?.id || '').trim();
    if (!curRoomId || curRoomId === resolvedRoomId) {
      appendOrReconcileMessage(roomMsg);
      handleIncomingRoomMessageEffects(roomMsg, true);
      syncLocalMirror();
    }

    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return false;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return false;
      const { doc, setDoc } = sdk.mods.fsMod;
      const writes = [
        setDoc(doc(sdk.db, 'messages', String(msgId)), roomMsg),
        setDoc(doc(sdk.db, 'site_settings', 'latest_ruby_gift_broadcast'), {
          eventId,
          at: nowMs,
          roomId: resolvedRoomId,
          roomName: String(roomName || state.currentRoom?.name || ''),
          targetKey: String(targetKey || ''),
          targetName: memberName,
          amount: amt,
          message: roomMsg
        })
      ];
      const resolvedTargetKey = String(targetKey || '').trim();
      if (resolvedTargetKey) {
        const notifId = nowMs * 100 + Math.floor(Math.random() * 80);
        writes.push(
          setDoc(doc(sdk.db, 'notifications', String(notifId)), {
            id: notifId,
            target_key: resolvedTargetKey,
            recipientId: String(targetFirebaseUid || resolvedTargetKey),
            title: '🎁 هدية روبي من المالك',
            body: bellBodyText,
            category: 'ruby_gift',
            is_read: 0,
            read_by: [],
            created_at: nowIsoStr
          })
        );
      }
      await Promise.allSettled(writes);
      return true;
    } catch {
      return false;
    }
  }

  function isWhitelistedChatUrlOrDomain(candidate) {
    const raw = String(candidate || '').trim().toLowerCase();
    if (!raw) return true;
    if (raw.startsWith('/api/')) return true;
    let parsedUrl = null;
    try {
      parsedUrl = new URL(raw.includes('://') ? raw : `https://${raw}`);
    } catch {
      parsedUrl = null;
    }
    const host = String(parsedUrl?.hostname || raw.split('/')[0] || '').toLowerCase().replace(/\.$/, '');
    const pathname = String(parsedUrl?.pathname || '');
    if (host === 'youtube.com' || host.endsWith('.youtube.com')) return true;
    if (host === 'youtu.be' || host.endsWith('.youtu.be')) return true;
    if (host === 'firebasestorage.googleapis.com') return true;
    try {
      const ownHost = String(window.location?.hostname || '').toLowerCase();
      if (ownHost && host === ownHost && pathname.startsWith('/api/')) return true;
    } catch {
      // ignore
    }
    return false;
  }

  function checkExternalLinksAgainstFilter(rawText, filterCfg = state.externalLinkFilter) {
    const text = String(rawText || '').trim();
    if (!text) return false;
    const cfg = normalizeExternalLinkFilterPayload(filterCfg);
    if (!cfg.blockAllExternal && cfg.blockedDomains.length === 0) return false;

    const cleaned = text.replace(/[\u0640\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, '');
    const compacted = cleaned
      .replace(/\bw\s+w\s+w\s*\./gi, 'www.')
      .replace(/\s*([.:/])\s*/g, '$1');
    const compactedLower = compacted.toLowerCase();

    for (const rawBlocked of cfg.blockedDomains) {
      const dom = String(rawBlocked || '')
        .trim()
        .toLowerCase()
        .replace(/\s*([.:/])\s*/g, '$1');
      if (!dom) continue;
      if (dom.startsWith('.')) {
        const extRe = new RegExp(`${escapeModerationRegex(dom)}(?=$|[^a-z0-9])`, 'i');
        if (extRe.test(compactedLower)) return true;
      } else {
        const domNoProto = dom.replace(/^https?:\/\//i, '').replace(/^www\./i, '');
        if (!domNoProto) continue;
        const domRe = new RegExp(`(?:^|[^a-z0-9-])(?:https?:\\/\\/)?(?:www\\.)?${escapeModerationRegex(domNoProto)}(?=$|[^a-z0-9-])`, 'i');
        if (domRe.test(compactedLower)) return true;
      }
    }

    if (!cfg.blockAllExternal) return false;

    const safeAbbr = new Set(['e.g', 'i.e', 'a.m', 'p.m', 'v.s', 'u.s']);
    const scanSources = [cleaned, compacted];
    const tokenRegex = /(?:https?:\/\/[^\s<>"']+|\/api\/[^\s<>"']*|\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+(?::\d{2,5})?(?:\/[^\s<>"']*)?|\b[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,12}(?::\d{2,5})?(?:\/[^\s<>"']*)?)/gi;

    for (const src of scanSources) {
      tokenRegex.lastIndex = 0;
      let match;
      while ((match = tokenRegex.exec(src)) !== null) {
        const token = String(match[0] || '').trim();
        if (!token) continue;
        const lowerTok = token.toLowerCase();
        if (safeAbbr.has(lowerTok)) continue;
        const prevChar = match.index > 0 ? src[match.index - 1] : '';
        if (prevChar === '@' && !lowerTok.startsWith('http')) {
          // email address domain check still counts as external domain unless internal
        }
        if (!isWhitelistedChatUrlOrDomain(token)) {
          return true;
        }
      }
    }
    return false;
  }

  function checkTextAgainstChatProtections(rawText, userObj = state.user, opts = {}) {
    const text = String(rawText || '').trim();
    if (!text) return { blocked: false };
    if (isModerationBypassOwner(userObj)) {
      return { blocked: false, bypassed: true };
    }

    if (!opts.skipBannedWords) {
      const rawBanned = state.settings?.banned_words;
      const bannedList = Array.isArray(rawBanned)
        ? rawBanned
        : (typeof rawBanned === 'string' ? rawBanned.split(/[\r\n,،]+/) : []);

      const normalizedText = normalizeModerationPhrase(text);
      if (normalizedText && bannedList.length > 0) {
        for (const entry of bannedList) {
          const normPhrase = normalizeModerationPhrase(entry);
          if (!normPhrase) continue;
          if (normalizedText.includes(normPhrase)) {
            return {
              blocked: true,
              type: 'banned_word',
              reason: '⚠️ عذراً، يحتوي النص على عبارة أو رابط محظور في الشات'
            };
          }
        }
      }
    }

    if (checkExternalLinksAgainstFilter(text, state.externalLinkFilter)) {
      return {
        blocked: true,
        type: 'external_link',
        reason: '⚠️ عذراً، يحتوي النص على عبارة أو رابط محظور في الشات'
      };
    }

    return { blocked: false };
  }

  function isOwnerGalaxyVisualEnabled() {
    return Number(state.settings?.fx_owner_galaxy_identity ?? 1) !== 0;
  }

  function formatNameHTML(userObj, opts = {}) {
    const uKey = userObj.sender_key || userObj.key || '';
    const name = escapeHtml(userObj.sender_name || userObj.name || 'عضو');
    const role = userObj.sender_role || userObj.role || 'member';
    const isExclusiveOwner = isExclusiveOwnerObj(userObj) && isOwnerGalaxyVisualEnabled();
    const shine = userObj.name_shine || userObj.nameShine || 'none';
    const nameAnim = userObj.name_anim || userObj.nameAnim || 'none';
    const nameAnimSpeed = userObj.name_anim_speed || userObj.nameAnimSpeed || 'normal';
    const wings = Boolean(userObj.vip_wings || userObj.vipWings);
    const nameplate = userObj.nameplate_style || userObj.nameplateStyle || 'default';
    const nameColor = userObj.name_color || userObj.nameColor || '#f8fafc';
    const nameBg = userObj.name_bg_color || userObj.nameBgColor || '';
    const neon = userObj.neon_color || userObj.neonColor || '';
    const mergedCf = getMergedUserCustomFields(userObj);
    const ff = mergedCf.ui_name_font_family || userObj.name_font_family || userObj.nameFontFamily || userObj.font_family || userObj.fontFamily || 'Cairo';
    const fs = normalizeUiFontStyle(mergedCf.ui_name_font_style || userObj.name_font_style || userObj.nameFontStyle || userObj.font_style || userObj.fontStyle || 'Normal');
    const nameFontSize = Math.max(13, Math.min(18, Number(userObj.name_font_size || userObj.nameFontSize) || 14));
    const nameStyleMode = ['solid', 'gradient', 'glow'].includes(String(userObj.name_style_mode || userObj.nameStyleMode || ''))
      ? String(userObj.name_style_mode || userObj.nameStyleMode)
      : 'solid';
    const nameGradient = String(userObj.name_gradient || userObj.nameGradient || 'gold_royal');

    const classes = ['sender-name-btn'];
    if (isExclusiveOwner) classes.push('owner-hologram-name');
    if (!isExclusiveOwner && nameplate && nameplate !== 'default') classes.push(`nameplate-${nameplate}`);
    if (!isExclusiveOwner && shine && shine !== 'none') classes.push(`shine-${shine}`);
    if (!isExclusiveOwner && nameStyleMode === 'gradient') classes.push(`name-grad-${escapeHtml(nameGradient)}`);
    if (!isExclusiveOwner && (nameStyleMode === 'glow' || neon)) classes.push('name-glow-mode');
    if (nameAnim && nameAnim !== 'none') {
      classes.push(`name-anim-${nameAnim}`);
      classes.push(`name-anim-speed-${nameAnimSpeed}`);
    }

    const surfaceMode = opts.surface || 'dark';
    const surfaceIsDark = surfaceMode === 'stage'
      ? isCurrentStageDark()
      : surfaceMode !== 'light';

    const styles = [];
    if (!isExclusiveOwner && shine === 'none' && nameStyleMode !== 'gradient') {
      let safeNameCol = nameColor;
      if (!nameBg) {
        if (surfaceIsDark && !isReadableOnDarkBg(nameColor)) safeNameCol = '#f8fafc';
        else if (!surfaceIsDark && !isReadableOnLightBg(nameColor)) safeNameCol = '#0f172a';
      }
      styles.push(`color:${escapeHtml(safeNameCol)}`);
    }
    if (nameBg) {
      styles.push(`background-color:${escapeHtml(nameBg)}`);
    }
    if ((neon || nameStyleMode === 'glow') && !isExclusiveOwner) {
      const glowHex = neon || (isReadableOnDarkBg(nameColor) ? nameColor : '#38bdf8');
      styles.push(`text-shadow:0 0 8px ${escapeHtml(glowHex)}, 0 0 16px ${escapeHtml(glowHex)}`);
    }
    styles.push(`font-family:${resolveFontFamilyCss(ff)}`);
    const weightItalic = getFontWeightItalicCss(fs);
    if (weightItalic.weight !== '600') styles.push(`font-weight:${weightItalic.weight}`);
    if (weightItalic.style === 'italic') styles.push('font-style:italic');
    styles.push(`font-size:${nameFontSize}px`);

    const leftWing = isExclusiveOwner ? '<span class="vip-wing">👑</span>' : '';
    const rightWing = '';

    const verifiedHtml = isExclusiveOwner
      ? '<i class="fa-solid fa-circle-check owner-verified-badge" title="مؤسس ومالك الشات الموثق"></i>'
      : '';

    const textClass = isExclusiveOwner ? 'name-anim-text owner-hologram-text' : 'name-anim-text';
    return `<span class="${classes.join(' ')}" style="${styles.join(';')}">${leftWing}<span class="${textClass}">${name}</span>${rightWing}</span>${verifiedHtml}`;
  }

  function findFrameCatalogEntry(frameId) {
    if (!frameId || frameId === 'none') return null;
    return (state.shopItems?.frames || []).find((f) => f.id === frameId) || null;
  }

  function frameOrnamentHtml(frame, isOwnerUser = false) {
    if (!frame || frame === 'none') return '';
    const frameObj = findFrameCatalogEntry(frame);
    if (frameObj && frameObj.imageUrl) {
      const safeFrameUrl = withSafeExternalCacheBust(frameObj.imageUrl, framesCatalogBustToken);
      return `<img src="${escapeHtml(safeFrameUrl)}" class="avatar-frame-img-overlay" loading="lazy" decoding="async" alt="" />`;
    }
    const svg = FRAME_ORNAMENT_SVGS[frame] || '';
    const innerOrnament = svg ? `<span class="avatar-frame-svg-overlay">${svg}</span>` : '';
    const overlayHtml = `<span class="avatar-frame-overlay frame-overlay-${escapeHtml(frame)}" aria-hidden="true">${innerOrnament}</span>`;
    if (frame === 'owner_sovereign' && isOwnerUser) {
      return `${overlayHtml}<span class="royal-eclipse-orbits" aria-hidden="true"><span class="eclipse-crystal ec-1"></span><span class="eclipse-crystal ec-2"></span><span class="eclipse-crystal ec-3"></span></span>`;
    }
    return overlayHtml;
  }

  function syncFrameOrnament(wrapEl, frame, isOwnerUser = false) {
    if (!wrapEl) return;
    wrapEl.querySelectorAll('.frame-svg-ornament, .royal-eclipse-orbits, .avatar-frame-overlay, .avatar-frame-img-overlay').forEach((n) => n.remove());
    if (!frame || frame === 'none') return;
    const frameObj = findFrameCatalogEntry(frame);
    if (frameObj && frameObj.imageUrl) {
      const img = document.createElement('img');
      img.src = withSafeExternalCacheBust(frameObj.imageUrl, framesCatalogBustToken);
      img.className = 'avatar-frame-img-overlay';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.alt = '';
      wrapEl.appendChild(img);
      return;
    }
    const ov = document.createElement('span');
    ov.className = `avatar-frame-overlay frame-overlay-${frame}`;
    ov.setAttribute('aria-hidden', 'true');
    const svg = FRAME_ORNAMENT_SVGS[frame] || '';
    ov.innerHTML = svg ? `<span class="avatar-frame-svg-overlay">${svg}</span>` : '';
    wrapEl.appendChild(ov);
    if (frame === 'owner_sovereign' && isOwnerUser) {
      const orbits = document.createElement('span');
      orbits.className = 'royal-eclipse-orbits';
      orbits.setAttribute('aria-hidden', 'true');
      orbits.innerHTML = '<span class="eclipse-crystal ec-1"></span><span class="eclipse-crystal ec-2"></span><span class="eclipse-crystal ec-3"></span>';
      wrapEl.appendChild(orbits);
    }
  }

  function formatAvatarHTML(userObj, sizeClass = '') {
    const name = String(userObj.sender_name || userObj.name || 'ع').trim();
    const rawAvatarUrl = userObj.avatar_url || userObj.avatarUrl || '';
    const avatarUrl = withSafeExternalCacheBust(rawAvatarUrl, getUserMediaBustToken(userObj));
    const isActualOwner = isExclusiveOwnerObj(userObj);
    const isOwnerGalaxy = isActualOwner && isOwnerGalaxyVisualEnabled();
    let frame = userObj.avatar_frame || userObj.avatarFrame || 'none';
    if (isOwnerGalaxy && (!frame || frame === 'none' || frame === 'gold_royal')) {
      frame = 'owner_sovereign';
    } else if (!isOwnerGalaxy && frame === 'owner_sovereign') {
      frame = isActualOwner ? 'gold_royal' : 'none';
    }
    const letter = escapeHtml(name.slice(0, 1) || 'ع');
    const inner = avatarUrl
      ? `<img src="${escapeHtml(avatarUrl)}" loading="lazy" decoding="async" alt="${escapeHtml(name)}" />`
      : `<span class="avatar-letter">${letter}</span>`;
    const borderInline = getColoredBorderInlineStyle({
      key: userObj.sender_key || userObj.key,
      customFields: userObj.customFields || userObj.custom_fields
    });
    return `<span class="avatar-wrap ${sizeClass} frame-${escapeHtml(frame)}"><span class="avatar-core-circle"${borderInline ? ` style="${borderInline}"` : ''}>${inner}</span>${frameOrnamentHtml(frame, isOwnerGalaxy)}</span>`;
  }

  function formatTimeAgo(dateInput) {
    if (!dateInput) return 'الآن';
    const ms = typeof dateInput === 'number' ? dateInput : new Date(dateInput).getTime();
    if (!ms || Number.isNaN(ms)) return 'الآن';
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 45) return 'الآن';
    const mins = Math.floor(diffSec / 60);
    if (mins === 1) return 'منذ دقيقة';
    if (mins === 2) return 'منذ دقيقتين';
    if (mins < 11) return `منذ ${mins} دقائق`;
    if (mins < 60) return `منذ ${mins} دقيقة`;
    const hrs = Math.floor(mins / 60);
    if (hrs === 1) return 'منذ ساعة';
    if (hrs === 2) return 'منذ ساعتين';
    if (hrs < 11) return `منذ ${hrs} ساعات`;
    if (hrs < 24) return `منذ ${hrs} ساعة`;
    return new Date(ms).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
  }

  function normalizeCleanMentionText(str) {
    return String(str || '')
      .replace(/[\u200e\u200f\u200b\u200c\u200d]/g, '')
      .replace(/^@+/, '')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function doesInputContainCleanName(inputValue, cleanName) {
    const val = normalizeCleanMentionText(inputValue);
    const target = normalizeCleanMentionText(cleanName);
    if (!val || !target) return false;
    const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[\\s،,.!?؟؛:"'()\\-])${escaped}(?=$|[\\s،,.!?؟؛:"'()\\-])`, 'i');
    return re.test(val);
  }

  function insertMention(name, userId = null) {
    const clean = String(name || '')
      .replace(/[\u200e\u200f\u200b\u200c\u200d]/g, '')
      .replace(/^@+/, '')
      .replace(/\s+/g, ' ')
      .trim();
    const input = $('messageInput');
    if (!clean || !input) return;

    let resolvedId = userId ? String(userId).trim() : '';
    if (!resolvedId) {
      const botName = String(state.settings?.welcome_bot_name || 'النظام').trim();
      if (botName && normalizeCleanMentionText(clean) === normalizeCleanMentionText(botName)) {
        resolvedId = 'system:welcomebot';
      } else {
        const matched = findKnownUserByMention(clean);
        if (matched?.key) resolvedId = String(matched.key);
      }
    }

    const currentVal = String(input.value || '');
    const prefix = currentVal && !/\s$/.test(currentVal) ? ' ' : '';
    input.value = `${currentVal}${prefix}${clean} `;
    state.mentionedUserId = resolvedId || null;
    state.mentionedUserName = resolvedId ? clean : '';
    input.focus();
    try {
      const endPos = input.value.length;
      input.setSelectionRange(endPos, endPos);
    } catch {
      // ignore non-selectable input
    }
  }

  function findKnownUserByMention(mentionText) {
    const target = normalizeCleanMentionText(mentionText);
    if (!target) return null;
    const pools = [state.roomUsers, state.onlineUsers, state.persistentMembers, state.user ? [state.user] : []];
    for (const pool of pools) {
      for (const u of pool || []) {
        const n1 = normalizeCleanMentionText(u.name || u.displayName || '');
        const n2 = normalizeCleanMentionText(u.username || '');
        if ((n1 && n1 === target) || (n2 && n2 === target)) return u;
      }
    }
    return null;
  }

  function doesTextContainName(rawText, candidateName) {
    const text = normalizeCleanMentionText(rawText);
    const clean = normalizeCleanMentionText(candidateName);
    if (!text || clean.length < 2) return false;
    const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?:^|[\\s،,.!?؟؛:"'()\\[\\]{}\\-–—/\\\\])@?${escaped}(?=$|[\\s،,.!?؟؛:"'()\\[\\]{}\\-–—/\\\\])`, 'i');
    return re.test(text);
  }

  function getCurrentUserMentionNames() {
    const rawList = [];
    const normSet = new Set();
    if (!state.user) return { rawList, normSet };
    for (const candidate of [state.user.name, state.user.displayName, state.user.username]) {
      const clean = String(candidate || '').replace(/^@+/, '').trim();
      const norm = normalizeCleanMentionText(clean);
      if (norm.length >= 2 && !normSet.has(norm)) {
        normSet.add(norm);
        rawList.push(clean);
      }
    }
    return { rawList, normSet };
  }

  function extractMessageMentionsList(msg) {
    if (!msg || !Array.isArray(msg.mentions) || !msg.mentions.length) return [];
    const out = [];
    for (const entry of msg.mentions) {
      if (!entry) continue;
      if (typeof entry === 'string') {
        const val = entry.replace(/^@+/, '').trim();
        if (!val) continue;
        if (/^(?:user|guest|virtual|system):/i.test(val)) {
          out.push({ key: val, name: '' });
        } else {
          out.push({ key: '', name: val });
        }
      } else if (typeof entry === 'object') {
        const key = String(entry.key || entry.id || entry.userId || entry.user_id || '').trim();
        const names = [entry.name, entry.displayName, entry.username]
          .map((n) => String(n || '').replace(/^@+/, '').trim())
          .filter((n) => normalizeCleanMentionText(n).length >= 2);
        if (names.length) {
          for (const nm of names) out.push({ key, name: nm });
        } else if (key) {
          out.push({ key, name: '' });
        }
      }
    }
    return out;
  }

  function isCurrentUserMentionedInMessage(msg) {
    if (!msg || msg.msg_type !== 'text') return false;
    const myKey = state.user?.key ? String(state.user.key).trim() : '';
    if (!myKey || String(msg.sender_key || '').trim() === myKey) return false;

    const { rawList, normSet } = getCurrentUserMentionNames();
    const explicitId = msg.mentioned_user_id ? String(msg.mentioned_user_id).trim() : '';
    if (explicitId && explicitId === myKey) return true;

    const explicitNameNorm = normalizeCleanMentionText(msg.mentioned_user_name || '');
    if (explicitNameNorm && normSet.has(explicitNameNorm)) return true;

    const mentionsArr = extractMessageMentionsList(msg);
    for (const entry of mentionsArr) {
      if (entry.key && entry.key === myKey) return true;
      if (entry.name && normSet.has(normalizeCleanMentionText(entry.name))) return true;
    }

    const rawContent = String(msg.content || '');
    if (!rawContent) return false;
    for (const nm of rawList) {
      if (doesTextContainName(rawContent, nm)) return true;
    }
    return false;
  }

  function buildFlexibleMentionRegexSource(rawName) {
    const escapedHtmlName = escapeHtml(String(rawName || '').trim());
    if (!escapedHtmlName) return '';
    const parts = escapedHtmlName.split(/(&(?:amp|lt|gt|quot|#39|#x27);)/g);
    let out = '';
    for (const part of parts) {
      if (!part) continue;
      if (/^&(?:amp|lt|gt|quot|#39|#x27);$/.test(part)) {
        out += part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        continue;
      }
      for (let i = 0; i < part.length; i += 1) {
        const ch = part[i];
        if (/[\u064B-\u065F\u0670\u200e\u200f\u200b\u200c\u200d]/.test(ch)) {
          continue;
        }
        if (/\s/.test(ch)) {
          if (!out.endsWith('\\s+')) out += '\\s+';
        } else if (/[أإآا]/.test(ch)) {
          out += '[أإآا][\\u064B-\\u065F\\u0670]*';
        } else if (/[ةه]/.test(ch)) {
          out += '[ةه][\\u064B-\\u065F\\u0670]*';
        } else if (/[ىي]/.test(ch)) {
          out += '[ىي][\\u064B-\\u065F\\u0670]*';
        } else if (/[\u0621-\u064A]/.test(ch)) {
          out += `${ch}[\\u064B-\\u065F\\u0670]*`;
        } else {
          out += ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }
      }
    }
    return out;
  }

  function collectKnownUsersForMentions() {
    const knownNames = [];
    const seen = new Set();
    const pools = [state.user ? [state.user] : [], state.roomUsers, state.onlineUsers, state.persistentMembers];
    for (const pool of pools) {
      for (const u of pool || []) {
        for (const nm of [u.name, u.displayName, u.username]) {
          const clean = String(nm || '').replace(/^@+/, '').trim();
          const norm = normalizeCleanMentionText(clean);
          if (norm.length >= 2 && !seen.has(norm)) {
            seen.add(norm);
            knownNames.push({ name: clean, norm, user: u });
          }
        }
      }
    }
    const mainBotName = String(state.settings?.welcome_bot_name || 'النظام').trim();
    const mainBotNorm = normalizeCleanMentionText(mainBotName);
    if (mainBotNorm.length >= 2 && !seen.has(mainBotNorm)) {
      seen.add(mainBotNorm);
      knownNames.push({
        name: mainBotName,
        norm: mainBotNorm,
        user: { key: 'system:welcomebot', name: mainBotName, nameBgColor: '#1e293b', nameColor: '#fbbf24' }
      });
    }
    knownNames.sort((a, b) => b.name.length - a.name.length);
    return knownNames;
  }

  let unicodeEmojiWrapRegex = null;
  try {
    unicodeEmojiWrapRegex = new RegExp(
      '(?:\\p{Regional_Indicator}{2}|[0-9#*]\\uFE0F?\\u20E3|(?:\\p{Emoji_Presentation}|\\p{Extended_Pictographic}\\uFE0F)(?:\\p{Emoji_Modifier})?(?:\\u200D\\p{Extended_Pictographic}(?:\\uFE0F|\\uFE0E)?(?:\\p{Emoji_Modifier})?)*)',
      'gu'
    );
  } catch {
    unicodeEmojiWrapRegex = null;
  }

  let _cachedEmojiMatchersSig = '';
  let _cachedEmojiMatchers = [];

  function getCompiledCustomEmojiMatchers() {
    const list = Array.isArray(state.emojis) ? state.emojis : [];
    const sig = list.map((e) => `${e?.id || ''}:${e?.code || ''}:${e?.image_url || ''}`).join('|');
    if (sig === _cachedEmojiMatchersSig) return _cachedEmojiMatchers;
    _cachedEmojiMatchersSig = sig;
    const compiled = [];
    for (const e of list) {
      if (!e?.code || !e?.image_url) continue;
      const escapedCode = escapeHtml(e.code).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      compiled.push({
        re: new RegExp(escapedCode, 'g'),
        escapedImg: `<img src="${escapeHtml(e.image_url)}" class="CLASS_PLACEHOLDER" loading="lazy" decoding="async" alt="${escapeHtml(e.code)}" title="${escapeHtml(e.code)}" />`
      });
    }
    _cachedEmojiMatchers = compiled;
    return _cachedEmojiMatchers;
  }

  function applyEmojiWrappingToHtml(escapedHtml, options = {}) {
    const scaleEmojis = options?.scaleEmojis !== false;
    let html = String(escapedHtml || '');
    const customTokens = [];
    const customClass = scaleEmojis ? 'inline-custom-emoji' : 'inline-custom-emoji is-fixed-size';
    const skipDecoratedAdjacency = (str, offset, matchLen) => {
      const prevChar = offset > 0 ? str[offset - 1] : '';
      const nextChar = offset + matchLen < str.length ? str[offset + matchLen] : '';
      return /[\u0640꧁꧂༺༻『』【】]/.test(prevChar) || /[\u0640꧁꧂༺༻『』【】]/.test(nextChar);
    };

    const preservedSegments = [];
    html = html.replace(/(<[^>]+>|\u0000MTOK\d+\u0000)/g, (seg) => {
      const idx = preservedSegments.length;
      preservedSegments.push(seg);
      return `\u0002PSEG${idx}\u0002`;
    });

    const compiledEmojis = getCompiledCustomEmojiMatchers();
    for (const item of compiledEmojis) {
      item.re.lastIndex = 0;
      html = html.replace(item.re, (match, offset, fullStr) => {
        if (skipDecoratedAdjacency(fullStr, offset, match.length)) return match;
        const idx = customTokens.length;
        customTokens.push(item.escapedImg.replace('CLASS_PLACEHOLDER', customClass));
        return `\u0001CEMO${idx}\u0001`;
      });
    }
    if (scaleEmojis && unicodeEmojiWrapRegex) {
      html = html.replace(unicodeEmojiWrapRegex, (match, offset, fullStr) => {
        if (skipDecoratedAdjacency(fullStr, offset, match.length)) return match;
        return `<span class="inline-unicode-emoji">${match}</span>`;
      });
    }
    if (customTokens.length) {
      html = html.replace(/\u0001CEMO(\d+)\u0001/g, (_m, i) => customTokens[Number(i)] || '');
    }
    if (preservedSegments.length) {
      html = html.replace(/\u0002PSEG(\d+)\u0002/g, (_m, i) => preservedSegments[Number(i)] || '');
    }
    return html;
  }

  function renderContentWithEmojis(rawText, options = {}) {
    return applyEmojiWrappingToHtml(escapeHtml(rawText), options);
  }

  function getAllowedOwnChatOrigins() {
    const origins = ['https://shat-alarab-alasil.onrender.com'];
    try {
      const locOrigin = String(window.location?.origin || '').trim().replace(/\/+$/, '');
      if (
        /^https?:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(locOrigin) &&
        !origins.some((o) => o.toLowerCase() === locOrigin.toLowerCase())
      ) {
        origins.push(locOrigin);
      }
    } catch {
      // ignore
    }
    return origins;
  }

  function isAllowedOwnChatInternalUrl(rawUrl) {
    const clean = String(rawUrl || '').trim();
    if (!/^https?:\/\//i.test(clean)) return false;
    try {
      const parsed = new URL(clean);
      if (parsed.username || parsed.password) return false;
      const parsedOrigin = `${parsed.protocol}//${parsed.host}`.toLowerCase();
      return getAllowedOwnChatOrigins().some((o) => o.toLowerCase() === parsedOrigin);
    } catch {
      return false;
    }
  }

  function tokenizeOwnChatInternalLinksInEscapedHtml(escapedHtml) {
    const linkTokens = [];
    const htmlWithTokens = String(escapedHtml || '').replace(
      /https?:\/\/(?:&amp;|[^\s<>"'&\u0000-\u001F])+/gi,
      (fullMatch) => {
        const trailingMatch = fullMatch.match(/[.,،؛!?؟)\]}]+$/);
        const trailing = trailingMatch ? trailingMatch[0] : '';
        const coreEscaped = trailing ? fullMatch.slice(0, -trailing.length) : fullMatch;
        if (!coreEscaped) return fullMatch;
        const decodedUrl = coreEscaped.replace(/&amp;/g, '&');
        if (!isAllowedOwnChatInternalUrl(decodedUrl)) return fullMatch;
        const safeUrl = escapeHtml(decodedUrl);
        const idx = linkTokens.length;
        linkTokens.push(
          `<a href="${safeUrl}" data-internal-link="${safeUrl}" class="chat-internal-link" style="color:#38bdf8;text-decoration:underline;text-underline-offset:2px;word-break:break-all;overflow-wrap:anywhere;cursor:pointer;">${safeUrl}</a>`
        );
        return `\u0003ILNK${idx}\u0003${trailing}`;
      }
    );
    return { html: htmlWithTokens, linkTokens };
  }

  function renderMessageTextWithMentions(rawText, msg = null, options = {}) {
    let html = escapeHtml(rawText);
    const tokenizedLinks = tokenizeOwnChatInternalLinksInEscapedHtml(html);
    html = tokenizedLinks.html;
    const internalLinkTokens = tokenizedLinks.linkTokens;
    const knownNames = collectKnownUsersForMentions();
    const knownNormSet = new Set(knownNames.map((x) => x.norm || normalizeCleanMentionText(x.name)));
    const explicitId = msg?.mentioned_user_id ? String(msg.mentioned_user_id).trim() : '';
    const explicitName = msg?.mentioned_user_name ? String(msg.mentioned_user_name).replace(/^@+/, '').trim() : '';
    const explicitNorm = normalizeCleanMentionText(explicitName);
    if (explicitId && explicitNorm.length >= 2 && !knownNormSet.has(explicitNorm)) {
      knownNormSet.add(explicitNorm);
      knownNames.push({
        name: explicitName,
        norm: explicitNorm,
        user: { key: explicitId, name: explicitName }
      });
    }

    const mentionsEntries = extractMessageMentionsList(msg);
    for (const entry of mentionsEntries) {
      const entryNorm = normalizeCleanMentionText(entry.name);
      if (entryNorm.length >= 2 && !knownNormSet.has(entryNorm)) {
        knownNormSet.add(entryNorm);
        knownNames.push({
          name: entry.name,
          norm: entryNorm,
          user: { key: entry.key || '', name: entry.name }
        });
      }
    }
    knownNames.sort((a, b) => b.name.length - a.name.length);

    const myKey = state.user?.key ? String(state.user.key).trim() : '';
    const canHighlightForMe = Boolean(myKey && String(msg?.sender_key || '').trim() !== myKey);
    const myNameNormSet = canHighlightForMe ? getCurrentUserMentionNames().normSet : new Set();
    const tokens = [];

    for (const item of knownNames) {
      const pattern = buildFlexibleMentionRegexSource(item.name);
      if (!pattern) continue;
      const itemNorm = item.norm || normalizeCleanMentionText(item.name);
      const itemKey = String(item.user?.key || '').trim();
      const isMeByKey = Boolean(canHighlightForMe && itemKey && itemKey === myKey);
      const isMeByName = Boolean(canHighlightForMe && itemNorm && myNameNormSet.has(itemNorm));
      const isMeByExplicit = Boolean(
        canHighlightForMe &&
        explicitId &&
        explicitId === myKey &&
        (!explicitNorm || itemNorm === explicitNorm)
      );
      const isMeByMentionsArr = Boolean(
        canHighlightForMe &&
        mentionsEntries.some((entry) => {
          const entryNorm = normalizeCleanMentionText(entry.name);
          if (entry.key && entry.key === myKey && (!entryNorm || entryNorm === itemNorm)) return true;
          if (entryNorm && entryNorm === itemNorm && myNameNormSet.has(itemNorm)) return true;
          return false;
        })
      );
      const isMeRecipient = Boolean(isMeByKey || isMeByName || isMeByExplicit || isMeByMentionsArr);
      const resolvedAttrKey = isMeRecipient ? myKey : (itemKey || (explicitNorm && itemNorm === explicitNorm ? explicitId : ''));
      const re = new RegExp(
        `(^|[\\s>،,.!?؟؛:()\\[\\]{}\\-–—/\\\\]|&quot;|&#39;)@?(${pattern})(?=$|[\\s<،,.!?؟؛:()\\[\\]{}\\-–—/\\\\]|&quot;|&#39;)`,
        'gi'
      );
      html = html.replace(re, (match, lead, matchedText, offset) => {
        if (/<[^>]*$/.test(html.slice(0, offset))) return match;
        const idx = tokens.length;
        if (isMeRecipient) {
          tokens.push(
            `<span class="mention-inline-badge mention-is-me" style="font-size:1.12em;font-weight:900;padding:2px 9px;" data-mention-name="${escapeHtml(item.name)}" data-mention-key="${escapeHtml(resolvedAttrKey)}">${matchedText}</span>`
          );
        } else {
          tokens.push(
            `<span class="mention-plain-name" data-mention-name="${escapeHtml(item.name)}" data-mention-key="${escapeHtml(resolvedAttrKey)}">${matchedText}</span>`
          );
        }
        return `${lead}\u0000MTOK${idx}\u0000`;
      });
    }

    // Legacy @token fallback (clean display without @, highlighted only for recipient)
    html = html.replace(
      /(^|[\s>،,.!?؟؛:()\[\]{}\-–—/\\])@([^\s<>"'&\u0000،,.!?؟؛:()\[\]{}]{2,30})/g,
      (_m, lead, tok) => {
        const isMeTok = Boolean(canHighlightForMe && myNameNormSet.has(normalizeCleanMentionText(tok)));
        const idx = tokens.length;
        tokens.push(
          isMeTok
            ? `<span class="mention-inline-badge mention-is-me" style="font-size:1.12em;font-weight:900;padding:2px 9px;" data-mention-name="${tok}" data-mention-key="${escapeHtml(myKey)}">${tok}</span>`
            : `<span class="mention-plain-name" data-mention-name="${tok}">${tok}</span>`
        );
        return `${lead}\u0000MTOK${idx}\u0000`;
      }
    );

    html = applyEmojiWrappingToHtml(html, options);
    html = html.replace(/\u0000MTOK(\d+)\u0000/g, (_m, i) => tokens[Number(i)] || '');
    if (internalLinkTokens.length) {
      html = html.replace(/\u0003ILNK(\d+)\u0003/g, (_m, i) => internalLinkTokens[Number(i)] || '');
    }
    return { html, hasMention: html.includes('mention-is-me') };
  }

  function openCustomDrawerSectionModal(section) {
    if (!section) return;
    let modal = $('customSectionModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'customSectionModal';
      modal.className = 'modal-backdrop modal-slideover hidden';
      modal.innerHTML = `
        <div class="modal-card modal-card-md">
          <div class="modal-header">
            <h3 id="customSectionModalTitle"><i class="fa-solid fa-bookmark"></i> قسم مخصص</h3>
            <button type="button" class="modal-close rtl-back-btn" id="customSectionModalCloseBtn"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div id="customSectionModalBody" class="modal-body"></div>
        </div>
      `;
      document.body.appendChild(modal);
      $('customSectionModalCloseBtn')?.addEventListener('click', () => closeModal('customSectionModal'));
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal('customSectionModal');
      });
    }
    const iconCls = section.icon && /^fa-[a-z0-9-\s]+$/i.test(String(section.icon).trim())
      ? String(section.icon).trim()
      : 'fa-solid fa-star';
    if ($('customSectionModalTitle')) {
      $('customSectionModalTitle').innerHTML = `<i class="${escapeHtml(iconCls)}" style="color:#F59E0B;"></i> ${escapeHtml(section.title || 'قسم')}`;
    }
    if ($('customSectionModalBody')) {
      const content = String(section.content || '').trim();
      $('customSectionModalBody').innerHTML = `
        <div class="custom-drawer-section-card">
          ${content
            ? content.split(/\n+/).map((line) => `<p>${escapeHtml(line)}</p>`).join('')
            : '<div class="muted">لا يوجد محتوى مضاف لهذا القسم بعد.</div>'}
        </div>
      `;
    }
    openModal('customSectionModal');
  }

  let lastDrawerSectionsSig = '';
  function renderDynamicDrawerSections(s = state.settings) {
    const drawerNav = document.querySelector('#mainDrawer .drawer-nav');
    if (!drawerNav) return;
    const sections = Array.isArray(s?.custom_drawer_sections) ? s.custom_drawer_sections : [];
    const sig = JSON.stringify(sections.map((x) => [x?.id, x?.title, x?.icon, x?.type, x?.content]));
    if (sig === lastDrawerSectionsSig) return;
    lastDrawerSectionsSig = sig;
    drawerNav.querySelectorAll('.drawer-item-custom').forEach((el) => el.remove());
    if (!sections.length) return;
    const anchor =
      $('drawerOwnerSuiteBtn') ||
      $('drawerAdminBtn') ||
      drawerNav.querySelector('.drawer-item[data-drawer="logout"]') ||
      null;
    sections.forEach((sec) => {
      if (!sec || !sec.title) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'drawer-item drawer-item-custom';
      btn.dataset.customSectionId = String(sec.id || '');
      const iconCls = sec.icon && /^fa-[a-z0-9-\s]+$/i.test(String(sec.icon).trim())
        ? String(sec.icon).trim()
        : 'fa-solid fa-star';
      btn.innerHTML = `<i class="${escapeHtml(iconCls)}" style="color:#F59E0B;"></i> ${escapeHtml(sec.title)}`;
      btn.addEventListener('click', () => {
        $('drawerBackdrop')?.classList.add('hidden');
        $('mainDrawer')?.classList.add('hidden');
        if (sec.type === 'quiz_points') {
          openLeaderboardsModal('quizLeaders', { standalone: true });
        } else if (sec.type === 'leaderboards') {
          openLeaderboardsModal('rich', { standalone: false });
        } else {
          openCustomDrawerSectionModal(sec);
        }
      });
      if (anchor && anchor.parentNode === drawerNav) {
        drawerNav.insertBefore(btn, anchor);
      } else {
        drawerNav.appendChild(btn);
      }
    });
  }

  function renderAdSlotHtml(slotEl, adsList) {
    if (!slotEl) return;
    const active = (Array.isArray(adsList) ? adsList : []).filter(
      (a) => a && a.enabled !== false && String(a.code || '').trim()
    );
    const sig = active.map((a) => `${a.id}:${a.placement}:${a.code}`).join('||');
    if (slotEl.dataset.adsSig === sig) {
      slotEl.classList.toggle('hidden', active.length === 0);
      return;
    }
    slotEl.dataset.adsSig = sig;
    slotEl.innerHTML = '';
    if (!active.length) {
      slotEl.classList.add('hidden');
      return;
    }
    slotEl.classList.remove('hidden');
    for (const ad of active) {
      const box = document.createElement('div');
      box.className = 'ad-unit-box';
      const tpl = document.createElement('template');
      tpl.innerHTML = String(ad.code || '').trim();
      const frag = tpl.content;
      const scripts = [...frag.querySelectorAll('script')];
      scripts.forEach((sc) => sc.remove());
      box.appendChild(frag);
      for (const oldSc of scripts) {
        const ns = document.createElement('script');
        for (const attr of oldSc.attributes) ns.setAttribute(attr.name, attr.value);
        if (oldSc.textContent) ns.textContent = oldSc.textContent;
        box.appendChild(ns);
      }
      slotEl.appendChild(box);
    }
  }

  function mountAdSlots(s = state.settings) {
    const units = Array.isArray(s?.ad_units) ? s.ad_units : [];
    const authAds = units.filter((a) => a && a.enabled !== false && (!a.placement || a.placement === 'both' || a.placement === 'auth'));
    const drawerAds = units.filter((a) => a && a.enabled !== false && (!a.placement || a.placement === 'both' || a.placement === 'drawer'));
    renderAdSlotHtml($('authAdsSlot'), authAds);
    renderAdSlotHtml($('drawerAdsSlot'), drawerAds);
  }

  function syncMicsCollapsedUi() {
    const micsEnabled = Number(state.settings?.feat_mics ?? 1) !== 0;
    const collapsed = !micsEnabled || Boolean(state.micsCollapsed);
    $('micsCollapsibleWrap')?.classList.toggle('hidden', collapsed);
    $('micsAndRoomStrip')?.classList.toggle('is-mics-collapsed', collapsed);
    const subBtn = $('subbarMicsToggleBtn');
    if (subBtn) {
      subBtn.classList.toggle('hidden', !micsEnabled);
      subBtn.classList.toggle('is-active', !collapsed);
      subBtn.setAttribute('aria-expanded', String(!collapsed));
    }
    const divBtn = $('toggleMicsCollapseBtn');
    if (divBtn) {
      divBtn.classList.toggle('hidden', !micsEnabled);
      divBtn.setAttribute('aria-expanded', String(!collapsed));
      divBtn.innerHTML = collapsed
        ? '<i class="fa-solid fa-chevron-down"></i>'
        : '<i class="fa-solid fa-chevron-up"></i>';
    }
  }

  function toggleMicsCollapse() {
    state.micsCollapsed = !state.micsCollapsed;
    syncMicsCollapsedUi();
    syncMicWaveLoop();
  }

  let lastSettingsVisualSig = '';
  let _lastAppliedSettingsSig = '';
  function applySiteSettings(s, skipMirror = false) {
    if (!s) return;
    state.settings = s;
    const isOwnerSelfPre = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
    const ranksReadyPre = Array.isArray(state.ranks) && state.ranks.length > 0;
    const userRolePre = state.user ? `${state.user.role || ''}:${state.user.isGuest ? 1 : 0}:${isOwnerSelfPre ? 1 : 0}` : 'anon';
    let rawSettingsJson = '';
    try {
      rawSettingsJson = JSON.stringify(s);
    } catch {
      rawSettingsJson = '';
    }
    const nextAppliedSig = `${rawSettingsJson}|${ranksReadyPre ? 1 : 0}|${userRolePre}`;
    if (rawSettingsJson && nextAppliedSig === _lastAppliedSettingsSig) {
      return;
    }
    _lastAppliedSettingsSig = nextAppliedSig;
    const rawSiteTitleName = String(s.site_name || '').trim();
    const siteTitleName = (!rawSiteTitleName || rawSiteTitleName === 'شات الغرف المباشر') ? '' : rawSiteTitleName;
    document.title = siteTitleName && siteTitleName !== 'شات العرب الاصيل'
      ? (siteTitleName.includes('شات العرب الاصيل') ? siteTitleName : `شات العرب الاصيل | ${siteTitleName}`)
      : 'شات العرب الاصيل - دردشة عربية كتابية وصوتية مجانية';
    if ($('authSiteName')) $('authSiteName').textContent = siteTitleName || 'شات العرب الاصيل';
    if ($('authSiteDesc')) {
      const rawSiteDesc = String(s.site_description || '').trim();
      const cleanSiteDesc = (!rawSiteDesc || rawSiteDesc === 'دردشة عربية فورية • مايكات صوتية • رتب وإطارات ملكية')
        ? 'دردشة عربية كتابية وصوتية تجمع الأصدقاء في أجواء راقية وآمنة'
        : rawSiteDesc;
      $('authSiteDesc').textContent = cleanSiteDesc;
    }
    if ($('authWelcomeMsg')) {
      const wMsg = String(s.welcome_message || '').trim();
      $('authWelcomeMsg').textContent = wMsg;
      $('authWelcomeMsg').classList.toggle('hidden', !wMsg);
    }
    if ($('drawerSiteTitle')) $('drawerSiteTitle').textContent = siteTitleName || 'شات العرب الاصيل';
    const siteLogoBust = getSettingsMediaBustToken(s);
    const authLogoEl = $('authSiteLogo');
    if (authLogoEl) {
      authLogoEl.alt = 'شعار شات العرب الاصيل';
      authLogoEl.setAttribute('width', '150');
      authLogoEl.setAttribute('height', '150');
      if (s.site_logo) {
        authLogoEl.src = withSafeExternalCacheBust(s.site_logo, siteLogoBust);
      } else {
        authLogoEl.src = '/api/app-icon.png?v=4';
      }
      authLogoEl.classList.remove('hidden');
    }
    if (Array.isArray(s.radio_stations) && s.radio_stations.length) {
      const incomingClean = sanitizeRadioStationsList(s.radio_stations);
      const shouldUseServerList = Boolean(
        incomingClean.length &&
        (state.radioServerSyncedV3 || !isLegacyUncleanedRadioList(incomingClean))
      );
      if (shouldUseServerList) {
        applyAuthoritativeRadioStations(incomingClean);
      } else {
        applyAuthoritativeRadioStations(CLEAN_RADIO_STATIONS_V3);
      }
    }
    const root = document.documentElement.style;
    const normBarColor = (c, fb = '#0f2342') => (!c || c === '#1a45e5' || c === '#0b2239' || c === '#18181b' ? fb : c);
    root.setProperty('--top-bar-bg', normBarColor(s.top_bar_color, '#0f2342'));
    root.setProperty('--bottom-bar-bg', normBarColor(s.bottom_bar_color, '#0f2342'));
    root.setProperty('--accent-btn', normBarColor(s.button_color, '#1d4ed8'));
    if (s.font_family) root.setProperty('--chat-font', `'${s.font_family}', 'Cairo', sans-serif`);
    if (s.font_size) root.setProperty('--chat-font-size', `${s.font_size}px`);
    const emojiPx = Math.max(24, Math.min(120, Math.round(Number(s.chat_emoji_size) || 28)));
    root.setProperty('--chat-emoji-size', `${emojiPx}px`);
    if (s.sound_effects && typeof s.sound_effects === 'object') {
      preloadCustomSounds(s.sound_effects);
    }
    if (localStorage.getItem(SOUND_VOL_KEY) === null && localStorage.getItem(SOUND_MUTE_KEY) === null) {
      const defSiteVol = Math.max(0, Math.min(10, Math.round(Number(s.sound_default_volume ?? 8))));
      state.soundVolume = defSiteVol;
      state.soundMuted = defSiteVol === 0;
      syncMemberSoundVolumeUI();
    }
    if ($('emojiPopover') && !$('emojiPopover').classList.contains('hidden')) {
      renderEmojiPopoverGrid();
    }
    if ($('dynamicCmsCss') && $('dynamicCmsCss').textContent !== (s.custom_css || '')) {
      $('dynamicCmsCss').textContent = s.custom_css || '';
    }
    if ($('customHtmlBanner')) {
      const bannerEl = $('customHtmlBanner');
      const nextHtml = (s.custom_html || '').trim();
      if (bannerEl.dataset.htmlSig !== nextHtml) {
        bannerEl.dataset.htmlSig = nextHtml;
        if (nextHtml) {
          bannerEl.innerHTML = s.custom_html;
          bannerEl.classList.remove('hidden');
        } else {
          bannerEl.innerHTML = '';
          bannerEl.classList.add('hidden');
        }
      }
    }
    mountAdSlots(s);
    const glassOn = Number(s.fx_glass_bubbles ?? 1) !== 0;
    const micWavesOn = Number(s.fx_mic_waves ?? 1) !== 0;
    document.body.classList.toggle('fx-glass-bubbles-on', glassOn);
    document.body.classList.toggle('fx-mic-waves-on', micWavesOn);

    // Sync live Quiz Bot bar & visible quiz cards immediately when Owner updates settings
    renderQuizBotRoomBar();
    const nextQuizStyle = String(s.quiz_msg_style || 'royal_gold');
    const nextQuizSize = ['small', 'medium', 'large'].includes(String(s.quiz_card_size || '')) ? String(s.quiz_card_size) : 'medium';
    $('chatFeed')?.querySelectorAll('.quiz-bot-msg-card').forEach((card) => {
      card.classList.remove('quiz-style-royal_gold', 'quiz-style-cyber_blue', 'quiz-style-emerald_neon', 'quiz-style-crimson_fire', 'quiz-style-glass_modern', 'quiz-style-royal', 'quiz-style-glass', 'quiz-style-classic', 'quiz-style-classic_compact');
      card.classList.add(`quiz-style-${nextQuizStyle}`);
      card.classList.remove('quiz-size-small', 'quiz-size-medium', 'quiz-size-large');
      card.classList.add(`quiz-size-${nextQuizSize}`);
    });

    // Enforce global feature & permission visibility strictly (avoid flashing/hiding before ranks load)
    const micsEnabled = Number(s.feat_mics ?? 1) !== 0;
    const ytEnabled = Number(s.feat_youtube ?? 1) !== 0;
    const wallEnabled = Number(s.feat_wall ?? 1) !== 0;
    const pmEnabled = Number(s.feat_pm ?? 1) !== 0;
    const storeEnabled = Number(s.feat_store ?? 1) !== 0;
    const isOwnerSelf = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
    const ranksReady = Array.isArray(state.ranks) && state.ranks.length > 0;
    const canEvaluatePerms = !state.user || isOwnerSelf || state.user.isGuest || ranksReady;

    syncMicsCollapsedUi();
    if (canEvaluatePerms) {
      const canPmUi = !state.user || isOwnerSelf || (pmEnabled && passesSettingRankThreshold('min_rank_pm') && hasPerm('pm'));
      const canMediaUi = !state.user || isOwnerSelf || (passesSettingRankThreshold('min_rank_chat_media') && hasPerm('chat_media'));
      const canWallUi = !state.user || isOwnerSelf || (wallEnabled && hasPerm('wall'));
      const canMsgStyleUi = Boolean(state.user && !state.user.isGuest && (isOwnerSelf || passesSettingRankThreshold('min_rank_msg_style', 'member')));
      syncYoutubeToggleButtonVisibility();
      $('footerWallBtn')?.classList.toggle('hidden', !canWallUi);
      document.querySelector('.drawer-item[data-drawer="wall"]')?.classList.toggle('hidden', !canWallUi);
      $('topPmBtn')?.classList.toggle('hidden', !canPmUi);
      $('quickImageUploadBtn')?.classList.toggle('hidden', !canMediaUi);
      $('voiceRecordBtn')?.classList.toggle('hidden', !canMediaUi);
      $('quickTextStyleBtn')?.classList.toggle('hidden', !canMsgStyleUi);
      if (!canMsgStyleUi) $('inlineMsgStyleBar')?.classList.add('hidden');
      ensureStoreUiMounted();
    }
    renderDynamicDrawerSections(s);
    const allowReg = Number(s.allow_register ?? 1) !== 0;
    const allowGuest = Number(s.allow_guests ?? 1) !== 0;
    const regTabBtn = document.querySelector('.auth-tab[data-auth-tab="register"]');
    const guestTabBtn = document.querySelector('.auth-tab[data-auth-tab="guest"]');
    if (regTabBtn) {
      regTabBtn.classList.toggle('is-locked-tab', !allowReg);
      regTabBtn.title = allowReg ? '' : 'التسجيل الجديد مغلق مؤقتاً من المالك';
    }
    if (guestTabBtn) {
      guestTabBtn.classList.toggle('is-locked-tab', !allowGuest);
      guestTabBtn.title = allowGuest ? '' : 'دخول الزوار مغلق مؤقتاً من المالك';
    }
    const regSubmit = $('registerForm')?.querySelector('button[type="submit"]');
    if (regSubmit) {
      regSubmit.disabled = !allowReg;
      regSubmit.innerHTML = allowReg
        ? '<i class="fa-solid fa-user-plus"></i> إنشاء حساب ودخول'
        : '<i class="fa-solid fa-lock"></i> التسجيل مغلق مؤقتاً من المالك';
    }
    const guestSubmit = $('guestForm')?.querySelector('button[type="submit"]');
    if (guestSubmit) {
      guestSubmit.disabled = !allowGuest;
      guestSubmit.innerHTML = allowGuest
        ? '<i class="fa-solid fa-bolt"></i> دخول فوري كزائر'
        : '<i class="fa-solid fa-lock"></i> دخول الزوار مغلق مؤقتاً من المالك';
    }

    const lastBc = s.last_global_broadcast;
    const lastBcTs = lastBc ? parseAlertTimestampMs(lastBc.ts ?? lastBc.at ?? lastBc.created_at_ms ?? lastBc.created_at) : 0;
    if (lastBc && lastBc.content && lastBcTs > 0 && lastBcTs >= sessionStartTime - SESSION_ALERT_GRACE_MS) {
      showGlobalBroadcastPopup(lastBc);
    }

    syncChatComposerLockState();
    if ($('inlineMsgStyleBar') && !$('inlineMsgStyleBar').classList.contains('hidden')) {
      renderInlineMsgStyleBar();
    }
    if (!skipMirror) syncLocalMirror();

    const nextVisualSig = [
      s.font_family,
      s.font_size,
      s.welcome_message,
      s.welcome_position,
      s.welcome_text_color,
      s.welcome_bg_color,
      s.welcome_font_size,
      s.welcome_border_style,
      s.welcome_bot_enabled,
      s.welcome_bot_name,
      s.welcome_bot_color,
      s.welcome_bot_avatar,
      s.welcome_bot_greeting,
      s.quiz_bot_enabled,
      s.quiz_bot_room_id,
      s.quiz_interval_sec,
      s.quiz_interval_value,
      s.quiz_interval_unit,
      s.quiz_hint_sec,
      s.quiz_hint_value,
      s.quiz_hint_unit,
      s.default_msg_font_family,
      s.default_msg_font_size,
      s.default_msg_font_style,
      s.default_msg_text_color,
      s.fx_owner_galaxy_identity,
      s.fx_glass_bubbles,
      s.fx_mic_waves,
      s.fx_night_atmosphere,
      s.feat_mics,
      s.feat_youtube,
      s.feat_gifts,
      s.owner_join_message,
      s.min_rank_pm,
      s.min_rank_chat_media,
      s.min_rank_mic,
      s.min_rank_msg_style
    ].join('|');
    const visualChanged = nextVisualSig !== lastSettingsVisualSig;
    lastSettingsVisualSig = nextVisualSig;

    if (state.currentRoom && visualChanged) {
      renderRoomBanner();
      renderAllMessages({ preserveScrollIfReadingUp: true });
      renderMics();
      renderUserIdentity();
      renderRoomUsers();
      renderTypingAvatarsBar();
    } else if (state.currentRoom && canEvaluatePerms) {
      renderUserIdentity();
    }
  }

  const sessionShownBroadcastIds = new Set();

  function getSeenBroadcastIds() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SEEN_BROADCASTS_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.map((v) => String(v)) : [];
    } catch {
      return [];
    }
  }

  function markBroadcastSeen(id) {
    if (!id) return;
    try {
      const cur = getSeenBroadcastIds();
      if (!cur.includes(String(id))) {
        cur.push(String(id));
        const trimmed = cur.slice(-80);
        localStorage.setItem(SEEN_BROADCASTS_KEY, JSON.stringify(trimmed));
      }
    } catch {
      // ignore storage failure
    }
  }

  function resolveBroadcastSenderAvatar(payload, byName) {
    const direct = String(payload?.byAvatar || payload?.avatarUrl || '').trim();
    if (direct) return direct;
    const pool = [...(state.roomUsers || []), ...(state.onlineUsers || [])];
    const match = pool.find((u) => {
      if (!u) return false;
      const nm = String(u.name || u.displayName || '').trim();
      return (byName && nm === byName) || u.role === 'site_owner';
    });
    if (match?.avatarUrl) return String(match.avatarUrl).trim();
    if (state.user && (state.user.name === byName || state.user.role === 'site_owner') && state.user.avatarUrl) {
      return String(state.user.avatarUrl).trim();
    }
    return String(state.settings?.site_logo || '').trim();
  }

  function ensureGlobalBroadcastPopupMounted() {
    if (!state.token || !state.user) return null;
    let overlay = $('globalBroadcastPopupOverlay');
    if (overlay) return overlay;
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="globalBroadcastPopupOverlay" class="broadcast-popup-overlay broadcast-corner-overlay hidden" role="dialog" aria-labelledby="gbPopupTitle">
        <div id="globalBroadcastPopupCard" class="broadcast-popup-card classic-admin-bc-card">
          <div class="classic-bc-header">
            <span class="classic-bc-hdr-icon" aria-hidden="true"><i class="fa-solid fa-users"></i></span>
            <h2 id="gbPopupTitle" class="classic-bc-hdr-title">إعلان إداري للجميع</h2>
            <span class="classic-bc-hdr-icon" aria-hidden="true">📢</span>
          </div>
          <div class="classic-bc-body">
            <div class="classic-bc-avatar-box">
              <img id="gbPopupAvatarImg" class="hidden" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="صورة المعلن" />
              <span id="gbPopupAvatarFallback" class="classic-bc-avatar-fallback"><i class="fa-solid fa-user-shield"></i></span>
            </div>
            <div class="classic-bc-text-col">
              <div id="gbPopupSender" class="classic-bc-sender">الإدارة العليا</div>
              <div id="gbPopupContent" class="classic-bc-content"></div>
            </div>
          </div>
          <div class="classic-bc-footer">
            <button type="button" id="gbPopupCloseBtn" class="classic-bc-close-btn">إغلاق</button>
          </div>
        </div>
      </div>
    `.trim();
    overlay = host.firstElementChild;
    const anchor = $('toastContainer');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(overlay, anchor);
    else document.body.appendChild(overlay);
    return overlay;
  }

  function hideGlobalBroadcastPopup() {
    $('globalBroadcastPopupOverlay')?.remove();
  }

  function showGlobalBroadcastPopup(payload) {
    if (!state.token || !state.user) return;
    if (!payload || !payload.content) return;
    const bcTs = parseAlertTimestampMs(payload.ts ?? payload.at ?? payload.created_at_ms ?? payload.created_at);
    const bcId = String(payload.id || (bcTs > 0 ? String(bcTs) : `bc_${String(payload.content).slice(0, 24)}`));
    if (!bcId) return;

    // Never show past broadcasts to visitors/users who enter the site after the broadcast was sent
    if (bcTs > 0 && bcTs < sessionStartTime - SESSION_ALERT_GRACE_MS) {
      markBroadcastSeen(bcId);
      return;
    }

    // Never repeat a broadcast already dismissed in localStorage or already shown in this session
    if (getSeenBroadcastIds().includes(bcId) || sessionShownBroadcastIds.has(bcId)) {
      return;
    }
    if (!shouldShowLiveGlobalAlert({ id: `global_bc:${bcId}`, timestampMs: bcTs })) {
      markBroadcastSeen(bcId);
      return;
    }
    sessionShownBroadcastIds.add(bcId);

    const overlay = ensureGlobalBroadcastPopupMounted();
    const card = $('globalBroadcastPopupCard');
    const titleEl = $('gbPopupTitle');
    const contentEl = $('gbPopupContent');
    const senderEl = $('gbPopupSender');
    const avatarImg = $('gbPopupAvatarImg');
    const avatarFallback = $('gbPopupAvatarFallback');
    if (!overlay || !card || !contentEl) {
      return;
    }

    const content = String(payload.content || '').trim();
    const byName = String(payload.byName || 'الإدارة العليا').trim();
    const avatarUrl = resolveBroadcastSenderAvatar(payload, byName);

    overlay.className = 'broadcast-popup-overlay broadcast-corner-overlay';
    card.className = 'broadcast-popup-card classic-admin-bc-card';
    if (titleEl) titleEl.textContent = 'إعلان إداري للجميع';
    if (senderEl) senderEl.textContent = byName;
    contentEl.textContent = content;

    if (avatarImg && avatarFallback) {
      if (avatarUrl) {
        avatarImg.src = avatarUrl;
        avatarImg.classList.remove('hidden');
        avatarFallback.classList.add('hidden');
      } else {
        avatarImg.classList.add('hidden');
        avatarFallback.textContent = byName.charAt(0) || 'إ';
        avatarFallback.classList.remove('hidden');
      }
    }

    $('urgentBroadcastBar')?.classList.add('hidden');
    overlay.classList.remove('hidden');
    playNotificationChime('admin_notice', { dedupKey: `admin_bc:${bcId}` });

    const closePopup = () => {
      markBroadcastSeen(bcId);
      state.dismissedBroadcastTs = bcTs || Date.now();
      hideGlobalBroadcastPopup();
    };
    if ($('gbPopupCloseBtn')) $('gbPopupCloseBtn').onclick = closePopup;
  }

  function renderUrgentBroadcastBanner(payload) {
    showGlobalBroadcastPopup(payload);
  }

  function triggerOwnerFireEdgeGlow(data) {
    if (!data) return;
    const isOwnerSource = data.fireGlow === true || isExclusiveOwnerObj(data) || data.role === 'site_owner' || data.sender_role === 'site_owner' || String(data.email || '').toLowerCase() === 'a38125923@gmail.com';
    if (!isOwnerSource) return;
    const roomId = String(data.roomId || state.currentRoom?.id || 'general');
    const dedupeKey = `${roomId}:${Math.floor(Date.now() / 3500)}`;
    if (state.lastOwnerFireKey === dedupeKey && Date.now() - (state.lastOwnerFireAt || 0) < 3500) return;
    state.lastOwnerFireKey = dedupeKey;
    state.lastOwnerFireAt = Date.now();
    document.querySelectorAll('.owner-fire-edge-overlay').forEach((el) => el.remove());
    const overlay = document.createElement('div');
    overlay.className = 'owner-fire-edge-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    document.body.appendChild(overlay);
    setTimeout(() => {
      if (overlay.parentNode) overlay.remove();
    }, 3050);
  }

  function isNightAtmosphereActive() {
    const globalMode = String(state.settings?.fx_night_atmosphere || 'off');
    if (globalMode === 'off') return false;
    if (state.userNightPref === 'on') return true;
    if (state.userNightPref === 'off') return false;
    if (globalMode === 'always_on') return true;
    const hr = new Date().getHours();
    return hr >= 18 || hr < 6;
  }

  const USER_ROOM_THEME_STORAGE_KEY = 'asil_user_room_theme_v1';
  const USER_ROOM_THEME_PRESETS = {
    dark: {
      id: 'dark',
      label: 'الوضع الليلي الافتراضي',
      bg: '#0b1120',
      barBg: '#0f172a',
      accent: '#38bdf8'
    },
    light: {
      id: 'light',
      label: 'الوضع النهاري الفاتح',
      bg: '#f8fafc',
      barBg: '#ffffff',
      accent: '#2563eb'
    },
    blue: {
      id: 'blue',
      label: 'الأزرق الملكي',
      bg: '#0c2444',
      barBg: '#091b34',
      accent: '#38bdf8'
    },
    green: {
      id: 'green',
      label: 'الأخضر الزمردي',
      bg: '#062c22',
      barBg: '#042018',
      accent: '#34d399'
    },
    purple: {
      id: 'purple',
      label: 'البنفسجي الفاخر',
      bg: '#241242',
      barBg: '#1a0c31',
      accent: '#c084fc'
    }
  };

  function parseRoomThemeHexRgb(hex) {
    const clean = String(hex || '').trim().replace(/^#/, '');
    if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function computeRoomThemeLuminance(hex) {
    const rgb = parseRoomThemeHexRgb(hex);
    if (!rgb) return 0;
    return (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
  }

  function shiftRoomThemeHex(hex, delta) {
    const rgb = parseRoomThemeHexRgb(hex);
    if (!rgb) return '#0f172a';
    const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const toH = (v) => clamp(v).toString(16).padStart(2, '0');
    return `#${toH(rgb.r + delta)}${toH(rgb.g + delta)}${toH(rgb.b + delta)}`;
  }

  function loadUserRoomThemePref() {
    try {
      const raw = localStorage.getItem(USER_ROOM_THEME_STORAGE_KEY);
      if (!raw) return { mode: 'default', customColor: '#1e293b' };
      const parsed = JSON.parse(raw);
      const mode = String(parsed?.mode || 'default');
      const customColor = /^#[0-9a-f]{6}$/i.test(String(parsed?.customColor || '')) ? String(parsed.customColor) : '#1e293b';
      if (mode === 'default' || mode === 'custom' || USER_ROOM_THEME_PRESETS[mode]) {
        return { mode, customColor };
      }
      return { mode: 'default', customColor: '#1e293b' };
    } catch {
      return { mode: 'default', customColor: '#1e293b' };
    }
  }

  function saveUserRoomThemePref(pref) {
    try {
      if (!pref || pref.mode === 'default') {
        localStorage.removeItem(USER_ROOM_THEME_STORAGE_KEY);
      } else {
        localStorage.setItem(USER_ROOM_THEME_STORAGE_KEY, JSON.stringify({
          mode: pref.mode,
          customColor: pref.customColor || '#1e293b'
        }));
      }
    } catch {
      // ignore storage errors
    }
  }

  function resolveActiveUserRoomTheme(pref = null) {
    const p = pref || state.userRoomTheme || loadUserRoomThemePref();
    if (!p || !p.mode || p.mode === 'default') return null;
    if (p.mode === 'custom') {
      const bg = /^#[0-9a-f]{6}$/i.test(String(p.customColor || '')) ? String(p.customColor) : '#1e293b';
      const lum = computeRoomThemeLuminance(bg);
      const isDark = lum < 152;
      const barBg = isDark ? shiftRoomThemeHex(bg, -12) : shiftRoomThemeHex(bg, -14);
      const accent = isDark ? shiftRoomThemeHex(bg, 72) : shiftRoomThemeHex(bg, -72);
      return { mode: 'custom', bg, barBg, accent, isDark, lum };
    }
    const preset = USER_ROOM_THEME_PRESETS[p.mode];
    if (!preset) return null;
    const lum = computeRoomThemeLuminance(preset.bg);
    const isDark = lum < 152;
    return { mode: preset.id, bg: preset.bg, barBg: preset.barBg, accent: preset.accent, isDark, lum };
  }

  function ensureBatch1UiStyles() {
    if (document.getElementById('asilBatch1UiStyles')) return;
    const style = document.createElement('style');
    style.id = 'asilBatch1UiStyles';
    style.textContent = `
      .room-theme-switcher-wrap {
        position: relative;
        display: inline-flex;
        align-items: center;
      }
      .room-theme-trigger-btn .room-theme-emoji {
        font-size: 16px;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .room-theme-trigger-btn.is-theme-active {
        box-shadow: 0 0 0 1.5px rgba(251, 191, 36, 0.7);
      }
      .room-theme-popover {
        position: fixed;
        top: 58px;
        right: 12px;
        width: 266px;
        max-width: calc(100vw - 24px);
        background: #0f172a;
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 16px;
        padding: 12px;
        box-shadow: 0 18px 42px rgba(2, 6, 23, 0.52);
        z-index: 12500;
        direction: rtl;
        font-family: Cairo, sans-serif;
      }
      .room-theme-popover.hidden {
        display: none !important;
      }
      .room-theme-pop-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding-bottom: 8px;
        margin-bottom: 10px;
        border-bottom: 1px solid rgba(148, 163, 184, 0.2);
        font-size: 13.5px;
        font-weight: 800;
      }
      .room-theme-close-btn {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        border: 1px solid rgba(148, 163, 184, 0.24);
        background: rgba(255, 255, 255, 0.08);
        color: #e2e8f0;
        cursor: pointer;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
      .room-theme-presets-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 7px;
        margin-bottom: 10px;
      }
      .room-theme-preset-btn {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 5px;
        padding: 8px 4px;
        border-radius: 11px;
        border: 1.5px solid rgba(148, 163, 184, 0.22);
        background: rgba(255, 255, 255, 0.06);
        color: #f1f5f9;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
      }
      .room-theme-preset-btn:hover {
        transform: translateY(-1px);
        background: rgba(255, 255, 255, 0.12);
      }
      .room-theme-preset-btn.is-selected {
        border-color: #fbbf24;
        background: rgba(251, 191, 36, 0.16);
        color: #fde68a;
      }
      .rt-swatch {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 2px solid rgba(255, 255, 255, 0.45);
        display: inline-block;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
      }
      .room-theme-picker-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 10px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(148, 163, 184, 0.22);
        margin-bottom: 10px;
      }
      .room-theme-picker-label {
        display: flex;
        flex-direction: column;
        gap: 2px;
        cursor: pointer;
        font-size: 12.5px;
        font-weight: 700;
      }
      .room-theme-picker-label small {
        font-size: 10.5px;
        font-weight: 600;
        color: #94a3b8;
      }
      .room-theme-color-input {
        width: 42px;
        height: 32px;
        padding: 2px;
        border-radius: 9px;
        border: 1.5px solid rgba(255, 255, 255, 0.35);
        background: transparent;
        cursor: pointer;
      }
      .room-theme-pop-footer {
        display: flex;
        justify-content: stretch;
      }
      .room-theme-reset-btn {
        width: 100%;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid rgba(248, 113, 113, 0.36);
        background: rgba(239, 68, 68, 0.14);
        color: #fecaca;
        font-size: 12.5px;
        font-weight: 700;
        cursor: pointer;
      }
      .room-theme-reset-btn:hover {
        background: rgba(239, 68, 68, 0.24);
      }
      .daily-lucky-tool-btn {
        position: relative;
        font-size: 16px !important;
      }
      .daily-lucky-ready-dot {
        position: absolute;
        top: 4px;
        right: 4px;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #22c55e;
        box-shadow: 0 0 0 2px rgba(15, 23, 42, 0.85), 0 0 8px #22c55e;
      }
      .daily-lucky-ready-dot.hidden {
        display: none !important;
      }
      #appView.user-custom-theme-active {
        background: var(--user-theme-bg) !important;
        color: var(--user-theme-text) !important;
      }
      #appView.user-custom-theme-active .cody-topbar,
      #appView.user-custom-theme-active .room-topic-subbar,
      #appView.user-custom-theme-active .cody-bottom-bar,
      #appView.user-custom-theme-active .cody-footerbar,
      #appView.user-custom-theme-active .mics-and-room-strip,
      #appView.user-custom-theme-active .users-side-panel {
        background: var(--user-theme-bar-bg) !important;
        color: var(--user-theme-text) !important;
        border-color: var(--user-theme-border) !important;
      }
      #chatStage.has-room-wallpaper {
        background-size: cover !important;
        background-position: center center !important;
        background-repeat: no-repeat !important;
      }
      #chatStage.has-room-wallpaper .chat-feed {
        background: rgba(15, 23, 42, 0.34) !important;
        position: relative;
        z-index: 1;
      }
      #chatStage.has-room-wallpaper .cody-msg-row:not(.owner-portal-card):not(.admin-notice-row):not(.gift-msg-row):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) {
        background: rgba(15, 23, 42, 0.42);
        border-bottom-color: rgba(255, 255, 255, 0.12);
      }
      #chatStage.has-room-wallpaper .msg-auto-color {
        color: #f8fafc;
      }
      #chatStage.has-room-wallpaper .msg-time,
      #chatStage.has-room-wallpaper .msg-dots-btn {
        color: #e2e8f0;
      }
      #appView.user-custom-theme-active #chatStage:not(.has-room-wallpaper) {
        background: var(--user-theme-bg) !important;
        background-image: none !important;
        color: var(--user-theme-text) !important;
      }
      #appView.user-custom-theme-active .cody-topbar .top-icon-btn,
      #appView.user-custom-theme-active .cody-footerbar .footer-nav-btn,
      #appView.user-custom-theme-active .room-topic-subbar .top-room-name-btn,
      #appView.user-custom-theme-active .room-topic-subbar .subbar-mics-toggle-btn,
      #appView.user-custom-theme-active .room-topic-subbar .topic-banner-bar,
      #appView.user-custom-theme-active .users-side-panel .users-panel-head,
      #appView.user-custom-theme-active .users-side-panel .users-panel-head strong,
      #appView.user-custom-theme-active .users-side-panel .muted,
      #appView.user-custom-theme-active .cody-bottom-bar .input-tool-btn {
        color: var(--user-theme-text) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .cody-topbar .top-icon-btn:not(.gold-tint) {
        background: rgba(15, 23, 42, 0.06) !important;
        border-color: rgba(15, 23, 42, 0.14) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .cody-topbar .top-icon-btn.gold-tint {
        color: #92400e !important;
        background: rgba(245, 158, 11, 0.16) !important;
        border-color: rgba(217, 119, 6, 0.35) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .input-pill-wrap {
        background: rgba(255, 255, 255, 0.92) !important;
        border-color: rgba(15, 23, 42, 0.18) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light #messageInput {
        color: #0f172a !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light #messageInput::placeholder {
        color: #64748b !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .cody-msg-row:not(.owner-portal-card):not(.admin-notice-row):not(.gift-msg-row):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) {
        background: rgba(255, 255, 255, 0.78) !important;
        color: #0f172a !important;
        border-bottom-color: rgba(15, 23, 42, 0.12) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-auto-color {
        color: #0f172a !important;
      }
      #appView.user-custom-theme-active.user-theme-is-light .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-time,
      #appView.user-custom-theme-active.user-theme-is-light .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-dots-btn {
        color: #475569 !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark .input-pill-wrap {
        background: rgba(15, 23, 42, 0.62) !important;
        border-color: rgba(255, 255, 255, 0.16) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark #messageInput {
        color: #f8fafc !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark #messageInput::placeholder {
        color: #94a3b8 !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark .cody-msg-row:not(.owner-portal-card):not(.admin-notice-row):not(.gift-msg-row):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) {
        background: rgba(255, 255, 255, 0.06) !important;
        color: #f8fafc !important;
        border-bottom-color: rgba(255, 255, 255, 0.1) !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-auto-color {
        color: #f1f5f9 !important;
      }
      #appView.user-custom-theme-active.user-theme-is-dark .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-time,
      #appView.user-custom-theme-active.user-theme-is-dark .cody-msg-row:not(.owner-portal-card):not(.quiz-bot-msg-card):not(.welcome-bot-msg-card) .msg-dots-btn {
        color: #cbd5e1 !important;
      }
    `;
    document.head.appendChild(style);
  }

  function positionRoomThemePopover() {
    const btn = $('roomThemeSwitcherBtn');
    const pop = $('roomThemePopover');
    if (!btn || !pop || pop.classList.contains('hidden')) return;
    const rect = btn.getBoundingClientRect();
    const popW = Math.min(266, window.innerWidth - 20);
    let left = rect.right - popW;
    if (left < 10) left = 10;
    if (left + popW > window.innerWidth - 10) left = Math.max(10, window.innerWidth - popW - 10);
    pop.style.top = `${Math.round(rect.bottom + 8)}px`;
    pop.style.left = `${Math.round(left)}px`;
    pop.style.right = 'auto';
  }

  function syncRoomThemePopoverUi(pref = null) {
    const p = pref || state.userRoomTheme || loadUserRoomThemePref();
    const active = resolveActiveUserRoomTheme(p);
    const triggerBtn = $('roomThemeSwitcherBtn');
    if (triggerBtn) {
      triggerBtn.classList.toggle('is-theme-active', Boolean(active));
    }
    const pop = $('roomThemePopover');
    if (pop) {
      pop.querySelectorAll('.room-theme-preset-btn[data-user-theme]').forEach((btn) => {
        btn.classList.toggle('is-selected', btn.dataset.userTheme === p.mode);
      });
    }
    const picker = $('roomThemeColorPicker');
    if (picker && /^#[0-9a-f]{6}$/i.test(String(p.customColor || ''))) {
      picker.value = p.customColor;
    }
    const hint = $('roomThemeContrastHint');
    if (hint) {
      if (!active) {
        hint.textContent = 'تباين تلقائي ذكي';
      } else {
        hint.textContent = active.isDark ? 'خلفية داكنة • نص فاتح تلقائياً' : 'خلفية فاتحة • نص داكن تلقائياً';
      }
    }
  }

  function applyUserRoomThemePref(opts = {}) {
    ensureBatch1UiStyles();
    const prevDark = isCurrentStageDark();
    if (!state.userRoomTheme) {
      state.userRoomTheme = loadUserRoomThemePref();
    }
    if (opts.pref) {
      state.userRoomTheme = opts.pref;
      if (opts.save !== false) saveUserRoomThemePref(state.userRoomTheme);
    }
    const active = resolveActiveUserRoomTheme(state.userRoomTheme);
    const appView = $('appView');
    const stage = $('chatStage');

    if (!active) {
      if (appView) {
        appView.classList.remove('user-custom-theme-active', 'user-theme-is-light', 'user-theme-is-dark');
        appView.style.removeProperty('--user-theme-bg');
        appView.style.removeProperty('--user-theme-bar-bg');
        appView.style.removeProperty('--user-theme-border');
        appView.style.removeProperty('--user-theme-text');
        appView.style.removeProperty('--user-theme-muted');
        appView.style.removeProperty('--user-theme-accent');
      }
      if (!opts.fromBanner && state.currentRoom) {
        _lastRoomBannerSig = '';
        renderRoomBanner();
      }
    } else {
      const isDark = active.isDark;
      if (appView) {
        appView.style.setProperty('--user-theme-bg', active.bg);
        appView.style.setProperty('--user-theme-bar-bg', active.barBg);
        appView.style.setProperty('--user-theme-border', isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)');
        appView.style.setProperty('--user-theme-text', isDark ? '#f8fafc' : '#0f172a');
        appView.style.setProperty('--user-theme-muted', isDark ? '#cbd5e1' : '#475569');
        appView.style.setProperty('--user-theme-accent', active.accent);
        appView.classList.add('user-custom-theme-active');
        appView.classList.toggle('user-theme-is-dark', isDark);
        appView.classList.toggle('user-theme-is-light', !isDark);
        appView.classList.toggle('app-dark-mode', isDark);
        appView.classList.toggle('app-light-mode', !isDark);
      }
      if (stage) {
        const hasRoomWallpaper = stage.classList.contains('has-room-wallpaper');
        stage.classList.toggle('is-dark-stage', hasRoomWallpaper ? true : isDark);
        stage.classList.toggle('is-light-stage', hasRoomWallpaper ? false : !isDark);
        if (!hasRoomWallpaper) {
          stage.style.backgroundImage = 'none';
          stage.style.background = active.bg;
        }
      }
    }

    syncRoomThemePopoverUi(state.userRoomTheme);
    const nextDark = isCurrentStageDark();
    if (!opts.skipRenderMessages && prevDark !== nextDark && Array.isArray(state.messages) && state.messages.length > 0 && $('chatFeed')) {
      renderMessages();
    }
  }

  function isCurrentStageDark() {
    const activeUserTheme = resolveActiveUserRoomTheme();
    if (activeUserTheme) return activeUserTheme.isDark;
    const r = state.currentRoom || {};
    const effWp = getEffectiveRoomWallpaperUrl(r);
    const nightOn = isNightAtmosphereActive() && !effWp && !r.bg_custom;
    return Boolean(nightOn || r.bg_theme === 'royal_night' || effWp || r.bg_custom);
  }

  function isRankedRoyaltyRole(roleKey) {
    const clean = String(roleKey || '').trim().toLowerCase();
    if (!clean || clean === 'guest' || clean === 'member') return false;
    if (clean === 'site_owner') return true;
    const rk = getRank(clean);
    return Number(rk?.power || 0) >= 3 || clean.includes('vip') || clean.includes('admin') || clean.includes('owner');
  }

  function showCinematicEntrance(userObj) {
    if (!userObj || Number(state.settings?.fx_cinematic_entrance ?? 1) === 0) return;
    const host = $('cinematicEntranceHost');
    if (!host) return;
    const isOwnerTarget = isExclusiveOwnerObj(userObj);
    const rk = getRank(userObj.role || 'member');
    const isVipOrHigh = isOwnerTarget || isRankedRoyaltyRole(userObj.role);
    if (!isVipOrHigh) return;

    if (state.cinematicTimer) {
      clearTimeout(state.cinematicTimer);
      state.cinematicTimer = null;
    }
    host.innerHTML = '';

    const card = document.createElement('div');
    const accentHex = /^#[0-9a-fA-F]{3,8}$/.test(String(rk?.bg_color || '').trim()) ? rk.bg_color.trim() : '#38bdf8';
    card.className = `cinematic-entrance-card ${isOwnerTarget ? 'is-owner' : 'is-vip'}`;
    if (!isOwnerTarget) {
      card.style.setProperty('--royal-rank-accent', accentHex);
    }
    const titleLabel = isOwnerTarget
      ? 'مؤسس ومالك الشات • دخول ملكي'
      : `دخول ملكي • ${rk?.label || 'عضو مميز'}`;
    card.innerHTML = `
      <span class="cinematic-gold-dust" aria-hidden="true"></span>
      <div class="cinematic-avatar-box">${formatAvatarHTML(userObj, 'lg')}</div>
      <div class="cinematic-meta">
        <div class="cinematic-kicker"><i class="fa-solid ${isOwnerTarget ? 'fa-meteor' : 'fa-crown'}"></i> ${escapeHtml(titleLabel)}</div>
        <div class="cinematic-name-line">${roleBadgeHTML(userObj.role, true)} ${formatNameHTML(userObj)}</div>
      </div>
    `;
    host.appendChild(card);

    state.cinematicTimer = setTimeout(() => {
      card.classList.add('is-leaving');
      setTimeout(() => {
        if (card.parentNode === host) card.remove();
      }, 320);
    }, 1900);
  }

  let _lastTypingBarSig = '';
  function renderTypingAvatarsBar() {
    const bar = $('typingIndicator');
    if (!bar) return;
    const now = Date.now();
    for (const [k, v] of [...state.typingUsers.entries()]) {
      if (!v || now > v.expiresAt) state.typingUsers.delete(k);
    }
    const active = Array.from(state.typingUsers.values());
    if (!active.length) {
      if (_lastTypingBarSig === '' && bar.classList.contains('hidden')) return;
      _lastTypingBarSig = '';
      bar.innerHTML = '';
      bar.classList.add('hidden');
      return;
    }

    const useAvatars = Number(state.settings?.fx_typing_avatars ?? 1) !== 0;
    const nextSig = `${useAvatars ? 1 : 0}|${active.length}|${active.slice(0, 5).map((t) => `${t.key}:${t.name || ''}:${t.avatarUrl || ''}`).join(',')}`;
    if (nextSig === _lastTypingBarSig && !bar.classList.contains('hidden')) return;
    _lastTypingBarSig = nextSig;

    if (!useAvatars) {
      const names = active.slice(0, 2).map((x) => x.name).join('، ');
      bar.textContent = `✍️ ${names}${active.length > 2 ? ` و${active.length - 2} آخرون` : ''} يكتب الآن...`;
      bar.className = 'typing-indicator';
      return;
    }

    const avatarsHtml = active.slice(0, 5).map((t) => {
      const known =
        state.roomUsers.find((u) => u.key === t.key) ||
        state.persistentMembers.find((u) => u.key === t.key) ||
        t;
      const av = known.avatarUrl || t.avatarUrl || '';
      const letter = escapeHtml(String(t.name || 'ع').slice(0, 1));
      const inner = av
        ? `<img src="${escapeHtml(av)}" loading="lazy" decoding="async" alt="${escapeHtml(t.name)}" />`
        : `<span>${letter}</span>`;
      return `<span class="typing-avatar-chip" title="${escapeHtml(t.name)} يكتب الآن">${inner}</span>`;
    }).join('');

    const label = active.length === 1
      ? `${escapeHtml(active[0].name)} يكتب...`
      : `${active.length} أعضاء يكتبون...`;

    bar.className = 'typing-indicator typing-avatars-bar';
    bar.innerHTML = `
      <div class="typing-avatars-stack">${avatarsHtml}</div>
      <span class="typing-avatars-lbl">${label}</span>
      <span class="typing-wave-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    `;
  }

  function copyTextWithFallback(text) {
    const val = String(text || '');
    if (!val) return Promise.resolve(false);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(val).then(() => true).catch(() => {
        try {
          const ta = document.createElement('textarea');
          ta.value = val;
          ta.setAttribute('readonly', '');
          ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
          document.body.appendChild(ta);
          ta.select();
          const ok = document.execCommand('copy');
          ta.remove();
          return Boolean(ok);
        } catch {
          return false;
        }
      });
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = val;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return Promise.resolve(Boolean(ok));
    } catch {
      return Promise.resolve(false);
    }
  }

  function getSeenNewsStorageKey() {
    return `asil_seen_news_${state.user?.key || 'guest'}`;
  }

  function getSeenWallStorageKey() {
    return `asil_seen_wall_${state.user?.key || 'guest'}`;
  }

  function getLastSeenNewsId() {
    let localVal = 0;
    try { localVal = Number(localStorage.getItem(getSeenNewsStorageKey()) || 0); } catch { /* ignore */ }
    return Math.max(Number(state.user?.lastSeenNewsId || 0), Number.isFinite(localVal) ? localVal : 0);
  }

  function getLastSeenWallId() {
    let localVal = 0;
    try { localVal = Number(localStorage.getItem(getSeenWallStorageKey()) || 0); } catch { /* ignore */ }
    return Math.max(Number(state.user?.lastSeenWallId || 0), Number.isFinite(localVal) ? localVal : 0);
  }

  function getLatestNewsId() {
    let maxId = 0;
    for (const n of state.news || []) {
      const nid = Number(n?.id || 0);
      if (nid > maxId) maxId = nid;
    }
    return maxId;
  }

  function getLatestFriendWallPostId() {
    if (!state.user || state.user.isGuest) return 0;
    const friendKeys = new Set(
      (state.social?.friends || [])
        .filter((f) => f && f.status === 'accepted' && f.friend_key)
        .map((f) => f.friend_key)
    );
    if (!friendKeys.size) return 0;
    let maxId = 0;
    for (const p of state.social?.wallPosts || []) {
      if (!p || p.author_key === state.user.key) continue;
      if (!friendKeys.has(p.author_key)) continue;
      const pid = Number(p.id || 0);
      if (pid > maxId) maxId = pid;
    }
    return maxId;
  }

  function updateNewsAndWallRedDots() {
    const hasUnreadNews = getLatestNewsId() > getLastSeenNewsId();
    const hasUnreadFriendWall = getLatestFriendWallPostId() > getLastSeenWallId();
    $('newsRedDot')?.classList.toggle('hidden', !hasUnreadNews);
    $('wallRedDot')?.classList.toggle('hidden', !hasUnreadFriendWall);
    $('drawerWallRedDot')?.classList.toggle('hidden', !hasUnreadFriendWall);
    $('drawerMenuRedDot')?.classList.toggle('hidden', !(hasUnreadNews || hasUnreadFriendWall));
  }

  function markNewsSeenNow() {
    const maxId = getLatestNewsId();
    const nextVal = Math.max(getLastSeenNewsId(), maxId);
    if (state.user) state.user.lastSeenNewsId = nextVal;
    try { localStorage.setItem(getSeenNewsStorageKey(), String(nextVal)); } catch { /* ignore */ }
    updateNewsAndWallRedDots();
    if (state.token && state.user && !state.user.isGuest && nextVal > 0) {
      api('/api/social/mark-seen', { method: 'POST', body: { lastSeenNewsId: nextVal } }).catch(() => {});
    }
  }

  function markWallSeenNow() {
    const maxFriendId = getLatestFriendWallPostId();
    let maxAllWall = maxFriendId;
    for (const p of state.social?.wallPosts || []) {
      const pid = Number(p?.id || 0);
      if (pid > maxAllWall) maxAllWall = pid;
    }
    const nextVal = Math.max(getLastSeenWallId(), maxAllWall);
    if (state.user) state.user.lastSeenWallId = nextVal;
    try { localStorage.setItem(getSeenWallStorageKey(), String(nextVal)); } catch { /* ignore */ }
    updateNewsAndWallRedDots();
    if (state.token && state.user && !state.user.isGuest && nextVal > 0) {
      api('/api/social/mark-seen', { method: 'POST', body: { lastSeenWallId: nextVal } }).catch(() => {});
    }
  }

  function updateNotificationBadge(count) {
    state.social.unreadNotifCount = Math.max(0, Number(count) || 0);
    const badge = $('notifBadge');
    if (!badge) return;
    if (state.social.unreadNotifCount > 0) {
      badge.textContent = state.social.unreadNotifCount > 99 ? '99+' : String(state.social.unreadNotifCount);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function updateFriendAndPmBadges() {
    const pendingFriends = (state.social.friends || []).filter(
      (f) => f.status === 'pending' && f.requested_by !== state.user?.key
    ).length;
    const fBadge = $('friendBadge');
    if (fBadge) {
      fBadge.textContent = String(pendingFriends);
      fBadge.classList.toggle('hidden', pendingFriends === 0);
    }

    const unreadPm = (state.social.privateMessages || []).filter(
      (m) => m.to_key === state.user?.key && Number(m.is_read) === 0
    ).length;
    const pBadge = $('pmBadge');
    if (pBadge) {
      pBadge.textContent = String(unreadPm);
      pBadge.classList.toggle('hidden', unreadPm === 0);
    }
    updateNewsAndWallRedDots();
  }

  function applyPresenceStatusUi(statusKey = state.presenceStatus) {
    const clean = QUICK_STATUS_META[statusKey] ? statusKey : 'online';
    state.presenceStatus = clean;
    try {
      localStorage.setItem(PRESENCE_STATUS_KEY, clean);
    } catch {
      // ignore
    }
    const dot = document.querySelector('#profileMenuBtn .online-dot');
    if (dot) {
      dot.classList.remove('status-online', 'status-busy', 'status-away');
      dot.classList.add(QUICK_STATUS_META[clean].dotClass);
      dot.title = `الحالة: ${QUICK_STATUS_META[clean].label}`;
    }
    const quickBtn = $('dropQuickStatusToggleBtn');
    if (quickBtn) {
      const colorMap = { online: '#22c55e', busy: '#ef4444', away: '#f59e0b' };
      quickBtn.title = `الحالة: ${QUICK_STATUS_META[clean].label} (اضغط للتبديل)`;
      quickBtn.setAttribute('aria-label', `الحالة الحالية ${QUICK_STATUS_META[clean].label}، اضغط للتبديل`);
      quickBtn.dataset.presence = clean;
      quickBtn.innerHTML = `<span class="drop-quick-status-dot" style="background:${colorMap[clean] || '#22c55e'};"></span>`;
    }
  }

  function applySimpleModeUi(enabled) {
    const on = Boolean(enabled);
    state.simpleMode = on;
    try {
      localStorage.setItem(SIMPLE_MODE_KEY, on ? '1' : '0');
    } catch {
      // ignore
    }
    document.body.classList.toggle('simple-lite-mode', on);
    const sw = $('dropSimpleModeSwitch');
    if (sw) sw.classList.toggle('is-on', on);
    const btn = $('dropSimpleModeBtn');
    if (btn) btn.setAttribute('aria-checked', on ? 'true' : 'false');
    const badge = $('dropSimpleModeBadge');
    if (badge) {
      badge.textContent = on ? 'مفعّل' : 'متوقف';
      badge.classList.toggle('is-on', on);
    }
  }

  function applyQuizPointsPrefUi(enabled) {
    const show = Boolean(enabled);
    state.showQuizPoints = show;
    try {
      localStorage.setItem(QUIZ_POINTS_VISIBLE_KEY, show ? '1' : '0');
    } catch {
      // ignore
    }
    document.body.classList.toggle('hide-quiz-points-ui', !show);
  }

  async function openQuizPointsExchangeModal() {
    const u = state.user;
    if (!u || u.isGuest || !u.userId) {
      showToast('ميزة تبديل نقاط المسابقة متاحة للأعضاء المسجلين فقط.', true);
      return;
    }

    $('socialModalTitle').innerHTML = '<i class="fa-solid fa-trophy" style="color:#f59e0b;"></i> تبديل نقاط المسابقة إلى روبي';
    $('socialModalBody').innerHTML = '<div class="muted" style="text-align:center;padding:18px;"><i class="fa-solid fa-spinner fa-spin"></i> جاري تحميل رصيدك ومعدل التحويل...</div>';
    openModal('socialModal');

    let rate = await loadQuizExchangeRateFromFirebase();
    let livePoints = Math.max(0, Math.floor(Number(u.quizPoints) || 0));
    let liveCoins = Math.max(0, Math.floor(Number(u.coins) || 0));

    try {
      if (state.firebaseWebConfig?.apiKey && window.AsilRealtime?.ensureFirebaseWebSdk) {
        const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
        if (sdk?.db && sdk?.mods?.fsMod) {
          const { doc, getDoc } = sdk.mods.fsMod;
          const userSnap = await getDoc(doc(sdk.db, 'users', String(u.userId)));
          if (userSnap.exists()) {
            const ud = userSnap.data() || {};
            if (ud.quiz_points !== undefined) livePoints = Math.max(0, Math.floor(Number(ud.quiz_points) || 0));
            if (ud.coins !== undefined) liveCoins = Math.max(0, Math.floor(Number(ud.coins) || 0));
          }
        }
      }
    } catch {
      // fallback to local session state values
    }

    if (!state.user || String(state.user.userId) !== String(u.userId)) return;

    const safeRate = Math.max(1, Number(rate) || 10);
    const points = Math.max(0, Math.floor(Number(livePoints) || 0));
    const rubyEarned = Math.floor(points / safeRate);
    const pointsToDeduct = rubyEarned * safeRate;
    const remainingPoints = Math.max(0, points - pointsToDeduct);
    const neededPoints = Math.max(0, safeRate - points);

    const bodyEl = $('socialModalBody');
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      <div class="admin-list-card" style="flex-direction:column;align-items:stretch;gap:10px;background:linear-gradient(145deg,#1e293b,#0f172a);color:#f8fafc;border-color:rgba(245,158,11,0.35);">
        <div class="stats-grid">
          <div class="stat-mini"><span>رصيد نقاط المسابقة</span><strong style="color:#fbbf24;">${points} 🏆</strong></div>
          <div class="stat-mini"><span>رصيد الروبي الحالي</span><strong style="color:#fda4af;">${liveCoins} 💎</strong></div>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;padding:6px 10px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);">
          <span style="color:#cbd5e1;">معدل التحويل المعتمد</span>
          <strong style="color:#fde68a;">كل ${safeRate} نقطة = 1 روبي 💎</strong>
        </div>
        ${rubyEarned >= 1
          ? `
            <div style="padding:10px 12px;border-radius:12px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);display:flex;flex-direction:column;gap:6px;font-size:13px;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <span>الروبي الذي ستحصل عليه:</span>
                <strong style="color:#34d399;font-size:16px;">+${rubyEarned} 💎 روبي</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#cbd5e1;">
                <span>النقاط التي سيتم خصمها:</span>
                <strong>${pointsToDeduct} 🏆</strong>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#cbd5e1;">
                <span>الرصيد المتبقي من نقاطك:</span>
                <strong>${remainingPoints} 🏆</strong>
              </div>
            </div>
          `
          : `
            <div style="padding:10px 12px;border-radius:12px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);color:#fde68a;font-size:12.5px;line-height:1.6;">
              <i class="fa-solid fa-circle-info"></i> رصيدك الحالي (<strong>${points}</strong> نقطة) أقل من الحد الأدنى المطلوب لتحويل <strong>1 روبي</strong> (<strong>${safeRate}</strong> نقطة على الأقل).
              <div style="margin-top:4px;color:#cbd5e1;">تحتاج إلى <strong>${neededPoints}</strong> نقطة إضافية لإتمام أول عملية تبديل.</div>
            </div>
          `}
      </div>
      <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:12px;flex-wrap:wrap;">
        <button type="button" id="quizExchangeCancelBtn" class="btn-secondary btn-sm">إغلاق</button>
        ${rubyEarned >= 1 ? `<button type="button" id="quizExchangeConfirmBtn" class="btn-primary btn-sm"><i class="fa-solid fa-repeat"></i> تأكيد التحويل (+${rubyEarned} روبي)</button>` : ''}
      </div>
    `;

    $('quizExchangeCancelBtn')?.addEventListener('click', () => closeModal('socialModal'));

    let exchangeInFlight = false;
    $('quizExchangeConfirmBtn')?.addEventListener('click', async () => {
      if (exchangeInFlight) return;
      const confirmBtn = $('quizExchangeConfirmBtn');
      const cancelBtn = $('quizExchangeCancelBtn');
      exchangeInFlight = true;
      if (confirmBtn) {
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري التحويل...';
      }
      if (cancelBtn) cancelBtn.disabled = true;

      try {
        if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
          throw new Error('إعدادات Firebase غير متاحة حالياً.');
        }
        const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
        if (!sdk?.db || !sdk?.mods?.fsMod) {
          throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
        }
        const { doc, runTransaction, getDoc, setDoc } = sdk.mods.fsMod;
        const rateRef = doc(sdk.db, 'site_settings', 'quiz_exchange');
        const userRef = doc(sdk.db, 'users', String(u.userId));

        let txRes;
        if (typeof runTransaction === 'function') {
          txRes = await runTransaction(sdk.db, async (tx) => {
            const rateSnap = await tx.get(rateRef);
            const userSnap = await tx.get(userRef);
            const rawTxRate = rateSnap.exists() ? (rateSnap.data()?.pointsPerRuby ?? rateSnap.data()?.rate) : state.quizExchangeRate;
            const txSafeRate = Math.max(1, Number(rawTxRate) || 10);
            const curPoints = userSnap.exists()
              ? Math.max(0, Math.floor(Number(userSnap.data()?.quiz_points) || 0))
              : Math.max(0, Math.floor(Number(state.user?.quizPoints) || 0));
            const curCoins = userSnap.exists()
              ? Math.max(0, Math.floor(Number(userSnap.data()?.coins) || 0))
              : Math.max(0, Math.floor(Number(state.user?.coins) || 0));
            const txRubyEarned = Math.floor(curPoints / txSafeRate);
            if (txRubyEarned < 1) {
              return { ok: false, curPoints, curCoins, txSafeRate };
            }
            const deducted = txRubyEarned * txSafeRate;
            const nextPoints = Math.max(0, curPoints - deducted);
            const nextCoins = curCoins + txRubyEarned;
            tx.set(userRef, { quiz_points: nextPoints, coins: nextCoins }, { merge: true });
            return { ok: true, curPoints, curCoins, nextPoints, nextCoins, rubyEarned: txRubyEarned, deducted, txSafeRate };
          });
        } else {
          const [rateSnap, userSnap] = await Promise.all([getDoc(rateRef), getDoc(userRef)]);
          const rawTxRate = rateSnap.exists() ? (rateSnap.data()?.pointsPerRuby ?? rateSnap.data()?.rate) : state.quizExchangeRate;
          const txSafeRate = Math.max(1, Number(rawTxRate) || 10);
          const curPoints = userSnap.exists()
            ? Math.max(0, Math.floor(Number(userSnap.data()?.quiz_points) || 0))
            : Math.max(0, Math.floor(Number(state.user?.quizPoints) || 0));
          const curCoins = userSnap.exists()
            ? Math.max(0, Math.floor(Number(userSnap.data()?.coins) || 0))
            : Math.max(0, Math.floor(Number(state.user?.coins) || 0));
          const txRubyEarned = Math.floor(curPoints / txSafeRate);
          if (txRubyEarned < 1) {
            txRes = { ok: false, curPoints, curCoins, txSafeRate };
          } else {
            const deducted = txRubyEarned * txSafeRate;
            const nextPoints = Math.max(0, curPoints - deducted);
            const nextCoins = curCoins + txRubyEarned;
            await setDoc(userRef, { quiz_points: nextPoints, coins: nextCoins }, { merge: true });
            txRes = { ok: true, curPoints, curCoins, nextPoints, nextCoins, rubyEarned: txRubyEarned, deducted, txSafeRate };
          }
        }

        if (!txRes?.ok) {
          showToast(`رصيدك الحالي (${txRes?.curPoints ?? 0} نقطة) لا يكفي لتحويل 1 روبي (الحد الأدنى ${txRes?.txSafeRate ?? safeRate} نقطة).`, true);
          openQuizPointsExchangeModal();
          return;
        }

        state.quizExchangeRate = txRes.txSafeRate;
        state._diceCoinsFloor = {
          prevCoins: txRes.curCoins,
          minCoins: txRes.nextCoins,
          expiresAt: Date.now() + 9000
        };
        state._quizPointsFloor = {
          prevPoints: txRes.curPoints,
          maxPoints: txRes.nextPoints,
          expiresAt: Date.now() + 9000
        };
        if (state.user) {
          state.user = { ...state.user, coins: txRes.nextCoins, quizPoints: txRes.nextPoints };
          if (state.token) persistSessionState(state.user, state.token, state.sessionId);
          patchUserInLists(state.user);
          window.AsilRealtime?.updateUser?.(state.user);
        }
        if ($('custCoinsBalance')) $('custCoinsBalance').textContent = String(txRes.nextCoins);
        renderUserIdentity({ force: true });
        closeModal('socialModal');
        showToast(`تم تبديل ${txRes.deducted} نقطة مسابقة إلى ${txRes.rubyEarned} روبي 💎! المتبقي: ${txRes.nextPoints} نقطة.`);
      } catch (err) {
        showToast(err?.message || 'تعذر إتمام عملية تبديل النقاط حالياً.', true);
      } finally {
        exchangeInFlight = false;
        if (confirmBtn && document.body.contains(confirmBtn)) {
          confirmBtn.disabled = false;
          confirmBtn.innerHTML = `<i class="fa-solid fa-repeat"></i> تأكيد التحويل (+${rubyEarned} روبي)`;
        }
        if (cancelBtn && document.body.contains(cancelBtn)) {
          cancelBtn.disabled = false;
        }
      }
    });
  }

  async function saveCustomPrefFieldToFirebase(patchFields) {
    if (!state.user || state.user.isGuest || !state.token) return;
    const prevCf = (state.user.customFields && typeof state.user.customFields === 'object') ? state.user.customFields : {};
    const nextCf = { ...prevCf, ...patchFields };
    state.user = { ...state.user, customFields: nextCf };
    cacheUserCustomUiStyles(state.user);
    persistSessionState(state.user, state.token, state.sessionId);
    try {
      const res = await api('/api/profile/customize', {
        method: 'POST',
        body: { customFields: nextCf }
      });
      if (res?.user) {
        state.user = res.user;
        cacheUserCustomUiStyles(state.user);
        patchUserInLists(state.user);
        persistSessionState(state.user, state.token, state.sessionId);
      }
    } catch {
      // keep local preference applied without disrupting UX
    }
  }

  async function setQuickPresenceStatus(statusKey) {
    const clean = QUICK_STATUS_META[statusKey] ? statusKey : 'online';
    applyPresenceStatusUi(clean);
    showToast(`تم تغيير حالتك إلى: ${QUICK_STATUS_META[clean].label}`);
    await saveCustomPrefFieldToFirebase({ presence_status: clean });
  }

  async function toggleSimpleModePreference() {
    const next = !Boolean(state.simpleMode);
    applySimpleModeUi(next);
    showToast(next
      ? 'تم تفعيل الوضع البسيط لتسريع التصفح (بياناتك وزخارفك محفوظة).'
      : 'تم إيقاف الوضع البسيط واستعادة المؤثرات.');
    await saveCustomPrefFieldToFirebase({ simple_mode: next ? '1' : '0' });
  }

  async function toggleQuizPointsPreference() {
    await openQuizPointsExchangeModal();
  }

  function openLevelInfoModal() {
    const u = state.user;
    if (!u) return;
    const sortedRanks = [...(state.ranks || [])]
      .filter((r) => r && r.key !== 'guest')
      .sort((a, b) => (Number(a.power) || 0) - (Number(b.power) || 0));
    const curRank = getRank(u.role);
    const curPower = Number(curRank?.power) || 1;
    const myLvl = Math.max(1, Number(u.level) || curPower || 1);
    const actPts = Math.max(0, Number(u.activityPoints) || 0);
    const curIdx = sortedRanks.findIndex((r) => r.key === u.role);
    const nextRank = curIdx >= 0 && curIdx + 1 < sortedRanks.length ? sortedRanks[curIdx + 1] : null;
    const prevMin = Math.max(0, Number(curRank?.min_activity_points || (curIdx > 0 ? curIdx * 250 : 0)));
    const nextMin = nextRank
      ? Math.max(prevMin + 100, Number(nextRank.min_activity_points || (curIdx + 1) * 350))
      : Math.max(actPts, 100);
    const pct = nextRank
      ? Math.max(4, Math.min(100, Math.round(((actPts - prevMin) / Math.max(1, nextMin - prevMin)) * 100)))
      : 100;

    $('socialModalTitle').textContent = '📊 معلومات المستوى والرتبة';
    $('socialModalBody').innerHTML = `
      <div class="admin-list-card" style="flex-direction:column;align-items:stretch;gap:8px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div>${roleBadgeHTML(u.role)}</div>
          <span class="lvl-pill-mini">المستوى ${myLvl}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;">
          <span>نقاط التفاعل الحالية: <strong style="color:#f59e0b;">${actPts}</strong></span>
          <span>${nextRank ? `الرتبة التالية: ${escapeHtml(nextRank.label)} (${nextMin} نقطة)` : 'أعلى رتبة متاحة 👑'}</span>
        </div>
        <div class="level-progress-track">
          <div class="level-progress-fill" style="width:${pct}%;"></div>
        </div>
        <div class="muted" style="font-size:12px;">نسبة التقدم: ${pct}% • تزداد نقاطك بالمشاركة في الغرف والتفاعل والمسابقات.</div>
      </div>
      <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
        <strong style="font-size:13px;"><i class="fa-solid fa-layer-group" style="color:#38bdf8;"></i> تسلسل رتب الموقع</strong>
        ${sortedRanks.slice(0, 12).map((r) => `
          <div class="admin-list-card" style="padding:7px 10px;${r.key === u.role ? 'border-color:#f59e0b;' : ''}">
            <div style="display:flex;align-items:center;gap:8px;">
              ${roleBadgeHTML(r.key)}
              <span class="muted" style="font-size:11.5px;">المستوى ${Number(r.power) || 1}</span>
            </div>
            <span class="muted" style="font-size:11.5px;">${r.key === u.role ? 'رتبتك الحالية ✓' : ''}</span>
          </div>
        `).join('')}
      </div>
    `;
    openModal('socialModal');
  }

  function openRubyWalletModal() {
    const u = state.user;
    if (!u) return;
    const coins = Math.max(0, Number(u.coins) || 0);
    const quizPts = Math.max(0, Number(u.quizPoints) || 0);
    const actPts = Math.max(0, Number(u.activityPoints) || 0);
    const msgCount = Math.max(0, Number(u.messagesCount) || 0);

    $('socialModalTitle').textContent = '💎 محفظة الروبي';
    $('socialModalBody').innerHTML = `
      <div class="admin-list-card" style="flex-direction:column;align-items:stretch;gap:10px;background:linear-gradient(145deg,#1e293b,#0f172a);color:#f8fafc;border-color:rgba(244,63,94,0.35);">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:13px;color:#cbd5e1;">الرصيد المتاح حالياً</span>
          <strong style="font-size:20px;color:#fda4af;"><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> ${coins} روبي</strong>
        </div>
        <div class="stats-grid">
          <div class="stat-mini"><span>نقاط المسابقات</span><strong>${quizPts} 🏆</strong></div>
          <div class="stat-mini"><span>نقاط التفاعل</span><strong>${actPts} 🔥</strong></div>
        </div>
        <div class="muted" style="font-size:12px;">إجمالي المشاركات المسجلة: ${msgCount} رسالة • يمكنك استخدام الروبي في الهدايا والمتجر والإطارات.</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px;">
        <button type="button" id="walletLuckyBoxBtn" class="btn-primary"><i class="fa-solid fa-box-open"></i> صندوق الحظ اليومي</button>
        <button type="button" id="walletGiftsBtn" class="btn-secondary"><i class="fa-solid fa-gift"></i> الهدايا والأصدقاء</button>
        <button type="button" id="walletRichBtn" class="btn-secondary"><i class="fa-solid fa-coins"></i> قائمة الأثرياء</button>
        <button type="button" id="walletStoreBtn" class="btn-secondary"><i class="fa-solid fa-store"></i> المتجر والإطارات</button>
      </div>
    `;
    openModal('socialModal');
    $('walletLuckyBoxBtn')?.addEventListener('click', () => {
      closeModal('socialModal');
      claimDailyLuckyBox();
    });
    $('walletGiftsBtn')?.addEventListener('click', () => {
      closeModal('socialModal');
      openCustomizeModal('friends_gifts');
    });
    $('walletRichBtn')?.addEventListener('click', () => {
      closeModal('socialModal');
      openLeaderboardsModal('rich', { standalone: true });
    });
    $('walletStoreBtn')?.addEventListener('click', () => {
      closeModal('socialModal');
      if (typeof openStoreModal === 'function') openStoreModal('store');
      else openCustomizeModal('frames_bg');
    });
  }

  async function leaveCurrentRoomAction() {
    $('profileDropdown')?.classList.add('hidden');
    try {
      clearTimeout(state.typingTimeout);
      state.typingTimeout = null;
      state._lastTypingEmitAt = 0;
      window.AsilRealtime?.setTyping?.(false);
    } catch {
      // ignore
    }
    try {
      if (isUserHoldingAnyMic()) {
        await leaveVoiceMic();
      } else {
        stopLocalMicStream();
        closeAllMicPeers();
      }
    } catch {
      stopLocalMicStream();
      closeAllMicPeers();
    }
    state.typingUsers.clear();
    _lastTypingBarSig = '';
    renderTypingAvatarsBar();
    state.ytLocalClosedVideoId = state.currentRoom?.youtube_video_id || '';
    const ytFrame = $('ytIframe');
    if (ytFrame && ytFrame.src !== 'about:blank') ytFrame.src = 'about:blank';
    $('micMiniYoutubeBar')?.classList.add('hidden');
    $('roomYoutubeBar')?.classList.add('hidden');
    state.messages = [];
    state.mics = [];
    state.roomUsers = [];
    state.currentRoom = null;
    if ($('topRoomNameLabel')) $('topRoomNameLabel').textContent = 'اختر غرفة';
    if ($('topicBannerText')) $('topicBannerText').textContent = '';
    if ($('chatFeed')) {
      $('chatFeed').innerHTML = '<div class="muted" style="text-align:center;padding:32px 16px;font-weight:700;">لقد غادرت الغرفة الحالية — اختر غرفة للدخول من القائمة.</div>';
    }
    renderMics();
    renderRoomUsers();
    openSlideSheetDrawer('rooms');
    showToast('غادرت الغرفة الحالية. اختر غرفة للانضمام.');
  }

  let _lastIdentityRenderSig = '';
  function renderUserIdentity(opts = {}) {
    const u = state.user;
    if (!u) return;
    const s = state.settings || {};
    const ranksReady = Array.isArray(state.ranks) && state.ranks.length > 0;
    const cf = getMergedUserCustomFields(u);
    const nextIdentitySig = [
      u.key || '',
      u.name || '',
      u.role || '',
      u.isGuest ? 1 : 0,
      u.isFrozen ? 1 : 0,
      (u.isStealth || u.isHidden) ? 1 : 0,
      u.avatarUrl || '',
      u.avatarFrame || '',
      u.nameplateStyle || '',
      u.nameColor || '',
      u.nameStyleMode || '',
      u.nameBgColor || '',
      u.nameGradient || '',
      u.nameWings || '',
      u.nameShine || '',
      u.nameAnim || '',
      u.nameAnimSpeed || '',
      u.neonColor || '',
      u.coins ?? '',
      u.lastLuckyBoxAt || 0,
      u.quizPoints ?? '',
      u.activityPoints ?? '',
      cf.presence_status || '',
      cf.simple_mode ?? '',
      cf.show_quiz_points ?? '',
      state.presenceStatus || '',
      state.simpleMode ? 1 : 0,
      state.showQuizPoints ? 1 : 0,
      ranksReady ? state.ranks.length : 0,
      s.fx_owner_galaxy_identity ?? '',
      s.feat_pm ?? 1,
      s.feat_wall ?? 1,
      s.feat_youtube ?? 1,
      s.min_rank_pm || '',
      s.min_rank_chat_media || '',
      s.min_rank_msg_style || ''
    ].join('|');
    if (!opts?.force && nextIdentitySig === _lastIdentityRenderSig) {
      return;
    }
    _lastIdentityRenderSig = nextIdentitySig;

    cacheUserCustomUiStyles(u);
    if (state.token) persistSessionState(u, state.token);
    if (cf.presence_status && QUICK_STATUS_META[cf.presence_status]) {
      state.presenceStatus = cf.presence_status;
    }
    if (cf.simple_mode !== undefined) {
      state.simpleMode = cf.simple_mode === '1' || cf.simple_mode === true;
    }
    if (cf.show_quiz_points !== undefined) {
      state.showQuizPoints = !(cf.show_quiz_points === '0' || cf.show_quiz_points === false);
    }
    applyPresenceStatusUi(state.presenceStatus);
    applySimpleModeUi(state.simpleMode);
    applyQuizPointsPrefUi(state.showQuizPoints);

    const isOwner = isExclusiveOwnerObj(u);
    const isOwnerGalaxy = isOwner && isOwnerGalaxyVisualEnabled();
    let effectiveFrame = u.avatarFrame || 'none';
    if (isOwnerGalaxy && (!effectiveFrame || effectiveFrame === 'none' || effectiveFrame === 'gold_royal')) {
      effectiveFrame = 'owner_sovereign';
    } else if (!isOwnerGalaxy && effectiveFrame === 'owner_sovereign') {
      effectiveFrame = isOwner ? 'gold_royal' : 'none';
    }
    const wrap = $('topAvatarWrap');
    if (!wrap) return;
    wrap.className = `avatar-wrap frame-${effectiveFrame}`;
    syncFrameOrnament(wrap, effectiveFrame, isOwnerGalaxy);
    if (u.avatarUrl) {
      const avSrc = withSafeExternalCacheBust(u.avatarUrl, getUserMediaBustToken(u));
      const topImg = $('topAvatarImg');
      if (topImg) {
        if (topImg.dataset.currentSrc !== avSrc) {
          topImg.src = avSrc;
          topImg.dataset.currentSrc = avSrc;
        }
        topImg.classList.remove('hidden');
      }
      $('topAvatarLetter')?.classList.add('hidden');
      const dropImg = $('dropHeaderAvatarImg');
      if (dropImg) {
        if (dropImg.dataset.currentSrc !== avSrc) {
          dropImg.src = avSrc;
          dropImg.dataset.currentSrc = avSrc;
        }
        dropImg.classList.remove('hidden');
      }
      $('dropHeaderAvatarLetter')?.classList.add('hidden');
    } else {
      const topImg = $('topAvatarImg');
      if (topImg) {
        if (topImg.dataset.currentSrc !== DEFAULT_AVATAR_SVG) {
          topImg.src = DEFAULT_AVATAR_SVG;
          topImg.dataset.currentSrc = DEFAULT_AVATAR_SVG;
        }
        topImg.classList.add('hidden');
      }
      if ($('topAvatarLetter')) {
        $('topAvatarLetter').classList.remove('hidden');
        $('topAvatarLetter').textContent = (u.name || 'ع').slice(0, 1);
      }
      const dropImg = $('dropHeaderAvatarImg');
      if (dropImg) {
        if (dropImg.dataset.currentSrc !== DEFAULT_AVATAR_SVG) {
          dropImg.src = DEFAULT_AVATAR_SVG;
          dropImg.dataset.currentSrc = DEFAULT_AVATAR_SVG;
        }
        dropImg.classList.add('hidden');
      }
      if ($('dropHeaderAvatarLetter')) {
        $('dropHeaderAvatarLetter').classList.remove('hidden');
        $('dropHeaderAvatarLetter').textContent = (u.name || 'ع').slice(0, 1);
      }
    }
    const dropAvWrap = $('dropHeaderAvatarWrap');
    if (dropAvWrap) {
      dropAvWrap.className = `avatar-wrap frame-${effectiveFrame}`;
      syncFrameOrnament(dropAvWrap, effectiveFrame, isOwnerGalaxy);
    }

    ensureAdminUiMounted();
    syncDrawerUserShortcuts(u);

    if ($('dropUserName')) {
      $('dropUserName').innerHTML = isOwnerGalaxy ? formatNameHTML(u) : escapeHtml(u.name || '');
    }
    if ($('dropUserRole')) {
      $('dropUserRole').innerHTML = roleBadgeHTML(u.role);
    }

    const isFrozen = Boolean(u.isFrozen && !isOwner);
    const fBanner = $('frozenUserBanner');
    if (fBanner) {
      fBanner.classList.toggle('hidden', !isFrozen);
      if (isFrozen) {
        fBanner.innerHTML = '<i class="fa-solid fa-snowflake"></i> حسابك مجمد حالياً من الإدارة (وضع القراءة فقط — لا يمكنك الإرسال أو التنقل).';
      }
    }
    syncChatComposerLockState();

    const isGuestUser = Boolean(u.isGuest);
    const dropQuizBadge = $('dropQuizPointsBadge');
    if (dropQuizBadge) {
      if (isGuestUser) {
        dropQuizBadge.classList.add('hidden');
      } else {
        dropQuizBadge.classList.remove('hidden');
        dropQuizBadge.classList.add('is-on');
        dropQuizBadge.textContent = `${Math.max(0, Math.floor(Number(u.quizPoints) || 0))} 🏆`;
      }
    }
    $('custGuestUpgradeCard')?.classList.toggle('hidden', !isGuestUser);
    $('custAccountRegisteredList')?.classList.toggle('hidden', isGuestUser);
    $('dropGuestRegisterBtn')?.classList.toggle('hidden', !isGuestUser);
    syncDailyLuckyBoxButtonsUi();

    if (isOwner || isGuestUser || ranksReady) {
      const pmOn = Number(s.feat_pm ?? 1) !== 0 && (isOwner || (passesSettingRankThreshold('min_rank_pm') && hasPerm('pm')));
      const mediaOn = isOwner || (passesSettingRankThreshold('min_rank_chat_media') && hasPerm('chat_media'));
      const wallOn = Number(s.feat_wall ?? 1) !== 0 && (isOwner || hasPerm('wall'));
      const canMsgStyleOn = !isGuestUser && (isOwner || passesSettingRankThreshold('min_rank_msg_style', 'member'));
      $('topPmBtn')?.classList.toggle('hidden', !pmOn);
      $('quickImageUploadBtn')?.classList.toggle('hidden', !mediaOn);
      $('voiceRecordBtn')?.classList.toggle('hidden', !mediaOn);
      $('quickTextStyleBtn')?.classList.toggle('hidden', !canMsgStyleOn);
      if (!canMsgStyleOn) $('inlineMsgStyleBar')?.classList.add('hidden');
      syncYoutubeToggleButtonVisibility();
      $('footerWallBtn')?.classList.toggle('hidden', !wallOn);
      document.querySelector('.drawer-item[data-drawer="wall"]')?.classList.toggle('hidden', !wallOn);
    }
  }

  function canManageSpecificRoom(room) {
    if (!room || !state.user || state.user.isGuest) return false;
    if (state.user.role === 'site_owner' || Boolean(state.user.isSupremeOwner)) return true;
    if (hasPerm('manage_rooms')) return true;
    if (state.user.userId && room.owner_user_id && Number(room.owner_user_id) === Number(state.user.userId)) {
      return room.owner_perms?.style_bg !== false;
    }
    if (room.id && state.currentRoom?.id === room.id && (state.isRoomManager || state.canStyleRoom)) {
      return true;
    }
    return false;
  }

  let _lastRoomBannerSig = '';
  function renderRoomBanner(opts = {}) {
    const r = state.currentRoom;
    if (!r || !$('roomBannerName')) return;
    const s = state.settings || {};
    const canManageCurRoom = canManageSpecificRoom(r);
    const effWallpaperUrl = getEffectiveRoomWallpaperUrl(r);
    const nightOn = isNightAtmosphereActive() && !effWallpaperUrl && !r.bg_custom;
    const boosted = Math.max(state.roomUsers.length, Number(r.onlineCount || 0));
    if ($('roomOnlineCounter') && $('roomOnlineCounter').textContent !== String(boosted)) {
      $('roomOnlineCounter').textContent = String(boosted);
    }

    const effIconUrl = getEffectiveRoomIconUrl(r);
    const nextBannerSig = [
      r.id || '',
      r.name || '',
      r.description || '',
      effIconUrl || '',
      r.is_frozen ? 1 : 0,
      r.activity_points || 0,
      r.pinned_message || '',
      r.welcome_message || '',
      r.bg_theme || '',
      effWallpaperUrl || '',
      r.bg_custom || '',
      r.updated_at || '',
      canManageCurRoom ? 1 : 0,
      nightOn ? 1 : 0,
      state.dismissedWelcomeBarKey || '',
      state.user?.name || '',
      state.user?.role || '',
      s.welcome_message || '',
      s.marquee_text || '',
      s.welcome_position || '',
      s.welcome_bot_enabled ?? '',
      s.welcome_bot_greeting || '',
      s.welcome_font_size || '',
      s.welcome_border_style || '',
      s.welcome_bg_color || '',
      s.welcome_text_color || '',
      s.default_msg_font_family || '',
      s.font_family || '',
      s.fx_night_atmosphere || ''
    ].join('|');

    if (!opts?.force && nextBannerSig === _lastRoomBannerSig) {
      return;
    }
    _lastRoomBannerSig = nextBannerSig;

    const roomTitle = `${r.name}${r.is_frozen ? ' ❄️' : ''}`;
    $('roomBannerName').textContent = roomTitle;
    if ($('topRoomNameLabel')) $('topRoomNameLabel').textContent = roomTitle;
    if ($('roomBannerDesc')) $('roomBannerDesc').textContent = r.description || '';
    const roomMediaBust = getRoomMediaBustToken(r);
    const topIconWrap = $('topRoomIconWrap');
    if (topIconWrap) {
      if (effIconUrl) {
        const safeIconSrc = withSafeExternalCacheBust(effIconUrl, roomMediaBust);
        const existingTopImg = topIconWrap.querySelector('img.top-room-custom-icon');
        if (existingTopImg) {
          if (existingTopImg.dataset.currentSrc !== safeIconSrc) {
            existingTopImg.src = safeIconSrc;
            existingTopImg.dataset.currentSrc = safeIconSrc;
          }
        } else {
          topIconWrap.innerHTML = `<img src="${escapeHtml(safeIconSrc)}" data-current-src="${escapeHtml(safeIconSrc)}" class="top-room-custom-icon" alt="" loading="lazy" decoding="async" />`;
        }
      } else {
        topIconWrap.innerHTML = '<i class="fa-solid fa-door-open"></i>';
      }
    }
    const nextBannerSrc = effIconUrl ? withSafeExternalCacheBust(effIconUrl, roomMediaBust) : DEFAULT_ROOM_SVG;
    const bannerImgEl = $('roomBannerImg');
    if (bannerImgEl && bannerImgEl.dataset.currentSrc !== nextBannerSrc) {
      bannerImgEl.src = nextBannerSrc;
      bannerImgEl.dataset.currentSrc = nextBannerSrc;
    }
    if ($('roomActivityBadge')) $('roomActivityBadge').innerHTML = `<i class="fa-solid fa-fire"></i> ${r.activity_points || 0} تفاعل`;
    if (canManageCurRoom) {
      if (!$('topRoomGearBtn') && $('topRoomChip')) {
        const gearBtn = document.createElement('button');
        gearBtn.type = 'button';
        gearBtn.id = 'topRoomGearBtn';
        gearBtn.className = 'top-room-gear-btn';
        gearBtn.title = 'إعدادات الغرفة وإدارتها';
        gearBtn.setAttribute('aria-label', 'إعدادات الغرفة');
        gearBtn.innerHTML = '<i class="fa-solid fa-gear"></i>';
        gearBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openRoomSettingsModal(state.currentRoom);
        });
        $('topRoomChip').appendChild(gearBtn);
      }
      if (!$('roomSettingsBtn') && $('roomBannerCard')) {
        const rmBtn = document.createElement('button');
        rmBtn.type = 'button';
        rmBtn.id = 'roomSettingsBtn';
        rmBtn.className = 'mini-ctrl-btn';
        rmBtn.title = 'إعدادات الغرفة';
        rmBtn.innerHTML = '<i class="fa-solid fa-gear"></i>';
        rmBtn.addEventListener('click', () => openRoomSettingsModal(state.currentRoom));
        $('roomBannerCard').appendChild(rmBtn);
      }
    } else {
      $('topRoomGearBtn')?.remove();
      $('roomSettingsBtn')?.remove();
    }
    syncConditionalModerationAndRoomUi();

    const pinnedBar = $('pinnedRoyalBanner');
    if (pinnedBar) {
      const pinText = String(r.pinned_message || '').trim();
      pinnedBar.classList.toggle('hidden', !pinText);
      if (pinText) {
        const isOwner = state.user?.role === 'site_owner';
        pinnedBar.innerHTML = `
          <div style="min-width:0;flex:1;display:flex;align-items:center;gap:6px;">
            <i class="fa-solid fa-thumbtack" style="color:#fbbf24;flex-shrink:0;"></i>
            <span style="word-break:break-word;"><strong>رسالة مثبتة:</strong> ${escapeHtml(pinText)}</span>
          </div>
          ${isOwner ? '<button type="button" id="unpinRoyalBannerBtn" class="yt-mini-btn danger" title="إزالة التثبيت"><i class="fa-solid fa-xmark"></i></button>' : ''}
        `;
        $('unpinRoyalBannerBtn')?.addEventListener('click', async () => {
          try {
            await api('/api/owner/action', { method: 'POST', body: { action: 'pin_message', roomId: r.id, message: '' } });
          } catch (err) {
            showToast(err.message, true);
          }
        });
      }
    }

    const baseTopic = r.welcome_message || r.description || s.welcome_message || s.marquee_text || 'أهلاً بكم في شات العرب الاصيل!';
    const topicTxt = r.is_frozen ? `❄️ الغرفة مجمدة حالياً (للقراءة فقط) • ${baseTopic}` : baseTopic;
    if ($('topicBannerText')) $('topicBannerText').textContent = topicTxt;

    const wPos = ['top', 'bottom', 'chat'].includes(String(s.welcome_position || '')) ? String(s.welcome_position) : 'chat';
    const rawWelcomeTpl = String(r.welcome_message || s.welcome_message || (Number(s.welcome_bot_enabled ?? 1) !== 0 ? s.welcome_bot_greeting : '') || '').trim();
    const resolvedWelcomeText = rawWelcomeTpl
      .replace(/\[الاسم\]/g, state.user?.name || 'ضيفنا الكريم')
      .replace(/\[الغرفة\]/g, r.name || 'العامة');
    const barDismissKey = `${r.id}:${wPos}:${resolvedWelcomeText}`;
    const showStickyWelcome = Boolean(resolvedWelcomeText && (wPos === 'top' || wPos === 'bottom') && state.dismissedWelcomeBarKey !== barDismissKey);
    const topBar = $('roomWelcomeBarTop');
    const botBar = $('roomWelcomeBarBottom');
    const renderTargetWelcomeBar = (el, shouldShow) => {
      if (!el) return;
      el.classList.toggle('hidden', !shouldShow);
      if (!shouldShow) {
        if (el.innerHTML) el.innerHTML = '';
        return;
      }
      const wSize = ['small', 'medium', 'large'].includes(s.welcome_font_size) ? s.welcome_font_size : 'medium';
      const wBorder = ['normal', 'gold', 'animated'].includes(s.welcome_border_style) ? s.welcome_border_style : 'gold';
      const wBg = /^#[0-9a-fA-F]{3,8}$/.test(String(s.welcome_bg_color || '').trim()) ? String(s.welcome_bg_color).trim() : '#0f172a';
      const wTxt = /^#[0-9a-fA-F]{3,8}$/.test(String(s.welcome_text_color || '').trim()) ? String(s.welcome_text_color).trim() : '#fef3c7';
      const wFontCss = resolveFontFamilyCss(s.default_msg_font_family || s.font_family || 'Cairo');
      el.className = `room-welcome-bar${el === botBar ? ' is-bottom' : ''} wbar-size-${wSize} wbar-border-${wBorder}`;
      el.style.background = wBg;
      el.style.color = wTxt;
      el.style.fontFamily = wFontCss;
      el.innerHTML = `
        <div class="room-welcome-bar-inner">
          <span class="room-welcome-bar-icon">✨</span>
          <span class="room-welcome-bar-text">${escapeHtml(resolvedWelcomeText)}</span>
        </div>
        <button type="button" class="room-welcome-bar-close" title="إخفاء رسالة الترحيب" aria-label="إخفاء رسالة الترحيب"><i class="fa-solid fa-xmark"></i></button>
      `;
      el.querySelector('.room-welcome-bar-close')?.addEventListener('click', () => {
        state.dismissedWelcomeBarKey = barDismissKey;
        el.classList.add('hidden');
      });
    };
    renderTargetWelcomeBar(topBar, showStickyWelcome && wPos === 'top');
    renderTargetWelcomeBar(botBar, showStickyWelcome && wPos === 'bottom');

    const stage = $('chatStage');
    if (!stage) return;
    const rawTheme = r.bg_theme || 'classic_light';
    const isDarkStage = Boolean(nightOn || rawTheme === 'royal_night' || effWallpaperUrl || r.bg_custom);
    stage.className = `chat-stage theme-${rawTheme} ${isDarkStage ? 'is-dark-stage' : 'is-light-stage'}${nightOn ? ' night-atmosphere-active' : ''}${effWallpaperUrl ? ' has-room-wallpaper' : ''}`;
    $('appView')?.classList.toggle('app-dark-mode', isDarkStage);
    $('appView')?.classList.toggle('app-light-mode', !isDarkStage);
    if (effWallpaperUrl) {
      const safeWpCss = withSafeExternalCacheBust(effWallpaperUrl, roomMediaBust).replace(/["'\\]/g, '');
      stage.style.background = '';
      stage.style.setProperty('background-color', '#0f172a');
      stage.style.setProperty('background-image', `url("${safeWpCss}")`, 'important');
      stage.style.setProperty('background-size', 'cover', 'important');
      stage.style.setProperty('background-position', 'center center', 'important');
      stage.style.setProperty('background-repeat', 'no-repeat', 'important');
    } else if (r.bg_custom) {
      stage.style.removeProperty('background-image');
      stage.style.removeProperty('background-size');
      stage.style.removeProperty('background-position');
      stage.style.removeProperty('background-repeat');
      stage.style.removeProperty('background-color');
      stage.style.background = r.bg_custom;
    } else {
      stage.style.removeProperty('background-image');
      stage.style.removeProperty('background-size');
      stage.style.removeProperty('background-position');
      stage.style.removeProperty('background-repeat');
      stage.style.removeProperty('background-color');
      stage.style.background = '';
    }
    $('nightStarsLayer')?.classList.toggle('hidden', !nightOn);
    const nightBtn = $('toggleNightAtmosBtn');
    if (nightBtn) {
      const globalOff = String(s.fx_night_atmosphere || 'off') === 'off';
      nightBtn.classList.toggle('hidden', globalOff);
      nightBtn.classList.toggle('active-night', nightOn);
      nightBtn.title = nightOn ? 'إيقاف أجواء السهرة الليلية مؤقتاً' : 'تفعيل أجواء السهرة الليلية';
    }

    renderRoomYoutubeBar();
    renderQuizBotRoomBar();
    applyUserRoomThemePref({ fromBanner: true, skipRenderMessages: true });
  }

  async function toggleRoomQuizBot() {
    if (!state.currentRoom || !isExclusiveOwnerObj(state.user)) return;
    const btn = $('roomQuizToggleBtn');
    if (btn?.disabled) return;
    if (btn) btn.disabled = true;
    try {
      const res = await api('/api/chat/quiz/toggle', {
        method: 'POST',
        body: { roomId: state.currentRoom.id, enabled: !state.quizBotState?.active }
      });
      if (res?.room) {
        state.currentRoom = { ...state.currentRoom, ...res.room };
      }
      if (res?.settings) {
        applySiteSettings(res.settings);
      }
      state.quizBotState = { active: Boolean(res?.active) };
      renderQuizBotRoomBar();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      if (btn && document.body.contains(btn)) btn.disabled = false;
    }
  }

  function renderQuizBotRoomBar() {
    const bar = $('quizBotRoomBar');
    if (!bar) return;
    const isOwner = isExclusiveOwnerObj(state.user);
    if (!isOwner) {
      $('roomQuizToggleBtn')?.remove();
    }
    const r = state.currentRoom;
    const configuredQuizRoomId = String(state.settings?.quiz_bot_room_id || 'competitions').trim() || 'competitions';
    const isQuizRoom = Boolean(r && (state.quizBotState?.active || r.id === configuredQuizRoomId || (r.id === 'competitions' && state.user?.role === 'site_owner')));
    bar.classList.toggle('hidden', !isQuizRoom);
    if (!isQuizRoom) return;

    const isActive = Boolean(state.quizBotState?.active);
    const statusTxt = $('quizBotStatusText');
    if (statusTxt) {
      const baseReward = Math.max(10, Number(state.settings?.quiz_reward_coins) || 100);
      const afterHint = Math.max(5, Math.round(baseReward * 0.5));
      const lastSec = Math.max(5, Math.round(baseReward * 0.25));
      const intUnit = state.settings?.quiz_interval_unit === 'min' ? 'min' : 'sec';
      const intVal = Number(state.settings?.quiz_interval_value);
      const intSec = intUnit === 'min'
        ? Math.max(60, (intVal >= 1 ? Math.round(intVal) : Math.max(1, Math.round((Number(state.settings?.quiz_interval_sec) || 60) / 60))) * 60)
        : Math.max(5, Number(state.settings?.quiz_interval_sec) || (intVal >= 5 ? Math.round(intVal) : 25));
      const intTxt = (intUnit === 'min' || (intSec >= 60 && intSec % 60 === 0))
        ? `${Math.max(1, Math.round(intSec / 60))} د`
        : `${intSec}ث`;
      const hintUnit = state.settings?.quiz_hint_unit === 'min' ? 'min' : 'sec';
      const hintVal = Number(state.settings?.quiz_hint_value);
      const rawHintSec = hintUnit === 'min'
        ? Math.max(60, (hintVal >= 1 ? Math.round(hintVal) : Math.max(1, Math.round((Number(state.settings?.quiz_hint_sec) || 60) / 60))) * 60)
        : Math.max(3, Number(state.settings?.quiz_hint_sec) || (hintVal >= 3 ? Math.round(hintVal) : 12));
      const hintSec = Math.max(3, Math.min(Math.max(3, intSec - 2), rawHintSec));
      const hintTxt = (hintUnit === 'min' || (hintSec >= 60 && hintSec % 60 === 0))
        ? `${Math.max(1, Math.round(hintSec / 60))} د`
        : `${hintSec}ث`;
      statusTxt.textContent = isActive
        ? `بوت المسابقات نشط • ${baseReward} / ${afterHint} / ${lastSec} روبي (سؤال كل ${intTxt} • تلميح بعد ${hintTxt})`
        : 'بوت المسابقات متوقف حالياً في هذه الغرفة';
    }
    if (isOwner) {
      let toggleBtn = $('roomQuizToggleBtn');
      if (!toggleBtn) {
        toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.id = 'roomQuizToggleBtn';
        toggleBtn.className = 'quiz-bot-toggle-btn';
        toggleBtn.innerHTML = '<i class="fa-solid fa-play"></i> <span id="roomQuizToggleLbl">تشغيل البوت</span>';
        toggleBtn.addEventListener('click', toggleRoomQuizBot);
        bar.appendChild(toggleBtn);
      }
      toggleBtn.classList.remove('hidden', 'stopped');
      toggleBtn.dataset.active = isActive ? '1' : '0';
      if (isActive) {
        toggleBtn.style.background = 'linear-gradient(135deg,#dc2626,#b91c1c)';
        toggleBtn.style.borderColor = '#ef4444';
        toggleBtn.style.color = '#ffffff';
        toggleBtn.innerHTML = '<i class="fa-solid fa-stop"></i> <span id="roomQuizToggleLbl">إيقاف البوت</span>';
      } else {
        toggleBtn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
        toggleBtn.style.borderColor = '#22c55e';
        toggleBtn.style.color = '#ffffff';
        toggleBtn.innerHTML = '<i class="fa-solid fa-play"></i> <span id="roomQuizToggleLbl">تشغيل البوت</span>';
      }
    }
  }

  function isUserHoldingAnyMic() {
    const myKey = state.user?.key;
    if (!myKey) return false;
    return (state.mics || []).some((m) => m.holderKey === myKey);
  }

  function canUseYoutubeFeature() {
    if (!state.user) return false;
    if (state.user.isFrozen && state.user.role !== 'site_owner') return false;
    const ytEnabled = Number(state.settings?.feat_youtube ?? 1) !== 0;
    if (!ytEnabled && state.user.role !== 'site_owner') return false;
    return Boolean(state.user.role === 'site_owner' || state.isRoomManager || hasPerm('youtube'));
  }

  function syncYoutubeToggleButtonVisibility() {
    const allowed = canUseYoutubeFeature() && isUserHoldingAnyMic();
    $('toggleYoutubeBarBtn')?.classList.toggle('hidden', !allowed);
    if (!allowed && state.ytBarOpen) {
      state.ytBarOpen = false;
      $('roomYoutubeBar')?.classList.add('hidden');
    }
  }

  function sendYoutubeCommand(func, args = []) {
    const iframe = $('ytIframe');
    if (!iframe?.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(
        JSON.stringify({ event: 'command', func, args }),
        '*'
      );
    } catch {
      // ignore cross-origin postMessage
    }
  }

  function renderListenerAudioCtrlBar() {
    const micsBtn = $('listenerMuteMicsBtn');
    const ytBtn = $('listenerMuteYtBtn');
    const micsMuted = Boolean(state.listenerMicsMuted);
    const ytMuted = Boolean(state.listenerYtMuted);

    if (micsBtn) {
      micsBtn.classList.toggle('is-muted', micsMuted);
      micsBtn.innerHTML = micsMuted
        ? '<i class="fa-solid fa-volume-xmark"></i><span>صوت المايكات: مكتوم</span>'
        : '<i class="fa-solid fa-headphones"></i><span>صوت المايكات: مفتوح</span>';
    }
    if (ytBtn) {
      ytBtn.classList.toggle('is-muted', ytMuted);
      ytBtn.innerHTML = ytMuted
        ? '<i class="fa-solid fa-volume-xmark"></i><span>صوت اليوتيوب: مكتوم</span>'
        : '<i class="fa-brands fa-youtube"></i><span>صوت اليوتيوب: مفتوح</span>';
    }

    const host = $('webrtcAudioContainer');
    if (host) {
      host.querySelectorAll('audio').forEach((audioEl) => {
        audioEl.muted = micsMuted;
        if (!micsMuted && audioEl.paused && audioEl.srcObject) {
          audioEl.play().catch(() => {});
        }
      });
    }
  }

  function renderRoomYoutubeBar() {
    const r = state.currentRoom;
    if (!r) return;
    const rawHasVideo = Boolean(r.youtube_video_id && r.youtube_is_playing);
    const closedLocally = Boolean(rawHasVideo && state.ytLocalClosedVideoId && state.ytLocalClosedVideoId === r.youtube_video_id && !r.youtube_mini_mode);
    const hasVideo = rawHasVideo && !closedLocally;
    const isOnMic = isUserHoldingAnyMic();
    const canSearchYt = Boolean(isOnMic && canUseYoutubeFeature());
    const canStopYt = Boolean(state.isRoomManager || (r.youtube_by_key && r.youtube_by_key === state.user?.key) || isOnMic);

    if (!canSearchYt && state.ytBarOpen) {
      state.ytBarOpen = false;
    }

    syncYoutubeToggleButtonVisibility();
    $('ytManagerForm')?.classList.toggle('hidden', !canSearchYt);
    $('ytStopBtn')?.classList.toggle('hidden', !(canStopYt && rawHasVideo));
    $('toggleYoutubeBarBtn')?.classList.toggle('active', hasVideo || state.ytBarOpen);

    const miniBar = $('micMiniYoutubeBar');
    const ytPlayer = $('ytPlayerContainer');
    const ytIframe = $('ytIframe');
    const compactCloseBtn = $('ytCompactCloseBtn');
    const showMiniBar = hasVideo;

    if (hasVideo) {
      const displayTitle = r.youtube_title || r.youtube_video_id;
      const bySuffix = r.youtube_by_name ? ` • ${r.youtube_by_name}` : '';
      const streamKey = `${r.youtube_video_id}|${r.youtube_updated_at || ''}`;

      if ($('ytNowPlayingLabel')) {
        $('ytNowPlayingLabel').innerHTML = `<i class="fa-brands fa-youtube" style="color:#ef4444"></i> ${escapeHtml(displayTitle)}${escapeHtml(bySuffix)}`;
      }

      if (miniBar) {
        miniBar.classList.remove('hidden');
        miniBar.classList.toggle('is-paused', Boolean(state.ytMicPaused));
        if ($('micMiniYtTitle')) $('micMiniYtTitle').textContent = `${displayTitle}${bySuffix}`;
        if ($('micMiniYtPlayPauseBtn')) {
          $('micMiniYtPlayPauseBtn').innerHTML = state.ytMicPaused
            ? '<i class="fa-solid fa-play"></i>'
            : '<i class="fa-solid fa-pause"></i>';
        }
        $('micMiniYtStopBtn')?.classList.toggle('hidden', !canStopYt);
      }

      $('roomYoutubeBar')?.classList.toggle('hidden', !(state.ytBarOpen && canSearchYt));

      // Never hide YouTube player with display:none while playing so mobile background audio stays alive
      if (ytPlayer) {
        ytPlayer.classList.remove('hidden');
        ytPlayer.classList.add('yt-audio-only-frame');
      }
      if (compactCloseBtn) {
        compactCloseBtn.classList.toggle('hidden', showMiniBar);
      }

      const originParam = `&origin=${encodeURIComponent(window.location.origin)}`;
      const targetSrc = `https://www.youtube.com/embed/${encodeURIComponent(r.youtube_video_id)}?autoplay=1&playsinline=1&enablejsapi=1&rel=0${originParam}${state.listenerYtMuted ? '&mute=1' : ''}`;
      const isPendingSameVideo = Boolean(
        ytIframe &&
        ytIframe.dataset.videoId === r.youtube_video_id &&
        String(ytIframe.dataset.streamKey || '').startsWith('pending:')
      );
      if (ytIframe && isPendingSameVideo) {
        ytIframe.dataset.streamKey = streamKey;
        delete ytIframe.dataset.pendingAt;
        if (state.listenerYtMuted) {
          sendYoutubeCommand('mute');
        } else {
          sendYoutubeCommand('setVolume', [100]);
          sendYoutubeCommand('unMute');
          if (!state.ytMicPaused) sendYoutubeCommand('playVideo');
        }
      } else if (ytIframe && ytIframe.dataset.streamKey !== streamKey) {
        ytIframe.src = targetSrc;
        ytIframe.dataset.videoId = r.youtube_video_id;
        ytIframe.dataset.streamKey = streamKey;
      } else if (ytIframe) {
        if (state.listenerYtMuted) {
          sendYoutubeCommand('mute');
        } else {
          sendYoutubeCommand('setVolume', [100]);
          sendYoutubeCommand('unMute');
          if (!state.ytMicPaused) sendYoutubeCommand('playVideo');
        }
      }
    } else {
      miniBar?.classList.add('hidden');
      compactCloseBtn?.classList.add('hidden');
      if (ytPlayer) {
        ytPlayer.classList.add('hidden');
        ytPlayer.classList.remove('yt-audio-only-frame');
      }
      if (ytIframe && ytIframe.getAttribute('src') && ytIframe.getAttribute('src') !== 'about:blank') {
        ytIframe.src = 'about:blank';
        delete ytIframe.dataset.videoId;
        delete ytIframe.dataset.streamKey;
      }
      if ($('ytNowPlayingLabel')) {
        $('ytNowPlayingLabel').innerHTML = '<i class="fa-brands fa-youtube" style="color:#ef4444"></i> بحث وتشغيل يوتيوب (لحامل المايك)';
      }
      $('roomYoutubeBar')?.classList.toggle('hidden', !(state.ytBarOpen && canSearchYt));
    }

    const ytMuted = Boolean(state.listenerYtMuted);
    if ($('ytMuteLocalBtn')) {
      $('ytMuteLocalBtn').innerHTML = ytMuted
        ? '<i class="fa-solid fa-volume-xmark"></i> مكتوم'
        : '<i class="fa-solid fa-volume-high"></i> صوت';
    }
    renderListenerAudioCtrlBar();
  }

  async function performYouTubeSearch(queryOverride) {
    if (!isUserHoldingAnyMic()) {
      return showToast('يجب الصعود على أحد المايكات أولاً لتشغيل أغنية يوتيوب.', true);
    }
    const q = (typeof queryOverride === 'string' ? queryOverride : ($('ytSearchInput')?.value || '')).trim();
    const resBox = $('ytSearchResults');
    if (!q) {
      if (resBox) resBox.classList.add('hidden');
      return showToast('أدخل اسم الأغنية أو الفيديو للبحث في يوتيوب.', true);
    }
    resBox.classList.remove('hidden');
    resBox.innerHTML = '<div class="muted" style="color:#cbd5e1;padding:6px;">جاري البحث المباشر في يوتيوب...</div>';
    try {
      const data = await api(`/api/youtube/search?q=${encodeURIComponent(q)}`);
      const results = data.results || [];
      if (!results.length) {
        resBox.innerHTML = '<div class="muted" style="color:#cbd5e1;padding:6px;">لم يتم العثور على نتائج مطابقة.</div>';
        return;
      }
      resBox.innerHTML = results.map((v) => `
        <button type="button" class="yt-result-card" data-vid="${escapeHtml(v.videoId)}" data-title="${escapeHtml(v.title)}">
          <img src="${escapeHtml(v.thumbnail)}" class="yt-result-thumb" loading="lazy" decoding="async" alt="" />
          <div class="yt-result-meta">
            <div class="yt-result-title">${escapeHtml(v.title)}</div>
            <div class="yt-result-sub">${escapeHtml(v.author)} • ${escapeHtml(v.duration)}</div>
          </div>
          <i class="fa-solid fa-circle-play" style="color:#38bdf8;font-size:18px;"></i>
        </button>
      `).join('');

      resBox.querySelectorAll('.yt-result-card').forEach((card) => {
        card.addEventListener('click', async () => {
          const videoId = card.dataset.vid;
          const title = card.dataset.title;
          if (!isUserHoldingAnyMic()) {
            return showToast('تشغيل أغنية يوتيوب متاح لحامل المايك فقط.', true);
          }
          // Unmute & load iframe synchronously inside user gesture so broadcaster device plays audio immediately on mobile & desktop
          state.listenerYtMuted = false;
          state.ytLocalMuted = false;
          localStorage.setItem('asil_mute_yt', '0');
          state.ytForceVideo = false;
          state.ytLocalClosedVideoId = '';
          state.ytMicPaused = false;
          unlockMobileAudioPlayback();

          const ytPlayerEl = $('ytPlayerContainer');
          const ytIframeEl = $('ytIframe');
          if (ytPlayerEl) {
            ytPlayerEl.classList.remove('hidden');
            ytPlayerEl.classList.add('yt-audio-only-frame');
          }
          if (ytIframeEl && videoId) {
            const originParam = `&origin=${encodeURIComponent(window.location.origin)}`;
            ytIframeEl.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?autoplay=1&playsinline=1&enablejsapi=1&rel=0${originParam}`;
            ytIframeEl.dataset.videoId = videoId;
            ytIframeEl.dataset.streamKey = `pending:${videoId}`;
            ytIframeEl.dataset.pendingAt = String(Date.now());
            sendYoutubeCommand('setVolume', [100]);
            sendYoutubeCommand('unMute');
            sendYoutubeCommand('playVideo');
          }

          try {
            const res = await api('/api/chat/youtube', {
              method: 'POST',
              body: {
                roomId: state.currentRoom?.id,
                url: videoId,
                title,
                isPlaying: true,
                miniMode: true
              }
            });
            if (res?.room) {
              state.currentRoom = { ...state.currentRoom, ...res.room };
            }
            state.ytBarOpen = false;
            if ($('ytSearchInput')) $('ytSearchInput').value = '';
            resBox.classList.add('hidden');
            $('roomYoutubeBar')?.classList.add('hidden');
            renderRoomYoutubeBar();
            showToast(`🎵 تم بث الأغنية للجميع: ${title}`);
          } catch (err) {
            if (ytIframeEl) {
              ytIframeEl.src = 'about:blank';
              delete ytIframeEl.dataset.videoId;
              delete ytIframeEl.dataset.streamKey;
              delete ytIframeEl.dataset.pendingAt;
            }
            renderRoomYoutubeBar();
            showToast(err.message, true);
          }
        });
      });
    } catch (err) {
      resBox.innerHTML = `<div class="muted" style="color:#fca5a5;padding:6px;">${escapeHtml(err.message)}</div>`;
    }
  }

  function isHlsStreamUrl(url) {
    return /(?:^|\/|\.)m3u8(?:$|\?|#)/i.test(String(url || '').trim());
  }

  function ensureHlsJsLoaded() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (window.__asilHlsLoadPromise) return window.__asilHlsLoadPromise;
    const cdnUrls = [
      'https://cdn.jsdelivr.net/npm/hls.js@1.5.15/dist/hls.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/hls.js/1.5.15/hls.min.js'
    ];
    const loadScript = (src) => new Promise((resolve, reject) => {
      const s = document.createElement('script');
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { s.remove(); } catch {}
        reject(new Error('hls_load_timeout'));
      }, 12000);
      s.src = src;
      s.async = true;
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (window.Hls) resolve(window.Hls);
        else {
          try { s.remove(); } catch {}
          reject(new Error('hls_global_missing'));
        }
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try { s.remove(); } catch {}
        reject(new Error('hls_script_error'));
      };
      document.head.appendChild(s);
    });
    window.__asilHlsLoadPromise = (async () => {
      for (const src of cdnUrls) {
        try {
          return await loadScript(src);
        } catch {
          // try fallback CDN
        }
      }
      window.__asilHlsLoadPromise = null;
      throw new Error('تعذر تحميل مشغّل بث HLS مؤقتاً.');
    })();
    return window.__asilHlsLoadPromise;
  }

  function getRadioStations() {
    const raw = sanitizeRadioStationsList(state.shopItems.radioStations);
    return raw.length ? raw : CLEAN_RADIO_STATIONS_V3;
  }

  function destroyRadioHlsInstance() {
    if (state.radioHlsInstance) {
      try {
        state.radioHlsInstance.destroy();
      } catch {
        // ignore
      }
      state.radioHlsInstance = null;
    }
  }

  function stopRadioStream(opts = {}) {
    state.radioPlaySeq = (state.radioPlaySeq || 0) + 1;
    destroyRadioHlsInstance();
    if (state.radioAudioEl) {
      try {
        state.radioAudioEl.onerror = null;
        state.radioAudioEl.onplaying = null;
        state.radioAudioEl.onended = null;
        state.radioAudioEl.pause();
        state.radioAudioEl.removeAttribute('src');
        state.radioAudioEl.load();
      } catch {
        // ignore
      }
      state.radioAudioEl = null;
    }
    if (state.radioSynthTimer) {
      clearInterval(state.radioSynthTimer);
      state.radioSynthTimer = null;
    }
    state.radioPlaying = false;
    if (!opts?.preserveProfilePauseState) {
      state.radioPausedForProfile = false;
      state.radioStationIdBeforeProfile = '';
    }
    $('footerRadioBtn')?.classList.remove('playing');
    const rIco = $('footerRadioBtn')?.querySelector('.fn-ico');
    if (rIco) rIco.innerHTML = '<i class="fa-solid fa-radio"></i>';
    renderRadioStationsPopover();
  }

  window.AsilStopChatRadio = () => stopRadioStream();

  function pauseRadioForProfileMusic() {
    if (state.radioPlaying) {
      state.radioPausedForProfile = true;
      state.radioStationIdBeforeProfile = state.selectedRadioId || '';
      stopRadioStream({ preserveProfilePauseState: true });
    }
  }

  function resumeRadioAfterProfileModal() {
    if (!state.radioPausedForProfile) return;
    const resumeId = state.radioStationIdBeforeProfile || state.selectedRadioId;
    state.radioPausedForProfile = false;
    state.radioStationIdBeforeProfile = '';
    if (!state.user || state.activeMusicRef) return;
    try {
      Promise.resolve(startRadioStream(resumeId, { silentAutoplayError: true, silentToast: true })).catch(() => {});
    } catch {
      // ignore autoplay restriction cleanly
    }
  }

  async function startRadioStream(stationId = state.selectedRadioId, opts = {}) {
    const silentAutoplayError = Boolean(opts?.silentAutoplayError);
    const silentToast = Boolean(opts?.silentToast);
    const stations = getRadioStations();
    const station = stations.find((s) => s.id === stationId) || stations[0];
    if (!station) return;
    const streamUrl = String(station.streamUrl || '').trim();
    if (!/^https?:\/\//i.test(streamUrl)) {
      if (!silentToast) showToast('رابط البث غير صالح لهذه المحطة.', true);
      return;
    }

    if (!silentAutoplayError) {
      stopProfileMusic();
    }
    stopRadioStream();

    const mySeq = ++state.radioPlaySeq;
    state.selectedRadioId = station.id;
    state.radioPlaying = true;
    $('footerRadioBtn')?.classList.add('playing');
    const rIco = $('footerRadioBtn')?.querySelector('.fn-ico');
    if (rIco) rIco.innerHTML = '<i class="fa-solid fa-pause"></i>';
    if ($('footerRadioStationName')) $('footerRadioStationName').textContent = station.name.slice(0, 10);
    renderRadioStationsPopover();

    const failGracefully = (msg, { isAutoplayBlocked = false } = {}) => {
      if (mySeq !== state.radioPlaySeq) return;
      stopRadioStream();
      if (isAutoplayBlocked && silentAutoplayError) return;
      showToast(msg || `تعذر تشغيل محطة "${station.name}" مؤقتاً، جرّب محطة أخرى.`, true);
    };

    const triggerAudioPlay = (audioEl) => {
      try {
        const playPromise = audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (mySeq !== state.radioPlaySeq) return;
            const errName = String(err?.name || '');
            if (errName === 'AbortError') return;
            if (errName === 'NotAllowedError') {
              failGracefully('اضغط زر الراديو مرة أخرى للسماح بتشغيل الصوت.', { isAutoplayBlocked: true });
              return;
            }
            failGracefully(`تعذر تشغيل محطة "${station.name}" مؤقتاً، جرّب محطة أخرى.`);
          });
        }
      } catch {
        failGracefully(`تعذر تشغيل محطة "${station.name}" مؤقتاً، جرّب محطة أخرى.`);
      }
    };

    try {
      const audio = new Audio();
      audio.preload = 'none';
      audio.volume = 0.65;
      state.radioAudioEl = audio;

      if (isHlsStreamUrl(streamUrl)) {
        const nativeHls = Boolean(
          audio.canPlayType &&
          (audio.canPlayType('application/vnd.apple.mpegurl') || audio.canPlayType('application/x-mpegURL'))
        );
        if (nativeHls) {
          audio.onerror = () => failGracefully(`تعذر الاتصال ببث "${station.name}" مؤقتاً، يرجى المحاولة لاحقاً.`);
          audio.src = streamUrl;
          triggerAudioPlay(audio);
          if (!silentToast) showToast(`تم تشغيل: ${station.name}`);
          return;
        }

        let HlsLib = null;
        try {
          HlsLib = await ensureHlsJsLoaded();
        } catch {
          failGracefully(`تعذر تجهيز مشغّل البث المباشر لمحطة "${station.name}" مؤقتاً.`);
          return;
        }
        if (mySeq !== state.radioPlaySeq || !state.radioPlaying || state.radioAudioEl !== audio) return;

        if (!HlsLib || !HlsLib.isSupported()) {
          failGracefully('متصفحك لا يدعم تشغيل بث HLS المباشر لهذه المحطة.');
          return;
        }

        destroyRadioHlsInstance();
        const hls = new HlsLib({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 30,
          maxBufferLength: 20
        });
        state.radioHlsInstance = hls;

        let recoveredMediaOnce = false;
        let recoveredNetworkOnce = false;
        hls.on(HlsLib.Events.MANIFEST_PARSED, () => {
          if (mySeq !== state.radioPlaySeq || state.radioHlsInstance !== hls) return;
          triggerAudioPlay(audio);
        });
        hls.on(HlsLib.Events.ERROR, (_event, data) => {
          if (mySeq !== state.radioPlaySeq || state.radioHlsInstance !== hls) return;
          if (!data || !data.fatal) return;
          if (data.type === HlsLib.ErrorTypes.NETWORK_ERROR && !recoveredNetworkOnce) {
            recoveredNetworkOnce = true;
            try { hls.startLoad(); return; } catch {}
          } else if (data.type === HlsLib.ErrorTypes.MEDIA_ERROR && !recoveredMediaOnce) {
            recoveredMediaOnce = true;
            try { hls.recoverMediaError(); return; } catch {}
          }
          failGracefully(`تعذر الاتصال ببث "${station.name}" مؤقتاً، يرجى المحاولة لاحقاً.`);
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(audio);
        if (!silentToast) showToast(`تم تشغيل: ${station.name}`);
        return;
      }

      audio.onerror = () => failGracefully(`تعذر الاتصال ببث "${station.name}" مؤقتاً، جرّب محطة أخرى.`);
      audio.src = streamUrl;
      triggerAudioPlay(audio);
      if (!silentToast) showToast(`تم تشغيل: ${station.name}`);
    } catch {
      failGracefully(`تعذر تشغيل محطة "${station.name}" مؤقتاً، جرّب محطة أخرى.`);
    }
  }

  function renderRadioStationsPopover() {
    const list = $('radioStationsList');
    if (!list) return;
    const stations = getRadioStations();
    list.innerHTML = stations.map((st) => `
      <button type="button" class="radio-station-item ${state.selectedRadioId === st.id ? 'active' : ''}" data-station-id="${escapeHtml(st.id)}">
        <div>
          <div style="font-size:12px;font-weight:800;">${escapeHtml(st.name)}</div>
          <div style="font-size:10px;opacity:0.8;">${escapeHtml(st.genre)}</div>
        </div>
        <i class="fa-solid ${state.selectedRadioId === st.id && state.radioPlaying ? 'fa-volume-high' : 'fa-play'}"></i>
      </button>
    `).join('');

    list.querySelectorAll('.radio-station-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        startRadioStream(btn.dataset.stationId);
        $('radioPopover')?.classList.add('hidden');
      });
    });
  }

  // ==========================================
  // WEBRTC MICS 1..5 ENGINE
  // ==========================================
  function cleanupMicAnalyser(key) {
    const rec = state.micAnalysers.get(key);
    if (!rec) return;
    try {
      rec.source?.disconnect();
      if (rec.ctx && rec.ctx.state !== 'closed') rec.ctx.close().catch(() => {});
    } catch {
      // ignore
    }
    state.micAnalysers.delete(key);
  }

  function setupMicAnalyser(key, stream, isLocal = false) {
    cleanupMicAnalyser(key);
    if (!stream || Number(state.settings?.fx_mic_waves ?? 1) === 0) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      state.micAnalysers.set(key, { ctx, source, analyser, dataArray, isLocal, smoothed: 0 });
      startMicWaveformLoop();
    } catch {
      // ignore AudioContext restriction
    }
  }

  function stopMicWaveformLoop() {
    if (state.micWaveRaf) {
      cancelAnimationFrame(state.micWaveRaf);
      state.micWaveRaf = null;
    }
  }

  function syncMicWaveLoop() {
    const wavesEnabled = Number(state.settings?.fx_mic_waves ?? 1) !== 0;
    const hasOccupied = (state.mics || []).some((m) => Boolean(m.holderKey) && !m.isSelfMuted && !m.isAdminMuted);
    if (!wavesEnabled || !hasOccupied || state.micsCollapsed || (typeof document !== 'undefined' && document.visibilityState === 'hidden')) {
      stopMicWaveformLoop();
    } else {
      startMicWaveformLoop();
    }
  }

  function startMicWaveformLoop() {
    if (state.micWaveRaf) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    let lastDomDrawAt = 0;
    const tick = (rafNow) => {
      const wavesEnabled = Number(state.settings?.fx_mic_waves ?? 1) !== 0;
      const hasOccupied = (state.mics || []).some((m) => Boolean(m.holderKey) && !m.isSelfMuted && !m.isAdminMuted);
      if (!wavesEnabled || !hasOccupied || state.micsCollapsed || document.visibilityState === 'hidden') {
        state.micWaveRaf = null;
        return;
      }
      if (rafNow - lastDomDrawAt < 75) {
        state.micWaveRaf = requestAnimationFrame(tick);
        return;
      }
      lastDomDrawAt = rafNow;
      const now = Date.now();
      const container = $('micSlotsContainer');

      for (const m of state.mics || []) {
        const slot = Number(m.slot);
        let level = 0;
        const isMuted = Boolean(m.isSelfMuted || m.isAdminMuted);
        if (m.holderKey && !isMuted) {
          if (m.holderKey === state.user?.key) {
            const locRec = state.micAnalysers.get('local');
            if (locRec && !state.isSelfMicMuted) {
              locRec.analyser.getByteFrequencyData(locRec.dataArray);
              let sum = 0;
              for (let i = 0; i < locRec.dataArray.length; i += 1) sum += locRec.dataArray[i];
              const raw = Math.min(1, (sum / (locRec.dataArray.length * 110)));
              locRec.smoothed = locRec.smoothed * 0.65 + raw * 0.35;
              level = locRec.smoothed;
              if (state.realtimeActive && now - state.micLastEmitTs >= 320) {
                state.micLastEmitTs = now;
                api('/api/chat/mics/speaking-level', {
                  method: 'POST',
                  body: { roomId: state.currentRoom?.id, slot, level: Number(level.toFixed(2)) }
                }).catch(() => {});
              }
            }
          } else {
            const remKey = m.holderKey || m.holderSocketId;
            const remRec = remKey ? state.micAnalysers.get(`remote:${remKey}`) : null;
            if (remRec) {
              remRec.analyser.getByteFrequencyData(remRec.dataArray);
              let sum = 0;
              for (let i = 0; i < remRec.dataArray.length; i += 1) sum += remRec.dataArray[i];
              const raw = Math.min(1, (sum / (remRec.dataArray.length * 110)));
              remRec.smoothed = remRec.smoothed * 0.65 + raw * 0.35;
              level = remRec.smoothed;
            }
            const sockLvl = state.micLevelBySlot.get(slot);
            if (sockLvl && now - sockLvl.ts < 850) {
              level = Math.max(level, sockLvl.level);
            }
          }
        }
        const btn = container?.querySelector(`.mic-slot-btn[data-mic-slot="${slot}"]`);
        if (btn) {
          const lvlFixed = level.toFixed(2);
          const speakingFlag = level > 0.08 ? '1' : '0';
          if (btn.dataset.lastMicLvl !== lvlFixed) {
            btn.dataset.lastMicLvl = lvlFixed;
            btn.style.setProperty('--mic-level', lvlFixed);
          }
          if (btn.dataset.lastSpeaking !== speakingFlag) {
            btn.dataset.lastSpeaking = speakingFlag;
            btn.classList.toggle('is-speaking-live', speakingFlag === '1');
          }
        }
      }

      state.micWaveRaf = requestAnimationFrame(tick);
    };
    state.micWaveRaf = requestAnimationFrame(tick);
  }

  function closeMicSlotActionMenu() {
    const menu = $('micSlotActionMenu');
    if (menu) {
      menu.classList.add('hidden');
      menu.innerHTML = '';
    }
  }

  function unlockMobileAudioPlayback() {
    state.audioUnlocked = true;
    unlockSharedSoundContext();
    for (const rec of state.micAnalysers.values()) {
      if (rec?.ctx && rec.ctx.state === 'suspended') {
        rec.ctx.resume().catch(() => {});
      }
    }
    const host = $('webrtcAudioContainer');
    if (host) {
      host.querySelectorAll('audio').forEach((audioEl) => {
        audioEl.muted = Boolean(state.listenerMicsMuted);
        if (audioEl.srcObject && audioEl.paused) {
          audioEl.play().catch(() => {});
        }
      });
    }
    const r = state.currentRoom;
    if (r?.youtube_video_id && r?.youtube_is_playing) {
      if (state.listenerYtMuted) {
        sendYoutubeCommand('mute');
      } else {
        sendYoutubeCommand('setVolume', [100]);
        sendYoutubeCommand('unMute');
        if (!state.ytMicPaused) sendYoutubeCommand('playVideo');
      }
    }
  }

  function removeMicPeer(remoteKey) {
    const pc = state.micPeers.get(remoteKey);
    if (pc) {
      try { pc.close(); } catch {}
      state.micPeers.delete(remoteKey);
    }
    state.micPendingIce.delete(remoteKey);
    state.micOfferInFlight.delete(remoteKey);
    cleanupMicAnalyser(`remote:${remoteKey}`);
    const safeId = String(remoteKey || '').replace(/[^a-zA-Z0-9_-]/g, '_');
    document.getElementById(`webrtc_audio_${safeId}`)?.remove();
  }

  function closeAllMicPeers() {
    for (const remoteKey of [...state.micPeers.keys()]) {
      removeMicPeer(remoteKey);
    }
    state.micPeers.clear();
    state.micPendingIce.clear();
    state.micOfferInFlight.clear();
    for (const key of [...state.micAnalysers.keys()]) {
      if (key.startsWith('remote:')) cleanupMicAnalyser(key);
    }
    if ($('webrtcAudioContainer')) $('webrtcAudioContainer').innerHTML = '';
  }

  function stopLocalMicStream() {
    cleanupMicAnalyser('local');
    if (state.localStream) {
      for (const t of state.localStream.getTracks()) t.stop();
      state.localStream = null;
    }
    state.isSelfMicMuted = false;
  }

  function attachRemoteAudioStream(remoteKey, stream) {
    const safeId = String(remoteKey || '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const host = $('webrtcAudioContainer');
    if (!host) return;
    let audio = document.getElementById(`webrtc_audio_${safeId}`);
    if (!audio) {
      audio = document.createElement('audio');
      audio.id = `webrtc_audio_${safeId}`;
      audio.autoplay = true;
      audio.playsInline = true;
      host.appendChild(audio);
    }
    audio.muted = Boolean(state.listenerMicsMuted);
    audio.srcObject = stream;
    audio.play().catch(() => {});
    setupMicAnalyser(`remote:${remoteKey}`, stream, false);
  }

  async function flushPendingIceCandidates(remoteKey, pc) {
    const queued = state.micPendingIce.get(remoteKey);
    if (!queued || !queued.length || !pc?.remoteDescription) return;
    state.micPendingIce.delete(remoteKey);
    for (const cand of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch {
        // ignore stale candidate
      }
    }
  }

  function createPeerConnection(remoteKey, { forceNew = false } = {}) {
    const existing = state.micPeers.get(remoteKey);
    if (existing) {
      if (!forceNew && existing.connectionState !== 'failed' && existing.connectionState !== 'closed') {
        if (state.localStream) {
          const existingTrackIds = new Set(existing.getSenders().map((s) => s.track?.id).filter(Boolean));
          for (const track of state.localStream.getTracks()) {
            if (!existingTrackIds.has(track.id)) {
              try { existing.addTrack(track, state.localStream); } catch {}
            }
          }
        }
        return existing;
      }
      removeMicPeer(remoteKey);
    }

    const pc = new RTCPeerConnection(ICE_CONFIG);
    state.micPeers.set(remoteKey, pc);

    if (state.localStream && state.localStream.getAudioTracks().length > 0) {
      for (const track of state.localStream.getTracks()) {
        pc.addTrack(track, state.localStream);
      }
    } else {
      try {
        pc.addTransceiver('audio', { direction: 'recvonly' });
      } catch {
        // fallback handled by offerToReceiveAudio
      }
    }

    pc.onicecandidate = (ev) => {
      if (ev.candidate && state.realtimeActive) {
        api('/api/chat/webrtc/signal', {
          method: 'POST',
          body: { roomId: state.currentRoom?.id, toKey: remoteKey, type: 'ice', candidate: ev.candidate }
        }).catch(() => {});
      }
    };

    pc.ontrack = (ev) => {
      if (ev.streams && ev.streams[0]) {
        attachRemoteAudioStream(remoteKey, ev.streams[0]);
      } else if (ev.track) {
        attachRemoteAudioStream(remoteKey, new MediaStream([ev.track]));
      }
    };

    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
        removeMicPeer(remoteKey);
      }
    };

    return pc;
  }

  async function initiateOfferToMicHolder(remoteKey, slotNum = 1) {
    if (!remoteKey || remoteKey === state.user?.key || !state.realtimeActive) return;
    const now = Date.now();
    const lastAttempt = Number(state.micOfferInFlight.get(remoteKey) || 0);
    if (now - lastAttempt < 2500) return;
    state.micOfferInFlight.set(remoteKey, now);
    try {
      const pc = createPeerConnection(remoteKey);
      const offer = await pc.createOffer({ offerToReceiveAudio: true });
      await pc.setLocalDescription(offer);
      await api('/api/chat/webrtc/signal', {
        method: 'POST',
        body: { roomId: state.currentRoom?.id, toKey: remoteKey, type: 'offer', sdp: offer, slot: slotNum }
      });
    } catch {
      // silent retry on next signal
    }
  }

  function syncMicPeerConnections() {
    if (!state.realtimeActive || !state.user?.key) return;
    const myKey = state.user.key;
    const activeHolders = new Map();
    for (const m of state.mics || []) {
      if (m && m.holderKey && m.holderKey !== myKey) {
        activeHolders.set(m.holderKey, Number(m.slot) || 1);
      }
    }

    // Close peers for holders who stepped down from mics (unless we still want to keep bidirectional speaker connections? No, only active mic holders broadcast)
    for (const peerKey of [...state.micPeers.keys()]) {
      if (!activeHolders.has(peerKey)) {
        // Keep peer ONLY if I'm currently broadcasting to them and they haven't disconnected; otherwise wait: listeners don't send audio, only mic holders do
        if (!isUserHoldingAnyMic()) {
          removeMicPeer(peerKey);
        }
      }
    }

    // Connect as listener (or peer speaker) to any active mic holder we don't have a peer with yet
    for (const [holderKey, slotNum] of activeHolders.entries()) {
      const existing = state.micPeers.get(holderKey);
      if (!existing || existing.connectionState === 'failed' || existing.connectionState === 'closed') {
        initiateOfferToMicHolder(holderKey, slotNum);
      }
    }
  }

  async function togglePersonalMicMute() {
    if (!isUserHoldingAnyMic()) return;
    state.isSelfMicMuted = !state.isSelfMicMuted;
    if (state.localStream) {
      state.localStream.getAudioTracks().forEach((t) => {
        t.enabled = !state.isSelfMicMuted;
      });
    }
    try {
      const res = await api('/api/chat/mics/self-mute', {
        method: 'POST',
        body: { roomId: state.currentRoom?.id, muted: state.isSelfMicMuted }
      });
      if (Array.isArray(res?.slots)) state.mics = res.slots;
    } catch {
      // ignore
    }
    renderMics();
    showToast(state.isSelfMicMuted ? '🔇 تم كتم صوت المايك الشخصي.' : '🎙️ تم فتح صوت المايك الشخصي.');
  }

  async function takeVoiceMic(slotNum) {
    unlockMobileAudioPlayback();
    let micPermissionDenied = false;
    let micHardwareMissing = false;
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        if (!state.localStream) {
          state.localStream = await navigator.mediaDevices.getUserMedia({
            audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }
          });
        }
        if (state.localStream) setupMicAnalyser('local', state.localStream, true);
      } catch (err) {
        const errName = String(err?.name || '');
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'SecurityError') {
          micPermissionDenied = true;
        } else {
          micHardwareMissing = true;
        }
      }
    } else {
      micHardwareMissing = true;
    }

    if (micPermissionDenied) {
      showToast('تم رفض إذن الميكروفون — يرجى السماح بصلاحية المايك من إعدادات المتصفح للصعود والبث.', true);
      return;
    }

    try {
      const res = await api('/api/chat/mics/take', {
        method: 'POST',
        body: { roomId: state.currentRoom?.id, slot: slotNum }
      });
      if (Array.isArray(res?.slots)) {
        state.mics = res.slots;
      }
      state.isSelfMicMuted = Boolean(micHardwareMissing && !state.localStream);
      if (state.isSelfMicMuted) {
        api('/api/chat/mics/self-mute', {
          method: 'POST',
          body: { roomId: state.currentRoom?.id, muted: true }
        }).catch(() => {});
        showToast('لم يتم رصد ميكروفون فعلي — تم الصعود مكتوماً (يمكنك تشغيل يوتيوب).');
      }
      renderMics();
      renderRoomYoutubeBar();

      // Renegotiate with any existing peers if we now have local audio stream
      if (state.localStream) {
        for (const [peerKey, pc] of state.micPeers.entries()) {
          try {
            const existingTrackIds = new Set(pc.getSenders().map((s) => s.track?.id).filter(Boolean));
            for (const track of state.localStream.getTracks()) {
              if (!existingTrackIds.has(track.id)) pc.addTrack(track, state.localStream);
            }
            const offer = await pc.createOffer({ offerToReceiveAudio: true });
            await pc.setLocalDescription(offer);
            api('/api/chat/webrtc/signal', {
              method: 'POST',
              body: { roomId: state.currentRoom?.id, toKey: peerKey, type: 'offer', sdp: offer, slot: slotNum }
            }).catch(() => {});
          } catch {
            // ignore
          }
        }
      }

      api('/api/chat/webrtc/signal', {
        method: 'POST',
        body: { roomId: state.currentRoom?.id, type: 'ready', slot: slotNum }
      }).catch(() => {});
      syncMicPeerConnections();
      startMicWaveformLoop();
    } catch (err) {
      if (!state.mics.some((m) => m.holderKey === state.user?.key)) {
        stopLocalMicStream();
      }
      showToast(err.message, true);
    }
  }

  async function leaveVoiceMic() {
    closeMicSlotActionMenu();
    stopLocalMicStream();
    closeAllMicPeers();
    state.ytBarOpen = false;
    $('roomYoutubeBar')?.classList.add('hidden');
    try {
      const res = await api('/api/chat/mics/leave', {
        method: 'POST',
        body: { roomId: state.currentRoom?.id }
      });
      if (Array.isArray(res?.slots)) {
        state.mics = res.slots;
      }
      if (res?.room && state.currentRoom && res.room.id === state.currentRoom.id) {
        state.currentRoom = { ...state.currentRoom, ...res.room };
      }
    } catch {
      // ignore
    }
    renderMics();
    renderRoomYoutubeBar();
    syncMicPeerConnections();
  }

  function openMicSlotActionMenu(curSlot, anchorEl) {
    const menu = $('micSlotActionMenu');
    if (!menu || !curSlot || !curSlot.holderKey) return;
    closeMicSlotActionMenu();

    const myKey = state.user?.key;
    const isMine = curSlot.holderKey === myKey;
    const isAdmin = Boolean(state.isRoomManager || hasPerm('kick') || hasPerm('mute') || isExclusiveOwnerObj(state.user));
    const isMuted = Boolean(curSlot.isSelfMuted || curSlot.isAdminMuted || (isMine && state.isSelfMicMuted));

    if (isMine) {
      menu.innerHTML = `
        <div class="mic-menu-head">
          <span><i class="fa-solid fa-microphone"></i> تحكم بالمايك #${curSlot.slot}</span>
          <button type="button" class="mic-menu-close" title="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <button type="button" class="mic-menu-btn" data-mic-act="self_mute">
          <i class="fa-solid ${isMuted ? 'fa-microphone' : 'fa-microphone-slash'}"></i>
          <span>${isMuted ? 'فتح صوت المايك الشخصي' : 'كتم صوت المايك الشخصي'}</span>
        </button>
        <button type="button" class="mic-menu-btn yt" data-mic-act="play_yt">
          <i class="fa-brands fa-youtube"></i>
          <span>تشغيل أغنية يوتيوب</span>
        </button>
        <button type="button" class="mic-menu-btn danger" data-mic-act="leave_mic">
          <i class="fa-solid fa-arrow-down"></i>
          <span>النزول من المايك</span>
        </button>
      `;
    } else if (isAdmin) {
      menu.innerHTML = `
        <div class="mic-menu-head">
          <span><i class="fa-solid fa-shield-halved"></i> مايك #${curSlot.slot}: ${escapeHtml(curSlot.holderName || 'عضو')}</span>
          <button type="button" class="mic-menu-close" title="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <button type="button" class="mic-menu-btn danger" data-mic-act="kick_mic">
          <i class="fa-solid fa-user-slash"></i>
          <span>إنزال من المايك / سحب المايك</span>
        </button>
        <button type="button" class="mic-menu-btn" data-mic-act="admin_mute">
          <i class="fa-solid ${curSlot.isAdminMuted ? 'fa-microphone' : 'fa-microphone-slash'}"></i>
          <span>${curSlot.isAdminMuted ? 'فك كتم المايك' : 'كتم المايك إدارياً'}</span>
        </button>
        <button type="button" class="mic-menu-btn" data-mic-act="view_profile">
          <i class="fa-solid fa-id-card"></i>
          <span>عرض بطاقة العضو</span>
        </button>
      `;
    } else {
      const targetUser =
        state.roomUsers.find((x) => x.key === curSlot.holderKey) ||
        state.onlineUsers.find((x) => x.key === curSlot.holderKey) ||
        { key: curSlot.holderKey, name: curSlot.holderName, role: curSlot.holderRole, avatarUrl: curSlot.holderAvatar };
      openQuickUserModal(targetUser);
      return;
    }

    menu.classList.remove('hidden');

    // Position cleanly near anchor button without clipping viewport edges
    const rect = anchorEl?.getBoundingClientRect?.();
    const menuW = Math.min(248, window.innerWidth - 20);
    const leftPx = rect
      ? Math.max(10, Math.min(window.innerWidth - menuW - 10, rect.left + rect.width / 2 - menuW / 2))
      : Math.max(10, (window.innerWidth - menuW) / 2);
    const topPx = rect ? Math.min(window.innerHeight - 210, rect.bottom + 8) : 120;
    menu.style.left = `${Math.round(leftPx)}px`;
    menu.style.top = `${Math.round(Math.max(56, topPx))}px`;

    menu.querySelector('.mic-menu-close')?.addEventListener('click', closeMicSlotActionMenu);
    menu.querySelectorAll('[data-mic-act]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const act = btn.dataset.micAct;
        closeMicSlotActionMenu();
        if (act === 'self_mute') {
          await togglePersonalMicMute();
        } else if (act === 'play_yt') {
          if (!canUseYoutubeFeature()) {
            return showToast('ميزة يوتيوب غير مفعلة حالياً.', true);
          }
          state.ytBarOpen = true;
          renderRoomYoutubeBar();
          $('ytSearchInput')?.focus();
        } else if (act === 'leave_mic') {
          await leaveVoiceMic();
        } else if (act === 'kick_mic') {
          try {
            const res = await api('/api/chat/mics/kick', {
              method: 'POST',
              body: { roomId: state.currentRoom?.id, slot: curSlot.slot }
            });
            if (Array.isArray(res?.slots)) state.mics = res.slots;
            if (res?.room && state.currentRoom && res.room.id === state.currentRoom.id) {
              state.currentRoom = { ...state.currentRoom, ...res.room };
            }
            renderMics();
            renderRoomYoutubeBar();
            showToast(`تم إنزال ${curSlot.holderName || 'العضو'} من المايك.`);
          } catch (err) {
            showToast(err.message, true);
          }
        } else if (act === 'admin_mute') {
          try {
            await api('/api/chat/mics/admin-mute', {
              method: 'POST',
              body: { roomId: state.currentRoom?.id, slot: curSlot.slot, muted: !curSlot.isAdminMuted }
            });
          } catch (err) {
            showToast(err.message, true);
          }
        } else if (act === 'view_profile') {
          const targetUser =
            state.roomUsers.find((x) => x.key === curSlot.holderKey) ||
            state.onlineUsers.find((x) => x.key === curSlot.holderKey) ||
            { key: curSlot.holderKey, name: curSlot.holderName, role: curSlot.holderRole, avatarUrl: curSlot.holderAvatar };
          openQuickUserModal(targetUser);
        }
      });
    });
  }

  let lastMicsRenderSig = '';
  function renderMics() {
    const container = $('micSlotsContainer');
    if (!container) return;
    const myKey = state.user?.key;
    const wavesOn = Number(state.settings?.fx_mic_waves ?? 1) !== 0;
    const micsArr = Array.isArray(state.mics) ? state.mics : [];
    let iHoldMic = false;
    let iAmMuted = false;

    const sigParts = [wavesOn ? '1' : '0', myKey || ''];
    for (const m of micsArr) {
      if (m.holderKey === myKey) {
        iHoldMic = true;
        iAmMuted = Boolean(m.isSelfMuted || m.isAdminMuted);
      }
      sigParts.push(`${m.slot}:${m.holderKey || ''}:${m.holderName || ''}:${m.holderAvatar || ''}:${m.isSelfMuted ? 1 : 0}:${m.isAdminMuted ? 1 : 0}`);
    }
    const nextMicSig = sigParts.join('|');
    if (nextMicSig !== lastMicsRenderSig) {
      lastMicsRenderSig = nextMicSig;
      container.innerHTML = micsArr.map((m) => {
        const isOccupied = Boolean(m.holderKey);
        const isMuted = Boolean(m.isSelfMuted || m.isAdminMuted);
        const micIconHtml = isMuted
          ? '<i class="fa-solid fa-microphone-slash"></i>'
          : '<i class="fa-solid fa-microphone"></i>';
        const avatarContent = isOccupied && m.holderAvatar
          ? `<img src="${escapeHtml(m.holderAvatar)}" loading="lazy" decoding="async" alt="${escapeHtml(m.holderName)}" />`
          : micIconHtml;
        const waveRingsHtml = isOccupied && !isMuted && wavesOn
          ? '<span class="mic-wave-ring r1" aria-hidden="true"></span><span class="mic-wave-ring r2" aria-hidden="true"></span>'
          : '';
        const title = isOccupied
          ? `${m.holderName}${isMuted ? ' (مكتوم)' : ' (يتحدث)'}`
          : `صعود على المايك ${m.slot}`;
        const underLabel = isOccupied ? `${m.slot}•${m.holderName}` : String(m.slot);

        return `
          <div class="mic-slot-item">
            <button
              type="button"
              class="mic-slot-btn ${isOccupied ? 'occupied' : ''} ${isMuted ? 'muted-slot' : ''}"
              data-mic-slot="${m.slot}"
              title="${escapeHtml(title)}"
            >
              ${waveRingsHtml}
              ${avatarContent}
            </button>
            <span class="mic-slot-num-lbl">${escapeHtml(underLabel)}</span>
          </div>
        `;
      }).join('');
    }

    syncMicWaveLoop();

    if (!iHoldMic && state.localStream) {
      stopLocalMicStream();
    }

    $('micSelfFloating')?.classList.toggle('hidden', !iHoldMic);
    $('leaveMicBtn')?.classList.toggle('hidden', !iHoldMic);
    $('toggleSelfMicMuteBtn')?.classList.toggle('hidden', !iHoldMic);
    if ($('toggleSelfMicMuteBtn')) {
      $('toggleSelfMicMuteBtn').innerHTML = state.isSelfMicMuted || iAmMuted
        ? '<i class="fa-solid fa-microphone-slash"></i>'
        : '<i class="fa-solid fa-microphone"></i>';
      $('toggleSelfMicMuteBtn').classList.toggle('danger', state.isSelfMicMuted || iAmMuted);
    }
    syncYoutubeToggleButtonVisibility();
    renderListenerAudioCtrlBar();
    syncMicPeerConnections();
  }

  // ==========================================
  // CHAT FEED RENDERING (MOBILE-FIRST CHARCOAL & WHITE)
  // ==========================================
  function stopActiveChatVideoCard(exceptCard = null) {
    const active = state.activeChatYtCardEl;
    if (!active || active === exceptCard) {
      if (active && !document.body.contains(active)) state.activeChatYtCardEl = null;
      return;
    }
    const slot = active.querySelector('.chat-yt-media-slot');
    const stopBtn = active.querySelector('.chat-yt-card-stop-btn');
    const vid = String(active.dataset.ytId || '').trim();
    const thumb = String(active.dataset.ytThumb || (vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : '')).trim();
    const dur = String(active.dataset.ytDuration || 'فيديو').trim();
    if (slot && vid) {
      slot.innerHTML = `
        <div class="chat-yt-thumb-wrap" data-yt-play-trigger="1">
          <img src="${escapeHtml(thumb)}" class="chat-yt-thumb-img" loading="lazy" decoding="async" alt="" />
          <button type="button" class="chat-yt-play-overlay-btn" title="تشغيل الفيديو" aria-label="تشغيل الفيديو">
            <span class="chat-yt-play-circle"><i class="fa-solid fa-play"></i></span>
          </button>
          ${dur ? `<span class="chat-yt-duration-badge">${escapeHtml(dur)}</span>` : ''}
        </div>
      `;
    }
    if (stopBtn) stopBtn.classList.add('hidden');
    state.activeChatYtCardEl = null;
  }

  function playChatVideoCard(cardEl) {
    if (!cardEl) return;
    const vid = String(cardEl.dataset.ytId || '').trim();
    if (!/^[a-zA-Z0-9_-]{11}$/.test(vid)) return;
    stopActiveChatVideoCard(cardEl);
    const slot = cardEl.querySelector('.chat-yt-media-slot');
    const stopBtn = cardEl.querySelector('.chat-yt-card-stop-btn');
    if (!slot) return;
    slot.innerHTML = `
      <div class="chat-yt-iframe-wrap">
        <iframe
          src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?autoplay=1&playsinline=1&enablejsapi=1&rel=0"
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowfullscreen
          loading="eager"
        ></iframe>
      </div>
    `;
    if (stopBtn) stopBtn.classList.remove('hidden');
    state.activeChatYtCardEl = cardEl;
  }

  function setReplyTarget(msg) {
    if (!msg) return;
    const rawSnippet = msg.msg_type === 'youtube'
      ? `📺 فيديو: ${String(msg.video_meta?.title || msg.content || 'يوتيوب').trim()}`
      : msg.msg_type === 'image'
        ? '🖼️ صورة'
        : msg.msg_type === 'audio'
          ? '🎙️ رسالة صوتية'
          : String(msg.content || '').trim();
    state.replyTo = {
      id: msg.id ? String(msg.id) : null,
      senderName: String(msg.sender_name || 'عضو').slice(0, 60),
      senderKey: String(msg.sender_key || '').slice(0, 80),
      content: rawSnippet.slice(0, 140)
    };
    const bar = $('chatReplyBar');
    if (bar) {
      if ($('chatReplySender')) $('chatReplySender').textContent = state.replyTo.senderName;
      if ($('chatReplySnippet')) $('chatReplySnippet').textContent = state.replyTo.content || '...';
      bar.classList.remove('hidden');
    }
    $('messageInput')?.focus();
  }

  function clearReplyTarget() {
    state.replyTo = null;
    $('chatReplyBar')?.classList.add('hidden');
  }

  async function reactToMessage(msgId, reactionKey) {
    if (!msgId || !reactionKey || !state.token) return;
    const feed = $('chatFeed');
    const preRow = feed?.querySelector(`[data-msg-id="${CSS.escape(String(msgId))}"]`);
    if (preRow) {
      preRow.querySelector('.msg-click-action-bar')?.classList.add('hidden');
      preRow.querySelector('.msg-dots-menu')?.classList.add('hidden');
    }
    try {
      const res = await api(`/api/chat/messages/${encodeURIComponent(String(msgId))}/react`, {
        method: 'POST',
        body: { reaction: reactionKey }
      });
      if (res?.message) {
        const idx = state.messages.findIndex((m) => String(m.id) === String(msgId));
        if (idx !== -1) state.messages[idx] = { ...state.messages[idx], ...res.message };
        const existingRow = feed?.querySelector(`[data-msg-id="${CSS.escape(String(msgId))}"]`);
        if (existingRow) {
          const fresh = createMessageRowElement(res.message);
          existingRow.replaceWith(fresh);
        }
      }
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function renderMessageReactionsHtml(msg) {
    if (!msg?.id) return '';
    const reactions = (msg.reactions && typeof msg.reactions === 'object') ? msg.reactions : {};
    const myKey = String(state.user?.key || '');
    const pills = MSG_REACTION_META.map((meta) => {
      const arr = Array.isArray(reactions[meta.key]) ? reactions[meta.key] : [];
      if (!arr.length) return '';
      const reacted = myKey && arr.includes(myKey);
      return `<button type="button" class="msg-reaction-pill${reacted ? ' reacted' : ''}" data-react-key="${meta.key}" title="${meta.label}">${meta.emoji} <span>${arr.length}</span></button>`;
    }).filter(Boolean);
    if (!pills.length) return '';
    return `<div class="msg-reactions-bar">${pills.join('')}</div>`;
  }

  const DICE_COOLDOWN_MS = 5000;
  const DICE_ANIM_MAX_MS = 1000;
  const DICE_STALE_MS = 2000;
  const DICE_FACE_CHARS = { '1': '⚀', '2': '⚁', '3': '⚂', '4': '⚃', '5': '⚄', '6': '⚅' };
  const DICE_PIP_PATTERNS = {
    '1': [5],
    '2': [3, 7],
    '3': [3, 5, 7],
    '4': [1, 3, 7, 9],
    '5': [1, 3, 5, 7, 9],
    '6': [1, 3, 4, 6, 7, 9]
  };
  let roomGoldenDiceUnsub = null;
  let roomGoldenDiceBoundRoomId = '';
  let diceCenterOverlayTimer = null;
  let diceCenterOverlayTrackKey = '';

  function safeDiceRoomDocId(roomId) {
    const clean = String(roomId || 'general').replace(/[^a-zA-Z0-9:_-]/g, '_') || 'general';
    return `dice_room_${clean}`;
  }

  function randomDiceFace(excludeNum = 0) {
    const ex = Number(excludeNum) || 0;
    const pool = [1, 2, 3, 4, 5, 6].filter((n) => n !== ex);
    return pool[Math.floor(Math.random() * pool.length)] || 1;
  }

  function hideCenterDiceOverlay() {
    if (diceCenterOverlayTimer) {
      clearTimeout(diceCenterOverlayTimer);
      diceCenterOverlayTimer = null;
    }
    diceCenterOverlayTrackKey = '';
    const overlay = $('diceCenterOverlay');
    if (overlay) {
      overlay.classList.add('hidden');
      overlay.classList.remove('is-active');
    }
  }

  function showCenterDiceOverlay(trackKey, remainingMs) {
    const boundedMs = Math.min(DICE_ANIM_MAX_MS, Math.max(0, Number(remainingMs) || 0));
    if (boundedMs <= 0) {
      hideCenterDiceOverlay();
      return;
    }
    const overlay = $('diceCenterOverlay');
    if (!overlay) return;
    if (diceCenterOverlayTimer) {
      clearTimeout(diceCenterOverlayTimer);
      diceCenterOverlayTimer = null;
    }
    const key = String(trackKey || `ov_${Date.now()}`);
    diceCenterOverlayTrackKey = key;
    overlay.classList.remove('hidden');
    overlay.classList.add('is-active');
    diceCenterOverlayTimer = setTimeout(() => {
      if (diceCenterOverlayTimer) {
        clearTimeout(diceCenterOverlayTimer);
        diceCenterOverlayTimer = null;
      }
      if (diceCenterOverlayTrackKey === key) {
        hideCenterDiceOverlay();
      }
    }, Math.min(DICE_ANIM_MAX_MS, Math.max(16, boundedMs)));
  }

  function clearAllDiceTimers() {
    hideCenterDiceOverlay();
    if (state.diceRollTracks instanceof Map) {
      for (const track of state.diceRollTracks.values()) {
        if (track && track.timerId) {
          clearTimeout(track.timerId);
          track.timerId = null;
        }
      }
      state.diceRollTracks.clear();
    }
  }

  function pruneDiceRollTracks() {
    if (!(state.diceRollTracks instanceof Map) || state.diceRollTracks.size <= 100) return;
    const now = Date.now();
    for (const [k, track] of state.diceRollTracks.entries()) {
      if (!track || (!track.timerId && now - (track.rollEndAt || 0) > 15000)) {
        state.diceRollTracks.delete(k);
      }
    }
  }

  function syncPlusDiceGoldenUi() {
    const tag = $('plusDiceGoldenTag');
    if (!tag) return;
    const roomId = state.currentRoom?.id || '';
    const golden = Number(state.roomGoldenDice?.[roomId] || 0);
    if (golden >= 1 && golden <= 6) {
      tag.textContent = `الذهبي: ${DICE_FACE_CHARS[String(golden)] || ''} ${golden}`;
      tag.classList.remove('hidden');
    } else {
      tag.textContent = '';
      tag.classList.add('hidden');
    }
  }

  function detachRoomGoldenDiceListener() {
    if (typeof roomGoldenDiceUnsub === 'function') {
      try {
        roomGoldenDiceUnsub();
      } catch {
        // ignore
      }
    }
    roomGoldenDiceUnsub = null;
    roomGoldenDiceBoundRoomId = '';
  }

  async function ensureRoomGoldenDiceNumber(roomId) {
    const rid = String(roomId || state.currentRoom?.id || '').trim();
    if (!rid) return randomDiceFace();
    const cached = Number(state.roomGoldenDice?.[rid] || 0);
    try {
      if (state.firebaseWebConfig?.apiKey && window.AsilRealtime?.ensureFirebaseWebSdk) {
        const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
        if (sdk?.db && sdk?.mods?.fsMod) {
          const { doc, getDoc, setDoc, runTransaction } = sdk.mods.fsMod;
          const ref = doc(sdk.db, 'site_settings', safeDiceRoomDocId(rid));
          const snap = await getDoc(ref);
          const existing = Number(snap.exists() ? snap.data()?.goldenNumber : 0);
          if (existing >= 1 && existing <= 6) {
            state.roomGoldenDice[rid] = existing;
            syncPlusDiceGoldenUi();
            return existing;
          }
          const initialGolden = randomDiceFace();
          if (typeof runTransaction === 'function') {
            const committed = await runTransaction(sdk.db, async (tx) => {
              const curSnap = await tx.get(ref);
              const curNum = Number(curSnap.exists() ? curSnap.data()?.goldenNumber : 0);
              if (curNum >= 1 && curNum <= 6) return curNum;
              tx.set(ref, {
                roomId: rid,
                goldenNumber: initialGolden,
                updatedAt: Date.now()
              }, { merge: true });
              return initialGolden;
            });
            state.roomGoldenDice[rid] = committed;
            syncPlusDiceGoldenUi();
            return committed;
          }
          await setDoc(ref, {
            roomId: rid,
            goldenNumber: initialGolden,
            updatedAt: Date.now()
          }, { merge: true });
          state.roomGoldenDice[rid] = initialGolden;
          syncPlusDiceGoldenUi();
          return initialGolden;
        }
      }
    } catch {
      // fallback below
    }
    const fallbackNum = (cached >= 1 && cached <= 6) ? cached : randomDiceFace();
    state.roomGoldenDice[rid] = fallbackNum;
    syncPlusDiceGoldenUi();
    return fallbackNum;
  }

  async function attachRoomGoldenDiceListener(roomId) {
    const rid = String(roomId || '').trim();
    if (!rid || !state.token || !state.user) return;
    if (roomGoldenDiceBoundRoomId === rid && roomGoldenDiceUnsub) return;
    detachRoomGoldenDiceListener();
    roomGoldenDiceBoundRoomId = rid;
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token || state.currentRoom?.id !== rid) return;
      const { doc, onSnapshot } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', safeDiceRoomDocId(rid));
      ensureRoomGoldenDiceNumber(rid).catch(() => {});
      roomGoldenDiceUnsub = onSnapshot(ref, (snap) => {
        if (!state.token || state.currentRoom?.id !== rid) return;
        const n = Number(snap.exists() ? snap.data()?.goldenNumber : 0);
        if (n >= 1 && n <= 6) {
          state.roomGoldenDice[rid] = n;
          syncPlusDiceGoldenUi();
        }
      }, () => {});
    } catch {
      // ignore listener errors
    }
  }

  async function attemptDiceWinFirebaseClaim(roomId, rolled, userObj) {
    const rid = String(roomId || state.currentRoom?.id || '').trim();
    if (!rid || !userObj || userObj.isGuest || !userObj.userId) {
      return { won: false };
    }
    const nextGoldenCandidate = randomDiceFace(rolled);
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
        return { won: false };
      }
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return { won: false };
      const { doc, runTransaction, getDoc, setDoc } = sdk.mods.fsMod;
      const diceRef = doc(sdk.db, 'site_settings', safeDiceRoomDocId(rid));
      const userRef = doc(sdk.db, 'users', String(userObj.userId));

      if (typeof runTransaction === 'function') {
        return await runTransaction(sdk.db, async (tx) => {
          const diceSnap = await tx.get(diceRef);
          const userSnap = await tx.get(userRef);
          const liveGolden = Number(diceSnap.exists() ? diceSnap.data()?.goldenNumber : 0);
          if (liveGolden !== rolled) {
            return {
              won: false,
              currentGolden: (liveGolden >= 1 && liveGolden <= 6) ? liveGolden : Number(state.roomGoldenDice?.[rid] || 0)
            };
          }
          const prevCoins = userSnap.exists()
            ? (Number(userSnap.data()?.coins) || 0)
            : (Number(userObj.coins) || 0);
          const nextCoins = prevCoins + 5;
          tx.set(userRef, { coins: nextCoins }, { merge: true });
          tx.set(diceRef, {
            roomId: rid,
            goldenNumber: nextGoldenCandidate,
            lastWinnerKey: String(userObj.key || ''),
            lastWinnerName: String(userObj.name || ''),
            lastWinningRoll: rolled,
            updatedAt: Date.now()
          }, { merge: true });
          return { won: true, nextGolden: nextGoldenCandidate, prevCoins, nextCoins };
        });
      }

      const [diceSnap, userSnap] = await Promise.all([getDoc(diceRef), getDoc(userRef)]);
      const liveGolden = Number(diceSnap.exists() ? diceSnap.data()?.goldenNumber : 0);
      if (liveGolden !== rolled) {
        return { won: false, currentGolden: liveGolden };
      }
      const prevCoins = userSnap.exists()
        ? (Number(userSnap.data()?.coins) || 0)
        : (Number(userObj.coins) || 0);
      const nextCoins = prevCoins + 5;
      await Promise.all([
        setDoc(userRef, { coins: nextCoins }, { merge: true }),
        setDoc(diceRef, {
          roomId: rid,
          goldenNumber: nextGoldenCandidate,
          lastWinnerKey: String(userObj.key || ''),
          lastWinnerName: String(userObj.name || ''),
          lastWinningRoll: rolled,
          updatedAt: Date.now()
        }, { merge: true })
      ]);
      return { won: true, nextGolden: nextGoldenCandidate, prevCoins, nextCoins };
    } catch {
      return { won: false };
    }
  }

  function parseDiceMessageContent(rawContent) {
    const txt = String(rawContent || '').trim();
    const winMatch = txt.match(
      /^🎲🏆\s*رمى النرد وحصل على الرقم:\s*\[([1-6])\]\s*•\s*فاز بـ\s*5\s*روبي(?:\s*🎉)?\s*•\s*الذهبي الجديد:\s*\[([1-6])\]$/
    );
    if (winMatch) {
      return {
        dieNum: winMatch[1],
        isWin: true,
        prizeCoins: 5,
        nextGolden: winMatch[2]
      };
    }
    const stdMatch = txt.match(/^🎲\s*رمى النرد وحصل على الرقم:\s*\[([1-6])\]$/);
    if (stdMatch) {
      return {
        dieNum: stdMatch[1],
        isWin: false,
        prizeCoins: 0,
        nextGolden: ''
      };
    }
    return null;
  }

  function buildDicePipCellsHtml(numStr, pipCls = 'dice-mini-pip') {
    const active = DICE_PIP_PATTERNS[String(numStr || '1')] || DICE_PIP_PATTERNS['1'];
    let html = '';
    for (let i = 1; i <= 9; i++) {
      html += active.includes(i)
        ? `<span class="${pipCls}" aria-hidden="true"></span>`
        : '<span class="dice-pip-empty" aria-hidden="true"></span>';
    }
    return html;
  }

  function buildSmallWhiteDieHtml(numStr, { isGoldWinner = false, extraClass = '' } = {}) {
    const n = String(numStr || '1');
    const winCls = isGoldWinner ? ' is-gold-winner' : '';
    const exCls = extraClass ? ` ${extraClass}` : '';
    return `<span class="dice-mini-die-cube${winCls}${exCls}" role="img" aria-label="نتيجة النرد ${escapeHtml(n)}" title="نتيجة النرد: ${escapeHtml(n)}">${buildDicePipCellsHtml(n, 'dice-mini-pip')}</span>`;
  }

  function buildDiceCenter3dFacesHtml() {
    const faces = ['1', '6', '3', '4', '5', '2'];
    return faces
      .map((f) => `<div class="dice-3d-face face-${f}">${buildDicePipCellsHtml(f, 'dice-3d-pip')}</div>`)
      .join('');
  }

  function buildDiceRollingHtml() {
    return `<span class="msg-dice-rolling-pill" data-dice-slot="1"><span class="dice-rolling-cube" aria-hidden="true">🎲</span><span class="dice-rolling-text">يرمي النرد...</span></span>`;
  }

  function buildDiceRevealedHtml(info, { isStatic = true } = {}) {
    const dieNum = String(info?.dieNum || '1');
    const staticCls = isStatic ? ' is-static' : ' is-just-revealed';
    const smallDieHtml = buildSmallWhiteDieHtml(dieNum, { isGoldWinner: Boolean(info?.isWin) });
    if (info?.isWin) {
      const nextGolden = String(info.nextGolden || '');
      const nextDieHtml = nextGolden
        ? buildSmallWhiteDieHtml(nextGolden, { isGoldWinner: true, extraClass: 'is-golden-target' })
        : '';
      return `<span class="msg-dice-result-pill is-win${staticCls}" data-dice-slot="1"><span class="dice-msg-verb">رمى النرد وحصل على:</span>${smallDieHtml}<span class="msg-dice-win-badge">فاز بـ 5 روبي 🎉</span>${nextDieHtml ? `<span class="msg-dice-new-golden-pill">الرقم الذهبي الجديد: ${nextDieHtml}</span>` : ''}</span>`;
    }
    return `<span class="msg-dice-result-pill${staticCls}" data-dice-slot="1"><span class="dice-msg-verb">رمى النرد وحصل على:</span>${smallDieHtml}</span>`;
  }

  function resolveDiceRenderPlan(msg, diceInfo) {
    if (!diceInfo) return null;
    const nowMs = Date.now();
    const trackKey = String(msg?.client_msg_id || (msg?.id ? `id:${msg.id}` : '')).trim();
    const existingTrack = trackKey && state.diceRollTracks instanceof Map
      ? state.diceRollTracks.get(trackKey)
      : null;

    if (state._suppressDiceAnimForBatch && !existingTrack) {
      return { info: diceInfo, revealed: true, isStatic: true, remainingMs: 0, trackKey, track: null };
    }

    const createdAtMs = Number(msg?.created_at_ms) || 0;
    const rawAgeMs = createdAtMs > 0 ? (nowMs - createdAtMs) : 0;
    if (!existingTrack && createdAtMs > 0 && rawAgeMs > DICE_STALE_MS) {
      return { info: diceInfo, revealed: true, isStatic: true, remainingMs: 0, trackKey, track: null };
    }

    let track = existingTrack;
    if (!track) {
      const initialRem = createdAtMs > 0 && rawAgeMs >= 0
        ? Math.min(DICE_ANIM_MAX_MS, Math.max(0, DICE_ANIM_MAX_MS - rawAgeMs))
        : DICE_ANIM_MAX_MS;
      track = {
        rollEndAt: nowMs + initialRem,
        timerId: null,
        soundPlayed: false
      };
      if (trackKey && state.diceRollTracks instanceof Map) {
        state.diceRollTracks.set(trackKey, track);
        pruneDiceRollTracks();
      }
    }

    const remainingMs = Math.min(DICE_ANIM_MAX_MS, Math.max(0, track.rollEndAt - nowMs));
    if (remainingMs <= 0) {
      return { info: diceInfo, revealed: true, isStatic: !existingTrack, remainingMs: 0, trackKey, track };
    }
    return { info: diceInfo, revealed: false, isStatic: false, remainingMs, trackKey, track };
  }

  function scheduleDiceRowReveal(row, plan, msg) {
    if (!row || !plan || plan.revealed || !plan.track || plan.remainingMs <= 0) return;
    const track = plan.track;
    if (track.timerId) {
      clearTimeout(track.timerId);
      track.timerId = null;
    }
    const boundedDelay = Math.min(DICE_ANIM_MAX_MS, Math.max(16, plan.remainingMs));
    showCenterDiceOverlay(plan.trackKey || String(msg?.id || msg?.client_msg_id || ''), boundedDelay);
    track.timerId = setTimeout(() => {
      if (track.timerId) {
        clearTimeout(track.timerId);
        track.timerId = null;
      }
      if (!row.isConnected) return;
      const slot = row.querySelector('[data-dice-slot="1"]');
      if (slot) {
        slot.outerHTML = buildDiceRevealedHtml(plan.info, { isStatic: false });
      }
      if (plan.info.isWin) {
        row.querySelector('.msg-name-trigger')?.classList.add('dice-winner-name-gold');
        const nextGolden = Number(plan.info.nextGolden || 0);
        if (nextGolden >= 1 && nextGolden <= 6 && state.currentRoom?.id) {
          state.roomGoldenDice[state.currentRoom.id] = nextGolden;
          syncPlusDiceGoldenUi();
        }
        if (!track.soundPlayed) {
          track.soundPlayed = true;
          playDiceWinChime(plan.trackKey || String(msg?.id || msg?.client_msg_id || ''));
        }
        if (state.user && msg?.sender_key === state.user.key && !state.user.isGuest) {
          renderUserIdentity();
          showToast('🏆 مبروك! طابقت الرقم الذهبي وفزت بـ 5 روبي 💎');
        }
      }
    }, boundedDelay);
  }

  function isGlobalBroadcastFeedMessage(m) {
    if (!m) return false;
    return Boolean(String(m.broadcast_style || '').trim() || String(m.broadcast_title || '').trim());
  }

  function createMessageRowElement(msg) {
    const row = document.createElement('div');
    if (isGlobalBroadcastFeedMessage(msg)) {
      row.className = 'hidden';
      return row;
    }
    const isQuizBotMsg = msg.sender_key === 'system:quizbot';
    const isVirtualSender = String(msg.sender_key || '').startsWith('virtual:');
    const isJoinSystemMsg =
      String(msg.client_msg_id || '').startsWith('join:') ||
      String(msg.client_msg_id || '').startsWith('royal_join:');
    const isWelcomeBotMsg =
      Boolean(msg.is_welcome_bot || msg.welcome_bg_color || msg.welcome_text_color || msg.bot_color) ||
      msg.sender_key === 'system:welcomebot' ||
      isVirtualSender ||
      isJoinSystemMsg;
    const isAdminNotice = Boolean(msg.is_admin_notice || msg.broadcast_style) && !isQuizBotMsg && !isWelcomeBotMsg;
    const isGift = Boolean(msg.is_gift);
    const isSystemSender = String(msg.sender_key || '').startsWith('system:');
    const isOwnerSender = msg.sender_role === 'site_owner' && !isQuizBotMsg && !isWelcomeBotMsg && !isSystemSender;
    const isMemberChatMsg =
      !isQuizBotMsg && !isWelcomeBotMsg && !isAdminNotice && !isGift && !isSystemSender && !isVirtualSender;
    const rawContent = String(msg.content || '');
    const mentionsMe = isCurrentUserMentionedInMessage(msg);

    const timeStr = formatTimeAgo(msg.created_at_ms || msg.created_at);
    const siteSet = state.settings || {};
    const defMsgFont = String(siteSet.default_msg_font_family || 'Cairo').trim() || 'Cairo';
    const defMsgStyle = String(siteSet.default_msg_font_style || 'Normal').trim() || 'Normal';
    const defMsgSize = Math.max(12, Math.min(20, Number(siteSet.default_msg_font_size) || 14));
    const defMsgColor = /^#[0-9a-fA-F]{3,8}$/.test(String(siteSet.default_msg_text_color || '').trim())
      ? String(siteSet.default_msg_text_color).trim()
      : '';
    const isRegularMsg = !isAdminNotice && !isWelcomeBotMsg && !isQuizBotMsg;
    const rawMsgColor = String(msg.text_color || '').trim();
    const senderCustomFields = getMergedUserCustomFields({
      key: msg.sender_key,
      customFields: msg.customFields || msg.custom_fields
    });
    const customMsgFont = String(senderCustomFields.ui_msg_font_family || '').trim();
    const customMsgStyle = String(senderCustomFields.ui_msg_font_style || '').trim();
    const customMsgGlow = /^#[0-9a-fA-F]{3,8}$/.test(String(senderCustomFields.ui_msg_glow || '').trim())
      ? String(senderCustomFields.ui_msg_glow).trim()
      : '';
    const customMsgBg = /^#[0-9a-fA-F]{3,8}$/.test(String(senderCustomFields.ui_msg_bg || '').trim())
      ? String(senderCustomFields.ui_msg_bg).trim()
      : '';

    const hasCustomColor = isRegularMsg && (
      msg.msg_custom_color === true ||
      (msg.msg_custom_color === undefined && Boolean(rawMsgColor) && !['#e2e8f0', '#0f172a', '#ffffff', '#f8fafc'].includes(rawMsgColor.toLowerCase()))
    );
    const hasCustomFont = isRegularMsg && (
      Boolean(customMsgFont) ||
      msg.msg_custom_font === true ||
      (msg.msg_custom_font === undefined && Boolean(msg.font_family) && msg.font_family !== 'Cairo')
    );
    const hasCustomStyle = isRegularMsg && (
      Boolean(customMsgStyle) ||
      msg.msg_custom_style === true ||
      (msg.msg_custom_style === undefined && Boolean(msg.font_style) && msg.font_style !== 'Normal')
    );
    const hasCustomSize = isRegularMsg && (
      msg.msg_custom_size === true ||
      (msg.msg_custom_size === undefined && Boolean(Number(msg.font_size || msg.fontSize)) && Number(msg.font_size || msg.fontSize) !== 14)
    );
    const effFontFamily = isRegularMsg
      ? (customMsgFont || (hasCustomFont ? (msg.font_family || defMsgFont) : defMsgFont))
      : (msg.font_family || 'Cairo');
    const effFontStyle = isRegularMsg
      ? normalizeUiFontStyle(customMsgStyle || (hasCustomStyle ? (msg.font_style || defMsgStyle) : defMsgStyle))
      : normalizeUiFontStyle(msg.font_style || 'Normal');
    const hasExplicitSize = isRegularMsg
      ? (hasCustomSize || Boolean(Number(siteSet.default_msg_font_size) && Number(siteSet.default_msg_font_size) !== 14))
      : Boolean(Number(msg.font_size || msg.fontSize) && Number(msg.font_size || msg.fontSize) !== 14);
    const msgFontSize = isRegularMsg
      ? Math.max(12, Math.min(20, Number(hasCustomSize ? (msg.font_size || msg.fontSize) : defMsgSize) || 14))
      : Math.max(12, Math.min(20, Number(msg.font_size || msg.fontSize) || 14));

    const legacyQuizMap = { royal: 'royal_gold', glass: 'glass_modern', classic: 'classic_compact' };
    const rawQuizStyle = String(msg.quiz_style || siteSet.quiz_msg_style || 'royal_gold');
    const quizStyleKey = legacyQuizMap[rawQuizStyle] || rawQuizStyle;
    const allowedWbotColors = new Set(['royal_gold', 'sky_blue', 'emerald_green', 'ruby_red', 'royal_purple']);
    const rawWbotColor = String(siteSet.welcome_bot_color || msg.bot_color || 'royal_gold');
    const wbotColorKey = allowedWbotColors.has(rawWbotColor) ? rawWbotColor : 'royal_gold';
    const wbotCustomBg = isWelcomeBotMsg && /^#[0-9a-fA-F]{3,8}$/.test(String(msg.welcome_bg_color || siteSet.welcome_bg_color || '').trim())
      ? String(msg.welcome_bg_color || siteSet.welcome_bg_color).trim()
      : '';
    const wbotCustomTxt = isWelcomeBotMsg && /^#[0-9a-fA-F]{3,8}$/.test(String(msg.welcome_text_color || siteSet.welcome_text_color || '').trim())
      ? String(msg.welcome_text_color || siteSet.welcome_text_color).trim()
      : '';
    const wbotSizeKey = ['small', 'medium', 'large'].includes(String(msg.welcome_font_size || siteSet.welcome_font_size || ''))
      ? String(msg.welcome_font_size || siteSet.welcome_font_size)
      : 'medium';
    const wbotBorderKey = ['normal', 'gold', 'animated'].includes(String(msg.welcome_border_style || siteSet.welcome_border_style || ''))
      ? String(msg.welcome_border_style || siteSet.welcome_border_style)
      : '';

    const useOwnerPortal = isOwnerSender && !isAdminNotice && isOwnerGalaxyVisualEnabled();
    const useGlassBubbles = Number(state.settings?.fx_glass_bubbles ?? 1) !== 0;
    const tierMeta = getRankTierMeta(msg.sender_role || 'member');
    const rankTierClass = isOwnerSender ? 'rank-tier-owner' : tierMeta.msgClass;
    const rankGlowColor = isOwnerSender ? 'rgba(251, 191, 36, 0.62)' : tierMeta.glowColor;
    const stageIsDark = isCurrentStageDark();
    const rowIsDarkSurface = Boolean(stageIsDark || useOwnerPortal || isQuizBotMsg || isWelcomeBotMsg);

    let inlineTextHtml = '';
    let mediaBelowHtml = '';
    let hasMention = false;

    if (msg.msg_type === 'youtube' && msg.video_meta?.videoId) {
      const vm = msg.video_meta;
      const vid = String(vm.videoId || '').trim();
      const ytTitle = String(vm.title || msg.content || 'فيديو يوتيوب').trim();
      const ytAuthor = String(vm.author || 'YouTube').trim();
      const ytDur = String(vm.duration || 'فيديو').trim();
      const ytThumb = String(vm.thumbnail || `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`).trim();
      inlineTextHtml = `<span class="msg-text-inline ${rowIsDarkSurface ? 'msg-auto-color' : ''}" style="font-size:12.5px;opacity:0.86;">📺 مشاركة فيديو يوتيوب</span>`;
      mediaBelowHtml = `
        <div class="chat-yt-video-card" data-yt-id="${escapeHtml(vid)}" data-yt-thumb="${escapeHtml(ytThumb)}" data-yt-duration="${escapeHtml(ytDur)}">
          <div class="chat-yt-media-slot">
            <div class="chat-yt-thumb-wrap" data-yt-play-trigger="1">
              <img src="${escapeHtml(ytThumb)}" class="chat-yt-thumb-img" loading="lazy" decoding="async" alt="" />
              <button type="button" class="chat-yt-play-overlay-btn" title="تشغيل الفيديو" aria-label="تشغيل الفيديو">
                <span class="chat-yt-play-circle"><i class="fa-solid fa-play"></i></span>
              </button>
              ${ytDur ? `<span class="chat-yt-duration-badge">${escapeHtml(ytDur)}</span>` : ''}
            </div>
          </div>
          <div class="chat-yt-card-footer">
            <div class="chat-yt-card-info">
              <div class="chat-yt-card-title" title="${escapeHtml(ytTitle)}">${escapeHtml(ytTitle)}</div>
              <div class="chat-yt-card-author" title="${escapeHtml(ytAuthor)}">${escapeHtml(ytAuthor)}</div>
            </div>
            <button type="button" class="chat-yt-card-stop-btn hidden" title="إيقاف الفيديو">إيقاف</button>
          </div>
        </div>
      `;
    } else if (msg.msg_type === 'image' && msg.media_url) {
      mediaBelowHtml = `<img src="${escapeHtml(msg.media_url)}" class="msg-media-img" loading="lazy" decoding="async" alt="صورة" onclick="window.open(this.src,'_blank')" />`;
    } else if (msg.msg_type === 'audio' && msg.media_url) {
      mediaBelowHtml = `<audio controls src="${escapeHtml(msg.media_url)}" class="msg-audio-player"></audio>`;
    } else if (msg.msg_type === 'sticker') {
      const rawStk = String(msg.content || '✨').trim();
      const matchedStk = ANIMATED_STICKERS.find((s) => rawStk.startsWith(s.glyph) || rawStk.includes(s.label));
      const fixedStkCls = isMemberChatMsg ? '' : ' is-fixed-size';
      if (matchedStk?.svg) {
        inlineTextHtml = `<span class="msg-sticker-pill msg-sticker-svg-pill${fixedStkCls}"><span class="sticker-anim-float stk-svg-inline">${matchedStk.svg}</span><span>${escapeHtml(matchedStk.label)}</span></span>`;
      } else {
        inlineTextHtml = `<span class="msg-sticker-pill${fixedStkCls}">${escapeHtml(rawStk)}</span>`;
      }
    } else {
      const unifiedBotName = String(siteSet.welcome_bot_name || 'النظام').trim() || 'النظام';
      const rendered = renderMessageTextWithMentions(msg.content, msg, { scaleEmojis: isMemberChatMsg });
      hasMention = rendered.hasMention;
      const prefix = isQuizBotMsg
        ? '<span class="quiz-bot-badge">مسابقة</span>'
        : isWelcomeBotMsg
          ? `<span class="welcome-bot-badge">${escapeHtml(unifiedBotName)}</span>`
          : isAdminNotice
            ? '<span class="admin-notice-prefix">إشعار الإدارة</span>'
            : '';
      const rawTxtColor = hasCustomColor ? rawMsgColor : defMsgColor;
      let readableColor = '';
      if (isAdminNotice) {
        readableColor = stageIsDark ? '#fecaca' : '#991b1b';
      } else if (isWelcomeBotMsg) {
        if (wbotCustomTxt) readableColor = escapeHtml(wbotCustomTxt);
      } else if (customMsgBg) {
        const bgIsLight = isReadableOnDarkBg(customMsgBg);
        if (rawTxtColor) {
          readableColor = bgIsLight
            ? (isReadableOnLightBg(rawTxtColor) ? escapeHtml(rawTxtColor) : '#0f172a')
            : (isReadableOnDarkBg(rawTxtColor) ? escapeHtml(rawTxtColor) : '#f8fafc');
        } else {
          readableColor = bgIsLight ? '#0f172a' : '#f8fafc';
        }
      } else {
        if (rawTxtColor) {
          if (rowIsDarkSurface) {
            readableColor = isReadableOnDarkBg(rawTxtColor) ? escapeHtml(rawTxtColor) : '#f1f5f9';
          } else {
            readableColor = isReadableOnLightBg(rawTxtColor) ? escapeHtml(rawTxtColor) : '#0f172a';
          }
        }
      }
      const ff = `font-family:${resolveFontFamilyCss(effFontFamily)};`;
      const mWi = getFontWeightItalicCss(effFontStyle);
      const fw = mWi.weight !== '600' ? `font-weight:${mWi.weight};` : '';
      const fi = mWi.style === 'italic' ? 'font-style:italic;' : '';
      const colorCss = readableColor ? `color:${readableColor};` : '';
      const glowCss = (isRegularMsg && customMsgGlow)
        ? `text-shadow:0 0 8px ${escapeHtml(customMsgGlow)}, 0 0 16px ${escapeHtml(customMsgGlow)};`
        : '';
      const bgCss = (isRegularMsg && customMsgBg)
        ? `background-color:${escapeHtml(customMsgBg)};padding:2px 7px;border-radius:7px;`
        : '';
      const diceInfo = isRegularMsg ? parseDiceMessageContent(msg.content) : null;
      var diceRenderPlan = diceInfo ? resolveDiceRenderPlan(msg, diceInfo) : null;
      if (diceRenderPlan) {
        inlineTextHtml = diceRenderPlan.revealed
          ? buildDiceRevealedHtml(diceRenderPlan.info, { isStatic: diceRenderPlan.isStatic })
          : buildDiceRollingHtml();
      } else {
        const sizeCss = hasExplicitSize ? `font-size:${msgFontSize}px;` : '';
        inlineTextHtml = `<span class="msg-text-inline ${readableColor ? '' : 'msg-auto-color'}" style="${colorCss}${bgCss}${glowCss}${sizeCss}${ff}${fw}${fi}">${prefix}${rendered.html}</span>`;
      }
    }

    const isRankedJoinMsg = isJoinSystemMsg && isRankedRoyaltyRole(msg.sender_role);
    const joinRankObj = isRankedJoinMsg ? getRank(msg.sender_role) : null;
    if (isRankedJoinMsg && !useOwnerPortal) {
      const rankAccent = /^#[0-9a-fA-F]{3,8}$/.test(String(joinRankObj?.bg_color || '').trim())
        ? joinRankObj.bg_color.trim()
        : '#f59e0b';
      row.style.setProperty('--royal-rank-accent', rankAccent);
      inlineTextHtml = `<span class="join-royal-rank-badge"><i class="fa-solid fa-crown"></i> ${escapeHtml(joinRankObj?.label || 'رتبة مميزة')}</span> <span class="msg-text-inline msg-auto-color">${escapeHtml(rawContent || 'انضم للغرفة')}</span>`;
    }

    const quizSizeKey = ['small', 'medium', 'large'].includes(msg.quiz_card_size || state.settings?.quiz_card_size)
      ? (msg.quiz_card_size || state.settings?.quiz_card_size)
      : 'medium';
    row.className = `cody-msg-row ${tierMeta.tierClass}${isMemberChatMsg ? ' member-chat-msg' : ''}${useGlassBubbles ? ` glass-bubble-msg ${rankTierClass}` : ''}${isQuizBotMsg ? ` quiz-bot-msg-card quiz-style-${escapeHtml(quizStyleKey)} quiz-size-${escapeHtml(quizSizeKey)}` : ''}${isWelcomeBotMsg && !isRankedJoinMsg ? ` welcome-bot-msg-card wbot-color-${escapeHtml(wbotColorKey)} wbar-size-${escapeHtml(wbotSizeKey)}${wbotBorderKey ? ` wbar-border-${escapeHtml(wbotBorderKey)}` : ''}` : ''}${isRankedJoinMsg ? ' cody-join-row royal-rank-join-card' : ''}${isAdminNotice ? ' admin-notice-row' : ''}${isGift ? ' gift-msg-row' : ''}${mentionsMe ? ' mention-for-me' : ''}${useOwnerPortal ? ' owner-royal-msg-row owner-portal-card' : (isOwnerSender && !isAdminNotice ? ' owner-gold-glass-fallback' : '')}`;
    if (isWelcomeBotMsg && !isRankedJoinMsg && wbotCustomBg) {
      row.style.background = wbotCustomBg;
      if (wbotCustomTxt) row.style.color = wbotCustomTxt;
    }
    if (useGlassBubbles && !useOwnerPortal && !isRankedJoinMsg) {
      row.style.setProperty('--msg-rank-glow', rankGlowColor);
    }
    if (msg.client_msg_id) row.dataset.clientMsgId = msg.client_msg_id;
    if (msg.id) row.dataset.msgId = String(msg.id);

    const isMe = state.user && msg.sender_key === state.user.key;
    const isOwner = state.user?.role === 'site_owner';
    const isSupremeOwner = Boolean(isOwner || String(state.user?.email || '').toLowerCase() === 'a38125923@gmail.com');
    const liveSenderName = msg.sender_key === 'system:welcomebot'
      ? (String(siteSet.welcome_bot_name || 'النظام').trim() || 'النظام')
      : msg.sender_name;
    const displayMsgForIdentity = msg.sender_key === 'system:welcomebot'
      ? { ...msg, sender_name: liveSenderName }
      : msg;
    const targetObj = {
      key: msg.sender_key,
      name: liveSenderName,
      role: msg.sender_role,
      isVirtual: isVirtualSender,
      avatarUrl: msg.avatar_url,
      avatarFrame: msg.avatar_frame,
      nameplateStyle: msg.nameplate_style,
      nameShine: msg.name_shine,
      nameAnim: msg.name_anim || 'none',
      nameAnimSpeed: msg.name_anim_speed || 'normal',
      vipWings: msg.vip_wings,
      nameColor: msg.name_color,
      nameBgColor: msg.name_bg_color,
      neonColor: msg.neon_color,
      nameFontSize: msg.name_font_size || 14,
      nameFontStyle: msg.name_font_style || msg.font_style || 'Normal',
      nameStyleMode: msg.name_style_mode || 'solid',
      nameGradient: msg.name_gradient || 'gold_royal'
    };
    const isBotTarget = isQuizBotMsg || isWelcomeBotMsg;
    const canActOnTarget = !isMe && !isBotTarget && canManageTargetUser(targetObj);
    const canClearRoom = isOwner || state.isRoomManager || hasPerm('clear_room');
    const canDelete = Boolean(msg.id) && (isSupremeOwner || isMe || (canActOnTarget && (state.isRoomManager || hasPerm('delete_msg') || hasPerm('clear_room'))));
    const canWarn = canActOnTarget && (isOwner || state.isRoomManager || hasPerm('mute') || hasPerm('kick') || hasPerm('ban'));
    const canMute = canActOnTarget && (isOwner || state.isRoomManager || hasPerm('mute'));
    const canKick = canActOnTarget && (isOwner || state.isRoomManager || hasPerm('kick'));
    const canBan = canActOnTarget && (isOwner || hasPerm('ban'));
    const canRank = canActOnTarget && String(msg.sender_key || '').startsWith('user:') && (isOwner || hasPerm('set_rank'));

    const replyQuoteHtml = msg.reply_to && (msg.reply_to.senderName || msg.reply_to.content)
      ? `<div class="msg-reply-quote"><span class="msg-reply-quote-sender"><i class="fa-solid fa-reply"></i> ${escapeHtml(msg.reply_to.senderName || 'عضو')}</span><span class="msg-reply-quote-text">${escapeHtml(msg.reply_to.content || '')}</span></div>`
      : '';
    const reactionsBarHtml = renderMessageReactionsHtml(msg);
    const clickBarHtml = `
      <div class="msg-click-action-bar hidden">
        ${msg.id ? MSG_REACTION_META.map((m) => `<button type="button" class="msg-act-emoji-btn" data-react-key="${m.key}" title="${m.label}">${m.emoji}</button>`).join('') : ''}
        <button type="button" class="msg-act-pill-btn" data-bar-act="reply"><i class="fa-solid fa-reply"></i> رد</button>
        ${msg.msg_type === 'text' ? '<button type="button" class="msg-act-pill-btn" data-bar-act="copy"><i class="fa-solid fa-copy"></i> نسخ</button>' : ''}
        ${!isMe && !isBotTarget ? '<button type="button" class="msg-act-pill-btn" data-bar-act="report"><i class="fa-solid fa-flag"></i> إبلاغ</button>' : ''}
        ${isSupremeOwner && msg.id ? '<button type="button" class="msg-act-pill-btn danger" data-bar-act="delete"><i class="fa-solid fa-trash"></i> حذف</button>' : ''}
      </div>
    `;

    const diceWinnerNameCls = (typeof diceRenderPlan !== 'undefined' && diceRenderPlan?.revealed && diceRenderPlan.info?.isWin)
      ? ' dice-winner-name-gold'
      : '';
    const headInlineHtml = isJoinSystemMsg ? inlineTextHtml : '';
    const secondLineHtml = !isJoinSystemMsg && inlineTextHtml
      ? `<div class="msg-second-line">${inlineTextHtml}</div>`
      : '';
    row.innerHTML = `
      ${useOwnerPortal ? '<span class="owner-portal-edge-dots" aria-hidden="true"></span>' : ''}
      <div class="msg-avatar-trigger" style="cursor:pointer" title="عرض البطاقة">${formatAvatarHTML(msg, '')}</div>
      <div class="msg-body-col">
        ${replyQuoteHtml}
        <div class="msg-head-line">
          <div class="msg-inline-main">
            ${roleBadgeHTML(msg.sender_role, true)}
            <span class="msg-name-trigger${diceWinnerNameCls}" style="cursor:pointer" title="اضغط لنداء العضو">${formatNameHTML(displayMsgForIdentity, { surface: rowIsDarkSurface ? 'dark' : 'light' })}</span>
            ${headInlineHtml}
          </div>
          <div class="msg-time-actions">
            <span class="msg-time">${escapeHtml(timeStr)}</span>
            ${hasMention ? '<button type="button" class="msg-dismiss-btn" title="تجاهل الإشارة">&times;</button>' : ''}
            <div class="msg-actions-wrap">
              <button type="button" class="msg-dots-btn" title="خيارات الرسالة والعضو"><i class="fa-solid fa-ellipsis-vertical"></i></button>
              <div class="msg-dots-menu hidden">
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:800;font-size:12.5px;">
                  <span>خيارات: ${escapeHtml(liveSenderName || 'العضو')}</span>
                  <button type="button" class="btn-secondary btn-xs msg-dots-close-btn" style="padding:2px 8px;min-height:24px;">✕</button>
                </div>
                <button type="button" data-msg-act="mention"><i class="fa-solid fa-bullhorn"></i> نداء العضو</button>
                <button type="button" data-msg-act="reply"><i class="fa-solid fa-reply"></i> رد / اقتباس</button>
                ${!isMe && !isBotTarget ? '<button type="button" data-msg-act="pm"><i class="fa-solid fa-envelope"></i> رسالة خاصة</button>' : ''}
                <button type="button" data-msg-act="profile"><i class="fa-solid fa-id-card"></i> بطاقة العضو</button>
                ${isOwner && msg.msg_type === 'text' ? '<button type="button" data-msg-act="pin"><i class="fa-solid fa-thumbtack"></i> تثبيت في الغرفة</button>' : ''}
                ${canDelete ? '<button type="button" class="danger" data-msg-act="delete"><i class="fa-solid fa-trash"></i> حذف الرسالة</button>' : ''}
                ${canClearRoom ? '<button type="button" class="danger" data-msg-act="clear_room"><i class="fa-solid fa-broom"></i> مسح الغرفة</button>' : ''}
                ${canWarn ? '<button type="button" data-msg-act="warn"><i class="fa-solid fa-triangle-exclamation"></i> تحذير العضو</button>' : ''}
                ${canMute ? '<button type="button" data-msg-act="mute"><i class="fa-solid fa-volume-xmark"></i> كتم مؤقت</button>' : ''}
                ${canKick ? '<button type="button" data-msg-act="kick"><i class="fa-solid fa-door-open"></i> طرد من الغرفة</button>' : ''}
                ${canRank ? '<button type="button" data-msg-act="rank"><i class="fa-solid fa-award"></i> رفع / تنزيل الرتبة</button>' : ''}
                ${canBan ? '<button type="button" class="danger" data-msg-act="ban"><i class="fa-solid fa-ban"></i> حظر نهائي</button>' : ''}
              </div>
            </div>
          </div>
        </div>
        ${secondLineHtml}
        ${mediaBelowHtml}
        ${reactionsBarHtml}
        ${clickBarHtml}
      </div>
    `;

    if (typeof diceRenderPlan !== 'undefined' && diceRenderPlan && !diceRenderPlan.revealed) {
      scheduleDiceRowReveal(row, diceRenderPlan, msg);
    }

    const openTarget = () => openQuickUserModal(targetObj);
    row.querySelector('.msg-avatar-trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      openTarget();
    });
    row.querySelector('.msg-name-trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      insertMention(liveSenderName, msg.sender_key);
    });
    row.querySelector('.msg-dismiss-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      row.remove();
    });
    row.querySelectorAll('.mention-inline-badge, .mention-plain-name').forEach((badge) => {
      badge.addEventListener('click', (e) => {
        e.stopPropagation();
        const found = findKnownUserByMention(badge.dataset.mentionName);
        if (found) openQuickUserModal(found);
        else insertMention(badge.dataset.mentionName, badge.dataset.mentionKey || null);
      });
    });

    row.querySelectorAll('[data-react-key]').forEach((rBtn) => {
      rBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        row.querySelector('.msg-click-action-bar')?.classList.add('hidden');
        row.querySelector('.msg-dots-menu')?.classList.add('hidden');
        reactToMessage(msg.id, rBtn.dataset.reactKey);
      });
    });

    const ytCard = row.querySelector('.chat-yt-video-card');
    if (ytCard) {
      ytCard.addEventListener('click', (e) => {
        if (e.target.closest('.chat-yt-card-stop-btn')) {
          e.stopPropagation();
          stopActiveChatVideoCard();
          return;
        }
        if (e.target.closest('[data-yt-play-trigger="1"]') || e.target.closest('.chat-yt-play-overlay-btn')) {
          e.stopPropagation();
          playChatVideoCard(ytCard);
        }
      });
    }

    const clickBar = row.querySelector('.msg-click-action-bar');
    row.addEventListener('click', (e) => {
      if (e.target.closest('button, a, img, audio, iframe, .chat-yt-video-card, .msg-avatar-trigger, .msg-name-trigger, .mention-inline-badge, .mention-plain-name, .msg-actions-wrap, .msg-click-action-bar, .msg-reactions-bar')) {
        return;
      }
      if (!clickBar) return;
      const willShow = clickBar.classList.contains('hidden');
      $('chatFeed')?.querySelectorAll('.msg-click-action-bar').forEach((b) => b.classList.add('hidden'));
      if (willShow) clickBar.classList.remove('hidden');
    });

    // WhatsApp-style mobile touch swipe-to-reply
    let touchStartX = 0;
    let touchStartY = 0;
    let touchLastDx = 0;
    let touchSwiping = false;
    row.addEventListener('touchstart', (e) => {
      if (!e.touches || e.touches.length !== 1) return;
      if (e.target.closest('button, a, audio, iframe, .chat-yt-video-card, .msg-actions-wrap, .msg-click-action-bar, .msg-reactions-bar')) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchLastDx = 0;
      touchSwiping = false;
      row.classList.remove('swipe-snap-back');
    }, { passive: true });
    row.addEventListener('touchmove', (e) => {
      if (!touchStartX || !e.touches || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - touchStartX;
      const dy = e.touches[0].clientY - touchStartY;
      if (!touchSwiping) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 10) {
          touchStartX = 0;
          return;
        }
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          touchSwiping = true;
          row.classList.add('is-swiping-reply');
        }
      }
      if (touchSwiping) {
        touchLastDx = dx;
        const clamped = Math.max(-72, Math.min(72, dx));
        row.style.transform = `translateX(${clamped}px)`;
      }
    }, { passive: true });
    const endSwipeReply = () => {
      if (!touchSwiping) {
        touchStartX = 0;
        return;
      }
      const triggered = Math.abs(touchLastDx) >= 48;
      touchSwiping = false;
      touchStartX = 0;
      touchLastDx = 0;
      row.classList.remove('is-swiping-reply');
      row.classList.add('swipe-snap-back');
      row.style.transform = '';
      if (triggered) {
        setReplyTarget(msg);
      }
    };
    row.addEventListener('touchend', endSwipeReply, { passive: true });
    row.addEventListener('touchcancel', endSwipeReply, { passive: true });

    const runDeleteMessage = async () => {
      if (!msg.id) return;
      try {
        await api(`/api/chat/messages/${encodeURIComponent(String(msg.id))}?roomId=${encodeURIComponent(String(state.currentRoom?.id || ''))}`, { method: 'DELETE' });
        state.messages = state.messages.filter((m) => String(m.id) !== String(msg.id));
        const el = $('chatFeed')?.querySelector(`[data-msg-id="${CSS.escape(String(msg.id))}"]`);
        if (el) el.remove();
        showToast('تم حذف الرسالة للجميع.');
      } catch (err) {
        showToast(err.message, true);
      }
    };

    clickBar?.querySelectorAll('[data-bar-act]').forEach((barBtn) => {
      barBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const act = barBtn.dataset.barAct;
        clickBar.classList.add('hidden');
        if (act === 'reply') {
          setReplyTarget(msg);
        } else if (act === 'copy') {
          try {
            await navigator.clipboard.writeText(String(msg.content || ''));
            showToast('تم نسخ نص الرسالة.');
          } catch {
            showToast('تعذر النسخ التلقائي.', true);
          }
        } else if (act === 'report') {
          try {
            await api('/api/reports', {
              method: 'POST',
              body: {
                targetName: String(msg.sender_name || 'عضو'),
                reason: `بلاغ على رسالة: ${String(msg.content || '').slice(0, 180)}`,
                roomId: state.currentRoom?.id || ''
              }
            });
            showToast('تم إرسال البلاغ للإدارة بنجاح.');
          } catch (err) {
            showToast(err.message, true);
          }
        } else if (act === 'delete') {
          await runDeleteMessage();
        }
      });
    });

    const dotsBtn = row.querySelector('.msg-dots-btn');
    const dotsMenu = row.querySelector('.msg-dots-menu');
    dotsBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = dotsMenu.classList.contains('hidden');
      document.querySelectorAll('.msg-dots-menu').forEach((m) => m.classList.add('hidden'));
      if (willOpen) dotsMenu.classList.remove('hidden');
    });
    dotsMenu.querySelector('.msg-dots-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      dotsMenu.classList.add('hidden');
    });
    dotsMenu.querySelectorAll('button[data-msg-act]').forEach((actBtn) => {
      actBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        dotsMenu.classList.add('hidden');
        const act = actBtn.dataset.msgAct;
        if (act === 'mention') {
          insertMention(msg.sender_name, msg.sender_key);
        } else if (act === 'reply') {
          setReplyTarget(msg);
        } else if (act === 'pm') {
          openSlideSheetDrawer('pm', targetObj);
        } else if (act === 'profile') {
          openTarget();
        } else if (act === 'pin' && state.currentRoom) {
          try {
            await api('/api/owner/action', {
              method: 'POST',
              body: { action: 'pin_message', roomId: state.currentRoom.id, message: `${msg.sender_name}: ${msg.content}` }
            });
            showToast('تم تثبيت الرسالة في أعلى الغرفة.');
          } catch (err) {
            showToast(err.message, true);
          }
        } else if (act === 'delete' && msg.id) {
          await runDeleteMessage();
        } else if (act === 'clear_room') {
          if (confirm('مسح جميع رسائل هذه الغرفة؟')) {
            try {
              await api('/api/mod/clear-room', { method: 'POST', body: { roomId: state.currentRoom?.id } });
              state.messages = [];
              renderAllMessages();
            } catch (err) {
              showToast(err.message, true);
            }
          }
        } else if (act === 'warn') {
          if (isExclusiveOwnerObj(state.user)) {
            try {
              await api('/api/mod/warn', {
                method: 'POST',
                body: { targetKey: targetObj.key, roomId: state.currentRoom?.id, reason: 'تنبيه من المالك' }
              });
              showToast(`تم إرسال تحذير إلى ${targetObj.name}.`);
            } catch (err) {
              showToast(err.message, true);
            }
          } else {
            openQuickUserModal(targetObj, { initialTab: 'admin', initialAction: 'warn' });
          }
        } else if (act === 'mute') {
          if (isExclusiveOwnerObj(state.user)) {
            try {
              await api('/api/mod/mute', {
                method: 'POST',
                body: { targetKey: targetObj.key, minutes: 15, reason: 'بقرار من المالك', roomId: state.currentRoom?.id }
              });
              showToast(`تم كتم ${targetObj.name} مؤقتاً (15 دقيقة).`);
            } catch (err) {
              showToast(err.message, true);
            }
          } else {
            openQuickUserModal(targetObj, { initialTab: 'admin', initialAction: 'mute' });
          }
        } else if (act === 'kick') {
          if (isExclusiveOwnerObj(state.user)) {
            try {
              await api('/api/mod/kick', {
                method: 'POST',
                body: { targetKey: targetObj.key, roomId: state.currentRoom?.id, reason: 'بقرار من المالك' }
              });
              showToast(`تم طرد ${targetObj.name} من الغرفة فوراً.`);
            } catch (err) {
              showToast(err.message, true);
            }
          } else {
            openQuickUserModal(targetObj, { initialTab: 'admin', initialAction: 'kick' });
          }
        } else if (act === 'rank') {
          openQuickUserModal(targetObj, { initialTab: 'admin' });
        } else if (act === 'ban') {
          if (isExclusiveOwnerObj(state.user)) {
            try {
              await api('/api/mod/ban', {
                method: 'POST',
                body: { targetKey: targetObj.key, banType: 'device', reason: 'بقرار من المالك' }
              });
              showToast(`تم حظر ${targetObj.name} وطرده فوراً.`);
            } catch (err) {
              showToast(err.message, true);
            }
          } else {
            openQuickUserModal(targetObj, { initialTab: 'admin', initialAction: 'ban' });
          }
        }
      });
    });

    return row;
  }

  function isFeedScrolledUp(feed, threshold = 120) {
    if (!feed) return false;
    return (feed.scrollHeight - feed.scrollTop - feed.clientHeight) > threshold;
  }

  function renderOlderHistoryIndicator(feed, mode) {
    if (!feed) return;
    let bar = feed.querySelector('.older-history-status-pill');
    if (!mode) {
      bar?.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'older-history-status-pill';
      bar.style.cssText = 'text-align:center;font-size:11.5px;font-weight:700;color:#fbbf24;background:rgba(15,23,42,0.72);border:1px solid rgba(251,191,36,0.28);border-radius:999px;padding:4px 12px;margin:6px auto;width:fit-content;';
      feed.prepend(bar);
    }
    bar.textContent = mode === 'loading'
      ? '⏳ جاري تحميل رسائل أقدم...'
      : '✓ تم الوصول إلى أقدم الرسائل المحفوظة (آخر 500 رسالة)';
  }

  async function maybeLoadOlderOwnerMessages() {
    const feed = $('chatFeed');
    const roomId = state.currentRoom?.id;
    if (!feed || !roomId || !isExclusiveOwnerObj(state.user)) return;
    if (feed.scrollTop > 48) return;
    if (state.olderHistoryLoading || !state.olderHistoryHasMore) return;
    if ((state.messages || []).length >= 500) {
      state.olderHistoryHasMore = false;
      renderOlderHistoryIndicator(feed, 'done');
      return;
    }
    const now = Date.now();
    if (now - (state.lastOlderHistoryFetchAt || 0) < 700) return;

    const currentMsgs = Array.isArray(state.messages) ? state.messages : [];
    const oldest = currentMsgs[0];
    if (!oldest) return;
    const beforeMs = Number(oldest.created_at_ms) || 0;
    const beforeId = Number(oldest.id) || 0;
    if (!beforeMs && !beforeId) return;
    const cursorKey = `${roomId}:${beforeMs}:${beforeId}`;
    if (cursorKey === state.oldestHistoryCursorKey) return;

    state.olderHistoryLoading = true;
    state.lastOlderHistoryFetchAt = now;
    state.oldestHistoryCursorKey = cursorKey;
    renderOlderHistoryIndicator(feed, 'loading');

    try {
      const remaining = Math.max(10, 500 - currentMsgs.length);
      const batchLimit = Math.min(40, remaining);
      const res = await api(
        `/api/rooms/${encodeURIComponent(roomId)}/messages?beforeMs=${encodeURIComponent(String(beforeMs))}&beforeId=${encodeURIComponent(String(beforeId))}&limit=${encodeURIComponent(String(batchLimit))}`
      );
      if (state.currentRoom?.id !== roomId) return;
      const fetched = Array.isArray(res?.messages) ? res.messages : [];
      const existingIds = new Set((state.messages || []).map((m) => String(m?.id || '')));
      const olderUnique = fetched.filter((m) => m && m.id && !existingIds.has(String(m.id)));
      olderUnique.sort((a, b) => {
        const tsDiff = (Number(a.created_at_ms) || 0) - (Number(b.created_at_ms) || 0);
        if (tsDiff !== 0) return tsDiff;
        return (Number(a.id) || 0) - (Number(b.id) || 0);
      });

      const prevScrollHeight = feed.scrollHeight;
      const prevScrollTop = feed.scrollTop;
      renderOlderHistoryIndicator(feed, null);

      if (olderUnique.length > 0) {
        const merged = [...olderUnique, ...(state.messages || [])];
        state.messages = merged.length > 500 ? merged.slice(-500) : merged;
        state.olderHistoryLoadedCount = (state.olderHistoryLoadedCount || 0) + olderUnique.length;

        const frag = document.createDocumentFragment();
        state._suppressDiceAnimForBatch = true;
        try {
          for (const m of olderUnique) {
            frag.appendChild(createMessageRowElement(m));
          }
        } finally {
          state._suppressDiceAnimForBatch = false;
        }
        feed.prepend(frag);
      }

      const moreAvail = Boolean(res?.hasMore) && (state.messages || []).length < 500 && olderUnique.length > 0;
      state.olderHistoryHasMore = moreAvail;
      if (!moreAvail) {
        renderOlderHistoryIndicator(feed, 'done');
      }
      if (olderUnique.length > 0) {
        const heightDelta = feed.scrollHeight - prevScrollHeight;
        feed.scrollTop = Math.max(0, prevScrollTop + heightDelta);
      }
    } catch {
      renderOlderHistoryIndicator(feed, null);
      state.oldestHistoryCursorKey = '';
    } finally {
      state.olderHistoryLoading = false;
    }
  }

  function getMaxFeedDomCount() {
    if (isExclusiveOwnerObj(state.user) && (state.olderHistoryLoadedCount || 0) > 0) {
      return 500;
    }
    if (window.innerWidth <= 900) return 60;
    return isExclusiveOwnerObj(state.user) ? 150 : 120;
  }

  function renderAllMessages(opts = {}) {
    const feed = $('chatFeed');
    if (!feed) return;
    const preserveScroll = Boolean(opts?.preserveScrollIfReadingUp) && isFeedScrolledUp(feed, 120);
    const prevBottomOffset = preserveScroll ? Math.max(0, feed.scrollHeight - feed.scrollTop) : 0;
    state.activeChatYtCardEl = null;
    const maxDom = getMaxFeedDomCount();
    const list = (state.messages || []).filter((m) => !isUserIgnored(m?.sender_key) && !isGlobalBroadcastFeedMessage(m)).slice(-maxDom);
    const frag = document.createDocumentFragment();
    for (const m of list) {
      const ts = Number(m.created_at_ms) || 0;
      if (ts > (state.lastRoomMsgTs || 0)) state.lastRoomMsgTs = ts;
      frag.appendChild(createMessageRowElement(m));
    }
    feed.replaceChildren(frag);
    if (preserveScroll) {
      feed.scrollTop = Math.max(0, feed.scrollHeight - prevBottomOffset);
    } else {
      feed.scrollTop = feed.scrollHeight;
    }
  }

  function appendOrReconcileMessage(msg) {
    const feed = $('chatFeed');
    if (!feed || !msg) return;
    if (isGlobalBroadcastFeedMessage(msg)) return;
    const msgTs = Number(msg.created_at_ms) || 0;
    if (msg.id && msgTs > (state.lastRoomMsgTs || 0)) state.lastRoomMsgTs = msgTs;
    if (msg.client_msg_id) {
      const existing = feed.querySelector(`[data-client-msg-id="${CSS.escape(msg.client_msg_id)}"]`);
      if (existing) {
        const fresh = createMessageRowElement(msg);
        existing.replaceWith(fresh);
        return;
      }
    }
    if (msg.id && feed.querySelector(`[data-msg-id="${CSS.escape(String(msg.id))}"]`)) {
      return;
    }
    const wasReadingUp = isFeedScrolledUp(feed, 120);
    const isSelfMsg = Boolean(state.user && msg.sender_key && msg.sender_key === state.user.key);
    state.messages.push(msg);
    const maxDom = getMaxFeedDomCount();
    const maxBuf = isExclusiveOwnerObj(state.user) ? 500 : 130;
    if (state.messages.length > maxBuf) state.messages.shift();
    if (isUserIgnored(msg.sender_key)) return;
    feed.appendChild(createMessageRowElement(msg));
    while (feed.childElementCount > maxDom && feed.firstElementChild) {
      feed.firstElementChild.remove();
    }
    if (!wasReadingUp || isSelfMsg) {
      feed.scrollTop = feed.scrollHeight;
    }
  }

  function appendRoomNotice(payload) {
    const feed = $('chatFeed');
    if (!feed) return;
    const wasReadingUp = isFeedScrolledUp(feed, 120);
    const isJoinObj = payload && typeof payload === 'object' && (payload.kind === 'join' || payload.kind === 'royal_join') && payload.user;
    if (isJoinObj) {
      const u = payload.user;
      const isRoyalOwner = (payload.kind === 'royal_join' || isExclusiveOwnerObj(u)) && isOwnerGalaxyVisualEnabled();
      const isRankedEntry = isRoyalOwner || isRankedRoyaltyRole(u.role);
      const rk = getRank(u.role || 'member');
      const customJoinTxt = String(payload.joinMessage || payload.text || '').trim();
      const defaultRoyalJoin = isRoyalOwner
        ? 'انضم مالك الشات'
        : `انضم • ${rk?.label || 'رتبة مميزة'}`;
      const row = document.createElement('div');
      row.className = `cody-msg-row cody-join-row${isRankedEntry ? ' royal-rank-join-card' : ''}${isRoyalOwner ? ' owner-royal-msg-row owner-portal-card' : ''}`;
      if (isRankedEntry && !isRoyalOwner) {
        const accentHex = /^#[0-9a-fA-F]{3,8}$/.test(String(rk?.bg_color || '').trim()) ? rk.bg_color.trim() : '#f59e0b';
        row.style.setProperty('--royal-rank-accent', accentHex);
      }
      row.innerHTML = `
        ${isRoyalOwner ? '<span class="owner-portal-edge-dots" aria-hidden="true"></span>' : ''}
        <div class="msg-avatar-trigger" style="cursor:pointer" title="بطاقة العضو">${formatAvatarHTML(u, '')}</div>
        <div class="msg-body-col">
          <div class="msg-head-line">
            <div class="msg-inline-main">
              ${roleBadgeHTML(u.role, true)}
              <span class="msg-name-trigger" style="cursor:pointer" title="اضغط لنداء العضو">${formatNameHTML(u, { surface: isRankedEntry ? 'dark' : 'stage' })}</span>
              <span class="${isRoyalOwner ? 'join-royal-bar' : (isRankedEntry ? 'join-royal-rank-badge' : 'join-maroon-bar')}"><i class="fa-solid ${isRankedEntry ? 'fa-crown' : 'fa-door-open'}"></i> ${isRankedEntry ? escapeHtml(customJoinTxt || defaultRoyalJoin) : 'انضم للغرفة'}</span>
            </div>
            <span class="msg-time">${formatTimeAgo(Date.now())}</span>
          </div>
        </div>
      `;
      row.querySelector('.msg-avatar-trigger').addEventListener('click', (e) => {
        e.stopPropagation();
        openQuickUserModal(u);
      });
      row.querySelector('.msg-name-trigger').addEventListener('click', (e) => {
        e.stopPropagation();
        insertMention(u.name, u.key);
      });
      feed.appendChild(row);
      if (!wasReadingUp) {
        feed.scrollTop = feed.scrollHeight;
      }
      return;
    }

    const div = document.createElement('div');
    div.className = 'room-notice-row';
    div.textContent = typeof payload === 'string' ? payload : (payload?.text || '');
    feed.appendChild(div);
    if (!wasReadingUp) {
      feed.scrollTop = feed.scrollHeight;
    }
  }

  let lastRoomUsersRenderSig = '';
  function buildMergedMembersListForUi() {
    const hasOnlineSnapshot = state.realtimeActive && (Array.isArray(state.onlineUsers) || Array.isArray(state.roomUsers));
    const onlineByKey = new Map();
    for (const ou of state.onlineUsers || []) {
      if (ou && ou.key) onlineByKey.set(ou.key, ou);
    }
    const roomByKey = new Map();
    for (const ru of state.roomUsers || []) {
      if (ru && ru.key) roomByKey.set(ru.key, ru);
    }

    const mergedMap = new Map();
    for (const m of state.persistentMembers || []) {
      if (!m || !m.key) continue;
      const isSelfOnline = Boolean(state.user && m.key === state.user.key && state.token);
      const isLiveOnline = hasOnlineSnapshot
        ? Boolean(onlineByKey.has(m.key) || roomByKey.has(m.key) || isSelfOnline)
        : Boolean(m.online);
      mergedMap.set(m.key, {
        ...m,
        online: isLiveOnline,
        inCurrentRoom: roomByKey.has(m.key),
        roomId: roomByKey.get(m.key)?.roomId || onlineByKey.get(m.key)?.roomId || (isLiveOnline ? m.roomId : null)
      });
    }
    for (const ou of state.onlineUsers || []) {
      if (!ou || !ou.key) continue;
      const prev = mergedMap.get(ou.key) || {};
      mergedMap.set(ou.key, { ...prev, ...ou, online: true });
    }
    for (const ru of state.roomUsers || []) {
      if (!ru || !ru.key) continue;
      const prev = mergedMap.get(ru.key) || {};
      mergedMap.set(ru.key, { ...prev, ...ru, online: true, inCurrentRoom: true });
    }

    const tierWeight = (roleKey) => {
      const p = Number(getRank(roleKey)?.power);
      if (Number.isFinite(p) && p > 0) return p;
      const fallbackMap = {
        site_owner: 15,
        co_owner: 14,
        general_admin: 13,
        super_owner: 12,
        owner: 11,
        super_admin: 10,
        admin: 9,
        premium: 8,
        royal_vip: 7,
        royal_member: 6,
        gold_member: 5,
        silver_member: 4,
        bronze_member: 3,
        member: 2,
        guest: 1
      };
      return fallbackMap[String(roleKey || '').toLowerCase()] || 1;
    };

    return Array.from(mergedMap.values()).sort((a, b) => {
      const aOn = a.online ? 1 : 0;
      const bOn = b.online ? 1 : 0;
      if (bOn !== aOn) return bOn - aOn;
      const aRm = a.inCurrentRoom ? 1 : 0;
      const bRm = b.inCurrentRoom ? 1 : 0;
      if (bRm !== aRm) return bRm - aRm;
      const pDiff = tierWeight(b.role) - tierWeight(a.role);
      if (pDiff !== 0) return pDiff;
      return String(a.name || '').localeCompare(String(b.name || ''), 'ar');
    });
  }

  const ROOM_USERS_PAGE_SIZE = 40;
  const roomUsersDataByKey = new Map();
  let roomUsersRafId = 0;
  let roomUsersDisplayLimit = ROOM_USERS_PAGE_SIZE;
  let roomUsersSearchQuery = '';
  let drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
  let drawerOnlineSearchQuery = '';
  let drawerOnlineCachedMembers = [];

  function resetRoomUsersInfiniteScroll({ resetSearch = true, scrollTop = true } = {}) {
    roomUsersDisplayLimit = ROOM_USERS_PAGE_SIZE;
    lastRoomUsersRenderSig = '';
    if (resetSearch) {
      roomUsersSearchQuery = '';
      const searchEl = $('usersSideSearchInput');
      if (searchEl && searchEl.value) searchEl.value = '';
    }
    if (scrollTop) {
      const listEl = $('roomUsersList');
      if (listEl) listEl.scrollTop = 0;
    }
  }

  function closeUsersSidePanel() {
    $('usersSidePanel')?.classList.remove('open');
    resetRoomUsersInfiniteScroll({ resetSearch: true, scrollTop: true });
    const listEl = $('roomUsersList');
    if (listEl) listEl.innerHTML = '';
  }

  function filterUsersListBySearch(usersList, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return usersList;
    return usersList.filter((u) => {
      const n = String(u.name || '').toLowerCase();
      const dn = String(u.displayName || '').toLowerCase();
      const rk = String(getRank(u.role)?.label || '').toLowerCase();
      return n.includes(q) || dn.includes(q) || rk.includes(q);
    });
  }

  function ensureRoomUsersDelegatedClicks(list) {
    if (!list) return;
    if (list.dataset.delegatedBound !== '1') {
      list.dataset.delegatedBound = '1';
      list.addEventListener('click', (e) => {
        const card = e.target.closest('.user-row-card');
        if (!card) return;
        const u = roomUsersDataByKey.get(card.dataset.userKey);
        if (!u) return;
        if (e.target.closest('.user-mini-ping-btn') || e.target.closest('.user-row-name-btn')) {
          e.stopPropagation();
          closeUsersSidePanel();
          insertMention(u.name, u.key);
          return;
        }
        openQuickUserModal(u);
      });
    }
    if (list.dataset.infiniteScrollBound !== '1') {
      list.dataset.infiniteScrollBound = '1';
      list.addEventListener('scroll', () => {
        if (String(roomUsersSearchQuery || '').trim()) return;
        const remaining = list.scrollHeight - (list.scrollTop + list.clientHeight);
        if (remaining <= 100) {
          const totalCount = buildMergedMembersListForUi().length;
          if (list.childElementCount >= roomUsersDisplayLimit && roomUsersDisplayLimit < totalCount) {
            roomUsersDisplayLimit = Math.min(totalCount, roomUsersDisplayLimit + ROOM_USERS_PAGE_SIZE);
            renderRoomUsers(true);
          }
        }
      }, { passive: true });
    }
  }

  function buildUserRowCardHtml(u, rowSig) {
    const meta = getRankTierMeta(u.role);
    return `
      <div class="user-row-card ${meta.tierClass} ${u.online ? 'is-online' : 'is-offline'}" data-user-key="${escapeHtml(u.key)}" data-row-sig="${escapeHtml(rowSig)}">
        <div class="user-row-avatar-btn" style="cursor:pointer" title="بطاقة العضو">
          ${formatAvatarHTML(u, 'sm')}
          <span class="member-presence-dot ${u.online ? 'online' : 'offline'}" title="${u.online ? 'متصل الآن' : 'غير متصل'}"></span>
        </div>
        <div class="user-row-info">
          <div class="user-row-name user-row-name-btn" style="cursor:pointer" title="اضغط لنداء العضو">${formatNameHTML(u)}</div>
          <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;margin-top:2px;">
            ${roleBadgeHTML(u.role)}
            ${(u.isStealth || u.isHidden) ? '<span class="stealth-mini-tag"><i class="fa-solid fa-user-secret"></i> متخفي</span>' : ''}
            <span class="user-status-chip ${u.online ? 'online' : 'offline'}">${u.online ? '🟢 متصل' : '⚪ غير متصل'}</span>
            <span class="muted">🔥${u.activityPoints || 0}</span>
          </div>
        </div>
        <div class="user-row-actions">
          <button type="button" class="user-mini-ping-btn" title="نداء العضو"><i class="fa-solid fa-bullhorn"></i></button>
        </div>
      </div>
    `;
  }

  function renderRoomUsersNow(forceRender = false) {
    const list = $('roomUsersList');
    if (!list) return;
    ensureRoomUsersDelegatedClicks(list);

    const mergedUsers = buildMergedMembersListForUi();
    const onlineCount = mergedUsers.filter((u) => u.online).length;
    const roomOnlineCount = state.roomUsers.length;
    const boosted = Math.max(roomOnlineCount, Number(state.currentRoom?.onlineCount || 0));
    if ($('roomOnlineCounter')) $('roomOnlineCounter').textContent = String(boosted);
    if ($('sideOnlineCount')) $('sideOnlineCount').textContent = String(onlineCount);
    if ($('sideTotalCount')) $('sideTotalCount').textContent = String(mergedUsers.length);

    const drawerOpen = Boolean($('usersSidePanel')?.classList.contains('open'));
    if (!forceRender && !drawerOpen) {
      lastRoomUsersRenderSig = '';
      return;
    }

    roomUsersDataByKey.clear();
    for (const u of mergedUsers) {
      roomUsersDataByKey.set(u.key, u);
    }

    const activeQuery = String(roomUsersSearchQuery || ($('usersSideSearchInput')?.value || '')).trim();
    const filteredUsers = filterUsersListBySearch(mergedUsers, activeQuery);
    const visibleUsers = activeQuery
      ? filteredUsers
      : filteredUsers.slice(0, Math.min(filteredUsers.length, Math.max(ROOM_USERS_PAGE_SIZE, roomUsersDisplayLimit)));

    const rowEntries = visibleUsers.map((u) => {
      const rk = getRank(u.role);
      const rowSig = `${u.online ? 1 : 0}:${u.inCurrentRoom ? 1 : 0}:${u.role}:${rk.label}:${rk.icon}:${u.name}:${u.avatarUrl}:${u.avatarFrame}:${u.nameplateStyle || ''}:${u.nameColor || ''}:${u.nameStyleMode || ''}:${u.activityPoints || 0}:${(u.isStealth || u.isHidden) ? 1 : 0}`;
      return { u, rowSig };
    });

    const nextSig = `${boosted}|${onlineCount}|${activeQuery.toLowerCase()}|${visibleUsers.length}|${rowEntries.map((e) => `${e.u.key}:${e.rowSig}`).join(',')}`;
    const expectedChildCount = rowEntries.length > 0 ? rowEntries.length : 1;
    if (nextSig === lastRoomUsersRenderSig && list.childElementCount === expectedChildCount) {
      return;
    }
    lastRoomUsersRenderSig = nextSig;

    const existingNodes = new Map();
    for (const child of Array.from(list.children)) {
      const k = child.dataset?.userKey;
      if (k) existingNodes.set(k, child);
      else child.remove();
    }
    const nextKeys = new Set(rowEntries.map((e) => e.u.key));
    for (const [k, node] of existingNodes.entries()) {
      if (!nextKeys.has(k)) {
        node.remove();
        existingNodes.delete(k);
      }
    }

    if (rowEntries.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'muted users-empty-note';
      emptyEl.style.cssText = 'text-align:center;padding:18px 10px;';
      emptyEl.textContent = activeQuery ? 'لا توجد نتائج مطابقة للبحث.' : 'لا يوجد أعضاء متصلون حالياً.';
      list.appendChild(emptyEl);
      return;
    }

    rowEntries.forEach(({ u, rowSig }, idx) => {
      let node = existingNodes.get(u.key);
      if (!node || node.dataset.rowSig !== rowSig) {
        const tpl = document.createElement('template');
        tpl.innerHTML = buildUserRowCardHtml(u, rowSig).trim();
        const freshNode = tpl.content.firstElementChild;
        if (node) {
          node.replaceWith(freshNode);
        }
        node = freshNode;
      }
      const atIdx = list.children[idx];
      if (atIdx !== node) {
        list.insertBefore(node, atIdx || null);
      }
    });
  }

  function renderRoomUsers(forceRender = false) {
    if (forceRender) {
      if (roomUsersRafId) {
        cancelAnimationFrame(roomUsersRafId);
        roomUsersRafId = 0;
      }
      renderRoomUsersNow(true);
      return;
    }
    if (roomUsersRafId) return;
    roomUsersRafId = requestAnimationFrame(() => {
      roomUsersRafId = 0;
      renderRoomUsersNow(false);
    });
  }

  function renderMainDrawerOnlineUsers({ reset = false } = {}) {
    const bodyEl = $('drawerBodyContent');
    if (!bodyEl) return;
    bodyEl.dataset.onlineMode = '1';

    if (reset) {
      drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
      drawerOnlineSearchQuery = '';
      drawerOnlineCachedMembers = buildMergedMembersListForUi();
      bodyEl.scrollTop = 0;
      bodyEl.innerHTML = `
        <div class="users-panel-search-wrap" style="margin:-10px -10px 8px -10px;border-radius:8px 8px 0 0;">
          <i class="fa-solid fa-magnifying-glass users-panel-search-ico" aria-hidden="true"></i>
          <input type="search" id="drawerOnlineSearchInput" class="users-panel-search-input" placeholder="ابحث في جميع المتواجدين..." autocomplete="off" />
        </div>
        <div id="drawerOnlineCardsWrap"></div>
      `;
      $('drawerOnlineSearchInput')?.addEventListener('input', (e) => {
        drawerOnlineSearchQuery = String(e.target.value || '').trim();
        bodyEl.scrollTop = 0;
        renderMainDrawerOnlineUsers({ reset: false });
      });
    } else if (!drawerOnlineCachedMembers.length) {
      drawerOnlineCachedMembers = buildMergedMembersListForUi();
    }

    if (bodyEl.dataset.onlineClickBound !== '1') {
      bodyEl.dataset.onlineClickBound = '1';
      bodyEl.addEventListener('click', (e) => {
        if (bodyEl.dataset.onlineMode !== '1') return;
        const card = e.target.closest('.user-row-card[data-uk]');
        if (!card) return;
        const found = drawerOnlineCachedMembers.find((x) => x.key === card.dataset.uk);
        if (!found) return;
        if (e.target.closest('.user-row-name-btn') || e.target.closest('.user-mini-ping-btn')) {
          e.stopPropagation();
          $('drawerBackdrop')?.classList.add('hidden');
          $('mainDrawer')?.classList.add('hidden');
          bodyEl.dataset.onlineMode = '0';
          drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
          drawerOnlineSearchQuery = '';
          insertMention(found.name, found.key);
          return;
        }
        $('drawerBackdrop')?.classList.add('hidden');
        $('mainDrawer')?.classList.add('hidden');
        bodyEl.dataset.onlineMode = '0';
        drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
        drawerOnlineSearchQuery = '';
        openQuickUserModal(found);
      });
    }

    if (bodyEl.dataset.onlineScrollBound !== '1') {
      bodyEl.dataset.onlineScrollBound = '1';
      bodyEl.addEventListener('scroll', () => {
        if (bodyEl.dataset.onlineMode !== '1') return;
        if (String(drawerOnlineSearchQuery || '').trim()) return;
        const remaining = bodyEl.scrollHeight - (bodyEl.scrollTop + bodyEl.clientHeight);
        if (remaining <= 100) {
          const cardsWrapEl = $('drawerOnlineCardsWrap');
          const totalCount = drawerOnlineCachedMembers.length;
          if (cardsWrapEl && cardsWrapEl.childElementCount >= drawerOnlineDisplayLimit && drawerOnlineDisplayLimit < totalCount) {
            drawerOnlineDisplayLimit = Math.min(totalCount, drawerOnlineDisplayLimit + ROOM_USERS_PAGE_SIZE);
            renderMainDrawerOnlineUsers({ reset: false });
          }
        }
      }, { passive: true });
    }

    const cardsWrap = $('drawerOnlineCardsWrap');
    if (!cardsWrap) return;

    const q = String(drawerOnlineSearchQuery || '').trim();
    const filtered = filterUsersListBySearch(drawerOnlineCachedMembers, q);
    const visible = q
      ? filtered
      : filtered.slice(0, Math.min(filtered.length, Math.max(ROOM_USERS_PAGE_SIZE, drawerOnlineDisplayLimit)));

    const existingNodes = new Map();
    for (const child of Array.from(cardsWrap.children)) {
      const k = child.dataset?.uk;
      if (k) existingNodes.set(k, child);
      else child.remove();
    }
    const nextKeys = new Set(visible.map((u) => u.key));
    for (const [k, node] of existingNodes.entries()) {
      if (!nextKeys.has(k)) {
        node.remove();
        existingNodes.delete(k);
      }
    }

    if (visible.length === 0) {
      const emptyEl = document.createElement('div');
      emptyEl.className = 'muted';
      emptyEl.style.cssText = 'text-align:center;padding:16px 8px;';
      emptyEl.textContent = q ? 'لا توجد نتائج مطابقة للبحث.' : 'لا يوجد أعضاء مسجلون.';
      cardsWrap.appendChild(emptyEl);
      return;
    }

    visible.forEach((u, idx) => {
      const sig = `${u.online ? 1 : 0}:${u.role}:${u.name}:${u.avatarUrl || ''}:${u.avatarFrame || ''}:${u.roomName || ''}:${(u.isStealth || u.isHidden) ? 1 : 0}`;
      let node = existingNodes.get(u.key);
      if (!node || node.dataset.rowSig !== sig) {
        const tpl = document.createElement('template');
        tpl.innerHTML = `
          <div class="user-row-card ${u.online ? 'is-online' : 'is-offline'}" style="margin-bottom:6px;cursor:pointer;" data-uk="${escapeHtml(u.key)}" data-row-sig="${escapeHtml(sig)}">
            <div class="user-row-avatar-btn" title="بطاقة العضو">
              ${formatAvatarHTML(u, 'sm')}
              <span class="member-presence-dot ${u.online ? 'online' : 'offline'}"></span>
            </div>
            <div class="user-row-info">
              <div class="user-row-name user-row-name-btn" title="اضغط لنداء العضو">${formatNameHTML(u)}</div>
              <div class="muted">${u.online ? '🟢 متصل' : '⚪ غير متصل'} ${u.roomName ? `• ${escapeHtml(u.roomName)}` : ''} ${(u.isStealth || u.isHidden) ? '<span class="stealth-mini-tag">👁️ متخفي</span>' : ''}</div>
            </div>
            <button type="button" class="user-mini-ping-btn" title="نداء العضو"><i class="fa-solid fa-bullhorn"></i></button>
          </div>
        `.trim();
        const freshNode = tpl.content.firstElementChild;
        if (node) node.replaceWith(freshNode);
        node = freshNode;
      }
      const atIdx = cardsWrap.children[idx];
      if (atIdx !== node) {
        cardsWrap.insertBefore(node, atIdx || null);
      }
    });
  }

  // ==========================================
  // SEND MESSAGES (INSTANT OPTIMISTIC RENDERING)
  // ==========================================
  async function sendTextMessage() {
    const input = $('messageInput');
    const text = input?.value.trim() || '';
    if (!text) return;
    await dispatchRoomTextMessage(text, { fromComposer: true });
  }

  async function dispatchRoomTextMessage(rawText, { fromComposer = false } = {}) {
    if (state.activeMute && state.activeMute.expiresAtMs > Date.now()) {
      showToast('أنت مكتوم مؤقتاً — انتظر انتهاء العد التنازلي.', true);
      return false;
    }
    if (Number(state.settings?.global_chat_mute) === 1 && state.user?.role !== 'site_owner') {
      showToast('الدردشة العامة مكتومة مؤقتاً من قبل المالك.', true);
      return false;
    }
    if (state.user?.isFrozen && state.user?.role !== 'site_owner') {
      showToast('حسابك مجمد مؤقتاً (قراءة فقط).', true);
      return false;
    }
    const text = String(rawText || '').trim();
    if (!text || !state.token || !state.currentRoom) return false;

    const maxMsgLen = getUserMaxMessageLength(state.user, state.settings);
    if (!isOwnerUserObj(state.user) && Number.isFinite(maxMsgLen) && text.length > maxMsgLen) {
      showToast(`الحد الأقصى لعدد أحرف الرسالة لرتبتك هو ${maxMsgLen} حرفاً.`, true);
      return false;
    }

    const protCheck = checkTextAgainstChatProtections(text, state.user, { skipBannedWords: true });
    if (protCheck.blocked) {
      showToast(protCheck.reason, true);
      return false;
    }

    const input = $('messageInput');
    const u = state.user;
    const clientMsgId = `cm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const isAdminNotice = Boolean(fromComposer && state.adminNoticeMode && (u.role === 'site_owner' || hasPerm('access_panel')));

    const hasValidMention = Boolean(
      fromComposer &&
      state.mentionedUserId &&
      state.mentionedUserName &&
      doesInputContainCleanName(text, state.mentionedUserName)
    );
    const mentionedUserId = hasValidMention ? state.mentionedUserId : null;
    const mentionedUserName = hasValidMention ? state.mentionedUserName : '';

    if (fromComposer) {
      state.mentionedUserId = null;
      state.mentionedUserName = '';
    }
    const replyPayload = fromComposer && state.replyTo ? { ...state.replyTo } : null;
    if (fromComposer) clearReplyTarget();

    const optSet = state.settings || {};
    const optCustomColor = Boolean(u.hasCustomMsgColor);
    const optCustomFont = Boolean(u.hasCustomMsgFont);
    const optCustomStyle = Boolean(u.hasCustomMsgStyle);
    const optCustomSize = Boolean(u.hasCustomMsgSize);
    const optimistic = {
      client_msg_id: clientMsgId,
      room_id: state.currentRoom.id,
      sender_key: u.key,
      sender_name: u.name,
      sender_role: u.role,
      name_color: u.nameColor,
      text_color: isAdminNotice ? '#ffffff' : (optCustomColor ? u.textColor : (optSet.default_msg_text_color || '')),
      name_bg_color: u.nameBgColor,
      neon_color: u.neonColor,
      font_family: optCustomFont ? u.fontFamily : (optSet.default_msg_font_family || 'Cairo'),
      font_style: optCustomStyle ? u.fontStyle : (optSet.default_msg_font_style || 'Normal'),
      name_font_style: u.nameFontStyle || u.fontStyle || 'Normal',
      font_size: optCustomSize ? (u.fontSize || 14) : (Number(optSet.default_msg_font_size) || 14),
      msg_custom_color: optCustomColor,
      msg_custom_font: optCustomFont,
      msg_custom_style: optCustomStyle,
      msg_custom_size: optCustomSize,
      name_font_size: u.nameFontSize || 14,
      name_style_mode: u.nameStyleMode || 'solid',
      name_gradient: u.nameGradient || 'gold_royal',
      avatar_url: u.avatarUrl,
      avatar_frame: u.avatarFrame,
      nameplate_style: u.nameplateStyle,
      name_shine: u.nameShine,
      name_anim: u.nameAnim || 'none',
      name_anim_speed: u.nameAnimSpeed || 'normal',
      vip_wings: u.vipWings,
      is_admin_notice: isAdminNotice,
      msg_type: 'text',
      content: text,
      reply_to: replyPayload,
      mentioned_user_id: mentionedUserId,
      mentioned_user_name: mentionedUserName,
      created_at: new Date().toISOString(),
      created_at_ms: Date.now()
    };

    appendOrReconcileMessage(optimistic);
    if (fromComposer && input) {
      input.value = '';
      syncMessageCharLimitAndCounter();
    }
    if (fromComposer) {
      clearTimeout(state.typingTimeout);
      state.typingTimeout = null;
      state._lastTypingEmitAt = 0;
      window.AsilRealtime?.setTyping(false);
      if (state.adminNoticeMode) {
        state.adminNoticeMode = false;
        $('adminNoticeModePill')?.classList.add('hidden');
      }
    }

    try {
      let userTimeZone = 'UTC';
      try {
        const detectedTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        if (detectedTz && typeof detectedTz === 'string') {
          userTimeZone = detectedTz.trim().slice(0, 64) || 'UTC';
        }
      } catch {
        userTimeZone = 'UTC';
      }
      const msgPayload = {
        roomId: state.currentRoom.id,
        msgType: 'text',
        content: text,
        clientMsgId,
        isAdminNotice,
        mentionedUserId,
        mentionedUserName,
        replyTo: replyPayload,
        userTimeZone
      };
      const res = typeof window.AsilRealtime?.sendMessage === 'function'
        ? await window.AsilRealtime.sendMessage(msgPayload)
        : await api('/api/chat/messages', { method: 'POST', body: msgPayload });
      const savedMsg = res?.message || res?.msg;
      if (savedMsg) appendOrReconcileMessage(savedMsg);
      if (res?.user && state.user) {
        const mergedUser = { ...state.user, ...res.user };
        const floor = state._diceCoinsFloor;
        if (floor && Date.now() < floor.expiresAt) {
          const srvCoins = Number(mergedUser.coins) || 0;
          if (srvCoins >= floor.minCoins || srvCoins !== floor.prevCoins) {
            state._diceCoinsFloor = null;
          } else {
            mergedUser.coins = floor.minCoins;
          }
        }
        state.user = mergedUser;
        if (state.token) persistSessionState(state.user, state.token);
      }
      if (res?.autoMuted) {
        playNotificationChime('sanction', { dedupKey: `sanction_automute:${Math.floor(Date.now() / 2000)}` });
      }
      const rewardDelta = Number(res?.rubyReward?.delta ?? res?.rubyReward?.awarded ?? 0);
      if (rewardDelta > 0) {
        const nextCoins = res?.rubyReward?.coins ?? res?.rubyReward?.newCoins;
        if (state.user && nextCoins !== undefined) state.user.coins = Number(nextCoins) || 0;
        renderUserIdentity();
        showToast(`💎 مبروك! ربحت +${rewardDelta} روبي لتفاعلك النشط!`);
      }
    } catch (err) {
      if (err?.autoMuted || String(err?.message || '').includes('تم كتمك تلقائياً')) {
        playNotificationChime('sanction', { dedupKey: `sanction_automute:${Math.floor(Date.now() / 2000)}` });
      }
      showToast(err.message, true);
      const el = $('chatFeed').querySelector(`[data-client-msg-id="${CSS.escape(clientMsgId)}"]`);
      if (el) el.remove();
    }
  }

  // ==========================================
  // MODALS HELPERS
  // ==========================================
  function openModal(id) {
    $(id)?.classList.remove('hidden');
    refreshLucideIcons();
  }

  function closeModal(id) {
    $(id)?.classList.add('hidden');
    if (id === 'adminModal') {
      try { window.__asilStopAdminRadioPreview?.(); } catch {}
    }
    if (id === 'quickUserModal') {
      clearOwnerProfileIntroTimers();
    }
    if (id === 'quickUserModal' || id === 'customizeModal') {
      stopProfileMusic();
      resumeRadioAfterProfileModal();
    }
    if (id === 'quickUserModal' && state.returnToCustomizeFromPreview) {
      state.returnToCustomizeFromPreview = false;
      openModal('customizeModal');
    }
    if (id === 'guestPermanentRegModal' && state.returnToCustomizeFromGuestReg) {
      state.returnToCustomizeFromGuestReg = false;
      openModal('customizeModal');
    }
  }

  // Modal close handlers for dynamic chat modals are wired in bindChatShellEvents()

  function computeUserRanks(userKey) {
    const members = [...(state.persistentMembers || [])];
    if (state.user && !state.user.isGuest && !members.some((m) => m.key === state.user.key)) {
      members.push(state.user);
    }
    const byRich = [...members].sort((a, b) => (Number(b.coins) || 0) - (Number(a.coins) || 0));
    const byAct = [...members].sort((a, b) => (Number(b.activityPoints) || 0) - (Number(a.activityPoints) || 0));
    const rIdx = byRich.findIndex((m) => m.key === userKey);
    const aIdx = byAct.findIndex((m) => m.key === userKey);
    return {
      richRank: rIdx >= 0 ? rIdx + 1 : 0,
      interactionRank: aIdx >= 0 ? aIdx + 1 : 0
    };
  }

  // ==========================================
  // LUXURY MEMBER PROFILE CARD + INLINE ADMIN TAB
  // ==========================================
  async function openQuickUserModal(rawUser, opts = {}) {
    clearOwnerProfileIntroTimers();
    const liveMatch =
      state.roomUsers.find((x) => x.key === rawUser.key) ||
      state.onlineUsers.find((x) => x.key === rawUser.key) ||
      state.persistentMembers.find((x) => x.key === rawUser.key);
    let u = { ...(liveMatch || {}), ...rawUser };
    if (!u.profileMusic && liveMatch?.profileMusic) u.profileMusic = liveMatch.profileMusic;
    if (!u.bio && liveMatch?.bio) u.bio = liveMatch.bio;
    if (!u.statusText && liveMatch?.statusText) u.statusText = liveMatch.statusText;
    if (!u.vipFamily && liveMatch?.vipFamily) u.vipFamily = liveMatch.vipFamily;
    if (!u.coverUrl && liveMatch?.coverUrl) u.coverUrl = liveMatch.coverUrl;
    if (!u.profileBgEffect && liveMatch?.profileBgEffect) u.profileBgEffect = liveMatch.profileBgEffect;
    if (!u.nameAnim && liveMatch?.nameAnim) u.nameAnim = liveMatch.nameAnim;
    if (!u.nameAnimSpeed && liveMatch?.nameAnimSpeed) u.nameAnimSpeed = liveMatch.nameAnimSpeed;

    const isSelfPreview = Boolean(opts?.isSelfPreview);
    const isMe = state.user && u.key === state.user.key;
    if (isMe && !isSelfPreview) {
      openCustomizeModal('info');
      return;
    }

    const isRegInit = u.key && String(u.key).startsWith('user:');
    const isBotInit =
      Boolean(u.isVirtual) ||
      u.key === 'system:welcomebot' ||
      u.key === 'system:quizbot' ||
      String(u.key || '').startsWith('virtual:');
    const isOwnerPrecheck = isExclusiveOwnerObj(u);

    let fetchedProfile = null;
    try {
      const reqs = [api('/api/social/state')];
      if (!isSelfPreview && !isBotInit && u.key) {
        reqs.push(api(`/api/profile/${encodeURIComponent(u.key)}`));
      }
      if (isOwnerPrecheck && !opts?.skipIntro) {
        reqs.push(
          Promise.race([
            loadOwnerProfileIntroFromFirebase({ force: true }),
            new Promise((resolve) => setTimeout(() => resolve(state.ownerProfileIntro), 1500))
          ])
        );
      }
      const [socialSettled, profileSettled] = await Promise.allSettled(reqs);
      if (socialSettled?.status === 'fulfilled' && socialSettled.value) {
        state.social = { ...state.social, ...socialSettled.value };
        updateFriendAndPmBadges();
      }
      if (profileSettled?.status === 'fulfilled' && profileSettled.value?.user) {
        fetchedProfile = profileSettled.value;
        const freshU = profileSettled.value.user;
        u = {
          ...u,
          ...freshU,
          online: freshU.online !== undefined ? freshU.online : u.online
        };
      }
    } catch {
      // fallback
    }

    const isReg = u.key && String(u.key).startsWith('user:');
    const targetUserId = isReg ? Number(String(u.key).replace('user:', '')) : null;
    const isOwner = state.user?.role === 'site_owner' || state.user?.role === 'owner' || Boolean(state.user?.isSupremeOwner);
    const isSupremeOwnerActor = Boolean(
      state.user &&
      (state.user.role === 'site_owner' || state.user.role === 'owner') &&
      (state.user.isSupremeOwner || String(state.user.email || '').toLowerCase() === 'a38125923@gmail.com')
    );
    const isTargetOwner =
      u.role === 'site_owner' ||
      u.isSupremeOwner ||
      String(u.email || '').toLowerCase() === 'a38125923@gmail.com';
    const canSupremeManageMedia = Boolean(!isSelfPreview && isSupremeOwnerActor && !isTargetOwner && targetUserId);
    const isTargetOwnerGalaxy = isTargetOwner && isOwnerGalaxyVisualEnabled();
    const isBotTarget =
      Boolean(u.isVirtual) ||
      u.key === 'system:welcomebot' ||
      u.key === 'system:quizbot' ||
      String(u.key || '').startsWith('virtual:');
    const isRoomOwnerSelf = Boolean(
      state.currentRoom?.owner_user_id &&
      state.user?.userId &&
      Number(state.currentRoom.owner_user_id) === Number(state.user.userId)
    );
    const roomOwnerPerms = state.currentRoom?.owner_perms || { style_bg: true, kick: true, room_ban: true, assign_roles: false };
    const allowedByImmunity = !isSelfPreview && !isMe && !isBotTarget && !isTargetOwner && canManageTargetUser(u);
    const canMuteAction = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('mute'));
    const canMod = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('mute') || hasPerm('kick') || hasPerm('clear_room') || hasPerm('set_rank') || hasPerm('access_panel'));
    const canBan = allowedByImmunity && (isOwner || hasPerm('ban'));
    const canKick = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('kick') || (isRoomOwnerSelf && roomOwnerPerms.kick !== false));
    const canRoomBan = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('ban') || (isRoomOwnerSelf && roomOwnerPerms.room_ban !== false));
    const canMicKick = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('kick') || hasPerm('mute'));
    const canClearRoom = allowedByImmunity && (isOwner || state.isRoomManager || hasPerm('clear_room'));
    const canRank = Boolean(targetUserId) && allowedByImmunity && (isOwner || getMiniPanelCapabilities(state.user).canUpgrade || (isRoomOwnerSelf && Boolean(roomOwnerPerms.assign_roles)));
    const canGiveCoins = Boolean(targetUserId) && (isOwner || (allowedByImmunity && hasPerm('give_coins')));
    const showAdminTab = Boolean(!isSelfPreview && allowedByImmunity && (canMod || canBan || canKick || canRoomBan || canClearRoom || canRank || canGiveCoins || isOwner));
    const canGift = !isMe && !isBotTarget && !state.user?.isGuest && isFeatureEnabled('feat_gifts') && isFeatureEnabled('feat_profile_gifts') && (isOwner || hasPerm('gifts'));
    const viewerCanBypassPrivacy = Boolean(isOwner || isSelfPreview || isMe);
    const targetPrivacy = parsePrivacySettings(u);
    const canSeeAge = viewerCanBypassPrivacy || targetPrivacy.age;
    const canSeeGender = viewerCanBypassPrivacy || targetPrivacy.gender;
    const canSeeLocation = viewerCanBypassPrivacy || targetPrivacy.location;
    const canSeeFriends = viewerCanBypassPrivacy || targetPrivacy.friends;
    const canSeeGifts = viewerCanBypassPrivacy || targetPrivacy.gifts;
    const canSeePoints = viewerCanBypassPrivacy || targetPrivacy.points;
    const canSeePmRequests = viewerCanBypassPrivacy || targetPrivacy.pmRequests;
    const canPmTarget = !isMe && !isBotTarget && canSeePmRequests && u.allowPm !== false && isFeatureEnabled('feat_pm') && !isPmLockedForMe() && (isOwner || (passesSettingRankThreshold('min_rank_pm') && hasPerm('pm')));
    const canIgnoreTarget = Boolean(!isSelfPreview && !isMe && !isBotTarget && !isTargetOwner && u.key);
    const isTargetIgnored = canIgnoreTarget && isUserIgnored(u.key);
    const allowProfLikes = isFeatureEnabled('feat_profile_likes');
    const allowProfRating = isFeatureEnabled('feat_profile_rating');
    const allowProfMusic = isFeatureEnabled('feat_profile_music');
    const allowProfFriends = isFeatureEnabled('feat_profile_friends') && canSeeFriends;
    const allowProfGifts = isFeatureEnabled('feat_profile_gifts') && canSeeGifts;
    const allowProfRelations = isFeatureEnabled('feat_profile_relations');
    const allowProfWall = isFeatureEnabled('feat_profile_wall');
    const hasMusic = allowProfMusic && Boolean(u.profileMusic && String(u.profileMusic).trim());
    const musicLabelMap = {
      'preset:calm_lofi': 'أنغام هادئة',
      'preset:royal_oud': 'نغمة ملكية',
      'preset:ambient_stars': 'أوتار ليلية'
    };
    const musicLabel = hasMusic ? (musicLabelMap[u.profileMusic] || 'أغنية البروفايل (MP3)') : '';
    const { richRank, interactionRank } = computeUserRanks(u.key);
    const avgRating = !isReg ? '-' : (u.ratingCount > 0 ? (Number(u.ratingSum || 0) / Number(u.ratingCount)).toFixed(1) : '5.0');
    const bgEffectClass = u.profileBgEffect && u.profileBgEffect !== 'none' ? `bg-effect-${u.profileBgEffect}` : '';
    const isLikedByMe = Boolean(!isSelfPreview && state.user?.key && Array.isArray(u.likedBy) && u.likedBy.includes(state.user.key));
    const hasAnyBgEffect = Boolean(isTargetOwnerGalaxy || bgEffectClass);
    const profileAccentHex = getProfileAccentColor(u);

    const userWallPosts = Array.isArray(fetchedProfile?.wallPosts)
      ? fetchedProfile.wallPosts
      : (state.social.wallPosts || []).filter((p) => p.author_key === u.key);
    const friendsList = isSelfPreview
      ? (state.social.friends || []).filter((f) => f.status === 'accepted')
      : (Array.isArray(fetchedProfile?.friends) ? fetchedProfile.friends : []);
    const profileLink = `${window.location.origin}/?profile=${encodeURIComponent(u.key)}`;
    const dynFields = (state.settings?.custom_profile_fields || []).filter((f) => f && f.enabled !== false && f.label);
    const uCustomFields = getMergedUserCustomFields(u);
    const miniMsgText = String(uCustomFields.mini_msg || '').trim();
    const dynFieldsHtml = dynFields.map((fld) => {
      const val = String(uCustomFields[fld.id] || '').trim();
      return `<div class="info-kv-row"><span><i class="fa-solid fa-tag"></i> ${escapeHtml(fld.label)}</span><strong>${escapeHtml(val || 'غير محدد')}</strong></div>`;
    }).join('');
    const joinDateText = u.createdAt
      ? new Date(u.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'short', day: 'numeric' })
      : 'غير محدد';
    const lastSeenText = u.online !== false
      ? 'متصل الآن 🟢'
      : (u.lastSeenMs || u.lastSeenAt ? formatTimeAgo(u.lastSeenMs || u.lastSeenAt) : 'غير محدد');

    const assignableRanks = canRank ? getAssignableRanksForActor(state.currentRoom) : [];
    const currentRoleObj = getRank(u.role);
    const rankSelectOptionsHtml = canRank
      ? [
          ...(assignableRanks.some((r) => r.key === u.role) ? [] : [currentRoleObj]),
          ...assignableRanks
        ].map((r) => `<option value="${escapeHtml(r.key)}" ${r.key === u.role ? 'selected' : ''}>${r.icon && r.icon !== '⭐' ? `${escapeHtml(r.icon)} ` : ''}${escapeHtml(r.label)}</option>`).join('')
      : '';
    const targetMicSlot = (state.mics || []).find((m) => m && m.holderKey === u.key);

    $('quickUserBody').innerHTML = `
      <div class="profile-luxury-card${isTargetOwnerGalaxy ? ' owner-black-gold-theme owner-galaxy-theme' : ''}" data-has-bg-effect="${hasAnyBgEffect ? '1' : '0'}"${profileAccentHex ? ` style="--profile-accent:${escapeHtml(profileAccentHex)};border-color:${escapeHtml(profileAccentHex)};"` : ''}>
        <div id="quBgEffectLayer" class="${isTargetOwnerGalaxy ? 'owner-cosmic-bg-layer' : `profile-bg-effect-layer ${escapeHtml(bgEffectClass || 'bg-effect-none')}`}"></div>
        ${isSelfPreview ? `
          <div class="qu-self-preview-pill">
            <span><i class="fa-solid fa-eye"></i> معاينة بطاقتك كما تظهر للزوار</span>
            <button type="button" id="quBackToCustomizeBtn" class="btn-secondary btn-xs">العودة للتعديل</button>
          </div>
        ` : ''}
        <div class="profile-cover-hero${u.coverUrl ? ' has-cover-img' : ''}" id="quCoverHero" style="${u.coverUrl ? `background-image:url('${escapeHtml(withSafeExternalCacheBust(u.coverUrl, getUserMediaBustToken(u)))}');background-size:cover;background-position:center;width:100%;` : ''}">
          ${isTargetOwnerGalaxy ? '<div class="owner-cosmic-cover-vortex" aria-hidden="true"></div>' : ''}
          ${u.coverUrl ? `<img src="${escapeHtml(withSafeExternalCacheBust(u.coverUrl, getUserMediaBustToken(u)))}" class="profile-cover-img" loading="lazy" decoding="async" alt="" />` : ''}
          <div class="profile-cover-overlay"></div>
          <div class="profile-cover-top-actions cover-actions-left">
            <button type="button" class="hero-circle-glass-btn cover-close-x-btn" id="quHeroCloseBtn" title="إغلاق">✕</button>
            <button type="button" class="hero-circle-glass-btn" id="quCoverPreviewToggleBtn" title="معاينة كاملة كزائر"><i class="fa-solid fa-eye"></i></button>
          </div>
          ${canSupremeManageMedia ? `
            <div class="profile-cover-top-right">
              <label for="quOwnerCoverFile" id="quOwnerUploadCoverBtn" class="hero-circle-glass-btn cover-cam-icon-btn" title="تغيير غلاف العضو" style="cursor:pointer;">
                <i class="fa-solid fa-camera"></i>
              </label>
              <button type="button" id="quOwnerCoverDelBtn" class="hero-circle-glass-btn cover-del-x-btn${u.coverUrl ? '' : ' hidden'}" title="حذف غلاف العضو">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
            <input type="file" id="quOwnerCoverFile" accept="image/*" class="sr-file-input" />
          ` : ''}
        </div>

        <div class="profile-centered-identity">
          <div class="profile-avatar-85-stage${isTargetOwnerGalaxy ? ' owner-cosmic-avatar-stage' : ''}">
            ${isTargetOwnerGalaxy ? '<span class="owner-avatar-cosmic-halo" aria-hidden="true"></span>' : ''}
            <span id="quAvatarRenderSlot">${formatAvatarHTML(u, 'profile-avatar-85')}</span>
            ${canSupremeManageMedia ? `
              <div class="avatar-inner-actions">
                <label for="quOwnerAvatarFile" id="quOwnerUploadAvatarBtn" class="avatar-cam-pill-btn" role="button" tabindex="0" title="تغيير صورة العضو">
                  <i class="fa-solid fa-camera"></i>
                </label>
                <button type="button" id="quOwnerAvatarDelBtn" class="avatar-inner-circle-btn danger${u.avatarUrl ? '' : ' hidden'}" title="حذف صورة العضو">
                  <i class="fa-solid fa-trash-can"></i>
                </button>
              </div>
              <input type="file" id="quOwnerAvatarFile" accept="image/*" class="sr-file-input" />
            ` : ''}
          </div>
          <div class="profile-name-row-center" id="quHeaderNameRow">
            ${roleBadgeHTML(u.role, true)}
            ${formatNameHTML(u)}
          </div>
          <div class="profile-role-subtitle" id="quHeaderRoleSub">${isTargetOwnerGalaxy ? '<span class="owner-galaxy-title-pill"><i class="fa-solid fa-crown"></i> مؤسس ومالك الشات</span> ' : ''}${escapeHtml(getRank(u.role).label)} • المستوى ${Math.max(1, Number(u.level) || Number(getRank(u.role).power) || 1)} ${u.vipFamily ? `• <i class="fa-solid fa-crown"></i> ${escapeHtml(u.vipFamily)}` : ''}</div>
          ${u.statusText ? `<div class="profile-status-pill"><i class="fa-solid fa-circle-dot"></i> ${escapeHtml(u.statusText)}</div>` : ''}
          ${miniMsgText ? `<div class="profile-mini-msg-pill"><i class="fa-solid fa-comment-dots"></i> ${escapeHtml(miniMsgText)}</div>` : ''}
          ${u.bio ? `<p class="profile-bio-line">${escapeHtml(u.bio)}</p>` : ''}
          <div class="profile-cover-stats-bar qu-profile-stats-row">
            <span class="hero-stat-pill" title="عدد زوار الملف"><i class="fa-solid fa-eye" style="color:#38bdf8;"></i> <strong id="quVisitorsCountVal">${Number(u.visitorsCount || 0)}</strong> <small>الزوار</small></span>
            ${allowProfRating && isReg ? `<span class="hero-stat-pill" title="النجوم والتقييم"><i class="fa-solid fa-star" style="color:#fbbf24;"></i> <strong id="quRatingAvg">${avgRating}</strong> <small>التقييم</small></span>` : ''}
            ${allowProfLikes && isReg ? `<button type="button" class="hero-stat-pill qu-thumbs-like-btn${isLikedByMe ? ' is-liked' : ''}" id="quLikeBtn" title="إعجاب بالملف"><i class="fa-solid fa-thumbs-up"></i> <strong id="quLikesCount">${Number(u.likesCount || 0)}</strong> <small>إعجاب</small></button>` : ''}
          </div>
          ${hasMusic ? `
            <div class="profile-mini-music-bar">
              <button type="button" class="mini-music-play-btn" id="quMusicToggleBtn" title="تشغيل/إيقاف موسيقى البروفايل"><i class="fa-solid fa-play"></i></button>
              <span class="mini-music-eq" aria-hidden="true"><i></i><i></i><i></i></span>
              <span class="mini-music-label">${escapeHtml(musicLabel)}</span>
            </div>` : ''}
          ${allowProfRating && isReg && !isSelfPreview ? `
            <div class="qu-star-rating-row" id="quStarRatingRow" title="قيّم هذا العضو">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="star-rate-btn" data-star="${n}"><i class="fa-solid fa-star"></i></button>`).join('')}
            </div>` : ''}
          <div class="qu-quick-action-strip">
            <button type="button" class="btn-secondary btn-xs" id="quMentionBtn"><i class="fa-solid fa-bullhorn"></i> نداء</button>
            ${(isSelfPreview || canPmTarget) ? '<button type="button" class="btn-primary btn-xs" id="quPmBtn"><i class="fa-solid fa-envelope"></i> رسالة</button>' : ''}
            ${(isSelfPreview || (allowProfFriends && !isMe && !state.user?.isGuest && isReg)) ? '<button type="button" class="btn-secondary btn-xs" id="quFriendBtn"><i class="fa-solid fa-user-plus"></i> صداقة</button>' : ''}
            ${(isSelfPreview || canGift) ? '<button type="button" class="btn-primary btn-xs" style="background:#db2777" id="quGiftBtn"><i class="fa-solid fa-gift"></i> هدية</button>' : ''}
            ${canIgnoreTarget ? `<button type="button" class="btn-secondary btn-xs${isTargetIgnored ? ' is-ignored-active' : ''}" id="quIgnoreBtn"><i class="fa-solid fa-ban"></i> ${isTargetIgnored ? 'إلغاء التجاهل' : 'تجاهل'}</button>` : ''}
          </div>
        </div>

        <div class="profile-lower-dark-stage">
          <div class="profile-6tabs-bar" id="quTabsBar">
            <button type="button" class="qu-tab active" data-qu-tab="info"><i class="fa-solid fa-circle-info"></i><span>المعلومات</span></button>
            ${allowProfFriends && isReg ? '<button type="button" class="qu-tab" data-qu-tab="friends"><i class="fa-solid fa-user-group"></i><span>الأصدقاء</span></button>' : ''}
            ${allowProfGifts && isReg ? '<button type="button" class="qu-tab" data-qu-tab="gifts"><i class="fa-solid fa-gift"></i><span>الهدايا</span></button>' : ''}
            ${allowProfRelations && isReg ? '<button type="button" class="qu-tab" data-qu-tab="relations"><i class="fa-solid fa-heart-pulse"></i><span>العلاقات</span></button>' : ''}
            ${allowProfWall && isReg ? '<button type="button" class="qu-tab" data-qu-tab="posts"><i class="fa-solid fa-newspaper"></i><span>المنشورات</span></button>' : ''}
            ${showAdminTab
              ? '<button type="button" class="qu-tab admin-tab-pill" data-qu-tab="admin"><i class="fa-solid fa-shield-halved"></i><span>الإدارة</span></button>'
              : (isReg ? '<button type="button" class="qu-tab" data-qu-tab="more"><i class="fa-solid fa-ellipsis"></i><span>المزيد</span></button>' : '')}
          </div>

          <div class="profile-tab-content">
            <div id="quPane_info" class="qu-pane">
              ${canSeePoints ? `
                <div class="rank-duo-grid">
                  <div class="rank-duo-card rich rich-green">
                    <span class="rd-label"><i class="fa-solid fa-gem"></i> ترتيب الأثرياء</span>
                    <strong>${!isReg ? '-' : (richRank > 0 ? `#${richRank}` : '-')}</strong>
                  </div>
                  <div class="rank-duo-card interaction interaction-blue">
                    <span class="rd-label"><i class="fa-solid fa-fire"></i> ترتيب التفاعل</span>
                    <strong>${!isReg ? '-' : (interactionRank > 0 ? `#${interactionRank}` : '-')}</strong>
                  </div>
                </div>
              ` : ''}
              ${u.bio ? `<div class="profile-about-card"><strong><i class="fa-solid fa-message"></i> نبذة عني</strong><p>${escapeHtml(u.bio)}</p></div>` : ''}
              <div class="info-kv-list">
                <div class="info-kv-row"><span><i class="fa-solid fa-ranking-star"></i> المستوى</span><strong>المستوى ${Math.max(1, Number(u.level) || Number(getRank(u.role).power) || 1)}</strong></div>
                <div class="info-kv-row"><span><i class="fa-solid fa-circle-dot"></i> الحالة</span><strong>${escapeHtml(u.statusText || (u.online === false ? 'غير متصل' : 'متصل'))}</strong></div>
                ${canSeeAge ? `<div class="info-kv-row"><span><i class="fa-solid fa-cake-candles"></i> العمر</span><strong>${u.age ? escapeHtml(String(u.age)) : 'غير محدد'}</strong></div>` : ''}
                ${canSeeGender ? `<div class="info-kv-row"><span><i class="fa-solid fa-venus-mars"></i> الجنس</span><strong>${escapeHtml(u.gender || 'غير محدد')}</strong></div>` : ''}
                ${canSeeLocation ? `<div class="info-kv-row"><span><i class="fa-solid fa-earth-asia"></i> البلد</span><strong>${escapeHtml(u.country || 'غير محدد')}</strong></div>` : ''}
                <div class="info-kv-row"><span><i class="fa-solid fa-language"></i> اللغة</span><strong>${escapeHtml(u.language || 'العربية')}</strong></div>
                ${isReg ? `<div class="info-kv-row"><span><i class="fa-solid fa-calendar-check"></i> تاريخ الانضمام</span><strong>${escapeHtml(joinDateText)}</strong></div>` : ''}
                ${isReg ? `<div class="info-kv-row"><span><i class="fa-solid fa-clock-rotate-left"></i> آخر تواجد</span><strong>${escapeHtml(lastSeenText)}</strong></div>` : ''}
                ${canSeePoints ? `<div class="info-kv-row"><span><i class="fa-solid fa-bolt"></i> نقاط التفاعل</span><strong>${Number(u.activityPoints || 0)}</strong></div>` : ''}
                ${canSeePoints && isReg ? `<div class="info-kv-row"><span><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> نقاط الروبي</span><strong id="quInfoCoinsVal">${Number(u.coins || 0)} روبي</strong></div>` : ''}
                ${dynFieldsHtml}
              </div>
              ${isReg ? `
              <div class="copy-link-box">
                <input type="text" readonly value="${escapeHtml(profileLink)}" id="quProfileLinkInput" />
                <button type="button" class="btn-secondary btn-xs" id="quCopyLinkBtn"><i class="fa-solid fa-copy"></i> نسخ</button>
              </div>` : ''}
            </div>

            <div id="quPane_friends" class="qu-pane hidden">
              ${friendsList.length ? friendsList.map((f) => `
                <div class="admin-list-card qu-friend-open-row" data-fk="${escapeHtml(f.friend_key)}" style="cursor:pointer;">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    <span class="member-presence-dot ${f.online ? 'online' : 'offline'}" style="flex-shrink:0;"></span>
                    <div style="min-width:0;">
                      <strong>${escapeHtml(f.friend_name)}</strong>
                      <div class="muted">${f.online ? 'متصل الآن' : 'غير متصل'}</div>
                    </div>
                  </div>
                  <i class="fa-solid fa-id-card" style="color:#60a5fa;"></i>
                </div>
              `).join('') : '<div class="muted" style="text-align:center;padding:12px;">لا يوجد أصدقاء مضافون حتى الآن.</div>'}
            </div>

            <div id="quPane_gifts" class="qu-pane hidden">
              <div class="gifts-wallet-summary">
                <div class="stat-mini"><span><i class="fa-solid fa-gift"></i> مستلمة</span><strong>${Number(u.giftsReceived || 0)}</strong></div>
                <div class="stat-mini"><span><i class="fa-solid fa-paper-plane"></i> مرسلة</span><strong>${Number(u.giftsSent || 0)}</strong></div>
              </div>
              ${!isSelfPreview && canGift ? `<button type="button" class="btn-primary btn-sm" id="quSendGiftInsideTabBtn" style="margin-top:8px;"><i class="fa-solid fa-gift"></i> أرسل هدية لـ ${escapeHtml(u.name)}</button>` : ''}
            </div>

            <div id="quPane_relations" class="qu-pane hidden">
              <div class="admin-list-card">
                <div><strong><i class="fa-solid fa-crown" style="color:#d97706;"></i> العائلة / القبيلة</strong><div class="muted">${u.vipFamily ? escapeHtml(u.vipFamily) : 'لم ينضم لعائلة بعد'}</div></div>
              </div>
            </div>

            <div id="quPane_posts" class="qu-pane hidden">
              ${userWallPosts.length ? userWallPosts.map((p) => `
                <div class="news-card">
                  <div><strong>${escapeHtml(p.author_name)}</strong></div>
                  ${p.content ? `<p style="margin-top:4px;">${escapeHtml(p.content)}</p>` : ''}
                  ${p.image_url ? `<img src="${escapeHtml(p.image_url)}" data-lightbox-src="${escapeHtml(p.image_url)}" class="news-card-img" style="${NEWS_FEED_IMG_INLINE_STYLE}" loading="lazy" decoding="async" alt="صورة المنشور" title="اضغط لعرض الصورة بالحجم الكامل" />` : ''}
                  <span class="muted"><i class="fa-solid fa-heart"></i> ${p.likes_count || 0}</span>
                </div>
              `).join('') : '<div class="muted" style="text-align:center;padding:12px;">لا توجد منشورات لهذا العضو.</div>'}
            </div>

            ${showAdminTab ? `
              <div id="quPane_admin" class="qu-pane hidden">
                <div class="qu-inline-admin-wrap">
                  ${isOwner ? `
                    <div id="quOwnerDeviceInspectCard" class="qu-owner-secret-card">
                      <div class="qu-owner-secret-head">
                        <span><i class="fa-solid fa-user-secret" style="color:#38bdf8;"></i> 🔍 كشف هوية الجهاز والحسابات</span>
                        <button type="button" id="quRefreshDeviceInspectBtn" class="btn-secondary btn-xs" title="تحديث بيانات الفحص"><i class="fa-solid fa-rotate"></i></button>
                      </div>
                      <div id="quOwnerDeviceInspectBody" class="qu-owner-secret-body">
                        <div class="muted" style="font-size:11.5px;">اضغط أو انتظر لعرض بيانات الجهاز والحسابات...</div>
                      </div>
                    </div>
                  ` : ''}

                  ${isOwner && isReg && targetUserId ? `
                    <div id="quOwnerRubyManagerCard" class="qu-owner-ruby-card">
                      <div class="qu-owner-secret-head">
                        <span><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> 💎 إدارة رصيد الروبي</span>
                        <span class="qu-ruby-bal-pill">الرصيد: <strong id="quProfileRubyBalanceVal">${Number(u.coins || 0)}</strong> 💎</span>
                      </div>
                      <div class="qu-owner-ruby-controls">
                        <input type="number" id="quOwnerRubyAmountInput" value="100" min="1" max="1000000" inputmode="numeric" placeholder="أدخل كمية الروبي..." />
                        <div class="qu-owner-ruby-btns">
                          <button type="button" id="quOwnerAddRubyBtn" class="btn-primary btn-xs"><i class="fa-solid fa-plus"></i> ➕ إضافة روبي</button>
                          <button type="button" id="quOwnerDeductRubyBtn" class="btn-danger btn-xs"><i class="fa-solid fa-minus"></i> ➖ خصم روبي</button>
                        </div>
                      </div>
                    </div>
                  ` : ''}

                  ${isOwner && isReg && targetUserId ? `
                    <div id="quOwnerCustomPermsCard" class="qu-owner-custom-perms-card">
                      <div class="qu-owner-secret-head">
                        <span><i class="fa-solid fa-shield-halved" style="color:#38bdf8;"></i> 🛡️ الصلاحيات الاستثنائية الخاصة بالعضو</span>
                      </div>
                      <div class="qu-custom-perms-grid">
                        ${(() => {
                          const targetCp = getEffectiveCustomPermissions(u);
                          return CUSTOM_PERM_OPTIONS.map((opt) => `
                            <label class="qu-custom-perm-chip">
                              <input type="checkbox" class="qu-custom-perm-chk" data-cperm="${escapeHtml(opt.key)}" ${targetCp[opt.key] ? 'checked' : ''} />
                              <span>${escapeHtml(opt.label)}</span>
                            </label>
                          `).join('');
                        })()}
                      </div>
                      <button type="button" id="quSaveCustomPermsBtn" class="btn-primary btn-xs btn-full"><i class="fa-solid fa-floppy-disk"></i> حفظ الصلاحيات الاستثنائية</button>
                    </div>
                  ` : ''}

                  ${canRank ? `
                    <div class="qu-inline-admin-rank-box">
                      <select id="quInlineRankSelect">${rankSelectOptionsHtml}</select>
                      <button type="button" id="quInlineRankSaveBtn" class="btn-primary btn-xs"><i class="fa-solid fa-check"></i> حفظ الرتبة</button>
                    </div>
                  ` : ''}

                  <div id="quAdminInlineActionBox" class="qu-inline-action-box hidden"></div>

                  <div class="qu-admin-actions-grid">
                    ${canMod ? '<button type="button" class="qu-admin-grid-btn warning" id="quWarnBtn"><i class="fa-solid fa-triangle-exclamation"></i><span>تحذير</span></button>' : ''}
                    ${canMuteAction ? '<button type="button" class="qu-admin-grid-btn warning" id="quMuteBtn"><i class="fa-solid fa-volume-xmark"></i><span>كتم مؤقت</span></button>' : ''}
                    ${canMuteAction ? '<button type="button" class="qu-admin-grid-btn info" id="quUnmuteBtn"><i class="fa-solid fa-volume-high"></i><span>فك الكتم</span></button>' : ''}
                    ${canKick ? '<button type="button" class="qu-admin-grid-btn danger" id="quKickBtn"><i class="fa-solid fa-door-open"></i><span>طرد</span></button>' : ''}
                    ${canMicKick ? `<button type="button" class="qu-admin-grid-btn warning" id="quMicKickBtn" ${targetMicSlot ? '' : 'disabled'}><i class="fa-solid fa-microphone-slash"></i><span>${targetMicSlot ? `إنزال من المايك #${targetMicSlot.slot}` : 'إنزال من المايك'}</span></button>` : ''}
                    ${canRoomBan ? '<button type="button" class="qu-admin-grid-btn danger" id="quRoomBanBtn"><i class="fa-solid fa-door-closed"></i><span>حظر من الغرفة</span></button>' : ''}
                    ${canBan ? '<button type="button" class="qu-admin-grid-btn danger" id="quBanBtn"><i class="fa-solid fa-ban"></i><span>حظر</span></button>' : ''}
                    ${canBan ? '<button type="button" class="qu-admin-grid-btn danger" id="quXBanBtn"><i class="fa-solid fa-shield-virus"></i><span>إكس باند</span></button>' : ''}
                    ${isOwner ? `<button type="button" class="qu-admin-grid-btn info" id="quFreezeUserBtn"><i class="fa-solid fa-snowflake"></i><span>${u.isFrozen ? 'فك التجميد' : 'تجميد'}</span></button>` : ''}
                    ${isOwner ? '<button type="button" class="qu-admin-grid-btn info" id="quMoveRoomBtn"><i class="fa-solid fa-right-left"></i><span>سحب للغرفة</span></button>' : ''}
                    ${canMod ? '<button type="button" class="qu-admin-grid-btn" id="quRenameUserBtn"><i class="fa-solid fa-pen"></i><span>تغيير الاسم</span></button>' : ''}
                    ${canMod ? '<button type="button" class="qu-admin-grid-btn warning" id="quClearAvatarBtn"><i class="fa-solid fa-user-xmark"></i><span>مسح الصورة</span></button>' : ''}
                    ${canGiveCoins ? '<button type="button" class="qu-admin-grid-btn ruby" id="quCoinsBtn"><i class="fa-solid fa-gem"></i><span>منح روبي</span></button>' : ''}
                    ${isOwner && targetUserId ? '<button type="button" class="qu-admin-grid-btn info" id="quGrantFrameBtn"><i class="fa-solid fa-crown"></i><span>منح إطار</span></button>' : ''}
                    ${isOwner ? `<button type="button" class="qu-admin-grid-btn" id="quShadowMuteBtn"><i class="fa-solid fa-user-ninja"></i><span>${u.isShadowMuted ? 'فك كتم صامت' : 'كتم صامت'}</span></button>` : ''}
                    ${canMod && targetUserId ? `<button type="button" class="qu-admin-grid-btn" id="quGhostBtn"><i class="fa-solid fa-ghost"></i><span>${u.isGhosted ? 'إلغاء شبح' : 'وضع الشبح'}</span></button>` : ''}
                    ${canSupremeManageMedia ? '<button type="button" class="qu-admin-grid-btn info" id="quOwnerEmailBtn"><i class="fa-solid fa-envelope"></i><span>تغيير البريد الإلكتروني</span></button>' : ''}
                    ${canSupremeManageMedia ? '<button type="button" class="qu-admin-grid-btn warning" id="quOwnerPassBtn"><i class="fa-solid fa-key"></i><span>تغيير كلمة المرور</span></button>' : ''}
                    ${canClearRoom ? '<button type="button" class="qu-admin-grid-btn danger" id="quClearRoomBtn"><i class="fa-solid fa-broom"></i><span>مسح الغرفة</span></button>' : ''}
                    ${isOwner && targetUserId ? '<button type="button" class="qu-admin-grid-btn danger" id="quDeleteAccountBtn"><i class="fa-solid fa-user-slash"></i><span>حذف الحساب</span></button>' : ''}
                  </div>
                </div>
              </div>
            ` : ''}

            <div id="quPane_more" class="qu-pane hidden">
              <div class="info-kv-list">
                <div class="info-kv-row"><span><i class="fa-solid fa-phone"></i> استقبال المكالمات</span><strong>${u.allowCalls !== false ? 'مسموح' : 'مغلق'}</strong></div>
                <div class="info-kv-row"><span><i class="fa-solid fa-message"></i> الرسائل الخاصة</span><strong>${u.allowPm !== false ? 'مفتوحة' : 'مغلقة'}</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    let userToggledLikeLocally = false;

    if (isReg && !isMe && !isSelfPreview) {
      api('/api/profile/interact', {
        method: 'POST',
        body: { targetKey: u.key, visit: true }
      }).then((visitRes) => {
        const upd = visitRes?.user || visitRes?.target;
        if (!upd) return;
        u.visitorsCount = upd.visitorsCount;
        u.ratingSum = upd.ratingSum;
        u.ratingCount = upd.ratingCount;
        if ($('quVisitorsCountVal')) $('quVisitorsCountVal').textContent = String(upd.visitorsCount || 0);
        if (!userToggledLikeLocally) {
          u.likesCount = upd.likesCount;
          u.likedBy = upd.likedBy || u.likedBy;
          if ($('quLikesCount')) $('quLikesCount').textContent = String(upd.likesCount || 0);
          const likedNow = Boolean(state.user?.key && Array.isArray(u.likedBy) && u.likedBy.includes(state.user.key));
          $('quLikeBtn')?.classList.toggle('is-liked', likedNow);
        }
        if ($('quRatingAvg')) {
          $('quRatingAvg').textContent = upd.ratingCount > 0 ? (Number(upd.ratingSum || 0) / Number(upd.ratingCount)).toFixed(1) : '5.0';
        }
      }).catch(() => {});
    }

    $('quHeroCloseBtn')?.addEventListener('click', () => closeModal('quickUserModal'));
    $('quBackToCustomizeBtn')?.addEventListener('click', () => closeModal('quickUserModal'));
    $('quCoverPreviewToggleBtn')?.addEventListener('click', () => {
      const hero = $('quCoverHero');
      const card = document.querySelector('#quickUserModal .profile-luxury-card');
      if (!hero) return;
      const clean = hero.classList.toggle('cover-preview-clean');
      card?.classList.toggle('profile-card-preview-mode', clean);
      const btn = $('quCoverPreviewToggleBtn');
      if (btn) {
        btn.classList.toggle('active', clean);
        btn.innerHTML = clean ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
      }
    });

    const allQuPanes = showAdminTab
      ? ['info', 'friends', 'gifts', 'relations', 'posts', 'admin', 'more']
      : ['info', 'friends', 'gifts', 'relations', 'posts', 'more'];

    let ownerInspectLoadedOnce = false;
    $('quTabsBar')?.querySelectorAll('.qu-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.quTab;
        $('quTabsBar').querySelectorAll('.qu-tab').forEach((b) => b.classList.toggle('active', b === btn));
        allQuPanes.forEach((pane) => {
          $(`quPane_${pane}`)?.classList.toggle('hidden', pane !== t);
        });
        if (t === 'admin' && isOwner && !ownerInspectLoadedOnce) {
          ownerInspectLoadedOnce = true;
          loadOwnerDeviceInspectionIntoCard(u).catch(() => {});
        }
      });
    });

    if (isOwner) {
      $('quRefreshDeviceInspectBtn')?.addEventListener('click', () => {
        _ownerTelemetryCache.ts = 0;
        loadOwnerDeviceInspectionIntoCard(u).catch(() => {});
      });
    }

    $('quPane_friends')?.querySelectorAll('.qu-friend-open-row').forEach((row) => {
      row.addEventListener('click', () => {
        const fk = row.dataset.fk;
        if (!fk) return;
        const match =
          state.onlineUsers.find((x) => x.key === fk) ||
          state.persistentMembers.find((x) => x.key === fk) ||
          { key: fk, name: row.querySelector('strong')?.textContent || 'عضو' };
        openQuickUserModal(match);
      });
    });

    bindNewsCardImagesForLightbox($('quPane_posts'));

    $('quCopyLinkBtn')?.addEventListener('click', async () => {
      const copied = await copyTextWithFallback(profileLink);
      showToast(copied ? 'تم نسخ رابط الملف الشخصي.' : 'انسخ الرابط من الحقل أعلاه.', !copied);
    });

    $('quLikeBtn')?.addEventListener('click', async () => {
      const btn = $('quLikeBtn');
      if (isSelfPreview) {
        const likesEl = $('quLikesCount');
        const nextLiked = !btn?.classList.contains('is-liked');
        btn?.classList.toggle('is-liked', nextLiked);
        if (likesEl) {
          const base = Number(u.likesCount || 0);
          likesEl.textContent = String(nextLiked ? base + 1 : base);
        }
        showToast('❤️ هكذا يضع الزوار إعجاباً على ملفك.');
        return;
      }
      if (!state.user || state.user.isGuest) {
        showToast('الإعجاب متاح للأعضاء المسجلين فقط.', true);
        return;
      }
      if (btn?.dataset.busy === '1') return;
      userToggledLikeLocally = true;
      if (btn) btn.dataset.busy = '1';
      try {
        const res = await api('/api/profile/interact', { method: 'POST', body: { targetKey: u.key, like: true } });
        const upd = res?.user || res?.target;
        const nowLiked = Boolean(res?.liked);
        if (upd) {
          u.likesCount = upd.likesCount;
          u.likedBy = upd.likedBy || u.likedBy;
          if ($('quLikesCount')) $('quLikesCount').textContent = String(upd.likesCount || 0);
          [state.roomUsers, state.onlineUsers, state.persistentMembers].forEach((arr) => {
            const match = Array.isArray(arr) ? arr.find((x) => x.key === u.key) : null;
            if (match) {
              match.likesCount = upd.likesCount;
              match.likedBy = upd.likedBy || match.likedBy;
            }
          });
        }
        $('quLikeBtn')?.classList.toggle('is-liked', nowLiked);
        showToast(nowLiked ? '👍 تم تسجيل إعجابك بالملف!' : 'تم إلغاء الإعجاب بالملف.');
        if (nowLiked) {
          sendProfileLikeNotificationIfFirstTime(u, state.user).catch(() => {});
        }
      } catch (err) {
        showToast(err.message, true);
      } finally {
        if (btn) btn.dataset.busy = '0';
      }
    });

    $('quStarRatingRow')?.querySelectorAll('.star-rate-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.user?.isGuest) return showToast('التقييم متاح للأعضاء المسجلين.', true);
        const stars = Number(btn.dataset.star);
        try {
          const res = await api('/api/profile/interact', { method: 'POST', body: { targetKey: u.key, rating: stars } });
          const upd = res?.user || res?.target;
          if (upd) {
            u.ratingSum = upd.ratingSum;
            u.ratingCount = upd.ratingCount;
            const nextAvg = u.ratingCount > 0 ? (u.ratingSum / u.ratingCount).toFixed(1) : '5.0';
            if ($('quRatingAvg')) $('quRatingAvg').textContent = nextAvg;
          }
          $('quStarRatingRow').querySelectorAll('.star-rate-btn').forEach((b) => {
            b.classList.toggle('active', Number(b.dataset.star) <= stars);
          });
          showToast(`تم تقييم العضو بـ ${stars} نجوم.`);
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    $('quMusicToggleBtn')?.addEventListener('click', () => {
      const playing = playProfileMusic(u.profileMusic);
      if ($('quMusicToggleBtn')) {
        $('quMusicToggleBtn').innerHTML = playing ? '<i class="fa-solid fa-stop"></i>' : '<i class="fa-solid fa-play"></i>';
      }
    });

    $('quMentionBtn')?.addEventListener('click', () => {
      if (isSelfPreview) return showToast('معاينة زر النداء كما يظهر للزوار.');
      insertMention(u.name, u.key);
      closeModal('quickUserModal');
    });

    $('quPmBtn')?.addEventListener('click', () => {
      if (isSelfPreview) return showToast('معاينة زر الرسالة الخاصة كما يظهر للزوار.');
      closeModal('quickUserModal');
      openSocialModal('pm', u);
    });

    $('quFriendBtn')?.addEventListener('click', async () => {
      if (isSelfPreview) return showToast('معاينة زر طلب الصداقة كما يظهر للزوار.');
      try {
        await api('/api/friends/request', {
          method: 'POST',
          body: { toKey: u.key, toName: u.name, toRole: u.role, toAvatar: u.avatarUrl || '' }
        });
        showToast('تم إرسال طلب الصداقة!');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    const openGiftAction = () => {
      if (isSelfPreview) return showToast('معاينة زر إرسال الهدية كما يظهر للزوار.');
      closeModal('quickUserModal');
      openGiftModal(u);
    };
    $('quGiftBtn')?.addEventListener('click', openGiftAction);
    $('quSendGiftInsideTabBtn')?.addEventListener('click', openGiftAction);
    $('quIgnoreBtn')?.addEventListener('click', async () => {
      if (!canIgnoreTarget) return;
      const nextIgnored = !isUserIgnored(u.key);
      await setUserIgnored(u.key, nextIgnored);
      const btn = $('quIgnoreBtn');
      if (btn) {
        btn.classList.toggle('is-ignored-active', nextIgnored);
        btn.innerHTML = `<i class="fa-solid fa-ban"></i> ${nextIgnored ? 'إلغاء التجاهل' : 'تجاهل'}`;
      }
      showToast(nextIgnored ? `تم تجاهل "${u.name}" وإخفاء رسائله وتنبيهاته عنك.` : `تم إلغاء تجاهل "${u.name}".`);
    });

    // Inline Admin Tab Actions (inside #quPane_admin without popups)
    const inlineBox = $('quAdminInlineActionBox');
    const closeInlineBox = () => {
      if (inlineBox) {
        inlineBox.innerHTML = '';
        inlineBox.classList.add('hidden');
      }
    };
    const showInlinePrompt = ({ title, htmlBody, confirmText = 'تنفيذ', danger = false, onConfirm }) => {
      if (!inlineBox) return;
      inlineBox.classList.remove('hidden');
      inlineBox.innerHTML = `
        <div class="qu-inline-action-box-head">
          <span>${title}</span>
          <button type="button" id="quInlineBoxCloseBtn" class="btn-secondary btn-xs" style="min-height:24px;padding:2px 7px;">✕</button>
        </div>
        ${htmlBody}
        <div class="inline-row" style="justify-content:flex-end;">
          <button type="button" id="quInlineBoxCancelBtn" class="btn-secondary btn-xs">إلغاء</button>
          <button type="button" id="quInlineBoxConfirmBtn" class="${danger ? 'btn-danger' : 'btn-primary'} btn-xs">${escapeHtml(confirmText)}</button>
        </div>
      `;
      $('quInlineBoxCloseBtn')?.addEventListener('click', closeInlineBox);
      $('quInlineBoxCancelBtn')?.addEventListener('click', closeInlineBox);
      $('quInlineBoxConfirmBtn')?.addEventListener('click', () => onConfirm(inlineBox, closeInlineBox));
    };

    const executeRankUpgrade = async (newRole) => {
      if (!targetUserId || !newRole) return;
      const prevRole = u.role;
      try {
        await api('/api/mod/set-role', { method: 'POST', body: { userId: targetUserId, newRole, roomId: state.currentRoom?.id } });
        u.role = newRole;
        const rk = getRank(newRole);
        u.level = Math.max(1, Number(rk.power) || Number(u.level) || 1);
        if ($('quInlineRankSelect')) $('quInlineRankSelect').value = newRole;
        patchUserInLists({ ...u, role: newRole, level: u.level });
        if ($('quHeaderNameRow')) $('quHeaderNameRow').innerHTML = `${roleBadgeHTML(newRole, true)} ${formatNameHTML(u)}`;
        if ($('quHeaderRoleSub')) {
          $('quHeaderRoleSub').innerHTML = `${escapeHtml(rk.label)} • المستوى ${u.level} ${u.vipFamily ? `• <i class="fa-solid fa-crown"></i> ${escapeHtml(u.vipFamily)}` : ''}`;
        }
        renderRoomUsers();
        showToast(`تم حفظ رتبة "${u.name}" إلى ${rk.label}`);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    $('quInlineRankSaveBtn')?.addEventListener('click', () => executeRankUpgrade($('quInlineRankSelect')?.value));

    const isSoleOwnerActor = isExclusiveOwnerObj(state.user);

    const bindInlinePresetChips = (box) => {
      const inp = box?.querySelector('#quInlineReasonInput');
      box?.querySelectorAll('.qu-inline-preset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if (inp) {
            inp.value = chip.dataset.reason || chip.textContent || '';
            inp.focus();
          }
        });
      });
      setTimeout(() => inp?.focus(), 30);
    };

    const inlinePresetsHtml = `
      <div class="qu-inline-presets-row">
        <button type="button" class="qu-inline-preset-chip" data-reason="مخالفة قوانين الغرفة">مخالفة القوانين</button>
        <button type="button" class="qu-inline-preset-chip" data-reason="إساءة أو تلفظ غير لائق">تلفظ غير لائق</button>
        <button type="button" class="qu-inline-preset-chip" data-reason="إزعاج وتكرار الرسائل">سبام وإزعاج</button>
      </div>
    `;

    const executeMuteAction = async (unmute) => {
      if (unmute) {
        try {
          await api('/api/mod/mute', {
            method: 'POST',
            body: { targetKey: u.key, unmute: true, roomId: state.currentRoom?.id }
          });
          showToast(`تم فك الكتم عن ${u.name}.`);
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      if (isSoleOwnerActor) {
        try {
          await api('/api/mod/mute', {
            method: 'POST',
            body: {
              targetKey: u.key,
              minutes: 15,
              reason: 'بقرار من المالك',
              roomId: state.currentRoom?.id
            }
          });
          showToast(`تم كتم ${u.name} مؤقتاً (15 دقيقة).`);
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      showInlinePrompt({
        title: `<i class="fa-solid fa-volume-xmark" style="color:#f59e0b;"></i> كتم "${escapeHtml(u.name)}" مؤقتاً`,
        htmlBody: `
          <select id="quInlineMuteMins">
            <option value="5">5 دقائق</option>
            <option value="10">10 دقائق</option>
            <option value="15" selected>15 دقيقة</option>
            <option value="30">30 دقيقة</option>
            <option value="60">ساعة واحدة</option>
            <option value="180">3 ساعات</option>
            <option value="1440">24 ساعة</option>
          </select>
          <input type="text" id="quInlineReasonInput" maxlength="240" placeholder="اكتب سبب الكتم..." />
          ${inlinePresetsHtml}
        `,
        confirmText: 'تأكيد الكتم',
        danger: false,
        onConfirm: async (box, done) => {
          const mins = Number(box.querySelector('#quInlineMuteMins')?.value) || 15;
          const reason = (box.querySelector('#quInlineReasonInput')?.value || '').trim();
          try {
            await api('/api/mod/mute', {
              method: 'POST',
              body: {
                targetKey: u.key,
                minutes: mins,
                reason,
                roomId: state.currentRoom?.id
              }
            });
            showToast(`تم كتم ${u.name} مؤقتاً (${mins} دقيقة).`);
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
      bindInlinePresetChips(inlineBox);
    };

    const executeKickAction = async () => {
      if (isSoleOwnerActor) {
        try {
          await api('/api/mod/kick', {
            method: 'POST',
            body: { targetKey: u.key, roomId: state.currentRoom?.id, reason: 'بقرار من المالك' }
          });
          showToast(`تم طرد ${u.name} من الغرفة فوراً.`);
          closeModal('quickUserModal');
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      showInlinePrompt({
        title: `<i class="fa-solid fa-door-open" style="color:#dc2626;"></i> طرد "${escapeHtml(u.name)}" من الغرفة`,
        htmlBody: `
          <input type="text" id="quInlineReasonInput" maxlength="240" placeholder="اكتب سبب الطرد..." />
          ${inlinePresetsHtml}
        `,
        confirmText: 'تأكيد الطرد',
        danger: true,
        onConfirm: async (box, done) => {
          const reason = (box.querySelector('#quInlineReasonInput')?.value || '').trim();
          try {
            await api('/api/mod/kick', {
              method: 'POST',
              body: { targetKey: u.key, roomId: state.currentRoom?.id, reason }
            });
            showToast(`تم طرد ${u.name} من الغرفة.`);
            done();
            closeModal('quickUserModal');
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
      bindInlinePresetChips(inlineBox);
    };

    const executeRoomBanAction = async () => {
      if (isSoleOwnerActor) {
        try {
          await api('/api/mod/room-ban', {
            method: 'POST',
            body: { roomId: state.currentRoom?.id, targetKey: u.key, reason: 'بقرار من المالك' }
          });
          showToast(`تم حظر ${u.name} من الغرفة بنجاح.`);
          closeModal('quickUserModal');
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      showInlinePrompt({
        title: `<i class="fa-solid fa-door-closed" style="color:#dc2626;"></i> حظر "${escapeHtml(u.name)}" من الغرفة`,
        htmlBody: `
          <input type="text" id="quInlineReasonInput" maxlength="200" placeholder="اكتب سبب الحظر من الغرفة..." />
          ${inlinePresetsHtml}
        `,
        confirmText: 'تأكيد الحظر من الغرفة',
        danger: true,
        onConfirm: async (box, done) => {
          const reason = (box.querySelector('#quInlineReasonInput')?.value || '').trim();
          try {
            await api('/api/mod/room-ban', {
              method: 'POST',
              body: { roomId: state.currentRoom?.id, targetKey: u.key, reason }
            });
            showToast(`تم حظر ${u.name} من الغرفة بنجاح.`);
            done();
            closeModal('quickUserModal');
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
      bindInlinePresetChips(inlineBox);
    };

    const openSmartBanPrompt = async (defaultType = 'device') => {
      const selectedDefault = ['account', 'device', 'xban'].includes(defaultType) ? defaultType : 'device';
      if (isSoleOwnerActor) {
        try {
          await api('/api/mod/ban', {
            method: 'POST',
            body: { targetKey: u.key, banType: selectedDefault, reason: 'بقرار من المالك' }
          });
          const labelMap = {
            account: 'حظر الحساب بنجاح.',
            device: 'حظر الجهاز والمتصفح الذكي بنجاح.',
            xban: 'تنفيذ الحظر الشامل بنجاح.'
          };
          showToast(`تم ${labelMap[selectedDefault] || 'تنفيذ الحظر.'}`);
          closeModal('quickUserModal');
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      showInlinePrompt({
        title: selectedDefault === 'xban'
          ? `<i class="fa-solid fa-shield-virus" style="color:#dc2626;"></i> حظر شامل "${escapeHtml(u.name)}"`
          : `<i class="fa-solid fa-ban" style="color:#dc2626;"></i> حظر "${escapeHtml(u.name)}"`,
        htmlBody: `
          <select id="quInlineBanType">
            <option value="device" ${selectedDefault === 'device' ? 'selected' : ''}>📱 حظر ذكي للجهاز والمتصفح</option>
            <option value="account" ${selectedDefault === 'account' ? 'selected' : ''}>👤 حظر الحساب فقط</option>
            <option value="xban" ${selectedDefault === 'xban' ? 'selected' : ''}>🛡️ حظر شامل (الحساب + الجهاز + الشبكة)</option>
          </select>
          <input type="text" id="quInlineReasonInput" maxlength="240" placeholder="اكتب سبب الحظر..." />
          ${inlinePresetsHtml}
        `,
        confirmText: 'تأكيد الحظر',
        danger: true,
        onConfirm: async (box, done) => {
          const chosenType = box.querySelector('#quInlineBanType')?.value || selectedDefault;
          const reason = (box.querySelector('#quInlineReasonInput')?.value || '').trim();
          try {
            await api('/api/mod/ban', {
              method: 'POST',
              body: { targetKey: u.key, banType: chosenType, reason }
            });
            const labelMap = {
              account: 'حظر الحساب بنجاح.',
              device: 'حظر الجهاز والمتصفح الذكي بنجاح.',
              xban: 'تنفيذ الحظر الشامل بنجاح.'
            };
            showToast(`تم ${labelMap[chosenType] || 'تنفيذ الحظر.'}`);
            done();
            closeModal('quickUserModal');
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
      bindInlinePresetChips(inlineBox);
    };

    $('quMicKickBtn')?.addEventListener('click', async () => {
      const slotObj = (state.mics || []).find((m) => m && m.holderKey === u.key);
      try {
        const res = await api('/api/chat/mics/kick', {
          method: 'POST',
          body: { roomId: state.currentRoom?.id, slot: slotObj?.slot, targetKey: u.key }
        });
        if (Array.isArray(res?.slots)) {
          state.mics = res.slots;
          renderMics();
        }
        const btn = $('quMicKickBtn');
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-microphone-slash"></i><span>تم الإنزال</span>';
        }
        showToast(`تم إنزال ${u.name} من المايك.`);
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('quWarnBtn')?.addEventListener('click', async () => {
      if (isSoleOwnerActor) {
        try {
          await api('/api/mod/warn', {
            method: 'POST',
            body: { targetKey: u.key, roomId: state.currentRoom?.id, reason: 'تنبيه من المالك' }
          });
          showToast(`تم إرسال التحذير إلى ${u.name}.`);
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }
      showInlinePrompt({
        title: `<i class="fa-solid fa-triangle-exclamation" style="color:#f59e0b;"></i> تحذير "${escapeHtml(u.name)}"`,
        htmlBody: `
          <input type="text" id="quInlineReasonInput" maxlength="240" placeholder="اكتب سبب التحذير..." />
          ${inlinePresetsHtml}
        `,
        confirmText: 'إرسال التحذير',
        danger: false,
        onConfirm: async (box, done) => {
          const reason = (box.querySelector('#quInlineReasonInput')?.value || '').trim();
          try {
            await api('/api/mod/warn', {
              method: 'POST',
              body: { targetKey: u.key, roomId: state.currentRoom?.id, reason }
            });
            showToast(`تم إرسال التحذير إلى ${u.name}.`);
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
      bindInlinePresetChips(inlineBox);
    });

    $('quMuteBtn')?.addEventListener('click', () => executeMuteAction(false));
    $('quUnmuteBtn')?.addEventListener('click', () => executeMuteAction(true));
    $('quKickBtn')?.addEventListener('click', executeKickAction);
    $('quRoomBanBtn')?.addEventListener('click', executeRoomBanAction);

    $('quClearRoomBtn')?.addEventListener('click', () => {
      showInlinePrompt({
        title: '<i class="fa-solid fa-broom" style="color:#dc2626;"></i> مسح جميع رسائل الغرفة؟',
        htmlBody: '<div class="muted" style="font-size:11.5px;">سيتم حذف سجل الرسائل في هذه الغرفة للجميع.</div>',
        confirmText: 'تأكيد المسح',
        danger: true,
        onConfirm: async (_box, done) => {
          try {
            await api('/api/mod/clear-room', { method: 'POST', body: { roomId: state.currentRoom?.id } });
            state.messages = [];
            renderAllMessages();
            showToast('تم مسح رسائل الغرفة.');
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    $('quGhostBtn')?.addEventListener('click', async () => {
      const next = !u.isGhosted;
      try {
        await api('/api/mod/ghost', { method: 'POST', body: { targetKey: u.key, enabled: next } });
        u.isGhosted = next;
        const lbl = $('quGhostBtn')?.querySelector('span');
        if (lbl) lbl.textContent = next ? 'إلغاء شبح' : 'وضع الشبح';
        showToast(next ? 'تم تفعيل وضع الشبح.' : 'تم إلغاء وضع الشبح.');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('quShadowMuteBtn')?.addEventListener('click', async () => {
      const next = !u.isShadowMuted;
      try {
        await api('/api/owner/action', { method: 'POST', body: { action: 'shadow_mute', targetKey: u.key, enabled: next } });
        u.isShadowMuted = next;
        const lbl = $('quShadowMuteBtn')?.querySelector('span');
        if (lbl) lbl.textContent = next ? 'فك كتم صامت' : 'كتم صامت';
        showToast(next ? 'تم تطبيق الكتم الصامت على العضو.' : 'تم إلغاء الكتم الصامت.');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('quFreezeUserBtn')?.addEventListener('click', async () => {
      const next = !u.isFrozen;
      try {
        await api('/api/owner/action', { method: 'POST', body: { action: 'freeze_user', targetKey: u.key, enabled: next } });
        u.isFrozen = next;
        const lbl = $('quFreezeUserBtn')?.querySelector('span');
        if (lbl) lbl.textContent = next ? 'فك التجميد' : 'تجميد';
        showToast(next ? 'تم تجميد العضو (قراءة فقط).' : 'تم فك تجميد العضو.');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    $('quMoveRoomBtn')?.addEventListener('click', () => {
      const opts = (state.rooms || []).map((r) => `<option value="${escapeHtml(r.id)}" ${state.currentRoom?.id === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('');
      showInlinePrompt({
        title: `<i class="fa-solid fa-right-left" style="color:#1d4ed8;"></i> سحب "${escapeHtml(u.name)}" إلى غرفة:`,
        htmlBody: `<select id="quInlineMoveRoomSel">${opts}</select>`,
        confirmText: 'سحب للغرفة',
        onConfirm: async (_box, done) => {
          const toRoomId = $('quInlineMoveRoomSel')?.value;
          if (!toRoomId) return;
          try {
            await api('/api/owner/action', { method: 'POST', body: { action: 'move_user', targetKey: u.key, toRoomId } });
            showToast('تم سحب ونقل العضو للغرفة المحددة.');
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    $('quRenameUserBtn')?.addEventListener('click', () => {
      showInlinePrompt({
        title: `<i class="fa-solid fa-pen"></i> تغيير اسم "${escapeHtml(u.name)}"`,
        htmlBody: `<input type="text" id="quInlineRenameInput" value="${escapeHtml(u.name || '')}" maxlength="28" placeholder="الاسم الجديد..." />`,
        confirmText: 'حفظ الاسم',
        onConfirm: async (_box, done) => {
          const newDisplayName = ($('quInlineRenameInput')?.value || '').trim();
          if (newDisplayName.length < 2) return showToast('أدخل اسماً من حرفين على الأقل.', true);
          try {
            await api('/api/mod/force-name', { method: 'POST', body: { userId: targetUserId, targetKey: u.key, newDisplayName } });
            u.name = newDisplayName;
            u.displayName = newDisplayName;
            if ($('quHeaderNameRow')) $('quHeaderNameRow').innerHTML = `${roleBadgeHTML(u.role, true)} ${formatNameHTML(u)}`;
            showToast(`تم تغيير الاسم إلى "${newDisplayName}".`);
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    $('quClearAvatarBtn')?.addEventListener('click', () => {
      showInlinePrompt({
        title: `<i class="fa-solid fa-user-xmark" style="color:#d97706;"></i> مسح الصورة الرمزية لـ "${escapeHtml(u.name)}"؟`,
        htmlBody: '<div class="muted" style="font-size:11.5px;">سيتم إزالة الصورة الشخصية والعودة للحرف الافتراضي.</div>',
        confirmText: 'مسح الصورة',
        danger: true,
        onConfirm: async (_box, done) => {
          try {
            await api('/api/mod/clear-avatar', { method: 'POST', body: { userId: targetUserId, targetKey: u.key } });
            u.avatarUrl = '';
            const slot = $('quAvatarRenderSlot');
            if (slot) slot.innerHTML = formatAvatarHTML(u, 'profile-avatar-85');
            $('quOwnerAvatarDelBtn')?.classList.add('hidden');
            showToast('تم مسح صورة العضو بنجاح.');
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    const applyOwnerRubyAdjustment = async (isAdd) => {
      if (!isOwner || !targetUserId) return;
      const inp = $('quOwnerRubyAmountInput');
      const amt = Math.trunc(Math.abs(Number(inp?.value) || 0));
      if (!amt) return showToast('أدخل كمية روبي أكبر من صفر.', true);
      const addBtn = $('quOwnerAddRubyBtn');
      const dedBtn = $('quOwnerDeductRubyBtn');
      try {
        if (addBtn) addBtn.disabled = true;
        if (dedBtn) dedBtn.disabled = true;
        const delta = isAdd ? amt : -amt;
        const adjRes = await api('/api/owner/bank/adjust', {
          method: 'POST',
          body: {
            userId: targetUserId,
            targetKey: u.key,
            rubyDelta: delta,
            activityDelta: 0,
            reason: isAdd ? 'إضافة روبي من الملف الشخصي' : 'خصم روبي من الملف الشخصي'
          }
        });
        const nextCoins = adjRes?.user?.coins ?? Math.max(0, (Number(u.coins) || 0) + delta);
        u.coins = nextCoins;
        if ($('quProfileRubyBalanceVal')) $('quProfileRubyBalanceVal').textContent = String(nextCoins);
        if ($('quInfoCoinsVal')) $('quInfoCoinsVal').textContent = `${nextCoins} روبي`;
        if ($('quHeroCoinsVal')) $('quHeroCoinsVal').textContent = `${nextCoins} روبي`;
        patchUserInLists({ ...u, coins: nextCoins });
        showToast(isAdd ? `💎 تمت إضافة ${amt} روبي إلى رصيد ${u.name}!` : `➖ تم خصم ${amt} روبي من رصيد ${u.name}.`);
        if (isAdd && amt > 0) {
          broadcastRubyGiftDualNotifications({
            targetKey: u.key || `user:${targetUserId}`,
            targetName: u.name || 'عضو',
            targetFirebaseUid: u.firebaseUid || '',
            amount: amt,
            roomId: state.currentRoom?.id || 'general',
            roomName: state.currentRoom?.name || 'الغرفة العامة'
          }).catch(() => {});
        }
      } catch (err) {
        showToast(err.message, true);
      } finally {
        if (addBtn) addBtn.disabled = false;
        if (dedBtn) dedBtn.disabled = false;
      }
    };

    $('quOwnerAddRubyBtn')?.addEventListener('click', () => applyOwnerRubyAdjustment(true));
    $('quOwnerDeductRubyBtn')?.addEventListener('click', () => applyOwnerRubyAdjustment(false));

    $('quSaveCustomPermsBtn')?.addEventListener('click', async () => {
      if (!isOwner || !targetUserId) return;
      const saveBtn = $('quSaveCustomPermsBtn');
      const prevHtml = saveBtn ? saveBtn.innerHTML : '';
      const nextCustomPerms = {};
      $('quOwnerCustomPermsCard')?.querySelectorAll('.qu-custom-perm-chk').forEach((chk) => {
        if (chk.dataset.cperm && chk.checked) nextCustomPerms[chk.dataset.cperm] = true;
      });
      try {
        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        const savedMap = await saveUserCustomPermissionsToFirebase(targetUserId, nextCustomPerms);
        u.customPermissions = savedMap;
        patchUserInLists({ ...u, customPermissions: savedMap });
        showToast(`🛡️ تم حفظ الصلاحيات الاستثنائية للعضو "${u.name}" بنجاح!`);
      } catch (err) {
        showToast(err?.message || 'تعذر حفظ الصلاحيات الاستثنائية.', true);
      } finally {
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ الصلاحيات الاستثنائية';
        }
      }
    });

    $('quCoinsBtn')?.addEventListener('click', () => {
      if (!targetUserId) return;
      showInlinePrompt({
        title: `<i class="fa-solid fa-gem" style="color:#be123c;"></i> منح عملات / روبي لـ "${escapeHtml(u.name)}"`,
        htmlBody: `<input type="number" id="quInlineRubyAmount" value="100" min="-100000" max="100000" placeholder="الكمية (+ لإضافة أو - للخصم)" />`,
        confirmText: 'تطبيق الرصيد',
        onConfirm: async (_box, done) => {
          const amount = Math.trunc(Number($('quInlineRubyAmount')?.value) || 0);
          if (!amount) return showToast('أدخل كمية صحيحة.', true);
          try {
            const res = await api('/api/mod/give-coins', { method: 'POST', body: { userId: targetUserId, amount } });
            const nextCoins = res?.coins ?? Math.max(0, Number(u.coins || 0) + amount);
            u.coins = nextCoins;
            if ($('quHeroCoinsVal')) $('quHeroCoinsVal').textContent = `${nextCoins} روبي`;
            if ($('quProfileRubyBalanceVal')) $('quProfileRubyBalanceVal').textContent = String(nextCoins);
            if ($('quInfoCoinsVal')) $('quInfoCoinsVal').textContent = `${nextCoins} روبي`;
            patchUserInLists({ ...u, coins: nextCoins });
            showToast(`تم تحديث رصيد ${u.name} (${amount >= 0 ? `+${amount}` : amount} روبي).`);
            if (amount > 0) {
              broadcastRubyGiftDualNotifications({
                targetKey: u.key || `user:${targetUserId}`,
                targetName: u.name || 'عضو',
                targetFirebaseUid: u.firebaseUid || '',
                amount,
                roomId: state.currentRoom?.id || 'general',
                roomName: state.currentRoom?.name || 'الغرفة العامة'
              }).catch(() => {});
            }
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    $('quGrantFrameBtn')?.addEventListener('click', async () => {
      if (!targetUserId || !isOwner) return;
      if (!Array.isArray(state.shopItems?.frames) || state.shopItems.frames.length <= 1) {
        try {
          const shopRes = await api('/api/shop/items');
          if (shopRes) state.shopItems = { ...state.shopItems, ...shopRes };
        } catch {
          // fallback
        }
      }
      const framesList = (state.shopItems?.frames || []).filter((f) => f && f.id !== 'none');
      if (!framesList.length) return showToast('لا توجد إطارات متاحة حالياً.', true);
      const frameOpts = framesList
        .map((f) => `<option value="${escapeHtml(f.id)}" ${f.id === u.avatarFrame ? 'selected' : ''}>${escapeHtml(f.label)} (${f.isFree || Number(f.price || 0) === 0 ? 'مجاني' : `${Number(f.price || 0)} روبي`})</option>`)
        .join('');
      showInlinePrompt({
        title: `<i class="fa-solid fa-crown" style="color:#f59e0b;"></i> منح وتطبيق إطار لـ "${escapeHtml(u.name)}"`,
        htmlBody: `
          <select id="quInlineGrantFrameSel">${frameOpts}</select>
          <select id="quInlineGrantDurationSel">
            <option value="permanent">دائم</option>
            <option value="monthly">شهري (30 يوماً)</option>
          </select>
        `,
        confirmText: 'منح وتطبيق الإطار',
        onConfirm: async (_box, done) => {
          const frameId = $('quInlineGrantFrameSel')?.value || '';
          const durationType = $('quInlineGrantDurationSel')?.value || 'permanent';
          if (!frameId) return showToast('اختر إطاراً أولاً.', true);
          try {
            const res = await api('/api/admin/store/grant', {
              method: 'POST',
              body: { userId: targetUserId, frameId, durationType }
            });
            u.avatarFrame = res?.user?.avatarFrame || frameId;
            if (res?.user?.ownedFrames) u.ownedFrames = res.user.ownedFrames;
            const slot = $('quAvatarRenderSlot');
            if (slot) slot.innerHTML = formatAvatarHTML(u, 'profile-avatar-85');
            patchUserInLists(u);
            renderRoomUsers();
            showToast(`تم منح وتطبيق الإطار على "${u.name}" وحفظه في Firebase!`);
            done();
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    $('quXBanBtn')?.addEventListener('click', () => openSmartBanPrompt('xban'));

    $('quBanBtn')?.addEventListener('click', () => openSmartBanPrompt('device'));

    $('quDeleteAccountBtn')?.addEventListener('click', () => {
      if (!targetUserId) return;
      showInlinePrompt({
        title: `<i class="fa-solid fa-user-slash" style="color:#dc2626;"></i> حذف حساب "${escapeHtml(u.name)}" نهائياً؟`,
        htmlBody: '<div class="muted" style="font-size:11.5px;">سيتم مسح الحساب بالكامل من قاعدة البيانات ولا يمكن التراجع.</div>',
        confirmText: 'نعم، احذف الحساب',
        danger: true,
        onConfirm: async (_box, done) => {
          try {
            await api('/api/mod/delete-account', { method: 'POST', body: { userId: targetUserId } });
            showToast('تم حذف حساب العضو نهائياً.');
            done();
            closeModal('quickUserModal');
          } catch (err) {
            showToast(err.message, true);
          }
        }
      });
    });

    if (canSupremeManageMedia) {
      const applyTargetUserMediaUpdate = (updatedUser) => {
        if (!updatedUser) return;
        u.avatarUrl = updatedUser.avatarUrl || '';
        u.coverUrl = updatedUser.coverUrl || '';
        patchUserInLists(u);
        const covBustUrl = withSafeExternalCacheBust(u.coverUrl, getUserMediaBustToken(u));
        const slot = $('quAvatarRenderSlot');
        if (slot) slot.innerHTML = formatAvatarHTML(u, 'profile-avatar-85');
        $('quOwnerAvatarDelBtn')?.classList.toggle('hidden', !u.avatarUrl);
        $('quOwnerCoverDelBtn')?.classList.toggle('hidden', !u.coverUrl);

        const coverHero = $('quCoverHero');
        if (coverHero) {
          coverHero.classList.toggle('has-cover-img', Boolean(u.coverUrl));
          coverHero.style.backgroundImage = covBustUrl ? `url('${covBustUrl}')` : '';
          let cImg = coverHero.querySelector('.profile-cover-img');
          if (covBustUrl) {
            if (!cImg) {
              cImg = document.createElement('img');
              cImg.className = 'profile-cover-img';
              cImg.loading = 'lazy';
              cImg.decoding = 'async';
              cImg.alt = '';
              coverHero.insertBefore(cImg, coverHero.firstChild);
            }
            cImg.src = covBustUrl;
          } else if (cImg) {
            cImg.remove();
          }
        }
        [state.roomUsers, state.onlineUsers, state.persistentMembers].forEach((arr) => {
          const match = Array.isArray(arr) ? arr.find((x) => x.key === u.key) : null;
          if (match) {
            match.avatarUrl = u.avatarUrl;
            match.coverUrl = u.coverUrl;
          }
        });
      };

      const sendOwnerMediaUpload = async (kind, file) => {
        if (!file) return;
        const lbl = document.querySelector(kind === 'cover' ? 'label[for="quOwnerCoverFile"]' : 'label[for="quOwnerAvatarFile"]');
        const prevLblHtml = lbl ? lbl.innerHTML : '';
        if (lbl) {
          lbl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
          lbl.style.pointerEvents = 'none';
          lbl.style.opacity = '0.7';
        }
        try {
          const processed = await processAppImageFile(file, kind === 'cover' ? 'cover' : 'avatar');
          const res = await api(`/api/admin/users/${targetUserId}/media`, {
            method: 'POST',
            timeoutMs: 0,
            body: { kind, imageData: processed.dataUrl, fileName: processed.fileName || `${kind}.jpg` }
          });
          applyTargetUserMediaUpdate(res?.user);
          showToast(kind === 'cover' ? 'تم الحفظ ✓ — تم تحديث غلاف العضو.' : 'تم الحفظ ✓ — تم تحديث صورة العضو.');
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ الصورة، يرجى المحاولة مرة أخرى.', true);
        } finally {
          if (lbl) {
            lbl.innerHTML = prevLblHtml;
            lbl.style.pointerEvents = '';
            lbl.style.opacity = '';
          }
        }
      };

      $('quOwnerAvatarFile')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (f) sendOwnerMediaUpload('avatar', f);
        e.target.value = '';
      });
      $('quOwnerCoverFile')?.addEventListener('change', (e) => {
        const f = e.target.files?.[0];
        if (f) sendOwnerMediaUpload('cover', f);
        e.target.value = '';
      });

      $('quOwnerAvatarDelBtn')?.addEventListener('click', async () => {
        try {
          const res = await api(`/api/admin/users/${targetUserId}/media`, {
            method: 'POST',
            body: { kind: 'avatar', mode: 'delete' }
          });
          applyTargetUserMediaUpdate(res?.user);
          showToast('تم حذف الصورة الشخصية للعضو.');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      $('quOwnerCoverDelBtn')?.addEventListener('click', async () => {
        try {
          const res = await api(`/api/admin/users/${targetUserId}/media`, {
            method: 'POST',
            body: { kind: 'cover', mode: 'delete' }
          });
          applyTargetUserMediaUpdate(res?.user);
          showToast('تم حذف غلاف العضو.');
        } catch (err) {
          showToast(err.message, true);
        }
      });

      const openSmallOwnerCredPrompt = ({ mode }) => {
        document.getElementById('quOwnerSmallCredBackdrop')?.remove();
        const isEmail = mode === 'email';
        const wrap = document.createElement('div');
        wrap.id = 'quOwnerSmallCredBackdrop';
        wrap.className = 'qu-small-prompt-backdrop';
        wrap.innerHTML = `
          <div class="qu-small-prompt-card" role="dialog" aria-modal="true">
            <div class="qu-small-prompt-head">
              <strong><i class="fa-solid ${isEmail ? 'fa-envelope' : 'fa-key'}" style="color:#fbbf24;"></i> ${isEmail ? 'تغيير البريد الإلكتروني للعضو' : 'تغيير كلمة مرور العضو'}</strong>
              <button type="button" class="btn-secondary btn-xs" id="quSmallCredCloseBtn" style="min-height:26px;padding:2px 8px;">✕</button>
            </div>
            <div class="muted" style="font-size:11.5px;">العضو: <strong>${escapeHtml(u.name || '')}</strong></div>
            <input
              type="${isEmail ? 'email' : 'password'}"
              id="quSmallCredInput"
              value="${isEmail ? escapeHtml(u.email || '') : ''}"
              placeholder="${isEmail ? 'أدخل البريد الإلكتروني الجديد...' : 'كلمة المرور الجديدة (5 أحرف فأكثر)...'}"
              autocomplete="off"
            />
            <div class="inline-row" style="justify-content:flex-end;gap:8px;">
              <button type="button" id="quSmallCredCancelBtn" class="btn-secondary btn-xs">إلغاء</button>
              <button type="button" id="quSmallCredSaveBtn" class="btn-primary btn-xs"><i class="fa-solid fa-check"></i> حفظ في Firebase</button>
            </div>
          </div>
        `;
        document.body.appendChild(wrap);
        const inp = $('quSmallCredInput');
        setTimeout(() => inp?.focus(), 40);
        const closePrompt = () => wrap.remove();
        wrap.addEventListener('click', (ev) => {
          if (ev.target === wrap) closePrompt();
        });
        $('quSmallCredCloseBtn')?.addEventListener('click', closePrompt);
        $('quSmallCredCancelBtn')?.addEventListener('click', closePrompt);
        $('quSmallCredSaveBtn')?.addEventListener('click', async () => {
          const val = (inp?.value || '').trim();
          if (isEmail) {
            if (!val || !val.includes('@')) return showToast('أدخل بريداً إلكترونياً صحيحاً.', true);
          } else if (val.length < 5) {
            return showToast('كلمة المرور يجب أن تكون 5 أحرف على الأقل.', true);
          }
          const saveBtn = $('quSmallCredSaveBtn');
          try {
            if (saveBtn) saveBtn.disabled = true;
            const payload = isEmail ? { email: val } : { password: val };
            const res = await api(`/api/admin/users/${targetUserId}`, { method: 'PUT', body: payload });
            if (isEmail && res?.user?.email) u.email = res.user.email;
            showToast(isEmail ? 'تم تحديث البريد الإلكتروني وحفظه في Firebase!' : 'تم تحديث كلمة المرور وحفظها في Firebase!');
            closePrompt();
          } catch (err) {
            showToast(err.message, true);
          } finally {
            if (saveBtn) saveBtn.disabled = false;
          }
        });
      };

      $('quOwnerEmailBtn')?.addEventListener('click', () => openSmallOwnerCredPrompt({ mode: 'email' }));
      $('quOwnerPassBtn')?.addEventListener('click', () => openSmallOwnerCredPrompt({ mode: 'password' }));
    }

    if (isTargetOwner && !opts?.skipIntro && !state.ownerProfileIntro?.loaded) {
      await Promise.race([
        loadOwnerProfileIntroFromFirebase({ force: true }),
        new Promise((resolve) => setTimeout(() => resolve(state.ownerProfileIntro), 1200))
      ]).catch(() => {});
    }

    const revealOwnerProfileModal = () => {
      openModal('quickUserModal');
      if (hasMusic) {
        playProfileMusic(u.profileMusic, { silentAutoplayError: true, forceRestart: true });
      }
      if (opts?.initialTab === 'admin' && showAdminTab) {
        $('quTabsBar')?.querySelector('.qu-tab[data-qu-tab="admin"]')?.click();
        const actionMap = {
          warn: 'quWarnBtn',
          mute: 'quMuteBtn',
          kick: 'quKickBtn',
          ban: 'quBanBtn',
          clear_room: 'quClearRoomBtn'
        };
        const targetBtnId = opts?.initialAction ? actionMap[opts.initialAction] : '';
        if (targetBtnId) $(targetBtnId)?.click();
      }
    };

    const introCfg = isTargetOwner && !opts?.skipIntro ? state.ownerProfileIntro : null;
    const shouldShowOwnerIntro = Boolean(isTargetOwner && introCfg?.enabled && introCfg?.mediaUrl);
    if (shouldShowOwnerIntro) {
      $('quickUserModal')?.classList.add('hidden');
      const overlay = document.createElement('div');
      overlay.id = 'quOwnerIntroOverlay';
      overlay.className = 'owner-profile-intro-overlay';
      overlay.innerHTML = `
        <div class="owner-profile-intro-stage">
          <img id="quOwnerIntroImg" class="owner-profile-intro-img" src="${escapeHtml(introCfg.mediaUrl)}" alt="انيميشن المالك" loading="eager" decoding="async" />
          <button type="button" id="quOwnerIntroSkipBtn" class="owner-profile-intro-skip-btn" aria-label="تخطي">تخطي ×</button>
          <div class="owner-profile-intro-footer">
            <span class="owner-profile-intro-badge"><i class="fa-solid fa-crown"></i> المالك</span>
            <div class="owner-profile-intro-progress-wrap"><div class="owner-profile-intro-progress-bar"></div></div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      let dismissed = false;
      const dismissOwnerIntroOverlay = () => {
        if (dismissed) return;
        dismissed = true;
        if (ownerProfileIntroHideTimer) {
          clearTimeout(ownerProfileIntroHideTimer);
          ownerProfileIntroHideTimer = null;
        }
        revealOwnerProfileModal();
        overlay.classList.add('is-fading-out');
        ownerProfileIntroRemoveTimer = setTimeout(() => {
          overlay.remove();
          ownerProfileIntroRemoveTimer = null;
        }, 420);
      };

      overlay.querySelector('#quOwnerIntroSkipBtn')?.addEventListener('click', dismissOwnerIntroOverlay);
      overlay.querySelector('#quOwnerIntroImg')?.addEventListener('error', dismissOwnerIntroOverlay);
      ownerProfileIntroHideTimer = setTimeout(dismissOwnerIntroOverlay, 3000);
      return;
    }

    revealOwnerProfileModal();
  }

  // ==========================================
  // GIFTS PICKER & CELEBRATION OVERLAY
  // ==========================================
  async function openGiftModal(targetUser) {
    state.giftTarget = targetUser;
    $('giftTargetName').textContent = targetUser.name || 'العضو';
    $('giftModalCoins').textContent = String(state.user?.coins || 0);

    if (state.giftsCatalog.length === 0) {
      const res = await api('/api/gifts/catalog').catch(() => ({ gifts: [] }));
      state.giftsCatalog = res.gifts || [];
    }

    $('giftCatalogGrid').innerHTML = state.giftsCatalog.map((g) => `
      <div class="gift-card">
        <div class="gift-emoji-big">${g.emoji}</div>
        <strong>${escapeHtml(g.name)}</strong>
        <span class="muted">السعر: ${g.cost} 💰 • هدية +${g.reward} 💰</span>
        <button type="button" class="btn-primary btn-xs send-gift-pick-btn" data-gift-id="${g.id}">إرسال</button>
      </div>
    `).join('');

    $('giftCatalogGrid').querySelectorAll('.send-gift-pick-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          btn.disabled = true;
          const res = await api('/api/gifts/send', {
            method: 'POST',
            body: {
              toKey: targetUser.key,
              toName: targetUser.name,
              giftId: btn.dataset.giftId,
              roomId: state.currentRoom?.id || ''
            }
          });
          if (res.user) {
            state.user = res.user;
            renderUserIdentity();
          }
          showToast(`تم إرسال ${res.tx.gift_emoji} ${res.tx.gift_name} إلى ${targetUser.name}!`);
          closeModal('giftModal');
        } catch (err) {
          showToast(err.message, true);
          btn.disabled = false;
        }
      });
    });

    openModal('giftModal');
  }

  function showGiftCelebration(tx) {
    $('giftOverlayEmoji').textContent = tx.gift_emoji || '🎁';
    $('giftOverlayTitle').textContent = `هدية ${tx.gift_name || ''}!`;
    $('giftOverlaySubtitle').textContent = `من "${tx.from_name}" إلى "${tx.to_name}"`;
    $('giftOverlay').classList.remove('hidden');
    playNotificationChime('gift');
    setTimeout(() => $('giftOverlay').classList.add('hidden'), 3200);
  }

  // ==========================================
  // CLASSIC 4-TAB OWN PROFILE & 8 ADD-ONS MODAL
  // ==========================================
  const PROFILE_MUSIC_PRESETS = [
    { id: 'preset:calm_lofi', label: 'أنغام هادئة', desc: 'إيقاع ناعم مريح لزوار ملفك' },
    { id: 'preset:royal_oud', label: 'نغمة ملكية', desc: 'أوتار عود كلاسيكية فاخرة' },
    { id: 'preset:ambient_stars', label: 'أوتار ليلية', desc: 'مقطوعة ليلية حالمة' }
  ];

  const MUSIC_LABEL_MAP = {
    'preset:calm_lofi': 'أنغام هادئة',
    'preset:royal_oud': 'نغمة ملكية',
    'preset:ambient_stars': 'أوتار ليلية'
  };

  function closeCustomizeSubModal() {
    $('custSubEditorModal')?.classList.add('hidden');
    if ($('custSubEditorBody')) $('custSubEditorBody').innerHTML = '';
    if ($('custSubEditorFooter')) {
      $('custSubEditorFooter').innerHTML = '';
      $('custSubEditorFooter').classList.add('hidden');
    }
    state.activeCustSubEditor = '';
  }

  function refreshCustomizeDynamicSubtitles() {
    const u = state.user;
    if (!u) return;
    const isGuestUser = Boolean(u.isGuest || u.role === 'guest');
    const cf = getMergedUserCustomFields(u);
    const priv = parsePrivacySettings(u);
    const privCount = Object.values(priv).filter(Boolean).length;
    const ignoredCount = getIgnoredUserKeys().length;
    const borderCfg = parseColoredBorderConfig(u);
    const accentHex = getProfileAccentColor(u);
    const activeMusic = String(u.profileMusic || '').trim();
    const isAutoLogin = (() => {
      try {
        return localStorage.getItem(LOGIN_AUTO_PREF_KEY) !== '0';
      } catch {
        return true;
      }
    })();

    const setSub = (id, text) => {
      const el = $(id);
      if (el) el.textContent = text;
    };

    setSub('acctSub_edit_data', [u.age ? `${u.age} سنة` : '', u.gender || '', u.country || ''].filter(Boolean).join(' • ') || 'العمر، الجنس، الدولة، العائلة');
    setSub('acctSub_edit_bio', u.bio ? String(u.bio).slice(0, 42) : 'النبذة التعريفية والحقول المخصصة');
    setSub('acctSub_edit_name', u.displayName || u.name || '');
    setSub('acctSub_edit_status', u.statusText || 'متاح الآن');
    setSub('acctSub_mini_msg', cf.mini_msg ? String(cf.mini_msg).slice(0, 40) : 'عبارة تظهر أسفل اسمك في البروفايل');
    setSub('acctSub_name_color', `${u.nameColor || '#f8fafc'} • ${cf.ui_name_font_family || u.fontFamily || 'Cairo'}`);
    setSub('acctSub_msg_color', `${u.textColor || '#e2e8f0'} • ${cf.ui_msg_font_family || u.fontFamily || 'Cairo'}`);
    setSub('acctSub_privacy', `${privCount} من 7 بنود ظاهرة`);
    setSub('acctSub_sounds', state.soundMuted ? 'مكتوم' : `الصوت ${readEffectiveSoundVolume()} / 10`);
    setSub('acctSub_records', isGuestUser ? 'متاح للأعضاء المسجلين' : 'رابط الملف والدعوات وسجل التفاعل');

    const acceptedFriends = (state.social?.friends || []).filter((f) => f.status === 'accepted').length;
    const pendingFriends = (state.social?.friends || []).filter((f) => f.status !== 'accepted').length;
    setSub('optSub_friends', pendingFriends ? `${acceptedFriends} صديق • ${pendingFriends} طلب معلق` : `${acceptedFriends} صديق`);
    setSub('optSub_ignore', ignoredCount ? `${ignoredCount} عضو متجاهل` : 'لا يوجد أعضاء في قائمة التجاهل');
    setSub('optSub_pm_settings', u.allowPm !== false ? 'الخاص مفتوح' : 'الخاص مغلق');
    setSub('optSub_rank_status', `${getRank(u.role).label} • المستوى ${Math.max(1, Number(u.level) || Number(getRank(u.role).power) || 1)}`);
    setSub('optSub_lang_location', `${u.language || 'العربية'}${u.country ? ` • ${u.country}` : ''}`);
    setSub('optSub_login_pref', isAutoLogin ? 'تذكر الجلسة تلقائياً: مفعل' : 'تسجيل يدوي عند الدخول');
    setSub('optSub_edit_email', u.email || 'لم يتم إضافة بريد');
    setSub('optSub_edit_password', 'تحديث كلمة المرور الحالية');
    setSub('optSub_logout_opts', 'إدارة الجلسة وتسجيل الخروج');
    setSub('optSub_delete_account', isExclusiveOwnerObj(u) ? 'محمي لحساب المالك' : 'تقديم طلب حذف الحساب');

    const frameObj = (state.shopItems?.frames || []).find((f) => f.id === (u.avatarFrame || 'none'));
    const shineObj = (state.shopItems?.shines || []).find((s) => s.id === (u.nameShine || 'none'));
    const bgEffObj = (state.shopItems?.profileBackgrounds || []).find((b) => b.id === (u.profileBgEffect || 'none'));
    setSub('addonBadge_frames', frameObj && frameObj.id !== 'none' ? frameObj.label : 'بدون إطار');
    setSub('addonBadge_shine', shineObj && shineObj.id !== 'none' ? shineObj.label : 'افتراضي');
    setSub('addonBadge_avatar', u.avatarUrl ? 'صورة مفعلة' : 'حرف افتراضي');
    setSub('addonBadge_name_bg', u.nameBgColor ? u.nameBgColor : 'شفاف');
    setSub('addonBadge_name_glow', u.neonColor ? 'توهج مفعل' : 'عادي');
    setSub('addonBadge_profile_colors', accentHex || (bgEffObj && bgEffObj.id !== 'none' ? bgEffObj.label : 'كلاسيكي'));
    setSub('addonBadge_colored_border', state.simpleMode ? 'معطل بالبسيط' : (borderCfg ? `${borderCfg.color}` : 'غير مفعل'));
    setSub('addonBadge_profile_music', activeMusic ? (MUSIC_LABEL_MAP[activeMusic] || 'MP3 مرفوع') : 'بدون موسيقى');
  }

  async function openCustomizeModal(initialTab = 'account') {
    if (!state.user) return;
    if (!ensureChatAppShellMounted()) return;
    const isGuestUser = Boolean(state.user.isGuest || state.user.role === 'guest');

    try {
      const promises = [api('/api/shop/items')];
      if (!isGuestUser) promises.push(api('/api/social/state'));
      const [shopRes, socialRes] = await Promise.all(promises);
      if (shopRes) state.shopItems = { ...state.shopItems, ...shopRes };
      if (socialRes) state.social = { ...state.social, ...socialRes };
    } catch {
      // ignore fallback
    }

    const u = state.user;
    if (typeof clearPendingProfileMediaPreviews === 'function') {
      clearPendingProfileMediaPreviews();
    } else {
      state.pendingAvatarDataUrl = undefined;
      state.pendingCoverDataUrl = undefined;
      state.pendingAvatarBlob = null;
      state.pendingCoverBlob = null;
    }
    syncProfileUploadControlsForRole(u);
    $('custCoverHero')?.classList.remove('cover-preview-clean');
    document.querySelector('#customizeModal .profile-luxury-card')?.classList.remove('profile-card-preview-mode');
    if ($('custCoverPreviewToggleBtn')) {
      $('custCoverPreviewToggleBtn').classList.remove('active');
      $('custCoverPreviewToggleBtn').innerHTML = '<i class="fa-solid fa-eye"></i>';
    }

    $('custGuestUpgradeCard')?.classList.toggle('hidden', !isGuestUser);
    $('custAccountRegisteredList')?.classList.toggle('hidden', isGuestUser);

    const isOwner = isExclusiveOwnerObj(u);
    const canPubNews = !isGuestUser && (isOwner || hasPerm('publish_news'));
    const canSendAdminBroadcast = !isGuestUser && (isOwner || hasPerm('access_panel'));
    const canAdminTab = canPubNews || canSendAdminBroadcast;
    $('custAdminQuickTabBtn')?.classList.toggle('hidden', !canAdminTab);
    $('custAdminQuickNewsBtn')?.classList.toggle('hidden', !canPubNews);
    $('custAdminQuickBroadcastBtn')?.classList.toggle('hidden', !canSendAdminBroadcast);
    $('custAdminOwnerFullWrap')?.classList.toggle('hidden', !isOwner);

    const canAvatar = !isGuestUser && (isOwner || passesSettingRankThreshold('min_rank_avatar', 'member'));
    const canCover = !isGuestUser && (isOwner || passesSettingRankThreshold('min_rank_cover', 'member'));
    $('custUploadAvatarBtn')?.classList.toggle('hidden', !canAvatar);
    $('custDeleteAvatarBtn')?.classList.toggle('hidden', !canAvatar || !u.avatarUrl);
    $('custUploadCoverBtn')?.classList.toggle('hidden', !canCover);
    $('custDeleteCoverBtn')?.classList.toggle('hidden', !canCover || !u.coverUrl);

    // Gifts & Friends pane population
    const friends = isGuestUser ? [] : (state.social.friends || []);
    if ($('custFriendsList')) {
      $('custFriendsList').innerHTML = friends.length
        ? friends.slice(0, 10).map((f) => `
            <div class="admin-list-card">
              <div><strong>${escapeHtml(f.friend_name)}</strong><div class="muted">${f.status === 'accepted' ? 'صديق' : 'طلب معلق'}</div></div>
              <button type="button" class="btn-secondary btn-xs cust-fr-pm" data-fk="${escapeHtml(f.friend_key)}" data-fn="${escapeHtml(f.friend_name)}">مراسلة</button>
            </div>
          `).join('')
        : `<div class="muted" style="text-align:center;padding:10px;">${isGuestUser ? 'سجّل عضوية دائمة لإضافة الأصدقاء.' : 'لا يوجد أصدقاء مضافون بعد.'}</div>`;
      $('custFriendsList').querySelectorAll('.cust-fr-pm').forEach((b) => {
        b.addEventListener('click', () => {
          closeModal('customizeModal');
          openSocialModal('pm', { key: b.dataset.fk, name: b.dataset.fn });
        });
      });
    }

    if ($('custCoinsBalance')) $('custCoinsBalance').textContent = String(u.coins || 0);
    if ($('custGiftsReceivedCount')) $('custGiftsReceivedCount').textContent = String(u.giftsReceived || 0);
    if ($('custGiftsSentCount')) $('custGiftsSentCount').textContent = String(u.giftsSent || 0);
    if ($('custActivityPoints')) $('custActivityPoints').textContent = String(u.activityPoints || 0);
    const recList = isGuestUser ? [] : (state.social.myGifts?.received || []);
    if ($('custReceivedGiftsList')) {
      $('custReceivedGiftsList').innerHTML = recList.length
        ? recList.map((g) => `
            <div class="gift-card">
              <div class="gift-emoji-big">${escapeHtml(g.gift_emoji || '🎁')}</div>
              <strong>${escapeHtml(g.gift_name)}</strong>
              <span class="muted">من: ${escapeHtml(g.from_name)}</span>
            </div>
          `).join('')
        : '<div class="muted" style="grid-column:1/-1;text-align:center;padding:10px;">لم تستلم هدايا بعد.</div>';
    }

    if ($('custRelationsBox')) {
      $('custRelationsBox').innerHTML = `
        <div class="admin-list-card">
          <div>
            <strong><i class="fa-solid fa-crown" style="color:#d97706;"></i> العائلة الملكية</strong>
            <div class="muted">${u.vipFamily ? escapeHtml(u.vipFamily) : 'اضبط اسم عائلتك من "تحرير البيانات"'}</div>
          </div>
          <strong>${friends.filter((f) => f.status === 'accepted').length} صديق</strong>
        </div>
      `;
    }

    document.querySelector('#customizeModal .cust-tab[data-cust-tab="gifts"]')?.classList.toggle('hidden', isGuestUser);
    document.querySelector('#customizeModal .cust-tab[data-cust-tab="options"]')?.classList.toggle('hidden', isGuestUser);
    document.querySelector('#customizeModal .cust-tab[data-cust-tab="addons"]')?.classList.toggle('hidden', isGuestUser);

    let resolvedTab = normalizeCustomizeTabKey(initialTab);
    if (isGuestUser && resolvedTab !== 'account') resolvedTab = 'account';
    if (resolvedTab === 'admin' && !canAdminTab) resolvedTab = 'account';
    switchCustomizeTab(resolvedTab);
    updateCustomizePreview();
    openModal('customizeModal');
  }

  function renderCustomizeAddonsGrids(canAddons, canBgEff = canAddons) {
    const u = state.user;
    if (!u) return;

    if ($('custBgEffectsGrid')) {
      const bgHtml = (state.shopItems.profileBackgrounds || []).map((bg) => `
        <div class="addon-card ${(u.profileBgEffect || 'none') === bg.id ? 'active' : ''}">
          <div class="bg-swatch-mini ${bg.id !== 'none' ? `bg-effect-${bg.id}` : ''}"></div>
          <strong style="font-size:12px;">${escapeHtml(bg.label)}</strong>
          <button type="button" class="btn-primary btn-xs pick-bg-effect-btn" data-bg-id="${bg.id}" ${!canBgEff && bg.id !== 'none' ? 'disabled' : ''}>
            ${(u.profileBgEffect || 'none') === bg.id ? 'مفعل' : 'تطبيق'}
          </button>
        </div>
      `).join('');
      $('custBgEffectsGrid').innerHTML = bgHtml;
      $('custBgEffectsGrid').querySelectorAll('.pick-bg-effect-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('/api/shop/equip', { method: 'POST', body: { type: 'bg_effect', itemId: btn.dataset.bgId } });
            state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تم تحديث خلفية البطاقة الملكية.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    if ($('custShineGrid')) {
      $('custShineGrid').innerHTML = (state.shopItems.shines || []).map((s) => `
        <div class="addon-card ${u.nameShine === s.id ? 'active' : ''}">
          <div class="${s.id !== 'none' ? `shine-${s.id}` : ''}" style="font-weight:800;font-size:15px;">${escapeHtml(u.name || 'نموذج')}</div>
          <span class="muted">${escapeHtml(s.label)}</span>
          <button type="button" class="btn-primary btn-xs pick-shine-btn" data-shine-id="${s.id}" ${!canAddons && s.id !== 'none' ? 'disabled' : ''}>
            ${u.nameShine === s.id ? 'مفعل' : 'تفعيل'}
          </button>
        </div>
      `).join('');

      $('custShineGrid').querySelectorAll('.pick-shine-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('/api/shop/equip', { method: 'POST', body: { type: 'shine', itemId: btn.dataset.shineId } });
            state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تم تحديث لمعة الاسم.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    if ($('custFramesGrid')) {
      const ownedFramesList = Array.isArray(u.ownedFrames) ? u.ownedFrames : [];
      const isOwnerSelf = u.role === 'site_owner';
      const allFrames = (state.shopItems.frames || []).filter((f) => f.id !== 'none' && (!f.ownerOnly || isOwnerSelf));
      const framesHtml = allFrames.map((f) => {
        const price = Number(f.price || 0);
        const isFreeFrame = !f.ownerOnly && (Boolean(f.isFree) || price === 0);
        const owned = isOwnerSelf || isFreeFrame || ownedFramesList.includes(f.id);
        const canAfford = (Number(u.coins) || 0) >= price;
        return `
          <div class="addon-card store-frame-card ${u.avatarFrame === f.id ? 'active' : ''}">
            <div class="store-avatar-stage">${formatAvatarHTML({ ...u, avatarFrame: f.id }, 'lg')}</div>
            <strong style="font-size:12px;">${escapeHtml(f.label)}</strong>
            ${isFreeFrame
              ? '<span class="store-free-badge"><i class="fa-solid fa-sparkles"></i> مجاني</span>'
              : owned
                ? '<span class="store-owned-badge"><i class="fa-solid fa-check"></i> مملوك</span>'
                : `<span class="store-price-pill"><i class="fa-solid fa-gem"></i> ${price} روبي</span>`}
            <div class="addon-card-actions">
              ${u.avatarFrame === f.id
                ? '<button type="button" class="btn-danger btn-xs remove-frame-btn">إزالة</button>'
                : owned
                  ? `<button type="button" class="btn-primary btn-xs equip-frame-btn" data-frame-id="${escapeHtml(f.id)}">تفعيل</button>`
                  : `<button type="button" class="btn-primary btn-xs buy-frame-btn" style="background:${canAfford ? '#be123c' : '#475569'};" data-frame-id="${escapeHtml(f.id)}" data-price="${price}" ${canAfford ? '' : 'disabled'}>${canAfford ? 'شراء بالروبي' : 'روبي غير كافٍ'}</button>`}
            </div>
          </div>
        `;
      }).join('');
      const gridEl = $('custFramesGrid');
      gridEl.innerHTML = framesHtml || '<div class="muted" style="grid-column:1/-1;text-align:center;padding:12px;">لا توجد إطارات متاحة حالياً.</div>';
      gridEl.querySelectorAll('.equip-frame-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('/api/shop/equip', { method: 'POST', body: { type: 'frame', itemId: btn.dataset.frameId } });
            state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تم تفعيل الإطار بنجاح!');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
      gridEl.querySelectorAll('.buy-frame-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const price = Number(btn.dataset.price || 0);
          if ((Number(state.user?.coins) || 0) < price) {
            return showToast('رصيد الروبي غير كافٍ للشراء.', true);
          }
          try {
            const res = await api('/api/shop/buy', { method: 'POST', body: { type: 'frame', itemId: btn.dataset.frameId } });
            if (res?.user) state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            if ($('custCoinsBalance')) $('custCoinsBalance').textContent = String(state.user?.coins || 0);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تم شراء وتفعيل الإطار بالروبي بنجاح!');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
      gridEl.querySelectorAll('.remove-frame-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('/api/shop/equip', { method: 'POST', body: { type: 'frame', itemId: 'none' } });
            state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تمت إزالة الإطار.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }

    if ($('custNameplatesGrid')) {
      $('custNameplatesGrid').innerHTML = (state.shopItems.nameplates || []).map((np) => `
        <div class="addon-card ${u.nameplateStyle === np.id ? 'active' : ''}">
          <span class="sender-name-btn ${np.id !== 'default' ? `nameplate-${np.id}` : ''}" style="color:#f8fafc;">${escapeHtml(u.name || 'الاسم')}</span>
          <span class="muted">${escapeHtml(np.label)}</span>
          <button type="button" class="btn-secondary btn-xs pick-np-btn" data-np-id="${np.id}" ${!canAddons && np.id !== 'default' ? 'disabled' : ''}>
            ${u.nameplateStyle === np.id ? 'مفعل' : 'تطبيق'}
          </button>
        </div>
      `).join('');

      $('custNameplatesGrid').querySelectorAll('.pick-np-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            const res = await api('/api/shop/equip', { method: 'POST', body: { type: 'nameplate', itemId: btn.dataset.npId } });
            state.user = res.user;
            patchUserInLists(state.user);
            persistSessionState(state.user, state.token, state.sessionId);
            renderCustomizeAddonsGrids(canAddons, canBgEff);
            updateCustomizePreview();
            renderUserIdentity();
            showToast('تم تحديث لوحة الاسم.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    }
  }

  function updateCustomizePreview() {
    const u = state.user;
    if (!u) return;
    const isOwner = isExclusiveOwnerObj(u);
    const isOwnerGalaxy = isOwner && isOwnerGalaxyVisualEnabled();
    const cf = getMergedUserCustomFields(u);

    let effectiveFrame = u.avatarFrame || 'none';
    if (isOwnerGalaxy && (!effectiveFrame || effectiveFrame === 'none' || effectiveFrame === 'gold_royal')) {
      effectiveFrame = 'owner_sovereign';
    } else if (!isOwnerGalaxy && effectiveFrame === 'owner_sovereign') {
      effectiveFrame = isOwner ? 'gold_royal' : 'none';
    }

    const wrap = $('custPreviewAvatarWrap');
    if (wrap) {
      wrap.className = `avatar-wrap profile-avatar-85 frame-${effectiveFrame}`;
      syncFrameOrnament(wrap, effectiveFrame, isOwnerGalaxy);
      const coreCircle = wrap.querySelector('.avatar-core-circle');
      if (coreCircle) {
        const borderCss = getColoredBorderInlineStyle(u);
        coreCircle.style.cssText = borderCss;
      }
    }

    const custAvatarStage = wrap?.closest('.profile-avatar-85-stage');
    if (custAvatarStage) {
      custAvatarStage.classList.toggle('owner-cosmic-avatar-stage', isOwnerGalaxy);
      custAvatarStage.querySelectorAll('.owner-avatar-cosmic-halo').forEach((n) => n.remove());
      if (isOwnerGalaxy) {
        const halo = document.createElement('span');
        halo.className = 'owner-avatar-cosmic-halo';
        halo.setAttribute('aria-hidden', 'true');
        custAvatarStage.insertBefore(halo, custAvatarStage.firstChild);
      }
    }

    const effectiveAvatarUrl = state.pendingAvatarDataUrl !== undefined ? state.pendingAvatarDataUrl : (u.avatarUrl || '');
    if ($('custPreviewAvatarImg') && $('custPreviewAvatarLetter')) {
      if (effectiveAvatarUrl) {
        $('custPreviewAvatarImg').src = effectiveAvatarUrl;
        $('custPreviewAvatarImg').classList.remove('hidden');
        $('custPreviewAvatarLetter').classList.add('hidden');
      } else {
        $('custPreviewAvatarImg').src = DEFAULT_AVATAR_SVG;
        $('custPreviewAvatarImg').classList.add('hidden');
        $('custPreviewAvatarLetter').classList.remove('hidden');
        $('custPreviewAvatarLetter').textContent = (u.displayName || u.name || 'ع').slice(0, 1);
      }
    }
    const canAv = !u.isGuest && (isOwner || passesSettingRankThreshold('min_rank_avatar', 'member'));
    $('custDeleteAvatarBtn')?.classList.toggle('hidden', !canAv || !effectiveAvatarUrl);

    const effectiveCoverUrl = state.pendingCoverDataUrl !== undefined ? state.pendingCoverDataUrl : (u.coverUrl || '');
    if ($('custCoverImg') && $('custCoverHero')) {
      const hero = $('custCoverHero');
      if (effectiveCoverUrl) {
        $('custCoverImg').src = effectiveCoverUrl;
        $('custCoverImg').classList.remove('hidden');
        hero.classList.add('has-cover-img');
        hero.style.backgroundImage = `url('${effectiveCoverUrl}')`;
        hero.style.backgroundSize = 'cover';
        hero.style.backgroundPosition = 'center';
        hero.style.width = '100%';
      } else {
        $('custCoverImg').src = DEFAULT_ROOM_SVG;
        $('custCoverImg').classList.add('hidden');
        hero.classList.remove('has-cover-img');
        hero.style.backgroundImage = '';
      }
      hero.querySelectorAll('.owner-cosmic-cover-vortex, .owner-galaxy-corner-seal').forEach((n) => n.remove());
      if (isOwnerGalaxy) {
        const vortex = document.createElement('div');
        vortex.className = 'owner-cosmic-cover-vortex';
        vortex.setAttribute('aria-hidden', 'true');
        hero.insertBefore(vortex, hero.firstChild);
      }
    }
    const canCov = !u.isGuest && (isOwner || passesSettingRankThreshold('min_rank_cover', 'member'));
    $('custDeleteCoverBtn')?.classList.toggle('hidden', !canCov || !effectiveCoverUrl);

    const hasPendingMedia = state.pendingAvatarDataUrl !== undefined || state.pendingCoverDataUrl !== undefined || Boolean(state.pendingAvatarBlob || state.pendingCoverBlob);
    $('custPendingMediaBar')?.classList.toggle('hidden', !hasPendingMedia);

    const hasBgEff = Boolean(u.profileBgEffect && u.profileBgEffect !== 'none');
    const profileAccentHex = getProfileAccentColor(u);
    const card = document.querySelector('#customizeModal .profile-luxury-card');
    if (card) {
      const wasPreviewMode = card.classList.contains('profile-card-preview-mode');
      card.className = 'modal-card modal-card-md profile-luxury-card';
      if (isOwnerGalaxy) card.classList.add('owner-black-gold-theme', 'owner-galaxy-theme');
      card.dataset.hasBgEffect = (isOwnerGalaxy || hasBgEff) ? '1' : '0';
      if (wasPreviewMode) card.classList.add('profile-card-preview-mode');
      if (profileAccentHex) {
        card.style.setProperty('--profile-accent', profileAccentHex);
        card.style.borderColor = profileAccentHex;
      } else {
        card.style.removeProperty('--profile-accent');
        card.style.borderColor = '';
      }
    }
    const bgLayer = $('custBgEffectLayer');
    if (bgLayer) {
      bgLayer.className = isOwnerGalaxy
        ? 'owner-cosmic-bg-layer'
        : `profile-bg-effect-layer ${hasBgEff ? `bg-effect-${u.profileBgEffect}` : 'bg-effect-none'}`;
    }

    const lvlNum = Math.max(1, Number(u.level) || Number(getRank(u.role)?.power) || 1);
    if ($('custPreviewNameRow')) {
      $('custPreviewNameRow').innerHTML = `${roleBadgeHTML(u.role, true)} ${formatNameHTML(u)}`;
    }
    if ($('custPreviewRoleLine')) {
      $('custPreviewRoleLine').innerHTML = isOwnerGalaxy
        ? `<span class="owner-galaxy-title-pill"><i class="fa-solid fa-crown"></i> مالك الشات</span> <span class="cust-level-pill">المستوى ${lvlNum}</span>`
        : `<span class="cust-level-pill">${escapeHtml(getRank(u.role).label)} • المستوى ${lvlNum}</span>`;
    }

    if ($('custCoinsBalance')) $('custCoinsBalance').textContent = String(u.coins || 0);
    refreshCustomizeDynamicSubtitles();
  }

  function normalizeCustomizeTabKey(rawTab) {
    const t = String(rawTab || 'account').trim();
    if (t === 'admin') return 'admin';
    if (t === 'info' || t === 'account') return 'account';
    if (t === 'gifts' || t === 'friends_gifts' || t === 'friends' || t === 'relations' || t === 'posts') return 'gifts';
    if (t === 'options' || t === 'account_privacy' || t === 'privacy') return 'options';
    if (t === 'addons' || t === 'appearance' || t === 'frames_bg' || t === 'my_frames' || t === 'more') return 'addons';
    return 'account';
  }

  function switchCustomizeTab(tab) {
    let resolved = normalizeCustomizeTabKey(tab);
    const u = state.user;
    const isGuestUser = !u || Boolean(u.isGuest || u.role === 'guest');
    if (isGuestUser && resolved !== 'account') resolved = 'account';
    if (resolved === 'admin') {
      const isOwner = isExclusiveOwnerObj(u);
      const canAdminTab = !isGuestUser && (isOwner || hasPerm('access_panel') || hasPerm('publish_news'));
      if (!canAdminTab) resolved = 'account';
    }
    state.activeCustomizeTab = resolved;
    document.querySelectorAll('.cust-tab').forEach((b) => b.classList.toggle('active', b.dataset.custTab === resolved));
    ['account', 'gifts', 'options', 'addons', 'admin'].forEach((t) => {
      $(`custPane_${t}`)?.classList.toggle('hidden', t !== resolved);
    });
  }

  async function saveCustomizeProfile(closeAfter = true) {
    if (!state.user || state.user.isGuest) {
      return showToast('حفظ وتعديل الملف الشخصي متاح للأعضاء المسجلين فقط.', true);
    }
    const saveBtn = $('custSavePendingMediaBtn');
    const prevHtml = saveBtn ? saveBtn.innerHTML : '';
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
    }
    try {
      const bodyPayload = {};
      if (state.pendingAvatarBlob) {
        const avDataUrl = String(state.pendingAvatarDataUrl || '').startsWith('data:')
          ? state.pendingAvatarDataUrl
          : await readFileAsDataUrlSafe(state.pendingAvatarBlob);
        const avUp = await api('/api/upload/avatar', {
          method: 'POST',
          timeoutMs: 0,
          body: { imageData: avDataUrl, fileName: state.pendingAvatarBlob.name || 'avatar.png' }
        });
        if (!avUp?.url && !avUp?.user) {
          throw new Error('تعذر حفظ الصورة الشخصية على الخادم، يرجى المحاولة مرة أخرى.');
        }
        if (avUp?.user) state.user = avUp.user;
        else if (avUp?.url && state.user) state.user.avatarUrl = avUp.url;
        revokeBlobUrlSafe(state.pendingAvatarDataUrl);
        state.pendingAvatarBlob = null;
        state.pendingAvatarDataUrl = undefined;
      } else if (state.pendingAvatarDataUrl !== undefined) {
        bodyPayload.avatarUrl = state.pendingAvatarDataUrl;
      }

      if (state.pendingCoverBlob) {
        const covDataUrl = String(state.pendingCoverDataUrl || '').startsWith('data:')
          ? state.pendingCoverDataUrl
          : await readFileAsDataUrlSafe(state.pendingCoverBlob);
        const covUp = await api('/api/upload/cover', {
          method: 'POST',
          timeoutMs: 0,
          body: { imageData: covDataUrl, fileName: state.pendingCoverBlob.name || 'cover.jpg' }
        });
        if (!covUp?.url && !covUp?.user) {
          throw new Error('تعذر حفظ صورة الغلاف على الخادم، يرجى المحاولة مرة أخرى.');
        }
        if (covUp?.user) state.user = covUp.user;
        else if (covUp?.url && state.user) state.user.coverUrl = covUp.url;
        revokeBlobUrlSafe(state.pendingCoverDataUrl);
        state.pendingCoverBlob = null;
        state.pendingCoverDataUrl = undefined;
      } else if (state.pendingCoverDataUrl !== undefined) {
        bodyPayload.coverUrl = state.pendingCoverDataUrl;
      }

      if (Object.keys(bodyPayload).length) {
        await commitUserCustomizationPatch(bodyPayload, { silentToast: true });
      } else {
        patchUserInLists(state.user);
        persistSessionState(state.user, state.token, state.sessionId);
        renderUserIdentity();
        renderRoomUsers();
      }

      if (typeof clearPendingProfileMediaPreviews === 'function') {
        clearPendingProfileMediaPreviews();
      } else {
        state.pendingAvatarDataUrl = undefined;
        state.pendingCoverDataUrl = undefined;
        state.pendingAvatarBlob = null;
        state.pendingCoverBlob = null;
      }
      updateCustomizePreview();
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = '<i class="fa-solid fa-check"></i> تم الحفظ ✓';
      }
      showToast('تم الحفظ ✓ — تم تحديث صور ملفك الشخصي بنجاح!');
      if (closeAfter) closeCustomizeSubModal();
    } catch (err) {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ الصورة/الغلاف';
      }
      showToast(err?.message || 'فشل حفظ الصورة، يرجى المحاولة مرة أخرى.', true);
    }
  }

  function openCustomizeSubModal(kind) {
    const u = state.user;
    if (!u) return;
    if (u.isGuest || u.role === 'guest') {
      return openGuestPermanentRegModal({ fromProfile: true });
    }
    if (kind === 'name_color') return openColorFontPickerModal('name');
    if (kind === 'msg_color') return openColorFontPickerModal('msg');
    if (!ensureChatAppShellMounted()) return;

    const modal = $('custSubEditorModal');
    const titleEl = $('custSubEditorTitle');
    const bodyEl = $('custSubEditorBody');
    const footerEl = $('custSubEditorFooter');
    if (!modal || !titleEl || !bodyEl || !footerEl) return;

    const isGuestUser = Boolean(u.isGuest || u.role === 'guest');
    const isOwner = isExclusiveOwnerObj(u);
    const cf = getMergedUserCustomFields(u);
    const canAddons = !isGuestUser && (isOwner || hasPerm('use_addons'));
    const canBgEff = canAddons && passesSettingRankThreshold('min_rank_bg_effect', 'member');

    state.activeCustSubEditor = kind;
    footerEl.innerHTML = '';
    footerEl.classList.add('hidden');

    const withLoadingSave = (btn, handler) => {
      if (!btn) return;
      btn.addEventListener('click', async () => {
        const orig = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        try {
          await handler();
        } catch (err) {
          showToast(err.message || 'تعذر الحفظ.', true);
        } finally {
          btn.disabled = false;
          btn.innerHTML = orig;
        }
      });
    };

    const setFooterSave = (label, onSave) => {
      footerEl.classList.remove('hidden');
      footerEl.innerHTML = `<button type="button" id="custSubSaveBtn" class="btn-primary" style="width:100%;"><i class="fa-solid fa-floppy-disk"></i> ${escapeHtml(label || 'حفظ في Firebase')}</button>`;
      withLoadingSave($('custSubSaveBtn'), onSave);
    };

    if (kind === 'edit_data') {
      titleEl.innerHTML = '<i class="fa-solid fa-id-card"></i> تحرير البيانات';
      const ageOpts = ['<option value="">غير محدد</option>'];
      for (let a = 13; a <= 99; a += 1) {
        ageOpts.push(`<option value="${a}" ${Number(u.age) === a ? 'selected' : ''}>${a} سنة</option>`);
      }
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subAgeSelect">العمر</label>
            <select id="subAgeSelect">${ageOpts.join('')}</select>
          </div>
          <div class="sub-field-row">
            <label for="subGenderSelect">الجنس</label>
            <select id="subGenderSelect">
              <option value="" ${!u.gender ? 'selected' : ''}>غير محدد</option>
              <option value="ذكر" ${u.gender === 'ذكر' ? 'selected' : ''}>ذكر</option>
              <option value="أنثى" ${u.gender === 'أنثى' ? 'selected' : ''}>أنثى</option>
            </select>
          </div>
          <div class="sub-field-row">
            <label for="subCountryInput">الدولة</label>
            <input type="text" id="subCountryInput" maxlength="40" value="${escapeHtml(u.country || '')}" placeholder="مثال: السعودية، الأردن، مصر..." />
          </div>
          <div class="sub-field-row">
            <label for="subVipFamilyInput">العائلة الملكية / القبيلة</label>
            <input type="text" id="subVipFamilyInput" maxlength="40" value="${escapeHtml(u.vipFamily || '')}" placeholder="اسم العائلة (اختياري)" />
          </div>
        </div>
      `;
      setFooterSave('حفظ البيانات', async () => {
        await commitUserCustomizationPatch({
          age: $('subAgeSelect')?.value ? Number($('subAgeSelect').value) : 0,
          gender: $('subGenderSelect')?.value || '',
          country: $('subCountryInput')?.value.trim() || '',
          vipFamily: $('subVipFamilyInput')?.value.trim() || ''
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'edit_bio') {
      titleEl.innerHTML = '<i class="fa-solid fa-feather-pointed"></i> تحرير معلوماتي';
      const dynFields = (state.settings?.custom_profile_fields || []).filter((f) => f && f.enabled !== false && f.label);
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subBioInput">النبذة التعريفية</label>
            <textarea id="subBioInput" rows="4" maxlength="220" placeholder="اكتب نبذة مختصرة تعبر عنك...">${escapeHtml(u.bio || '')}</textarea>
          </div>
          ${dynFields.map((fld) => `
            <div class="sub-field-row">
              <label>${escapeHtml(fld.label)}</label>
              <input type="text" class="sub-dyn-field-inp" data-field-id="${escapeHtml(fld.id)}" value="${escapeHtml(cf[fld.id] || '')}" placeholder="${escapeHtml(fld.placeholder || fld.label)}" maxlength="120" />
            </div>
          `).join('')}
        </div>
      `;
      setFooterSave('حفظ المعلومات', async () => {
        const bioVal = $('subBioInput')?.value.trim() || '';
        const bioCheck = checkTextAgainstChatProtections(bioVal, state.user);
        if (bioCheck.blocked) {
          showToast(bioCheck.reason, true);
          return;
        }
        const nextDyn = {};
        for (const inp of bodyEl.querySelectorAll('.sub-dyn-field-inp')) {
          const fid = String(inp.dataset.fieldId || '').trim();
          const fVal = inp.value.trim();
          if (fid) {
            const dynCheck = checkTextAgainstChatProtections(fVal, state.user);
            if (dynCheck.blocked) {
              showToast(dynCheck.reason, true);
              return;
            }
            nextDyn[fid] = fVal;
          }
        }
        await commitUserCustomizationPatch({
          bio: bioVal,
          customFields: nextDyn
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'edit_name') {
      titleEl.innerHTML = '<i class="fa-solid fa-signature"></i> تغيير اسم المستخدم';
      const canChangeName = !isGuestUser && (isOwner || hasPerm('change_name'));
      if (!canChangeName) {
        bodyEl.innerHTML = `
          <div class="sub-info-banner">
            <i class="fa-solid fa-lock"></i>
            <span>تغيير الاسم المستعار مقيّد حالياً لرتبة أعلى من رتبتك الحالية.</span>
          </div>
        `;
      } else {
        bodyEl.innerHTML = `
          <div class="sub-editor-form">
            <div class="sub-field-row">
              <label for="subDisplayNameInput">الاسم المستعار الجديد</label>
              <input type="text" id="subDisplayNameInput" maxlength="32" value="${escapeHtml(u.displayName || u.name || '')}" placeholder="اكتب اسمك داخل الشات" />
            </div>
            <p class="muted" style="font-size:11.5px;">سيتم تحديث اسمك في الغرفة والرسائل والملف الشخصي فوراً.</p>
          </div>
        `;
        setFooterSave('حفظ الاسم الجديد', async () => {
          const val = $('subDisplayNameInput')?.value.trim() || '';
          if (val.length < 2) throw new Error('الاسم قصير جداً.');
          await commitUserCustomizationPatch({ displayName: val });
          closeCustomizeSubModal();
        });
      }
    } else if (kind === 'edit_status') {
      titleEl.innerHTML = '<i class="fa-solid fa-circle-dot"></i> تعديل الحالة';
      const presets = ['متاح للحديث', 'في الاستماع 🎧', 'مشغول حالياً', 'أهلاً بالجميع 🌹', 'استراحة قصيرة ☕'];
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subStatusInput">الحالة الشخصية</label>
            <input type="text" id="subStatusInput" maxlength="90" value="${escapeHtml(u.statusText || '')}" placeholder="اكتب حالتك الحالية..." />
          </div>
          <div class="sub-preset-chips">
            ${presets.map((p) => `<button type="button" class="qu-inline-preset-chip sub-status-chip" data-val="${escapeHtml(p)}">${escapeHtml(p)}</button>`).join('')}
          </div>
        </div>
      `;
      bodyEl.querySelectorAll('.sub-status-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          if ($('subStatusInput')) $('subStatusInput').value = chip.dataset.val || '';
        });
      });
      setFooterSave('حفظ الحالة', async () => {
        await commitUserCustomizationPatch({ statusText: $('subStatusInput')?.value.trim() || '' });
        closeCustomizeSubModal();
      });
    } else if (kind === 'mini_msg') {
      titleEl.innerHTML = '<i class="fa-solid fa-comment-dots"></i> رسالة مصغرة';
      const myPosts = (state.social?.wallPosts || []).filter((p) => p.author_key === u.key).slice(0, 5);
      const allowWall = isFeatureEnabled('feat_profile_wall') && !isGuestUser;
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subMiniMsgInput">الرسالة المصغرة في بطاقتك</label>
            <input type="text" id="subMiniMsgInput" maxlength="90" value="${escapeHtml(cf.mini_msg || '')}" placeholder="تظهر كشريط أنيق أسفل اسمك..." />
          </div>
          ${allowWall ? `
            <div class="sub-divider"></div>
            <div class="sub-field-row">
              <label for="subWallPostInput">أو انشر على حائطك العام</label>
              <textarea id="subWallPostInput" rows="2" maxlength="300" placeholder="اكتب منشوراً لحائطك..."></textarea>
              <button type="button" id="subWallPostSubmitBtn" class="btn-secondary btn-xs" style="align-self:flex-start;"><i class="fa-solid fa-paper-plane"></i> نشر على الحائط</button>
            </div>
            ${myPosts.length ? `
              <div class="sub-mini-wall-list">
                ${myPosts.map((p) => `<div class="sub-wall-item"><p>${escapeHtml(p.content)}</p><span class="muted"><i class="fa-solid fa-heart"></i> ${p.likes_count || 0}</span></div>`).join('')}
              </div>
            ` : ''}
          ` : ''}
        </div>
      `;
      withLoadingSave($('subWallPostSubmitBtn'), async () => {
        const content = $('subWallPostInput')?.value.trim() || '';
        if (!content) throw new Error('اكتب نص المنشور أولاً.');
        await api('/api/wall', { method: 'POST', body: { content } });
        showToast('تم النشر على حائطك بنجاح!');
        if ($('subWallPostInput')) $('subWallPostInput').value = '';
        try {
          const socialRes = await api('/api/social/state');
          if (socialRes) state.social = { ...state.social, ...socialRes };
        } catch {
          // ignore
        }
        openCustomizeSubModal('mini_msg');
      });
      setFooterSave('حفظ الرسالة المصغرة', async () => {
        await commitUserCustomizationPatch({
          customFields: { mini_msg: ($('subMiniMsgInput')?.value || '').trim().slice(0, 90) }
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'privacy') {
      titleEl.innerHTML = '<i class="fa-solid fa-user-shield"></i> إعدادات الخصوصية';
      const priv = parsePrivacySettings(u);
      const rows = [
        { key: 'age', label: 'إظهار العمر في البروفايل', icon: 'fa-cake-candles', val: priv.age },
        { key: 'gender', label: 'إظهار الجنس في البروفايل', icon: 'fa-venus-mars', val: priv.gender },
        { key: 'location', label: 'إظهار البلد / الموقع', icon: 'fa-earth-asia', val: priv.location },
        { key: 'friends', label: 'إظهار قائمة الأصدقاء', icon: 'fa-user-group', val: priv.friends },
        { key: 'gifts', label: 'إظهار تبويب الهدايا', icon: 'fa-gift', val: priv.gifts },
        { key: 'points', label: 'إظهار نقاط التفاعل والروبي', icon: 'fa-gem', val: priv.points },
        { key: 'pmRequests', label: 'السماح بطلبات المحادثة الخاصة', icon: 'fa-envelope', val: priv.pmRequests }
      ];
      bodyEl.innerHTML = `
        <div class="sub-switches-list">
          ${rows.map((r) => `
            <label class="cust-switch-row">
              <span class="cust-switch-label"><i class="fa-solid ${r.icon}"></i> ${escapeHtml(r.label)}</span>
              <span class="cust-toggle-switch">
                <input type="checkbox" class="sub-priv-chk" data-priv-key="${r.key}" ${r.val ? 'checked' : ''} />
                <span class="cust-toggle-slider"></span>
              </span>
            </label>
          `).join('')}
        </div>
      `;
      setFooterSave('حفظ إعدادات الخصوصية', async () => {
        const nextPriv = { ...priv };
        bodyEl.querySelectorAll('.sub-priv-chk').forEach((chk) => {
          nextPriv[chk.dataset.privKey] = Boolean(chk.checked);
        });
        await commitUserCustomizationPatch({
          allowPm: nextPriv.pmRequests,
          customFields: { priv_mask: encodePrivacyMask(nextPriv) }
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'sounds') {
      titleEl.innerHTML = '<i class="fa-solid fa-volume-high"></i> إعدادات الأصوات والإشعارات';
      const vol = state.soundMuted ? 0 : Math.max(0, Math.min(10, Math.round(Number(state.soundVolume ?? 8))));
      const pushEnabled = 'Notification' in window && Notification.permission === 'granted';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <label class="cust-switch-row">
            <span class="cust-switch-label"><i class="fa-solid fa-volume-xmark"></i> كتم جميع أصوات التنبيهات</span>
            <span class="cust-toggle-switch">
              <input type="checkbox" id="subMuteSoundsToggle" ${state.soundMuted || vol === 0 ? 'checked' : ''} />
              <span class="cust-toggle-slider"></span>
            </span>
          </label>
          <div class="sub-field-row">
            <label>مستوى الصوت (<span id="subSoundVolumeVal">${vol === 0 ? 'صامت (0)' : `${vol} / 10`}</span>)</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="range" id="subSoundVolumeRange" min="0" max="10" step="1" value="${vol}" style="flex:1;" />
              <button type="button" id="subSoundTestBtn" class="btn-secondary btn-xs">تجربة</button>
            </div>
          </div>
          <button type="button" id="subEnablePushBtn" class="btn-primary btn-xs" style="width:100%;">
            <i class="fa-solid fa-bell"></i> ${pushEnabled ? 'إشعارات المتصفح مفعّلة ✓' : 'تفعيل إشعارات المتصفح'}
          </button>
        </div>
      `;
      $('subMuteSoundsToggle')?.addEventListener('change', (e) => {
        const checked = Boolean(e.target.checked);
        const targetVol = checked ? 0 : Math.max(1, Math.round(Number(state.settings?.sound_default_volume ?? 8) || 8));
        setMemberSoundVolume(targetVol, { persist: true, showToastMsg: true });
        if ($('subSoundVolumeRange')) $('subSoundVolumeRange').value = String(targetVol);
        if ($('subSoundVolumeVal')) $('subSoundVolumeVal').textContent = targetVol === 0 ? 'صامت (0)' : `${targetVol} / 10`;
        refreshCustomizeDynamicSubtitles();
      });
      $('subSoundVolumeRange')?.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        setMemberSoundVolume(val, { persist: true, showToastMsg: false });
        if ($('subMuteSoundsToggle')) $('subMuteSoundsToggle').checked = val === 0;
        if ($('subSoundVolumeVal')) $('subSoundVolumeVal').textContent = val === 0 ? 'صامت (0)' : `${val} / 10`;
        refreshCustomizeDynamicSubtitles();
      });
      $('subSoundTestBtn')?.addEventListener('click', () => {
        const curVol = readEffectiveSoundVolume();
        if (curVol <= 0) return showToast('ارفع مؤشر الصوت عن 0 للتجربة.');
        playNotificationChime('notif', { ignoreMute: true, overrideVolume: curVol });
      });
      $('subEnablePushBtn')?.addEventListener('click', async () => {
        const ok = await requestWebPushPermission();
        if (ok && $('subEnablePushBtn')) {
          $('subEnablePushBtn').innerHTML = '<i class="fa-solid fa-bell"></i> إشعارات المتصفح مفعّلة ✓';
        }
      });
    } else if (kind === 'records') {
      titleEl.innerHTML = '<i class="fa-solid fa-clipboard-list"></i> إعدادات السجل والروابط';
      const rec = parseRecordFlags(u);
      const { interactionRank, richRank } = computeUserRanks(u.key);
      const profileLink = isGuestUser ? '' : `${window.location.origin}/?profile=${encodeURIComponent(u.key)}`;
      const refLink = !isGuestUser && u.userId ? `${window.location.origin}/?ref=${u.userId}` : '';
      const bonus = Number(state.settings?.referral_bonus) || 200;
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="stats-grid">
            <div class="stat-mini"><span>ترتيب التفاعل</span><strong>${isGuestUser ? '-' : (interactionRank > 0 ? `#${interactionRank}` : '-')}</strong></div>
            <div class="stat-mini"><span>ترتيب الثراء</span><strong>${isGuestUser ? '-' : (richRank > 0 ? `#${richRank}` : '-')}</strong></div>
          </div>
          ${profileLink ? `
            <div class="sub-field-row">
              <label>رابط ملفك الشخصي</label>
              <div class="profile-link-box">
                <input type="text" id="subProfileLinkInput" readonly value="${escapeHtml(profileLink)}" />
                <button type="button" id="subCopyProfBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-copy"></i> نسخ</button>
              </div>
            </div>
          ` : ''}
          ${refLink ? `
            <div class="referral-invite-box">
              <strong><i class="fa-solid fa-share-nodes"></i> رابط الدعوة (${Number(u.invitesCount || 0)} مدعو • +${bonus} روبي)</strong>
              <div class="profile-link-box">
                <input type="text" readonly value="${escapeHtml(refLink)}" />
                <button type="button" id="subCopyRefBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-copy"></i> نسخ</button>
              </div>
            </div>
          ` : ''}
          ${!isGuestUser ? `
            <div class="sub-switches-list">
              <label class="cust-switch-row">
                <span class="cust-switch-label"><i class="fa-solid fa-eye"></i> تسجيل زيارات ملفك الشخصي</span>
                <span class="cust-toggle-switch">
                  <input type="checkbox" id="subRecVisitsChk" ${rec.recordVisits ? 'checked' : ''} />
                  <span class="cust-toggle-slider"></span>
                </span>
              </label>
              <label class="cust-switch-row">
                <span class="cust-switch-label"><i class="fa-solid fa-bolt"></i> الاحتفاظ بسجل نقاط التفاعل</span>
                <span class="cust-toggle-switch">
                  <input type="checkbox" id="subRecActivityChk" ${rec.recordActivity ? 'checked' : ''} />
                  <span class="cust-toggle-slider"></span>
                </span>
              </label>
            </div>
          ` : ''}
        </div>
      `;
      $('subCopyProfBtn')?.addEventListener('click', async () => {
        const ok = await copyTextWithFallback(profileLink);
        showToast(ok ? 'تم نسخ رابط حسابك الشخصي!' : 'انسخ الرابط يدوياً.', !ok);
      });
      $('subCopyRefBtn')?.addEventListener('click', async () => {
        const ok = await copyTextWithFallback(refLink);
        showToast(ok ? 'تم نسخ رابط الدعوة!' : 'انسخ الرابط يدوياً.', !ok);
      });
      if (!isGuestUser) {
        setFooterSave('حفظ إعدادات السجل', async () => {
          const flags = `${$('subRecVisitsChk')?.checked ? '1' : '0'}${$('subRecActivityChk')?.checked ? '1' : '0'}`;
          await commitUserCustomizationPatch({ customFields: { rec_flags: flags } });
          closeCustomizeSubModal();
        });
      }
    } else if (kind === 'friends') {
      titleEl.innerHTML = '<i class="fa-solid fa-user-group"></i> إدارة الأصدقاء';
      const friends = Array.isArray(state.social?.friends) ? state.social.friends : [];
      const pending = friends.filter((f) => f.status !== 'accepted');
      const accepted = friends.filter((f) => f.status === 'accepted');
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          ${pending.length ? `
            <div class="sub-section-head">طلبات معلقة (${pending.length})</div>
            ${pending.map((f) => `
              <div class="admin-list-card">
                <div><strong>${escapeHtml(f.friend_name)}</strong><div class="muted">${f.direction === 'incoming' ? 'طلب صداقة وارد' : 'بانتظار القبول'}</div></div>
                <div style="display:flex;gap:4px;">
                  ${f.direction === 'incoming' ? `<button type="button" class="btn-primary btn-xs sub-fr-accept" data-rid="${escapeHtml(f.id || '')}" data-fk="${escapeHtml(f.friend_key)}">قبول</button>` : ''}
                  <button type="button" class="btn-danger btn-xs sub-fr-decline" data-rid="${escapeHtml(f.id || '')}" data-fk="${escapeHtml(f.friend_key)}">رفض</button>
                </div>
              </div>
            `).join('')}
          ` : ''}
          <div class="sub-section-head">الأصدقاء (${accepted.length})</div>
          ${accepted.length ? accepted.map((f) => `
            <div class="admin-list-card">
              <div><strong>${escapeHtml(f.friend_name)}</strong><div class="muted">${f.online ? 'متصل الآن 🟢' : 'غير متصل'}</div></div>
              <button type="button" class="btn-secondary btn-xs sub-fr-pm" data-fk="${escapeHtml(f.friend_key)}" data-fn="${escapeHtml(f.friend_name)}">مراسلة</button>
            </div>
          `).join('') : '<div class="muted" style="text-align:center;padding:10px;">لا يوجد أصدقاء مضافون بعد.</div>'}
        </div>
      `;
      bodyEl.querySelectorAll('.sub-fr-accept, .sub-fr-decline').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const action = btn.classList.contains('sub-fr-accept') ? 'accept' : 'decline';
          try {
            await api('/api/friends/respond', { method: 'POST', body: { requestId: btn.dataset.rid, fromKey: btn.dataset.fk, action } });
            const socialRes = await api('/api/social/state');
            if (socialRes) state.social = { ...state.social, ...socialRes };
            updateFriendAndPmBadges();
            refreshCustomizeDynamicSubtitles();
            openCustomizeSubModal('friends');
            showToast(action === 'accept' ? 'تم قبول الصداقة!' : 'تم إزالة الطلب.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
      bodyEl.querySelectorAll('.sub-fr-pm').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeCustomizeSubModal();
          closeModal('customizeModal');
          openSocialModal('pm', { key: btn.dataset.fk, name: btn.dataset.fn });
        });
      });
    } else if (kind === 'ignore') {
      titleEl.innerHTML = '<i class="fa-solid fa-ban"></i> إدارة التجاهل';
      const keys = getIgnoredUserKeys();
      bodyEl.innerHTML = keys.length
        ? `<div class="sub-editor-form">${keys.map((k) => {
            const match = state.onlineUsers.find((x) => x.key === k) || state.persistentMembers.find((x) => x.key === k);
            const label = match ? (match.displayName || match.name) : k;
            return `
              <div class="admin-list-card">
                <div><strong>${escapeHtml(label)}</strong><div class="muted">${escapeHtml(k)}</div></div>
                <button type="button" class="btn-secondary btn-xs sub-unignore-btn" data-uk="${escapeHtml(k)}">إلغاء التجاهل</button>
              </div>
            `;
          }).join('')}</div>`
        : '<div class="muted" style="text-align:center;padding:18px;">لا يوجد أي عضو في قائمة التجاهل حالياً.</div>';
      bodyEl.querySelectorAll('.sub-unignore-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await setUserIgnored(btn.dataset.uk, false);
            refreshCustomizeDynamicSubtitles();
            openCustomizeSubModal('ignore');
            showToast('تم فك التجاهل عن العضو.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
      });
    } else if (kind === 'pm_settings') {
      titleEl.innerHTML = '<i class="fa-solid fa-envelope-open-text"></i> إعدادات محادثات الخاص';
      const priv = parsePrivacySettings(u);
      bodyEl.innerHTML = `
        <div class="sub-switches-list">
          <label class="cust-switch-row">
            <span class="cust-switch-label"><i class="fa-solid fa-message"></i> استقبال الرسائل الخاصة</span>
            <span class="cust-toggle-switch">
              <input type="checkbox" id="subAllowPmToggle" ${u.allowPm !== false ? 'checked' : ''} />
              <span class="cust-toggle-slider"></span>
            </span>
          </label>
          <label class="cust-switch-row">
            <span class="cust-switch-label"><i class="fa-solid fa-microphone"></i> السماح بطلبات المايك والمكالمات</span>
            <span class="cust-toggle-switch">
              <input type="checkbox" id="subAllowCallsToggle" ${u.allowCalls !== false ? 'checked' : ''} />
              <span class="cust-toggle-slider"></span>
            </span>
          </label>
          <label class="cust-switch-row">
            <span class="cust-switch-label"><i class="fa-solid fa-user-check"></i> إظهار زر المراسلة في بطاقتك</span>
            <span class="cust-toggle-switch">
              <input type="checkbox" id="subPrivPmReqToggle" ${priv.pmRequests ? 'checked' : ''} />
              <span class="cust-toggle-slider"></span>
            </span>
          </label>
        </div>
      `;
      setFooterSave('حفظ إعدادات الخاص', async () => {
        const allowPm = Boolean($('subAllowPmToggle')?.checked);
        const allowCalls = Boolean($('subAllowCallsToggle')?.checked);
        const nextPriv = { ...priv, pmRequests: Boolean($('subPrivPmReqToggle')?.checked) && allowPm };
        await commitUserCustomizationPatch({
          allowPm,
          allowCalls,
          customFields: { priv_mask: encodePrivacyMask(nextPriv) }
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'rank_status') {
      titleEl.innerHTML = '<i class="fa-solid fa-crown"></i> إعدادات المكانة';
      const canStealth = !isGuestUser && (isOwner || hasPerm('stealth'));
      const rk = getRank(u.role);
      const lvlNum = Math.max(1, Number(u.level) || Number(rk?.power) || 1);
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="admin-list-card">
            <div><strong>الرتبة الحالية</strong><div class="muted">${escapeHtml(rk.label)}</div></div>
            <span class="store-owned-badge">المستوى ${lvlNum}</span>
          </div>
          <div class="admin-list-card">
            <div><strong>العائلة الملكية</strong><div class="muted">${u.vipFamily ? escapeHtml(u.vipFamily) : 'غير محددة'}</div></div>
            <strong>${Number(u.activityPoints || 0)} نقطة</strong>
          </div>
          ${canStealth ? `
            <label class="cust-switch-row" style="border-color:rgba(168,85,247,0.45);background:rgba(109,40,217,0.16);">
              <span class="cust-switch-label"><i class="fa-solid fa-user-secret" style="color:#c084fc;"></i> تفعيل وضع التخفي الكامل</span>
              <span class="cust-toggle-switch">
                <input type="checkbox" id="subStealthToggle" ${Boolean(u.isStealth || u.isHidden) ? 'checked' : ''} />
                <span class="cust-toggle-slider"></span>
              </span>
            </label>
          ` : ''}
        </div>
      `;
      $('subStealthToggle')?.addEventListener('change', async (e) => {
        await applyStealthState(Boolean(e.target.checked));
        refreshCustomizeDynamicSubtitles();
      });
    } else if (kind === 'lang_location') {
      titleEl.innerHTML = '<i class="fa-solid fa-globe"></i> اللغة والموقع';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subLanguageSelect">لغة الواجهة</label>
            <select id="subLanguageSelect">
              <option value="العربية" ${(u.language || 'العربية') === 'العربية' ? 'selected' : ''}>العربية</option>
              <option value="English" ${u.language === 'English' ? 'selected' : ''}>English</option>
              <option value="Français" ${u.language === 'Français' ? 'selected' : ''}>Français</option>
            </select>
          </div>
          <div class="sub-field-row">
            <label for="subLocationCountryInput">الدولة / الموقع</label>
            <input type="text" id="subLocationCountryInput" maxlength="40" value="${escapeHtml(u.country || '')}" placeholder="مثال: الكويت، الإمارات، العراق..." />
          </div>
        </div>
      `;
      setFooterSave('حفظ اللغة والموقع', async () => {
        await commitUserCustomizationPatch({
          language: $('subLanguageSelect')?.value || 'العربية',
          country: $('subLocationCountryInput')?.value.trim() || ''
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'login_pref') {
      titleEl.innerHTML = '<i class="fa-solid fa-right-to-bracket"></i> خيار تسجيل الدخول';
      const autoOn = (() => {
        try {
          return localStorage.getItem(LOGIN_AUTO_PREF_KEY) !== '0';
        } catch {
          return true;
        }
      })();
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <label class="cust-switch-row">
            <span class="cust-switch-label"><i class="fa-solid fa-bolt"></i> حفظ الجلسة والدخول التلقائي</span>
            <span class="cust-toggle-switch">
              <input type="checkbox" id="subAutoLoginToggle" ${autoOn ? 'checked' : ''} />
              <span class="cust-toggle-slider"></span>
            </span>
          </label>
          <p class="muted" style="font-size:11.5px;">عند تفعيله يحتفظ المتصفح بجلستك عند إعادة فتح الشات، وعند إيقافه يمكنك مسح الجلسة المحلية عند الخروج.</p>
        </div>
      `;
      $('subAutoLoginToggle')?.addEventListener('change', (e) => {
        const checked = Boolean(e.target.checked);
        try {
          localStorage.setItem(LOGIN_AUTO_PREF_KEY, checked ? '1' : '0');
        } catch {
          // ignore
        }
        refreshCustomizeDynamicSubtitles();
        showToast(checked ? 'تم تفعيل حفظ الجلسة التلقائي.' : 'سيتم طلب تأكيد الدخول في الزيارات القادمة.');
      });
    } else if (kind === 'edit_email') {
      titleEl.innerHTML = '<i class="fa-solid fa-at"></i> تعديل البريد الإلكتروني';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subCredEmailInput">البريد الإلكتروني الجديد</label>
            <input type="email" id="subCredEmailInput" value="${escapeHtml(u.email || '')}" placeholder="name@example.com" dir="ltr" />
          </div>
          <div class="sub-field-row">
            <label for="subCredEmailCurPass">كلمة المرور الحالية (للتأكيد)</label>
            <input type="password" id="subCredEmailCurPass" placeholder="••••••••" />
          </div>
        </div>
      `;
      setFooterSave('تحديث البريد الإلكتروني', async () => {
        const email = $('subCredEmailInput')?.value.trim() || '';
        const currentPassword = $('subCredEmailCurPass')?.value || '';
        if (!email || !email.includes('@')) throw new Error('أدخل بريداً إلكترونياً صالحاً.');
        const res = await api('/api/profile/credentials', {
          method: 'POST',
          body: { email, currentPassword }
        });
        if (res?.user) {
          state.user = res.user;
          persistSessionState(state.user, state.token, state.sessionId);
          updateCustomizePreview();
        }
        showToast('تم تحديث البريد الإلكتروني بنجاح!');
        closeCustomizeSubModal();
      });
    } else if (kind === 'edit_password') {
      titleEl.innerHTML = '<i class="fa-solid fa-key"></i> تغيير الباسورد';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subCurPassInput">كلمة المرور الحالية</label>
            <input type="password" id="subCurPassInput" placeholder="أدخل كلمة المرور الحالية" />
          </div>
          <div class="sub-field-row">
            <label for="subNewPassInput">كلمة المرور الجديدة</label>
            <input type="password" id="subNewPassInput" placeholder="6 أحرف على الأقل" />
          </div>
          <div class="sub-field-row">
            <label for="subConfirmPassInput">تأكيد كلمة المرور الجديدة</label>
            <input type="password" id="subConfirmPassInput" placeholder="أعد كتابة كلمة المرور الجديدة" />
          </div>
        </div>
      `;
      setFooterSave('تحديث كلمة المرور', async () => {
        const currentPassword = $('subCurPassInput')?.value || '';
        const newPassword = $('subNewPassInput')?.value || '';
        const confirmPassword = $('subConfirmPassInput')?.value || '';
        if (!currentPassword || !newPassword) throw new Error('أدخل كلمة المرور الحالية والجديدة.');
        if (newPassword.length < 4) throw new Error('كلمة المرور الجديدة قصيرة جداً.');
        if (newPassword !== confirmPassword) throw new Error('كلمتا المرور غير متطابقتين.');
        const res = await api('/api/profile/credentials', {
          method: 'POST',
          body: { email: u.email || '', currentPassword, newPassword }
        });
        if (res?.user) {
          state.user = res.user;
          persistSessionState(state.user, state.token, state.sessionId);
        }
        showToast('تم تغيير كلمة المرور بنجاح!');
        closeCustomizeSubModal();
      });
    } else if (kind === 'logout_opts') {
      titleEl.innerHTML = '<i class="fa-solid fa-right-from-bracket"></i> خيارات الخروج';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <button type="button" id="subDoLogoutNowBtn" class="btn-danger" style="width:100%;"><i class="fa-solid fa-right-from-bracket"></i> تسجيل الخروج الآن</button>
          <button type="button" id="subLogoutForgetBtn" class="btn-secondary" style="width:100%;"><i class="fa-solid fa-eraser"></i> مسح التفضيلات والخروج</button>
        </div>
      `;
      $('subDoLogoutNowBtn')?.addEventListener('click', () => {
        closeCustomizeSubModal();
        closeModal('customizeModal');
        logoutUser({ explicit: true });
      });
      $('subLogoutForgetBtn')?.addEventListener('click', () => {
        try {
          localStorage.setItem(LOGIN_AUTO_PREF_KEY, '0');
          localStorage.removeItem(getIgnoredStorageKey());
        } catch {
          // ignore
        }
        closeCustomizeSubModal();
        closeModal('customizeModal');
        logoutUser({ explicit: true });
      });
    } else if (kind === 'delete_account') {
      titleEl.innerHTML = '<i class="fa-solid fa-user-slash"></i> حذف العضوية';
      if (isOwner) {
        bodyEl.innerHTML = `
          <div class="sub-info-banner danger">
            <i class="fa-solid fa-shield-halved"></i>
            <span>حساب مالك الموقع محمي ولا يمكن حذفه من الواجهة حفاظاً على أمان الغرف والأعضاء.</span>
          </div>
        `;
      } else {
        bodyEl.innerHTML = `
          <div class="sub-editor-form">
            <div class="sub-info-banner danger">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <span>سيتم إرسال طلب رسمي لحذف العضوية نهائياً من النظام ومراجعة سجلها من قِبل الإدارة.</span>
            </div>
            <div class="sub-field-row">
              <label for="subDeleteReasonInput">سبب طلب الحذف (اختياري)</label>
              <textarea id="subDeleteReasonInput" rows="2" maxlength="200" placeholder="اكتب السبب باختصار..."></textarea>
            </div>
            <label class="cust-switch-row">
              <span class="cust-switch-label">تسجيل الخروج مباشرة بعد إرسال الطلب</span>
              <span class="cust-toggle-switch">
                <input type="checkbox" id="subDeleteLogoutChk" checked />
                <span class="cust-toggle-slider"></span>
              </span>
            </label>
          </div>
        `;
        setFooterSave('تأكيد طلب حذف العضوية', async () => {
          const reason = $('subDeleteReasonInput')?.value.trim() || 'رغبة شخصية';
          await api('/api/reports', {
            method: 'POST',
            body: {
              targetKey: u.key,
              targetName: u.displayName || u.name,
              reason: `[طلب حذف عضوية دائم] ${reason}`,
              roomId: state.currentRoom?.id || 'general'
            }
          });
          const shouldLogout = Boolean($('subDeleteLogoutChk')?.checked);
          closeCustomizeSubModal();
          showToast('تم إرسال طلب حذف العضوية للإدارة بنجاح.');
          if (shouldLogout) {
            closeModal('customizeModal');
            logoutUser({ explicit: true });
          }
        });
      }
    } else if (kind === 'addon_frames') {
      titleEl.innerHTML = '<i class="fa-solid fa-circle-dot"></i> الإطارات الملكية';
      bodyEl.innerHTML = `<div id="custFramesGrid" class="unified-addons-grid"></div>`;
      renderCustomizeAddonsGrids(canAddons, canBgEff);
    } else if (kind === 'addon_shine') {
      titleEl.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> لمعة الاسم ولوحاته';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-section-head">لمعة الاسم</div>
          <div id="custShineGrid" class="unified-addons-grid"></div>
          <div class="sub-section-head" style="margin-top:8px;">لوحات الاسم المزخرفة</div>
          <div id="custNameplatesGrid" class="unified-addons-grid"></div>
        </div>
      `;
      renderCustomizeAddonsGrids(canAddons, canBgEff);
    } else if (kind === 'addon_avatar') {
      titleEl.innerHTML = '<i class="fa-solid fa-image"></i> صورة شخصية متحركة وغلاف';
      const gifAllowed = canUploadAnimatedGif(u);
      const canAv = !isGuestUser && (isOwner || passesSettingRankThreshold('min_rank_avatar', 'member'));
      const canCov = !isGuestUser && (isOwner || passesSettingRankThreshold('min_rank_cover', 'member'));
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-media-preview-row">
            <div id="subMediaAvatarSlot">${formatAvatarHTML(u, 'xl')}</div>
            <div style="flex:1;min-width:0;">
              <strong>الصورة الشخصية</strong>
              <p class="muted" style="font-size:11.5px;">${gifAllowed ? 'يدعم صور GIF المتحركة + ضغط تلقائي ذكي للصور الثابتة.' : 'يدعم ضغط JPG/PNG التلقائي (GIF لأعلى الرتب).'}</p>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${canAv ? '<button type="button" id="subPickAvatarBtn" class="btn-primary btn-xs"><i class="fa-solid fa-camera"></i> اختيار صورة شخصية</button>' : ''}
            ${canAv && u.avatarUrl ? '<button type="button" id="subDelAvatarBtn" class="btn-danger btn-xs"><i class="fa-solid fa-trash"></i> حذف الصورة</button>' : ''}
          </div>
          <div class="sub-divider"></div>
          <div>
            <strong>صورة الغلاف العريضة</strong>
            <p class="muted" style="font-size:11.5px;">تظهر خلف صورتك في أعلى البطاقة الملكية.</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${canCov ? '<button type="button" id="subPickCoverBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-panorama"></i> اختيار صورة غلاف</button>' : ''}
            ${canCov && u.coverUrl ? '<button type="button" id="subDelCoverBtn" class="btn-danger btn-xs"><i class="fa-solid fa-trash"></i> حذف الغلاف</button>' : ''}
          </div>
        </div>
      `;
      $('subPickAvatarBtn')?.addEventListener('click', () => { closeCustomizeSubModal(); $('custAvatarFile')?.click(); });
      $('subPickCoverBtn')?.addEventListener('click', () => { closeCustomizeSubModal(); $('custCoverFile')?.click(); });
      $('subDelAvatarBtn')?.addEventListener('click', () => { closeCustomizeSubModal(); $('custDeleteAvatarBtn')?.click(); });
      $('subDelCoverBtn')?.addEventListener('click', () => { closeCustomizeSubModal(); $('custDeleteCoverBtn')?.click(); });
    } else if (kind === 'addon_name_bg') {
      titleEl.innerHTML = '<i class="fa-solid fa-fill-drip"></i> خلفية الاسم';
      const curBg = /^#[0-9a-f]{6}$/i.test(u.nameBgColor || '') ? u.nameBgColor : '';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subNameBgPicker">لون خلفية الاسم</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="color" id="subNameBgPicker" value="${curBg || '#1e293b'}" />
              <button type="button" id="subClearNameBgBtn" class="btn-secondary btn-xs">بدون خلفية</button>
            </div>
          </div>
          <div class="swatch-grid-boxes" id="subNameBgSwatches">
            ${NAME_COLOR_SWATCHES.map((hex) => `<button type="button" class="swatch-dot${curBg.toLowerCase() === hex.toLowerCase() ? ' active' : ''}" data-hex="${hex}" style="background:${hex};"></button>`).join('')}
          </div>
          <button type="button" id="subOpenFullColorFontBtn" class="btn-secondary btn-xs" style="width:100%;"><i class="fa-solid fa-palette"></i> فتح نافذة الألوان والخطوط الكاملة</button>
        </div>
      `;
      let clearedBg = !curBg;
      $('subNameBgPicker')?.addEventListener('input', () => { clearedBg = false; });
      bodyEl.querySelectorAll('#subNameBgSwatches .swatch-dot').forEach((d) => {
        d.addEventListener('click', () => {
          clearedBg = false;
          if ($('subNameBgPicker')) $('subNameBgPicker').value = d.dataset.hex;
          bodyEl.querySelectorAll('#subNameBgSwatches .swatch-dot').forEach((x) => x.classList.toggle('active', x === d));
        });
      });
      $('subClearNameBgBtn')?.addEventListener('click', () => {
        clearedBg = true;
        bodyEl.querySelectorAll('#subNameBgSwatches .swatch-dot').forEach((x) => x.classList.remove('active'));
      });
      $('subOpenFullColorFontBtn')?.addEventListener('click', () => {
        closeCustomizeSubModal();
        openColorFontPickerModal('name');
      });
      setFooterSave('حفظ خلفية الاسم', async () => {
        await commitUserCustomizationPatch({
          nameBgColor: clearedBg ? '' : ($('subNameBgPicker')?.value || '')
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'addon_name_glow') {
      titleEl.innerHTML = '<i class="fa-solid fa-sparkles"></i> توهج خلفية الاسم';
      const curNeon = /^#[0-9a-f]{6}$/i.test(u.neonColor || '') ? u.neonColor : '';
      let clearedNeon = !curNeon;
      let selectedAnim = u.nameAnim || 'none';
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subNeonColorPicker">لون توهج النيون</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="color" id="subNeonColorPicker" value="${curNeon || '#38bdf8'}" />
              <button type="button" id="subClearNeonBtn" class="btn-secondary btn-xs">إزالة التوهج</button>
            </div>
          </div>
          <div class="sub-field-row">
            <label for="subNameStyleModeSelect">نمط عرض الاسم</label>
            <select id="subNameStyleModeSelect">
              <option value="solid" ${(!u.nameStyleMode || u.nameStyleMode === 'solid') ? 'selected' : ''}>لون عادي</option>
              <option value="glow" ${u.nameStyleMode === 'glow' ? 'selected' : ''}>توهج نيون</option>
              <option value="gradient" ${u.nameStyleMode === 'gradient' ? 'selected' : ''}>تدرج لوني ملكي</option>
            </select>
          </div>
          <div class="sub-field-row">
            <label for="subNameGradientSelect">التدرج الملكي</label>
            <select id="subNameGradientSelect">
              <option value="gold_royal" ${(u.nameGradient || 'gold_royal') === 'gold_royal' ? 'selected' : ''}>ذهبي ملكي فخم</option>
              <option value="cyan_neon" ${u.nameGradient === 'cyan_neon' ? 'selected' : ''}>أزرق سماوي نيون</option>
              <option value="rose_fire" ${u.nameGradient === 'rose_fire' ? 'selected' : ''}>ياقوتي ناري</option>
              <option value="emerald_aurora" ${u.nameGradient === 'emerald_aurora' ? 'selected' : ''}>زمردي شفق أخضر</option>
              <option value="violet_galaxy" ${u.nameGradient === 'violet_galaxy' ? 'selected' : ''}>بنفسجي مجري</option>
            </select>
          </div>
          <div class="sub-field-row">
            <label>حركة الاسم</label>
            <div class="name-anim-pills-row" id="subNameAnimPills">
              ${NAME_ANIM_OPTIONS.map((opt) => `<button type="button" class="name-anim-pill-btn${selectedAnim === opt.id ? ' active' : ''}" data-anim-id="${opt.id}">${escapeHtml(opt.label)}</button>`).join('')}
            </div>
          </div>
          <div class="sub-field-row">
            <label for="subNameAnimSpeed">سرعة الحركة</label>
            <select id="subNameAnimSpeed">
              <option value="slow" ${u.nameAnimSpeed === 'slow' ? 'selected' : ''}>بطيء</option>
              <option value="normal" ${(u.nameAnimSpeed || 'normal') === 'normal' ? 'selected' : ''}>عادي</option>
              <option value="fast" ${u.nameAnimSpeed === 'fast' ? 'selected' : ''}>سريع</option>
            </select>
          </div>
        </div>
      `;
      $('subNeonColorPicker')?.addEventListener('input', () => {
        clearedNeon = false;
        if ($('subNameStyleModeSelect') && $('subNameStyleModeSelect').value === 'solid') {
          $('subNameStyleModeSelect').value = 'glow';
        }
      });
      $('subClearNeonBtn')?.addEventListener('click', () => { clearedNeon = true; });
      $('subNameAnimPills')?.querySelectorAll('.name-anim-pill-btn').forEach((b) => {
        b.addEventListener('click', () => {
          selectedAnim = b.dataset.animId || 'none';
          $('subNameAnimPills').querySelectorAll('.name-anim-pill-btn').forEach((x) => x.classList.toggle('active', x === b));
        });
      });
      setFooterSave('حفظ التوهج والحركة', async () => {
        await commitUserCustomizationPatch({
          neonColor: clearedNeon ? '' : ($('subNeonColorPicker')?.value || ''),
          nameStyleMode: $('subNameStyleModeSelect')?.value || 'solid',
          nameGradient: $('subNameGradientSelect')?.value || 'gold_royal',
          nameAnim: selectedAnim,
          nameAnimSpeed: $('subNameAnimSpeed')?.value || 'normal'
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'addon_profile_colors') {
      titleEl.innerHTML = '<i class="fa-solid fa-palette"></i> ألوان ومؤثرات البروفايل';
      const curAccent = /^#[0-9a-f]{6}$/i.test(cf.profile_accent || '') ? cf.profile_accent : '';
      let clearedAccent = !curAccent;
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          <div class="sub-field-row">
            <label for="subProfileAccentPicker">لون تمييز بطاقة البروفايل</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="color" id="subProfileAccentPicker" value="${curAccent || '#7c3aed'}" />
              <button type="button" id="subClearAccentBtn" class="btn-secondary btn-xs">لون افتراضي</button>
            </div>
          </div>
          <div class="swatch-grid-boxes" id="subAccentSwatches">
            ${['#7c3aed', '#2563eb', '#0d9488', '#e11d48', '#f59e0b', '#ec4899', '#38bdf8', '#22c55e'].map((hex) => `<button type="button" class="swatch-dot${curAccent.toLowerCase() === hex ? ' active' : ''}" data-hex="${hex}" style="background:${hex};"></button>`).join('')}
          </div>
          <div class="sub-section-head">مؤثرات خلفية البطاقة</div>
          <div id="custBgEffectsGrid" class="unified-addons-grid"></div>
        </div>
      `;
      renderCustomizeAddonsGrids(canAddons, canBgEff);
      $('subProfileAccentPicker')?.addEventListener('input', () => { clearedAccent = false; });
      bodyEl.querySelectorAll('#subAccentSwatches .swatch-dot').forEach((d) => {
        d.addEventListener('click', () => {
          clearedAccent = false;
          if ($('subProfileAccentPicker')) $('subProfileAccentPicker').value = d.dataset.hex;
          bodyEl.querySelectorAll('#subAccentSwatches .swatch-dot').forEach((x) => x.classList.toggle('active', x === d));
        });
      });
      $('subClearAccentBtn')?.addEventListener('click', () => {
        clearedAccent = true;
        bodyEl.querySelectorAll('#subAccentSwatches .swatch-dot').forEach((x) => x.classList.remove('active'));
      });
      setFooterSave('حفظ لون البروفايل', async () => {
        await commitUserCustomizationPatch({
          customFields: { profile_accent: clearedAccent ? '' : ($('subProfileAccentPicker')?.value || '') }
        });
        closeCustomizeSubModal();
      });
    } else if (kind === 'addon_colored_border') {
      titleEl.innerHTML = '<i class="fa-solid fa-square"></i> إطار ملون للصورة';
      const existing = parseColoredBorderConfig(u) || { color: '', style: 'solid', width: 3 };
      let clearedBorder = !existing.color;
      bodyEl.innerHTML = `
        <div class="sub-editor-form">
          ${state.simpleMode ? '<div class="sub-info-banner"><i class="fa-solid fa-circle-info"></i><span>الوضع البسيط مفعل حالياً لذا يتم إخفاء الإطار الملون لتسريع العرض.</span></div>' : ''}
          <div class="sub-field-row">
            <label for="subColoredBorderPicker">لون الإطار</label>
            <div style="display:flex;align-items:center;gap:8px;">
              <input type="color" id="subColoredBorderPicker" value="${existing.color || '#f59e0b'}" />
              <button type="button" id="subClearBorderBtn" class="btn-secondary btn-xs">إزالة الإطار الملون</button>
            </div>
          </div>
          <div class="swatch-grid-boxes" id="subBorderSwatches">
            ${['#f59e0b', '#38bdf8', '#a855f7', '#ec4899', '#22c55e', '#ef4444', '#ffffff'].map((hex) => `<button type="button" class="swatch-dot${(existing.color || '').toLowerCase() === hex ? ' active' : ''}" data-hex="${hex}" style="background:${hex};"></button>`).join('')}
          </div>
          <div class="sub-field-row">
            <label for="subBorderStyleSelect">نمط الإطار</label>
            <select id="subBorderStyleSelect">
              <option value="solid" ${existing.style === 'solid' ? 'selected' : ''}>خط متصل (Solid)</option>
              <option value="glow" ${existing.style === 'glow' ? 'selected' : ''}>مضيء متوهج (Glow)</option>
              <option value="double" ${existing.style === 'double' ? 'selected' : ''}>مزدوج (Double)</option>
              <option value="dashed" ${existing.style === 'dashed' ? 'selected' : ''}>متقطع (Dashed)</option>
            </select>
          </div>
          <div class="sub-field-row">
            <label for="subBorderWidthRange">سماكة الإطار (<span id="subBorderWidthVal">${existing.width}</span>px)</label>
            <input type="range" id="subBorderWidthRange" min="2" max="5" step="1" value="${existing.width}" />
          </div>
        </div>
      `;
      $('subColoredBorderPicker')?.addEventListener('input', () => { clearedBorder = false; });
      bodyEl.querySelectorAll('#subBorderSwatches .swatch-dot').forEach((d) => {
        d.addEventListener('click', () => {
          clearedBorder = false;
          if ($('subColoredBorderPicker')) $('subColoredBorderPicker').value = d.dataset.hex;
          bodyEl.querySelectorAll('#subBorderSwatches .swatch-dot').forEach((x) => x.classList.toggle('active', x === d));
        });
      });
      $('subClearBorderBtn')?.addEventListener('click', () => {
        clearedBorder = true;
        bodyEl.querySelectorAll('#subBorderSwatches .swatch-dot').forEach((x) => x.classList.remove('active'));
      });
      $('subBorderWidthRange')?.addEventListener('input', (e) => {
        if ($('subBorderWidthVal')) $('subBorderWidthVal').textContent = e.target.value;
      });
      setFooterSave('حفظ الإطار الملون', async () => {
        const val = clearedBorder
          ? ''
          : `${$('subColoredBorderPicker')?.value || '#f59e0b'}|${$('subBorderStyleSelect')?.value || 'solid'}|${$('subBorderWidthRange')?.value || '3'}`;
        await commitUserCustomizationPatch({ customFields: { colored_border: val } });
        closeCustomizeSubModal();
      });
    } else if (kind === 'addon_profile_music') {
      titleEl.innerHTML = '<i class="fa-solid fa-music"></i> موسيقى البروفايل';
      const featMusic = isFeatureEnabled('feat_profile_music');
      const canMusic = !isGuestUser && featMusic && (isOwner || (hasPerm('profile_music') && passesSettingRankThreshold('min_rank_music', 'member')));
      const activeMusic = String(u.profileMusic || '').trim();
      if (!canMusic) {
        bodyEl.innerHTML = '<div class="sub-info-banner"><i class="fa-solid fa-lock"></i><span>موسيقى البروفايل غير متاحة حالياً لرتبتك.</span></div>';
      } else {
        bodyEl.innerHTML = `
          <div class="sub-editor-form">
            <div class="admin-list-card">
              <div>
                <strong>الموسيقى الحالية</strong>
                <div class="muted">${activeMusic ? escapeHtml(MUSIC_LABEL_MAP[activeMusic] || 'أغنية بروفايل مرفوعة') : 'لا توجد موسيقى مفعلة'}</div>
              </div>
              <div style="display:flex;gap:6px;">
                ${activeMusic ? '<button type="button" id="subMusicPreviewBtn" class="btn-primary btn-xs"><i class="fa-solid fa-play"></i> تجربة</button>' : ''}
                ${activeMusic ? '<button type="button" id="subMusicDeleteBtn" class="btn-danger btn-xs"><i class="fa-solid fa-trash"></i></button>' : ''}
              </div>
            </div>
            <input type="file" id="subMusicFileInput" accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav,.mp4,.webm,.opus" style="display:none;" />
            <label for="subMusicFileInput" id="subUploadMp3Btn" class="btn-primary" style="width:100%;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;text-align:center;">
              <i class="fa-solid fa-upload"></i>
              <span>رفع أغنية من الجوال (حتى 60 ثانية • 4MB)</span>
            </label>
            <div id="subMusicUploadStatus" class="sub-info-banner hidden" style="margin-top:4px;"></div>
            <div class="muted" style="font-size:11px;text-align:center;">الصيغ المدعومة: MP3, M4A, OGG, WAV, AAC • الحد الأقصى: 60 ثانية و 4 ميجابايت</div>
            <div class="sub-section-head">أو اختر نغمة جاهزة مجانية</div>
            <div class="sub-editor-form" style="gap:6px;">
              ${PROFILE_MUSIC_PRESETS.map((pr) => `
                <div class="admin-list-card">
                  <div><strong>${escapeHtml(pr.label)}</strong><div class="muted">${escapeHtml(pr.desc)}</div></div>
                  <button type="button" class="${activeMusic === pr.id ? 'btn-primary' : 'btn-secondary'} btn-xs sub-pick-music-preset" data-preset="${pr.id}">
                    ${activeMusic === pr.id ? 'مفعلة ✓' : 'تفعيل'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        `;
        $('subMusicFileInput')?.addEventListener('change', async (ev) => {
          const pickedFile = ev.target?.files?.[0];
          if (!pickedFile) return;
          try {
            await handleProfileMusicFileUpload(pickedFile);
          } finally {
            if (ev.target) ev.target.value = '';
          }
        });
        $('subMusicPreviewBtn')?.addEventListener('click', () => {
          if (activeMusic) playProfileMusic(activeMusic);
        });
        $('subMusicDeleteBtn')?.addEventListener('click', async () => {
          try {
            stopProfileMusic();
            const res = await api('/api/profile/music', { method: 'DELETE' });
            if (res?.user) state.user = res.user;
            else if (state.user) state.user.profileMusic = '';
            persistSessionState(state.user, state.token, state.sessionId);
            patchUserInLists(state.user);
            updateCustomizePreview();
            renderUserIdentity();
            openCustomizeSubModal('addon_profile_music');
            showToast('تم حذف موسيقى البروفايل.');
          } catch (err) {
            showToast(err.message, true);
          }
        });
        bodyEl.querySelectorAll('.sub-pick-music-preset').forEach((btn) => {
          btn.addEventListener('click', async () => {
            try {
              await commitUserCustomizationPatch({ profileMusic: btn.dataset.preset }, { toastMsg: 'تم تفعيل موسيقى البروفايل!' });
              openCustomizeSubModal('addon_profile_music');
            } catch (err) {
              showToast(err.message, true);
            }
          });
        });
      }
    }

    openModal('custSubEditorModal');
  }

  // ==========================================
  // NEWS MODAL & PUBLISHER
  // ==========================================
  function canPublishNewsUi(userObj = state.user) {
    if (!userObj || userObj.isGuest) return false;
    if (isExclusiveOwnerObj(userObj)) return true;
    return Boolean(hasPerm('publish_news'));
  }

  function teardownNewsPublisherUi() {
    $('newsPublishBar')?.remove();
    $('newsComposerForm')?.remove();
  }

  function ensureNewsPublisherUiMounted() {
    if (!canPublishNewsUi()) {
      teardownNewsPublisherUi();
      return false;
    }
    const modalBody = document.querySelector('#newsModal .modal-body');
    const feedList = $('newsFeedList');
    if (!modalBody || !feedList) return false;

    if (!$('newsPublishBar')) {
      const barHost = document.createElement('div');
      barHost.innerHTML = `
        <div id="newsPublishBar" class="news-publish-bar">
          <button type="button" id="toggleNewsComposerBtn" class="btn-primary btn-sm"><i class="fa-solid fa-plus"></i> نشر خبر جديد</button>
        </div>
      `.trim();
      modalBody.insertBefore(barHost.firstElementChild, feedList);
    }

    if (!$('newsComposerForm')) {
      const formHost = document.createElement('div');
      formHost.innerHTML = `
        <div id="newsComposerForm" class="news-composer hidden">
          <textarea id="newsContentInput" rows="3" placeholder="اكتب نص الخبر أو الإعلان..." maxlength="2000"></textarea>
          <div class="inline-row">
            <input type="file" id="newsImageFile" accept="image/gif,image/webp,image/png,image/jpeg,image/*" />
            <input type="text" id="newsImageUrl" placeholder="أو رابط صورة الخبر (اختياري)" />
          </div>
          <button type="button" id="submitNewsBtn" class="btn-primary"><i class="fa-solid fa-rocket"></i> نشر الخبر للجميع</button>
        </div>
      `.trim();
      modalBody.insertBefore(formHost.firstElementChild, feedList);

      $('toggleNewsComposerBtn')?.addEventListener('click', () => {
        $('newsComposerForm')?.classList.toggle('hidden');
      });
      $('submitNewsBtn')?.addEventListener('click', async () => {
        const content = String($('newsContentInput')?.value || '').trim();
        if (content.length < 2) {
          showToast('يرجى كتابة نص الخبر.', true);
          return;
        }
        const btn = $('submitNewsBtn');
        const prevBtnHtml = btn ? btn.innerHTML : '';
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري النشر...';
        }
        try {
          let imageUrl = $('newsImageUrl')?.value.trim() || '';
          const file = $('newsImageFile')?.files?.[0];
          if (file) {
            const processed = await processAppImageFile(file, 'news');
            const up = await api('/api/upload/news', {
              method: 'POST',
              timeoutMs: 0,
              body: { imageData: processed.dataUrl, fileName: processed.fileName || 'news.jpg' }
            });
            imageUrl = up.url;
          }
          await api('/api/news', {
            method: 'POST',
            timeoutMs: 0,
            body: { title: '', content, imageUrl }
          });
          if ($('newsContentInput')) $('newsContentInput').value = '';
          if ($('newsImageUrl')) $('newsImageUrl').value = '';
          if ($('newsImageFile')) $('newsImageFile').value = '';
          $('newsComposerForm')?.classList.add('hidden');
          showToast('تم الحفظ ✓ — تم نشر الخبر للجميع!');
          openNewsModal();
        } catch (err) {
          showToast(err?.message || 'تعذر نشر الخبر، يرجى المحاولة مرة أخرى.', true);
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = prevBtnHtml || 'نشر الخبر';
          }
        }
      });
    }
    return true;
  }

  const WALL_META_OVERRIDES_KEY = 'asil_wall_meta_overrides_v1';
  let wallMetaOverridesCache = null;
  let wallPostsFirestoreUnsub = null;

  function loadWallMetaOverrides() {
    if (wallMetaOverridesCache) return wallMetaOverridesCache;
    try {
      const parsed = JSON.parse(localStorage.getItem(WALL_META_OVERRIDES_KEY) || '{}');
      wallMetaOverridesCache = parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      wallMetaOverridesCache = {};
    }
    return wallMetaOverridesCache;
  }

  function saveWallMetaOverride(docId, patch) {
    if (!docId || !patch) return;
    const all = loadWallMetaOverrides();
    all[docId] = { ...(all[docId] || {}), ...patch };
    try {
      localStorage.setItem(WALL_META_OVERRIDES_KEY, JSON.stringify(all));
    } catch {
      // ignore storage quota
    }
  }

  function detachWallPostsFirestoreListener() {
    if (typeof wallPostsFirestoreUnsub === 'function') {
      try {
        wallPostsFirestoreUnsub();
      } catch {
        // ignore
      }
    }
    wallPostsFirestoreUnsub = null;
  }

  async function writeWallPostFirestorePatch(docId, patch) {
    saveWallMetaOverride(docId, patch);
    try {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return false;
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod) return false;
      const { doc, setDoc } = sdk.mods.fsMod;
      await setDoc(doc(sdk.db, 'wall_posts', String(docId)), patch, { merge: true });
      return true;
    } catch {
      return false;
    }
  }

  async function attachWallPostsFirestoreListener() {
    if (!state.token || !state.user || wallPostsFirestoreUnsub) return;
    if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return;
    try {
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(state.firebaseWebConfig);
      if (!sdk?.db || !sdk?.mods?.fsMod || !state.token) return;
      const { collection, onSnapshot } = sdk.mods.fsMod;
      wallPostsFirestoreUnsub = onSnapshot(collection(sdk.db, 'wall_posts'), (snap) => {
        if (!state.token || !state.user) return;
        const allOverrides = loadWallMetaOverrides();
        let newsChanged = false;
        let wallChanged = false;
        snap.docs.forEach((d) => {
          const data = d.data();
          if (!data || typeof data !== 'object') return;
          const docId = String(d.id || '');
          const metaPatch = {};
          if (typeof data.pinned === 'boolean') metaPatch.pinned = data.pinned;
          if (data.pinnedAt !== undefined) metaPatch.pinnedAt = Number(data.pinnedAt) || 0;
          if (data.reactions && typeof data.reactions === 'object') metaPatch.reactions = data.reactions;
          if (data.reaction_users && typeof data.reaction_users === 'object') metaPatch.reaction_users = data.reaction_users;
          if (Object.keys(metaPatch).length) {
            allOverrides[docId] = { ...(allOverrides[docId] || {}), ...metaPatch };
          }
          if (docId.startsWith('news_') || data.post_type === 'news') {
            const nid = Number(data.id || docId.replace(/^news_/, ''));
            if (Number.isFinite(nid) && Array.isArray(state.news)) {
              const idx = state.news.findIndex((x) => Number(x.id) === nid);
              if (idx !== -1) {
                state.news[idx] = { ...state.news[idx], ...data };
                newsChanged = true;
              }
            }
          } else {
            const pid = Number(data.id || docId);
            if (Number.isFinite(pid) && Array.isArray(state.social?.wallPosts)) {
              const idx = state.social.wallPosts.findIndex((x) => Number(x.id) === pid);
              if (idx !== -1) {
                state.social.wallPosts[idx] = { ...state.social.wallPosts[idx], ...data };
                wallChanged = true;
              }
            }
          }
        });
        try {
          localStorage.setItem(WALL_META_OVERRIDES_KEY, JSON.stringify(allOverrides));
        } catch {
          // ignore
        }
        const activeInp = document.activeElement;
        const typingInNews = Boolean(activeInp?.classList?.contains('news-comment-input'));
        const typingInWall = Boolean(activeInp?.classList?.contains('wall-comment-input'));
        if (newsChanged && $('newsModal') && !$('newsModal').classList.contains('hidden') && !typingInNews) {
          renderNewsFeed();
        }
        if (wallChanged && state.activeSlideDrawer === 'wall' && $('slideSheetDrawer')?.classList.contains('open') && !typingInWall) {
          renderWallFeedInto($('slideSheetBody'));
        }
      }, () => {});
    } catch {
      // silent fallback to Socket.IO/HTTP
    }
  }

  function resolveFeedAuthorObj(raw = {}) {
    const key = String(raw.author_key || raw.key || '').trim();
    const candidates = [
      state.user,
      ...(state.roomUsers || []),
      ...(state.onlineUsers || []),
      ...(state.persistentMembers || [])
    ];
    const live = key ? candidates.find((u) => u && u.key === key) : null;
    return {
      key: key || live?.key || '',
      name: raw.author_name || live?.name || 'عضو',
      role: raw.author_role || live?.role || 'member',
      avatarUrl: raw.avatar_url || live?.avatarUrl || '',
      avatarFrame: raw.avatar_frame || live?.avatarFrame || 'none',
      nameplateStyle: raw.nameplate_style || live?.nameplateStyle || 'none',
      nameColor: raw.name_color || live?.nameColor || '',
      nameBgColor: raw.name_bg_color || live?.nameBgColor || '',
      neonColor: raw.neon_color || live?.neonColor || '',
      nameShine: live?.nameShine,
      nameAnim: live?.nameAnim || 'none',
      nameStyleMode: live?.nameStyleMode || 'solid',
      nameGradient: live?.nameGradient || 'gold_royal'
    };
  }

  function getMergedFeedMeta(item, docId) {
    const ov = loadWallMetaOverrides()[docId] || {};
    const baseRx = item?.reactions && typeof item.reactions === 'object' ? item.reactions : {};
    const ovRx = ov.reactions && typeof ov.reactions === 'object' ? ov.reactions : {};
    const fallbackHeart = Number(item?.likes_count || baseRx.heart || 0);
    const reactions = {
      like: Number(ovRx.like ?? baseRx.like ?? 0) || 0,
      dislike: Number(ovRx.dislike ?? baseRx.dislike ?? 0) || 0,
      heart: Math.max(fallbackHeart, Number(ovRx.heart ?? baseRx.heart ?? fallbackHeart) || 0),
      laugh: Number(ovRx.laugh ?? baseRx.laugh ?? 0) || 0
    };
    const pinned = typeof ov.pinned === 'boolean' ? ov.pinned : Boolean(item?.pinned);
    const pinnedAt = Number(ov.pinnedAt ?? item?.pinnedAt ?? 0) || 0;
    const reactionUsers = ov.reaction_users || item?.reaction_users || {};
    return { reactions, pinned, pinnedAt, reactionUsers };
  }

  function buildFeedReactionsAndCommentsHtml(kind, item, docId, { canInteract = true } = {}) {
    const meta = getMergedFeedMeta(item, docId);
    const rx = meta.reactions;
    const myKey = state.user?.key || '';
    const rxUsers = meta.reactionUsers || {};
    const likedBy = Array.isArray(item.liked_by) ? item.liked_by : [];
    const isReacted = (rtype) => {
      if (!myKey) return false;
      if (rtype === 'heart' && likedBy.includes(myKey)) return true;
      return Array.isArray(rxUsers[rtype]) && rxUsers[rtype].includes(myKey);
    };
    const cmts = Array.isArray(item.comments) ? item.comments : [];
    const clsPrefix = kind === 'news' ? 'news' : 'wall';
    const reactionButtons = [
      { key: 'like', emoji: '👍', label: 'أعجبني' },
      { key: 'dislike', emoji: '👎', label: 'لم يعجبني' },
      { key: 'heart', emoji: '❤️', label: 'أحببته' },
      { key: 'laugh', emoji: '😆', label: 'أضحكني' }
    ].map((btn) => `
      <button type="button" class="feed-react-btn ${btn.key}${isReacted(btn.key) ? ' is-reacted' : ''}" data-feed-kind="${kind}" data-feed-id="${escapeHtml(String(item.id))}" data-rtype="${btn.key}" title="${btn.label}">
        <span>${btn.emoji}</span>
        <strong>${rx[btn.key] || 0}</strong>
      </button>
    `).join('');

    return `
      <div class="feed-reactions-bar">
        <div class="feed-react-group">${reactionButtons}</div>
        <span class="feed-comments-count-pill"><i class="fa-regular fa-comment-dots"></i> <strong>${cmts.length}</strong> تعليق</span>
      </div>
      ${cmts.length ? `
        <div class="feed-comments-list">
          ${cmts.slice(-6).map((c) => `
            <div class="feed-comment-item">
              <strong class="feed-cmt-author">${escapeHtml(c.author_name || 'عضو')}:</strong>
              <span>${escapeHtml(c.content || '')}</span>
            </div>
          `).join('')}
        </div>` : ''}
      ${canInteract ? `
        <div class="feed-comment-composer">
          <input type="text" class="${clsPrefix}-comment-input feed-comment-input" data-feed-id="${escapeHtml(String(item.id))}" data-pid="${escapeHtml(String(item.id))}" data-news-id="${escapeHtml(String(item.id))}" placeholder="اكتب تعليقك..." maxlength="300" />
          <button type="button" class="btn-primary btn-xs ${clsPrefix}-comment-send-btn feed-comment-send-btn" data-feed-id="${escapeHtml(String(item.id))}" data-pid="${escapeHtml(String(item.id))}" data-news-id="${escapeHtml(String(item.id))}"><i class="fa-solid fa-paper-plane"></i></button>
        </div>` : '<div class="feed-guest-note">سجّل عضوية دائمة للتفاعل والتعليق.</div>'}
    `;
  }

  async function toggleFeedItemReaction(kind, itemId, rtype) {
    if (!state.user || state.user.isGuest) {
      showToast('التفاعل متاح للأعضاء المسجلين فقط.', true);
      return;
    }
    const list = kind === 'news' ? (state.news || []) : (state.social?.wallPosts || []);
    const item = list.find((x) => Number(x.id) === Number(itemId));
    if (!item) return;
    const docId = kind === 'news' ? `news_${item.id}` : String(item.id);
    const meta = getMergedFeedMeta(item, docId);
    const myKey = state.user.key;
    const nextUsers = {
      like: Array.isArray(meta.reactionUsers?.like) ? [...meta.reactionUsers.like] : [],
      dislike: Array.isArray(meta.reactionUsers?.dislike) ? [...meta.reactionUsers.dislike] : [],
      heart: Array.isArray(meta.reactionUsers?.heart) ? [...meta.reactionUsers.heart] : [],
      laugh: Array.isArray(meta.reactionUsers?.laugh) ? [...meta.reactionUsers.laugh] : []
    };
    const nextRx = { ...meta.reactions };
    const idx = nextUsers[rtype].indexOf(myKey);
    if (idx !== -1) {
      nextUsers[rtype].splice(idx, 1);
      nextRx[rtype] = Math.max(0, (Number(nextRx[rtype]) || 1) - 1);
    } else {
      nextUsers[rtype].push(myKey);
      nextRx[rtype] = (Number(nextRx[rtype]) || 0) + 1;
    }

    item.reactions = nextRx;
    item.reaction_users = nextUsers;
    saveWallMetaOverride(docId, { reactions: nextRx, reaction_users: nextUsers });
    if (kind === 'news') renderNewsFeed();
    else renderWallFeedInto($('slideSheetBody'));

    try {
      if (kind === 'news' && rtype === 'heart') {
        const res = await api(`/api/news/${itemId}/like`, { method: 'POST' });
        if (res?.item) {
          res.item.reactions = { ...nextRx, heart: Number(res.item.likes_count) || nextRx.heart };
          res.item.reaction_users = nextUsers;
          state.news = (state.news || []).map((x) => (Number(x.id) === Number(res.item.id) ? res.item : x));
        }
      } else if (kind === 'wall' && ['like', 'heart', 'laugh'].includes(rtype)) {
        const res = await api(`/api/wall/${itemId}/react`, { method: 'POST', body: { type: rtype } });
        if (res?.post) {
          res.post.reactions = { ...(res.post.reactions || {}), dislike: nextRx.dislike };
          res.post.reaction_users = nextUsers;
          state.social.wallPosts = (state.social.wallPosts || []).map((x) => (Number(x.id) === Number(res.post.id) ? res.post : x));
          saveWallMetaOverride(docId, { reactions: res.post.reactions, reaction_users: nextUsers });
        }
      }
      await writeWallPostFirestorePatch(docId, {
        reactions: item.reactions || nextRx,
        reaction_users: nextUsers
      });
      if (kind === 'news') renderNewsFeed();
      else renderWallFeedInto($('slideSheetBody'));
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function canManageFeedPost(item, actorUser = state.user) {
    if (!item || !actorUser || actorUser.isGuest) {
      return { canMenu: false, canPin: false, canDelete: false };
    }
    const isOwnerActor = isExclusiveOwnerObj(actorUser);
    if (isOwnerActor) {
      return { canMenu: true, canPin: true, canDelete: true };
    }

    const rawAuthorRole = String(item.author_role || item.authorRole || '').trim().toLowerCase();
    const resolvedAuthor = resolveFeedAuthorObj(item);
    const resolvedAuthorRole = String(resolvedAuthor?.role || '').trim().toLowerCase();
    const isOwnerPost =
      rawAuthorRole === 'site_owner' ||
      rawAuthorRole === 'owner' ||
      rawAuthorRole === 'supreme_owner' ||
      resolvedAuthorRole === 'site_owner' ||
      resolvedAuthorRole === 'owner' ||
      resolvedAuthorRole === 'supreme_owner' ||
      isExclusiveOwnerObj(resolvedAuthor);
    if (isOwnerPost) {
      return { canMenu: false, canPin: false, canDelete: false };
    }

    const postAuthorIds = [
      item.authorId,
      item.author_id,
      item.uid,
      item.author_uid,
      item.senderId,
      item.sender_id,
      item.author_key
    ]
      .map((v) => String(v || '').trim())
      .filter(Boolean);

    const actorIds = [
      actorUser.uid,
      actorUser.firebaseUid,
      actorUser.key,
      actorUser.userId ? String(actorUser.userId) : '',
      actorUser.userId ? `user:${actorUser.userId}` : '',
      actorUser.id ? String(actorUser.id) : ''
    ]
      .map((v) => String(v || '').trim())
      .filter(Boolean);

    const isOwnPost = postAuthorIds.length > 0 && actorIds.some((aid) => postAuthorIds.includes(aid));
    if (!isOwnPost) {
      return { canMenu: false, canPin: false, canDelete: false };
    }

    const isStaff = Boolean(
      hasPerm('publish_news') ||
      hasPerm('access_panel') ||
      hasPerm('delete_msg') ||
      hasPerm('clear_room')
    );
    return { canMenu: true, canPin: isStaff, canDelete: true };
  }

  async function toggleFeedItemPin(kind, itemId) {
    const canPinRole = isExclusiveOwnerObj(state.user) || hasPerm('publish_news') || hasPerm('access_panel') || hasPerm('delete_msg') || hasPerm('clear_room');
    if (!canPinRole) {
      showToast('التثبيت متاح للمشرفين والمالك فقط.', true);
      return;
    }
    const list = kind === 'news' ? (state.news || []) : (state.social?.wallPosts || []);
    const item = list.find((x) => Number(x.id) === Number(itemId));
    if (!item) return;
    if (!canManageFeedPost(item, state.user).canPin) {
      showToast('لا يمكنك تثبيت أو تعديل منشورات المالك أو الإداريين الآخرين.', true);
      return;
    }
    const docId = kind === 'news' ? `news_${item.id}` : String(item.id);
    const meta = getMergedFeedMeta(item, docId);
    const nextPinned = !meta.pinned;
    const patch = { pinned: nextPinned, pinnedAt: nextPinned ? Date.now() : 0 };
    item.pinned = patch.pinned;
    item.pinnedAt = patch.pinnedAt;
    await writeWallPostFirestorePatch(docId, patch);
    if (kind === 'news') renderNewsFeed();
    else renderWallFeedInto($('slideSheetBody'));
    showToast(nextPinned ? '📌 تم تثبيت المنشور في الأعلى.' : 'تم إلغاء التثبيت.');
  }

  async function openNewsModal(opts = {}) {
    try {
      const res = await api('/api/news');
      state.news = res.news || [];
    } catch {
      // fallback
    }
    attachWallPostsFirestoreListener();
    const canCompose = ensureNewsPublisherUiMounted();
    renderNewsFeed();
    openModal('newsModal');
    if (opts?.openComposer && canCompose) {
      $('newsComposerForm')?.classList.remove('hidden');
      requestAnimationFrame(() => $('newsContentInput')?.focus());
    }
    markNewsSeenNow();
  }

  const NEWS_FEED_IMG_INLINE_STYLE = 'width:100%;height:auto;max-height:none;object-fit:contain;display:block;cursor:pointer;border-radius:10px;margin-top:8px;';

  function closeNewsImageLightbox() {
    const overlay = document.getElementById('newsImageLightboxOverlay');
    if (!overlay) return;
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden', 'true');
  }

  function openNewsImageLightbox(imageSrc, altText = '') {
    const src = String(imageSrc || '').trim();
    if (!src) return;
    let overlay = document.getElementById('newsImageLightboxOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'newsImageLightboxOverlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'معاينة الصورة بالحجم الكامل');
      overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(2,6,23,0.92);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;cursor:zoom-out;';

      const closeBtn = document.createElement('button');
      closeBtn.id = 'newsImageLightboxCloseBtn';
      closeBtn.type = 'button';
      closeBtn.textContent = '×';
      closeBtn.setAttribute('aria-label', 'إغلاق الصورة');
      closeBtn.title = 'إغلاق';
      closeBtn.style.cssText = 'position:fixed;top:16px;right:16px;z-index:100000;width:44px;height:44px;border-radius:9999px;border:1px solid rgba(255,255,255,0.3);background:rgba(15,23,42,0.88);color:#ffffff;font-size:28px;line-height:1;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 6px 24px rgba(0,0,0,0.45);padding:0;';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closeNewsImageLightbox();
      });

      const img = document.createElement('img');
      img.id = 'newsImageLightboxImg';
      img.decoding = 'async';
      img.style.cssText = 'max-width:94vw;max-height:88vh;width:auto;height:auto;object-fit:contain;display:block;border-radius:12px;box-shadow:0 18px 50px rgba(0,0,0,0.65);cursor:default;';
      img.addEventListener('click', (e) => {
        e.stopPropagation();
      });

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeNewsImageLightbox();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.style.display === 'flex') {
          closeNewsImageLightbox();
        }
      });

      overlay.appendChild(closeBtn);
      overlay.appendChild(img);
      document.body.appendChild(overlay);
    }

    const imgEl = document.getElementById('newsImageLightboxImg');
    if (imgEl) {
      imgEl.src = src;
      imgEl.alt = String(altText || 'صورة بالحجم الكامل');
    }
    overlay.style.display = 'flex';
    overlay.setAttribute('aria-hidden', 'false');
  }

  function bindNewsCardImagesForLightbox(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('img.news-card-img[data-lightbox-src]').forEach((img) => {
      if (img.dataset.lbBound === '1') return;
      img.dataset.lbBound = '1';
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        openNewsImageLightbox(img.dataset.lightboxSrc || img.currentSrc || img.src, img.alt || '');
      });
    });
  }

  function renderNewsFeed() {
    const listEl = $('newsFeedList');
    if (!listEl) return;
    const isStaffForNews = Boolean(
      isExclusiveOwnerObj(state.user) ||
      hasPerm('publish_news') ||
      hasPerm('access_panel') ||
      hasPerm('delete_msg') ||
      hasPerm('clear_room')
    );
    const isGuestUser = !state.user || state.user.isGuest;
    const sortedNews = [...(state.news || [])].sort((a, b) => {
      const ma = getMergedFeedMeta(a, `news_${a.id}`);
      const mb = getMergedFeedMeta(b, `news_${b.id}`);
      if (ma.pinned !== mb.pinned) return mb.pinned ? 1 : -1;
      if (mb.pinned && ma.pinned && mb.pinnedAt !== ma.pinnedAt) return mb.pinnedAt - ma.pinnedAt;
      return Number(b.id) - Number(a.id);
    });

    listEl.innerHTML = sortedNews.length
      ? sortedNews.map((n) => {
          const docId = `news_${n.id}`;
          const meta = getMergedFeedMeta(n, docId);
          const authorObj = resolveFeedAuthorObj(n);
          const feedPerms = isStaffForNews ? canManageFeedPost(n, state.user) : { canMenu: false, canPin: false, canDelete: false };
          const showNewsMenu = Boolean(feedPerms.canMenu && (feedPerms.canPin || feedPerms.canDelete));
          return `
            <article class="news-card feed-white-card${meta.pinned ? ' is-pinned' : ''}" data-news-card-id="${n.id}">
              <div class="feed-card-header">
                <div class="feed-card-author">
                  <span class="feed-author-avatar news-author-avatar" data-author-key="${escapeHtml(authorObj.key)}" style="cursor:pointer;">${formatAvatarHTML(authorObj, '')}</span>
                  <div class="feed-author-meta">
                    <div class="feed-author-name-line">
                      ${roleBadgeHTML(authorObj.role, true)}
                      ${formatNameHTML(authorObj, { surface: 'light' })}
                      ${meta.pinned ? '<span class="feed-pinned-badge"><i class="fa-solid fa-thumbtack"></i> مثبت</span>' : ''}
                    </div>
                    <div class="feed-post-time">${escapeHtml(formatTimeAgo(n.created_at))}</div>
                  </div>
                </div>
                ${showNewsMenu ? `
                  <div class="wall-post-menu-wrap feed-admin-menu-wrap">
                    <button type="button" class="msg-dots-btn feed-dots-btn" title="خيارات الإدارة" aria-label="خيارات الإدارة"><i class="fa-solid fa-ellipsis"></i></button>
                    <div class="msg-dots-menu hidden">
                      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:800;font-size:12.5px;">
                        <span>خيارات الإدارة</span>
                        <button type="button" class="btn-secondary btn-xs msg-dots-close-btn" style="padding:2px 8px;min-height:24px;">✕</button>
                      </div>
                      ${feedPerms.canPin ? `<button type="button" data-news-act="pin"><i class="fa-solid fa-thumbtack"></i> ${meta.pinned ? 'إلغاء التثبيت' : 'تثبيت الخبر'}</button>` : ''}
                      ${feedPerms.canDelete ? '<button type="button" class="danger" data-news-act="delete"><i class="fa-solid fa-trash"></i> حذف الخبر</button>' : ''}
                    </div>
                  </div>
                ` : ''}
              </div>
              ${n.title ? `<div class="feed-card-title">📰 ${escapeHtml(n.title)}</div>` : ''}
              <p class="feed-card-body">${escapeHtml(n.content || '')}</p>
              ${n.image_url ? `<img src="${escapeHtml(n.image_url)}" data-lightbox-src="${escapeHtml(n.image_url)}" class="news-card-img" style="${NEWS_FEED_IMG_INLINE_STYLE}" loading="lazy" decoding="async" alt="${escapeHtml(n.title || 'صورة الخبر')}" title="اضغط لعرض الصورة بالحجم الكامل" />` : ''}
              ${buildFeedReactionsAndCommentsHtml('news', n, docId, { canInteract: !isGuestUser })}
            </article>
          `;
        }).join('')
      : '<div class="muted" style="text-align:center;padding:16px;">لا توجد أخبار منشورة حالياً.</div>';

    bindNewsCardImagesForLightbox(listEl);

    listEl.querySelectorAll('.news-author-avatar').forEach((av) => {
      av.addEventListener('click', () => {
        const card = av.closest('.news-card');
        const nid = Number(card?.dataset.newsCardId);
        const item = (state.news || []).find((x) => Number(x.id) === nid);
        if (item) openQuickUserModal(resolveFeedAuthorObj(item));
      });
    });

    listEl.querySelectorAll('.news-card').forEach((card) => {
      const nid = Number(card.dataset.newsCardId);
      const newsItem = (state.news || []).find((x) => Number(x.id) === nid);
      const dotsBtn = card.querySelector('.feed-dots-btn');
      const dotsMenu = card.querySelector('.msg-dots-menu');
      dotsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = dotsMenu.classList.contains('hidden');
        document.querySelectorAll('.msg-dots-menu').forEach((m) => m.classList.add('hidden'));
        if (willOpen) dotsMenu.classList.remove('hidden');
      });
      dotsMenu?.querySelector('.msg-dots-close-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        dotsMenu.classList.add('hidden');
      });
      dotsMenu?.querySelectorAll('button[data-news-act]').forEach((actBtn) => {
        actBtn.addEventListener('click', async () => {
          dotsMenu.classList.add('hidden');
          const act = actBtn.dataset.newsAct;
          if (act === 'pin') {
            await toggleFeedItemPin('news', nid);
          } else if (act === 'delete') {
            if (!newsItem || !canManageFeedPost(newsItem, state.user).canDelete) {
              return showToast('لا تملك صلاحية حذف هذا الخبر.', true);
            }
            try {
              await api(`/api/news/${nid}`, { method: 'DELETE' });
              state.news = state.news.filter((x) => Number(x.id) !== nid);
              renderNewsFeed();
              updateNewsAndWallRedDots();
              showToast('تم حذف الخبر.');
            } catch (err) {
              showToast(err.message, true);
            }
          }
        });
      });
    });

    listEl.querySelectorAll('.feed-react-btn[data-feed-kind="news"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        toggleFeedItemReaction('news', btn.dataset.feedId, btn.dataset.rtype);
      });
    });

    listEl.querySelectorAll('.news-comment-send-btn').forEach((btn) => {
      const nid = btn.dataset.newsId;
      const inp = listEl.querySelector(`.news-comment-input[data-news-id="${CSS.escape(nid)}"]`);
      const sendCmt = async () => {
        const content = inp?.value.trim() || '';
        if (!content) return;
        btn.disabled = true;
        try {
          const res = await api(`/api/news/${nid}/comment`, { method: 'POST', body: { content } });
          if (res?.item) {
            state.news = state.news.map((x) => (Number(x.id) === Number(res.item.id) ? res.item : x));
            renderNewsFeed();
          }
        } catch (err) {
          showToast(err.message, true);
        } finally {
          btn.disabled = false;
        }
      };
      btn.addEventListener('click', sendCmt);
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendCmt();
        }
      });
    });
  }

  // ==========================================
  // LEADERBOARDS (الأثرياء / تفاعل الأعضاء / تفاعل الغرف / الكبار / العائلات)
  // ==========================================
  const LEADERBOARD_STANDALONE_TITLES = {
    rich: '<i class="fa-solid fa-gem" style="color:#f59e0b;"></i> الأثرياء',
    vips: '<i class="fa-solid fa-crown" style="color:#f59e0b;"></i> الكبار',
    activeMembers: '<i class="fa-solid fa-chart-line" style="color:#f59e0b;"></i> المتفاعلون',
    activeRooms: '<i class="fa-solid fa-fire" style="color:#f59e0b;"></i> تفاعل الغرف',
    adminActivity: '<i class="fa-solid fa-user-shield" style="color:#f59e0b;"></i> نشاط المشرفين',
    quizLeaders: '<i class="fa-solid fa-trophy" style="color:#f59e0b;"></i> نقاط المسابقات',
    families: '<i class="fa-solid fa-people-roof" style="color:#f59e0b;"></i> العائلات'
  };

  async function openLeaderboardsModal(tab = 'rich', opts = {}) {
    const isStandalone = Boolean(opts && opts.standalone);
    state.activeLeaderboardTab = tab;
    state.activeLeaderboardStandalone = isStandalone;
    const titleEl = $('leaderboardsModalTitle') || document.querySelector('#leaderboardsModal .modal-header h3');
    if (titleEl) {
      titleEl.innerHTML = isStandalone
        ? (LEADERBOARD_STANDALONE_TITLES[tab] || '<i class="fa-solid fa-ranking-star" style="color:#f59e0b;"></i> قائمة المتصدرين')
        : '<i class="fa-solid fa-ranking-star" style="color:#f59e0b;"></i> قائمة المتصدرين';
    }
    const tabsNav = $('leaderboardsTabsNav') || document.querySelector('#leaderboardsModal .cust-tabs-nav');
    if (tabsNav) {
      tabsNav.classList.toggle('hidden', isStandalone);
      tabsNav.style.display = isStandalone ? 'none' : '';
    }
    document.querySelectorAll('.lb-tab:not(.store-tab)').forEach((b) => b.classList.toggle('active', b.dataset.lbTab === tab));
    $('leaderboardsBody').innerHTML = '<div class="muted">جاري التحميل...</div>';
    openModal('leaderboardsModal');
    try {
      const data = await api('/api/leaderboards');
      state.leaderboardsData = data;
      renderLeaderboardBody(tab);
    } catch (err) {
      $('leaderboardsBody').innerHTML = `<div class="form-error">${escapeHtml(err.message)}</div>`;
    }
  }

  function renderLeaderboardBody(tab) {
    const data = state.leaderboardsData || {};
    const body = $('leaderboardsBody');
    if (tab === 'activeRooms') {
      const rooms = data.activeRooms || [];
      body.innerHTML = rooms.map((r, i) => {
        const effIcon = getEffectiveRoomIconUrl(r);
        return `
        <div class="admin-list-card">
          <div style="display:flex;align-items:center;gap:10px;">
            <strong style="min-width:24px;font-weight:900;">${i + 1}.</strong>
            <img src="${escapeHtml(effIcon || DEFAULT_ROOM_SVG)}" class="${effIcon ? 'room-list-custom-icon' : ''}" style="${effIcon ? '' : 'width:32px;height:32px;border-radius:50%;object-fit:cover;'}" loading="lazy" decoding="async" alt="" />
            <div>
              <strong>${escapeHtml(r.icon)} ${escapeHtml(r.name)}</strong>
              <div class="muted">👥 ${r.onlineCount || 0} متواجد • 🔥 ${r.activity_points || 0} نقطة تفاعل</div>
            </div>
          </div>
          <button type="button" class="btn-primary btn-xs lb-join-room-btn" data-room-id="${escapeHtml(r.id)}">دخول</button>
        </div>
      `;
      }).join('');
      body.querySelectorAll('.lb-join-room-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          closeModal('leaderboardsModal');
          joinRoomWithPrompt(btn.dataset.roomId);
        });
      });
      return;
    }

    if (tab === 'families') {
      const fams = data.families || [];
      body.innerHTML = fams.length
        ? fams.map((f, i) => `
            <div class="admin-list-card">
              <div><strong>${i + 1}. 🏰 ${escapeHtml(f.name)}</strong><div class="muted">${f.members} أعضاء</div></div>
              <div><strong>💰 ${f.totalCoins}</strong> • <span class="muted">🔥 ${f.totalActivity}</span></div>
            </div>
          `).join('')
        : '<div class="muted">لا توجد عائلات مسجلة بعد.</div>';
      return;
    }

    if (tab === 'adminActivity') {
      const admins = data.adminActivity || [];
      body.innerHTML = admins.length
        ? admins.map((u, i) => `
            <div class="admin-list-card">
              <div style="display:flex;align-items:center;gap:8px;">
                <strong style="min-width:24px;font-weight:900;">${i + 1}.</strong>
                ${formatAvatarHTML(u, 'sm')}
                <div>
                  <div>${formatNameHTML(u)} ${u.online ? '🟢' : ''}</div>
                  <div>${roleBadgeHTML(u.role)}</div>
                </div>
              </div>
              <div style="text-align:left;font-weight:800;">
                <div>🛡️ ${u.adminActionsCount || 0} إجراء</div>
                <div class="muted">🔥 ${u.activityPoints || 0} نقطة</div>
              </div>
            </div>
          `).join('')
        : '<div class="muted">لا يوجد نشاط إداري مسجل بعد.</div>';
      return;
    }

    if (tab === 'quizLeaders') {
      const qList = data.quizLeaders || [];
      body.innerHTML = qList.length
        ? qList.map((u, i) => `
            <div class="admin-list-card">
              <div style="display:flex;align-items:center;gap:8px;">
                <strong style="min-width:24px;font-weight:900;">${i + 1}.</strong>
                ${formatAvatarHTML(u, 'sm')}
                <div>
                  <div>${formatNameHTML(u)} ${u.online ? '🟢' : ''}</div>
                  <div>${roleBadgeHTML(u.role)}</div>
                </div>
              </div>
              <div style="text-align:left;font-weight:800;">
                <div>🏆 ${u.quizPoints || 0} نقطة مسابقة</div>
                <div class="muted">💎 ${u.coins || 0} روبي</div>
              </div>
            </div>
          `).join('')
        : '<div class="muted">لا توجد نقاط مسابقات مسجلة بعد.</div>';
      return;
    }

    const list = tab === 'rich' ? data.rich : tab === 'activeMembers' ? data.activeMembers : data.vips;
    body.innerHTML = (list || []).map((u, i) => `
      <div class="admin-list-card">
        <div style="display:flex;align-items:center;gap:8px;">
          <strong style="min-width:24px;font-weight:900;">${i + 1}.</strong>
          ${formatAvatarHTML(u, 'sm')}
          <div>
            <div>${formatNameHTML(u)} ${u.online ? '🟢' : ''}</div>
            <div>${roleBadgeHTML(u.role)}</div>
          </div>
        </div>
        <div style="text-align:left;font-weight:800;">
          <div>💎 ${u.coins} روبي</div>
          <div class="muted">🔥 ${u.activityPoints || 0} نقطة تفاعل</div>
        </div>
      </div>
    `).join('');
  }

  // ==========================================
  // STORE MODAL (المتجر) & DOWNLOAD APP & QUICK RANK PICKER
  // ==========================================
  function canRenderStoreUi() {
    if (!state.user) return false;
    const isOwnerSelf = state.user.role === 'site_owner' || Boolean(state.user.isSupremeOwner);
    const storeEnabled = Number(state.settings?.feat_store ?? 1) !== 0;
    return isOwnerSelf || storeEnabled;
  }

  function teardownStoreUi() {
    $('storeModal')?.remove();
    document.querySelector('.drawer-item[data-drawer="store"]')?.remove();
    $('custOpenStoreFromFramesBtn')?.remove();
  }

  function ensureStoreUiMounted() {
    if (!canRenderStoreUi()) {
      teardownStoreUi();
      return false;
    }
    const drawerNav = document.querySelector('#mainDrawer .drawer-nav');
    if (drawerNav && !drawerNav.querySelector('.drawer-item[data-drawer="store"]')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'drawer-item';
      btn.dataset.drawer = 'store';
      btn.innerHTML = '<i class="fa-solid fa-store"></i> المتجر';
      btn.addEventListener('click', () => {
        $('drawerBackdrop')?.classList.add('hidden');
        $('mainDrawer')?.classList.add('hidden');
        openStoreModal('store');
      });
      const downloadBtn = drawerNav.querySelector('.drawer-item[data-drawer="download_app"]');
      if (downloadBtn) drawerNav.insertBefore(btn, downloadBtn);
      else drawerNav.appendChild(btn);
    }

    const framesGrid = $('custFramesGrid');
    if (framesGrid && framesGrid.parentNode && !$('custOpenStoreFromFramesBtn')) {
      const custStoreBtn = document.createElement('button');
      custStoreBtn.type = 'button';
      custStoreBtn.id = 'custOpenStoreFromFramesBtn';
      custStoreBtn.className = 'btn-primary btn-sm btn-full';
      custStoreBtn.style.marginTop = '8px';
      custStoreBtn.innerHTML = '<i class="fa-solid fa-store"></i> فتح المتجر لشراء إطارات ورتب جديدة';
      custStoreBtn.addEventListener('click', () => {
        closeModal('customizeModal');
        openStoreModal('store');
      });
      framesGrid.insertAdjacentElement('afterend', custStoreBtn);
    }

    if (!$('storeModal')) {
      const host = document.createElement('div');
      host.innerHTML = `
        <div id="storeModal" class="modal-backdrop modal-slideover hidden">
          <div class="modal-card modal-card-md store-pro-modal-card">
            <div class="store-blue-hero">
              <div class="store-blue-hero-top">
                <div class="store-blue-hero-title">
                  <span class="store-hero-icon"><i class="fa-solid fa-crown"></i></span>
                  <div>
                    <h3>متجر الإطارات</h3>
                    <p>إطارات متحركة حصرية • شارات VIP • لمعات وزينة الأسماء</p>
                  </div>
                </div>
                <button type="button" class="modal-close store-hero-close rtl-back-btn" data-close-modal="storeModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
              </div>
              <div class="store-blue-hero-balance">
                <span class="store-ruby-hero-pill"><i class="fa-solid fa-gem"></i> رصيدك: <strong id="storeHeroRubyCount">0</strong> روبي</span>
                <button type="button" id="storeHeroCustShortcutBtn" class="store-hero-style-btn"><i class="fa-solid fa-palette"></i> خطي ولوني</button>
              </div>
            </div>
            <div class="store-tabs-shell" id="storeTabsBar">
              <div class="store-primary-tabs">
                <button type="button" class="store-primary-tab store-tab" data-store-tab="my_frames"><i class="fa-solid fa-box-open"></i> إطاراتي</button>
                <button type="button" class="store-primary-tab store-tab active" data-store-tab="store"><i class="fa-solid fa-store"></i> المتجر</button>
              </div>
              <div class="store-secondary-tabs">
                <button type="button" class="lb-tab store-tab store-sub-pill" data-store-tab="ranks"><i class="fa-solid fa-medal"></i> الرتب</button>
                <button type="button" class="lb-tab store-tab store-sub-pill" data-store-tab="shines"><i class="fa-solid fa-wand-magic-sparkles"></i> اللمعات</button>
                <button type="button" class="lb-tab store-tab store-sub-pill" data-store-tab="nameplates"><i class="fa-solid fa-id-badge"></i> أشرطة</button>
                <button type="button" class="lb-tab store-tab store-sub-pill" data-store-tab="backgrounds"><i class="fa-solid fa-sparkles"></i> خلفيات</button>
              </div>
            </div>
            <div id="storeModalBody" class="modal-body store-modal-body"></div>
          </div>
        </div>
      `.trim();
      const modal = host.firstElementChild;
      const anchor = $('downloadAppModal');
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(modal, anchor);
      else document.body.appendChild(modal);
      modal.querySelector('[data-close-modal="storeModal"]')?.addEventListener('click', () => closeModal('storeModal'));
      $('storeHeroCustShortcutBtn')?.addEventListener('click', () => {
        closeModal('storeModal');
        openCustomizeModal('appearance');
      });
      modal.querySelectorAll('.store-tab').forEach((b) => {
        b.addEventListener('click', () => {
          renderStoreTab(b.dataset.storeTab);
        });
      });
    }
    return true;
  }

  async function openStoreModal(tab = 'store') {
    if (!ensureStoreUiMounted()) return;
    const resolvedTab = tab === 'frames' ? 'store' : tab;
    state.activeStoreTab = resolvedTab;
    document.querySelectorAll('.store-tab').forEach((b) => b.classList.toggle('active', b.dataset.storeTab === resolvedTab));
    if ($('storeModalBody')) $('storeModalBody').innerHTML = '<div class="muted">جاري تحميل المتجر...</div>';
    openModal('storeModal');
    try {
      const res = await api('/api/shop/items');
      state.shopItems = { ...state.shopItems, ...res };
    } catch {
      // keep cached shopItems
    }
    renderStoreTab(resolvedTab);
  }

  function renderStoreTab(tab = 'store') {
    const activeTab = tab === 'frames' ? 'store' : tab;
    state.activeStoreTab = activeTab;
    document.querySelectorAll('.store-tab').forEach((b) => b.classList.toggle('active', b.dataset.storeTab === activeTab));
    const body = $('storeModalBody');
    const u = state.user;
    if ($('storeHeroRubyCount')) $('storeHeroRubyCount').textContent = String(u?.coins || 0);
    if (!body) return;
    if (!u || u.isGuest) {
      body.innerHTML = '<div class="lock-notice"><i class="fa-solid fa-lock"></i> المتجر والإضافات متاحة للأعضاء المسجلين فقط.</div>';
      return;
    }
    const isOwner = u.role === 'site_owner';
    if ((state.shopItems.storeEnabled === false || !isFeatureEnabled('feat_store')) && !isOwner) {
      body.innerHTML = '<div class="lock-notice"><i class="fa-solid fa-store-slash"></i> المتجر متوقف مؤقتاً من قبل مالك الموقع.</div>';
      return;
    }
    const canAddons = isOwner || hasPerm('use_addons');
    const lockHtml = !canAddons && activeTab !== 'store' && activeTab !== 'my_frames' && activeTab !== 'ranks'
      ? '<div class="lock-notice" style="margin-bottom:10px;"><i class="fa-solid fa-lock"></i> تفعيل بعض الإضافات غير مفعل لرتبتك، بينما شراء وتفعيل الإطارات والرتب بالروبي متاح للجميع.</div>'
      : '';
    const ownedFramesList = Array.isArray(u.ownedFrames) ? u.ownedFrames : [];

    const renderFrameCards = (framesList) => `<div class="frames-addon-grid">${framesList.map((f) => {
      const price = Number(f.price || 0);
      const isCurrent = u.avatarFrame === f.id;
      const isFreeFrame = !f.ownerOnly && f.id !== 'none' && (Boolean(f.isFree) || price === 0);
      const owned = isOwner || f.id === 'none' || isFreeFrame || ownedFramesList.includes(f.id);
      const canAfford = (Number(u.coins) || 0) >= price;
      return `
        <div class="addon-card store-frame-card ${isCurrent ? 'active' : ''}">
          <div class="store-avatar-stage">
            ${formatAvatarHTML({ ...u, avatarFrame: f.id }, 'lg')}
          </div>
          <strong style="font-size:12px;">${escapeHtml(f.label)}</strong>
          ${f.id === 'none'
            ? '<span class="muted" style="font-size:11px;">افتراضي مجاني</span>'
            : isFreeFrame
              ? '<span class="store-free-badge"><i class="fa-solid fa-sparkles"></i> مجاني للأعضاء</span>'
              : owned
                ? '<span class="store-owned-badge"><i class="fa-solid fa-check"></i> مملوك</span>'
                : `<span class="store-price-pill"><i class="fa-solid fa-gem"></i> ${price} روبي</span>`}
          ${isCurrent
            ? '<button type="button" class="btn-secondary btn-xs" disabled style="width:100%;">مفعل حالياً</button>'
            : owned
              ? `<button type="button" class="btn-primary btn-xs store-equip-btn" style="width:100%;" data-equip-type="frame" data-item-id="${escapeHtml(f.id)}">${f.id === 'none' ? 'إزالة الإطار' : 'تفعيل'}</button>`
              : `<button type="button" class="btn-primary btn-xs store-buy-frame-btn" style="width:100%;background:${canAfford ? '#be123c' : '#475569'};" data-item-id="${escapeHtml(f.id)}" data-price="${price}" ${canAfford ? '' : 'disabled'}>${canAfford ? `<i class="fa-solid fa-gem"></i> شراء بالروبي (${price})` : `<i class="fa-solid fa-lock"></i> روبي غير كافٍ (${price})`}</button>`}
        </div>
      `;
    }).join('')}</div>`;

    let itemsHtml = '';
    if (activeTab === 'store') {
      const visibleFrames = (state.shopItems.frames || []).filter((f) => !f.ownerOnly || isOwner);
      itemsHtml = renderFrameCards(visibleFrames);
    } else if (activeTab === 'my_frames') {
      const ownedOnly = (state.shopItems.frames || []).filter((f) => {
        if (f.ownerOnly && !isOwner) return false;
        const isFreeFrame = !f.ownerOnly && (Boolean(f.isFree) || Number(f.price || 0) === 0);
        return isOwner || f.id === 'none' || isFreeFrame || ownedFramesList.includes(f.id);
      });
      itemsHtml = ownedOnly.length
        ? renderFrameCards(ownedOnly)
        : '<div class="muted" style="text-align:center;padding:14px;">لا تملك إطارات إضافية بعد. تسوق من تبويب المتجر!</div>';
    } else if (activeTab === 'ranks') {
      const ranksList = Array.isArray(state.shopItems.ranks) ? state.shopItems.ranks : [];
      itemsHtml = ranksList.length
        ? `<div class="store-ranks-grid">${ranksList.map((r) => {
            const isCurrent = u.role === r.key;
            const myPower = getRank(u.role)?.power || 0;
            const targetPower = Number(r.power) || 0;
            const alreadyHigher = myPower > targetPower;
            const price = Number(r.price || 0);
            const canAfford = (Number(u.coins) || 0) >= price;
            return `
              <div class="addon-card store-rank-card ${isCurrent ? 'active' : ''}">
                <div class="store-rank-badge-preview">
                  ${roleBadgeHTML(r.key, true)}
                  <span class="store-mult-pill">💎 ×${escapeHtml(String(r.rubyMultiplier || 1))} روبي</span>
                </div>
                <strong style="font-size:13.5px;">${escapeHtml(r.label)}</strong>
                <div class="muted" style="font-size:11.5px;">${escapeHtml(r.benefits || 'صلاحيات VIP متكاملة ومضاعفة ربح الروبي')}</div>
                <span class="store-price-pill"><i class="fa-solid fa-gem"></i> ${price} روبي</span>
                ${isCurrent
                  ? '<button type="button" class="btn-secondary btn-xs" disabled style="width:100%;">رتبتك الحالية</button>'
                  : alreadyHigher
                    ? '<button type="button" class="btn-secondary btn-xs" disabled style="width:100%;">لديك رتبة أعلى</button>'
                    : `<button type="button" class="btn-primary btn-xs store-buy-rank-btn" style="width:100%;background:${canAfford ? '#7c3aed' : '#475569'};" data-rank-key="${escapeHtml(r.key)}" data-price="${price}" ${canAfford ? '' : 'disabled'}>${canAfford ? `<i class="fa-solid fa-crown"></i> ترقية الآن بالروبي (${price})` : `<i class="fa-solid fa-lock"></i> روبي غير كافٍ (${price})`}</button>`}
              </div>
            `;
          }).join('')}</div>`
        : '<div class="muted" style="text-align:center;padding:12px;">لا توجد رتب متاحة للشراء حالياً.</div>';
    } else if (activeTab === 'shines') {
      itemsHtml = `<div class="shine-grid">${(state.shopItems.shines || []).map((s) => `
        <div class="addon-card ${u.nameShine === s.id ? 'active' : ''}">
          <div class="${s.id !== 'none' ? `shine-${s.id}` : ''}" style="font-weight:800;font-size:15px;">${escapeHtml(u.name || 'نموذج')}</div>
          <span class="muted">${escapeHtml(s.label)}</span>
          <button type="button" class="btn-primary btn-xs store-equip-btn" data-equip-type="shine" data-item-id="${escapeHtml(s.id)}" ${!canAddons && s.id !== 'none' ? 'disabled' : ''}>
            ${u.nameShine === s.id ? 'مفعل' : 'تفعيل'}
          </button>
        </div>
      `).join('')}</div>`;
    } else if (activeTab === 'nameplates') {
      itemsHtml = `<div class="nameplates-grid">${(state.shopItems.nameplates || []).map((np) => `
        <div class="addon-card ${u.nameplateStyle === np.id ? 'active' : ''}">
          <span class="sender-name-btn ${np.id !== 'default' ? `nameplate-${np.id}` : ''}" style="color:#f8fafc;">${escapeHtml(u.name || 'الاسم')}</span>
          <span class="muted">${escapeHtml(np.label)}</span>
          <button type="button" class="btn-secondary btn-xs store-equip-btn" data-equip-type="nameplate" data-item-id="${escapeHtml(np.id)}" ${!canAddons && np.id !== 'default' ? 'disabled' : ''}>
            ${u.nameplateStyle === np.id ? 'مفعل' : 'تطبيق'}
          </button>
        </div>
      `).join('')}</div>`;
    } else if (activeTab === 'badges') {
      const badgeList = (state.shopItems.rankBadgeStyles && state.shopItems.rankBadgeStyles.length)
        ? state.shopItems.rankBadgeStyles
        : RANK_BADGE_STYLES;
      itemsHtml = `
        <div class="muted" style="margin-bottom:6px;font-weight:700;">مكتبة أيقونات الرتب المدمجة (متاحة مجاناً في لوحة التحكم ومنشئ الرتب):</div>
        <div class="rank-svg-picker-grid">
          ${badgeList.map((bs) => `
            <div class="rank-svg-pick-btn" style="cursor:default;">
              <span class="rank-svg-pick-preview">${BUILT_IN_RANK_SVGS[bs.id] || `<i class="${escapeHtml(bs.iconClass || 'fa-solid fa-crown')}" style="color:#fbbf24"></i>`}</span>
              <span>${escapeHtml(bs.label)}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      itemsHtml = `<div class="shine-grid">${(state.shopItems.profileBackgrounds || []).map((bg) => `
        <div class="addon-card ${(u.profileBgEffect || 'none') === bg.id ? 'active' : ''}">
          <div class="bg-swatch-mini ${bg.id !== 'none' ? `bg-effect-${bg.id}` : ''}"></div>
          <strong style="font-size:12px;">${escapeHtml(bg.label)}</strong>
          <button type="button" class="btn-primary btn-xs store-equip-btn" data-equip-type="bg_effect" data-item-id="${escapeHtml(bg.id)}" ${!canAddons && bg.id !== 'none' ? 'disabled' : ''}>
            ${(u.profileBgEffect || 'none') === bg.id ? 'مفعل' : 'تطبيق'}
          </button>
        </div>
      `).join('')}</div>`;
    }

    body.innerHTML = `${lockHtml}${itemsHtml}`;

    body.querySelectorAll('.store-buy-rank-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const price = Number(btn.dataset.price || 0);
        if ((Number(state.user?.coins) || 0) < price) {
          return showToast('رصيد الروبي غير كافٍ للترقية.', true);
        }
        try {
          const res = await api('/api/shop/buy', {
            method: 'POST',
            body: { type: 'rank', itemId: btn.dataset.rankKey }
          });
          if (res?.user) state.user = res.user;
          renderUserIdentity();
          renderStoreTab('ranks');
          showToast('تم شراء وتفعيل الرتبة بنجاح! مبروك الترقية!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    body.querySelectorAll('.store-buy-frame-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const price = Number(btn.dataset.price || 0);
        if ((Number(state.user?.coins) || 0) < price) {
          return showToast('رصيد الروبي غير كافٍ لشراء الإطار.', true);
        }
        try {
          const res = await api('/api/shop/buy', {
            method: 'POST',
            body: { type: 'frame', itemId: btn.dataset.itemId }
          });
          if (res?.user) state.user = res.user;
          renderUserIdentity();
          renderStoreTab(tab);
          showToast('تم شراء وتفعيل الإطار بالروبي بنجاح!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });

    body.querySelectorAll('.store-equip-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          const res = await api('/api/shop/equip', {
            method: 'POST',
            body: { type: btn.dataset.equipType, itemId: btn.dataset.itemId }
          });
          if (res?.user) state.user = res.user;
          renderUserIdentity();
          renderStoreTab(tab);
          showToast('تم تفعيل الإضافة على حسابك بنجاح!');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
  }

  async function triggerAppInstallPrompt() {
    const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true;
    if (isStandalone) {
      showToast('التطبيق مثبّت ويعمل بالفعل على جهازك!');
      closeModal('downloadAppModal');
      return true;
    }

    let promptEv = state.deferredInstallPrompt || earlyDeferredInstallPrompt;
    if (!promptEv && 'serviceWorker' in navigator) {
      await ensureLightweightServiceWorkerRegistered();
      await Promise.race([
        navigator.serviceWorker.ready.catch(() => null),
        new Promise((resolve) => setTimeout(resolve, 400))
      ]);
      promptEv = state.deferredInstallPrompt || earlyDeferredInstallPrompt;
    }

    if (promptEv) {
      state.deferredInstallPrompt = null;
      earlyDeferredInstallPrompt = null;
      try {
        await promptEv.prompt();
        const choice = await promptEv.userChoice.catch(() => ({ outcome: 'dismissed' }));
        if (choice?.outcome === 'accepted') {
          showToast('تم تثبيت تطبيق شات العرب الاصيل بنجاح!');
          closeModal('downloadAppModal');
          return true;
        }
        return false;
      } catch {
        // ignore prompt errors
      }
    }

    showToast('التثبيت المباشر قيد التجهيز أو غير مدعوم في هذا المتصفح حالياً.');
    return false;
  }

  function openDownloadAppModal() {
    const body = $('downloadAppBody');
    if (!body) return;
    body.innerHTML = `
      <div class="download-app-box">
        <div class="download-app-hero">
          <img src="/api/app-icon.png?v=4" loading="lazy" decoding="async" alt="شات العرب الاصيل" style="width:72px;height:72px;border-radius:50%;object-fit:cover;box-shadow:0 6px 18px rgba(245,158,11,0.32);" />
          <strong>شات العرب الاصيل</strong>
          <span id="installPwaHintText" class="muted" style="font-size:12px;line-height:1.6;"></span>
        </div>
        <button type="button" id="installPwaTriggerBtn" class="btn-primary btn-full">
          <i class="fa-solid fa-download"></i> تثبيت التطبيق الآن
        </button>
      </div>
    `;
    updateInstallModalUiState();
    $('installPwaTriggerBtn')?.addEventListener('click', () => {
      triggerAppInstallPrompt();
    });
    openModal('downloadAppModal');
  }

  function ensureRankPickerModalMounted() {
    if (!canUseRankPickerUi()) {
      $('rankPickerModal')?.remove();
      return null;
    }
    let modal = $('rankPickerModal');
    if (modal) return modal;
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="rankPickerModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-sm">
          <div class="sheet-handle-pill" aria-hidden="true"></div>
          <div class="modal-header">
            <h3><i class="fa-solid fa-award"></i> رفع أو تنزيل رتبة: <span id="rankPickerTargetName">العضو</span></h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="rankPickerModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div id="rankPickerBody" class="modal-body"></div>
        </div>
      </div>
    `.trim();
    modal = host.firstElementChild;
    const anchor = $('toastContainer');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(modal, anchor);
    else document.body.appendChild(modal);
    modal.querySelector('[data-close-modal="rankPickerModal"]')?.addEventListener('click', () => closeModal('rankPickerModal'));
    return modal;
  }

  function openQuickRankPickerModal(targetUser) {
    if (!targetUser) return;
    if (!canManageTargetUser(targetUser)) {
      showToast('لا يمكنك تعديل رتبة هذا العضو (حصانة الرتب).', true);
      return;
    }
    if (!ensureRankPickerModalMounted()) {
      showToast('ليست لديك صلاحية تعديل الرتب.', true);
      return;
    }
    const targetUserId = targetUser.userId || targetUser.id;
    if (!targetUserId) {
      showToast('لا يمكن تغيير رتبة الزوار، للأعضاء المسجلين فقط.', true);
      return;
    }
    state.rankPickerTarget = targetUser;
    if ($('rankPickerTargetName')) $('rankPickerTargetName').textContent = targetUser.name || 'العضو';
    const ranks = getAssignableRanksForActor();
    const body = $('rankPickerBody');
    if (!body) return;
    body.innerHTML = ranks.length
      ? `<div class="rank-picker-list">${ranks.map((r) => `
          <button type="button" class="rank-picker-item${targetUser.role === r.key ? ' active' : ''}" data-pick-role="${escapeHtml(r.key)}">
            <span>${roleBadgeHTML(r.key)}</span>
            <span class="muted">قوة ${Number(r.power) || 0}${targetUser.role === r.key ? ' • الحالية' : ''}</span>
          </button>
        `).join('')}</div>`
      : '<div class="muted" style="text-align:center;padding:12px;">لا توجد رتب متاحة للرفع أو التنزيل ضمن صلاحياتك.</div>';

    body.querySelectorAll('.rank-picker-item').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const newRole = btn.dataset.pickRole;
        const prevRole = targetUser.role;
        try {
          await api('/api/mod/set-role', { method: 'POST', body: { userId: targetUserId, newRole, roomId: state.currentRoom?.id } });
          targetUser.role = newRole;
          showToast(`تم تحديث رتبة "${targetUser.name}" إلى ${getRank(newRole).label}`);
          closeModal('rankPickerModal');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    });
    openModal('rankPickerModal');
  }

  // ==========================================
  // SOCIAL MODALS (NOTIFICATIONS, FRIENDS, PM, WALL, REPORTS)
  // ==========================================
  function renderNotificationsModalList() {
    const bodyEl = $('socialModalBody');
    if (!bodyEl) return;
    const isOwnerViewer = isExclusiveOwnerObj(state.user);
    const list = (state.social.notifications || []).filter(
      (n) =>
        n &&
        n.category !== 'news' &&
        (isOwnerViewer || (n.category !== 'security_multi_account' && n.category !== 'security_alert'))
    );
    bodyEl.innerHTML = list.length
      ? list.map((n) => {
          const isSecAlert = n.category === 'security_multi_account' || n.category === 'security_alert';
          const cardStyle = isSecAlert
            ? 'flex-direction:column;align-items:flex-start;border:1px solid rgba(239,68,68,0.52);border-right:4px solid #ef4444;background:rgba(239,68,68,0.12);gap:4px;'
            : 'flex-direction:column;align-items:flex-start;';
          const titleStyle = isSecAlert ? 'style="color:#fca5a5;"' : '';
          return `
          <div class="admin-list-card" style="${cardStyle}">
            <strong ${titleStyle}>${escapeHtml(n.title)}</strong>
            <div>${escapeHtml(n.body)}</div>
            <span class="muted">${new Date(n.created_at).toLocaleString('ar-EG')}</span>
          </div>
        `;
        }).join('')
      : '<div class="muted">لا توجد إشعارات جديدة.</div>';
  }

  async function openSocialModal(mode, pmTarget = null) {
    const modalEl = $('socialModal');
    if (modalEl) modalEl.dataset.mode = String(mode || '');
    $('socialModalBody').innerHTML = '<div class="muted">جاري التحميل...</div>';
    openModal('socialModal');
    try {
      const res = await api('/api/social/state');
      state.social = { ...state.social, ...res };
      updateFriendAndPmBadges();
    } catch {
      // ignore
    }

    if (mode === 'notifications') {
      $('socialModalTitle').textContent = '🔔 الإشعارات';
      await api('/api/notifications/read', { method: 'POST' }).catch(() => {});
      lastSeenNotifCount = 0;
      (state.social.notifications || []).forEach((n) => {
        if (n) n.is_read = 1;
      });
      updateNotificationBadge(0);
      renderNotificationsModalList();
      return;
    }

    if (mode === 'friends') {
      $('socialModalTitle').textContent = '🤝 الأصدقاء والطلبات';
      const friends = state.social.friends || [];
      $('socialModalBody').innerHTML = friends.length
        ? friends.map((f) => `
            <div class="admin-list-card">
              <div><strong>${escapeHtml(f.friend_name)}</strong><div class="muted">${f.status === 'accepted' ? '✅ صديق' : '⏳ معلق'}</div></div>
              <div style="display:flex;gap:5px;">
                ${f.status === 'pending' && f.requested_by !== state.user.key
                  ? `<button type="button" class="btn-primary btn-xs fr-acc-btn" data-fk="${escapeHtml(f.friend_key)}">قبول</button>
                     <button type="button" class="btn-danger btn-xs fr-dec-btn" data-fk="${escapeHtml(f.friend_key)}">رفض</button>`
                  : ''}
                ${f.status === 'accepted'
                  ? `<button type="button" class="btn-secondary btn-xs fr-pm-btn" data-fk="${escapeHtml(f.friend_key)}" data-fn="${escapeHtml(f.friend_name)}">مراسلة</button>`
                  : ''}
              </div>
            </div>
          `).join('')
        : '<div class="muted">لا توجد طلبات صداقة حالياً.</div>';

      $('socialModalBody').querySelectorAll('.fr-acc-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          await api('/api/friends/respond', { method: 'POST', body: { friendKey: b.dataset.fk, accept: true } });
          openSocialModal('friends');
        });
      });
      $('socialModalBody').querySelectorAll('.fr-dec-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          await api('/api/friends/respond', { method: 'POST', body: { friendKey: b.dataset.fk, accept: false } });
          openSocialModal('friends');
        });
      });
      $('socialModalBody').querySelectorAll('.fr-pm-btn').forEach((b) => {
        b.addEventListener('click', () => openSocialModal('pm', { key: b.dataset.fk, name: b.dataset.fn }));
      });
      return;
    }

    if (mode === 'pm') {
      openSlideSheetDrawer('pm', pmTarget);
      closeModal('socialModal');
      return;
    }

    if (mode === 'wall') {
      openSlideSheetDrawer('wall');
      closeModal('socialModal');
      return;
    }

    if (mode === 'report') {
      $('socialModalTitle').textContent = '🚨 إرسال بلاغ للإدارة';
      $('socialModalBody').innerHTML = `
        <input type="text" id="reportTargetInput" placeholder="اسم العضو المخالف..." />
        <textarea id="reportReasonInput" rows="3" placeholder="تفاصيل المخالفة..."></textarea>
        <button type="button" id="submitReportBtn" class="btn-danger">إرسال البلاغ الآن</button>
      `;
      $('submitReportBtn').addEventListener('click', async () => {
        try {
          await api('/api/reports', {
            method: 'POST',
            body: {
              targetName: $('reportTargetInput').value,
              reason: $('reportReasonInput').value,
              roomId: state.currentRoom?.id || ''
            }
          });
          showToast('تم إرسال البلاغ للإدارة.');
          closeModal('socialModal');
        } catch (err) {
          showToast(err.message, true);
        }
      });
    }
  }

  // ==========================================
  // SLIDE-OVER DRAWER: WALL (REACTIONS, COMMENTS, GOLD INVITES), ROOMS & PM
  // ==========================================
  let _pmFetchSeq = 0;

  function positionPmPopupViewport() {
    const drawer = $('slideSheetDrawer');
    if (!drawer) return;
    if (!drawer.classList.contains('is-pm-popup') || !drawer.classList.contains('open')) {
      drawer.style.bottom = '';
      drawer.style.maxHeight = '';
      return;
    }
    const vv = window.visualViewport;
    if (!vv) {
      drawer.style.bottom = '';
      drawer.style.maxHeight = '';
      return;
    }
    const keyboardInset = Math.max(0, window.innerHeight - (vv.height + vv.offsetTop));
    if (keyboardInset > 40) {
      drawer.style.bottom = `${Math.round(keyboardInset + 8)}px`;
      drawer.style.maxHeight = `${Math.max(220, Math.floor(vv.height * 0.84))}px`;
    } else {
      drawer.style.bottom = '';
      drawer.style.maxHeight = '';
    }
  }

  function closeSlideSheetDrawer() {
    const drawer = $('slideSheetDrawer');
    drawer?.classList.remove('open', 'is-pm-popup');
    if (drawer) {
      drawer.style.bottom = '';
      drawer.style.maxHeight = '';
    }
    $('roomsDrawerQuickSearchBtn')?.remove();
    const titleEl = $('slideSheetTitle');
    if (titleEl) titleEl.style.marginInlineEnd = '';
    const bodyEl = $('slideSheetBody');
    if (bodyEl) {
      bodyEl.style.padding = '';
      bodyEl.style.gap = '';
    }
    state.roomsDrawerSearchOpen = false;
    state.roomsDrawerSearchQuery = '';
    state.activeSlideDrawer = null;
  }

  function syncPmThreadLockBanner(shellEl) {
    const lockEl = shellEl?.querySelector('#pmLockNoticeBox') || $('pmLockNoticeBox');
    if (lockEl) lockEl.classList.toggle('hidden', !isPmLockedForMe());
  }

  function renderPmThreadMessagesOnly(partner) {
    if (!partner?.key) return;
    const box = $('pmThreadMessagesBox');
    if (!box) return;
    const pms = state.social?.privateMessages || [];
    const myKey = state.user?.key || '';
    const thread = pms
      .filter((m) => (m.from_key === partner.key && m.to_key === myKey) || (m.to_key === partner.key && m.from_key === myKey))
      .reverse();
    const sig = `${partner.key}|${thread.map((m) => `${m.id || ''}:${m.is_read || 0}:${m.content || ''}`).join('~')}`;
    if (box.dataset.sig === sig) {
      syncPmThreadLockBanner();
      return;
    }
    const wasAtBottom = box.scrollHeight - box.scrollTop - box.clientHeight <= 60;
    const firstPaint = !box.dataset.sig;
    box.dataset.sig = sig;
    box.innerHTML = thread.length
      ? thread.map((m) => `
          <div class="admin-list-card pm-msg-bubble" style="background:${m.from_key === myKey ? 'rgba(245,158,11,0.16)' : 'rgba(30,41,59,0.85)'};border-color:${m.from_key === myKey ? 'rgba(245,158,11,0.38)' : 'rgba(148,163,184,0.2)'};color:#f8fafc;">
            <div><strong>${escapeHtml(m.from_name)}:</strong> ${escapeHtml(m.content)}</div>
          </div>
        `).join('')
      : '<div class="muted" style="color:#94a3b8;text-align:center;padding:12px;">ابدأ المحادثة الخاصة الآن...</div>';
    if (firstPaint || wasAtBottom) {
      box.scrollTop = box.scrollHeight;
    }
    syncPmThreadLockBanner();
  }

  function ensurePmThreadShell(bodyEl, partner) {
    if (!bodyEl || !partner?.key) return;
    const partnerKey = String(partner.key);
    const partnerName = String(partner.name || 'عضو');
    const titleEl = $('slideSheetTitle');
    if (titleEl) {
      titleEl.innerHTML = `<i class="fa-solid fa-envelope"></i> محادثة مع ${escapeHtml(partnerName)}`;
    }
    let shell = bodyEl.querySelector('#pmChatShell');
    if (shell && shell.dataset.partnerKey === partnerKey) {
      renderPmThreadMessagesOnly(partner);
      syncPmThreadLockBanner(shell);
      syncChatComposerLockState();
      return;
    }
    const savedDraft = (state.pmDraftByPartner && state.pmDraftByPartner[partnerKey]) || '';
    bodyEl.innerHTML = `
      <div id="pmChatShell" class="pm-chat-shell" data-partner-key="${escapeHtml(partnerKey)}">
        <div class="pm-chat-topbar">
          <button type="button" id="backToPmListBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-arrow-right"></i> جميع المحادثات</button>
        </div>
        <div id="pmThreadMessagesBox" class="pm-thread-messages-box"></div>
        <div id="pmLockNoticeBox" class="admin-list-card ${isPmLockedForMe() ? '' : 'hidden'}" style="background:rgba(153,27,27,0.3);border-color:rgba(248,113,113,0.5);color:#fecaca;font-size:12px;flex-shrink:0;">
          <i class="fa-solid fa-lock"></i> الرسائل الخاصة مقفلة مؤقتاً للجميع بأمر المالك (متاحة للإدارة فقط).
        </div>
        <div class="wall-comment-composer pm-compose-bar">
          <input type="text" id="pmComposeInput" autocomplete="off" placeholder="اكتب رسالتك الخاصة..." />
          <button type="button" id="pmComposeSendBtn" class="btn-primary btn-xs">إرسال</button>
        </div>
      </div>
    `;
    shell = bodyEl.querySelector('#pmChatShell');
    const pmInp = shell?.querySelector('#pmComposeInput');
    if (pmInp) {
      pmInp.value = savedDraft;
      pmInp.addEventListener('input', () => {
        if (!state.pmDraftByPartner || typeof state.pmDraftByPartner !== 'object') {
          state.pmDraftByPartner = {};
        }
        state.pmDraftByPartner[partnerKey] = pmInp.value;
      });
    }
    shell?.querySelector('#backToPmListBtn')?.addEventListener('click', () => openSlideSheetDrawer('pm', null));
    const submitPm = async () => {
      if (isPmLockedForMe()) {
        showToast('الرسائل الخاصة مقفلة مؤقتاً للجميع من قبل المالك.', true);
        return;
      }
      const curTarget = state.activeSlidePmTarget || partner;
      const curKey = String(curTarget.key || partnerKey);
      const inpEl = $('pmComposeInput');
      const val = inpEl?.value.trim();
      if (!val) return;
      const pmCheck = checkTextAgainstChatProtections(val, state.user, { skipBannedWords: true });
      if (pmCheck.blocked) {
        showToast(pmCheck.reason, true);
        return;
      }
      if (inpEl) inpEl.value = '';
      if (state.pmDraftByPartner) state.pmDraftByPartner[curKey] = '';
      try {
        const res = await api('/api/pm/send', {
          method: 'POST',
          body: { toKey: curKey, toName: curTarget.name || partnerName, content: val }
        });
        if (res?.pm) {
          const curList = Array.isArray(state.social.privateMessages) ? state.social.privateMessages : [];
          if (!res.pm.id || !curList.some((x) => x.id === res.pm.id)) {
            state.social.privateMessages = [res.pm, ...curList];
          }
        }
        renderPmThreadMessagesOnly(curTarget);
      } catch (err) {
        if (inpEl && !inpEl.value) {
          inpEl.value = val;
          if (state.pmDraftByPartner) state.pmDraftByPartner[curKey] = val;
        }
        if (err?.autoMuted || String(err?.message || '').includes('تم كتمك تلقائياً')) {
          playNotificationChime('sanction', { dedupKey: `sanction_automute:${Math.floor(Date.now() / 2000)}` });
        }
        showToast(err.message, true);
      }
    };
    shell?.querySelector('#pmComposeSendBtn')?.addEventListener('click', submitPm);
    pmInp?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitPm();
      }
    });
    renderPmThreadMessagesOnly(partner);
    syncChatComposerLockState();
    positionPmPopupViewport();
  }

  function renderPmConversationListOnly(bodyEl) {
    if (!bodyEl) return;
    const titleEl = $('slideSheetTitle');
    if (titleEl) {
      titleEl.innerHTML = '<i class="fa-solid fa-envelope"></i> الرسائل الخاصة';
    }
    const pms = state.social?.privateMessages || [];
    const myKey = state.user?.key || '';
    const partners = new Map();
    for (const m of pms) {
      const pKey = m.from_key === myKey ? m.to_key : m.from_key;
      const pName = m.from_key === myKey ? m.to_name : m.from_name;
      if (!partners.has(pKey)) partners.set(pKey, { key: pKey, name: pName, last: m.content });
    }
    const listArr = [...partners.values()];
    const sig = listArr.map((p) => `${p.key}:${p.name}:${p.last}`).join('|');
    const existingList = bodyEl.querySelector('#pmConvListContainer');
    if (existingList && existingList.dataset.sig === sig) return;

    bodyEl.innerHTML = `
      <div id="pmConvListContainer" class="pm-conv-list-scroll" data-sig="${escapeHtml(sig)}">
        ${listArr.length
          ? listArr.map((p) => `
              <div class="admin-list-card pm-conv-card" role="button" tabindex="0" data-pk="${escapeHtml(p.key)}" data-pn="${escapeHtml(p.name)}">
                <div style="min-width:0;flex:1;">
                  <strong>${escapeHtml(p.name)}</strong>
                  <div class="muted" style="word-break:break-word;">${escapeHtml(p.last)}</div>
                </div>
                <i class="fa-solid fa-chevron-left muted" style="font-size:12px;"></i>
              </div>
            `).join('')
          : '<div class="muted" style="color:#94a3b8;text-align:center;padding:12px;">لا توجد رسائل خاصة بعد. اضغط على صورة أي عضو لمراسلته.</div>'}
      </div>
    `;
    bodyEl.querySelectorAll('.pm-conv-card').forEach((card) => {
      const openCard = () => openSlideSheetDrawer('pm', { key: card.dataset.pk, name: card.dataset.pn });
      card.addEventListener('click', openCard);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openCard();
        }
      });
    });
  }

  function refreshOpenPmDrawerView() {
    if (state.activeSlideDrawer !== 'pm') return;
    const drawer = $('slideSheetDrawer');
    const bodyEl = $('slideSheetBody');
    if (!drawer || !bodyEl || !drawer.classList.contains('open')) return;
    const target = state.activeSlidePmTarget;
    if (target && target.key) {
      ensurePmThreadShell(bodyEl, target);
    } else {
      renderPmConversationListOnly(bodyEl);
    }
  }

  function renderCompactRoomsDrawerList() {
    const listWrap = $('roomsDrawerList');
    if (!listWrap) return;
    const q = String(state.roomsDrawerSearchQuery || '').trim().toLowerCase();
    const allRooms = Array.isArray(state.rooms) ? state.rooms : [];
    const filtered = q
      ? allRooms.filter((r) => String(r.name || '').toLowerCase().includes(q) || String(r.description || '').toLowerCase().includes(q))
      : allRooms;

    listWrap.innerHTML = filtered.map((r) => {
      const effIcon = getEffectiveRoomIconUrl(r);
      const isCurrent = state.currentRoom?.id === r.id;
      const canManage = canManageSpecificRoom(r);
      const onlineNum = Math.max(0, Number(r.onlineCount) || 0);
      return `
        <div class="admin-list-card compact-room-row${isCurrent ? ' is-current-room' : ''}" role="button" tabindex="0" data-drawer-room-id="${escapeHtml(r.id)}" style="padding:6px 10px;min-height:44px;gap:8px;border-radius:10px;cursor:pointer;flex-wrap:wrap;${isCurrent ? 'border-color:rgba(245,158,11,0.72);background:rgba(245,158,11,0.14);' : ''}">
          <div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">
            <img src="${escapeHtml(effIcon || DEFAULT_ROOM_SVG)}" class="room-list-custom-icon" style="width:36px;height:36px;min-width:36px;border-radius:50%;object-fit:cover;flex-shrink:0;" loading="lazy" decoding="async" alt="" />
            <div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
              <strong style="font-size:13.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(r.icon ? `${r.icon} ` : '')}${escapeHtml(r.name)}</strong>
              ${isCurrent ? '<span style="font-size:10px;font-weight:800;padding:1px 6px;border-radius:999px;background:rgba(245,158,11,0.22);color:#fbbf24;border:1px solid rgba(245,158,11,0.45);flex-shrink:0;">الحالية</span>' : ''}
            </div>
          </div>
          <div class="drawer-room-actions" style="gap:6px;flex-shrink:0;">
            ${r.hasPassword ? '<i class="fa-solid fa-lock" title="غرفة بكلمة مرور" style="font-size:11.5px;color:#fbbf24;"></i>' : ''}
            <span style="display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border-radius:999px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.24);font-size:11.5px;font-weight:800;color:#e2e8f0;white-space:nowrap;" title="المتواجدون في الغرفة">
              <span>${onlineNum}</span>
              <span style="width:7px;height:7px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
            </span>
            ${canManage ? `<button type="button" class="edit-rm-drawer-btn" data-room-id="${escapeHtml(r.id)}" title="تعديل إعدادات الغرفة" style="width:28px;height:28px;border-radius:8px;font-size:11px;"><i class="fa-solid fa-pen"></i></button>` : ''}
          </div>
        </div>
      `;
    }).join('') || `<div class="muted" style="text-align:center;padding:14px;">${q ? 'لا توجد غرف مطابقة للبحث.' : 'لا توجد غرف متاحة.'}</div>`;

    listWrap.querySelectorAll('.edit-rm-drawer-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rid = btn.dataset.roomId;
        const rm = (state.rooms || []).find((r) => r.id === rid);
        if (!rm) return;
        closeSlideSheetDrawer();
        openRoomSettingsModal(rm);
      });
    });

    listWrap.querySelectorAll('.compact-room-row[data-drawer-room-id]').forEach((row) => {
      const activateRow = () => {
        const rid = row.dataset.drawerRoomId;
        const rm = (state.rooms || []).find((r) => r.id === rid);
        if (rm && rm.hasPassword && state.user?.role !== 'site_owner' && !hasPerm('manage_rooms')) {
          const existingBox = row.querySelector('.inline-room-pass-box');
          if (existingBox) {
            existingBox.querySelector('.inline-room-pass-inp')?.focus();
            return;
          }
          const box = document.createElement('div');
          box.className = 'inline-room-pass-box inline-row';
          box.style.cssText = 'width:100%;margin-top:6px;display:flex;align-items:center;gap:6px;';
          box.innerHTML = `
            <input type="password" class="inline-room-pass-inp" placeholder="أدخل كلمة مرور الغرفة..." style="flex:1;min-width:0;padding:5px 9px;border-radius:8px;font-size:12.5px;" />
            <button type="button" class="btn-primary btn-xs inline-room-pass-go">دخول</button>
          `;
          box.addEventListener('click', (ev) => ev.stopPropagation());
          row.appendChild(box);
          const inp = box.querySelector('.inline-room-pass-inp');
          inp?.focus();
          const submit = () => {
            const passVal = String(inp?.value || '');
            if (!passVal.trim()) {
              inp?.focus();
              showToast('أدخل كلمة مرور الغرفة أولاً.', true);
              return;
            }
            joinRoomWithPrompt(rid, passVal);
          };
          box.querySelector('.inline-room-pass-go')?.addEventListener('click', (ev) => {
            ev.stopPropagation();
            submit();
          });
          inp?.addEventListener('keydown', (ev) => {
            if (ev.key === 'Enter') {
              ev.preventDefault();
              ev.stopPropagation();
              submit();
            }
          });
          return;
        }
        closeSlideSheetDrawer();
        joinRoomWithPrompt(rid);
      };
      row.addEventListener('click', activateRow);
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activateRow();
        }
      });
    });
  }

  async function openSlideSheetDrawer(mode, targetArg = null) {
    const prevMode = state.activeSlideDrawer;
    const wasOpen = $('slideSheetDrawer')?.classList.contains('open');
    state.activeSlideDrawer = mode;
    state.activeSlidePmTarget = mode === 'pm' ? targetArg : null;
    closeUsersSidePanel();
    const drawer = $('slideSheetDrawer');
    const titleEl = $('slideSheetTitle');
    const bodyEl = $('slideSheetBody');
    if (!drawer || !bodyEl) return;

    drawer.classList.toggle('is-pm-popup', mode === 'pm');
    drawer.classList.add('open');
    positionPmPopupViewport();

    if (mode !== 'rooms') {
      $('roomsDrawerQuickSearchBtn')?.remove();
      if (titleEl) titleEl.style.marginInlineEnd = '';
      bodyEl.style.padding = '';
      bodyEl.style.gap = '';
      state.roomsDrawerSearchOpen = false;
      state.roomsDrawerSearchQuery = '';
    }

    if (mode === 'rooms') {
      const keepSearchState = prevMode === 'rooms' && wasOpen;
      if (!keepSearchState) {
        state.roomsDrawerSearchOpen = false;
        state.roomsDrawerSearchQuery = '';
      }
      const allRooms = Array.isArray(state.rooms) ? state.rooms : [];
      const roomOnlineSum = allRooms.reduce((acc, r) => acc + Math.max(0, Number(r?.onlineCount) || 0), 0);
      const totalOnline = roomOnlineSum || (Array.isArray(state.onlineUsers) ? state.onlineUsers.length : 0);

      if (titleEl) {
        titleEl.style.marginInlineEnd = 'auto';
        titleEl.innerHTML = `
          <span style="display:inline-flex;align-items:center;gap:7px;">
            <i class="fa-solid fa-door-open" style="color:#f59e0b;"></i>
            <span>الغرف</span>
            <span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(34,197,94,0.16);border:1px solid rgba(34,197,94,0.38);color:#4ade80;font-size:11.5px;font-weight:800;" title="إجمالي المتواجدين في الغرف">
              <span style="width:6px;height:6px;border-radius:50%;background:#22c55e;display:inline-block;"></span>
              <span>${totalOnline}</span>
            </span>
          </span>
        `;
      }

      const headEl = drawer.querySelector('.slide-sheet-head');
      const closeBtn = $('closeSlideSheetBtn');
      if (headEl && closeBtn) {
        let searchToggleBtn = $('roomsDrawerQuickSearchBtn');
        if (!searchToggleBtn) {
          searchToggleBtn = document.createElement('button');
          searchToggleBtn.type = 'button';
          searchToggleBtn.id = 'roomsDrawerQuickSearchBtn';
          searchToggleBtn.className = 'close-side-btn';
          searchToggleBtn.title = 'بحث سريع في الغرف';
          searchToggleBtn.setAttribute('aria-label', 'بحث في الغرف');
          searchToggleBtn.style.marginInlineEnd = '6px';
          searchToggleBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i>';
          headEl.insertBefore(searchToggleBtn, closeBtn);
        }
        searchToggleBtn.onclick = () => {
          state.roomsDrawerSearchOpen = !state.roomsDrawerSearchOpen;
          const wrap = $('roomsDrawerSearchWrap');
          const inp = $('roomsDrawerSearchInput');
          if (wrap) wrap.classList.toggle('hidden', !state.roomsDrawerSearchOpen);
          if (state.roomsDrawerSearchOpen) {
            inp?.focus();
          } else {
            state.roomsDrawerSearchQuery = '';
            if (inp) inp.value = '';
            renderCompactRoomsDrawerList();
          }
        };
      }

      bodyEl.style.padding = '6px 8px';
      bodyEl.style.gap = '5px';
      bodyEl.innerHTML = `
        <div id="roomsDrawerSearchWrap" class="${state.roomsDrawerSearchOpen ? '' : 'hidden'}" style="padding-bottom:4px;flex-shrink:0;">
          <input type="search" id="roomsDrawerSearchInput" placeholder="ابحث عن غرفة..." autocomplete="off" value="${escapeHtml(state.roomsDrawerSearchQuery || '')}" style="width:100%;padding:6px 10px;border-radius:9px;font-size:12.5px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.75);color:#f8fafc;" />
        </div>
        <div id="roomsDrawerList" style="display:flex;flex-direction:column;gap:4px;"></div>
      `;
      $('roomsDrawerSearchInput')?.addEventListener('input', (e) => {
        state.roomsDrawerSearchQuery = String(e.target.value || '');
        renderCompactRoomsDrawerList();
      });
      renderCompactRoomsDrawerList();
      return;
    }

    if (mode === 'pm') {
      const fetchSeq = ++_pmFetchSeq;
      if (targetArg && targetArg.key) {
        ensurePmThreadShell(bodyEl, targetArg);
        api('/api/pm/read', { method: 'POST', body: { partnerKey: targetArg.key } })
          .then(() => {
            (state.social.privateMessages || []).forEach((m) => {
              if (m.from_key === targetArg.key && m.to_key === state.user?.key) m.is_read = 1;
            });
            updateFriendAndPmBadges();
          })
          .catch(() => {});
      } else {
        renderPmConversationListOnly(bodyEl);
      }
      try {
        const res = await api('/api/social/state');
        if (fetchSeq !== _pmFetchSeq) return;
        state.social = { ...state.social, ...res };
        updateFriendAndPmBadges();
        refreshOpenPmDrawerView();
      } catch {
        // ignore background sync error while preserving typed input
      }
      return;
    }

    bodyEl.innerHTML = '<div class="muted">جاري التحميل...</div>';
    try {
      const res = await api('/api/social/state');
      state.social = { ...state.social, ...res };
      updateFriendAndPmBadges();
    } catch {
      // ignore
    }

    if (mode === 'wall') {
      titleEl.innerHTML = '<i class="fa-solid fa-signs-post"></i> الحائط والمنشورات';
      attachWallPostsFirestoreListener();
      renderWallFeedInto(bodyEl);
      markWallSeenNow();
    }
  }

  function renderWallFeedInto(container) {
    if (!container) return;
    const isModOrOwner = Boolean(
      state.user?.role === 'site_owner' ||
      state.user?.isSupremeOwner ||
      hasPerm('publish_news') ||
      hasPerm('access_panel') ||
      hasPerm('delete_msg') ||
      hasPerm('clear_room')
    );
    const posts = [...(state.social.wallPosts || [])].sort((a, b) => {
      const ma = getMergedFeedMeta(a, String(a.id));
      const mb = getMergedFeedMeta(b, String(b.id));
      if (ma.pinned !== mb.pinned) return mb.pinned ? 1 : -1;
      if (mb.pinned && ma.pinned && mb.pinnedAt !== ma.pinnedAt) return mb.pinnedAt - ma.pinnedAt;
      return Number(b.id) - Number(a.id);
    });
    const curRoom = state.currentRoom;
    container.innerHTML = `
      ${!state.user?.isGuest ? `
        <div class="news-composer">
          <textarea id="wallPostInput" rows="2" placeholder="شارك منشوراً على الحائط..."></textarea>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
            <label class="switch-label" style="font-size:11.5px;">
              <input type="checkbox" id="wallAttachInviteChk" />
              <span>إرفاق دعوة غرفة (${escapeHtml(curRoom?.name || 'العامة')})</span>
            </label>
            <select id="wallInviteFlagSelect" style="padding:3px 6px;font-size:12px;">
              <option value="🌍">🌍 عام</option>
              <option value="🇸🇦">🇸🇦 السعودية</option>
              <option value="🇪🇬">🇪🇬 مصر</option>
              <option value="🇦🇪">🇦🇪 الإمارات</option>
              <option value="🇮🇶">🇮🇶 العراق</option>
              <option value="🇯🇴">🇯🇴 الأردن</option>
              <option value="🇰🇼">🇰🇼 الكويت</option>
              <option value="🇲🇦">🇲🇦 المغرب</option>
              <option value="🇱🇧">🇱🇧 لبنان</option>
            </select>
          </div>
          <button type="button" id="wallPostSubmitBtn" class="btn-primary btn-sm"><i class="fa-solid fa-paper-plane"></i> نشر على الحائط</button>
        </div>` : ''}
      <div class="news-feed-list">
        ${posts.map((p) => {
          const docId = String(p.id);
          const meta = getMergedFeedMeta(p, docId);
          const feedPerms = canManageFeedPost(p, state.user);
          const canPinPost = feedPerms.canPin;
          const canDel = feedPerms.canDelete;
          const showWallMenu = Boolean(feedPerms.canMenu && (canPinPost || canDel));
          const authorObj = resolveFeedAuthorObj(p);
          return `
            <div class="wall-post-card feed-white-card${meta.pinned ? ' is-pinned' : ''}" data-wall-post-id="${p.id}">
              <div class="wall-post-header feed-card-header">
                <div class="wall-post-author feed-card-author">
                  <span class="wall-author-avatar feed-author-avatar" style="cursor:pointer">${formatAvatarHTML(authorObj, '')}</span>
                  <div class="feed-author-meta">
                    <div class="feed-author-name-line">
                      ${roleBadgeHTML(authorObj.role, true)}
                      ${formatNameHTML(authorObj, { surface: 'light' })}
                      ${meta.pinned ? '<span class="feed-pinned-badge"><i class="fa-solid fa-thumbtack"></i> مثبت</span>' : ''}
                    </div>
                    <div class="wall-post-time feed-post-time">${escapeHtml(formatTimeAgo(p.created_at))}</div>
                  </div>
                </div>
                ${showWallMenu ? `
                  <div class="wall-post-menu-wrap feed-admin-menu-wrap">
                    <button type="button" class="msg-dots-btn wall-dots-btn feed-dots-btn" title="خيارات الإدارة" aria-label="خيارات الإدارة"><i class="fa-solid fa-ellipsis"></i></button>
                    <div class="msg-dots-menu hidden">
                      <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:800;font-size:12.5px;">
                        <span>${canPinPost ? 'خيارات الإدارة' : 'خيارات المنشور'}</span>
                        <button type="button" class="btn-secondary btn-xs msg-dots-close-btn" style="padding:2px 8px;min-height:24px;">✕</button>
                      </div>
                      <button type="button" data-wall-act="profile"><i class="fa-solid fa-id-card"></i> بطاقة العضو</button>
                      ${canPinPost ? `<button type="button" data-wall-act="pin"><i class="fa-solid fa-thumbtack"></i> ${meta.pinned ? 'إلغاء التثبيت' : 'تثبيت المنشور'}</button>` : ''}
                      <button type="button" data-wall-act="report"><i class="fa-solid fa-triangle-exclamation"></i> إبلاغ</button>
                      ${canDel ? '<button type="button" class="danger" data-wall-act="delete"><i class="fa-solid fa-trash"></i> حذف المنشور</button>' : ''}
                    </div>
                  </div>
                ` : ''}
              </div>
              ${p.content ? `<div class="wall-post-content feed-card-body">${escapeHtml(p.content)}</div>` : ''}
              ${p.image_url ? `<img src="${escapeHtml(p.image_url)}" data-lightbox-src="${escapeHtml(p.image_url)}" class="news-card-img" style="${NEWS_FEED_IMG_INLINE_STYLE}" loading="lazy" decoding="async" alt="صورة المنشور" title="اضغط لعرض الصورة بالحجم الكامل" />` : ''}
              ${p.invite_room_id ? `
                <div class="wall-room-invite-card">
                  <div class="wall-invite-meta">
                    <div class="wall-invite-title"><span>${escapeHtml(p.invite_country_flag || '🌍')}</span> <span>${escapeHtml(p.invite_room_name || 'دعوة غرفة')}</span></div>
                    <div class="wall-invite-sub">👥 ${Number(p.invite_online_count) || 0} متواجد الآن</div>
                  </div>
                  <button type="button" class="wall-invite-join-btn" data-join-room-id="${escapeHtml(p.invite_room_id)}">دخول</button>
                </div>` : ''}
              ${buildFeedReactionsAndCommentsHtml('wall', p, docId, { canInteract: !state.user?.isGuest })}
            </div>
          `;
        }).join('') || '<div class="muted" style="text-align:center;padding:16px;">لا توجد منشورات بعد.</div>'}
      </div>
    `;

    bindNewsCardImagesForLightbox(container);

    container.querySelector('#wallPostSubmitBtn')?.addEventListener('click', async () => {
      const content = container.querySelector('#wallPostInput')?.value.trim() || '';
      const attachInvite = Boolean(container.querySelector('#wallAttachInviteChk')?.checked);
      const countryFlag = container.querySelector('#wallInviteFlagSelect')?.value || '🌍';
      if (!content && !attachInvite) return;
      try {
        await api('/api/wall', {
          method: 'POST',
          body: {
            content: content || (attachInvite ? `دعوة للانضمام إلى ${state.currentRoom?.name || 'الغرفة'}` : ''),
            inviteRoomId: attachInvite ? (state.currentRoom?.id || 'general') : '',
            countryFlag
          }
        });
        openSlideSheetDrawer('wall');
      } catch (err) {
        showToast(err.message, true);
      }
    });

    container.querySelectorAll('.feed-react-btn[data-feed-kind="wall"]').forEach((b) => {
      b.addEventListener('click', () => {
        toggleFeedItemReaction('wall', b.dataset.feedId, b.dataset.rtype);
      });
    });

    container.querySelectorAll('.wall-comment-send-btn').forEach((btn) => {
      const sendCmt = async () => {
        const pid = btn.dataset.pid;
        const inp = container.querySelector(`.wall-comment-input[data-pid="${CSS.escape(pid)}"]`);
        const content = inp?.value.trim();
        if (!content) return;
        btn.disabled = true;
        try {
          const res = await api(`/api/wall/${pid}/comment`, { method: 'POST', body: { content } });
          if (res?.post) {
            state.social.wallPosts = (state.social.wallPosts || []).map((x) => (Number(x.id) === Number(res.post.id) ? res.post : x));
            renderWallFeedInto(container);
          }
        } catch (err) {
          showToast(err.message, true);
        } finally {
          btn.disabled = false;
        }
      };
      btn.addEventListener('click', sendCmt);
      const pid = btn.dataset.pid;
      const inp = container.querySelector(`.wall-comment-input[data-pid="${CSS.escape(pid)}"]`);
      inp?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          sendCmt();
        }
      });
    });

    container.querySelectorAll('.wall-invite-join-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeSlideSheetDrawer();
        joinRoomWithPrompt(btn.dataset.joinRoomId);
      });
    });

    container.querySelectorAll('.wall-post-card').forEach((card) => {
      const pid = Number(card.dataset.wallPostId);
      const p = posts.find((x) => Number(x.id) === pid);
      if (!p) return;
      card.querySelector('.wall-author-avatar')?.addEventListener('click', () => {
        openQuickUserModal(resolveFeedAuthorObj(p));
      });
      const dotsBtn = card.querySelector('.wall-dots-btn');
      const dotsMenu = card.querySelector('.msg-dots-menu');
      dotsBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const willOpen = dotsMenu.classList.contains('hidden');
        document.querySelectorAll('.msg-dots-menu').forEach((m) => m.classList.add('hidden'));
        if (willOpen) dotsMenu.classList.remove('hidden');
      });
      dotsMenu?.querySelector('.msg-dots-close-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        dotsMenu.classList.add('hidden');
      });
      dotsMenu?.querySelectorAll('button[data-wall-act]').forEach((actBtn) => {
        actBtn.addEventListener('click', async () => {
          dotsMenu.classList.add('hidden');
          const act = actBtn.dataset.wallAct;
          if (act === 'profile') {
            openQuickUserModal(resolveFeedAuthorObj(p));
          } else if (act === 'pin') {
            await toggleFeedItemPin('wall', p.id);
          } else if (act === 'report') {
            openSocialModal('report');
          } else if (act === 'delete') {
            if (!canManageFeedPost(p, state.user).canDelete) {
              return showToast('لا تملك صلاحية حذف هذا المنشور.', true);
            }
            try {
              await api(`/api/wall/${p.id}`, { method: 'DELETE' });
              state.social.wallPosts = (state.social.wallPosts || []).filter((x) => Number(x.id) !== Number(p.id));
              renderWallFeedInto(container);
              showToast('تم حذف المنشور.');
            } catch (err) {
              showToast(err.message, true);
            }
          }
        });
      });
    });
  }

  // ==========================================
  // ROOMS SWITCHER
  // ==========================================
  async function joinRoomWithPrompt(roomId, explicitPassword = '') {
    const rm = state.rooms.find((r) => r.id === roomId);
    const password = String(explicitPassword || '');
    if (rm && rm.hasPassword && !password && state.user?.role !== 'site_owner' && !hasPerm('manage_rooms')) {
      openSlideSheetDrawer('rooms');
      showToast(`الغرفة "${rm.name}" محمية — أدخل كلمة المرور بجانبها للدخول.`, true);
      return;
    }
    try {
      clearTimeout(state.typingTimeout);
      state.typingTimeout = null;
      state._lastTypingEmitAt = 0;
      window.AsilRealtime?.setTyping(false);
      state.typingUsers.clear();
      _lastTypingBarSig = '';
      renderTypingAvatarsBar();
      const res = await window.AsilRealtime?.switchRoom(roomId, password);
      if (res?.error) {
        showToast(res.error, true);
        return;
      }
      if (res) applyRoomJoinPayload(res);
      localStorage.setItem(ROOM_KEY, roomId);
      closeSlideSheetDrawer();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function openRoomsModal() {
    openSlideSheetDrawer('rooms');
  }

  function syncRoomWpPreview(url) {
    const clean = String(url || '').trim();
    if ($('rmSettingsWpUrl')) $('rmSettingsWpUrl').value = clean;
    if ($('rmSettingsWpPreviewImg')) {
      $('rmSettingsWpPreviewImg').src = clean || DEFAULT_ROOM_SVG;
      $('rmSettingsWpPreviewImg').classList.toggle('hidden', !clean);
    }
    if ($('rmSettingsWpPlaceholder')) {
      $('rmSettingsWpPlaceholder').classList.toggle('hidden', Boolean(clean));
    }
  }

  function syncRoomIconPreview(url) {
    const clean = String(url || '').trim();
    if ($('rmSettingsIconUrl')) $('rmSettingsIconUrl').value = clean;
    if ($('rmSettingsIconPreviewImg')) {
      $('rmSettingsIconPreviewImg').src = clean || DEFAULT_ROOM_SVG;
      $('rmSettingsIconPreviewImg').classList.toggle('hidden', !clean);
    }
    if ($('rmSettingsIconFallback')) {
      $('rmSettingsIconFallback').classList.toggle('hidden', Boolean(clean));
    }
  }

  function ensureRoomSettingsModalMounted(targetRoom = state.currentRoom) {
    if (!canUseRoomSettingsUi(targetRoom)) {
      $('roomSettingsModal')?.remove();
      return null;
    }
    let modal = $('roomSettingsModal');
    if (modal) return modal;
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="roomSettingsModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-md">
          <div class="sheet-handle-pill" aria-hidden="true"></div>
          <div class="modal-header">
            <h3><i class="fa-solid fa-sliders"></i> إعدادات الغرفة والخلفية</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="roomSettingsModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <div class="room-wp-preview-card">
              <img id="rmSettingsWpPreviewImg" src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E" alt="معاينة خلفية الغرفة" loading="lazy" decoding="async" class="hidden" />
              <div id="rmSettingsWpPlaceholder" class="room-wp-placeholder">
                <i class="fa-regular fa-image"></i>
                <span>لا توجد صورة خلفية مخصصة للغرفة حالياً</span>
              </div>
            </div>
            <div class="inline-row" style="flex-wrap:wrap;gap:8px;">
              <input type="file" id="rmSettingsWpFile" accept="image/gif,image/webp,image/png,image/jpeg,image/*" class="hidden" />
              <button type="button" id="rmSettingsWpUploadBtn" class="btn-primary btn-sm" style="flex:1;">
                <i class="fa-solid fa-cloud-arrow-up"></i> رفع خلفية (صورة أو GIF)
              </button>
              <button type="button" id="rmSettingsWpClearBtn" class="btn-danger btn-sm">
                <i class="fa-solid fa-trash-can"></i> إزالة الخلفية
              </button>
            </div>
            <div id="rmSettingsIconWrap" class="rm-icon-upload-row hidden">
              <div class="rm-icon-preview-circle">
                <img id="rmSettingsIconPreviewImg" loading="lazy" decoding="async" src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E" alt="أيقونة الغرفة" class="hidden" />
                <i id="rmSettingsIconFallback" class="fa-solid fa-door-open"></i>
              </div>
              <div class="rm-icon-upload-meta">
                <strong>🖼️ صورة / أيقونة الغرفة (للمالك فقط)</strong>
                <span class="muted">يتم ضغطها تلقائياً (128×128) من جهازك وتظهر بجانب اسم الغرفة.</span>
                <div class="inline-row" style="gap:6px;flex-wrap:wrap;">
                  <input type="file" id="rmSettingsIconFile" accept="image/*" class="hidden" />
                  <button type="button" id="rmSettingsIconUploadBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-image"></i> اختيار صورة من الجهاز</button>
                  <button type="button" id="rmSettingsIconClearBtn" class="btn-danger btn-xs"><i class="fa-solid fa-trash-can"></i> إزالة</button>
                </div>
              </div>
              <input type="hidden" id="rmSettingsIconUrl" value="" />
            </div>
            <div class="form-grid-2" id="rmSettingsIdentityGrid">
              <div id="rmSettingsNameWrap">
                <label>اسم الغرفة</label>
                <input type="text" id="rmSettingsName" maxlength="60" />
              </div>
              <div id="rmSettingsDescWrap">
                <label>وصف الغرفة</label>
                <input type="text" id="rmSettingsDesc" maxlength="120" />
              </div>
              <div>
                <label>لون ونمط الغرفة</label>
                <select id="rmSettingsTheme">
                  <option value="classic_light">كلاسيكي فاتح (#f8fafc)</option>
                  <option value="warm_peach">خوخ دافئ</option>
                  <option value="sunset_rose">وردي غروب</option>
                  <option value="sky_breeze">سماوي نقي</option>
                  <option value="royal_night">ليلي ملكي</option>
                </select>
              </div>
              <div>
                <label>رسالة الموضوع / الترحيب</label>
                <input type="text" id="rmSettingsWelcome" maxlength="200" placeholder="تظهر في شريط الموضوع..." />
              </div>
            </div>
            <div id="rmSettingsPassGroup">
              <label>كلمة مرور الغرفة (اتركها فارغة لإبقاء الحالي، أو اكتب كلمة جديدة)</label>
              <input type="text" id="rmSettingsPass" maxlength="50" placeholder="اختياري..." />
            </div>
            <label class="switch-label" id="rmSettingsMicsWrap">
              <input type="checkbox" id="rmSettingsMicsEnabled" checked />
              <span><i class="fa-solid fa-microphone"></i> تفعيل المايكات الصوتية في الغرفة</span>
            </label>
            <input type="hidden" id="rmSettingsWpUrl" value="" />
            <div class="inline-row" style="gap:8px;margin-top:4px;flex-wrap:wrap;">
              <button type="button" id="rmSettingsSaveBtn" class="btn-primary" style="flex:1;"><i class="fa-solid fa-floppy-disk"></i> حفظ إعدادات الغرفة وتطبيقها</button>
              <button type="button" id="rmSettingsAdvancedBtn" class="btn-secondary btn-sm hidden"><i class="fa-solid fa-gears"></i> إدارة متقدمة</button>
            </div>
          </div>
        </div>
      </div>
    `.trim();
    modal = host.firstElementChild;
    const anchor = $('toastContainer');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(modal, anchor);
    else document.body.appendChild(modal);

    modal.querySelector('[data-close-modal="roomSettingsModal"]')?.addEventListener('click', () => closeModal('roomSettingsModal'));
    $('rmSettingsAdvancedBtn')?.addEventListener('click', () => {
      const targetId = state.editingTargetRoom?.id || state.currentRoom?.id || null;
      closeModal('roomSettingsModal');
      openAdminPanel('rooms', targetId);
    });
    $('rmSettingsWpUploadBtn')?.addEventListener('click', () => $('rmSettingsWpFile')?.click());
    $('rmSettingsWpClearBtn')?.addEventListener('click', () => syncRoomWpPreview(''));
    $('rmSettingsIconUploadBtn')?.addEventListener('click', () => $('rmSettingsIconFile')?.click());
    $('rmSettingsIconClearBtn')?.addEventListener('click', () => syncRoomIconPreview(''));
    $('rmSettingsIconFile')?.addEventListener('change', async (e) => {
      const rawFile = e.target.files?.[0];
      const rm = state.editingTargetRoom || state.currentRoom;
      const isOwnerActor = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      if (!rawFile || !rm || !isOwnerActor) return;
      const btn = $('rmSettingsIconUploadBtn');
      const prevBtn = btn ? btn.innerHTML : '';
      try {
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الضغط والرفع...';
        }
        const url = await uploadAndCompressRoomIcon(rawFile, rm.id);
        syncRoomIconPreview(url);
        showToast('تم ضغط أيقونة الغرفة ورفعها! اضغط «حفظ إعدادات الغرفة» لتطبيقها.');
      } catch (err) {
        showToast(err?.message || 'تعذر رفع أيقونة الغرفة.', true);
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = prevBtn || '<i class="fa-solid fa-image"></i> اختيار صورة من الجهاز';
        }
        e.target.value = '';
      }
    });
    $('rmSettingsWpFile')?.addEventListener('change', async (e) => {
      const rawFile = e.target.files?.[0];
      const rm = state.editingTargetRoom || state.currentRoom;
      if (!rawFile || !rm) return;
      const wpBtn = $('rmSettingsWpUploadBtn') || document.querySelector('label[for="rmSettingsWpFile"]');
      const prevWpBtnHtml = wpBtn ? wpBtn.innerHTML : '';
      if (wpBtn) {
        wpBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري رفع الخلفية...';
        if ('disabled' in wpBtn) wpBtn.disabled = true;
        wpBtn.style.pointerEvents = 'none';
        wpBtn.style.opacity = '0.7';
      }
      try {
        const processed = await processAppImageFile(rawFile, 'wallpaper');
        const up = await api(`/api/upload/wallpaper?roomId=${encodeURIComponent(rm.id)}`, {
          method: 'POST',
          timeoutMs: 0,
          body: { imageData: processed.dataUrl, fileName: processed.fileName || 'wallpaper.jpg' }
        });
        if (!up?.url) {
          throw new Error('تعذر رفع خلفية الغرفة، لم يُرجع الخادم رابط الصورة.');
        }
        syncRoomWpPreview(up.url);
        showToast('تم رفع الخلفية ✓ — اضغط «حفظ إعدادات الغرفة» لتثبيتها.');
      } catch (err) {
        showToast(err?.message || 'تعذر رفع خلفية الغرفة.', true);
      } finally {
        if (wpBtn) {
          wpBtn.innerHTML = prevWpBtnHtml || '<i class="fa-solid fa-cloud-arrow-up"></i> رفع خلفية (صورة أو GIF)';
          if ('disabled' in wpBtn) wpBtn.disabled = false;
          wpBtn.style.pointerEvents = '';
          wpBtn.style.opacity = '';
        }
        e.target.value = '';
      }
    });
    $('rmSettingsSaveBtn')?.addEventListener('click', async () => {
      const rm = state.editingTargetRoom || state.currentRoom;
      if (!rm) return;
      const saveRoomBtn = $('rmSettingsSaveBtn');
      const prevRoomBtnHtml = saveRoomBtn ? saveRoomBtn.innerHTML : '';
      if (saveRoomBtn) {
        saveRoomBtn.disabled = true;
        saveRoomBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
      }
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const isFullAdmin = isOwner || hasPerm('manage_rooms');
      const bgTheme = $('rmSettingsTheme')?.value || 'classic_light';
      const welcomeMessage = $('rmSettingsWelcome')?.value?.trim() || '';
      const wallpaperUrl = $('rmSettingsWpUrl')?.value?.trim() || '';
      const iconUrl = isOwner ? ($('rmSettingsIconUrl')?.value?.trim() || '') : '';
      const micsEnabled = $('rmSettingsMicsEnabled')?.checked !== false;
      const body = {
        bgTheme,
        welcomeMessage,
        wallpaperUrl,
        wallpaper_url: wallpaperUrl,
        bg_image_url: wallpaperUrl,
        background: wallpaperUrl,
        micsEnabled
      };
      if (isFullAdmin) {
        body.name = $('rmSettingsName')?.value?.trim() || rm.name;
        body.description = $('rmSettingsDesc')?.value?.trim() || '';
        body.password = $('rmSettingsPass')?.value || '';
      }
      if (isOwner) {
        body.imageUrl = iconUrl;
        body.iconUrl = iconUrl;
      }
      try {
        const res = await api(`/api/admin/rooms/${encodeURIComponent(rm.id)}`, {
          method: 'PUT',
          timeoutMs: 0,
          body
        });
        if (isOwner) {
          // Non-blocking background sync: updates local state immediately and never hangs the save button
          Promise.resolve(saveRoomIconToFirebase(rm.id, iconUrl)).catch(() => {});
        }
        if (res?.room) {
          const mergedWp = String(res.room.wallpaper_url || res.room.bg_image_url || res.room.background || wallpaperUrl || '').trim();
          const mergedRoom = {
            ...res.room,
            wallpaper_url: mergedWp,
            bg_image_url: mergedWp,
            background: mergedWp,
            ...(isOwner ? { iconUrl, image_url: iconUrl || res.room.image_url } : {})
          };
          const idx = (state.rooms || []).findIndex((x) => x.id === mergedRoom.id);
          if (idx >= 0) state.rooms[idx] = { ...state.rooms[idx], ...mergedRoom };
          if (state.currentRoom?.id === mergedRoom.id) {
            state.currentRoom = { ...state.currentRoom, ...mergedRoom };
            renderRoomBanner({ force: true });
            renderAllMessages();
            renderMics();
          }
          syncLocalMirror(true);
        }
        state.editingTargetRoom = null;
        closeModal('roomSettingsModal');
        showToast('تم الحفظ ✓ — تم تطبيق إعدادات الغرفة بنجاح.');
      } catch (err) {
        showToast(err?.message || 'تعذر حفظ إعدادات الغرفة.', true);
      } finally {
        if (saveRoomBtn) {
          saveRoomBtn.disabled = false;
          saveRoomBtn.innerHTML = prevRoomBtnHtml || 'حفظ إعدادات الغرفة وتطبيقها';
        }
      }
    });
    return modal;
  }

  function openRoomSettingsModal(targetRoom = null) {
    const r = (targetRoom && targetRoom.id ? targetRoom : null) || state.currentRoom;
    if (!r) return;
    const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
    const isFullAdmin = isOwner || hasPerm('manage_rooms');
    if (!canManageSpecificRoom(r)) {
      return showToast('ليست لديك صلاحية لتعديل إعدادات هذه الغرفة.', true);
    }
    if (!ensureRoomSettingsModalMounted(r)) return;
    state.editingTargetRoom = r;
    if ($('rmSettingsName')) $('rmSettingsName').value = r.name || '';
    if ($('rmSettingsDesc')) $('rmSettingsDesc').value = r.description || '';
    if ($('rmSettingsTheme')) $('rmSettingsTheme').value = r.bg_theme || 'classic_light';
    if ($('rmSettingsWelcome')) $('rmSettingsWelcome').value = r.welcome_message || '';
    if ($('rmSettingsPass')) $('rmSettingsPass').value = '';
    if ($('rmSettingsMicsEnabled')) {
      $('rmSettingsMicsEnabled').checked = Number(r.mics_enabled) !== 0 && r.mics_enabled !== false;
    }
    syncRoomWpPreview(getEffectiveRoomWallpaperUrl(r));
    syncRoomIconPreview(getEffectiveRoomIconUrl(r));

    $('rmSettingsIconWrap')?.classList.toggle('hidden', !isOwner);
    $('rmSettingsNameWrap')?.classList.toggle('hidden', !isFullAdmin);
    $('rmSettingsDescWrap')?.classList.toggle('hidden', !isFullAdmin);
    $('rmSettingsPassGroup')?.classList.toggle('hidden', !isFullAdmin);
    $('rmSettingsMicsWrap')?.classList.remove('hidden');
    $('rmSettingsAdvancedBtn')?.classList.toggle('hidden', !isOwner);
    openModal('roomSettingsModal');
  }

  // ==========================================
  // PROTECTED OWNER CONTROL PANEL SCRIPT LOADER (LEVEL 15 ONLY)
  // ==========================================
  function ensureAdminPanelScriptLoaded() {
    if (window.AsilAdminPanel && state.adminScriptLoadedToken === state.token) {
      return Promise.resolve(window.AsilAdminPanel);
    }
    if (!state.token || !state.user || state.user.isGuest) {
      return Promise.reject(new Error('لوحة التحكم حصرية للمالك الأعلى (المستوى 15) فقط.'));
    }
    const caps = getMiniPanelCapabilities(state.user);
    if (!caps.isOwner || !caps.canPanel) {
      return Promise.reject(new Error('مركز القيادة والإدارة حصري للمالك (المستوى 15) فقط.'));
    }
    return new Promise((resolve, reject) => {
      const existing = document.getElementById('asilAdminPanelScript');
      if (existing) existing.remove();
      const s = document.createElement('script');
      s.id = 'asilAdminPanelScript';
      s.src = `/admin-panel.js?token=${encodeURIComponent(state.token)}&v=${encodeURIComponent(CLIENT_BUILD_VERSION || String(Date.now()))}&t=${Date.now()}`;
      s.async = false;
      s.onload = () => {
        state.adminScriptLoadedToken = state.token;
        if (window.AsilAdminPanel) resolve(window.AsilAdminPanel);
        else {
          s.remove();
          reject(new Error('تعذر تهيئة لوحة التحكم.'));
        }
      };
      s.onerror = () => {
        s.remove();
        reject(new Error('غير مصرح بالوصول إلى لوحة التحكم.'));
      };
      document.body.appendChild(s);
    });
  }

  async function openAdminPanel(rawTab = 'ranks_matrix', preselectRoomId = null, subOverride = null) {
    ensureAdminUiMounted();
    if (!state.user || state.user.isGuest) {
      return showToast('مركز القيادة والإدارة حصري للمالك فقط.', true);
    }
    const caps = getMiniPanelCapabilities(state.user);
    if (!caps.isOwner || !caps.canPanel) {
      return showToast('مركز القيادة والإدارة حصري للمالك الأعلى (المستوى 15) فقط.', true);
    }
    const effectiveTab = (!rawTab || rawTab === 'auto') ? 'ranks_matrix' : rawTab;
    try {
      const panel = await ensureAdminPanelScriptLoaded();
      const ctx = {
        state,
        api,
        showToast,
        escapeHtml,
        roleBadgeHTML,
        formatAvatarHTML,
        formatNameHTML,
        getRank,
        hasPerm,
        formatRemainingMmSs,
        openModal,
        closeModal,
        applySiteSettings,
        renderUserIdentity,
        showCinematicEntrance,
        syncLocalMirror,
        RANK_ICON_PRESETS,
        RANK_BADGE_STYLES,
        BUILT_IN_RANK_SVGS,
        EMOJI_CATEGORIES,
        ANIMATED_STICKERS,
        resolveOrganizedEmojiCatalog,
        openAdminPanel,
        playNotificationChime,
        getExternalLinksFilter: () => normalizeExternalLinkFilterPayload(state.externalLinkFilter),
        saveExternalLinksFilter: (nextCfg) => saveExternalLinksFilterToFirebase(nextCfg),
        getEmojiSectionNames: () => normalizeEmojiSectionNamesPayload(state.emojiSectionNames),
        saveEmojiSectionNames: (nextNames) => saveEmojiSectionNamesToFirebase(nextNames),
        getRolePermissionsMatrix: () => ({
          rolePermissions: state.rolePermissions || {},
          roleCeilings: state.roleCeilings || {},
          roleMaxMsgLengths: state.roleMaxMsgLengths || {}
        }),
        loadRolePermissionsFromFirebase: () => loadRolePermissionsFromFirebase(),
        saveRolePermissionsMatrix: (rp, rc, rml) => saveRolePermissionsMatrixToFirebase(rp, rc, rml),
        getQuizExchangeRate: () => Math.max(1, Number(state.quizExchangeRate) || 10),
        loadQuizExchangeRateFromFirebase: () => loadQuizExchangeRateFromFirebase(),
        saveQuizExchangeRateToFirebase: (rate) => saveQuizExchangeRateToFirebase(rate),
        saveRadioStationsV3ToFirebase: (stations, extra) => saveRadioStationsV3ToFirebase(stations, extra),
        compressRoomIconFile: (f) => compressRoomIconFile(f),
        uploadAndCompressRoomIcon: (f, rid) => uploadAndCompressRoomIcon(f, rid),
        saveRoomIconToFirebase: (rid, url) => saveRoomIconToFirebase(rid, url),
        getEffectiveRoomIconUrl: (r) => getEffectiveRoomIconUrl(r),
        getOwnerProfileIntro: () => state.ownerProfileIntro || { enabled: false, mediaUrl: '', updatedAt: 0, loaded: false },
        loadOwnerProfileIntroFromFirebase: (opts) => loadOwnerProfileIntroFromFirebase(opts),
        saveOwnerProfileIntroToFirebase: (payload) => saveOwnerProfileIntroToFirebase(payload),
        uploadOwnerProfileIntroFile: (file) => uploadOwnerProfileIntroFile(file),
        broadcastRankPromotion: (payload) => broadcastRankPromotionAcrossAllPublicRooms(payload),
        broadcastRubyGift: (payload) => broadcastRubyGiftDualNotifications(payload),
        onFramesCatalog: (catalog) => {
          if (!Array.isArray(catalog)) return;
          state.shopItems.frames = catalog;
          renderUserIdentity();
          renderRoomUsers();
          if ($('customizeModal') && !$('customizeModal').classList.contains('hidden')) {
            updateCustomizePreview();
          }
        }
      };
      return await panel.openModal(ctx, effectiveTab, preselectRoomId, subOverride);
    } catch (err) {
      showToast(err.message || 'لوحة التحكم غير متاحة.', true);
    }
  }

  function triggerGoldRainAnimation() {
    const overlay = document.createElement('div');
    overlay.className = 'gold-rain-overlay';
    for (let i = 0; i < 28; i += 1) {
      const coin = document.createElement('div');
      coin.className = 'gold-coin-drop';
      coin.textContent = i % 4 === 0 ? '👑' : '🪙';
      coin.style.left = `${Math.random() * 96}%`;
      coin.style.animationDelay = `${(Math.random() * 0.9).toFixed(2)}s`;
      overlay.appendChild(coin);
    }
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 3800);
  }

  function syncDailyLuckyBoxButtonsUi() {
    const u = state.user;
    const isRegistered = Boolean(u && !u.isGuest);
    const dropBtn = $('dropDailyLuckyBoxBtn');
    const quickBtn = $('quickDailyLuckyBoxBtn');
    const dropBadge = $('dropDailyLuckyBoxBadge');
    const quickDot = $('quickDailyLuckyBoxDot');

    if (dropBtn) dropBtn.classList.toggle('hidden', !isRegistered);
    if (quickBtn) quickBtn.classList.toggle('hidden', !isRegistered);
    if (!isRegistered) return;

    const cooldownMs = 24 * 60 * 60 * 1000;
    const lastAt = Number(u.lastLuckyBoxAt) || 0;
    const remainingMs = lastAt > 0 ? Math.max(0, cooldownMs - (Date.now() - lastAt)) : 0;
    const isReady = remainingMs <= 0;

    if (quickDot) quickDot.classList.toggle('hidden', !isReady);
    if (dropBadge) {
      if (isReady) {
        dropBadge.classList.add('is-on');
        dropBadge.textContent = '+100 💎';
      } else {
        const totalMins = Math.max(1, Math.ceil(remainingMs / 60000));
        const hrs = Math.floor(totalMins / 60);
        const mins = totalMins % 60;
        dropBadge.classList.remove('is-on');
        dropBadge.textContent = hrs > 0 ? `${hrs}س ${mins}د` : `${mins}د`;
      }
    }
    if (quickBtn) {
      if (isReady) {
        quickBtn.title = 'صندوق الحظ اليومي — جاهز (+100 روبي 💎)';
      } else {
        const totalMins = Math.max(1, Math.ceil(remainingMs / 60000));
        const hrs = Math.floor(totalMins / 60);
        const mins = totalMins % 60;
        quickBtn.title = `صندوق الحظ اليومي — المتبقي ${hrs > 0 ? `${hrs} ساعة و ${mins} دقيقة` : `${mins} دقيقة`}`;
      }
    }
  }

  async function claimDailyLuckyBox() {
    if (!state.user || state.user.isGuest) {
      return showToast('صندوق الحظ اليومي متاح للأعضاء المسجلين فقط.', true);
    }
    if (state.luckyBoxClaiming) return;
    state.luckyBoxClaiming = true;
    try {
      const res = await api('/api/lucky-box/claim', { method: 'POST' });
      if (res?.user) {
        state.user = res.user;
        renderUserIdentity({ force: true });
      } else {
        syncDailyLuckyBoxButtonsUi();
      }
      playNotificationChime('gift');
      triggerGoldRainAnimation();
      const awarded = Number(res?.prize) || 100;
      showToast(`🎁 مبروك! فتحت صندوق الحظ اليومي وتمت إضافة +${awarded} روبي إلى رصيدك! 💎`);
    } catch (err) {
      if (err?.data?.lastLuckyBoxAt && state.user) {
        state.user.lastLuckyBoxAt = Number(err.data.lastLuckyBoxAt) || state.user.lastLuckyBoxAt;
        syncDailyLuckyBoxButtonsUi();
      }
      showToast(err.message, true);
    } finally {
      state.luckyBoxClaiming = false;
    }
  }

  // ==========================================
  // FIREBASE REAL-TIME SYNC (onSnapshot + REST)
  // ==========================================
  let roomJoinDeferredSeq = 0;
  let roomJoinDeferredRafId = 0;
  let roomJoinDeferredTimerId = 0;

  function applyRoomJoinPayload(raw) {
    const data = raw?.room ? raw : (raw?.roomState?.room ? raw.roomState : null);
    if (!data || !data.room) return;
    const prevRoomId = state.currentRoom?.id || '';
    const isSameRoomResume = Boolean(prevRoomId && prevRoomId === data.room.id && (state.olderHistoryLoadedCount || 0) > 0 && Array.isArray(state.messages) && state.messages.length > 0);
    state.currentRoom = data.room;
    state.isRoomManager = Boolean(data.isRoomManager);
    state.canStyleRoom = Boolean(data.canStyleRoom || data.isRoomManager);
    if (Array.isArray(data.rooms)) state.rooms = data.rooms;
    if (Array.isArray(data.onlineUsers)) state.onlineUsers = data.onlineUsers;
    const incomingMsgs = Array.isArray(data.messages) ? data.messages : [];
    if (isSameRoomResume) {
      const existingIds = new Set(state.messages.map((m) => String(m?.id || '')));
      for (const m of incomingMsgs) {
        if (m && !existingIds.has(String(m.id || ''))) {
          state.messages.push(m);
        }
      }
      if (state.messages.length > 500) state.messages = state.messages.slice(-500);
    } else {
      clearAllDiceTimers();
      if (roomUsersRafId) {
        cancelAnimationFrame(roomUsersRafId);
        roomUsersRafId = 0;
      }
      _lastRoomBannerSig = '';
      lastMicsRenderSig = '';
      resetRoomUsersInfiniteScroll({ resetSearch: true, scrollTop: true });
      drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
      drawerOnlineSearchQuery = '';
      state.messages = incomingMsgs;
      state.olderHistoryLoading = false;
      state.olderHistoryLoadedCount = 0;
      state.lastOlderHistoryFetchAt = 0;
      state.oldestHistoryCursorKey = '';
      state.olderHistoryHasMore = isExclusiveOwnerObj(state.user) && Boolean(data.hasMoreMessages || incomingMsgs.length >= 60);
    }
    state.mics = Array.isArray(data.mics) ? data.mics : [];
    state.roomUsers = Array.isArray(data.users)
      ? data.users
      : (Array.isArray(data.roomUsers) ? data.roomUsers : []);
    state.ytForceVideo = false;
    state.ytLocalClosedVideoId = '';
    state.quizBotState = data.quizBot || { active: Boolean(data.room.quiz_bot_active) };
    state.typingUsers.clear();
    if (data.activeMute !== undefined) updateMutedStateUI(data.activeMute || null);
    localStorage.setItem(ROOM_KEY, data.room.id);

    // Paint chat banner and room messages immediately without blocking on secondary panels/listeners
    renderRoomBanner({ force: !isSameRoomResume });
    state._suppressDiceAnimForBatch = !isSameRoomResume;
    try {
      renderAllMessages({ preserveScrollIfReadingUp: isSameRoomResume });
    } finally {
      state._suppressDiceAnimForBatch = false;
    }
    renderUserIdentity();
    syncChatComposerLockState();

    // Defer secondary UI (mics, room users, typing bar, entrance) and background listeners/storage
    const joinSeq = ++roomJoinDeferredSeq;
    const joinedRoomId = data.room.id;
    const royalEntranceData = data.royalEntrance || null;
    if (roomJoinDeferredRafId) cancelAnimationFrame(roomJoinDeferredRafId);
    if (roomJoinDeferredTimerId) clearTimeout(roomJoinDeferredTimerId);

    roomJoinDeferredRafId = requestAnimationFrame(() => {
      roomJoinDeferredRafId = 0;
      if (joinSeq !== roomJoinDeferredSeq || state.currentRoom?.id !== joinedRoomId) return;
      renderTypingAvatarsBar();
      renderMics();
      syncMicsCollapsedUi();
      syncMicWaveLoop();
      renderRoomUsers();
      if (royalEntranceData) {
        triggerOwnerFireEdgeGlow(royalEntranceData);
        if (Date.now() - (state.lastRoyalEntranceShownAt || 0) > 10000) {
          state.lastRoyalEntranceShownAt = Date.now();
          showCinematicEntrance(royalEntranceData);
        }
      } else if (!isSameRoomResume && state.user && isRankedRoyaltyRole(state.user.role) && !state.user.isStealth && Date.now() - (state.lastRankEntranceShownAt || 0) > 8000) {
        state.lastRankEntranceShownAt = Date.now();
        showCinematicEntrance(state.user);
      }
      roomJoinDeferredTimerId = setTimeout(() => {
        roomJoinDeferredTimerId = 0;
        if (joinSeq !== roomJoinDeferredSeq || state.currentRoom?.id !== joinedRoomId) return;
        attachRoomGoldenDiceListener(joinedRoomId);
        syncLocalMirror();
      }, 0);
    });
  }

  async function handleWebRtcSignal(sig) {
    if (!sig || sig.fromKey === state.user?.key) return;
    if (sig.toKey && sig.toKey !== state.user?.key) return;
    if (sig.roomId && state.currentRoom?.id && sig.roomId !== state.currentRoom.id) return;
    const remoteKey = sig.fromKey;
    if (!remoteKey) return;
    try {
      if (sig.type === 'ready') {
        await initiateOfferToMicHolder(remoteKey, sig.slot || 1);
      } else if (sig.type === 'offer' && sig.sdp) {
        const pc = createPeerConnection(remoteKey);
        await pc.setRemoteDescription(new RTCSessionDescription(sig.sdp));
        await flushPendingIceCandidates(remoteKey, pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        api('/api/chat/webrtc/signal', {
          method: 'POST',
          body: { roomId: state.currentRoom?.id, toKey: remoteKey, type: 'answer', sdp: answer }
        }).catch(() => {});
      } else if (sig.type === 'answer' && sig.sdp) {
        const pc = state.micPeers.get(remoteKey);
        if (pc) {
          await pc.setRemoteDescription(new RTCSessionDescription(sig.sdp));
          await flushPendingIceCandidates(remoteKey, pc);
        }
      } else if (sig.type === 'ice' && sig.candidate) {
        const pc = state.micPeers.get(remoteKey);
        if (pc && pc.remoteDescription) {
          await pc.addIceCandidate(new RTCIceCandidate(sig.candidate));
        } else {
          const arr = state.micPendingIce.get(remoteKey) || [];
          arr.push(sig.candidate);
          state.micPendingIce.set(remoteKey, arr.slice(-40));
        }
      }
    } catch {
      // ignore transient WebRTC errors
    }
  }

  function handleIncomingRoomMessageEffects(m, announceNew) {
    if (!m || !announceNew) return;
    const cid = String(m.client_msg_id || '');
    const isFromMe = Boolean(state.user?.key && m.sender_key === state.user.key);
    const isQuizBotMsg = m.sender_key === 'system:quizbot';
    const isVirtualSender = String(m.sender_key || '').startsWith('virtual:');
    const isJoinSystemMsg = cid.startsWith('join:') || cid.startsWith('royal_join:');
    const isSystemCleared = cid.startsWith('room_cleared:');
    const isWelcomeBotMsg =
      Boolean(m.is_welcome_bot || m.welcome_bg_color || m.welcome_text_color || m.bot_color) ||
      m.sender_key === 'system:welcomebot' ||
      isVirtualSender ||
      isJoinSystemMsg;
    const isAdminNotice = Boolean(m.is_admin_notice || m.broadcast_style) && !isQuizBotMsg && !isWelcomeBotMsg;
    const isSystemSender = String(m.sender_key || '').startsWith('system:');

    const msgAlertTsMs = parseAlertTimestampMs(m.created_at_ms ?? m.created_at);
    const isStaleAlertEffect = msgAlertTsMs > 0 && msgAlertTsMs < sessionStartTime - SESSION_ALERT_GRACE_MS;
    const alertFxId = cid ? `msg_fx:${cid}` : (m.id != null ? `msg_fx:${String(m.id)}` : '');

    if (cid.startsWith('rank_promo:') || cid.startsWith('ruby_gift:')) {
      if (isStaleAlertEffect) return;
      if (alertFxId && !shouldShowLiveGlobalAlert({ id: alertFxId, timestampMs: msgAlertTsMs })) return;
      playNotificationChime('gift', { dedupKey: cid.split(':').slice(0, 2).join(':') });
      return;
    }
    if (cid.startsWith('royal_join:')) {
      triggerOwnerFireEdgeGlow({
        roomId: m.room_id || state.currentRoom?.id,
        role: m.sender_role,
        fireGlow: true
      });
    }
    if (cid.startsWith('royal_join:') && !isFromMe) {
      playNotificationChime('gift');
      showCinematicEntrance({
        key: m.sender_key,
        name: m.sender_name,
        role: m.sender_role,
        avatarUrl: m.avatar_url,
        avatarFrame: m.avatar_frame
      });
      return;
    }
    if (cid.startsWith('join:') && isRankedRoyaltyRole(m.sender_role) && !isFromMe) {
      if (Date.now() - (state.lastRankEntranceShownAt || 0) > 4000) {
        state.lastRankEntranceShownAt = Date.now();
        showCinematicEntrance({
          key: m.sender_key,
          name: m.sender_name,
          role: m.sender_role,
          avatarUrl: m.avatar_url,
          avatarFrame: m.avatar_frame
        });
      }
      return;
    }

    if (cid.startsWith('quiz_win:')) {
      playNotificationChime('quiz_win', { dedupKey: `quiz_win:${m.id || cid}` });
      return;
    }
    if (cid.startsWith('sanction:')) {
      playNotificationChime('sanction', { dedupKey: `sanction_msg:${m.id || cid}` });
      return;
    }

    if (m.is_gift) {
      if (isStaleAlertEffect) return;
      if (alertFxId && !shouldShowLiveGlobalAlert({ id: alertFxId, timestampMs: msgAlertTsMs })) return;
      showGiftCelebration({
        from_name: m.sender_name,
        to_name: m.mentioned_name || '',
        gift_name: m.content || ''
      });
      playNotificationChime('gift');
      return;
    }

    if (isSystemCleared) return;

    const mentionsMe =
      !isFromMe &&
      !isQuizBotMsg &&
      !isWelcomeBotMsg &&
      isCurrentUserMentionedInMessage(m);

    if (mentionsMe) {
      playNotificationChime('mention', { dedupKey: m.id ? `mention:${m.id}` : undefined });
      return;
    }

    if (isAdminNotice) {
      if (!isFromMe) {
        playNotificationChime('admin_notice', { dedupKey: m.id ? `admin_msg:${m.id}` : undefined });
      }
      return;
    }

    if (!isFromMe && !isQuizBotMsg && !isSystemSender && !isJoinSystemMsg) {
      playNotificationChime('room_msg', { dedupKey: m.id ? `room_msg:${m.id}` : undefined });
    }
  }

  let lastSeenPmIds = new Set();
  let lastSeenNotifCount = 0;
  let lastSeenWallPostId = 0;
  let lastMicForceMuteHandledAt = 0;
  let lastMicKickHandledAt = 0;

  function connectRealtime(initialRoomOverride = '', opts = {}) {
    const savedRoom = initialRoomOverride || state.currentRoom?.id || localStorage.getItem(ROOM_KEY) || 'general';
    state.realtimeActive = true;
    lastSeenPmIds = new Set((state.social?.privateMessages || []).map((x) => x.id));
    lastSeenNotifCount = Number(state.social?.unreadNotifCount || 0);
    lastSeenWallPostId = Math.max(0, ...(state.social?.wallPosts || []).map((w) => Number(w?.id) || 0));

    window.AsilRealtime?.start({
      token: state.token,
      user: state.user,
      roomId: savedRoom,
      firebaseWebConfig: state.firebaseWebConfig,
      apiFetch: api,
      isSessionRestore: Boolean(opts?.isSessionRestore),
      callbacks: {
        onBootstrap(data) {
          if (!data) return;
          if (Array.isArray(data.ranks)) state.ranks = mergeSavedRolePermissionsIntoRanks(data.ranks);
          if (data.user) {
            state.user = data.user;
            const canStealthBoot = Boolean(
              state.user && !state.user.isGuest && (state.user.role === 'site_owner' || state.user.isSupremeOwner || hasPerm('stealth'))
            );
            if (canStealthBoot) {
              const savedStealth = readStealthSessionPref(state.user.key);
              const serverStealth = Boolean(state.user.isStealth || state.user.isHidden);
              if (savedStealth === null) {
                saveStealthSessionPref(state.user.key, serverStealth);
              } else if (savedStealth !== serverStealth) {
                state.user = { ...state.user, isStealth: savedStealth, isHidden: savedStealth };
                if (state._pendingStealthTarget !== savedStealth) {
                  applyStealthState(savedStealth, { silent: true });
                }
              }
            }
            cacheUserCustomUiStyles(state.user);
            patchUserInLists(state.user);
            if (state.user && state.token) persistSessionState(state.user, state.token, state.sessionId);
          }
          if (Array.isArray(data.emojis)) state.emojis = data.emojis;
          if (Array.isArray(data.rooms)) {
            state.rooms = data.rooms;
            const nowTs = Date.now();
            const syncedIcons = { ...(state.roomIconsById || {}) };
            for (const rmItem of data.rooms) {
              const rid = String(rmItem?.id || '').trim();
              if (!rid) continue;
              const localAt = lastLocalRoomIconSetAt.get(rid) || 0;
              if (localAt && nowTs - localAt < 15000) continue;
              const srvIcon = String(rmItem?.image_url || rmItem?.iconUrl || '').trim();
              if (srvIcon && srvIcon !== '/assets/rooms/default.svg') {
                syncedIcons[rid] = srvIcon;
              } else if (srvIcon === '/assets/rooms/default.svg' && Object.prototype.hasOwnProperty.call(syncedIcons, rid)) {
                syncedIcons[rid] = '';
              }
            }
            state.roomIconsById = syncedIcons;
          }
          if (Array.isArray(data.onlineUsers)) state.onlineUsers = data.onlineUsers;
          if (Array.isArray(data.persistentMembers)) state.persistentMembers = data.persistentMembers;
          if (Array.isArray(data.news)) state.news = data.news;
          if (Array.isArray(data.giftsCatalog)) state.giftsCatalog = data.giftsCatalog;
          if (Array.isArray(data.framesCatalog)) state.shopItems.frames = data.framesCatalog;
          if (data.settings) applySiteSettings(data.settings, true);
          syncLocalMirror(true);
          updateNotificationBadge(data.unreadNotifCount || 0);
          lastSeenNotifCount = Number(data.unreadNotifCount || 0);
          const pBadge = $('pmBadge');
          if (pBadge && typeof data.unreadPmCount === 'number') {
            pBadge.textContent = String(data.unreadPmCount);
            pBadge.classList.toggle('hidden', data.unreadPmCount === 0);
          }
          if (data.activeMute !== undefined) updateMutedStateUI(data.activeMute || null);
          const roomPayload = data?.roomState || (data?.room ? data : null);
          if (roomPayload) applyRoomJoinPayload(roomPayload);
          else renderRoomUsers();

          setTimeout(() => {
            syncLocalMirror(true);
            updateNewsAndWallRedDots();
            if (state.token && state.user) {
              api('/api/social/state').then((socialRes) => {
                if (!socialRes) return;
                state.social = {
                  ...state.social,
                  ...socialRes,
                  notifications: (Array.isArray(socialRes.notifications) ? socialRes.notifications : []).filter((n) => n && n.category !== 'news')
                };
                updateFriendAndPmBadges();
                updateNewsAndWallRedDots();
              }).catch(() => {});
            }
          }, 0);

          if (!state.deepLinkHandled) {
            state.deepLinkHandled = true;
            const pKey = new URLSearchParams(window.location.search).get('profile');
            if (pKey) {
              const found =
                state.onlineUsers.find((x) => x.key === pKey) ||
                state.persistentMembers.find((x) => x.key === pKey) ||
                { key: pKey, name: 'عضو' };
              openQuickUserModal(found);
            }
          }
        },
        onConnected(boot) {
          const bootRoom = boot?.roomState?.room?.id || boot?.room?.id;
          if (!state.currentRoom?.id || !bootRoom) {
            joinRoomWithPrompt(savedRoom || 'general');
          }
        },
        onRoomJoined(data) {
          if (!data || (!data.room && !data.roomState?.room)) return;
          applyRoomJoinPayload(data);
        },
        onSessionPatch(patch) {
          if (!patch) return;
          const sigOfUser = (u) => !u ? '' : `${u.key}|${u.name}|${u.role}|${u.avatarUrl}|${u.avatarFrame}|${u.nameplateStyle}|${u.nameColor}|${u.nameStyleMode}|${u.nameBgColor}|${u.nameWings}|${u.nameShine}|${u.nameNeonColor}|${u.coins}|${u.quizPoints || 0}|${u.activityPoints}|${Boolean(u.isFrozen)}|${Boolean(u.isStealth || u.isHidden)}`;
          const prevSig = sigOfUser(state.user);
          const nextUser = state.user ? { ...state.user, ...patch } : { ...patch };
          const floor = state._diceCoinsFloor;
          if (floor && Date.now() < floor.expiresAt && patch.coins !== undefined) {
            const srvCoins = Number(nextUser.coins) || 0;
            if (srvCoins >= floor.minCoins || srvCoins !== floor.prevCoins) {
              state._diceCoinsFloor = null;
            } else {
              nextUser.coins = floor.minCoins;
            }
          }
          const quizFloor = state._quizPointsFloor;
          if (quizFloor && Date.now() < quizFloor.expiresAt && patch.quizPoints !== undefined) {
            const srvQPts = Number(nextUser.quizPoints) || 0;
            if (srvQPts <= quizFloor.maxPoints || srvQPts !== quizFloor.prevPoints) {
              state._quizPointsFloor = null;
            } else {
              nextUser.quizPoints = quizFloor.maxPoints;
            }
          }
          state.user = nextUser;
          const nextSig = sigOfUser(state.user);
          patchUserInLists(state.user);
          window.AsilRealtime?.updateUser(state.user);
          if (prevSig === nextSig) return;
          if (state.user && state.token) persistSessionState(state.user, state.token, state.sessionId);
          renderUserIdentity();
          renderRoomUsers();
          renderRoomBanner();
          ensureAdminUiMounted();
        },
        onRoomPermissions(perms) {
          if (!perms) return;
          state.isRoomManager = Boolean(perms.isRoomManager);
          state.canStyleRoom = Boolean(perms.canStyleRoom || perms.isRoomManager);
          renderRoomBanner();
          ensureAdminUiMounted();
        },
        onMessages(msgs, meta) {
          if (!meta || meta.roomId !== state.currentRoom?.id || !Array.isArray(msgs)) return;
          const prevIds = new Set((state.messages || []).map((m) => String(m.id)));
          const clearedMsg = msgs.find((m) => String(m.client_msg_id || '').startsWith('room_cleared:') && !prevIds.has(String(m.id)));
          if (clearedMsg) {
            state.messages = [clearedMsg];
            renderAllMessages();
            return;
          }
          let changed = false;
          if (meta.fromSnapshot) {
            if (!msgs.length) return;
            const snapMap = new Map(msgs.map((m) => [String(m.id), m]));
            const numericIds = msgs.map((m) => Number(m.id)).filter((n) => Number.isFinite(n) && n > 0);
            const minSnapId = numericIds.length ? Math.min(...numericIds) : 0;
            const maxSnapId = numericIds.length ? Math.max(...numericIds) : 0;
            const keep = [];
            for (const oldMsg of state.messages || []) {
              const sid = String(oldMsg.id || '');
              const numId = Number(sid);
              const inWindow = minSnapId > 0 && Number.isFinite(numId) && numId >= minSnapId && numId <= maxSnapId;
              if (sid && inWindow && !snapMap.has(sid)) {
                const domEl = $('chatFeed')?.querySelector(`[data-msg-id="${CSS.escape(sid)}"]`);
                if (domEl) domEl.remove();
                changed = true;
                continue;
              }
              const fresh = snapMap.get(sid);
              if (fresh && JSON.stringify(oldMsg.reactions || {}) !== JSON.stringify(fresh.reactions || {})) {
                const updated = { ...oldMsg, ...fresh };
                keep.push(updated);
                const domEl = $('chatFeed')?.querySelector(`[data-msg-id="${CSS.escape(sid)}"]`);
                if (domEl) {
                  const wasOpen = !domEl.querySelector('.msg-click-action-bar')?.classList.contains('hidden');
                  const newRow = createMessageRowElement(updated);
                  if (wasOpen) newRow.querySelector('.msg-click-action-bar')?.classList.remove('hidden');
                  domEl.replaceWith(newRow);
                }
                changed = true;
              } else {
                keep.push(oldMsg);
              }
            }
            if (changed) state.messages = keep;
          }
          const incomingNew = msgs.filter((m) => !prevIds.has(String(m.id)));
          const isInitialBacklog = prevIds.size === 0 && incomingNew.length > 0;
          state._suppressDiceAnimForBatch = isInitialBacklog;
          try {
            for (const m of incomingNew) {
              appendOrReconcileMessage(m);
              handleIncomingRoomMessageEffects(m, prevIds.size > 0);
            }
          } finally {
            state._suppressDiceAnimForBatch = false;
          }
          if (incomingNew.length || changed) syncLocalMirror();
        },
        onNewMessage(m) {
          if (!m || (m.room_id && m.room_id !== state.currentRoom?.id)) return;
          if (String(m.client_msg_id || '').startsWith('room_cleared:')) {
            state.messages = [m];
            renderAllMessages();
            syncLocalMirror();
            return;
          }
          const exists = (state.messages || []).some((old) => String(old.id) === String(m.id));
          appendOrReconcileMessage(m);
          if (!exists) handleIncomingRoomMessageEffects(m, true);
          syncLocalMirror();
        },
        onRoomCleared(roomId) {
          if (roomId && roomId !== state.currentRoom?.id) return;
          state.messages = [];
          renderAllMessages();
          syncLocalMirror();
        },
        onDeltaMessages(msgs, roomId) {
          if (roomId !== state.currentRoom?.id || !Array.isArray(msgs)) return;
          const prevIds = new Set((state.messages || []).map((m) => String(m.id)));
          const clearedMsg = msgs.find((m) => String(m.client_msg_id || '').startsWith('room_cleared:') && !prevIds.has(String(m.id)));
          if (clearedMsg) {
            state.messages = [clearedMsg];
            renderAllMessages();
            return;
          }
          for (const m of msgs) {
            const isNew = !prevIds.has(String(m.id));
            appendOrReconcileMessage(m);
            if (isNew) handleIncomingRoomMessageEffects(m, true);
          }
          syncLocalMirror();
        },
        onDeletedMessages(ids, roomId) {
          if ((roomId && roomId !== state.currentRoom?.id) || !Array.isArray(ids) || !ids.length) return;
          const delSet = new Set(ids.map((x) => String(x)));
          state.messages = (state.messages || []).filter((m) => !delSet.has(String(m.id)));
          delSet.forEach((id) => {
            const el = $('chatFeed')?.querySelector(`[data-msg-id="${CSS.escape(id)}"]`);
            if (el) el.remove();
          });
          syncLocalMirror();
        },
        onUpdatedMessages(msgs, roomId) {
          if ((roomId && roomId !== state.currentRoom?.id) || !Array.isArray(msgs) || !msgs.length) return;
          let updatedAny = false;
          for (const upd of msgs) {
            const idStr = String(upd?.id || '');
            if (!idStr) continue;
            const idx = (state.messages || []).findIndex((m) => String(m.id) === idStr);
            if (idx !== -1) {
              state.messages[idx] = { ...state.messages[idx], ...upd };
              updatedAny = true;
            }
            const domEl = $('chatFeed')?.querySelector(`[data-msg-id="${CSS.escape(idStr)}"]`);
            if (domEl) {
              const wasOpen = !domEl.querySelector('.msg-click-action-bar')?.classList.contains('hidden');
              const fresh = createMessageRowElement(upd);
              if (wasOpen) fresh.querySelector('.msg-click-action-bar')?.classList.remove('hidden');
              domEl.replaceWith(fresh);
            }
          }
          if (updatedAny) syncLocalMirror();
        },
        onRoomUsers(users) {
          state.roomUsers = users || [];
          renderRoomUsers();
        },
        onRooms(rooms) {
          state.rooms = rooms || [];
          if (state.currentRoom) {
            const fresh = state.rooms.find((r) => r.id === state.currentRoom.id);
            if (fresh) {
              const roomSig = (r) => !r ? '' : `${r.id}|${r.name}|${r.description}|${r.image_url}|${r.iconUrl}|${r.is_frozen}|${r.activity_points}|${r.pinned_message}|${r.welcome_message}|${r.quiz_bot_active}|${r.youtube_video_id}|${r.youtube_is_playing}|${r.bg_theme}|${r.theme}|${getEffectiveRoomWallpaperUrl(r)}|${r.bg_custom}|${r.room_bg_effect}|${r.onlineCount}|${r.updated_at || ''}`;
              const changed = roomSig(state.currentRoom) !== roomSig(fresh);
              state.currentRoom = { ...state.currentRoom, ...fresh };
              state.quizBotState = { active: Boolean(fresh.quiz_bot_active) };
              if (changed) {
                renderRoomBanner({ force: true });
                renderQuizBotRoomBar();
                renderRoomYoutubeBar();
              }
            }
          }
          syncLocalMirror();
        },
        onRoomUpdated(fresh) {
          if (!fresh || !fresh.id) return;
          const idx = (state.rooms || []).findIndex((r) => r.id === fresh.id);
          if (idx !== -1) state.rooms[idx] = { ...state.rooms[idx], ...fresh };
          else state.rooms.push(fresh);
          if (state.currentRoom?.id === fresh.id) {
            state.currentRoom = { ...state.currentRoom, ...fresh };
            state.quizBotState = { active: Boolean(state.currentRoom.quiz_bot_active) };
            renderRoomBanner({ force: true });
            renderQuizBotRoomBar();
            renderRoomYoutubeBar();
          }
          syncLocalMirror();
        },
        onGlobalOnlineUsers(list) {
          state.onlineUsers = list || [];
          for (const ou of state.onlineUsers) patchUserInLists(ou);
          renderRoomUsers();
        },
        onPresenceSnapshot(all) {
          if (!Array.isArray(all)) return;
          state.onlineUsers = all;
          for (const ou of all) patchUserInLists(ou);
          const rid = state.currentRoom?.id;
          if (rid) state.roomUsers = all.filter((u) => u.roomId === rid);
          renderRoomUsers();
        },
        onPersistentMembers(list) {
          state.persistentMembers = list || [];
          renderRoomUsers();
          syncLocalMirror();
        },
        onRoomMics(roomId, slots) {
          if (state.currentRoom?.id === roomId) {
            state.mics = slots || [];
            renderMics();
          }
        },
        onTypingUsers(list, roomId) {
          if (roomId && roomId !== state.currentRoom?.id) return;
          const myKey = state.user?.key;
          state.typingUsers.clear();
          for (const t of list || []) {
            if (!t || !t.key || t.key === myKey) continue;
            state.typingUsers.set(t.key, {
              ...t,
              expiresAt: Date.now() + 4500
            });
          }
          renderTypingAvatarsBar();
        },
        onRanks(ranks) {
          const mergedList = mergeSavedRolePermissionsIntoRanks(Array.isArray(ranks) ? ranks : []);
          const nextSig = mergedList.map((r) => `${r.key}:${r.label}:${r.icon}:${r.image_url}:${r.power}:${r.bg_color}:${r.text_color}:${r.max_assignable_rank}:${r.max_msg_length || ''}:${JSON.stringify(r.permissions || {})}`).join('|');
          if (nextSig && nextSig === state._lastRanksSig && state.ranks.length > 0) return;
          state._lastRanksSig = nextSig;
          state.ranks = mergedList;
          syncLocalMirror();
          renderUserIdentity();
          renderRoomUsers();
          renderAllMessages({ preserveScrollIfReadingUp: true });
          renderRoomBanner();
          syncMessageCharLimitAndCounter();
          ensureAdminUiMounted();
        },
        onAdminSync(payload) {
          if (payload?.kind === 'gemini_error' && payload?.error && state.user?.role === 'site_owner') {
            showToast(`⚠️ خطأ Google Gemini: ${payload.error}`, true);
          }
          window.__asilAdminPanelSync?.(payload);
        },
        onSettings(settings) {
          applySiteSettings(settings);
        },
        onEmojis(emojis) {
          state.emojis = Array.isArray(emojis) ? emojis : [];
          syncLocalMirror();
          if ($('emojiPopover') && !$('emojiPopover').classList.contains('hidden')) {
            renderEmojiPopoverGrid();
          }
        },
        onFramesCatalog(catalog) {
          if (!Array.isArray(catalog)) return;
          const changed = trackFramesCatalogUpdate(catalog);
          state.shopItems.frames = catalog;
          if (changed) {
            renderUserIdentity();
            renderRoomUsers();
            renderAllMessages({ preserveScrollIfReadingUp: true });
          }
          if ($('storeModal') && !$('storeModal').classList.contains('hidden')) {
            renderStoreTab(state.activeStoreTab || 'store');
          }
          if ($('customizeModal') && !$('customizeModal').classList.contains('hidden')) {
            const isGuestUser = !state.user || state.user.isGuest;
            const isOwnerSelf = state.user?.role === 'site_owner';
            const canAddons = !isGuestUser && (isOwnerSelf || hasPerm('use_addons'));
            const canBgEff = canAddons && passesSettingRankThreshold('min_rank_bg_effect', 'member');
            renderCustomizeAddonsGrids(canAddons, canBgEff);
          }
        },
        onGiftsCatalog(catalog) {
          if (!Array.isArray(catalog) || !catalog.length) return;
          state.giftsCatalog = catalog;
        },
        onServerVersion(ver) {
          handleServerVersionMismatch(ver);
        },
        onPrivateMessage(pm) {
          if (!pm) return;
          if (pm.id && lastSeenPmIds.has(pm.id)) return;
          if (pm.id) lastSeenPmIds.add(pm.id);
          const curPms = Array.isArray(state.social?.privateMessages) ? state.social.privateMessages : [];
          if (!pm.id || !curPms.some((x) => x.id === pm.id)) {
            state.social.privateMessages = [pm, ...curPms];
          }
          updateFriendAndPmBadges();
          if (pm.from_key !== state.user?.key && !isUserIgnored(pm.from_key)) {
            playNotificationChime('pm', { dedupKey: pm.id ? `pm:${pm.id}` : undefined });
            showCompactPmAlertCard(pm);
            dispatchWebPush(`✉️ رسالة خاصة من ${pm.from_name}`, pm.content || '');
          }
          if (state.activeSlideDrawer === 'pm' && $('slideSheetDrawer')?.classList.contains('open')) {
            refreshOpenPmDrawerView();
          }
        },
        onNotification(notif) {
          deliverRealtimeNotificationToUi(notif, { showToastAlert: true });
        },
        onSocialState(res) {
          if (!res) return;
          const pms = Array.isArray(res.privateMessages) ? res.privateMessages : [];
          const friends = Array.isArray(res.friends) ? res.friends : state.social.friends;
          const notifs = (Array.isArray(res.notifications) ? res.notifications : state.social.notifications || []).filter((n) => n && n.category !== 'news');
          const wallPosts = Array.isArray(res.wallPosts) ? res.wallPosts : state.social.wallPosts;
          for (const pm of pms) {
            if (pm && pm.id && !lastSeenPmIds.has(pm.id)) {
              lastSeenPmIds.add(pm.id);
              if (pm.from_key !== state.user?.key && Number(pm.is_read) === 0 && !isUserIgnored(pm.from_key)) {
                playNotificationChime('pm', { dedupKey: `pm:${pm.id}` });
                showCompactPmAlertCard(pm);
                dispatchWebPush(`✉️ رسالة خاصة من ${pm.from_name}`, pm.content || '');
              }
            }
          }
          for (const n of notifs) {
            if (n && n.id != null) seenClientNotifIds.add(String(n.id));
          }
          const srvNotifIds = new Set(notifs.map((n) => String(n?.id || '')));
          const extraRecentNotifs = (state.social.notifications || []).filter((n) => {
            if (!n || n.id == null || srvNotifIds.has(String(n.id))) return false;
            const createdMs = typeof n.created_at === 'number' ? n.created_at : Date.parse(String(n.created_at || ''));
            return Number.isFinite(createdMs) && Date.now() - createdMs < 30000;
          });
          const mergedNotifs = [...extraRecentNotifs, ...notifs].slice(0, 50);
          state.social.friends = friends;
          state.social.privateMessages = pms;
          state.social.notifications = mergedNotifs;
          if (Array.isArray(wallPosts)) {
            const maxWallId = Math.max(0, ...wallPosts.map((w) => Number(w?.id) || 0));
            if (lastSeenWallPostId > 0 && maxWallId > lastSeenWallPostId) {
              const newestPost = wallPosts.find((w) => Number(w?.id) === maxWallId);
              if (newestPost && newestPost.author_key !== state.user?.key) {
                playNotificationChime('news_wall', { dedupKey: `wall_post:${maxWallId}` });
              }
            }
            if (maxWallId > lastSeenWallPostId) lastSeenWallPostId = maxWallId;
            state.social.wallPosts = wallPosts;
          }
          updateFriendAndPmBadges();
          const extraUnreadCount = extraRecentNotifs.filter((n) => Number(n.is_read) === 0 || n.is_read === undefined || n.is_read === false).length;
          const unreadNotif = Number(res.unreadNotifCount || 0) + extraUnreadCount;
          if (unreadNotif > lastSeenNotifCount) {
            playNotificationChime('notif');
          }
          lastSeenNotifCount = unreadNotif;
          updateNotificationBadge(unreadNotif);
          if (state.activeSlideDrawer === 'pm' && $('slideSheetDrawer')?.classList.contains('open')) {
            refreshOpenPmDrawerView();
          } else if (state.activeSlideDrawer === 'wall' && $('slideSheetDrawer')?.classList.contains('open')) {
            renderWallFeedInto($('slideSheetBody'));
            markWallSeenNow();
          }
        },
        onNewsUpdated(payload) {
          if (!payload) return;
          if (Array.isArray(payload.news)) state.news = payload.news;
          const actorIsOther =
            (!payload.actorKey || payload.actorKey !== state.user?.key) &&
            payload.latestNews?.author_key !== state.user?.key;
          if (payload.latestNews && actorIsOther) {
            playNotificationChime('news_wall', { dedupKey: `news:${payload.latestNews.id || Date.now()}` });
          }
          const newsModalOpen = Boolean($('newsModal') && !$('newsModal').classList.contains('hidden'));
          if (newsModalOpen) {
            renderNewsFeed();
            markNewsSeenNow();
          } else {
            updateNewsAndWallRedDots();
            if (payload.latestNews && payload.latestNews.author_key !== state.user?.key) {
              showToast(`📰 خبر جديد: ${payload.latestNews.title || (payload.latestNews.content || '').slice(0, 45) || 'أخبار الموقع'}`);
            }
          }
        },
        onWallUpdated(payload) {
          if (!payload) return;
          if (Array.isArray(payload.wallPosts)) {
            state.social.wallPosts = payload.wallPosts;
            const maxW = Math.max(0, ...payload.wallPosts.map((w) => Number(w?.id) || 0));
            if (maxW > lastSeenWallPostId) lastSeenWallPostId = maxW;
          } else if (payload.post) {
            const pid = Number(payload.post.id) || 0;
            if (pid > lastSeenWallPostId) lastSeenWallPostId = pid;
            const exists = (state.social.wallPosts || []).some((x) => Number(x.id) === pid);
            state.social.wallPosts = exists
              ? (state.social.wallPosts || []).map((x) => (Number(x.id) === pid ? payload.post : x))
              : [payload.post, ...(state.social.wallPosts || [])];
          }
          if (payload.actorKey && payload.actorKey !== state.user?.key && (payload.eventType || payload.post)) {
            const pId = payload.post?.id || 'any';
            const evType = payload.eventType || 'post';
            playNotificationChime('news_wall', { dedupKey: `wall_${evType}:${pId}:${Math.floor(Date.now() / 1500)}` });
          }
          if (state.activeSlideDrawer === 'wall' && $('slideSheetDrawer')?.classList.contains('open')) {
            renderWallFeedInto($('slideSheetBody'));
            markWallSeenNow();
          } else {
            updateNewsAndWallRedDots();
          }
        },
        onUnreadPmCount(count) {
          const pBadge = $('pmBadge');
          if (pBadge) {
            pBadge.textContent = String(count || 0);
            pBadge.classList.toggle('hidden', !count);
          }
        },
        onUnreadNotifCount(count) {
          updateNotificationBadge(count);
        },
        onUserState(st) {
          if (!st) return;
          if (st.role && state.user && !state.user.isGuest && st.role !== state.user.role) {
            state.user.role = st.role;
            state.user.level = Number(getRank(st.role)?.power || state.user.level || 2);
            persistSessionState(state.user, state.token);
            patchUserInLists(state.user);
            window.AsilRealtime?.updateUser(state.user);
            renderUserIdentity();
            renderRoomUsers();
            renderAllMessages();
          }
          if ('activeMute' in st) {
            updateMutedStateUI(st.activeMute);
          }
          if (state.user && typeof st.isFrozen === 'boolean' && state.user.isFrozen !== st.isFrozen) {
            state.user.isFrozen = st.isFrozen;
            syncChatComposerLockState();
            showToast(st.isFrozen ? '❄️ تم تجميد حسابك مؤقتاً (قراءة فقط).' : '🔥 تم فك التجميد عن حسابك.', st.isFrozen);
          }
          if (Number(st.micForceMuteAt) > lastMicForceMuteHandledAt) {
            const firstRun = lastMicForceMuteHandledAt === 0;
            lastMicForceMuteHandledAt = Number(st.micForceMuteAt);
            if (!firstRun) {
              state.isSelfMicMuted = Boolean(st.micForceMuted);
              if (state.localStream) {
                state.localStream.getAudioTracks().forEach((t) => {
                  t.enabled = !state.isSelfMicMuted;
                });
              }
              renderMics();
              showToast(st.micForceMuted ? 'تم كتم المايك الخاص بك من الإدارة.' : 'تم فتح المايك الخاص بك.', Boolean(st.micForceMuted));
            }
          }
          if (Number(st.micKickedAt) > lastMicKickHandledAt) {
            const firstRun = lastMicKickHandledAt === 0;
            lastMicKickHandledAt = Number(st.micKickedAt);
            if (!firstRun) {
              stopLocalMicStream();
              closeAllMicPeers();
              showToast(`تم إنزالك من المايك بواسطة ${st.micKickedBy || 'الإدارة'}.`, true);
            }
          }
        },
        onWebRtcSignal(sig) {
          handleWebRtcSignal(sig);
        },
        onBanned(payload) {
          playNotificationChime('sanction', { dedupKey: `sanction_ban:${Math.floor(Date.now() / 2000)}` });
          showBanBlockedScreen(payload || { reason: 'تم حظرك من الشات' });
          logoutUser({ keepBanOverlay: true });
        },
        onKicked({ reason, banned, banType }) {
          playNotificationChime('sanction', { dedupKey: `sanction_kick:${Math.floor(Date.now() / 2000)}` });
          if (banned) {
            showBanBlockedScreen({ reason: reason || 'تم حظرك من الشات', banType });
            logoutUser({ keepBanOverlay: true });
            return;
          }
          showToast(reason || 'تم طردك.', true);
          logoutUser();
        },
        onWarning(w) {
          playNotificationChime('mention');
          showToast(`⚠️ تحذير إداري من ${w.byName || 'الإدارة'}: ${w.reason || 'يرجى الالتزام بقوانين الغرفة'}`, true);
        },
        onGoldRain() {
          playNotificationChime('gift');
          triggerGoldRainAnimation();
        },
        onRoyalEntrance(payload) {
          if (!payload) return;
          triggerOwnerFireEdgeGlow(payload);
          if (Date.now() - (state.lastRoyalEntranceShownAt || 0) > 10000) {
            state.lastRoyalEntranceShownAt = Date.now();
            showCinematicEntrance(payload);
          }
        },
        onGlobalBroadcast(payload) {
          if (!payload || !payload.content) return;
          showGlobalBroadcastPopup(payload);
        },
        onForcedRoomMove(rid) {
          if (rid && rid !== state.currentRoom?.id) joinRoomWithPrompt(rid);
        },
        onMentionAlert(payload) {
          if (payload?.fromKey && payload.fromKey === state.user?.key) return;
          playNotificationChime('mention', { dedupKey: payload?.msgId ? `mention:${payload.msgId}` : undefined });
        },
        onSanctionAlert(payload) {
          const tsBucket = Math.floor((Number(payload?.at) || Date.now()) / 2000);
          playNotificationChime('sanction', { dedupKey: `sanction_evt:${tsBucket}` });
        },
        onQuizWon(payload) {
          if (payload?.roomId && state.currentRoom?.id && payload.roomId !== state.currentRoom.id) return;
          playNotificationChime('quiz_win', { dedupKey: `quiz_win:${payload?.roundSeq || Date.now()}` });
          if (payload?.winnerKey && state.user?.key && payload.winnerKey === state.user.key) {
            const rewardPts = Number(payload?.points) || 0;
            const notifObj = payload?.rewardNotif && typeof payload.rewardNotif === 'object'
              ? payload.rewardNotif
              : (rewardPts > 0
                ? {
                    id: `quiz_win_local:${payload?.roomId || ''}:${payload?.roundSeq || Date.now()}`,
                    target_key: state.user.key,
                    title: '🏆 جائزة مسابقة الشات',
                    body: `مبروك! لقد ربحت ${rewardPts} روبي من مسابقة الشات`,
                    category: 'quiz_reward',
                    is_read: 0,
                    created_at: new Date().toISOString()
                  }
                : null);
            if (notifObj) {
              deliverRealtimeNotificationToUi(notifObj, { showToastAlert: true });
            }
          }
        }
      }
    }).catch((err) => {
      if (err?.status === 403 && err?.banned) {
        showBanBlockedScreen({ reason: err.banReason || err.message, banType: err.banType });
        logoutUser({ keepBanOverlay: true });
      }
    });
  }

  function enterApp(user, token, opts = {}) {
    resetSessionAlertGuard();
    hideBanBlockedScreen();
    updateMutedStateUI(null);
    window.AsilRealtime?.stop({ keepServerPresence: true });
    state.realtimeActive = false;
    state.guestRegisterReturnToChat = false;
    state.returnToCustomizeFromGuestReg = false;
    state.mentionedUserId = null;
    state.mentionedUserName = '';
    state.currentRoom = null;
    state.messages = [];
    state.roomUsers = [];
    state.mics = [];
    const targetInitialRoom = opts?.freshLogin
      ? 'general'
      : (opts?.roomId || localStorage.getItem(ROOM_KEY) || 'general');
    if (opts?.freshLogin) {
      localStorage.setItem(ROOM_KEY, 'general');
    }
    $('authBackToChatBtn')?.classList.add('hidden');
    state.user = user;
    state.token = token;
    if (opts?.sessionId) state.sessionId = String(opts.sessionId);

    const canStealthUser = Boolean(
      user && !user.isGuest && (user.role === 'site_owner' || user.isSupremeOwner || hasPerm('stealth'))
    );
    const savedStealth = canStealthUser ? readStealthSessionPref(user.key) : null;
    if (canStealthUser) {
      if (savedStealth === null) {
        saveStealthSessionPref(user.key, Boolean(user.isStealth || user.isHidden));
      } else if (savedStealth !== Boolean(user.isStealth || user.isHidden)) {
        state.user = { ...user, isStealth: savedStealth, isHidden: savedStealth };
      }
    }

    persistSessionState(state.user, token, state.sessionId);
    ensureChatAppShellMounted();
    $('authView')?.classList.add('hidden');
    $('appView')?.classList.remove('hidden');
    connectRealtime(targetInitialRoom, { isSessionRestore: !opts?.freshLogin });

    const enterSeq = (state._enterAppRunSeq = (state._enterAppRunSeq || 0) + 1);
    const enteredUser = state.user;
    requestAnimationFrame(() => {
      if (state._enterAppRunSeq !== enterSeq || !state.user || state.user.key !== enteredUser?.key) return;
      syncConditionalModerationAndRoomUi();
      ensureStoreUiMounted();
      setTimeout(() => {
        if (state._enterAppRunSeq !== enterSeq || !state.user || state.user.key !== enteredUser?.key) return;
        attachExternalLinksFilterListener();
        attachEmojiSectionNamesListener();
        attachRolePermissionsListener();
        attachQuizExchangeRateListener();
        attachRadioStationsV3Listener();
        attachUserCustomPermissionsListener();
        attachRoomIconsListener();
        attachClientNotificationsFirestoreListener();
        attachRankPromotionBroadcastListener();
        attachRubyGiftBroadcastListener();
        captureAndSyncDeviceTelemetryOnce(state.user).catch(() => {});
      }, 0);
    });

    if (canStealthUser && savedStealth !== null && savedStealth !== Boolean(user.isStealth || user.isHidden)) {
      applyStealthState(savedStealth, { silent: true });
    }
  }

  function logoutUser(opts = {}) {
    const prevToken = state.token;
    if (opts?.explicit) {
      clearStealthSessionPref();
      window.AsilRealtime?.signOutFirebaseAuth?.();
      if (prevToken) {
        try {
          fetch('/api/logout', {
            method: 'POST',
            headers: { Authorization: `Bearer ${prevToken}` },
            keepalive: true
          }).catch(() => {});
        } catch {
          // ignore
        }
      }
    }
    closeMicSlotActionMenu();
    stopMicWaveformLoop();
    stopProfileMusic();
    stopRadioStream();
    stopLocalMicStream();
    closeAllMicPeers();
    clearTimeout(state.typingTimeout);
    state.typingTimeout = null;
    state._lastTypingEmitAt = 0;
    clearTimeout(state.ytSearchTimer);
    state.ytSearchTimer = null;
    clearTimeout(state.chatYtSearchTimer);
    state.chatYtSearchTimer = null;
    clearTimeout(state.cinematicTimer);
    state.cinematicTimer = null;
    clearTimeout(state.ownerModAlertTimer);
    state.ownerModAlertTimer = null;
    if (state.muteTimer) {
      clearInterval(state.muteTimer);
      state.muteTimer = null;
    }
    if (state.diceCooldownTimer) {
      clearInterval(state.diceCooldownTimer);
      state.diceCooldownTimer = null;
    }
    if (_mirrorSaveTimer) {
      clearTimeout(_mirrorSaveTimer);
      _mirrorSaveTimer = null;
    }
    if (roomUsersRafId) {
      cancelAnimationFrame(roomUsersRafId);
      roomUsersRafId = 0;
    }
    state.typingUsers.clear();
    roomUsersDataByKey.clear();
    lastSeenPmIds.clear();
    seenClientNotifIds.clear();
    seenRankPromoEventIds.clear();
    seenRubyGiftEventIds.clear();
    sentProfileLikeNotifKeys.clear();
    displayedIds.clear();
    resetSessionAlertGuard();
    _telemetryCapturedForKey = '';
    _ownerTelemetryCache = { ts: 0, telDocs: [], suiteData: null };
    state.pmDraftByPartner = {};
    _lastTypingBarSig = '';
    _lastEmojiGridSig = '';
    _lastEmojiTabsSig = '';
    _lastIdentityRenderSig = '';
    _lastRoomBannerSig = '';
    _lastAppliedSettingsSig = '';
    lastSettingsVisualSig = '';
    lastMicsRenderSig = '';
    state.olderHistoryLoading = false;
    state.olderHistoryHasMore = false;
    state.olderHistoryLoadedCount = 0;
    state.lastOlderHistoryFetchAt = 0;
    state.oldestHistoryCursorKey = '';
    updateMutedStateUI(null);
    detachExternalLinksFilterListener();
    detachEmojiSectionNamesListener();
    detachRolePermissionsListener();
    detachQuizExchangeRateListener();
    detachRadioStationsV3Listener();
    detachUserCustomPermissionsListener();
    detachRoomIconsListener();
    clearOwnerProfileIntroTimers();
    state.ownerProfileIntro = { enabled: false, mediaUrl: '', updatedAt: 0, loaded: false };
    detachClientNotificationsFirestoreListener();
    detachRankPromotionBroadcastListener();
    detachRubyGiftBroadcastListener();
    teardownAdminUi();
    window.AsilRealtime?.stop({ keepServerPresence: false });
    state.realtimeActive = false;
    state.adminScriptLoadedToken = '';
    state.user = null;
    state.token = '';
    state.sessionId = '';
    state.guestRegisterReturnToChat = false;
    state.returnToCustomizeFromGuestReg = false;
    $('authBackToChatBtn')?.classList.add('hidden');
    if (!opts?.keepBanOverlay) hideBanBlockedScreen();
    clearPersistedSession();
    $('authError')?.classList.add('hidden');
    const loginBtn = $('loginForm')?.querySelector('button[type="submit"]');
    if (loginBtn) {
      loginBtn.disabled = false;
      if (loginBtn.dataset.origHtml) loginBtn.innerHTML = loginBtn.dataset.origHtml;
    }
    teardownStoreUi();
    teardownModerationUi();
    hideGlobalBroadcastPopup();
    teardownChatAppShell();
    document.body.classList.remove('simple-lite-mode', 'hide-quiz-points-ui');
    $('authView')?.classList.remove('hidden');
  }

  function positionEmojiPopover() {
    const pop = $('emojiPopover');
    const bar = $('bottomBar') || document.querySelector('.cody-input-bar');
    if (!pop || !bar) return;
    const rect = bar.getBoundingClientRect();
    const bottomPx = Math.max(58, Math.ceil(window.innerHeight - rect.top) + 8);
    pop.style.bottom = `${bottomPx}px`;
  }

  const VALID_EMOJI_SECTIONS = ['faces', 'hearts', 'arabic_stickers', 'animated', 'custom'];

  function isAnimatedCustomEmojiItem(e) {
    const u = String(e?.image_url || '');
    return Boolean(e?.is_animated) || /\.(gif|webp|apng|svg)(\?|$)/i.test(u) || /^data:image\/(gif|webp|apng|svg\+xml)/i.test(u);
  }

  function resolveOrganizedEmojiCatalog(emojisList = state.emojis, rawLayout = state.settings?.emoji_catalog_layout) {
    const sections = { faces: [], hearts: [], arabic_stickers: [], animated: [], custom: [] };
    const itemByToken = new Map();

    for (const em of EMOJI_CATEGORIES.faces || []) {
      const token = `uni:${em}`;
      itemByToken.set(token, { token, type: 'unicode', value: em, label: em, defaultSec: 'faces' });
    }
    for (const em of EMOJI_CATEGORIES.hearts || []) {
      const token = `uni:${em}`;
      itemByToken.set(token, { token, type: 'unicode', value: em, label: em, defaultSec: 'hearts' });
    }
    for (const st of EMOJI_CATEGORIES.arabic_stickers || []) {
      const token = `ar:${st}`;
      itemByToken.set(token, { token, type: 'arabic_sticker', value: st, label: st, defaultSec: 'arabic_stickers' });
    }
    for (const st of ANIMATED_STICKERS || []) {
      const token = `stk:${st.id}`;
      itemByToken.set(token, { token, type: 'animated_sticker', sticker: st, label: st.label, defaultSec: 'animated' });
    }

    const sortedCustom = (Array.isArray(emojisList) ? emojisList : []).slice().sort((a, b) => {
      const ao = Number.isFinite(Number(a.sort_order)) ? Number(a.sort_order) : Number.MAX_SAFE_INTEGER;
      const bo = Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : Number.MAX_SAFE_INTEGER;
      if (ao !== bo) return ao - bo;
      return Number(b.id) - Number(a.id);
    });
    for (const e of sortedCustom) {
      if (!e?.id || !e?.image_url) continue;
      const token = `custom:${e.id}`;
      const explicitCat = VALID_EMOJI_SECTIONS.includes(String(e.category || '')) ? String(e.category) : '';
      itemByToken.set(token, {
        token,
        type: 'custom',
        emoji: e,
        label: e.code,
        explicitCat,
        defaultSec: explicitCat || 'custom'
      });
    }

    const hasCustomLayout = Boolean(rawLayout && typeof rawLayout === 'object' && !Array.isArray(rawLayout));
    if (hasCustomLayout) {
      const placed = new Set();
      for (const sec of VALID_EMOJI_SECTIONS) {
        const list = Array.isArray(rawLayout[sec]) ? rawLayout[sec] : [];
        for (const tok of list) {
          if (itemByToken.has(tok) && !placed.has(tok)) {
            placed.add(tok);
            sections[sec].push(itemByToken.get(tok));
          }
        }
      }
      for (const item of itemByToken.values()) {
        if (!placed.has(item.token)) {
          placed.add(item.token);
          const targetSec = VALID_EMOJI_SECTIONS.includes(item.defaultSec) ? item.defaultSec : 'custom';
          if (item.type === 'custom') {
            sections[targetSec].unshift(item);
          } else {
            sections[targetSec].push(item);
          }
        }
      }
      return sections;
    }

    for (const item of itemByToken.values()) {
      if (item.type === 'custom') {
        const targetSec = item.explicitCat || 'custom';
        sections[targetSec].push(item);
        if (!item.explicitCat && isAnimatedCustomEmojiItem(item.emoji)) {
          sections.animated.push(item);
        }
      } else {
        sections[item.defaultSec].push(item);
      }
    }
    return sections;
  }

  let _lastEmojiGridSig = '';

  function ensureEmojiGridDelegatedClick(grid) {
    if (!grid || grid.dataset.delegatedBound === '1') return;
    grid.dataset.delegatedBound = '1';
    grid.addEventListener('click', async (e) => {
      const chip = e.target.closest('.sticker-arabic-chip');
      if (chip) {
        const inp = $('messageInput');
        if (inp) {
          inp.value += `${chip.dataset.ins} `;
          inp.focus();
        }
        $('emojiPopover')?.classList.add('hidden');
        return;
      }

      const stkBtn = e.target.closest('.sticker-pick-btn');
      if (stkBtn) {
        if (!state.currentRoom) return;
        const payloadStr = `${stkBtn.dataset.stickerGlyph} ${stkBtn.dataset.stickerLabel}`;
        const clientMsgId = `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        $('emojiPopover')?.classList.add('hidden');
        try {
          const stkPayload = { roomId: state.currentRoom.id, msgType: 'sticker', content: payloadStr, clientMsgId };
          const res = typeof window.AsilRealtime?.sendMessage === 'function'
            ? await window.AsilRealtime.sendMessage(stkPayload)
            : await api('/api/chat/messages', { method: 'POST', body: stkPayload });
          const savedStk = res?.message || res?.msg;
          if (savedStk) appendOrReconcileMessage(savedStk);
        } catch (err) {
          showToast(err.message, true);
        }
        return;
      }

      const pickBtn = e.target.closest('.emoji-pick-btn');
      if (pickBtn) {
        const inp = $('messageInput');
        if (inp) {
          inp.value += `${pickBtn.dataset.ins} `;
          inp.focus();
        }
        if (pickBtn.classList.contains('sticker-gif-pick-btn')) {
          $('emojiPopover')?.classList.add('hidden');
        }
      }
    });
  }

  function renderEmojiPopoverGrid() {
    const grid = $('emojiPopoverGrid');
    if (!grid) return;
    ensureEmojiGridDelegatedClick(grid);
    renderEmojiPopoverTabs();
    positionEmojiPopover();
    const tab = VALID_EMOJI_SECTIONS.includes(state.activeEmojiTab) ? state.activeEmojiTab : 'faces';
    const tabChanged = grid.dataset.lastTab !== tab;
    const emojisSig = (Array.isArray(state.emojis) ? state.emojis : []).map((e) => `${e?.id}:${e?.code}:${e?.category}`).join(',');
    const layoutSig = JSON.stringify(state.settings?.emoji_catalog_layout || '');
    const nextGridSig = `${tab}|${emojisSig}|${layoutSig}`;
    if (nextGridSig === _lastEmojiGridSig && grid.childElementCount > 0) {
      if (tabChanged) {
        grid.scrollTop = 0;
        grid.dataset.lastTab = tab;
      }
      return;
    }
    _lastEmojiGridSig = nextGridSig;

    const catalog = resolveOrganizedEmojiCatalog();
    const items = catalog[tab] || [];

    if (!items.length) {
      grid.innerHTML = `<div class="muted" style="grid-column:1/-1;text-align:center;">${tab === 'custom' ? 'لا توجد ملصقات مخصصة.' : 'لا توجد عناصر في هذا القسم.'}</div>`;
      grid.scrollTop = 0;
      grid.dataset.lastTab = tab;
      return;
    }

    grid.innerHTML = items.map((item) => {
      if (item.type === 'arabic_sticker') {
        return `<button type="button" class="sticker-arabic-chip" data-ins="${escapeHtml(item.value)}">${escapeHtml(item.value)}</button>`;
      }
      if (item.type === 'animated_sticker') {
        const st = item.sticker;
        return `
          <button type="button" class="emoji-pick-btn sticker-pick-btn" data-sticker-id="${escapeHtml(st.id)}" data-sticker-glyph="${escapeHtml(st.glyph)}" data-sticker-label="${escapeHtml(st.label)}" title="${escapeHtml(st.label)}">
            <span class="sticker-anim-float">${st.svg || st.glyph}</span>
          </button>
        `;
      }
      if (item.type === 'custom') {
        const e = item.emoji;
        const isAnim = isAnimatedCustomEmojiItem(e);
        return `
          <button type="button" class="emoji-pick-btn ${isAnim ? 'sticker-gif-pick-btn' : ''}" data-ins="${escapeHtml(e.code)}" title="${escapeHtml(e.code)}">
            <img src="${escapeHtml(e.image_url)}" loading="lazy" decoding="async" alt="${escapeHtml(e.code)}" />
          </button>
        `;
      }
      return `<button type="button" class="emoji-pick-btn" data-ins="${escapeHtml(item.value)}">${escapeHtml(item.value)}</button>`;
    }).join('');
    if (tabChanged) {
      grid.scrollTop = 0;
      grid.dataset.lastTab = tab;
    }
  }

  // ==========================================
  // EVENT WIRING
  // ==========================================
  function revokeBlobUrlSafe(url) {
    if (typeof url === 'string' && url.startsWith('blob:')) {
      try { URL.revokeObjectURL(url); } catch { /* ignore */ }
    }
  }

  function clearPendingProfileMediaPreviews() {
    revokeBlobUrlSafe(state.pendingAvatarDataUrl);
    revokeBlobUrlSafe(state.pendingCoverDataUrl);
    state.pendingAvatarDataUrl = undefined;
    state.pendingCoverDataUrl = undefined;
    state.pendingAvatarBlob = null;
    state.pendingCoverBlob = null;
  }

  async function isGifUploadFile(file) {
    if (window.AsilMediaResizer?.isGifFile) {
      return window.AsilMediaResizer.isGifFile(file);
    }
    if (!file) return false;
    return String(file.type || '').toLowerCase() === 'image/gif' || /\.(gif|apng)$/i.test(file.name || '');
  }

  async function isStrictGifBinary(file) {
    if (!file) return false;
    try {
      if (typeof file.slice === 'function') {
        const buf = await file.slice(0, 6).arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes.length >= 6) {
          const sig = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4], bytes[5]);
          if (sig === 'GIF87a' || sig === 'GIF89a') return true;
        }
      }
    } catch {
      // ignore probe errors
    }
    const mime = String(file.type || '').toLowerCase().split(';')[0].trim();
    return mime === 'image/gif' || /\.gif$/i.test(String(file.name || ''));
  }

  function isValidImageDataUrl(durl) {
    const s = String(durl || '');
    if (s.length < 64) return false;
    const commaIdx = s.indexOf(',');
    if (commaIdx < 16) return false;
    const head = s.slice(0, commaIdx).toLowerCase();
    return /^data:image\/(?:jpeg|jpg|png|webp|gif);base64$/i.test(head) && s.length - commaIdx - 1 > 32;
  }

  function dataUrlToBlobSafe(dataUrl) {
    const s = String(dataUrl || '');
    const commaIdx = s.indexOf(',');
    if (commaIdx < 0) throw new Error('تعذر تحويل الصورة المضغوطة.');
    const head = s.slice(0, commaIdx);
    const b64 = s.slice(commaIdx + 1).replace(/\s+/g, '');
    if (!b64) throw new Error('بيانات الصورة المضغوطة فارغة، يرجى اختيار صورة أخرى.');
    const mimeMatch = head.match(/data:([^;]+);/i);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bin = atob(b64);
    if (!bin.length) throw new Error('بيانات الصورة المضغوطة فارغة، يرجى اختيار صورة أخرى.');
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: mime });
  }

  function canvasExportBlobSafe(canvas, mimeType, quality) {
    return new Promise((resolve, reject) => {
      try {
        if (typeof canvas.toBlob === 'function') {
          canvas.toBlob((blob) => {
            if (blob && blob.size > 0) return resolve(blob);
            try {
              resolve(dataUrlToBlobSafe(canvas.toDataURL(mimeType, quality)));
            } catch (err) {
              reject(err);
            }
          }, mimeType, quality);
        } else {
          resolve(dataUrlToBlobSafe(canvas.toDataURL(mimeType, quality)));
        }
      } catch (err) {
        try {
          resolve(dataUrlToBlobSafe(canvas.toDataURL(mimeType, quality)));
        } catch (fallbackErr) {
          reject(fallbackErr || err);
        }
      }
    });
  }

  function isHeicLikeFile(file) {
    if (!file) return false;
    const t = String(file.type || '').toLowerCase();
    return t === 'image/heic' || t === 'image/heif' || /\.(heic|heif)$/i.test(String(file.name || ''));
  }

  async function decodeHtmlImageForCompression(file) {
    const loadImgSrc = (src, revokeFn) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        if (w <= 0 || h <= 0) {
          try { if (revokeFn) revokeFn(); } catch { /* ignore */ }
          return reject(new Error('EMPTY_IMAGE_DIM'));
        }
        resolve({
          source: img,
          width: w,
          height: h,
          isBitmap: false,
          close: () => {
            try { if (revokeFn) revokeFn(); } catch { /* ignore */ }
            try { img.src = ''; } catch { /* ignore */ }
          }
        });
      };
      img.onerror = () => {
        try { if (revokeFn) revokeFn(); } catch { /* ignore */ }
        reject(new Error(
          isHeicLikeFile(file)
            ? 'صيغة الصورة (HEIC) غير مدعومة في هذا المتصفح، يرجى تحويلها إلى JPG أو PNG.'
            : 'تعذر قراءة الصورة المختارة، يرجى اختيار صورة صالحة (PNG / JPG / WebP / GIF).'
        ));
      };
      img.src = src;
    });

    if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      let objUrl = '';
      try {
        objUrl = URL.createObjectURL(file);
        return await loadImgSrc(objUrl, () => {
          try { URL.revokeObjectURL(objUrl); } catch { /* ignore */ }
        });
      } catch {
        try { if (objUrl) URL.revokeObjectURL(objUrl); } catch { /* ignore */ }
      }
    }

    const dataUrl = await readFileAsDataUrlSafe(file);
    return loadImgSrc(dataUrl, null);
  }

  async function decodeImageForCompression(file, { skipBitmap = false } = {}) {
    if (!skipBitmap && typeof createImageBitmap === 'function') {
      let bitmap = null;
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch {
        try {
          bitmap = await createImageBitmap(file);
        } catch {
          bitmap = null;
        }
      }
      if (bitmap && bitmap.width > 0 && bitmap.height > 0) {
        return {
          source: bitmap,
          width: bitmap.width,
          height: bitmap.height,
          isBitmap: true,
          close: () => {
            try {
              if (typeof bitmap.close === 'function') bitmap.close();
            } catch {
              // ignore close errors
            }
          }
        };
      }
      if (bitmap && typeof bitmap.close === 'function') {
        try { bitmap.close(); } catch { /* ignore */ }
      }
    }
    return decodeHtmlImageForCompression(file);
  }

  function safeCanvasToDataUrl(canvas, mimeType, quality) {
    try {
      const out = quality !== undefined ? canvas.toDataURL(mimeType, quality) : canvas.toDataURL(mimeType);
      if (isValidImageDataUrl(out)) return out;
    } catch {
      // ignore encoder failure
    }
    return '';
  }

  function hasAlphaPixelsOnCanvas(ctx, w, h) {
    try {
      const data = ctx.getImageData(0, 0, w, h).data;
      for (let i = 3; i < data.length; i += 16) {
        if (data[i] < 245) return true;
      }
    } catch {
      // ignore tainted canvas
    }
    return false;
  }

  function readFileAsDataUrlSafe(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة بيانات الصورة من الجهاز.'));
      reader.readAsDataURL(file);
    });
  }

  function estimateDataUrlByteLen(durl) {
    if (!isValidImageDataUrl(durl)) return Number.MAX_SAFE_INTEGER;
    const idx = durl.indexOf(',');
    return Math.floor(((durl.length - idx - 1) * 3) / 4);
  }

  async function compressImageViaCanvas(file, preset = 'chat_image', _retryWithHtmlImg = false) {
    const GIF_MAX_BYTES = 150 * 1024;
    const isGif = await isStrictGifBinary(file);
    if (isGif) {
      if ((Number(file.size) || 0) >= GIF_MAX_BYTES) {
        throw new Error('حجم الصورة المتحركة (GIF) يجب أن يكون أقل من 150 كيلوبايت للحفاظ على حركتها وسرعة رفعها.');
      }
      const gifName = /\.gif$/i.test(String(file.name || '')) ? file.name : `anim_${Date.now()}.gif`;
      const dataUrl = await readFileAsDataUrlSafe(file);
      if (!dataUrl || !dataUrl.startsWith('data:')) {
        throw new Error('تعذر تحويل الصورة المتحركة (GIF) للرفع.');
      }
      let outGif = file;
      if (typeof File === 'function' && (String(file.type || '').toLowerCase() !== 'image/gif' || !/\.gif$/i.test(String(file.name || '')))) {
        try { outGif = new File([file], gifName, { type: 'image/gif', lastModified: Date.now() }); } catch { outGif = file; }
      }
      return {
        file: outGif,
        blob: outGif,
        dataUrl,
        fileName: outGif.name || gifName,
        mimeType: 'image/gif',
        isGif: true,
        isAnimated: true,
        sizeBytes: outGif.size || file.size || 0
      };
    }

    const SQUARE_PNG_PRESETS = new Set(['logo', 'frame', 'avatar', 'bot_avatar', 'room_icon', 'rank_icon', 'emoji']);
    const isSquareAsset = SQUARE_PNG_PRESETS.has(preset);
    const TARGET_MAX_BYTES = 65 * 1024;
    const maxDim = isSquareAsset ? 180 : 650;

    const decoded = await decodeImageForCompression(file, { skipBitmap: _retryWithHtmlImg });
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      decoded.close();
      throw new Error('المتصفح لا يدعم ضغط الصور حالياً.');
    }

    const baseName = String(file.name || preset)
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_')
      .slice(0, 36) || preset;

    const buildReturn = (dataUrl, mimeType, ext, width, height) => {
      const actualMimeMatch = String(dataUrl || '').match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
      const actualMime = actualMimeMatch ? actualMimeMatch[1].toLowerCase() : mimeType;
      const actualExt = actualMime === 'image/png' ? 'png' : (actualMime === 'image/webp' ? 'webp' : (ext || 'jpg'));
      const outName = `${baseName}.${actualExt}`;
      const blob = dataUrlToBlobSafe(dataUrl);
      let outFile = blob;
      if (typeof File === 'function') {
        try { outFile = new File([blob], outName, { type: actualMime, lastModified: Date.now() }); } catch { outFile = blob; }
      }
      return {
        file: outFile,
        blob,
        dataUrl,
        fileName: outName,
        mimeType: actualMime,
        isGif: false,
        isAnimated: false,
        width,
        height,
        sizeBytes: blob.size || estimateDataUrlByteLen(dataUrl)
      };
    };

    try {
      if (isSquareAsset) {
        const initRatio = Math.min(1, maxDim / decoded.width, maxDim / decoded.height);
        const initW = Math.max(1, Math.round(decoded.width * initRatio));
        const initH = Math.max(1, Math.round(decoded.height * initRatio));
        canvas.width = initW;
        canvas.height = initH;
        ctx.clearRect(0, 0, initW, initH);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decoded.source, 0, 0, initW, initH);

        const isAlphaSource = hasAlphaPixelsOnCanvas(ctx, initW, initH);

        let bestPng = null;
        if (isAlphaSource) {
          const pngScales = [1, 0.82, 0.66, 0.50];
          for (let si = 0; si < pngScales.length; si += 1) {
            const cap = Math.max(48, Math.round(maxDim * pngScales[si]));
            const ratio = Math.min(1, cap / decoded.width, cap / decoded.height);
            const w = Math.max(1, Math.round(decoded.width * ratio));
            const h = Math.max(1, Math.round(decoded.height * ratio));
            if (canvas.width !== w || canvas.height !== h || si > 0) {
              canvas.width = w;
              canvas.height = h;
              ctx.clearRect(0, 0, w, h);
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(decoded.source, 0, 0, w, h);
            }
            const pngUrl = safeCanvasToDataUrl(canvas, 'image/png');
            const pngBytes = estimateDataUrlByteLen(pngUrl);
            if (pngUrl && (!bestPng || pngBytes < bestPng.bytes)) {
              bestPng = { dataUrl: pngUrl, bytes: pngBytes, width: w, height: h };
            }
            if (pngUrl && pngBytes < TARGET_MAX_BYTES) {
              return buildReturn(pngUrl, 'image/png', 'png', w, h);
            }
          }
          if (bestPng) {
            return buildReturn(bestPng.dataUrl, 'image/png', 'png', bestPng.width, bestPng.height);
          }
        }

        const jpgScales = [1, 0.80, 0.62];
        const jpgQualities = [0.76, 0.60, 0.44];
        let bestJpg = null;
        for (let si = 0; si < jpgScales.length; si += 1) {
          const cap = Math.max(72, Math.round(maxDim * jpgScales[si]));
          const ratio = Math.min(1, cap / decoded.width, cap / decoded.height);
          const w = Math.max(1, Math.round(decoded.width * ratio));
          const h = Math.max(1, Math.round(decoded.height * ratio));
          canvas.width = w;
          canvas.height = h;
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(decoded.source, 0, 0, w, h);

          for (let qi = 0; qi < jpgQualities.length; qi += 1) {
            const jpgUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', jpgQualities[qi])
              || safeCanvasToDataUrl(canvas, 'image/webp', jpgQualities[qi]);
            const jpgBytes = estimateDataUrlByteLen(jpgUrl);
            if (jpgUrl && (!bestJpg || jpgBytes < bestJpg.bytes)) {
              bestJpg = { dataUrl: jpgUrl, bytes: jpgBytes, width: w, height: h };
            }
            if (jpgUrl && jpgBytes < TARGET_MAX_BYTES) {
              return buildReturn(jpgUrl, 'image/jpeg', 'jpg', w, h);
            }
          }
        }
        if (bestJpg) return buildReturn(bestJpg.dataUrl, 'image/jpeg', 'jpg', bestJpg.width, bestJpg.height);
        const fallbackPng = safeCanvasToDataUrl(canvas, 'image/png');
        if (fallbackPng) return buildReturn(fallbackPng, 'image/png', 'png', canvas.width, canvas.height);
        if (bestPng) return buildReturn(bestPng.dataUrl, 'image/png', 'png', bestPng.width, bestPng.height);
        throw new Error('تعذر ضغط الصورة بالحجم المطلوب.');
      }

      // News/Wall, Room Wallpaper, Cover, Chat Image: max width 650px preserving aspect ratio, JPEG -> < 65KB
      const widthScales = [1, 0.80, 0.62, 0.46];
      const qualities = [0.72, 0.56, 0.42, 0.30];
      let best = null;

      for (let si = 0; si < widthScales.length; si += 1) {
        const capW = Math.max(220, Math.round(maxDim * widthScales[si]));
        const ratio = Math.min(1, capW / decoded.width);
        const w = Math.max(1, Math.round(decoded.width * ratio));
        const h = Math.max(1, Math.round(decoded.height * ratio));
        canvas.width = w;
        canvas.height = h;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decoded.source, 0, 0, w, h);

        for (let qi = 0; qi < qualities.length; qi += 1) {
          const jUrl = safeCanvasToDataUrl(canvas, 'image/jpeg', qualities[qi])
            || safeCanvasToDataUrl(canvas, 'image/webp', qualities[qi]);
          const jBytes = estimateDataUrlByteLen(jUrl);
          if (jUrl && (!best || jBytes < best.bytes)) {
            best = { dataUrl: jUrl, bytes: jBytes, width: w, height: h };
          }
          if (jUrl && jBytes < TARGET_MAX_BYTES) {
            return buildReturn(jUrl, 'image/jpeg', 'jpg', w, h);
          }
        }
      }

      if (best && best.dataUrl) {
        return buildReturn(best.dataUrl, 'image/jpeg', 'jpg', best.width, best.height);
      }
      const fallbackWidePng = safeCanvasToDataUrl(canvas, 'image/png');
      if (fallbackWidePng) {
        return buildReturn(fallbackWidePng, 'image/png', 'png', canvas.width, canvas.height);
      }
      throw new Error('تعذر ضغط الصورة بالحجم المناسب.');
    } catch (drawErr) {
      if (decoded.isBitmap && !_retryWithHtmlImg) {
        decoded.close();
        try { canvas.width = 0; canvas.height = 0; } catch { /* ignore */ }
        return compressImageViaCanvas(file, preset, true);
      }
      throw drawErr;
    } finally {
      try { canvas.width = 0; canvas.height = 0; } catch { /* ignore */ }
      decoded.close();
    }
  }

  async function processAppImageFile(file, preset = 'chat_image') {
    if (!file) throw new Error('لم يتم اختيار صورة.');
    if ((Number(file.size) || 0) > 25 * 1024 * 1024) {
      throw new Error('حجم الصورة الأصلية يتجاوز الحد الأقصى المسموح (25 ميجابايت). يرجى اختيار صورة أصغر.');
    }
    const canvasPresets = new Set([
      'avatar', 'bot_avatar', 'logo', 'frame', 'room_icon', 'rank_icon',
      'cover', 'wallpaper', 'chat_image', 'news', 'emoji'
    ]);
    if (canvasPresets.has(preset)) {
      return compressImageViaCanvas(file, preset);
    }
    if (window.AsilMediaResizer?.processImage) {
      return window.AsilMediaResizer.processImage(file, preset);
    }
    const isGif = await isStrictGifBinary(file);
    const gifCap = 150 * 1024;
    if (isGif && file.size >= gifCap) {
      throw new Error('حجم الصورة المتحركة يجب أن يكون أقل من 150 كيلوبايت.');
    }
    const dataUrl = await readFileAsDataUrlSafe(file);
    return { file, blob: file, dataUrl, isGif, mimeType: file.type || '', sizeBytes: file.size || 0 };
  }

  function closeChatPlusMenu() {
    $('chatPlusPopover')?.classList.add('hidden');
    $('chatPlusMenuBtn')?.classList.remove('is-open');
    $('chatPlusMenuBtn')?.setAttribute('aria-expanded', 'false');
  }

  function closeChatYoutubePopover() {
    $('chatYtSearchPopover')?.classList.add('hidden');
  }

  let chatShellBound = false;
  let _chatFeedScrollRaf = 0;
  let _resizeRaf = 0;

  function teardownChatAppShell() {
    chatShellBound = false;
    stopMicWaveformLoop();
    stopProfileMusic();
    stopRadioStream();
    detachWallPostsFirestoreListener();
    detachRoomGoldenDiceListener();
    detachExternalLinksFilterListener();
    detachEmojiSectionNamesListener();
    detachRolePermissionsListener();
    detachQuizExchangeRateListener();
    detachRadioStationsV3Listener();
    detachUserCustomPermissionsListener();
    detachRoomIconsListener();
    detachClientNotificationsFirestoreListener();
    detachRankPromotionBroadcastListener();
    detachRubyGiftBroadcastListener();
    seenClientNotifIds.clear();
    seenRankPromoEventIds.clear();
    seenRubyGiftEventIds.clear();
    sentProfileLikeNotifKeys.clear();
    _telemetryCapturedForKey = '';
    _ownerTelemetryCache = { ts: 0, telDocs: [], suiteData: null };
    state.pmDraftByPartner = {};
    clearAllDiceTimers();
    state._diceCoinsFloor = null;
    if (state.diceCooldownTimer) {
      clearInterval(state.diceCooldownTimer);
      state.diceCooldownTimer = null;
    }
    if (state.muteTimer) {
      clearInterval(state.muteTimer);
      state.muteTimer = null;
    }
    if (state.typingTimeout) {
      clearTimeout(state.typingTimeout);
      state.typingTimeout = null;
    }
    if (state.ytSearchTimer) {
      clearTimeout(state.ytSearchTimer);
      state.ytSearchTimer = null;
    }
    if (state.chatYtSearchTimer) {
      clearTimeout(state.chatYtSearchTimer);
      state.chatYtSearchTimer = null;
    }
    if (state.cinematicTimer) {
      clearTimeout(state.cinematicTimer);
      state.cinematicTimer = null;
    }
    if (state.ownerModAlertTimer) {
      clearTimeout(state.ownerModAlertTimer);
      state.ownerModAlertTimer = null;
    }
    if (_chatFeedScrollRaf) {
      cancelAnimationFrame(_chatFeedScrollRaf);
      _chatFeedScrollRaf = 0;
    }
    if (roomUsersRafId) {
      cancelAnimationFrame(roomUsersRafId);
      roomUsersRafId = 0;
    }
    _lastTypingBarSig = '';
    _lastEmojiGridSig = '';
    _lastEmojiTabsSig = '';
    _lastIdentityRenderSig = '';
    _lastRoomBannerSig = '';
    _lastAppliedSettingsSig = '';
    lastSettingsVisualSig = '';
    lastMicsRenderSig = '';
    resetRoomUsersInfiniteScroll({ resetSearch: true, scrollTop: true });
    drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
    drawerOnlineSearchQuery = '';
    drawerOnlineCachedMembers = [];
    state.olderHistoryLoading = false;
    state.olderHistoryHasMore = false;
    state.olderHistoryLoadedCount = 0;
    state.lastOlderHistoryFetchAt = 0;
    state.oldestHistoryCursorKey = '';
    state.micsCollapsed = true;
    const mount = $('chatAppMountPoint');
    if (mount) mount.innerHTML = '';
  }

  function ensureChatAppShellMounted() {
    if (!state.token || !state.user) return false;
    const mount = $('chatAppMountPoint');
    if (!mount) return false;
    mount.setAttribute('dir', 'rtl');
    if ($('appView')) {
      $('appView').setAttribute('dir', 'rtl');
      if (!chatShellBound) bindChatShellEvents();
      return true;
    }

    mount.innerHTML = `
      <div id="appView" dir="rtl" class="app-view hidden">
        <header id="topBar" class="cody-topbar">
          <div class="topbar-right">
            <div class="profile-trigger-wrap">
              <button type="button" id="profileMenuBtn" class="avatar-btn" title="ملفي وحسابي" aria-label="ملفي وحسابي">
                <span id="topAvatarWrap" class="avatar-wrap frame-none">
                  <span class="avatar-core-circle">
                    <img id="topAvatarImg" class="hidden" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="صورتك" />
                    <span id="topAvatarLetter">ع</span>
                  </span>
                </span>
                <span class="online-dot"></span>
              </button>
              <div id="profileDropdown" class="profile-dropdown hidden">
                <div class="dropdown-header drop-dark-header">
                  <div class="drop-header-top-row">
                    <div class="drop-header-avatar-box">
                      <span id="dropHeaderAvatarWrap" class="avatar-wrap frame-none">
                        <span class="avatar-core-circle">
                          <img id="dropHeaderAvatarImg" class="hidden" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="صورتك" />
                          <span id="dropHeaderAvatarLetter">ع</span>
                        </span>
                      </span>
                    </div>
                    <div class="drop-header-meta">
                      <strong id="dropUserName">عضو</strong>
                      <span id="dropUserRole">عضو</span>
                    </div>
                    <button type="button" id="dropQuickStatusToggleBtn" class="drop-quick-status-btn" title="تبديل الحالة (متصل / مشغول / خامل)" aria-label="تبديل الحالة السريعة">
                      <span class="drop-quick-status-dot" style="background:#22c55e;"></span>
                    </button>
                  </div>
                </div>
                <div class="drop-white-list">
                  <button type="button" id="dropGuestRegisterBtn" class="drop-item drop-guest-reg-btn hidden">
                    <span class="drop-item-main"><i class="fa-solid fa-user-plus" style="color:#16a34a;"></i><span>تسجيل عضوية دائمة</span></span>
                  </button>
                  <button type="button" id="dropLevelInfoBtn" class="drop-item">
                    <span class="drop-item-main"><i class="fa-solid fa-chart-line" style="color:#0284c7;"></i><span>معلومات المستوى</span></span>
                  </button>
                  <button type="button" id="dropRubyWalletBtn" class="drop-item">
                    <span class="drop-item-main"><i class="fa-solid fa-wallet" style="color:#f43f5e;"></i><span>محفظة</span></span>
                  </button>
                  <button type="button" id="dropDailyLuckyBoxBtn" class="drop-item hidden">
                    <span class="drop-item-main"><span aria-hidden="true">🎁</span><span>صندوق الحظ اليومي</span></span>
                    <span id="dropDailyLuckyBoxBadge" class="drop-state-pill is-on">+100 💎</span>
                  </button>
                  <button type="button" id="dropProfileBtn" class="drop-item">
                    <span class="drop-item-main"><i class="fa-solid fa-user-pen" style="color:#2563eb;"></i><span>تحرير الملف الشخصي</span></span>
                  </button>
                  <button type="button" id="dropToggleQuizPointsBtn" class="drop-item">
                    <span class="drop-item-main"><i class="fa-solid fa-trophy" style="color:#f59e0b;"></i><span>تبديل نقاط المسابقة</span></span>
                    <span id="dropQuizPointsBadge" class="drop-state-pill is-on">0 🏆</span>
                  </button>
                  <button type="button" id="dropSimpleModeBtn" class="drop-item" role="switch" aria-checked="false">
                    <span class="drop-item-main"><i class="fa-solid fa-bolt" style="color:#10b981;"></i><span>الوضع البسيط</span></span>
                    <span id="dropSimpleModeSwitch" class="drop-toggle-switch" aria-hidden="true"><span class="drop-toggle-thumb"></span></span>
                  </button>
                  <div class="drop-divider" role="separator"></div>
                  <button type="button" id="dropLeaveRoomBtn" class="drop-item">
                    <span class="drop-item-main"><i class="fa-solid fa-door-open" style="color:#64748b;"></i><span>غادر الغرفة</span></span>
                  </button>
                  <button type="button" id="dropLogoutBtn" class="drop-item danger">
                    <span class="drop-item-main"><i class="fa-solid fa-right-from-bracket"></i><span>خروج</span></span>
                  </button>
                </div>
              </div>
            </div>
            <button type="button" id="goldRichBtn" class="top-icon-btn gold-tint" title="الأثرياء" aria-label="الأثرياء">
              <i class="fa-solid fa-coins ti-ico"></i>
              <span class="ti-lbl">الأثرياء</span>
            </button>
            <button type="button" id="goldVipsBtn" class="top-icon-btn gold-tint" title="الكبار" aria-label="الكبار">
              <i class="fa-solid fa-crown ti-ico"></i>
              <span class="ti-lbl">الكبار</span>
            </button>
            <div id="roomThemeSwitcherWrap" class="room-theme-switcher-wrap">
              <button type="button" id="roomThemeSwitcherBtn" class="top-icon-btn room-theme-trigger-btn" title="مبدّل الألوان والسمات" aria-label="الألوان والسمات" aria-expanded="false">
                <span class="ti-ico room-theme-emoji" aria-hidden="true">🎨</span>
                <span class="ti-lbl">السمات</span>
              </button>
              <div id="roomThemePopover" class="room-theme-popover hidden" role="menu" aria-label="مبدّل الألوان والسمات">
                <div class="room-theme-pop-head">
                  <span>🎨 الألوان والسمات</span>
                  <button type="button" id="roomThemeCloseBtn" class="room-theme-close-btn" aria-label="إغلاق">✕</button>
                </div>
                <div class="room-theme-presets-grid">
                  <button type="button" class="room-theme-preset-btn" data-user-theme="dark">
                    <span class="rt-swatch" style="background:linear-gradient(135deg,#0b1120,#1e293b);"></span>
                    <span>ليلي</span>
                  </button>
                  <button type="button" class="room-theme-preset-btn" data-user-theme="light">
                    <span class="rt-swatch" style="background:linear-gradient(135deg,#ffffff,#cbd5e1);"></span>
                    <span>نهاري</span>
                  </button>
                  <button type="button" class="room-theme-preset-btn" data-user-theme="blue">
                    <span class="rt-swatch" style="background:linear-gradient(135deg,#0c2444,#2563eb);"></span>
                    <span>أزرق</span>
                  </button>
                  <button type="button" class="room-theme-preset-btn" data-user-theme="green">
                    <span class="rt-swatch" style="background:linear-gradient(135deg,#062c22,#059669);"></span>
                    <span>أخضر</span>
                  </button>
                  <button type="button" class="room-theme-preset-btn" data-user-theme="purple">
                    <span class="rt-swatch" style="background:linear-gradient(135deg,#241242,#7c3aed);"></span>
                    <span>بنفسجي</span>
                  </button>
                </div>
                <div class="room-theme-picker-row">
                  <label for="roomThemeColorPicker" class="room-theme-picker-label">
                    <span>🎨 منتقي ألوان حر</span>
                    <small id="roomThemeContrastHint">تباين تلقائي ذكي</small>
                  </label>
                  <input type="color" id="roomThemeColorPicker" class="room-theme-color-input" value="#1e293b" title="اختر أي لون للغرفة" />
                </div>
                <div class="room-theme-pop-footer">
                  <button type="button" id="roomThemeResetBtn" class="room-theme-reset-btn">↺ إعادة الافتراضي</button>
                </div>
              </div>
            </div>
          </div>
          <div class="topbar-spacer"></div>
          <div class="topbar-left">
            <button type="button" id="topPmBtn" class="top-icon-btn badge-host" title="الرسائل الخاصة" aria-label="رسالة">
              <i class="fa-solid fa-envelope ti-ico"></i>
              <span class="ti-lbl">رسالة</span>
              <span id="pmBadge" class="badge-count hidden">0</span>
            </button>
            <button type="button" id="topFriendsBtn" class="top-icon-btn badge-host" title="الأصدقاء" aria-label="الأصدقاء">
              <i class="fa-solid fa-user-group ti-ico"></i>
              <span class="ti-lbl">الأصدقاء</span>
              <span id="friendBadge" class="badge-count hidden">0</span>
            </button>
            <button type="button" id="topNotifBtn" class="top-icon-btn badge-host" title="الإشعارات" aria-label="إشعار">
              <i class="fa-solid fa-bell ti-ico"></i>
              <span class="ti-lbl">إشعار</span>
              <span id="notifBadge" class="badge-count hidden">0</span>
            </button>
            <button type="button" id="menuDrawerBtn" class="top-icon-btn menu-icon-btn badge-host" title="القائمة الرئيسية" aria-label="القائمة">
              <i class="fa-solid fa-bars ti-ico"></i>
              <span class="ti-lbl">القائمة</span>
              <span id="drawerMenuRedDot" class="topbar-red-dot hidden"></span>
            </button>
          </div>
        </header>

        <div id="roomTopicSubbar" class="room-topic-subbar">
          <div class="subbar-start-group">
            <div id="topRoomChip" class="top-room-chip">
              <button type="button" id="topRoomNameBtn" class="top-room-name-btn" title="تبديل الغرفة">
                <span id="topRoomIconWrap" class="top-room-icon-wrap"><i class="fa-solid fa-door-open"></i></span>
                <span id="topRoomNameLabel">الغرفة العامة</span>
              </button>
            </div>
            <button type="button" id="subbarMicsToggleBtn" class="subbar-mics-toggle-btn" title="إظهار / إخفاء المايكات" aria-label="المايكات" aria-expanded="false">
              <i class="fa-solid fa-microphone"></i>
              <span>المايكات</span>
            </button>
          </div>
          <div id="topicBannerBar" class="topic-banner-bar">
            <div class="topic-banner-content">
              <i class="fa-solid fa-bullhorn topic-warn-ico"></i>
              <span id="topicBannerText" class="topic-text-val"></span>
            </div>
            <button type="button" id="closeTopicBannerBtn" class="topic-close-btn" title="إخفاء" aria-label="إخفاء"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>

        <section id="micsAndRoomStrip" class="mics-and-room-strip is-mics-collapsed">
          <div id="micsCollapsibleWrap" class="hidden">
            <div class="mics-bar-row">
              <div id="micSlotsContainer" class="mic-slots-row"></div>
              <div id="micSelfFloating" class="mic-self-floating hidden">
                <button type="button" id="toggleSelfMicMuteBtn" class="mic-float-btn" title="كتم / فتح المايك" aria-label="كتم المايك">
                  <i class="fa-solid fa-microphone"></i>
                </button>
                <button type="button" id="leaveMicBtn" class="mic-float-btn danger" title="نزول من المايك" aria-label="نزول من المايك">
                  <i class="fa-solid fa-phone-slash"></i>
                </button>
              </div>
            </div>
            <div class="listener-audio-ctrl-bar">
              <button type="button" id="listenerMuteMicsBtn" class="listener-audio-btn" title="كتم أو فتح صوت المايكات على جهازك">
                <i class="fa-solid fa-headphones"></i> <span>صوت المايكات: مفتوح</span>
              </button>
              <button type="button" id="listenerMuteYtBtn" class="listener-audio-btn yt-btn" title="كتم أو فتح صوت اليوتيوب على جهازك">
                <i class="fa-brands fa-youtube"></i> <span>صوت اليوتيوب: مفتوح</span>
              </button>
            </div>
            <div id="micMiniYoutubeBar" class="mic-mini-yt-bar hidden">
              <div class="mini-yt-eq"><span></span><span></span><span></span></div>
              <span id="micMiniYtTitle" class="mini-yt-title">يوتيوب الغرفة</span>
              <div class="mini-yt-actions">
                <button type="button" id="micMiniYtPlayPauseBtn" class="mini-yt-btn" title="تشغيل / إيقاف مؤقت"><i class="fa-solid fa-pause"></i></button>
                <button type="button" id="micMiniYtStopBtn" class="mini-yt-btn danger" title="إيقاف البث"><i class="fa-solid fa-stop"></i></button>
              </div>
            </div>
          </div>

          <div class="mics-blue-divider">
            <span class="blue-divider-line"></span>
            <div class="blue-divider-btns">
              <button type="button" id="toggleMicsCollapseBtn" class="divider-circle-btn" title="إظهار / إخفاء المايكات" aria-label="إظهار أو إخفاء المايكات" aria-expanded="false"><i class="fa-solid fa-chevron-down"></i></button>
              <button type="button" id="micsAndYtSettingsBtn" class="divider-circle-btn" title="بطاقة الغرفة" aria-label="بطاقة الغرفة"><i class="fa-solid fa-circle-info"></i></button>
            </div>
            <span class="blue-divider-line"></span>
          </div>

          <div id="roomBannerCard" class="room-banner-card hidden">
            <img id="roomBannerImg" class="room-banner-thumb" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="صورة الغرفة" />
            <div class="room-banner-info">
              <div class="room-banner-title-row">
                <strong id="roomBannerName">الغرفة</strong>
                <span id="roomActivityBadge" class="room-activity-pill"><i class="fa-solid fa-fire"></i> 0 تفاعل</span>
              </div>
              <div id="roomBannerDesc" class="room-banner-desc"></div>
            </div>
            <button type="button" id="switchRoomsBtn" class="mini-ctrl-btn" title="تبديل الغرفة"><i class="fa-solid fa-door-open"></i> الغرف</button>
            <button type="button" id="toggleNightAtmosBtn" class="mini-ctrl-btn" title="تبديل الوضع الليلي والنهاري"><i class="fa-solid fa-moon"></i> ليلي</button>
            <button type="button" id="toggleYoutubeBarBtn" class="mini-ctrl-btn hidden" title="يوتيوب الغرفة"><i class="fa-brands fa-youtube"></i> يوتيوب</button>
          </div>

          <div id="roomYoutubeBar" class="room-yt-bar hidden">
            <div class="yt-bar-head">
              <span id="ytNowPlayingLabel"><i class="fa-brands fa-youtube" style="color:#ef4444"></i> بحث وتشغيل يوتيوب (لحامل المايك)</span>
              <div class="yt-bar-controls">
                <button type="button" id="ytMuteLocalBtn" class="yt-mini-btn"><i class="fa-solid fa-volume-high"></i></button>
                <button type="button" id="ytCloseViewBtn" class="yt-mini-btn" title="إغلاق لوحة البحث"><i class="fa-solid fa-xmark"></i></button>
              </div>
            </div>
            <div class="yt-manager-wrap">
              <form id="ytManagerForm" class="yt-manager-form" onsubmit="return false;">
                <input type="text" id="ytSearchInput" placeholder="اكتب اسم الأغنية أو المقطع للبحث..." autocomplete="off" />
                <button type="button" id="ytSearchBtn" class="yt-mini-btn"><i class="fa-solid fa-magnifying-glass"></i> بحث</button>
                <button type="button" id="ytStopBtn" class="yt-mini-btn danger"><i class="fa-solid fa-stop"></i> إيقاف</button>
              </form>
              <div id="ytSearchResults" class="yt-search-results hidden"></div>
            </div>
            <div id="ytPlayerContainer" class="yt-player-wrap hidden">
              <button type="button" id="ytCompactCloseBtn" class="yt-compact-close-btn" title="إغلاق المشغل"><i class="fa-solid fa-xmark"></i></button>
              <iframe id="ytIframe" src="about:blank" title="YouTube Player" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
            </div>
          </div>
        </section>

        <main class="chat-workspace-body">
          <section id="chatStage" class="chat-stage">
            <div id="nightStarsLayer" class="night-stars-layer hidden" aria-hidden="true"></div>
            <div id="pinnedRoyalBanner" class="pinned-royal-banner hidden"></div>
            <div id="roomWelcomeBarTop" class="room-welcome-bar hidden"></div>
            <div id="quizBotRoomBar" class="quiz-bot-room-bar hidden">
              <div class="quiz-bot-pill">
                <i class="fa-solid fa-trophy"></i>
                <span id="quizBotStatusText">بوت المسابقات جاهز</span>
              </div>
            </div>
            <div id="chatFeed" class="chat-feed"></div>
            <div id="typingIndicator" class="typing-indicator hidden"></div>
          </section>

          <aside id="usersSidePanel" class="users-side-panel">
            <div class="users-panel-head">
              <div>
                <strong><i class="fa-solid fa-users"></i> المتواجدون (<span id="sideOnlineCount">0</span>)</strong>
                <div class="muted" style="font-size:11px;">إجمالي الأعضاء: <span id="sideTotalCount">0</span></div>
              </div>
              <button type="button" id="closeUsersSideBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="users-panel-search-wrap">
              <i class="fa-solid fa-magnifying-glass users-panel-search-ico" aria-hidden="true"></i>
              <input type="search" id="usersSideSearchInput" class="users-panel-search-input" placeholder="ابحث في جميع المتواجدين..." autocomplete="off" />
            </div>
            <div id="roomUsersList" class="users-list"></div>
          </aside>

          <aside id="slideSheetDrawer" class="slide-sheet-drawer">
            <div class="slide-sheet-head">
              <strong id="slideSheetTitle">القائمة</strong>
              <button type="button" id="closeSlideSheetBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div id="slideSheetBody" class="slide-sheet-body"></div>
          </aside>
        </main>

        <div id="frozenUserBanner" class="frozen-banner hidden"></div>
        <div id="mutedAlertBanner" class="muted-alert-banner hidden"></div>

        <div id="inlineMsgStyleBar" class="inline-msg-style-bar hidden">
          <div class="inline-msg-style-head">
            <span><i class="fa-solid fa-palette"></i> تنسيق خط رسائلك الفوري</span>
            <div style="display:flex;align-items:center;gap:6px;">
              <button type="button" id="inlineMsgNameCustBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-wand-magic-sparkles"></i> زخرفة الاسم</button>
              <button type="button" id="inlineMsgCloseBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
            </div>
          </div>
          <div id="inlineMsgLockNote" class="muted hidden"></div>
          <div class="inline-msg-style-controls">
            <input type="color" id="inlineMsgColorPicker" class="inline-msg-color-picker" value="#0f172a" title="لون الخط" />
            <div id="inlineMsgColorSwatches" class="inline-msg-swatches"></div>
            <div class="inline-msg-sizes">
              <button type="button" class="inline-mini-btn" data-msg-size="13">13</button>
              <button type="button" class="inline-mini-btn" data-msg-size="14">14</button>
              <button type="button" class="inline-mini-btn" data-msg-size="16">16</button>
              <button type="button" class="inline-mini-btn" data-msg-size="18">18</button>
            </div>
            <div class="inline-msg-styles">
              <button type="button" class="inline-mini-btn" data-msg-style="Normal">عادي</button>
              <button type="button" class="inline-mini-btn" data-msg-style="Bold">عريض</button>
              <button type="button" class="inline-mini-btn" data-msg-style="Italic">مائل</button>
              <button type="button" class="inline-mini-btn" data-msg-style="BoldItalic">عريض مائل</button>
            </div>
          </div>
        </div>

        <div id="roomWelcomeBarBottom" class="room-welcome-bar is-bottom hidden"></div>

        <div id="chatReplyBar" class="chat-reply-bar hidden">
          <div class="chat-reply-bar-main">
            <strong id="chatReplySender">العضو</strong>
            <span id="chatReplySnippet" class="chat-reply-snippet">...</span>
          </div>
          <button type="button" id="cancelReplyBtn" class="chat-reply-cancel-btn" aria-label="إلغاء الرد"><i class="fa-solid fa-xmark"></i></button>
        </div>

        <footer id="bottomBar" class="cody-bottom-bar">
          <div class="cody-input-bar">
            <button type="button" id="sendMsgBtn" class="send-circle-btn" title="إرسال" aria-label="إرسال"><i class="fa-solid fa-paper-plane"></i></button>
            <div class="input-pill-wrap">
              <input type="text" id="messageInput" placeholder="اكتب هنا..." autocomplete="off" />
              <span id="msgCharCounter" class="msg-char-counter" aria-live="polite" title="عداد أحرف الرسالة">0/400</span>
              <button type="button" id="emojiPickerBtn" class="inside-emoji-btn" title="الرموز والملصقات" aria-label="الرموز والملصقات">
                <i class="fa-regular fa-face-smile"></i>
              </button>
            </div>
            <div class="input-left-tools">
              <button type="button" id="quickDailyLuckyBoxBtn" class="input-tool-btn daily-lucky-tool-btn hidden" title="صندوق الحظ اليومي (+100 روبي)" aria-label="صندوق الحظ اليومي">
                <span aria-hidden="true">🎁</span>
                <span id="quickDailyLuckyBoxDot" class="daily-lucky-ready-dot hidden" aria-hidden="true"></span>
              </button>
              <button type="button" id="quickTextStyleBtn" class="input-tool-btn" title="لون وحجم الخط" aria-label="تنسيق الخط"><i class="fa-solid fa-palette"></i></button>
              <div id="chatPlusWrap" class="plus-menu-wrap">
                <button type="button" id="chatPlusMenuBtn" class="input-tool-btn" title="المرفقات واليوتيوب" aria-label="إضافة مرفق" aria-expanded="false">
                  <i class="fa-solid fa-plus"></i>
                </button>
              </div>
              <button type="button" id="quickImageUploadBtn" class="input-tool-btn" title="رفع صورة" aria-label="رفع صورة"><i class="fa-regular fa-image"></i></button>
              <button type="button" id="voiceRecordBtn" class="input-tool-btn" title="رسالة صوتية" aria-label="تسجيل صوتي"><i class="fa-solid fa-microphone"></i></button>
            </div>
            <input type="file" id="chatImageFileInput" accept="image/*" class="hidden" />
          </div>

          <nav id="codyFooterBar" class="cody-footerbar">
            <button type="button" id="toggleUsersDrawerBtn" class="footer-nav-btn" title="المتواجدون في الغرفة" aria-label="المتواجدون">
              <span class="fn-ico"><i class="fa-solid fa-users"></i> <span id="roomOnlineCounter" class="footer-count-pill">0</span></span>
              <span class="fn-lbl">المتواجدين</span>
            </button>
            <button type="button" id="footerRoomsBtn" class="footer-nav-btn" title="الغرف">
              <i class="fa-solid fa-door-open fn-ico"></i>
              <span class="fn-lbl">الغرف</span>
            </button>
            <button type="button" id="footerWallBtn" class="footer-nav-btn badge-host" title="الحائط الاجتماعي">
              <i class="fa-solid fa-newspaper fn-ico"></i>
              <span class="fn-lbl">الحائط</span>
              <span id="wallRedDot" class="footer-red-dot hidden"></span>
            </button>
            <button type="button" id="footerRefreshBtn" class="footer-nav-btn" title="تحديث الغرفة">
              <i class="fa-solid fa-arrows-rotate fn-ico"></i>
              <span class="fn-lbl">تحديث</span>
            </button>
            <div class="radio-ctrl-wrap">
              <button type="button" id="footerRadioBtn" class="footer-nav-btn radio-nav-btn" title="تشغيل / إيقاف الراديو">
                <i class="fa-solid fa-radio fn-ico"></i>
                <span id="footerRadioStationName" class="fn-lbl">الراديو</span>
              </button>
              <button type="button" id="footerRadioSwitchBtn" class="radio-switch-mini" title="تغيير المحطة" aria-label="تغيير محطة الراديو">
                <i class="fa-solid fa-chevron-up"></i>
              </button>
            </div>
          </nav>
        </footer>
      </div>

      <div id="radioPopover" class="radio-popover hidden">
        <div class="radio-pop-head">
          <strong><i class="fa-solid fa-radio"></i> محطات الراديو</strong>
          <button type="button" id="closeRadioPopoverBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div id="radioStationsList" class="radio-stations-list"></div>
      </div>

      <div id="emojiPopover" class="emoji-popover hidden">
        <div id="emojiPopoverTabs" class="emoji-pop-tabs">
          <button type="button" class="ep-tab active" data-ep-tab="faces" title="وجوه"><i class="fa-regular fa-face-smile"></i></button>
          <button type="button" class="ep-tab" data-ep-tab="hearts" title="قلوب وحب"><i class="fa-solid fa-heart"></i></button>
          <button type="button" class="ep-tab" data-ep-tab="arabic_stickers" title="ملصقات عربية"><i class="fa-solid fa-star"></i></button>
          <button type="button" class="ep-tab" data-ep-tab="animated" title="متحركة"><i class="fa-solid fa-wand-magic-sparkles"></i></button>
          <button type="button" class="ep-tab" data-ep-tab="custom" title="سمايلات الموقع"><i class="fa-solid fa-crown"></i></button>
        </div>
        <div id="emojiPopoverGrid" class="emoji-pop-grid"></div>
      </div>

      <div id="chatPlusPopover" class="plus-dropdown hidden">
        <button type="button" id="plusImageBtn" class="plus-drop-item"><i class="fa-regular fa-image" style="color:#38bdf8;"></i> إرسال صورة من الجهاز</button>
        <button type="button" id="plusYoutubeBtn" class="plus-drop-item"><i class="fa-brands fa-youtube" style="color:#ef4444;"></i> بحث ومشاركة يوتيوب</button>
        <button type="button" id="plusDiceRollBtn" class="plus-drop-item"><span class="plus-dice-ico" aria-hidden="true">🎲</span><span>رمي النرد</span><small id="plusDiceGoldenTag" class="plus-dice-golden hidden" title="الرقم الذهبي الحالي في الغرفة"></small><small id="plusDiceCooldownTag" class="plus-dice-cd hidden"></small></button>
      </div>

      <div id="diceCenterOverlay" class="dice-center-overlay hidden" aria-hidden="true">
        <div class="dice-3d-scene">
          <div class="dice-3d-cube">${buildDiceCenter3dFacesHtml()}</div>
        </div>
      </div>

      <div id="chatYtSearchPopover" class="chat-yt-popover hidden">
        <div class="chat-yt-pop-head">
          <strong><i class="fa-brands fa-youtube" style="color:#ef4444;"></i> مشاركة فيديو يوتيوب</strong>
          <button type="button" id="chatYtSearchCloseBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="chat-yt-search-row">
          <input type="text" id="chatYtSearchInput" placeholder="ابحث عن فيديو يوتيوب..." autocomplete="off" />
          <button type="button" id="chatYtSearchGoBtn" class="btn-primary btn-xs"><i class="fa-solid fa-magnifying-glass"></i> بحث</button>
        </div>
        <div id="chatYtSearchResults" class="chat-yt-results">
          <div class="chat-yt-empty">اكتب اسم المقطع في اليوتيوب واضغط بحث لمشاركته في الدردشة.</div>
        </div>
      </div>

      <div id="drawerBackdrop" class="drawer-backdrop hidden"></div>
      <aside id="mainDrawer" class="main-drawer hidden">
        <div class="drawer-header">
          <strong id="drawerSiteTitle">شات العرب الاصيل</strong>
          <button type="button" id="closeMainDrawerBtn" class="close-side-btn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="drawer-nav">
          <button type="button" class="drawer-item" data-drawer="online"><i class="fa-solid fa-users"></i> المتواجدون والبحث</button>
          <button type="button" class="drawer-item" data-drawer="rooms"><i class="fa-solid fa-door-open"></i> قائمة الغرف</button>
          <button type="button" class="drawer-item" data-drawer="room_activity"><i class="fa-solid fa-fire"></i> تفاعل الغرف</button>
          <button type="button" class="drawer-item" data-drawer="member_activity"><i class="fa-solid fa-chart-line"></i> المتفاعلون</button>
          <button type="button" class="drawer-item" data-drawer="news"><i class="fa-solid fa-bullhorn"></i> الأخبار والإعلانات <span id="newsRedDot" class="menu-red-dot hidden"></span></button>
          <button type="button" class="drawer-item" data-drawer="wall"><i class="fa-solid fa-newspaper"></i> حائط الأعضاء <span id="drawerWallRedDot" class="menu-red-dot hidden"></span></button>
          <button type="button" class="drawer-item" data-drawer="leaderboards"><i class="fa-solid fa-ranking-star"></i> قائمة المتصدرين</button>
          <button type="button" class="drawer-item" data-drawer="admin_activity"><i class="fa-solid fa-user-shield"></i> نشاط المشرفين</button>
          <button type="button" class="drawer-item" data-drawer="quiz_points"><i class="fa-solid fa-trophy"></i> نقاط المسابقات</button>
          <button type="button" class="drawer-item" data-drawer="report"><i class="fa-solid fa-flag"></i> تقديم بلاغ للإدارة</button>
          <button type="button" class="drawer-item" data-drawer="download_app"><i class="fa-solid fa-mobile-screen-button"></i> تثبيت التطبيق</button>
          <button type="button" class="drawer-item danger" data-drawer="logout"><i class="fa-solid fa-right-from-bracket"></i> تسجيل خروج</button>
        </div>
        <div id="drawerAdsSlot" class="ads-slot-container drawer-ads-slot hidden"></div>
        <div id="drawerBodyContent" class="drawer-body-content"></div>
      </aside>

      <div id="micSlotActionMenu" class="mic-slot-action-menu hidden"></div>

      <div id="giftOverlay" class="gift-overlay hidden">
        <div class="gift-overlay-card">
          <div id="giftOverlayEmoji" class="gift-overlay-emoji">🎁</div>
          <h3 id="giftOverlayTitle">هدية ملكية!</h3>
          <p id="giftOverlaySubtitle"></p>
        </div>
      </div>

      <div id="cinematicEntranceHost" class="cinematic-entrance-host" aria-hidden="true"></div>

      <div id="customizeModal" class="modal-backdrop modal-floating-profile hidden">
        <div class="modal-card modal-card-md profile-luxury-card" data-has-bg-effect="0">
          <div id="custBgEffectLayer" class="profile-bg-effect-layer bg-effect-none" aria-hidden="true"></div>
          <div id="custCoverHero" class="profile-cover-hero">
            <img id="custCoverImg" class="profile-cover-img hidden" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="غلاف الحساب" />
            <div class="profile-cover-overlay"></div>
            <div class="profile-cover-top-actions cover-actions-left">
              <button type="button" class="hero-circle-glass-btn" data-close-modal="customizeModal" title="إغلاق" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
              <button type="button" id="custCoverPreviewToggleBtn" class="hero-circle-glass-btn" title="معاينة كاملة للبطاقة" aria-label="معاينة"><i class="fa-solid fa-eye"></i></button>
            </div>
            <div class="profile-cover-top-right">
              <label for="custCoverFile" id="custUploadCoverBtn" class="hero-circle-glass-btn cover-cam-icon-btn" tabindex="0" role="button" title="رفع غلاف الحساب" aria-label="رفع غلاف"><i class="fa-solid fa-camera"></i></label>
              <button type="button" id="custDeleteCoverBtn" class="hero-circle-glass-btn hidden" title="حذف الغلاف" aria-label="حذف الغلاف"><i class="fa-solid fa-trash"></i></button>
              <input type="file" id="custCoverFile" accept="image/*" class="sr-file-input" />
            </div>
            <div class="profile-cover-bottom-bar">
              <div class="profile-avatar-85-stage">
                <span id="custPreviewAvatarWrap" class="avatar-wrap profile-avatar-85 frame-none">
                  <span class="avatar-core-circle">
                    <img id="custPreviewAvatarImg" class="hidden" loading="lazy" decoding="async" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="صورتك" />
                    <span id="custPreviewAvatarLetter">ع</span>
                  </span>
                </span>
                <div class="avatar-inner-actions">
                  <label for="custAvatarFile" id="custUploadAvatarBtn" class="avatar-cam-pill-btn" tabindex="0" role="button" title="تغيير الصورة الشخصية" aria-label="تغيير الصورة"><i class="fa-solid fa-camera"></i></label>
                  <button type="button" id="custDeleteAvatarBtn" class="hero-circle-glass-btn avatar-inner-circle-btn hidden" title="حذف الصورة" aria-label="حذف الصورة"><i class="fa-solid fa-trash"></i></button>
                </div>
                <input type="file" id="custAvatarFile" accept="image/*" class="sr-file-input" />
              </div>
              <div class="profile-cover-identity-meta">
                <div id="custPreviewNameRow" class="cust-preview-name-row"></div>
                <div id="custPreviewRoleLine" class="profile-role-subtitle">المستوى 1</div>
              </div>
            </div>
          </div>

          <div id="custPendingMediaBar" class="cust-pending-media-bar hidden">
            <span><i class="fa-solid fa-image"></i> معاينة صورة جديدة جاهزة للحفظ</span>
            <div style="display:flex;gap:6px;">
              <button type="button" id="custSavePendingMediaBtn" class="btn-primary btn-xs"><i class="fa-solid fa-floppy-disk"></i> حفظ الصورة</button>
              <button type="button" id="custCancelPendingMediaBtn" class="btn-secondary btn-xs">إلغاء</button>
            </div>
          </div>

          <input type="file" id="custMusicFile" accept="audio/*,.mp3,.m4a,.aac,.ogg,.wav,.mp4,.webm,.opus" class="sr-file-input" />

          <div class="profile-lower-dark-stage">
            <div class="cust-tabs-nav classic-four-tabs">
              <button type="button" class="cust-tab active" data-cust-tab="account"><i class="fa-solid fa-user"></i><span>حساب</span></button>
              <button type="button" class="cust-tab" data-cust-tab="gifts"><i class="fa-solid fa-gift"></i><span>الهدايا</span></button>
              <button type="button" class="cust-tab" data-cust-tab="options"><i class="fa-solid fa-sliders"></i><span>الخيارات</span></button>
              <button type="button" class="cust-tab" data-cust-tab="addons"><i class="fa-solid fa-gem"></i><span>الإضافات</span></button>
              <button type="button" id="custAdminQuickTabBtn" class="cust-tab admin-tab-pill hidden" data-cust-tab="admin"><i class="fa-solid fa-shield-halved"></i><span>الإدارة</span></button>
            </div>

            <div class="modal-body profile-modal-body">
              <div id="custPane_account" class="profile-tab-content">
                <div id="custGuestUpgradeCard" class="guest-perm-upgrade-banner hidden" style="margin-bottom:10px;">
                  <div class="guest-perm-upgrade-info">
                    <strong><i class="fa-solid fa-crown"></i> حساب زائر مؤقت</strong>
                    <p>ثبّت اسمك الآن واحصل على النقاط والروبي والهدايا والتخصيص الكامل.</p>
                  </div>
                  <button type="button" id="custGuestRegisterBtn" class="guest-perm-upgrade-btn"><i class="fa-solid fa-user-plus"></i> تسجيل عضوية دائمة</button>
                </div>

                <div id="custAccountRegisteredList" class="classic-menu-list">
                  <button type="button" class="classic-menu-row" data-acct-action="edit_data">
                    <span class="cmr-icon ic-blue"><i class="fa-solid fa-id-card"></i></span>
                    <span class="cmr-text"><strong>تحرير البيانات</strong><small id="acctSub_edit_data">العمر، الجنس، الدولة، العائلة</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="edit_bio">
                    <span class="cmr-icon ic-indigo"><i class="fa-solid fa-feather-pointed"></i></span>
                    <span class="cmr-text"><strong>تحرير معلوماتي</strong><small id="acctSub_edit_bio">النبذة التعريفية والحقول المخصصة</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="edit_name">
                    <span class="cmr-icon ic-amber"><i class="fa-solid fa-signature"></i></span>
                    <span class="cmr-text"><strong>تغيير اسم المستخدم</strong><small id="acctSub_edit_name">الاسم المستعار</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="edit_status">
                    <span class="cmr-icon ic-emerald"><i class="fa-solid fa-circle-dot"></i></span>
                    <span class="cmr-text"><strong>تعديل الحالة</strong><small id="acctSub_edit_status">متاح الآن</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="mini_msg">
                    <span class="cmr-icon ic-cyan"><i class="fa-solid fa-comment-dots"></i></span>
                    <span class="cmr-text"><strong>رسالة مصغرة</strong><small id="acctSub_mini_msg">عبارة تظهر أسفل اسمك في البروفايل</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="name_color">
                    <span class="cmr-icon ic-purple"><i class="fa-solid fa-palette"></i></span>
                    <span class="cmr-text"><strong>لون اسم المستخدم</strong><small id="acctSub_name_color">اللون والتوهج ونوع الخط</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="msg_color">
                    <span class="cmr-icon ic-pink"><i class="fa-solid fa-font"></i></span>
                    <span class="cmr-text"><strong>لون الخط</strong><small id="acctSub_msg_color">لون وخط وحجم رسائلك</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="privacy">
                    <span class="cmr-icon ic-teal"><i class="fa-solid fa-user-shield"></i></span>
                    <span class="cmr-text"><strong>إعدادات الخصوصية</strong><small id="acctSub_privacy">التحكم بإظهار بياناتك للزوار</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="sounds">
                    <span class="cmr-icon ic-orange"><i class="fa-solid fa-volume-high"></i></span>
                    <span class="cmr-text"><strong>الأصوات</strong><small id="acctSub_sounds">التنبيهات ومستوى الصوت</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-acct-action="records">
                    <span class="cmr-icon ic-slate"><i class="fa-solid fa-clipboard-list"></i></span>
                    <span class="cmr-text"><strong>إعدادات السجل</strong><small id="acctSub_records">رابط الملف والدعوات وسجل التفاعل</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                </div>
              </div>

              <div id="custPane_gifts" class="profile-tab-content hidden">
                <div class="separated-stat-cards" style="margin-bottom:8px;">
                  <div class="stat-mini stat-card-ruby"><span>رصيد الروبي</span><strong id="custCoinsBalance">0</strong></div>
                  <div class="stat-mini stat-card-received"><span>الهدايا المستلمة</span><strong id="custGiftsReceivedCount">0</strong></div>
                  <div class="stat-mini stat-card-sent"><span>الهدايا المرسلة</span><strong id="custGiftsSentCount">0</strong></div>
                  <div class="stat-mini stat-card-activity"><span>نقاط التفاعل</span><strong id="custActivityPoints">0</strong></div>
                </div>
                <div class="lucky-box-cust-card">
                  <div>
                    <strong><i class="fa-solid fa-box-open" style="color:#fbbf24;"></i> صندوق الحظ اليومي</strong>
                    <p class="muted">افتح صندوقك اليومي لتحصل على روبي وعملات مجانية.</p>
                  </div>
                  <button type="button" id="custClaimLuckyBoxBtn" class="btn-primary btn-xs"><i class="fa-solid fa-gift"></i> افتح الصندوق</button>
                </div>
                <div id="custRelationsBox" style="margin-bottom:8px;"></div>
                <strong style="display:block;margin-bottom:6px;font-size:12.5px;"><i class="fa-solid fa-user-group"></i> قائمة الأصدقاء</strong>
                <div id="custFriendsList" style="margin-bottom:10px;"></div>
                <strong style="display:block;margin-bottom:6px;font-size:12.5px;"><i class="fa-solid fa-gift"></i> آخر الهدايا المستلمة</strong>
                <div id="custReceivedGiftsList" class="gifts-grid"></div>
              </div>

              <div id="custPane_options" class="profile-tab-content hidden">
                <div class="classic-menu-list">
                  <button type="button" class="classic-menu-row" data-opt-action="friends">
                    <span class="cmr-icon ic-blue"><i class="fa-solid fa-user-group"></i></span>
                    <span class="cmr-text"><strong>إدارة الأصدقاء</strong><small id="optSub_friends">قبول الطلبات ومراسلة الأصدقاء</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="ignore">
                    <span class="cmr-icon ic-rose"><i class="fa-solid fa-ban"></i></span>
                    <span class="cmr-text"><strong>إدارة التجاهل</strong><small id="optSub_ignore">الأعضاء المتجاهلون وإلغاء الحظر</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="pm_settings">
                    <span class="cmr-icon ic-teal"><i class="fa-solid fa-envelope-open-text"></i></span>
                    <span class="cmr-text"><strong>إعدادات محادثات الخاص</strong><small id="optSub_pm_settings">استقبال الرسائل والمكالمات</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="rank_status">
                    <span class="cmr-icon ic-amber"><i class="fa-solid fa-crown"></i></span>
                    <span class="cmr-text"><strong>إعدادات المكانة</strong><small id="optSub_rank_status">الرتبة والمستوى والتخفي</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="lang_location">
                    <span class="cmr-icon ic-cyan"><i class="fa-solid fa-globe"></i></span>
                    <span class="cmr-text"><strong>اللغة/الموقع</strong><small id="optSub_lang_location">لغة الواجهة والدولة</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="login_pref">
                    <span class="cmr-icon ic-indigo"><i class="fa-solid fa-right-to-bracket"></i></span>
                    <span class="cmr-text"><strong>خيار تسجيل الدخول</strong><small id="optSub_login_pref">حفظ الجلسة والدخول التلقائي</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="edit_email">
                    <span class="cmr-icon ic-emerald"><i class="fa-solid fa-at"></i></span>
                    <span class="cmr-text"><strong>تعديل البريد الإلكتروني</strong><small id="optSub_edit_email">تحديث بريد الحساب</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="edit_password">
                    <span class="cmr-icon ic-purple"><i class="fa-solid fa-key"></i></span>
                    <span class="cmr-text"><strong>تغيير الباسورد</strong><small id="optSub_edit_password">تحديث كلمة المرور</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row" data-opt-action="logout_opts">
                    <span class="cmr-icon ic-orange"><i class="fa-solid fa-right-from-bracket"></i></span>
                    <span class="cmr-text"><strong>خيارات الخروج</strong><small id="optSub_logout_opts">تسجيل الخروج وإنهاء الجلسة</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                  <button type="button" class="classic-menu-row danger-row" data-opt-action="delete_account">
                    <span class="cmr-icon ic-danger"><i class="fa-solid fa-user-slash"></i></span>
                    <span class="cmr-text"><strong>حذف عضوية</strong><small id="optSub_delete_account">تقديم طلب حذف الحساب نهائياً</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                </div>
              </div>

              <div id="custPane_addons" class="profile-tab-content hidden">
                <div id="custAddonsHubGrid" class="addons-hub-grid">
                  <button type="button" class="addon-hub-card" data-addon-card="addon_frames">
                    <span class="ahc-icon ic-cyan"><i class="fa-solid fa-circle-dot"></i></span>
                    <strong>الإطارات</strong>
                    <span class="ahc-desc">إطارات فاخرة لصورتك</span>
                    <span class="ahc-badge" id="addonBadge_frames">بدون إطار</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_shine">
                    <span class="ahc-icon ic-amber"><i class="fa-solid fa-wand-magic-sparkles"></i></span>
                    <strong>لمعة الاسم</strong>
                    <span class="ahc-desc">بريق ولمعة + لوحات الاسم</span>
                    <span class="ahc-badge" id="addonBadge_shine">افتراضي</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_avatar">
                    <span class="ahc-icon ic-blue"><i class="fa-solid fa-image"></i></span>
                    <strong>صورة شخصية متحركة</strong>
                    <span class="ahc-desc">رفع وتغيير الصورة والغلاف</span>
                    <span class="ahc-badge" id="addonBadge_avatar">صورة</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_name_bg">
                    <span class="ahc-icon ic-emerald"><i class="fa-solid fa-fill-drip"></i></span>
                    <strong>خلفية الاسم</strong>
                    <span class="ahc-desc">خلفية ملونة لاسمك</span>
                    <span class="ahc-badge" id="addonBadge_name_bg">شفاف</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_name_glow">
                    <span class="ahc-icon ic-purple"><i class="fa-solid fa-sparkles"></i></span>
                    <strong>توهج خلفية الاسم</strong>
                    <span class="ahc-desc">نيون، تدرجات، وحركة الاسم</span>
                    <span class="ahc-badge" id="addonBadge_name_glow">عادي</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_profile_colors">
                    <span class="ahc-icon ic-pink"><i class="fa-solid fa-palette"></i></span>
                    <strong>ألوان البروفايل</strong>
                    <span class="ahc-desc">لون البطاقة ومؤثرات الخلفية</span>
                    <span class="ahc-badge" id="addonBadge_profile_colors">كلاسيكي</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_colored_border">
                    <span class="ahc-icon ic-orange"><i class="fa-solid fa-square"></i></span>
                    <strong>إطار ملون</strong>
                    <span class="ahc-desc">حدود ملونة ومتوهجة للصورة</span>
                    <span class="ahc-badge" id="addonBadge_colored_border">غير مفعل</span>
                  </button>
                  <button type="button" class="addon-hub-card" data-addon-card="addon_profile_music">
                    <span class="ahc-icon ic-rose"><i class="fa-solid fa-music"></i></span>
                    <strong>موسيقى البروفايل</strong>
                    <span class="ahc-desc">مقطع MP3 أو نغمات جاهزة</span>
                    <span class="ahc-badge" id="addonBadge_profile_music">بدون موسيقى</span>
                  </button>
                </div>
              </div>

              <div id="custPane_admin" class="profile-tab-content hidden">
                <div class="cust-admin-shortcuts-grid">
                  <button type="button" id="custAdminQuickNewsBtn" class="cust-admin-shortcut-btn shortcut-news">
                    <span class="cas-emoji">📰</span>
                    <span class="cas-text">
                      <strong>نشر خبر جديد</strong>
                      <small>كتابة خبر فوري في المقدمة</small>
                    </span>
                  </button>
                  <button type="button" id="custAdminQuickBroadcastBtn" class="cust-admin-shortcut-btn shortcut-broadcast">
                    <span class="cas-emoji">📢</span>
                    <span class="cas-text">
                      <strong>إرسال إعلان إداري</strong>
                      <small>إرسال إعلان إداري عام للجميع</small>
                    </span>
                  </button>
                </div>
                <div id="custAdminOwnerFullWrap" class="cust-admin-fullpanel-wrap hidden" style="margin-top:10px;">
                  <button type="button" id="custOpenFullAdminPanelBtn" class="classic-menu-row" style="width:100%;border:1px solid #e5e7eb;border-radius:12px;">
                    <span class="cmr-icon ic-amber"><i class="fa-solid fa-crown"></i></span>
                    <span class="cmr-text"><strong>فتح لوحة تحكم المالك الكاملة</strong><small>الرتب، الغرف، البث، والأدوات المتقدمة</small></span>
                    <i class="fa-solid fa-chevron-left cmr-arrow"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="custSubEditorModal" class="modal-backdrop hidden">
        <div class="modal-card cust-sub-modal-card">
          <div class="modal-header">
            <h3 id="custSubEditorTitle">تعديل</h3>
            <button type="button" id="custSubEditorCloseBtn" class="modal-close" title="إغلاق" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div id="custSubEditorBody" class="modal-body"></div>
          <div id="custSubEditorFooter" class="cust-sub-footer hidden"></div>
        </div>
      </div>

      <div id="quickUserModal" class="modal-backdrop hidden">
        <div class="modal-card modal-card-md profile-luxury-card" data-has-bg-effect="0">
          <div id="quickUserBody" class="modal-body" style="padding:0;"></div>
        </div>
      </div>

      <div id="giftModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-md">
          <div class="modal-header">
            <h3><i class="fa-solid fa-gift" style="color:#f43f5e;"></i> إرسال هدية إلى <span id="giftTargetName">العضو</span></h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="giftModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <div class="info-kv-row" style="margin-bottom:10px;">
              <span>رصيدك الحالي</span>
              <strong><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> <span id="giftModalCoins">0</span> روبي</strong>
            </div>
            <div id="giftCatalogGrid" class="gifts-grid"></div>
          </div>
        </div>
      </div>

      <div id="newsModal" class="modal-backdrop modal-slideover hidden">
        <div class="modal-card modal-card-md">
          <div class="modal-header">
            <h3><i class="fa-solid fa-bullhorn" style="color:#f59e0b;"></i> الأخبار والإعلانات</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="newsModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <div id="newsFeedList"></div>
          </div>
        </div>
      </div>

      <div id="leaderboardsModal" class="modal-backdrop modal-slideover hidden">
        <div class="modal-card modal-card-md">
          <div class="modal-header">
            <h3 id="leaderboardsModalTitle"><i class="fa-solid fa-ranking-star" style="color:#f59e0b;"></i> قائمة المتصدرين</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="leaderboardsModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div id="leaderboardsTabsNav" class="cust-tabs-nav">
            <button type="button" class="lb-tab active" data-lb-tab="rich">الأثرياء</button>
            <button type="button" class="lb-tab" data-lb-tab="activeMembers">المتفاعلون</button>
            <button type="button" class="lb-tab" data-lb-tab="activeRooms">تفاعل الغرف</button>
            <button type="button" class="lb-tab" data-lb-tab="adminActivity">المشرفون</button>
            <button type="button" class="lb-tab" data-lb-tab="quizLeaders">المسابقات</button>
            <button type="button" class="lb-tab" data-lb-tab="families">العائلات</button>
            <button type="button" class="lb-tab" data-lb-tab="vips">كبار الشخصيات</button>
          </div>
          <div class="modal-body">
            <div id="leaderboardsBody"></div>
          </div>
        </div>
      </div>

      <div id="socialModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-md">
          <div class="modal-header">
            <h3 id="socialModalTitle">الإشعارات</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="socialModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <div id="socialModalBody"></div>
          </div>
        </div>
      </div>

      <div id="downloadAppModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-sm">
          <div class="modal-header">
            <h3><i class="fa-solid fa-mobile-screen-button"></i> تثبيت التطبيق</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="downloadAppModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <div id="downloadAppBody"></div>
          </div>
        </div>
      </div>

      <div id="colorFontPickerModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-sm cfp-modal-card">
          <div class="modal-header">
            <h3><i class="fa-solid fa-palette" style="color:#fbbf24;"></i> تخصيص الألوان والخطوط</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="colorFontPickerModal"><i class="fa-solid fa-arrow-right"></i> <span>إغلاق</span></button>
          </div>
          <div class="cfp-body">
            <div id="cfpTargetTabs" class="cfp-target-tabs">
              <button type="button" class="cfp-target-tab active" data-cfp-target="name"><i class="fa-solid fa-signature"></i><span>لون وخط الاسم</span></button>
              <button type="button" class="cfp-target-tab" data-cfp-target="msg"><i class="fa-solid fa-comment-dots"></i><span>لون وخط الرسائل</span></button>
            </div>
            <div id="cfpLivePreviewBox" class="cfp-live-preview-box">
              <div class="cfp-preview-caption"><i class="fa-solid fa-eye"></i><span>معاينة حية فورية</span></div>
              <div id="cfpPreviewStage" class="cfp-preview-stage"></div>
            </div>
            <div id="cfpColorTabs" class="cfp-color-tabs">
              <button type="button" class="cfp-color-tab active" data-cfp-color-tab="color">لون</button>
              <button type="button" class="cfp-color-tab" data-cfp-color-tab="glow">توهج</button>
              <button type="button" class="cfp-color-tab" data-cfp-color-tab="bg">خلفية</button>
            </div>
            <div id="cfpSwatchesGrid" class="swatch-grid-boxes"></div>
            <div class="cfp-custom-color-bar">
              <label for="cfpNativeColorInput">
                <span>لون مخصص:</span>
                <input type="color" id="cfpNativeColorInput" value="#fbbf24" />
              </label>
              <button type="button" id="cfpClearColorEffectBtn" class="btn-secondary btn-xs">إزالة التأثير</button>
            </div>
            <div class="cfp-bottom-selects">
              <div class="cfp-select-field">
                <label for="cfpWeightSelect">السمك والنمط</label>
                <select id="cfpWeightSelect">
                  <option value="Normal">Normal</option>
                  <option value="Bold">Bold</option>
                  <option value="Heavy">Heavy</option>
                  <option value="Italic">Italic</option>
                  <option value="BoldItalic">Bold italic</option>
                  <option value="HeavyItalic">Heavy italic</option>
                </select>
              </div>
              <div class="cfp-select-field">
                <label for="cfpFontSelect">نوع الخط</label>
                <select id="cfpFontSelect">
                  <option value="Cairo">Cairo</option>
                  <option value="Tajawal">Tajawal</option>
                  <option value="Amiri">Amiri</option>
                  <option value="Lemonada">Lemonada</option>
                  <option value="Kalam">Kalam</option>
                  <option value="Comfortaa">Comfortaa</option>
                  <option value="Orbitron">Orbitron</option>
                </select>
              </div>
            </div>
            <div class="cfp-actions-row">
              <button type="button" id="cfpSaveBtn" class="btn-primary"><i class="fa-solid fa-check"></i> حفظ وتطبيق فوراً</button>
              <button type="button" id="cfpResetBtn" class="btn-secondary btn-xs">افتراضي</button>
            </div>
          </div>
        </div>
      </div>

      <div id="guestPermanentRegModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card guest-perm-modal-card">
          <div class="modal-header">
            <h3><i class="fa-solid fa-user-plus" style="color:#16a34a;"></i> تسجيل عضوية دائمة</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="guestPermanentRegModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <form id="guestPermanentRegForm" class="guest-perm-form" autocomplete="off" novalidate>
            <div class="guest-perm-field">
              <label for="guestRegUsername">اسم المستخدم</label>
              <input type="text" id="guestRegUsername" maxlength="24" required placeholder="اختر اسمك الدائم..." />
            </div>
            <div class="guest-perm-field">
              <label for="guestRegEmail">البريد الإلكتروني</label>
              <input type="email" id="guestRegEmail" required placeholder="example@mail.com" />
            </div>
            <div class="guest-perm-field">
              <label for="guestRegPassword">كلمة المرور</label>
              <input type="password" id="guestRegPassword" minlength="6" required placeholder="6 أحرف على الأقل..." />
            </div>
            <div id="guestRegError" class="form-error hidden"></div>
            <button type="submit" id="guestRegSubmitBtn" class="btn-primary guest-perm-submit-btn"><i class="fa-solid fa-check-circle"></i> تسجيل وتثبيت العضوية</button>
          </form>
        </div>
      </div>

      <div id="quickAdminBroadcastModal" class="modal-backdrop modal-sheet hidden">
        <div class="modal-card modal-card-sm">
          <div class="modal-header">
            <h3><i class="fa-solid fa-bullhorn" style="color:#f59e0b;"></i> إرسال إعلان إداري للجميع</h3>
            <button type="button" class="modal-close rtl-back-btn" data-close-modal="quickAdminBroadcastModal"><i class="fa-solid fa-arrow-right"></i> <span>رجوع</span></button>
          </div>
          <div class="modal-body">
            <form id="quickAdminBroadcastForm" class="quick-bc-form" novalidate>
              <label for="quickBcTitleInput">عنوان الإعلان</label>
              <input type="text" id="quickBcTitleInput" maxlength="80" value="📢 إعلان إداري عاجل" placeholder="عنوان الإعلان الإداري..." />
              <label for="quickBcContentInput">نص الإعلان الإداري</label>
              <textarea id="quickBcContentInput" rows="4" maxlength="500" required placeholder="اكتب نص الإعلان العام للجميع..."></textarea>
              <div id="quickBcError" class="form-error hidden"></div>
              <button type="submit" id="quickBcSubmitBtn" class="btn-primary"><i class="fa-solid fa-rocket"></i> بث الإعلان للجميع</button>
            </form>
          </div>
        </div>
      </div>
    `;

    ensureBatch1UiStyles();
    bindChatShellEvents();
    applyUserRoomThemePref({ skipRenderMessages: true });
    syncDailyLuckyBoxButtonsUi();
    syncMicsCollapsedUi();
    if (state.settings && Object.keys(state.settings).length) {
      renderDynamicDrawerSections(state.settings);
      mountAdSlots(state.settings);
    }
    return true;
  }

  function buildCfpInitialDraft() {
    const u = state.user || {};
    const cf = getMergedUserCustomFields(u);
    const siteSet = state.settings || {};
    const defMsgCol = /^#[0-9a-f]{6}$/i.test(siteSet.default_msg_text_color || '') ? siteSet.default_msg_text_color : '#f8fafc';
    return {
      nameColor: /^#[0-9a-f]{6}$/i.test(u.nameColor || '') ? u.nameColor : '#fbbf24',
      nameGlow: /^#[0-9a-f]{6}$/i.test(u.neonColor || '') ? u.neonColor : '',
      nameBg: /^#[0-9a-f]{6}$/i.test(u.nameBgColor || '') ? u.nameBgColor : '',
      nameFont: cf.ui_name_font_family || u.fontFamily || 'Cairo',
      nameWeight: normalizeUiFontStyle(cf.ui_name_font_style || u.nameFontStyle || u.fontStyle || 'Normal'),
      msgColor: (u.hasCustomMsgColor && /^#[0-9a-f]{6}$/i.test(u.textColor || '')) ? u.textColor : defMsgCol,
      msgGlow: /^#[0-9a-f]{6}$/i.test(cf.ui_msg_glow || '') ? cf.ui_msg_glow : '',
      msgBg: /^#[0-9a-f]{6}$/i.test(cf.ui_msg_bg || '') ? cf.ui_msg_bg : '',
      msgFont: cf.ui_msg_font_family || (u.hasCustomMsgFont ? (u.fontFamily || 'Cairo') : (siteSet.default_msg_font_family || 'Cairo')),
      msgWeight: normalizeUiFontStyle(cf.ui_msg_font_style || (u.hasCustomMsgStyle ? (u.fontStyle || 'Normal') : (siteSet.default_msg_font_style || 'Normal')))
    };
  }

  function getCfpActiveColorValue() {
    const d = state.cfpDraft;
    if (!d) return '';
    if (state.cfpTarget === 'msg') {
      if (state.cfpColorTab === 'glow') return d.msgGlow || '';
      if (state.cfpColorTab === 'bg') return d.msgBg || '';
      return d.msgColor || '#f8fafc';
    }
    if (state.cfpColorTab === 'glow') return d.nameGlow || '';
    if (state.cfpColorTab === 'bg') return d.nameBg || '';
    return d.nameColor || '#fbbf24';
  }

  function setCfpActiveColorValue(hex) {
    const d = state.cfpDraft;
    if (!d) return;
    const clean = String(hex || '').trim();
    if (state.cfpTarget === 'msg') {
      if (state.cfpColorTab === 'glow') d.msgGlow = clean;
      else if (state.cfpColorTab === 'bg') d.msgBg = clean;
      else d.msgColor = clean || '#f8fafc';
    } else {
      if (state.cfpColorTab === 'glow') d.nameGlow = clean;
      else if (state.cfpColorTab === 'bg') d.nameBg = clean;
      else d.nameColor = clean || '#fbbf24';
    }
  }

  function renderColorFontPickerState() {
    const d = state.cfpDraft;
    const u = state.user;
    if (!d || !u) return;

    $('cfpTargetTabs')?.querySelectorAll('.cfp-target-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cfpTarget === state.cfpTarget);
    });
    $('cfpColorTabs')?.querySelectorAll('.cfp-color-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.cfpColorTab === state.cfpColorTab);
    });

    const isMsg = state.cfpTarget === 'msg';
    const activeHex = getCfpActiveColorValue();
    if ($('cfpNativeColorInput')) {
      $('cfpNativeColorInput').value = /^#[0-9a-f]{6}$/i.test(activeHex) ? activeHex : '#fbbf24';
    }
    if ($('cfpClearColorEffectBtn')) {
      $('cfpClearColorEffectBtn').classList.toggle('hidden', state.cfpColorTab === 'color');
    }

    const swatchesBox = $('cfpSwatchesGrid');
    if (swatchesBox) {
      swatchesBox.innerHTML = NAME_COLOR_SWATCHES.map((hex) => {
        const isAct = activeHex && activeHex.toLowerCase() === hex.toLowerCase();
        const checkCss = isAct && hex.toLowerCase() === '#ffffff' ? 'color:#0f172a;text-shadow:none;' : '';
        return `<button type="button" class="swatch-dot${isAct ? ' active' : ''}" data-cfp-swatch="${hex}" style="background:${hex};${checkCss}" title="${hex}">${isAct ? '<i class="fa-solid fa-check"></i>' : ''}</button>`;
      }).join('');
      swatchesBox.querySelectorAll('[data-cfp-swatch]').forEach((dot) => {
        dot.addEventListener('click', () => {
          setCfpActiveColorValue(dot.dataset.cfpSwatch);
          renderColorFontPickerState();
        });
      });
    }

    if ($('cfpWeightSelect')) {
      $('cfpWeightSelect').value = normalizeUiFontStyle(isMsg ? d.msgWeight : d.nameWeight);
    }
    if ($('cfpFontSelect')) {
      const fVal = isMsg ? d.msgFont : d.nameFont;
      const hasOpt = Array.from($('cfpFontSelect').options).some((o) => o.value === fVal);
      $('cfpFontSelect').value = hasOpt ? fVal : 'Cairo';
    }

    const stage = $('cfpPreviewStage');
    if (stage) {
      const previewUser = {
        ...u,
        nameColor: d.nameColor,
        neonColor: d.nameGlow,
        nameBgColor: d.nameBg,
        nameStyleMode: d.nameGlow ? 'glow' : (u.nameStyleMode === 'gradient' ? 'solid' : (u.nameStyleMode || 'solid')),
        fontFamily: d.nameFont,
        nameFontStyle: d.nameWeight,
        fontStyle: d.nameWeight,
        customFields: {
          ...(getMergedUserCustomFields(u)),
          ui_name_font_family: d.nameFont,
          ui_name_font_style: d.nameWeight
        }
      };
      const mWi = getFontWeightItalicCss(d.msgWeight);
      const msgFontCss = resolveFontFamilyCss(d.msgFont);
      const msgCol = d.msgColor || '#f8fafc';
      const msgGlowCss = d.msgGlow ? `text-shadow:0 0 8px ${escapeHtml(d.msgGlow)}, 0 0 16px ${escapeHtml(d.msgGlow)};` : '';
      const msgBgCss = d.msgBg ? `background-color:${escapeHtml(d.msgBg)};padding:3px 9px;border-radius:8px;` : '';
      stage.innerHTML = `
        ${roleBadgeHTML(u.role, true)}
        ${formatNameHTML(previewUser, { surface: 'dark' })}
        <span class="cfp-preview-msg-sample" style="color:${escapeHtml(msgCol)};font-family:${msgFontCss};font-weight:${mWi.weight};font-style:${mWi.style};font-size:14.5px;${msgGlowCss}${msgBgCss}">مرحباً بكم في شات العرب الاصيل!</span>
      `;
    }
  }

  function openColorFontPickerModal(initialTarget = 'name') {
    if (!state.user) return;
    if (!ensureChatAppShellMounted()) return;
    state.cfpTarget = initialTarget === 'msg' ? 'msg' : 'name';
    state.cfpColorTab = 'color';
    state.cfpDraft = buildCfpInitialDraft();
    renderColorFontPickerState();
    openModal('colorFontPickerModal');
  }

  async function saveColorFontPickerChanges() {
    if (!state.user || state.user.isGuest) {
      return showToast('حفظ الألوان والخطوط متاح للأعضاء المسجلين فقط.', true);
    }
    const d = state.cfpDraft;
    if (!d) return;
    const saveBtn = $('cfpSaveBtn');
    const prevHtml = saveBtn ? saveBtn.innerHTML : '';
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
    }
    try {
      const prevCf = (state.user.customFields && typeof state.user.customFields === 'object') ? state.user.customFields : {};
      const nextCf = {
        ...prevCf,
        ui_name_font_family: d.nameFont || 'Cairo',
        ui_name_font_style: normalizeUiFontStyle(d.nameWeight),
        ui_msg_font_family: d.msgFont || 'Cairo',
        ui_msg_font_style: normalizeUiFontStyle(d.msgWeight),
        ui_msg_glow: d.msgGlow || '',
        ui_msg_bg: d.msgBg || ''
      };
      const nextMode = d.nameGlow
        ? 'glow'
        : (state.user.nameStyleMode === 'gradient' ? 'solid' : (state.user.nameStyleMode || 'solid'));

      const payload = {
        nameColor: d.nameColor || '#fbbf24',
        neonColor: d.nameGlow || '',
        nameBgColor: d.nameBg || '',
        nameStyleMode: nextMode,
        nameFontStyle: mapUiStyleToServer(d.nameWeight),
        textColor: d.msgColor || '#f8fafc',
        fontFamily: mapUiFontToServer(d.msgFont),
        fontStyle: mapUiStyleToServer(d.msgWeight),
        customFields: nextCf
      };
      const res = await api('/api/profile/customize', { method: 'POST', body: payload });
      if (res?.user) {
        state.user = res.user;
      } else {
        state.user = { ...state.user, ...payload, customFields: nextCf };
      }
      cacheUserCustomUiStyles(state.user);
      patchUserInLists(state.user);
      persistSessionState(state.user, state.token, state.sessionId);
      window.AsilRealtime?.updateUser?.(state.user);
      syncLocalMirror();
      renderUserIdentity();
      renderRoomUsers();
      renderAllMessages({ preserveScrollIfReadingUp: true });
      renderInlineMsgStyleBar();
      if ($('customizeModal') && !$('customizeModal').classList.contains('hidden')) {
        updateCustomizePreview();
      }
      closeModal('colorFontPickerModal');
      showToast('تم حفظ وتطبيق الألوان والخطوط فوراً!');
    } catch (err) {
      showToast(err.message || 'تعذر حفظ الألوان والخطوط.', true);
    } finally {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.innerHTML = prevHtml || '<i class="fa-solid fa-check"></i> حفظ وتطبيق فوراً';
      }
    }
  }

  function bindChatShellEvents() {
    if (chatShellBound || !$('appView')) return;
    chatShellBound = true;

    async function performChatYoutubeSearch(rawQ) {
      const q = String(rawQ || '').trim();
      const resBox = $('chatYtSearchResults');
      if (!resBox) return;
      if (!q) {
        resBox.innerHTML = '<div class="chat-yt-empty">اكتب اسم المقطع في اليوتيوب واضغط بحث لمشاركته في الدردشة.</div>';
        return;
      }
      resBox.innerHTML = '<div class="chat-yt-empty"><i class="fa-solid fa-spinner fa-spin"></i> جاري البحث في يوتيوب...</div>';
      try {
        const data = await api(`/api/youtube/search?q=${encodeURIComponent(q)}`);
        const results = Array.isArray(data?.results) ? data.results : [];
        if (!results.length) {
          resBox.innerHTML = '<div class="chat-yt-empty">لم يتم العثور على نتائج مطابقة.</div>';
          return;
        }
        resBox.innerHTML = results.map((v, idx) => `
          <button type="button" class="chat-yt-result-item" data-yt-idx="${idx}">
            <img src="${escapeHtml(v.thumbnail)}" class="chat-yt-result-thumb" loading="lazy" decoding="async" alt="" />
            <div class="chat-yt-result-meta">
              <div class="chat-yt-result-title">${escapeHtml(v.title)}</div>
              <div class="chat-yt-result-sub">${escapeHtml(v.author)} • ${escapeHtml(v.duration)}</div>
            </div>
            <i class="fa-solid fa-paper-plane" style="color:#ef4444;font-size:15px;"></i>
          </button>
        `).join('');
        resBox.querySelectorAll('.chat-yt-result-item').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const v = results[Number(btn.dataset.ytIdx)];
            if (!v || !v.videoId || !state.currentRoom?.id) return;
            btn.disabled = true;
            try {
              const ytPayload = {
                roomId: state.currentRoom.id,
                msgType: 'youtube',
                content: v.title,
                videoMeta: {
                  videoId: v.videoId,
                  title: v.title,
                  author: v.author,
                  duration: v.duration,
                  thumbnail: v.thumbnail
                },
                clientMsgId: `yt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
              };
              const res = typeof window.AsilRealtime?.sendMessage === 'function'
                ? await window.AsilRealtime.sendMessage(ytPayload)
                : await api('/api/chat/messages', { method: 'POST', body: ytPayload });
              if (res?.error) throw new Error(res.error);
              const savedMsg = res?.message || res?.msg;
              if (savedMsg) appendOrReconcileMessage(savedMsg);
              if ($('chatYtSearchInput')) $('chatYtSearchInput').value = '';
              closeChatYoutubePopover();
              showToast('تمت مشاركة فيديو يوتيوب في الدردشة 📺');
            } catch (err) {
              showToast(err.message || 'تعذر إرسال فيديو يوتيوب.', true);
              btn.disabled = false;
            }
          });
        });
      } catch (err) {
        resBox.innerHTML = `<div class="chat-yt-empty" style="color:#fca5a5;">${escapeHtml(err.message || 'فشل البحث في يوتيوب.')}</div>`;
      }
    }

    const mountRoot = $('chatAppMountPoint');
    mountRoot?.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.closeModal;
        if (targetId) closeModal(targetId);
      });
    });
    mountRoot?.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop && backdrop.id) {
          closeModal(backdrop.id);
        }
      });
    });

    $('profileMenuBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('profileDropdown')?.classList.toggle('hidden');
    });

    $('dropQuickStatusToggleBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const order = ['online', 'busy', 'away'];
      const curIdx = order.indexOf(state.presenceStatus || 'online');
      const next = order[(curIdx + 1) % order.length];
      setQuickPresenceStatus(next);
    });

    $('dropLevelInfoBtn')?.addEventListener('click', () => {
      $('profileDropdown')?.classList.add('hidden');
      openLevelInfoModal();
    });

    $('dropRubyWalletBtn')?.addEventListener('click', () => {
      $('profileDropdown')?.classList.add('hidden');
      openRubyWalletModal();
    });

    $('dropDailyLuckyBoxBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('profileDropdown')?.classList.add('hidden');
      claimDailyLuckyBox();
    });

    $('quickDailyLuckyBoxBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      claimDailyLuckyBox();
    });

    $('dropProfileBtn')?.addEventListener('click', () => {
      $('profileDropdown')?.classList.add('hidden');
      openCustomizeModal('info');
    });

    $('dropToggleQuizPointsBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('profileDropdown')?.classList.add('hidden');
      openQuizPointsExchangeModal();
    });

    $('dropSimpleModeBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSimpleModePreference();
    });

    $('dropGuestRegisterBtn')?.addEventListener('click', () => openGuestPermanentRegModal());
    $('custGuestRegisterBtn')?.addEventListener('click', () => openGuestPermanentRegModal({ fromProfile: true }));
    $('guestPermanentRegForm')?.addEventListener('submit', submitGuestPermanentReg);

    $('dropLeaveRoomBtn')?.addEventListener('click', () => {
      leaveCurrentRoomAction();
    });

    $('dropLogoutBtn')?.addEventListener('click', () => logoutUser({ explicit: true }));

    // Interactive Color & Font Picker Modal bindings
    $('cfpTargetTabs')?.querySelectorAll('.cfp-target-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cfpTarget = btn.dataset.cfpTarget === 'msg' ? 'msg' : 'name';
        renderColorFontPickerState();
      });
    });
    $('cfpColorTabs')?.querySelectorAll('.cfp-color-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.cfpColorTab = ['color', 'glow', 'bg'].includes(btn.dataset.cfpColorTab) ? btn.dataset.cfpColorTab : 'color';
        renderColorFontPickerState();
      });
    });
    $('cfpNativeColorInput')?.addEventListener('input', (e) => {
      setCfpActiveColorValue(e.target.value);
      renderColorFontPickerState();
    });
    $('cfpClearColorEffectBtn')?.addEventListener('click', () => {
      if (state.cfpColorTab === 'glow' || state.cfpColorTab === 'bg') {
        setCfpActiveColorValue('');
        renderColorFontPickerState();
      }
    });
    $('cfpWeightSelect')?.addEventListener('change', (e) => {
      if (!state.cfpDraft) return;
      const val = normalizeUiFontStyle(e.target.value);
      if (state.cfpTarget === 'msg') state.cfpDraft.msgWeight = val;
      else state.cfpDraft.nameWeight = val;
      renderColorFontPickerState();
    });
    $('cfpFontSelect')?.addEventListener('change', (e) => {
      if (!state.cfpDraft) return;
      const val = String(e.target.value || 'Cairo').trim();
      if (state.cfpTarget === 'msg') state.cfpDraft.msgFont = val;
      else state.cfpDraft.nameFont = val;
      renderColorFontPickerState();
    });
    $('cfpSaveBtn')?.addEventListener('click', saveColorFontPickerChanges);
    $('cfpResetBtn')?.addEventListener('click', () => {
      const defCol = isCurrentStageDark() ? '#f8fafc' : '#0f172a';
      state.cfpDraft = {
        nameColor: '#fbbf24',
        nameGlow: '',
        nameBg: '',
        nameFont: 'Cairo',
        nameWeight: 'Normal',
        msgColor: defCol,
        msgGlow: '',
        msgBg: '',
        msgFont: 'Cairo',
        msgWeight: 'Normal'
      };
      renderColorFontPickerState();
    });
    $('custOpenColorFontModalBtn')?.addEventListener('click', () => {
      openColorFontPickerModal('name');
    });

    // Top quick icons
    $('topNotifBtn')?.addEventListener('click', () => openSocialModal('notifications'));
    $('topFriendsBtn')?.addEventListener('click', () => openSocialModal('friends'));
    $('topPmBtn')?.addEventListener('click', () => openSlideSheetDrawer('pm'));
    $('goldRichBtn')?.addEventListener('click', () => openLeaderboardsModal('rich', { standalone: true }));
    $('goldVipsBtn')?.addEventListener('click', () => openLeaderboardsModal('vips', { standalone: true }));

    // Independent Room Theme & Free Color Switcher (🎨)
    const closeRoomThemePopover = () => {
      const pop = $('roomThemePopover');
      const trig = $('roomThemeSwitcherBtn');
      if (pop) pop.classList.add('hidden');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    };
    $('roomThemeSwitcherBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('roomThemePopover');
      const trig = $('roomThemeSwitcherBtn');
      if (!pop) return;
      const willOpen = pop.classList.contains('hidden');
      $('profileDropdown')?.classList.add('hidden');
      pop.classList.toggle('hidden', !willOpen);
      if (trig) trig.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) {
        syncRoomThemePopoverUi();
        positionRoomThemePopover();
      }
    });
    $('roomThemeCloseBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeRoomThemePopover();
    });
    $('roomThemePopover')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const presetBtn = e.target.closest('.room-theme-preset-btn[data-user-theme]');
      if (presetBtn) {
        const mode = String(presetBtn.dataset.userTheme || 'dark');
        const cur = state.userRoomTheme || loadUserRoomThemePref();
        applyUserRoomThemePref({
          pref: { mode, customColor: cur.customColor || '#1e293b' },
          save: true
        });
      }
    });
    const handleFreeRoomColorPick = (e) => {
      const hex = String(e.target?.value || '').trim();
      if (!/^#[0-9a-f]{6}$/i.test(hex)) return;
      applyUserRoomThemePref({
        pref: { mode: 'custom', customColor: hex },
        save: true
      });
    };
    $('roomThemeColorPicker')?.addEventListener('input', handleFreeRoomColorPick);
    $('roomThemeColorPicker')?.addEventListener('change', handleFreeRoomColorPick);
    $('roomThemeResetBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      applyUserRoomThemePref({
        pref: { mode: 'default', customColor: '#1e293b' },
        save: true
      });
      closeRoomThemePopover();
      showToast('🎨 تمت إعادة مظهر الغرفة إلى الوضع الافتراضي.');
    });
    if (!window.__asilRoomThemeDocCloseBound) {
      window.__asilRoomThemeDocCloseBound = true;
      document.addEventListener('click', (ev) => {
        const wrap = $('roomThemeSwitcherWrap');
        if (wrap && !wrap.contains(ev.target)) {
          closeRoomThemePopover();
        }
      });
      document.addEventListener('keydown', (ev) => {
        if (ev.key === 'Escape') closeRoomThemePopover();
      });
      window.addEventListener('resize', () => positionRoomThemePopover());
    }

    // Sidebar & Slide-Over Drawers
    $('toggleUsersDrawerBtn')?.addEventListener('click', () => {
      closeSlideSheetDrawer();
      const panel = $('usersSidePanel');
      if (!panel) return;
      if (panel.classList.contains('open')) {
        closeUsersSidePanel();
      } else {
        resetRoomUsersInfiniteScroll({ resetSearch: true, scrollTop: true });
        panel.classList.add('open');
        renderRoomUsers(true);
      }
    });
    $('usersSideSearchInput')?.addEventListener('input', (e) => {
      roomUsersSearchQuery = String(e.target.value || '').trim();
      const listEl = $('roomUsersList');
      if (listEl) listEl.scrollTop = 0;
      renderRoomUsers(true);
    });
    $('closeUsersSideBtn')?.addEventListener('click', () => closeUsersSidePanel());
    $('closeSlideSheetBtn')?.addEventListener('click', closeSlideSheetDrawer);
    $('footerWallBtn')?.addEventListener('click', () => openSlideSheetDrawer('wall'));
    $('quickImageUploadBtn')?.addEventListener('click', () => $('chatImageFileInput')?.click());
    $('quickTextStyleBtn')?.addEventListener('click', () => {
      const bar = $('inlineMsgStyleBar');
      if (!bar) return;
      const willOpen = bar.classList.contains('hidden');
      bar.classList.toggle('hidden', !willOpen);
      if (willOpen) renderInlineMsgStyleBar();
    });
    $('inlineMsgCloseBtn')?.addEventListener('click', () => {
      $('inlineMsgStyleBar')?.classList.add('hidden');
    });
    $('inlineMsgNameCustBtn')?.addEventListener('click', () => {
      $('inlineMsgStyleBar')?.classList.add('hidden');
      openColorFontPickerModal('msg');
    });
    $('inlineMsgColorPicker')?.addEventListener('change', (e) => {
      saveInlineMsgStyle({ textColor: e.target.value });
    });
    document.querySelectorAll('#inlineMsgStyleBar [data-msg-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        saveInlineMsgStyle({ fontSize: Number(btn.dataset.msgSize) || 14 });
      });
    });
    document.querySelectorAll('#inlineMsgStyleBar [data-msg-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        saveInlineMsgStyle({ fontStyle: btn.dataset.msgStyle || 'Normal' });
      });
    });
    $('menuDrawerBtn')?.addEventListener('click', () => {
      closeSlideSheetDrawer();
      $('drawerBackdrop')?.classList.remove('hidden');
      $('mainDrawer')?.classList.remove('hidden');
    });
    const closeMainDrawer = () => {
      $('drawerBackdrop')?.classList.add('hidden');
      $('mainDrawer')?.classList.add('hidden');
      const bodyEl = $('drawerBodyContent');
      if (bodyEl && bodyEl.dataset.onlineMode === '1') {
        bodyEl.dataset.onlineMode = '0';
        bodyEl.innerHTML = '';
      }
      drawerOnlineDisplayLimit = ROOM_USERS_PAGE_SIZE;
      drawerOnlineSearchQuery = '';
      drawerOnlineCachedMembers = [];
    };
    $('closeMainDrawerBtn')?.addEventListener('click', closeMainDrawer);
    $('drawerBackdrop')?.addEventListener('click', closeMainDrawer);

    document.querySelectorAll('.drawer-item[data-drawer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.drawer;
        if (action === 'online') {
          renderMainDrawerOnlineUsers({ reset: true });
          return;
        }
        closeMainDrawer();
        if (action === 'rooms') openRoomsModal();
        else if (action === 'room_activity') openLeaderboardsModal('activeRooms', { standalone: true });
        else if (action === 'member_activity') openLeaderboardsModal('activeMembers', { standalone: true });
        else if (action === 'news') openNewsModal();
        else if (action === 'wall') openSocialModal('wall');
        else if (action === 'leaderboards') openLeaderboardsModal('rich', { standalone: false });
        else if (action === 'admin_activity') openLeaderboardsModal('adminActivity', { standalone: true });
        else if (action === 'report') openSocialModal('report');
        else if (action === 'quiz_points') openLeaderboardsModal('quizLeaders', { standalone: true });
        else if (action === 'store') openStoreModal('store');
        else if (action === 'download_app') triggerAppInstallPrompt();
        else if (action === 'owner_suite') openAdminPanel('owner_suite');
        else if (action === 'admin') openAdminPanel('stats');
        else if (action === 'logout') logoutUser({ explicit: true });
      });
    });

    // Listener Local Audio Control Bar (device-only)
    $('listenerMuteMicsBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.listenerMicsMuted = !state.listenerMicsMuted;
      localStorage.setItem('asil_mute_mics', state.listenerMicsMuted ? '1' : '0');
      unlockMobileAudioPlayback();
      renderListenerAudioCtrlBar();
      showToast(state.listenerMicsMuted ? '🔇 تم قفل صوت المتحدثين على جهازك فقط.' : '🎧 تم فتح صوت المتحدثين على جهازك.');
    });

    $('listenerMuteYtBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      state.listenerYtMuted = !state.listenerYtMuted;
      state.ytLocalMuted = state.listenerYtMuted;
      localStorage.setItem('asil_mute_yt', state.listenerYtMuted ? '1' : '0');
      if (state.listenerYtMuted) {
        sendYoutubeCommand('mute');
      } else {
        sendYoutubeCommand('setVolume', [100]);
        sendYoutubeCommand('unMute');
        if (!state.ytMicPaused && state.currentRoom?.youtube_is_playing) {
          sendYoutubeCommand('playVideo');
        }
      }
      renderRoomYoutubeBar();
      showToast(state.listenerYtMuted ? '🔇 تم قفل صوت اليوتيوب على جهازك فقط.' : '🎵 تم فتح صوت اليوتيوب على جهازك.');
    });

    $('ytIframe')?.addEventListener('load', () => {
      const iframeEl = $('ytIframe');
      const r = state.currentRoom;
      const hasRoomYt = Boolean(r?.youtube_video_id && r?.youtube_is_playing);
      const hasPendingYt = Boolean(iframeEl?.dataset?.videoId && String(iframeEl?.dataset?.streamKey || '').startsWith('pending:'));
      if (hasRoomYt || hasPendingYt) {
        const syncYtAudioState = () => {
          if (state.listenerYtMuted) {
            sendYoutubeCommand('mute');
          } else {
            sendYoutubeCommand('setVolume', [100]);
            sendYoutubeCommand('unMute');
            if (!state.ytMicPaused) sendYoutubeCommand('playVideo');
          }
        };
        setTimeout(syncYtAudioState, 250);
        setTimeout(syncYtAudioState, 900);
      }
    });

    // Mics 1..5 click
    $('micSlotsContainer')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const btn = e.target.closest('.mic-slot-btn');
      if (!btn) return;
      const slot = Number(btn.dataset.micSlot);
      const cur = (state.mics || []).find((m) => m.slot === slot);
      if (!cur) return;

      if (!cur.holderKey) {
        closeMicSlotActionMenu();
        takeVoiceMic(slot);
      } else {
        openMicSlotActionMenu(cur, btn);
      }
    });

    $('leaveMicBtn')?.addEventListener('click', leaveVoiceMic);
    $('toggleSelfMicMuteBtn')?.addEventListener('click', togglePersonalMicMute);

    // Mics collapse buttons + Topic close + Footer bar buttons
    $('subbarMicsToggleBtn')?.addEventListener('click', toggleMicsCollapse);
    $('toggleMicsCollapseBtn')?.addEventListener('click', toggleMicsCollapse);
    $('micsAndYtSettingsBtn')?.addEventListener('click', () => {
      $('roomBannerCard')?.classList.toggle('hidden');
    });
    $('closeTopicBannerBtn')?.addEventListener('click', () => {
      $('topicBannerBar')?.classList.add('hidden');
    });
    $('footerRefreshBtn')?.addEventListener('click', async () => {
      showToast('جارٍ تحديث الصفحة...');
      try {
        if (
          typeof navigator !== 'undefined' &&
          'serviceWorker' in navigator &&
          typeof navigator.serviceWorker.getRegistration === 'function'
        ) {
          await Promise.race([
            (async () => {
              const registration = await navigator.serviceWorker.getRegistration();
              if (registration && typeof registration.update === 'function') {
                await registration.update();
              }
            })(),
            new Promise((resolve) => setTimeout(resolve, 300))
          ]);
        }
      } catch {
        // ignore service worker update errors and proceed to reload
      }
      window.location.reload();
    });
    $('footerRadioBtn')?.addEventListener('click', () => {
      if (state.radioPlaying) {
        stopRadioStream();
        showToast('تم إيقاف الراديو.');
      } else {
        startRadioStream(state.selectedRadioId || DEFAULT_RADIO_STATIONS[0].id);
      }
    });
    $('footerRadioSwitchBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      $('radioPopover')?.classList.toggle('hidden');
      renderRadioStationsPopover();
    });
    $('closeRadioPopoverBtn')?.addEventListener('click', () => {
      $('radioPopover')?.classList.add('hidden');
    });

    // Room switch, Night Atmosphere toggle & YouTube
    $('switchRoomsBtn')?.addEventListener('click', openRoomsModal);
    $('topRoomNameBtn')?.addEventListener('click', openRoomsModal);
    $('footerRoomsBtn')?.addEventListener('click', openRoomsModal);

    $('toggleNightAtmosBtn')?.addEventListener('click', () => {
      const globalMode = String(state.settings?.fx_night_atmosphere || 'off');
      if (globalMode === 'off') {
        return showToast('أجواء السهرة الليلية معطلة حالياً من المالك.', true);
      }
      const currentlyOn = isNightAtmosphereActive();
      state.userNightPref = currentlyOn ? 'off' : 'on';
      localStorage.setItem('chat_night_atmos_pref', state.userNightPref);
      renderRoomBanner();
      renderAllMessages({ preserveScrollIfReadingUp: true });
      showToast(state.userNightPref === 'on' ? '🌙 تم تفعيل أجواء السهرة الليلية.' : '☀️ تم التبديل إلى الوضع النهاري.');
    });
    $('toggleYoutubeBarBtn')?.addEventListener('click', () => {
      if (!isUserHoldingAnyMic()) {
        syncYoutubeToggleButtonVisibility();
        return showToast('زر اليوتيوب متاح لحامل المايك (المذيع) فقط.', true);
      }
      state.ytBarOpen = !state.ytBarOpen;
      renderRoomYoutubeBar();
      if (state.ytBarOpen) $('ytSearchInput')?.focus();
    });
    $('ytCloseViewBtn')?.addEventListener('click', () => {
      state.ytBarOpen = false;
      $('roomYoutubeBar')?.classList.add('hidden');
      renderRoomYoutubeBar();
    });
    $('ytMuteLocalBtn')?.addEventListener('click', () => {
      state.listenerYtMuted = !state.listenerYtMuted;
      state.ytLocalMuted = state.listenerYtMuted;
      localStorage.setItem('asil_mute_yt', state.listenerYtMuted ? '1' : '0');
      if (state.listenerYtMuted) {
        sendYoutubeCommand('mute');
      } else {
        sendYoutubeCommand('setVolume', [100]);
        sendYoutubeCommand('unMute');
        if (!state.ytMicPaused && state.currentRoom?.youtube_is_playing) {
          sendYoutubeCommand('playVideo');
        }
      }
      renderRoomYoutubeBar();
    });
    $('micMiniYtPlayPauseBtn')?.addEventListener('click', () => {
      state.ytMicPaused = !state.ytMicPaused;
      if (!state.ytMicPaused && state.listenerYtMuted) {
        state.listenerYtMuted = false;
        state.ytLocalMuted = false;
        localStorage.setItem('asil_mute_yt', '0');
      }
      const iframe = $('ytIframe');
      try {
        iframe?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func: state.ytMicPaused ? 'pauseVideo' : 'playVideo', args: '' }),
          '*'
        );
      } catch {
        // ignore cross-origin postMessage
      }
      renderRoomYoutubeBar();
    });
    $('micMiniYtStopBtn')?.addEventListener('click', async () => {
      try {
        const res = await api('/api/chat/youtube', { method: 'POST', body: { roomId: state.currentRoom?.id, url: '', isPlaying: false } });
        if (res?.room && state.currentRoom) {
          state.currentRoom = res.room;
          renderRoomYoutubeBar();
        }
      } catch (err) {
        showToast(err.message, true);
      }
    });
    $('ytCompactCloseBtn')?.addEventListener('click', async () => {
      const r = state.currentRoom;
      if (!r) return;
      const isOnMic = (state.mics || []).some((m) => m.holderKey === state.user?.key);
      const canStopYt = Boolean(state.isRoomManager || (r.youtube_by_key && r.youtube_by_key === state.user?.key) || isOnMic);
      if (canStopYt) {
        try {
          const res = await api('/api/chat/youtube', { method: 'POST', body: { roomId: r.id, url: '', isPlaying: false } });
          if (res?.room) {
            state.currentRoom = res.room;
            renderRoomYoutubeBar();
            return;
          }
        } catch {
          // fallback to local close
        }
      }
      state.ytLocalClosedVideoId = r.youtube_video_id || '';
      renderRoomYoutubeBar();
    });
    $('ytSearchBtn')?.addEventListener('click', () => {
      performYouTubeSearch($('ytSearchInput')?.value || '');
    });
    $('ytSearchInput')?.addEventListener('input', () => {
      clearTimeout(state.ytSearchTimer);
      const q = ($('ytSearchInput')?.value || '').trim();
      if (!q) {
        $('ytSearchResults')?.classList.add('hidden');
        return;
      }
      if (q.length >= 2) {
        state.ytSearchTimer = setTimeout(() => performYouTubeSearch(q), 380);
      }
    });
    $('ytSearchInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(state.ytSearchTimer);
        performYouTubeSearch($('ytSearchInput').value);
      }
    });
    $('ytStopBtn')?.addEventListener('click', async () => {
      try {
        const res = await api('/api/chat/youtube', { method: 'POST', body: { roomId: state.currentRoom?.id, url: '', isPlaying: false } });
        if (res?.room) {
          state.currentRoom = res.room;
          renderRoomYoutubeBar();
        }
      } catch (err) {
        showToast(err.message, true);
      }
    });

    // Bottom bar & messaging
    $('cancelReplyBtn')?.addEventListener('click', clearReplyTarget);
    $('sendMsgBtn')?.addEventListener('click', sendTextMessage);
    const msgInputEl = $('messageInput');
    const isPasteBlockedForMe = () => !isOwnerUserObj(state.user) && !hasPerm('paste_text');
    let lastPasteBlockedToastAt = 0;
    const notifyPasteBlocked = () => {
      const now = Date.now();
      if (now - lastPasteBlockedToastAt < 900) return;
      lastPasteBlockedToastAt = now;
      showToast('تم إيقاف ميزة لصق النصوص لرتبتك من قبل الإدارة', true);
    };
    let lastAllowedMsgInputVal = msgInputEl ? String(msgInputEl.value || '') : '';
    msgInputEl?.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (String(e.key || '').toLowerCase() === 'v' || e.code === 'KeyV')) {
        if (isPasteBlockedForMe()) {
          e.preventDefault();
          e.stopPropagation();
          notifyPasteBlocked();
          return false;
        }
      }
      if (e.shiftKey && e.key === 'Insert') {
        if (isPasteBlockedForMe()) {
          e.preventDefault();
          e.stopPropagation();
          notifyPasteBlocked();
          return false;
        }
      }
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendTextMessage();
      }
    });
    const stopTypingLater = () => {
      state.typingTimeout = null;
      state._lastTypingEmitAt = 0;
      window.AsilRealtime?.setTyping(false);
    };
    msgInputEl?.addEventListener('beforeinput', (e) => {
      if (!isPasteBlockedForMe()) return;
      const iType = String(e.inputType || '');
      if (iType === 'insertFromPaste' || iType === 'insertFromPasteAsQuotation' || iType === 'insertFromDrop') {
        e.preventDefault();
        e.stopPropagation();
        notifyPasteBlocked();
        return false;
      }
    });
    msgInputEl?.addEventListener('paste', (e) => {
      if (isPasteBlockedForMe()) {
        e.preventDefault();
        e.stopPropagation();
        notifyPasteBlocked();
        return false;
      }
      setTimeout(() => {
        if (!isOwnerUserObj(state.user)) {
          const maxLen = getUserMaxMessageLength(state.user, state.settings);
          if (Number.isFinite(maxLen) && msgInputEl.value.length > maxLen) {
            msgInputEl.value = msgInputEl.value.slice(0, maxLen);
          }
        }
        lastAllowedMsgInputVal = msgInputEl.value;
        syncMessageCharLimitAndCounter();
      }, 0);
    });
    msgInputEl?.addEventListener('input', (e) => {
      const iType = String(e?.inputType || '');
      if (isPasteBlockedForMe() && (iType === 'insertFromPaste' || iType === 'insertFromPasteAsQuotation' || iType === 'insertFromDrop')) {
        msgInputEl.value = lastAllowedMsgInputVal;
        notifyPasteBlocked();
        syncMessageCharLimitAndCounter();
        return;
      }
      if (!isOwnerUserObj(state.user)) {
        const maxLen = getUserMaxMessageLength(state.user, state.settings);
        if (Number.isFinite(maxLen) && msgInputEl.value.length > maxLen) {
          msgInputEl.value = msgInputEl.value.slice(0, maxLen);
        }
      }
      lastAllowedMsgInputVal = msgInputEl.value;
      syncMessageCharLimitAndCounter();
      if (state.mentionedUserId && state.mentionedUserName) {
        if (!doesInputContainCleanName(msgInputEl.value, state.mentionedUserName)) {
          state.mentionedUserId = null;
          state.mentionedUserName = '';
        }
      }
      const now = Date.now();
      if (!state._lastTypingEmitAt || now - state._lastTypingEmitAt >= 900) {
        state._lastTypingEmitAt = now;
        window.AsilRealtime?.setTyping(true);
      }
      if (state.typingTimeout) clearTimeout(state.typingTimeout);
      state.typingTimeout = setTimeout(stopTypingLater, 1600);
    });
    syncMessageCharLimitAndCounter();

    $('chatImageFileInput')?.addEventListener('change', async (e) => {
      const rawFile = e.target.files[0];
      if (!rawFile) return;
      try {
        showToast('جاري ضغط وحفظ الصورة...');
        const processed = await processAppImageFile(rawFile, 'chat_image');
        const up = await api('/api/upload/image', {
          method: 'POST',
          timeoutMs: 0,
          body: { imageData: processed.dataUrl, fileName: processed.fileName || 'chat.jpg' }
        });
        if (!up?.url) {
          throw new Error('لم يرجع الخادم رابط الصورة المحفوظة، يرجى المحاولة مرة أخرى.');
        }
        const imgPayload = { roomId: state.currentRoom?.id, msgType: 'image', mediaUrl: up.url, clientMsgId: `img_${Date.now()}` };
        const res = typeof window.AsilRealtime?.sendMessage === 'function'
          ? await window.AsilRealtime.sendMessage(imgPayload)
          : await api('/api/chat/messages', { method: 'POST', timeoutMs: 0, body: imgPayload });
        const savedImg = res?.message || res?.msg;
        if (savedImg) appendOrReconcileMessage(savedImg);
        showToast('تم الحفظ ✓ — تم إرسال الصورة.');
      } catch (err) {
        showToast(err?.message || 'تعذر رفع أو إرسال الصورة، يرجى المحاولة مرة أخرى.', true);
      } finally {
        e.target.value = '';
      }
    });

    const syncDiceButtonCooldownUi = () => {
      const btn = $('plusDiceRollBtn');
      const tag = $('plusDiceCooldownTag');
      if (!btn || !tag) return;
      const elapsed = Date.now() - (state.lastDiceRollAt || 0);
      const remMs = DICE_COOLDOWN_MS - elapsed;
      if (remMs > 0) {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
        const remSec = Math.ceil(remMs / 1000);
        btn.classList.add('is-cooldown');
        tag.textContent = `${remSec}ث`;
        tag.classList.remove('hidden');
      } else {
        btn.classList.remove('is-cooldown');
        tag.textContent = '';
        tag.classList.add('hidden');
        if (state.diceCooldownTimer) {
          clearInterval(state.diceCooldownTimer);
          state.diceCooldownTimer = null;
        }
      }
    };

    $('chatPlusMenuBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const pop = $('chatPlusPopover');
      if (!pop) return;
      const willOpen = pop.classList.contains('hidden');
      $('emojiPopover')?.classList.add('hidden');
      closeChatYoutubePopover();
      if (willOpen) {
        syncDiceButtonCooldownUi();
        syncPlusDiceGoldenUi();
        if (state.currentRoom?.id) ensureRoomGoldenDiceNumber(state.currentRoom.id).catch(() => {});
      }
      pop.classList.toggle('hidden', !willOpen);
      $('chatPlusMenuBtn')?.classList.toggle('is-open', willOpen);
      $('chatPlusMenuBtn')?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    $('plusImageBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeChatPlusMenu();
      $('quickImageUploadBtn')?.click();
    });

    $('plusYoutubeBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeChatPlusMenu();
      if (Number(state.settings?.feat_youtube) === 0 && state.user?.role !== 'site_owner') {
        return showToast('ميزة اليوتيوب متوقفة مؤقتاً من قبل المالك.', true);
      }
      if (state.user?.role !== 'site_owner' && !hasPerm('youtube')) {
        return showToast('مشاركة يوتيوب في الدردشة غير متاحة لرتبتك الحالية.', true);
      }
      $('chatYtSearchPopover')?.classList.remove('hidden');
      $('chatYtSearchInput')?.focus();
    });

    $('plusDiceRollBtn')?.addEventListener('click', async (e) => {
      e.stopPropagation();
      const elapsed = Date.now() - (state.lastDiceRollAt || 0);
      if (elapsed < DICE_COOLDOWN_MS) {
        const remSec = Math.ceil((DICE_COOLDOWN_MS - elapsed) / 1000);
        syncDiceButtonCooldownUi();
        showToast(`⏳ انتظر ${remSec} ثوانٍ قبل رمي النرد مرة أخرى.`, true);
        return;
      }
      const roomId = state.currentRoom?.id;
      if (!roomId || !state.user) return;
      state.lastDiceRollAt = Date.now();
      syncDiceButtonCooldownUi();
      if (state.diceCooldownTimer) clearInterval(state.diceCooldownTimer);
      state.diceCooldownTimer = setInterval(syncDiceButtonCooldownUi, 350);
      closeChatPlusMenu();

      const goldenNumber = await ensureRoomGoldenDiceNumber(roomId);
      const rolled = Math.floor(Math.random() * 6) + 1;
      const isRegisteredMember = Boolean(state.user && !state.user.isGuest && state.user.userId);
      let winClaim = null;
      if (isRegisteredMember && rolled === goldenNumber) {
        winClaim = await attemptDiceWinFirebaseClaim(roomId, rolled, state.user);
        if (winClaim?.won) {
          state.roomGoldenDice[roomId] = winClaim.nextGolden;
          syncPlusDiceGoldenUi();
          state._diceCoinsFloor = {
            prevCoins: winClaim.prevCoins,
            minCoins: winClaim.nextCoins,
            expiresAt: Date.now() + 9000
          };
          state.user = { ...state.user, coins: winClaim.nextCoins };
          if (state.token) persistSessionState(state.user, state.token);
        } else if (winClaim?.currentGolden >= 1 && winClaim.currentGolden <= 6) {
          state.roomGoldenDice[roomId] = winClaim.currentGolden;
          syncPlusDiceGoldenUi();
        }
      }

      const msgText = winClaim?.won
        ? `🎲🏆 رمى النرد وحصل على الرقم: [${rolled}] • فاز بـ 5 روبي 🎉 • الذهبي الجديد: [${winClaim.nextGolden}]`
        : `🎲 رمى النرد وحصل على الرقم: [${rolled}]`;
      await dispatchRoomTextMessage(msgText, { fromComposer: false });
    });

    $('chatYtSearchCloseBtn')?.addEventListener('click', closeChatYoutubePopover);
    $('chatYtSearchGoBtn')?.addEventListener('click', () => {
      performChatYoutubeSearch($('chatYtSearchInput')?.value || '');
    });
    $('chatYtSearchInput')?.addEventListener('input', () => {
      clearTimeout(state.chatYtSearchTimer);
      const q = ($('chatYtSearchInput')?.value || '').trim();
      if (!q) {
        if ($('chatYtSearchResults')) {
          $('chatYtSearchResults').innerHTML = '<div class="chat-yt-empty">اكتب اسم المقطع في اليوتيوب واضغط بحث لمشاركته في الدردشة.</div>';
        }
        return;
      }
      if (q.length >= 2) {
        state.chatYtSearchTimer = setTimeout(() => performChatYoutubeSearch(q), 380);
      }
    });
    $('chatYtSearchInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(state.chatYtSearchTimer);
        performChatYoutubeSearch($('chatYtSearchInput')?.value || '');
      }
    });

    $('chatFeed')?.addEventListener('click', (e) => {
      const linkEl = e.target?.closest?.('[data-internal-link]');
      if (!linkEl) return;
      e.preventDefault();
      e.stopPropagation();
      const url = String(linkEl.getAttribute('data-internal-link') || '').trim();
      if (!isAllowedOwnChatInternalUrl(url)) return;
      if (/Android/i.test(navigator.userAgent)) {
        const cleanUrl = url.replace(/^https?:\/\//i, '');
        window.location.href = `intent://${cleanUrl}#Intent;scheme=https;action=android.intent.action.VIEW;category=android.intent.category.BROWSABLE;package=com.google.android.googlequicksearchbox;S.browser_fallback_url=${encodeURIComponent(url)};end`;
      } else {
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    });

    $('chatFeed')?.addEventListener('scroll', () => {
      if (!isExclusiveOwnerObj(state.user) || state.olderHistoryLoading || !state.olderHistoryHasMore) return;
      if (_chatFeedScrollRaf) return;
      _chatFeedScrollRaf = requestAnimationFrame(() => {
        _chatFeedScrollRaf = 0;
        if (isExclusiveOwnerObj(state.user) && ($('chatFeed')?.scrollTop || 0) <= 48) {
          maybeLoadOlderOwnerMessages();
        }
      });
    }, { passive: true });

    // Emoji Popover
    $('emojiPickerBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      closeChatPlusMenu();
      closeChatYoutubePopover();
      const pop = $('emojiPopover');
      if (!pop) return;
      const willOpen = pop.classList.contains('hidden');
      pop.classList.toggle('hidden', !willOpen);
      if (willOpen) {
        renderEmojiPopoverTabs();
        positionEmojiPopover();
        renderEmojiPopoverGrid();
      }
    });
    $('emojiPopoverTabs')?.addEventListener('click', (e) => {
      const b = e.target.closest('.ep-tab');
      if (!b) return;
      const nextTab = b.dataset.epTab;
      if (!nextTab) return;
      state.activeEmojiTab = nextTab;
      renderEmojiPopoverTabs();
      renderEmojiPopoverGrid();
      const grid = $('emojiPopoverGrid');
      if (grid) {
        grid.scrollTop = 0;
        grid.dataset.lastTab = nextTab;
      }
    });

    // Voice note recorder
    $('voiceRecordBtn')?.addEventListener('click', async () => {
      if (state.isRecordingAudio && state.mediaRecorder) {
        state.mediaRecorder.stop();
        state.isRecordingAudio = false;
        $('voiceRecordBtn')?.classList.remove('recording');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        state.recordedChunks = [];
        const mr = new MediaRecorder(stream);
        state.mediaRecorder = mr;
        mr.ondataavailable = (ev) => {
          if (ev.data.size > 0) state.recordedChunks.push(ev.data);
        };
        mr.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          const blob = new Blob(state.recordedChunks, { type: 'audio/webm' });
          const fd = new FormData();
          fd.append('file', blob, 'voice.webm');
          try {
            const up = await api('/api/upload/audio', { method: 'POST', body: fd });
            const audPayload = { roomId: state.currentRoom?.id, msgType: 'audio', mediaUrl: up.url, clientMsgId: `aud_${Date.now()}` };
            const res = typeof window.AsilRealtime?.sendMessage === 'function'
              ? await window.AsilRealtime.sendMessage(audPayload)
              : await api('/api/chat/messages', { method: 'POST', body: audPayload });
            const savedAud = res?.message || res?.msg;
            if (savedAud) appendOrReconcileMessage(savedAud);
          } catch (err) {
            showToast(err.message, true);
          }
        };
        mr.start();
        state.isRecordingAudio = true;
        $('voiceRecordBtn')?.classList.add('recording');
        showToast('🎙️ جاري تسجيل الصوت... اضغط مجدداً للإرسال.');
      } catch {
        showToast('تعذر الوصول للميكروفون.', true);
      }
    });

    // Customize Classic 4-Tab Modal actions
    document.querySelectorAll('#customizeModal .cust-tab').forEach((b) => {
      b.addEventListener('click', () => switchCustomizeTab(b.dataset.custTab));
    });
    document.querySelectorAll('#customizeModal [data-acct-action]').forEach((b) => {
      b.addEventListener('click', () => openCustomizeSubModal(b.dataset.acctAction));
    });
    document.querySelectorAll('#customizeModal [data-opt-action]').forEach((b) => {
      b.addEventListener('click', () => openCustomizeSubModal(b.dataset.optAction));
    });
    document.querySelectorAll('#customizeModal [data-addon-card]').forEach((b) => {
      b.addEventListener('click', () => openCustomizeSubModal(b.dataset.addonCard));
    });
    $('custAdminQuickNewsBtn')?.addEventListener('click', async () => {
      closeModal('customizeModal');
      await openNewsModal({ openComposer: true });
    });
    $('custAdminQuickBroadcastBtn')?.addEventListener('click', () => {
      const u = state.user;
      if (!u || u.isGuest) return;
      if (!isExclusiveOwnerObj(u) && !hasPerm('access_panel')) {
        return showToast('ليست لديك صلاحية إرسال إعلان إداري.', true);
      }
      closeModal('customizeModal');
      if ($('quickBcTitleInput')) $('quickBcTitleInput').value = '📢 إعلان إداري عاجل';
      if ($('quickBcContentInput')) $('quickBcContentInput').value = '';
      if ($('quickBcError')) {
        $('quickBcError').textContent = '';
        $('quickBcError').classList.add('hidden');
      }
      openModal('quickAdminBroadcastModal');
      requestAnimationFrame(() => $('quickBcContentInput')?.focus());
    });
    $('custOpenFullAdminPanelBtn')?.addEventListener('click', () => {
      closeModal('customizeModal');
      openAdminPanel('ranks_matrix');
    });
    $('quickAdminBroadcastForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const u = state.user;
      if (!u || u.isGuest) return;
      const errEl = $('quickBcError');
      const setErr = (msg) => {
        if (!errEl) return;
        errEl.textContent = msg || '';
        errEl.classList.toggle('hidden', !msg);
      };
      setErr('');
      const title = String($('quickBcTitleInput')?.value || '📢 إعلان إداري عاجل').trim().slice(0, 80);
      const content = String($('quickBcContentInput')?.value || '').trim().slice(0, 500);
      if (content.length < 2) {
        return setErr('يرجى كتابة نص الإعلان الإداري أولاً.');
      }
      const btn = $('quickBcSubmitBtn');
      const origHtml = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري البث...';
      }
      try {
        if (isExclusiveOwnerObj(u)) {
          await api('/api/owner/action', {
            method: 'POST',
            body: {
              action: 'global_broadcast',
              title: title || '📢 إعلان إداري عاجل',
              content,
              textColor: '#fef3c7',
              fontFamily: 'Cairo, sans-serif',
              cardStyle: 'breaking_glow'
            }
          });
          showToast('تم إرسال الإعلان الإداري العام لكل الغرف!');
        } else {
          if (!hasPerm('access_panel')) {
            throw new Error('ليست لديك صلاحية إرسال إعلان إداري.');
          }
          const targetRoomId = state.currentRoom?.id || 'general';
          const formatted = title ? `${title}: ${content}` : content;
          const res = await api('/api/chat/messages', {
            method: 'POST',
            body: {
              roomId: targetRoomId,
              msgType: 'text',
              isAdminNotice: true,
              content: formatted
            }
          });
          const savedMsg = res?.message || res?.msg;
          if (savedMsg) appendOrReconcileMessage(savedMsg);
          showToast('تم إرسال الإعلان الإداري في الغرفة!');
        }
        closeModal('quickAdminBroadcastModal');
      } catch (err) {
        setErr(err?.message || 'تعذر إرسال الإعلان.');
      } finally {
        if (btn && document.body.contains(btn)) {
          btn.disabled = false;
          btn.innerHTML = origHtml || '<i class="fa-solid fa-rocket"></i> بث الإعلان للجميع';
        }
      }
    });
    $('custClaimLuckyBoxBtn')?.addEventListener('click', async () => {
      await claimDailyLuckyBox();
      updateCustomizePreview();
    });
    $('custSubEditorCloseBtn')?.addEventListener('click', closeCustomizeSubModal);
    $('custSubEditorModal')?.addEventListener('click', (e) => {
      if (e.target === $('custSubEditorModal')) closeCustomizeSubModal();
    });
    $('custSavePendingMediaBtn')?.addEventListener('click', () => saveCustomizeProfile(false));
    $('custCancelPendingMediaBtn')?.addEventListener('click', () => {
      if (typeof clearPendingProfileMediaPreviews === 'function') {
        clearPendingProfileMediaPreviews();
      } else {
        state.pendingAvatarDataUrl = undefined;
        state.pendingCoverDataUrl = undefined;
        state.pendingAvatarBlob = null;
        state.pendingCoverBlob = null;
      }
      updateCustomizePreview();
      showToast('تم إلغاء معاينة الصورة الجديدة.');
    });
    $('custCoverPreviewToggleBtn')?.addEventListener('click', async () => {
      if (!state.user) return;
      const u = state.user;
      const previewUser = {
        ...u,
        avatarUrl: state.pendingAvatarDataUrl !== undefined ? state.pendingAvatarDataUrl : (u.avatarUrl || ''),
        coverUrl: state.pendingCoverDataUrl !== undefined ? state.pendingCoverDataUrl : (u.coverUrl || '')
      };
      state.returnToCustomizeFromPreview = true;
      $('customizeModal')?.classList.add('hidden');
      await openQuickUserModal(previewUser, { isSelfPreview: true });
    });

    $('custUploadAvatarBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const canAv = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_avatar', 'member'));
      if (!canAv || $('custAvatarFile')?.disabled) {
        e.preventDefault();
        showToast('تغيير الصورة الشخصية مقيّد حالياً لرتبة أعلى من رتبتك.', true);
      }
    });
    $('custUploadAvatarBtn')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const canAv = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_avatar', 'member'));
        if (!canAv || $('custAvatarFile')?.disabled) {
          showToast('تغيير الصورة الشخصية مقيّد حالياً لرتبة أعلى من رتبتك.', true);
          return;
        }
        $('custAvatarFile')?.click();
      }
    });
    $('custAvatarFile')?.addEventListener('change', async () => {
      const rawFile = $('custAvatarFile').files[0];
      if (!rawFile) return;
      try {
        const canAv = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_avatar', 'member'));
        if (!canAv) {
          throw new Error('تغيير الصورة الشخصية مقيّد حالياً لرتبة أعلى من رتبتك.');
        }
        const isGif = await isGifUploadFile(rawFile);
        if (isGif && !canUploadAnimatedGif(state.user)) {
          throw new Error('رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.');
        }
        const processed = await processAppImageFile(rawFile, 'avatar');
        revokeBlobUrlSafe(state.pendingAvatarDataUrl);
        state.pendingAvatarBlob = processed.file;
        state.pendingAvatarDataUrl = processed.dataUrl || URL.createObjectURL(processed.file);
        updateCustomizePreview();
        const kbSize = Math.max(1, Math.round((processed.sizeBytes || processed.file.size || 0) / 1024));
        showToast(`تم تجهيز الصورة الشخصية (${kbSize}KB) — اضغط "حفظ الصورة" للتثبيت في Firebase.`);
      } catch (err) {
        showToast(err.message, true);
      } finally {
        $('custAvatarFile').value = '';
      }
    });
    $('custDeleteAvatarBtn')?.addEventListener('click', async () => {
      if (state.pendingAvatarBlob || (state.pendingAvatarDataUrl && state.pendingAvatarDataUrl !== (state.user?.avatarUrl || ''))) {
        revokeBlobUrlSafe(state.pendingAvatarDataUrl);
        state.pendingAvatarBlob = null;
        state.pendingAvatarDataUrl = state.user?.avatarUrl ? undefined : '';
        updateCustomizePreview();
        showToast('تم إلغاء معاينة الصورة المختارة.');
        return;
      }
      if (!confirm('حذف صورتك الشخصية الحالية؟')) return;
      try {
        const res = await api('/api/profile/avatar', { method: 'DELETE' });
        revokeBlobUrlSafe(state.pendingAvatarDataUrl);
        state.pendingAvatarBlob = null;
        state.pendingAvatarDataUrl = undefined;
        if (res?.user) state.user = res.user;
        else state.user.avatarUrl = '';
        patchUserInLists(state.user);
        updateCustomizePreview();
        renderUserIdentity();
        renderRoomUsers();
        showToast('تم حذف الصورة الشخصية.');
      } catch (err) {
        showToast(err.message, true);
      }
    });
    $('custUploadCoverBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const canCov = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_cover', 'member'));
      if (!canCov || $('custCoverFile')?.disabled) {
        e.preventDefault();
        showToast('تغيير صورة الغلاف مقيّد حالياً لرتبة أعلى من رتبتك.', true);
      }
    });
    $('custUploadCoverBtn')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const canCov = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_cover', 'member'));
        if (!canCov || $('custCoverFile')?.disabled) {
          showToast('تغيير صورة الغلاف مقيّد حالياً لرتبة أعلى من رتبتك.', true);
          return;
        }
        $('custCoverFile')?.click();
      }
    });
    $('custCoverFile')?.addEventListener('change', async () => {
      const rawFile = $('custCoverFile').files[0];
      if (!rawFile) return;
      try {
        const canCov = !state.user?.isGuest && (isExclusiveOwnerObj(state.user) || passesSettingRankThreshold('min_rank_cover', 'member'));
        if (!canCov) {
          throw new Error('تغيير صورة الغلاف مقيّد حالياً لرتبة أعلى من رتبتك.');
        }
        const isGif = await isGifUploadFile(rawFile);
        if (isGif && !canUploadAnimatedGif(state.user)) {
          throw new Error('رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.');
        }
        const processed = await processAppImageFile(rawFile, 'cover');
        revokeBlobUrlSafe(state.pendingCoverDataUrl);
        state.pendingCoverBlob = processed.file;
        state.pendingCoverDataUrl = processed.dataUrl || URL.createObjectURL(processed.file);
        updateCustomizePreview();
        const kbSize = Math.max(1, Math.round((processed.sizeBytes || processed.file.size || 0) / 1024));
        showToast(`تم تجهيز صورة الغلاف (${kbSize}KB) — اضغط "حفظ الصورة" للتثبيت في Firebase.`);
      } catch (err) {
        showToast(err.message, true);
      } finally {
        $('custCoverFile').value = '';
      }
    });
    $('custDeleteCoverBtn')?.addEventListener('click', async () => {
      if (state.pendingCoverBlob || (state.pendingCoverDataUrl && state.pendingCoverDataUrl !== (state.user?.coverUrl || ''))) {
        revokeBlobUrlSafe(state.pendingCoverDataUrl);
        state.pendingCoverBlob = null;
        state.pendingCoverDataUrl = state.user?.coverUrl ? undefined : '';
        updateCustomizePreview();
        showToast('تم إلغاء معاينة صورة الغلاف المختارة.');
        return;
      }
      if (!confirm('حذف صورة الغلاف الحالية؟')) return;
      try {
        const res = await api('/api/profile/cover', { method: 'DELETE' });
        revokeBlobUrlSafe(state.pendingCoverDataUrl);
        state.pendingCoverBlob = null;
        state.pendingCoverDataUrl = undefined;
        if (res?.user) state.user = res.user;
        else state.user.coverUrl = '';
        patchUserInLists(state.user);
        updateCustomizePreview();
        renderRoomUsers();
        showToast('تم حذف صورة الغلاف.');
      } catch (err) {
        showToast(err.message, true);
      }
    });
    $('custMusicFile')?.addEventListener('change', async () => {
      const file = $('custMusicFile').files?.[0];
      if (!file) return;
      try {
        await handleProfileMusicFileUpload(file);
      } finally {
        $('custMusicFile').value = '';
      }
    });

    // Leaderboards Tabs
    document.querySelectorAll('.lb-tab:not(.store-tab)').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('.lb-tab:not(.store-tab)').forEach((x) => x.classList.toggle('active', x === b));
        renderLeaderboardBody(b.dataset.lbTab);
      });
    });

    requestAnimationFrame(() => {
      ensureStoreUiMounted();
      syncConditionalModerationAndRoomUi();
      refreshLucideIcons();
    });
  }

  let eventsBound = false;
  function bindEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const showAuthError = (msg) => {
      const box = $('authError');
      if (!box) return;
      if (!msg) {
        box.textContent = '';
        box.classList.add('hidden');
      } else {
        box.textContent = msg;
        box.classList.remove('hidden');
      }
    };

    document.querySelectorAll('.auth-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.authTab || 'login';
        document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b === btn));
        $('loginForm')?.classList.toggle('hidden', tab !== 'login');
        $('registerForm')?.classList.toggle('hidden', tab !== 'register');
        $('guestForm')?.classList.toggle('hidden', tab !== 'guest');
        showAuthError('');
      });
    });

    $('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showAuthError('');
      const identifier = String($('loginIdentifier')?.value || '').trim();
      const password = String($('loginPassword')?.value || '');
      if (!identifier || !password) {
        showAuthError('يرجى إدخال اسم المستخدم أو البريد الإلكتروني وكلمة المرور.');
        return;
      }
      const btn = $('loginForm')?.querySelector('button[type="submit"]');
      if (btn) {
        if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الدخول...';
      }
      try {
        const res = await api('/api/login', {
          method: 'POST',
          body: { identifier, password }
        });
        if (!res?.token || !res?.user) throw new Error('تعذر إتمام تسجيل الدخول.');
        enterApp(res.user, res.token, { freshLogin: true, sessionId: res.sessionId });
      } catch (err) {
        showAuthError(err?.message || 'فشل تسجيل الدخول.');
      } finally {
        if (btn) {
          btn.disabled = false;
          if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        }
      }
    });

    $('registerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showAuthError('');
      const username = String($('regUsername')?.value || '').trim();
      const email = String($('regEmail')?.value || '').trim();
      const password = String($('regPassword')?.value || '');
      const invitedBy = String(localStorage.getItem(REF_KEY) || '').trim();
      if (!username || !email || !password) {
        showAuthError('يرجى إكمال جميع الحقول المطلوبة.');
        return;
      }
      const btn = $('registerForm')?.querySelector('button[type="submit"]');
      if (btn) {
        if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري إنشاء الحساب...';
      }
      try {
        const res = await api('/api/register', {
          method: 'POST',
          body: { username, email, password, invitedBy }
        });
        if (!res?.token || !res?.user) throw new Error('تعذر إنشاء الحساب.');
        enterApp(res.user, res.token, { freshLogin: true, sessionId: res.sessionId });
      } catch (err) {
        showAuthError(err?.message || 'فشل إنشاء الحساب.');
      } finally {
        if (btn) {
          btn.disabled = false;
          if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        }
      }
    });

    $('guestForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      showAuthError('');
      const name = String($('guestName')?.value || '').trim();
      if (name.length < 2) {
        showAuthError('يرجى إدخال اسم مستعار لا يقل عن حرفين.');
        return;
      }
      let guestKey = '';
      try {
        const savedGuest = JSON.parse(localStorage.getItem(GUEST_PROFILE_KEY) || 'null');
        if (savedGuest?.key) guestKey = String(savedGuest.key);
      } catch {
        // ignore
      }
      const btn = $('guestForm')?.querySelector('button[type="submit"]');
      if (btn) {
        if (!btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الدخول...';
      }
      try {
        const res = await api('/api/guest', {
          method: 'POST',
          body: { name, guestKey }
        });
        if (!res?.token || !res?.user) throw new Error('تعذر دخول الزائر.');
        enterApp(res.user, res.token, { freshLogin: true, sessionId: res.sessionId });
      } catch (err) {
        showAuthError(err?.message || 'تعذر دخول الزائر.');
      } finally {
        if (btn) {
          btn.disabled = false;
          if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        }
      }
    });

    $('authBackToChatBtn')?.addEventListener('click', () => {
      if (state.token && state.user) {
        ensureChatAppShellMounted();
        ensureStoreUiMounted();
        syncConditionalModerationAndRoomUi();
        $('authView')?.classList.add('hidden');
        $('appView')?.classList.remove('hidden');
        state.guestRegisterReturnToChat = false;
      }
    });

    document.addEventListener('click', (e) => {
      if (state.activeSlideDrawer !== 'pm') return;
      const drawer = $('slideSheetDrawer');
      if (!drawer || !drawer.classList.contains('open')) return;
      const t = e.target;
      if (
        drawer.contains(t) ||
        t.closest('#topPmBtn, #quPmBtn, #quickUserModal, .compact-pm-alert-card, .pm-conv-card, #backToPmListBtn, #pmComposeSendBtn')
      ) {
        return;
      }
      if (t.closest('#messagesContainer, #chatStage, .chat-stage, .chat-composer-bar, #topHeaderBar, .top-header-bar')) {
        closeSlideSheetDrawer();
      }
    });

    // Global mobile audio autoplay unlock on user interaction
    ['pointerdown', 'touchstart', 'click'].forEach((evt) => {
      document.addEventListener(evt, () => unlockMobileAudioPlayback(), { passive: true });
    });

    // Global broken-image SVG fallback protection
    document.addEventListener('error', (e) => {
      const img = e.target;
      if (!img || img.tagName !== 'IMG' || img.dataset.fallbackApplied === '1') return;
      img.dataset.fallbackApplied = '1';
      if (img.classList.contains('avatar-frame-img-overlay')) {
        img.classList.add('hidden');
        return;
      }
      if (img.id === 'roomBannerImg' || img.closest('[data-drawer-room-id]') || img.src.includes('/assets/rooms/')) {
        img.src = DEFAULT_ROOM_SVG;
        return;
      }
      if (img.id === 'authSiteLogo') {
        img.src = DEFAULT_LOGO_SVG;
        return;
      }
      img.src = DEFAULT_AVATAR_SVG;
    }, true);

    window.addEventListener('resize', () => {
      if (_resizeRaf) return;
      _resizeRaf = requestAnimationFrame(() => {
        _resizeRaf = 0;
        if ($('emojiPopover') && !$('emojiPopover').classList.contains('hidden')) positionEmojiPopover();
        if (state.activeSlideDrawer === 'pm') positionPmPopupViewport();
      });
    }, { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', positionPmPopupViewport, { passive: true });
      window.visualViewport.addEventListener('scroll', positionPmPopupViewport, { passive: true });
    }

    // Dismiss popovers on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.profile-trigger-wrap')) $('profileDropdown')?.classList.add('hidden');
      if (!e.target.closest('#emojiPopover') && !e.target.closest('#emojiPickerBtn')) $('emojiPopover')?.classList.add('hidden');
      if (!e.target.closest('#chatPlusPopover') && !e.target.closest('#chatPlusWrap')) closeChatPlusMenu();
      if (!e.target.closest('#chatYtSearchPopover') && !e.target.closest('#plusYoutubeBtn')) closeChatYoutubePopover();
      if (!e.target.closest('#radioPopover') && !e.target.closest('#footerRadioSwitchBtn')) $('radioPopover')?.classList.add('hidden');
      if (!e.target.closest('#micSlotActionMenu') && !e.target.closest('.mic-slot-btn')) closeMicSlotActionMenu();
      if (!e.target.closest('.msg-actions-wrap') && !e.target.closest('.wall-post-menu-wrap')) {
        document.querySelectorAll('.msg-dots-menu').forEach((m) => m.classList.add('hidden'));
      }
    });

    // Resume realtime listeners & pause GPU animations/loops cleanly when tab/app is backgrounded
    let _lastForegroundSyncAt = 0;
    let _lastVersionCheckAt = Date.now();
    const handleForegroundResume = (evt) => {
      const isHidden = document.visibilityState === 'hidden';
      document.body.classList.toggle('page-visibility-hidden', isHidden);
      if (isHidden) {
        stopMicWaveformLoop();
        if (roomUsersRafId) {
          cancelAnimationFrame(roomUsersRafId);
          roomUsersRafId = 0;
        }
        if (state.muteTimer) {
          clearInterval(state.muteTimer);
          state.muteTimer = null;
        }
        if (state.diceCooldownTimer) {
          clearInterval(state.diceCooldownTimer);
          state.diceCooldownTimer = null;
        }
        return;
      }
      syncMicWaveLoop();
      if (state.activeMute && Number(state.activeMute.expiresAtMs || 0) > Date.now() && !state.muteTimer) {
        updateMutedStateUI(state.activeMute);
      }
      if (state.lastDiceRollAt && Date.now() - state.lastDiceRollAt < DICE_COOLDOWN_MS && !state.diceCooldownTimer) {
        syncDiceButtonCooldownUi();
        state.diceCooldownTimer = setInterval(syncDiceButtonCooldownUi, 350);
      }
      const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
      const now = Date.now();
      if (isOnline && (evt?.persisted || now - _lastVersionCheckAt > 30000 || state.pendingAppUpdateVersion)) {
        _lastVersionCheckAt = now;
        checkServerVersionFresh({ immediateIfPersisted: Boolean(evt?.persisted) });
      }
      if (!state.token || !state.user || !$('appView') || $('appView').classList.contains('hidden')) return;
      if (now - _lastForegroundSyncAt < 1800) return;
      _lastForegroundSyncAt = now;
      if (!state.realtimeActive) {
        connectRealtime(state.currentRoom?.id || localStorage.getItem(ROOM_KEY) || 'general', { isSessionRestore: true });
      } else if (!state.currentRoom?.id) {
        joinRoomWithPrompt(localStorage.getItem(ROOM_KEY) || 'general');
      } else {
        window.AsilRealtime?.resumeOnForeground?.();
      }
    };
    document.addEventListener('visibilitychange', handleForegroundResume);
    window.addEventListener('pageshow', handleForegroundResume);
    window.addEventListener('online', handleForegroundResume);
  }

  let _autoReloadInFlight = false;
  function triggerCacheBypassReload(targetVersion, opts = {}) {
    const nextVer = String(targetVersion || '').trim();
    if (!nextVer || !CLIENT_BUILD_VERSION || nextVer === CLIENT_BUILD_VERSION || _autoReloadInFlight) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    const shortUpd = nextVer.slice(0, 12);
    try {
      const currentUpd = new URLSearchParams(window.location.search).get('_upd');
      if (currentUpd && currentUpd === shortUpd) {
        return false;
      }
    } catch {
      // ignore URL parsing error
    }
    try {
      const guard = JSON.parse(sessionStorage.getItem('asil_ver_reload_guard') || 'null');
      if (
        guard &&
        guard.from === CLIENT_BUILD_VERSION &&
        guard.to === nextVer &&
        Date.now() - Number(guard.ts || 0) < 600000
      ) {
        return false;
      }
      sessionStorage.setItem(
        'asil_ver_reload_guard',
        JSON.stringify({ from: CLIENT_BUILD_VERSION, to: nextVer, ts: Date.now() })
      );
    } catch {
      // ignore storage failure
    }
    _autoReloadInFlight = true;
    const goReload = () => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        _autoReloadInFlight = false;
        return;
      }
      try {
        const u = new URL(window.location.href);
        u.searchParams.set('_upd', shortUpd);
        window.location.replace(u.toString());
      } catch {
        window.location.reload();
      }
    };
    if (opts.delayedMs) {
      setTimeout(goReload, opts.delayedMs);
    } else {
      goReload();
    }
    return true;
  }

  function handleServerVersionMismatch(serverVer, opts = {}) {
    const ver = String(serverVer || '').trim();
    if (!ver || !CLIENT_BUILD_VERSION || ver === CLIENT_BUILD_VERSION) return false;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    const isVoiceBusy = Boolean(state.localStream || state.isRecordingAudio);
    if (opts.onBoot || opts.immediateIfPersisted) {
      return triggerCacheBypassReload(ver);
    }
    if (isVoiceBusy) {
      state.pendingAppUpdateVersion = ver;
      return false;
    }
    showToast('✨ يتوفر تحديث جديد للشات، جاري تحميل النسخة الأحدث تلقائياً...');
    return triggerCacheBypassReload(ver, { delayedMs: 850 });
  }

  async function checkServerVersionFresh(opts = {}) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
    try {
      const res = await fetch(`/api/version?_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return false;
      const data = await res.json().catch(() => null);
      const srvVer = String(data?.version || '').trim();
      if (srvVer && CLIENT_BUILD_VERSION && srvVer !== CLIENT_BUILD_VERSION) {
        return handleServerVersionMismatch(srvVer, opts);
      }
    } catch {
      // ignore transient network failure or offline interruption
    }
    return false;
  }

  function renderInlineMsgStyleBar() {
    const bar = $('inlineMsgStyleBar');
    if (!bar) return;
    const u = state.user || {};
    const isGuest = !u || u.isGuest;
    const isOwner = u.role === 'site_owner';
    const canMsgStyle = !isGuest && (isOwner || passesSettingRankThreshold('min_rank_msg_style', 'member'));
    const canNameStyle = !isGuest && (isOwner || passesSettingRankThreshold('min_rank_name_style', 'member'));
    if (!canMsgStyle) {
      bar.classList.add('hidden');
      return;
    }
    $('inlineMsgNameCustBtn')?.classList.toggle('hidden', !canNameStyle);

    const lockNote = $('inlineMsgLockNote');
    if (lockNote) lockNote.classList.add('hidden');

    const styleSet = state.settings || {};
    const defaultTextHex = /^#[0-9a-f]{6}$/i.test(styleSet.default_msg_text_color || '')
      ? styleSet.default_msg_text_color
      : (isCurrentStageDark() ? '#e2e8f0' : '#0f172a');
    const activeColor = (u.hasCustomMsgColor ? (u.textColor || defaultTextHex) : defaultTextHex).toLowerCase();
    if ($('inlineMsgColorPicker')) {
      $('inlineMsgColorPicker').value = /^#[0-9a-f]{6}$/i.test(activeColor) ? activeColor : defaultTextHex;
      $('inlineMsgColorPicker').disabled = false;
    }

    const swatchesEl = $('inlineMsgColorSwatches');
    if (swatchesEl) {
      swatchesEl.innerHTML = NAME_COLOR_SWATCHES.slice(0, 12).map((hex) => {
        const isAct = activeColor === hex.toLowerCase();
        return `<button type="button" class="inline-swatch-btn${isAct ? ' active' : ''}" data-msg-color="${hex}" style="background:${hex};" title="${hex}">${isAct ? '✓' : ''}</button>`;
      }).join('');
      swatchesEl.querySelectorAll('.inline-swatch-btn').forEach((b) => {
        b.addEventListener('click', () => saveInlineMsgStyle({ textColor: b.dataset.msgColor }));
      });
    }

    const curSize = Math.max(12, Math.min(20, Number(u.hasCustomMsgSize ? u.fontSize : styleSet.default_msg_font_size) || 14));
    bar.querySelectorAll('[data-msg-size]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.msgSize) === curSize);
      b.disabled = false;
    });
    const curStyle = (u.hasCustomMsgStyle ? u.fontStyle : styleSet.default_msg_font_style) || 'Normal';
    bar.querySelectorAll('[data-msg-style]').forEach((b) => {
      b.classList.toggle('active', b.dataset.msgStyle === curStyle);
      b.disabled = false;
    });
  }

  async function saveInlineMsgStyle(patch) {
    if (!state.user || state.user.isGuest) {
      return showToast('تنسيق خط الرسائل متاح للأعضاء المسجلين فقط.', true);
    }
    try {
      const res = await api('/api/profile/customize', { method: 'POST', body: patch });
      if (res?.user) state.user = res.user;
      renderInlineMsgStyleBar();
      renderUserIdentity();
      showToast('تم تطبيق تنسيق خط رسائلك فوراً!');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function bootstrap() {
    const allowAutoLogin = localStorage.getItem(LOGIN_AUTO_PREF_KEY) !== '0';
    if (!allowAutoLogin) {
      state.token = '';
      state.user = null;
    }
    if (state.token && allowAutoLogin) {
      $('authView')?.classList.add('hidden');
    }
    const refParam = new URLSearchParams(window.location.search).get('ref');
    if (refParam) localStorage.setItem(REF_KEY, String(refParam).trim());
    try {
      const savedGuest = JSON.parse(localStorage.getItem(GUEST_PROFILE_KEY) || 'null');
      if (savedGuest?.name && $('guestName') && !$('guestName').value) {
        $('guestName').value = savedGuest.name;
      }
    } catch {
      // ignore
    }

    bindEvents();
    hydrateLocalMirrorOnBoot();
    refreshLucideIcons();

    const idbSess = allowAutoLogin ? await readSessionFromIdb() : null;
    if (allowAutoLogin && !state.sessionId && idbSess?.sessionId) {
      state.sessionId = String(idbSess.sessionId);
    }
    if (allowAutoLogin && !state.token && idbSess?.token) {
      state.token = idbSess.token;
      persistSessionState(idbSess.user || null, state.token, state.sessionId);
    }

    let cachedUser = null;
    if (allowAutoLogin) {
      try {
        cachedUser = JSON.parse(localStorage.getItem(USER_CACHE_KEY) || 'null') || idbSess?.user || null;
      } catch {
        cachedUser = idbSess?.user || null;
      }
    }

    // Prevent login screen flash on refresh when an active persistent session exists
    if (allowAutoLogin && state.token) {
      $('authView')?.classList.add('hidden');
      if (cachedUser && cachedUser.key) {
        state.user = cachedUser;
        ensureChatAppShellMounted();
        $('appView')?.classList.remove('hidden');
        renderUserIdentity();
        requestAnimationFrame(() => {
          ensureStoreUiMounted();
          syncConditionalModerationAndRoomUi();
        });
      }
    }
    let isDeviceBannedOnBoot = false;
    try {
      const pub = await api('/api/settings/public', { cache: 'no-store' });
      if (pub?.buildVersion && handleServerVersionMismatch(pub.buildVersion, { onBoot: true })) {
        return;
      }
      if (pub?.deviceBan?.banned) {
        isDeviceBannedOnBoot = true;
        clearPersistedSession();
        state.token = '';
        state.user = null;
        teardownStoreUi();
        teardownModerationUi();
        teardownAdminUi();
        teardownChatAppShell();
        showBanBlockedScreen(pub.deviceBan);
        return;
      }
      if (pub?.settings) applySiteSettings(pub.settings);
      if (pub?.firebaseWebConfig) {
        state.firebaseWebConfig = pub.firebaseWebConfig;
        if (pub.firebaseWebConfig.apiKey) {
          window.AsilRealtime?.ensureFirebaseWebSdk?.(pub.firebaseWebConfig).catch(() => {});
        }
        if (state.token && state.user) {
          setTimeout(() => {
            if (!state.token || !state.user) return;
            attachExternalLinksFilterListener();
            attachEmojiSectionNamesListener();
            attachRolePermissionsListener();
            attachQuizExchangeRateListener();
            attachRadioStationsV3Listener();
            attachUserCustomPermissionsListener();
            attachRoomIconsListener();
            attachClientNotificationsFirestoreListener();
            attachRankPromotionBroadcastListener();
            attachRubyGiftBroadcastListener();
            captureAndSyncDeviceTelemetryOnce(state.user).catch(() => {});
          }, 0);
        }
      }
    } catch {
      // ignore
    }
    if (isDeviceBannedOnBoot) return;

    const tryAutoRecoverViaFirebaseAuth = async () => {
      if (!state.firebaseWebConfig?.apiKey || !window.AsilRealtime?.tryRestoreFirebaseAuthSession) {
        return false;
      }
      try {
        const fbUser = await window.AsilRealtime.tryRestoreFirebaseAuthSession(state.firebaseWebConfig);
        if (fbUser && (fbUser.idToken || fbUser.firebaseUid)) {
          const authRes = await api('/api/auth/firebase', {
            method: 'POST',
            body: {
              idToken: fbUser.idToken,
              firebaseUid: fbUser.firebaseUid,
              email: fbUser.email,
              displayName: fbUser.displayName,
              avatarUrl: fbUser.photoURL
            }
          });
          if (authRes?.user && authRes?.token) {
            enterApp(authRes.user, authRes.token, { sessionId: authRes.sessionId });
            return true;
          }
        }
      } catch (fbErr) {
        if (fbErr?.banned) {
          clearPersistedSession();
          state.token = '';
          state.user = null;
          teardownStoreUi();
          teardownModerationUi();
          teardownAdminUi();
          teardownChatAppShell();
          showBanBlockedScreen({ reason: fbErr.banReason || fbErr.message, banType: fbErr.banType });
          return 'banned';
        }
      }
      return false;
    };

    const restoreSessionWithRetry = async () => {
      if (!state.token) return false;
      try {
        const me = await api('/api/me');
        if (me?.user) {
          const effectiveToken = me.token || state.token;
          enterApp(me.user, effectiveToken, { sessionId: me.sessionId || state.sessionId });
          return true;
        }
      } catch (err) {
        if (err?.status === 401 || err?.status === 403) {
          if (err?.banned) {
            clearPersistedSession();
            state.token = '';
            state.user = null;
            teardownStoreUi();
            teardownModerationUi();
            teardownAdminUi();
            teardownChatAppShell();
            showBanBlockedScreen({ reason: err.banReason || err.message, banType: err.banType });
            return false;
          }
          if (err?.status === 401) {
            const fbRecovered = await tryAutoRecoverViaFirebaseAuth();
            if (fbRecovered === true) return true;
            if (fbRecovered === 'banned') return false;
          }
          clearPersistedSession();
          state.token = '';
          state.user = null;
          teardownStoreUi();
          teardownModerationUi();
          teardownAdminUi();
          teardownChatAppShell();
          if (err?.status === 403 && err?.message) {
            showToast(err.message, true);
            $('authView')?.classList.remove('hidden');
          } else {
            $('authView')?.classList.remove('hidden');
          }
          return false;
        }
        // Transient error: keep session active & silently retry without wiping persistence
        if (cachedUser && cachedUser.key) {
          enterApp(cachedUser, state.token);
        }
        setTimeout(() => {
          if (state.token && !state.realtimeActive) restoreSessionWithRetry();
        }, 4500);
      }
      return false;
    };

    if (allowAutoLogin && state.token) {
      await restoreSessionWithRetry();
    } else if (allowAutoLogin && state.firebaseWebConfig?.apiKey && window.AsilRealtime?.tryRestoreFirebaseAuthSession) {
      const restoredFb = await tryAutoRecoverViaFirebaseAuth();
      if (restoredFb === 'banned') return;
      if (!restoredFb) {
        $('authView')?.classList.remove('hidden');
      }
    } else {
      $('authView')?.classList.remove('hidden');
    }
    if (window.__asilNightAtmosInterval) clearInterval(window.__asilNightAtmosInterval);
    window.__asilNightAtmosInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && state.currentRoom && state.settings?.fx_night_atmosphere === 'auto' && state.userNightPref === 'follow') {
        renderRoomBanner();
      }
    }, 60000);
    if (window.__asilVersionCheckInterval) clearInterval(window.__asilVersionCheckInterval);
    window.__asilVersionCheckInterval = setInterval(() => {
      if (document.visibilityState === 'visible' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        checkServerVersionFresh();
      }
    }, 300000);
  }

  bootstrap();
})();
