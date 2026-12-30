(function () {
  'use strict';

  const DEFAULT_ICON_PRESETS = [
    '👑', '💎', '⭐', '🏆', '🛡️', '🦅', '⚜️', '🔥',
    '✨', '🎖️', '🔰', '💫', '🐉', '🦁', '🌟', '💍'
  ];

  const DEFAULT_BADGE_STYLES = [
    { id: 'gold_crown', label: 'تاج ذهبي ملكي مرصّع', iconClass: 'fa-solid fa-crown' },
    { id: 'crown_royal', label: 'تاج السيادة الملكي', iconClass: 'fa-solid fa-crown' },
    { id: 'ruby_crown', label: 'تاج الياقوت الأحمر', iconClass: 'fa-solid fa-crown' },
    { id: 'silver_crown', label: 'تاج فضي لامع', iconClass: 'fa-solid fa-crown' },
    { id: 'royal_trophy', label: 'كأس البطولة الذهبي', iconClass: 'fa-solid fa-trophy' },
    { id: 'diamond_trophy', label: 'كأس الماس الملكي', iconClass: 'fa-solid fa-trophy' },
    { id: 'emerald_trophy', label: 'كأس الزمرد المتلألئ', iconClass: 'fa-solid fa-trophy' },
    { id: 'gold_star', label: 'نجمة ذهبية متلألئة', iconClass: 'fa-solid fa-star' },
    { id: 'sapphire_star', label: 'نجمة الياقوت الزرقاء', iconClass: 'fa-solid fa-star' },
    { id: 'royal_shield', label: 'درع ذهبي ملكي', iconClass: 'fa-solid fa-shield-halved' },
    { id: 'silver_shield', label: 'درع الحماية الفضي', iconClass: 'fa-solid fa-shield' },
    { id: 'diamond_gem', label: 'ماسة براقة', iconClass: 'fa-solid fa-gem' },
    { id: 'gold_eagle', label: 'نسر ذهبي', iconClass: 'fa-solid fa-feather-pointed' },
    { id: 'neon_badge', label: 'شارة نيون حديثة', iconClass: 'fa-solid fa-certificate' },
    { id: 'diamond_medal', label: 'وسام ماسي متوهج', iconClass: 'fa-solid fa-gem' }
  ];

  const DEFAULT_RANK_SVGS = {
    gold_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#f59e0b" stroke="#78350f" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16v1.8H4z"/><circle cx="12" cy="4.2" r="1.4" fill="#ef4444"/><circle cx="4.5" cy="7.5" r="1.1" fill="#38bdf8"/><circle cx="19.5" cy="7.5" r="1.1" fill="#38bdf8"/></svg>',
    crown_royal: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#eab308" stroke="#713f12" stroke-width="1" d="M2.5 18.5h19L20 8l-4.8 4.2L12 4.5 8.8 12.2 4 8l-1.5 10.5zM4 20.5h16v1.8H4z"/><circle cx="12" cy="14" r="1.5" fill="#dc2626"/></svg>',
    ruby_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#e11d48" stroke="#881337" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16v1.8H4z"/><circle cx="12" cy="4.2" r="1.4" fill="#fef08a"/><circle cx="12" cy="13.5" r="1.4" fill="#fde047"/></svg>',
    silver_crown: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#e2e8f0" stroke="#334155" stroke-width="1" d="M3 18h18l-1.5-9.5-4.5 4L12 5l-3 7.5-4.5-4L3 18zm1 2h16v1.8H4z"/><circle cx="12" cy="4.2" r="1.3" fill="#38bdf8"/></svg>',
    royal_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#f59e0b" stroke="#78350f" stroke-width="1" d="M6 4h12v4a6 6 0 0 1-12 0V4z"/><path fill="none" stroke="#fbbf24" stroke-width="1.5" d="M6 6H3.5a2 2 0 0 0 0 4H6M18 6h2.5a2 2 0 0 1 0 4H18"/><path fill="#d97706" d="M10.5 14h3v4h3v2.5h-9V18h3z"/><circle cx="12" cy="8.2" r="1.5" fill="#fef08a"/></svg>',
    diamond_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#0c4a6e" stroke-width="1" d="M6 4h12v4a6 6 0 0 1-12 0V4z"/><path fill="none" stroke="#7dd3fc" stroke-width="1.5" d="M6 6H3.5a2 2 0 0 0 0 4H6M18 6h2.5a2 2 0 0 1 0 4H18"/><path fill="#0284c7" d="M10.5 14h3v4h3v2.5h-9V18h3z"/><polygon points="12,6 14,8.5 12,11 10,8.5" fill="#ffffff"/></svg>',
    emerald_trophy: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#10b981" stroke="#064e3b" stroke-width="1" d="M6 4h12v4a6 6 0 0 1-12 0V4z"/><path fill="none" stroke="#34d399" stroke-width="1.5" d="M6 6H3.5a2 2 0 0 0 0 4H6M18 6h2.5a2 2 0 0 1 0 4H18"/><path fill="#059669" d="M10.5 14h3v4h3v2.5h-9V18h3z"/><circle cx="12" cy="8.2" r="1.5" fill="#d1fae5"/></svg>',
    gold_star: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#facc15" stroke="#92400e" stroke-width="1.1" d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9z"/></svg>',
    sapphire_star: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#1e3a8a" stroke-width="1.1" d="M12 2.2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17l-5.9 3.2 1.2-6.5-4.8-4.6 6.6-.9z"/><circle cx="12" cy="11.5" r="1.8" fill="#e0f2fe"/></svg>',
    royal_shield: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#1e293b" stroke="#fbbf24" stroke-width="1.8" d="M12 2.5 4.5 5.6v6.2c0 4.9 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5 7.5-9.9V5.6L12 2.5z"/><path fill="#fbbf24" d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z"/></svg>',
    silver_shield: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#cbd5e1" stroke="#1e293b" stroke-width="1.3" d="M12 2.5 4.5 5.6v6.2c0 4.9 3.2 8.7 7.5 9.9 4.3-1.2 7.5-5 7.5-9.9V5.6L12 2.5z"/><path fill="#0ea5e9" d="M12 6.5l3 5.5-3 5.5-3-5.5z"/></svg>',
    diamond_gem: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#38bdf8" stroke="#1e40af" stroke-width="1" d="M6.5 3.5h11l4 5.5L12 21 2.5 9l4-5.5z"/><path fill="rgba(255,255,255,0.45)" d="M6.5 3.5 9 9l3-5.5zm5.5 0L9 9h6z"/></svg>',
    diamond_medal: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#a855f7" stroke="#312e81" stroke-width="1" d="M7 3h10l4 5.5L12 21 3 8.5 7 3z"/><path fill="rgba(255,255,255,0.4)" d="M7 3l2.5 5.5L12 3z"/></svg>',
    vip_wings: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#f59e0b" stroke="#7c2d12" stroke-width="0.8" d="M2 7c4 0 6.5 2.5 8 5.5-2.5.8-5.5.2-7-2.2 1.2 2.5 3.8 4 6.5 4.2-2.2 1-4.5.7-6-.8.8 1.8 3.2 2.8 5.5 2.5L12 19l3-2.8c2.3.3 4.7-.7 5.5-2.5-1.5 1.5-3.8 1.8-6 .8 2.7-.2 5.3-1.7 6.5-4.2-1.5 2.4-4.5 3-7 2.2 1.5-3 4-5.5 8-5.5-4.5-.8-8 1-10 4.2C10 8 6.5 6.2 2 7z"/><circle cx="12" cy="11" r="2.2" fill="#facc15" stroke="#7c2d12" stroke-width="0.7"/></svg>',
    silver_wing: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#e2e8f0" stroke="#475569" stroke-width="0.9" d="M3 8c4.5 0 7.5 2.8 9 6-2.5.8-5.5.1-7-2 1.4 2.5 4 3.8 6.5 4-2.2 1-4.6.6-6-.8.9 1.8 3.4 2.7 5.8 2.3L12 19l8.5-7c-3.5-.3-6.5 1-8.5 3.3C10.5 10.5 7 7.7 3 8z"/></svg>',
    gold_eagle: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#fbbf24" stroke="#78350f" stroke-width="0.9" d="M12 4l2.2 3.2 7.3-1.7-3.5 5 2 3-5.2-1.2L12 20.5 9.2 12.3 4 13.5l2-3-3.5-5 7.3 1.7z"/></svg>',
    neon_badge: '<svg viewBox="0 0 24 24" class="rank-svg-ico" aria-hidden="true"><path fill="#ec4899" stroke="#ffffff" stroke-width="0.9" d="M12 2l2.3 2.7 3.5-.5.8 3.4 3.2 1.5-1.3 3.3 1.3 3.3-3.2 1.5-.8 3.4-3.5-.5L12 22l-2.3-2.7-3.5.5-.8-3.4-3.2-1.5 1.3-3.3-1.3-3.3 3.2-1.5.8-3.4 3.5.5z"/><path fill="#ffffff" d="M12 7.5l1.3 2.9 3.1.4-2.2 2.2.5 3.1-2.7-1.5-2.7 1.5.5-3.1-2.2-2.2 3.1-.4z"/></svg>'
  };

  const CARD_STYLE_OPTIONS = [
    { id: 'gold_3d', label: '🏆 اللوحة الذهبية ثلاثية الأبعاد' },
    { id: 'breaking_glow', label: '🚨 شريط البث العاجل المضيء' },
    { id: 'laser_lightning', label: '⚡ تأثير الليزر والبرق المزدوج' }
  ];

  const BROADCAST_FONT_OPTIONS = [
    { id: 'Cairo, sans-serif', label: 'خط القاهرة (Cairo)' },
    { id: 'Tajawal, sans-serif', label: 'خط تجول (Tajawal)' },
    { id: 'Amiri, serif', label: 'خط أميري (Amiri)' },
    { id: 'Changa, sans-serif', label: 'خط شانغا (Changa)' },
    { id: 'Almarai, sans-serif', label: 'خط المراعي (Almarai)' },
    { id: 'Readex Pro, sans-serif', label: 'خط ريدكس (Readex)' }
  ];

  const ARABIC_MSG_FONT_OPTIONS = [
    { id: 'Cairo', label: 'Cairo (كايرو - قياسي)' },
    { id: 'Tajawal', label: 'Tajawal (تجوال - عصري)' },
    { id: 'Amiri', label: 'Amiri (أميري - كلاسيكي)' },
    { id: 'Almarai', label: 'Almarai (المراعي - أنيق)' },
    { id: 'Lemonada', label: 'Lemonada (ليمونادا)' },
    { id: 'Aref Ruqaa', label: 'Aref Ruqaa (عارف رقعة)' },
    { id: 'Reem Kufi', label: 'Reem Kufi (ريم كوفي)' },
    { id: 'Lalezar', label: 'Lalezar (لاليزار - عريض)' },
    { id: 'Changa', label: 'Changa (تشانجا)' },
    { id: 'Marhey', label: 'Marhey (مرحي)' },
    { id: 'Rakkas', label: 'Rakkas (رقاص - فني)' }
  ];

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

  function normalizeAdminRadioUrlKey(url) {
    return String(url || '').trim().replace(/\/+$/, '').toLowerCase();
  }

  function sanitizeAdminRadioStationsList(rawStations) {
    if (!Array.isArray(rawStations)) return [];
    const out = [];
    const seenUrls = new Set();
    rawStations.forEach((st, idx) => {
      const name = String(st?.name || '').trim().slice(0, 120);
      const genre = String(st?.genre || '').trim().slice(0, 80) || 'بث مباشر';
      const streamUrl = String(st?.streamUrl || '').trim().slice(0, 500);
      const urlKey = normalizeAdminRadioUrlKey(streamUrl);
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

  function isLegacyUncleanedAdminRadioList(rawStations) {
    if (!Array.isArray(rawStations) || !rawStations.length) return true;
    return rawStations.some((st) => {
      const u = normalizeAdminRadioUrlKey(st?.streamUrl);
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

  async function resolveAdminFirebaseSdkForRadio(rawCtx, apiFn) {
    let cfg = rawCtx?.state?.firebaseWebConfig;
    if (!cfg?.apiKey && typeof apiFn === 'function') {
      try {
        const pub = await apiFn('/api/settings/public', { cache: 'no-store' });
        cfg = pub?.firebaseWebConfig || null;
        if (cfg && rawCtx?.state) rawCtx.state.firebaseWebConfig = cfg;
      } catch {
        // ignore
      }
    }
    if (!cfg?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) return null;
    try {
      const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(cfg);
      return (sdk?.db && sdk?.mods?.fsMod) ? sdk : null;
    } catch {
      return null;
    }
  }

  async function saveAdminRadioStationsToFirebaseV3(stationsList, rawCtx, apiFn) {
    const clean = sanitizeAdminRadioStationsList(stationsList);
    if (!clean.length) return clean;
    if (typeof rawCtx?.saveRadioStationsV3ToFirebase === 'function') {
      try {
        return await rawCtx.saveRadioStationsV3ToFirebase(clean);
      } catch {
        // fall through to direct SDK write
      }
    }
    const sdk = await resolveAdminFirebaseSdkForRadio(rawCtx, apiFn);
    if (!sdk) return clean;
    const { doc, setDoc } = sdk.mods.fsMod;
    await setDoc(doc(sdk.db, 'site_settings', 'radio_stations_v3'), {
      radioCleanedV3: true,
      syncedToServerV3: true,
      stations: clean,
      updatedAt: Date.now(),
      updatedBy: String(rawCtx?.state?.user?.key || rawCtx?.state?.user?.name || 'owner')
    }, { merge: true });
    if (rawCtx?.state) {
      rawCtx.state.radioCleanedV3 = true;
      rawCtx.state.radioServerSyncedV3 = true;
    }
    return clean;
  }

  let adminRadioCleanupV3Checked = false;

  async function ensureAdminRadioCleanedV3Once(rawCtx, apiFn, ov, suite, onUpdated) {
    if (adminRadioCleanupV3Checked) return;
    adminRadioCleanupV3Checked = true;
    try {
      const sdk = await resolveAdminFirebaseSdkForRadio(rawCtx, apiFn);
      if (!sdk) return;
      const { doc, getDoc, setDoc } = sdk.mods.fsMod;
      const ref = doc(sdk.db, 'site_settings', 'radio_stations_v3');
      const snap = await getDoc(ref);
      const data = snap.exists() ? (snap.data() || {}) : {};
      const alreadyCleaned = data.radioCleanedV3 === true;
      const serverSynced = data.syncedToServerV3 === true;

      if (!alreadyCleaned) {
        const cleanList = CLEAN_RADIO_STATIONS_V3.map((x) => ({ ...x }));
        const res = await apiFn('/api/owner/command', {
          method: 'POST',
          body: { action: 'save_radio_stations', stations: cleanList }
        }).catch(() => null);
        await setDoc(ref, {
          radioCleanedV3: true,
          syncedToServerV3: Boolean(res?.ok),
          stations: cleanList,
          cleanedAt: Date.now(),
          updatedAt: Date.now(),
          updatedBy: String(rawCtx?.state?.user?.key || rawCtx?.state?.user?.name || 'owner')
        }, { merge: true }).catch(() => {});
        if (rawCtx?.state) {
          rawCtx.state.radioCleanedV3 = true;
          rawCtx.state.radioServerSyncedV3 = Boolean(res?.ok);
        }
        if (ov?.settings) ov.settings.radio_stations = cleanList;
        if (suite?.protections) suite.protections.radio_stations = cleanList;
        if (res?.settings && typeof rawCtx?.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
        if (typeof onUpdated === 'function') onUpdated(cleanList);
      } else {
        if (rawCtx?.state) {
          rawCtx.state.radioCleanedV3 = true;
          rawCtx.state.radioServerSyncedV3 = serverSynced;
        }
        const savedStations = sanitizeAdminRadioStationsList(data.stations);
        if (!serverSynced && savedStations.length) {
          const res = await apiFn('/api/owner/command', {
            method: 'POST',
            body: { action: 'save_radio_stations', stations: savedStations }
          }).catch(() => null);
          if (res?.ok) {
            await setDoc(ref, {
              radioCleanedV3: true,
              syncedToServerV3: true,
              stations: savedStations,
              updatedAt: Date.now(),
              updatedBy: String(rawCtx?.state?.user?.key || rawCtx?.state?.user?.name || 'owner')
            }, { merge: true }).catch(() => {});
            if (rawCtx?.state) rawCtx.state.radioServerSyncedV3 = true;
            if (ov?.settings) ov.settings.radio_stations = savedStations;
            if (suite?.protections) suite.protections.radio_stations = savedStations;
            if (res?.settings && typeof rawCtx?.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
            if (typeof onUpdated === 'function') onUpdated(savedStations);
          }
        }
      }
    } catch {
      adminRadioCleanupV3Checked = false;
    }
  }

  function isAdminHlsStreamUrl(url) {
    return /(?:^|\/|\.)m3u8(?:$|\?|#)/i.test(String(url || '').trim());
  }

  function ensureAdminHlsJsLoaded() {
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

  const adminRadioPreview = {
    audio: null,
    hls: null,
    seq: 0,
    activeBtn: null,
    activeUrl: ''
  };

  function setAdminRadioTestBtnState(btn, isPlaying) {
    if (!btn) return;
    if (isPlaying) {
      btn.dataset.playing = '1';
      btn.innerHTML = '<i class="fa-solid fa-stop"></i> إيقاف';
    } else {
      btn.dataset.playing = '0';
      btn.innerHTML = btn.dataset.idleHtml || '<i class="fa-solid fa-play"></i> اختبار';
    }
  }

  function stopAdminRadioPreview() {
    adminRadioPreview.seq += 1;
    if (adminRadioPreview.hls) {
      try {
        adminRadioPreview.hls.destroy();
      } catch {
        // ignore
      }
      adminRadioPreview.hls = null;
    }
    if (adminRadioPreview.audio) {
      try {
        adminRadioPreview.audio.onerror = null;
        adminRadioPreview.audio.onplaying = null;
        adminRadioPreview.audio.onended = null;
        adminRadioPreview.audio.pause();
        adminRadioPreview.audio.removeAttribute('src');
        adminRadioPreview.audio.load();
      } catch {
        // ignore
      }
      adminRadioPreview.audio = null;
    }
    if (adminRadioPreview.activeBtn) {
      setAdminRadioTestBtnState(adminRadioPreview.activeBtn, false);
      adminRadioPreview.activeBtn = null;
    }
    adminRadioPreview.activeUrl = '';
  }

  window.__asilStopAdminRadioPreview = stopAdminRadioPreview;

  async function toggleAdminRadioPreview(rawUrl, stationName, btnEl, toastFn) {
    const streamUrl = String(rawUrl || '').trim();
    const label = String(stationName || 'المحطة').trim() || 'المحطة';
    const notify = typeof toastFn === 'function' ? toastFn : () => {};

    if (btnEl && adminRadioPreview.activeBtn === btnEl && adminRadioPreview.audio) {
      stopAdminRadioPreview();
      notify('تم إيقاف اختبار البث.');
      return;
    }

    if (!/^https?:\/\//i.test(streamUrl)) {
      notify('أدخل رابط بث صالح يبدأ بـ https:// أو http:// أولاً.', true);
      return;
    }

    try { window.AsilStopChatRadio?.(); } catch {}
    stopAdminRadioPreview();

    const mySeq = ++adminRadioPreview.seq;
    adminRadioPreview.activeBtn = btnEl || null;
    adminRadioPreview.activeUrl = streamUrl;
    if (btnEl) {
      if (!btnEl.dataset.idleHtml) btnEl.dataset.idleHtml = btnEl.innerHTML;
      setAdminRadioTestBtnState(btnEl, true);
    }

    const failGracefully = (msg) => {
      if (mySeq !== adminRadioPreview.seq) return;
      stopAdminRadioPreview();
      notify(msg || `تعذر تشغيل بث "${label}" مؤقتاً، تأكد من الرابط أو جرّب لاحقاً.`, true);
    };

    const triggerPlay = (audioEl) => {
      try {
        const p = audioEl.play();
        if (p && typeof p.catch === 'function') {
          p.catch((err) => {
            if (mySeq !== adminRadioPreview.seq) return;
            if (String(err?.name || '') === 'AbortError') return;
            failGracefully(`تعذر تشغيل بث "${label}" مؤقتاً، تأكد من الرابط أو صلاحية الصوت في المتصفح.`);
          });
        }
      } catch {
        failGracefully(`تعذر تشغيل بث "${label}" مؤقتاً.`);
      }
    };

    try {
      const audio = new Audio();
      audio.preload = 'none';
      audio.volume = 0.7;
      adminRadioPreview.audio = audio;

      if (isAdminHlsStreamUrl(streamUrl)) {
        const nativeHls = Boolean(
          audio.canPlayType &&
          (audio.canPlayType('application/vnd.apple.mpegurl') || audio.canPlayType('application/x-mpegURL'))
        );
        if (nativeHls) {
          audio.onerror = () => failGracefully(`تعذر الاتصال ببث HLS لمحطة "${label}" مؤقتاً.`);
          audio.src = streamUrl;
          triggerPlay(audio);
          notify(`جاري اختبار بث: ${label}`);
          return;
        }

        let HlsLib = null;
        try {
          HlsLib = await ensureAdminHlsJsLoaded();
        } catch {
          failGracefully(`تعذر تحميل مشغّل HLS لاختبار "${label}" مؤقتاً.`);
          return;
        }
        if (mySeq !== adminRadioPreview.seq || adminRadioPreview.audio !== audio) return;

        if (!HlsLib || !HlsLib.isSupported()) {
          failGracefully('المتصفح الحالي لا يدعم تشغيل بث HLS (.m3u8).');
          return;
        }

        const hls = new HlsLib({
          enableWorker: true,
          lowLatencyMode: false,
          backBufferLength: 30,
          maxBufferLength: 20
        });
        adminRadioPreview.hls = hls;

        let recoveredNetworkOnce = false;
        let recoveredMediaOnce = false;
        hls.on(HlsLib.Events.MANIFEST_PARSED, () => {
          if (mySeq !== adminRadioPreview.seq || adminRadioPreview.hls !== hls) return;
          triggerPlay(audio);
        });
        hls.on(HlsLib.Events.ERROR, (_event, data) => {
          if (mySeq !== adminRadioPreview.seq || adminRadioPreview.hls !== hls) return;
          if (!data || !data.fatal) return;
          if (data.type === HlsLib.ErrorTypes.NETWORK_ERROR && !recoveredNetworkOnce) {
            recoveredNetworkOnce = true;
            try { hls.startLoad(); return; } catch {}
          } else if (data.type === HlsLib.ErrorTypes.MEDIA_ERROR && !recoveredMediaOnce) {
            recoveredMediaOnce = true;
            try { hls.recoverMediaError(); return; } catch {}
          }
          failGracefully(`تعذر الاتصال ببث HLS لمحطة "${label}" مؤقتاً.`);
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(audio);
        notify(`جاري اختبار بث HLS: ${label}`);
        return;
      }

      audio.onerror = () => failGracefully(`تعذر الاتصال ببث "${label}" مؤقتاً.`);
      audio.src = streamUrl;
      triggerPlay(audio);
      notify(`جاري اختبار بث: ${label}`);
    } catch {
      failGracefully(`تعذر تشغيل بث "${label}" مؤقتاً.`);
    }
  }

  const ADMIN_PANEL_UI_REV = '2026123003';

  const ADMIN_ACCORDION_GROUPS = [
    {
      id: 'grp_ranks_mod',
      title: 'الإدارة والرتب والالتزام',
      icon: 'fa-solid fa-crown',
      items: [
        { tab: 'ranks_matrix', label: 'الرتب والصلاحيات', icon: 'fa-solid fa-crown', keywords: 'رتب صلاحيات ترقية مصفوفة سقف منشئ' },
        { tab: 'bans_mutes', label: 'إدارة المحظورين والكتم', icon: 'fa-solid fa-ban', keywords: 'حظر كتم طرد بلاغات إكس باند جهاز متصفح إدارة المحظورين فك حظر' },
        { tab: 'staff_activity', label: 'التزام ونشاط الإداريين', icon: 'fa-solid fa-user-clock', keywords: 'نشاط التزام ساعات تواجد اداريين إجراءات مراقبة' }
      ]
    },
    {
      id: 'grp_rooms_security',
      title: 'الغرف والحماية',
      icon: 'fa-solid fa-shield-halved',
      items: [
        { tab: 'protection', label: 'الغرف والحماية', icon: 'fa-solid fa-shield-halved', keywords: 'غرف حماية كلمات ممنوعة تكرار vpn مايكات خلفية' },
        { tab: 'audit_log', label: 'السجل والرادار', icon: 'fa-solid fa-clipboard-list', keywords: 'سجل رادار متواجدين مخالفات روبي روابط خاص' }
      ]
    },
    {
      id: 'grp_members_broadcast',
      title: 'الأعضاء والمظهر والبث',
      icon: 'fa-solid fa-users-gear',
      items: [
        { tab: 'room_typography', label: 'الترحيب وخطوط الغرفة', icon: 'fa-solid fa-palette', keywords: 'ترحيب خط خطوط لون موضع أعلى أسفل رسالة غرف' },
        { tab: 'members_control', label: 'الأعضاء والمظهر والبث', icon: 'fa-solid fa-users-gear', keywords: 'أعضاء كاشف هوية بنك روبي مظهر راديو مؤثرات أخبار فيسات ايموجي بث عاجل مطر ذهبي' },
        { tab: 'scheduled_messages', label: 'الرسائل المجدولة', icon: 'fa-solid fa-clock-rotate-left', keywords: 'مجدولة دورية تنبيهات رسائل تلقائية تكرار إعلان' },
        { tab: 'sounds_manager', label: 'إدارة النغمات', icon: 'fa-solid fa-music', keywords: 'نغمات أصوات صوت تنبيه إشعار مستوى رفع mp3 ogg wav' }
      ]
    },
    {
      id: 'grp_store_ads',
      title: 'المتجر والهدايا والإعلانات',
      icon: 'fa-solid fa-store',
      items: [
        { tab: 'store_gifts', label: 'المتجر والهدايا', icon: 'fa-solid fa-store', keywords: 'متجر إطارات هدايا أسعار رتب مضاعف' },
        { tab: 'ads_manager', label: 'إدارة الإعلانات', icon: 'fa-solid fa-rectangle-ad', keywords: 'إعلانات adsense بانر سكريبت html' }
      ]
    },
    {
      id: 'grp_bots_tools',
      title: 'البوتات والأدوات الملكية',
      icon: 'fa-solid fa-robot',
      items: [
        { tab: 'quiz_bot', label: 'بوت المسابقات', icon: 'fa-solid fa-robot', keywords: 'مسابقات أسئلة بوت جوائز روبي' },
        { tab: 'welcome_bot', label: 'بوت النظام (البوت الذكي)', icon: 'fa-solid fa-wand-magic-sparkles', keywords: 'النظام ترحيب مساعد ذكي أعضاء افتراضيين gemini' },
        { tab: 'confession_chair', label: '🪑 كرسي الاعتراف', icon: 'fa-solid fa-chair', keywords: 'كرسي الاعتراف ضيف اسئلة روبي مكافأة' },
        { tab: 'levels_mgr', label: '⭐ المستويات', icon: 'fa-solid fa-layer-group', keywords: 'مستويات مستوى مضاعفة ليفل boost level' },
        { tab: 'owner_tools', label: 'النسخ والأدوات', icon: 'fa-solid fa-database', keywords: 'نسخ احتياطي استعادة قائمة جانبية بروفايل حقول' }
      ]
    }
  ];

  function buildAccordionNavHtml(activeTab = 'ranks_matrix') {
    const groupsHtml = ADMIN_ACCORDION_GROUPS.map((grp, idx) => {
      const hasActive = grp.items.some((it) => it.tab === activeTab);
      const shouldOpen = hasActive || idx === 0 || grp.id === 'grp_bots_tools';
      return `
        <details class="adm-accordion-group ${hasActive ? 'has-active' : ''}" data-grp-id="${grp.id}" ${shouldOpen ? 'open' : ''}>
          <summary class="adm-accordion-summary">
            <span class="adm-accordion-summary-title"><i class="${grp.icon}" style="color:#F59E0B;"></i> ${grp.title}</span>
            <i class="fa-solid fa-chevron-down adm-accordion-chevron"></i>
          </summary>
          <div class="adm-accordion-body">
            ${grp.items.map((it) => `
              <button type="button" class="adm-tab v-owner ${it.tab === 'confession_chair' ? 'adm-tab-chair-highlight' : ''} ${it.tab === activeTab ? 'active' : ''}" data-adm-tab="${it.tab}" data-keywords="${it.keywords}">
                <i class="${it.icon}"></i> ${it.label}
              </button>
            `).join('')}
          </div>
        </details>
      `;
    }).join('');

    return `
      <div class="adm-quick-bots-bar" role="tablist" aria-label="وصول سريع للبوتات وكرسي الاعتراف">
        <button type="button" class="adm-tab v-owner ${activeTab === 'quiz_bot' ? 'active' : ''}" data-adm-tab="quiz_bot" data-keywords="مسابقات أسئلة بوت جوائز روبي">
          <i class="fa-solid fa-robot"></i> بوت المسابقات
        </button>
        <button type="button" class="adm-tab v-owner ${activeTab === 'welcome_bot' ? 'active' : ''}" data-adm-tab="welcome_bot" data-keywords="النظام ترحيب مساعد ذكي gemini">
          <i class="fa-solid fa-wand-magic-sparkles"></i> البوت الذكي
        </button>
        <button type="button" class="adm-tab v-owner adm-tab-chair-highlight ${activeTab === 'confession_chair' ? 'active' : ''}" data-adm-tab="confession_chair" data-keywords="كرسي الاعتراف ضيف اسئلة روبي مكافأة">
          🪑 كرسي الاعتراف
        </button>
        <button type="button" class="adm-tab v-owner ${activeTab === 'levels_mgr' ? 'active' : ''}" data-adm-tab="levels_mgr" data-keywords="مستويات مستوى مضاعفة ليفل boost level">
          ⭐ المستويات
        </button>
      </div>
      <div class="adm-quick-search-wrap">
        <i class="fa-solid fa-magnifying-glass"></i>
        <input type="search" id="admQuickSearchInput" class="adm-quick-search-input" placeholder="بحث سريع في أقسام اللوحة (مثال: كرسي الاعتراف، حظر، غرف، بوت)..." />
        <button type="button" id="admQuickSearchClearBtn" class="adm-quick-search-clear hidden" title="مسح البحث"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <div class="adm-accordion-list">${groupsHtml}</div>
    `;
  }

  function wireAccordionNav(tabsRootEl, onSelectTab) {
    if (!tabsRootEl) return;
    tabsRootEl.querySelectorAll('.adm-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        onSelectTab(btn.dataset.admTab);
      });
    });
    const searchInput = tabsRootEl.querySelector('#admQuickSearchInput');
    const clearBtn = tabsRootEl.querySelector('#admQuickSearchClearBtn');
    const applyFilter = () => {
      const q = String(searchInput?.value || '').trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle('hidden', !q);
      tabsRootEl.querySelectorAll('.adm-accordion-group').forEach((grp) => {
        const btns = Array.from(grp.querySelectorAll('.adm-tab'));
        let anyMatch = false;
        btns.forEach((b) => {
          const hay = `${b.textContent || ''} ${b.dataset.keywords || ''}`.toLowerCase();
          const matched = !q || hay.includes(q);
          b.classList.toggle('adm-tab-dim', !matched);
          b.classList.toggle('adm-tab-highlight', Boolean(q && matched));
          if (matched) anyMatch = true;
        });
        grp.classList.toggle('hidden', Boolean(q && !anyMatch));
        if (q && anyMatch) grp.open = true;
      });
    };
    searchInput?.addEventListener('input', applyFilter);
    clearBtn?.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      applyFilter();
      searchInput?.focus();
    });
  }

  function ensureAdminModalCss() {
    if (document.getElementById('asilAdminDynamicCss')) return;
    const st = document.createElement('style');
    st.id = 'asilAdminDynamicCss';
    st.textContent = `
      .adm-store-gift-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.78);border:1px solid rgba(148,163,184,0.2);}
      .adm-ban-badge-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(239,68,68,0.2);border:1px solid rgba(248,113,113,0.45);color:#fca5a5;font-size:11px;font-weight:800;}
      .adm-shell-bar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 16px;background:linear-gradient(135deg,#090d16,#1e293b);border-bottom:1px solid rgba(245,158,11,0.3);border-radius:16px 16px 0 0;}
      .adm-standalone-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:12px 16px;background:rgba(15,23,42,0.92);border-bottom:1px solid rgba(148,163,184,0.18);}
      .adm-standalone-body{padding:16px;display:flex;flex-direction:column;gap:12px;}
      .owner-emergency-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:linear-gradient(135deg,rgba(127,29,29,0.28),rgba(15,23,42,0.95));border-bottom:1px solid rgba(248,113,113,0.35);}
      .owner-emergency-title{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:#fecaca;}
      .owner-emergency-actions{display:flex;flex-wrap:wrap;gap:6px;}
      .owner-em-btn{min-height:36px;padding:6px 10px;border-radius:10px;border:1px solid rgba(148,163,184,0.28);background:rgba(30,41,59,0.92);color:#f8fafc;font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;}
      .owner-em-btn.is-alert{background:rgba(185,28,28,0.85);border-color:rgba(252,165,165,0.55);color:#fff;}
      .owner-em-btn.is-ok{background:rgba(15,118,110,0.45);border-color:rgba(45,212,191,0.45);color:#ccfbf1;}
      .adm-assignable-roles-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:6px;margin-top:6px;padding:8px;border-radius:10px;background:rgba(15,23,42,0.65);border:1px solid rgba(148,163,184,0.18);}
      .adm-full-edit-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-bottom:8px;}
      .adm-media-ctrl-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;border-radius:10px;background:rgba(15,23,42,0.62);border:1px solid rgba(148,163,184,0.18);margin-bottom:6px;}
      .adm-media-ctrl-row img{width:40px;height:40px;border-radius:8px;object-fit:cover;border:1px solid rgba(251,191,36,0.35);}
      .radar-table-wrap{display:flex;flex-direction:column;gap:8px;margin-top:8px;}
      .radar-row-card{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(15,23,42,0.84);border:1px solid rgba(56,189,248,0.22);}
      .radar-meta-pills{display:flex;flex-wrap:wrap;gap:6px;margin-top:5px;font-size:11.5px;color:#cbd5e1;}
      .radar-meta-pill{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;background:rgba(30,41,59,0.9);border:1px solid rgba(148,163,184,0.2);}
      .adm-violation-card{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:12px;background:rgba(69,10,10,0.38);border:1px solid rgba(248,113,113,0.35);}
      .adm-violation-word{display:inline-block;padding:2px 8px;border-radius:8px;background:rgba(220,38,38,0.3);color:#fecaca;font-weight:800;font-size:11.5px;margin-top:4px;}
      .adm-quick-bots-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;padding:6px;border-radius:12px;background:rgba(15,23,42,0.72);border:1px solid rgba(251,191,36,0.28);}
      .adm-quick-bots-bar .adm-tab{flex:1 1 auto;min-height:40px;white-space:nowrap;justify-content:center;display:inline-flex;align-items:center;gap:6px;font-weight:800;}
      .adm-tab.adm-tab-chair-highlight{border-color:rgba(251,191,36,0.58) !important;background:linear-gradient(135deg,rgba(76,29,149,0.55),rgba(120,53,15,0.48)) !important;color:#fef08a !important;}
      .adm-tab.adm-tab-chair-highlight.active{background:linear-gradient(135deg,#f59e0b,#d97706) !important;color:#111827 !important;}
      @media (max-width:640px){
        .adm-standalone-tabs{flex-wrap:nowrap;overflow-x:auto;padding:10px 10px;}
        .adm-standalone-tabs .adm-tab{flex-shrink:0;white-space:nowrap;}
        .adm-quick-bots-bar{flex-wrap:nowrap;overflow-x:auto;}
        .adm-quick-bots-bar .adm-tab{flex:0 0 auto;padding:6px 12px;}
        .adm-standalone-body{padding:10px;}
        .owner-emergency-bar{padding:8px 10px;}
        .owner-em-btn{flex:1 1 calc(50% - 6px);justify-content:center;}
      }
    `;
    document.head.appendChild(st);
  }

  function createStandaloneContext(opts = {}) {
    const tokenKey = 'arabic_chat_token_v3';
    const devKey = 'arabic_chat_device_id_v1';
    let token = String(opts.token || localStorage.getItem(tokenKey) || '');
    const deviceId = String(opts.deviceId || localStorage.getItem(devKey) || `adm_${Math.random().toString(36).slice(2, 10)}`);

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function showToast(msg, isErr = false) {
      if (typeof opts.showToast === 'function') return opts.showToast(msg, isErr);
      let box = document.getElementById('toastContainer');
      if (!box) {
        box = document.createElement('div');
        box.id = 'toastContainer';
        box.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:99999;display:flex;flex-direction:column;gap:8px;max-width:340px;';
        document.body.appendChild(box);
      }
      const item = document.createElement('div');
      item.style.cssText = `padding:10px 14px;border-radius:12px;font-weight:700;font-size:13px;color:#fff;background:${isErr ? '#b91c1c' : '#0f766e'};box-shadow:0 8px 24px rgba(0,0,0,0.45);`;
      item.textContent = msg;
      box.appendChild(item);
      setTimeout(() => item.remove(), 3200);
    }

    async function api(url, reqOpts = {}) {
      const freshToken = String(token || localStorage.getItem(tokenKey) || '').trim();
      if (freshToken) token = freshToken;
      const headers = {
        'X-Device-Id': deviceId,
        'X-Client-Fingerprint': deviceId,
        ...(reqOpts.headers || {})
      };
      if (token) headers.Authorization = `Bearer ${token}`;
      let body = reqOpts.body;
      if (body && !(body instanceof FormData) && typeof body !== 'string') {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(body);
      }
      const hasExplicitTimeout = reqOpts.timeoutMs !== undefined && reqOpts.timeoutMs !== null;
      const timeoutMs = hasExplicitTimeout ? Math.max(0, Number(reqOpts.timeoutMs) || 0) : 45000;
      const controller = timeoutMs > 0 && typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
      let res;
      try {
        res = await fetch(url, {
          method: reqOpts.method || 'GET',
          headers,
          body,
          signal: controller ? controller.signal : undefined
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
        const fallback = res.status === 413
          ? 'حجم الملف يتجاوز الحد الأقصى المسموح به على الخادم.'
          : (res.status === 401 ? 'انتهت جلسة تسجيل الدخول، يرجى إعادة تسجيل الدخول.' : (snippet || 'رد غير متوقع من الخادم.'));
        const realMsg = data?.error || data?.message || fallback;
        const err = new Error(`HTTP ${res.status}: ${realMsg}`);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    }

    const st = {
      token,
      deviceId,
      fingerprint: deviceId,
      user: opts.user || null,
      ranks: [],
      rooms: [],
      settings: {},
      currentRoom: { id: 'general', name: 'الغرفة العامة' },
      activeAdminTab: 'ranks_matrix',
      activeAdminSubTab: {},
      editingRankKey: null,
      editingRoomId: null,
      editingQuizQuestionId: null,
      editingCustomDrawerId: null,
      welcomeBotDraft: null,
      giftsDraft: null,
      adminOverview: null,
      ownerSuite: null,
      shopItems: { frames: [], rankBadgeStyles: DEFAULT_BADGE_STYLES }
    };

    const getRank = (rk) => {
      const found = st.ranks.find((r) => r.key === rk);
      if (found) {
        if (!found.permissions || typeof found.permissions !== 'object') {
          const derived = {};
          Object.keys(found).forEach((k) => {
            if (k.startsWith('perm_')) derived[k.slice(5)] = Number(found[k]) === 1 || found[k] === true;
          });
          found.permissions = derived;
        }
        return found;
      }
      return rk === 'guest'
        ? {
            key: 'guest',
            label: 'زائر',
            icon: '👤',
            bg_color: '#475569',
            text_color: '#f8fafc',
            power: 1,
            permissions: {}
          }
        : {
            key: rk || 'member',
            label: rk === 'site_owner' ? 'مالك الموقع' : 'عضو',
            icon: rk === 'site_owner' ? '👑' : '⭐',
            bg_color: '#334155',
            text_color: '#ffffff',
            power: rk === 'site_owner' ? 15 : 5,
            permissions: {}
          };
    };

    const hasPerm = (p) => {
      if (st.user?.role === 'site_owner' || st.user?.isSupremeOwner) return true;
      return Boolean(getRank(st.user?.role)?.permissions?.[p]);
    };

    const roleBadgeHTML = (rk) => {
      const r = getRank(rk);
      return `<span class="rank-pill" style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:800;background:${escapeHtml(r.bg_color || '#334155')};color:${escapeHtml(r.text_color || '#fff')};">${r.image_url ? `<img src="${escapeHtml(r.image_url)}" style="width:16px;height:16px;object-fit:contain;border-radius:4px;" alt="" />` : escapeHtml(r.icon || '⭐')} ${escapeHtml(r.label || rk)}</span>`;
    };

    const formatRemainingMmSs = (ms) => {
      const sec = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
      const m = Math.floor(sec / 60);
      const s = sec % 60;
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };

    return {
      isStandalone: true,
      state: st,
      api,
      escapeHtml,
      showToast,
      getRank,
      hasPerm,
      roleBadgeHTML,
      formatRemainingMmSs,
      applySiteSettings: (settings) => {
        if (settings) st.settings = { ...st.settings, ...settings };
      },
      renderUserIdentity: () => {},
      showCinematicEntrance: () => {},
      syncLocalMirror: () => {},
      getQuizExchangeRate: () => Math.max(1, Number(st.quizExchangeRate) || 10),
      loadQuizExchangeRateFromFirebase: async () => {
        const fallback = Math.max(1, Number(st.quizExchangeRate) || 10);
        try {
          const pub = await api('/api/settings/public', { cache: 'no-store' });
          if (pub?.firebaseWebConfig?.apiKey && window.AsilRealtime?.ensureFirebaseWebSdk) {
            const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(pub.firebaseWebConfig);
            if (sdk?.db && sdk?.mods?.fsMod) {
              const { doc, getDoc } = sdk.mods.fsMod;
              const snap = await getDoc(doc(sdk.db, 'site_settings', 'quiz_exchange'));
              if (snap.exists()) {
                const n = Math.floor(Number(snap.data()?.pointsPerRuby ?? snap.data()?.rate));
                const clean = (Number.isFinite(n) && n >= 1) ? n : 10;
                st.quizExchangeRate = clean;
                return clean;
              }
            }
          }
        } catch {
          // ignore
        }
        return fallback;
      },
      saveQuizExchangeRateToFirebase: async (rawRate) => {
        const n = Math.floor(Number(rawRate));
        const cleanRate = (Number.isFinite(n) && n >= 1) ? n : 10;
        const pub = await api('/api/settings/public', { cache: 'no-store' });
        if (!pub?.firebaseWebConfig?.apiKey || !window.AsilRealtime?.ensureFirebaseWebSdk) {
          throw new Error('إعدادات Firebase غير متاحة حالياً.');
        }
        const sdk = await window.AsilRealtime.ensureFirebaseWebSdk(pub.firebaseWebConfig);
        if (!sdk?.db || !sdk?.mods?.fsMod) {
          throw new Error('تعذر الاتصال بقاعدة بيانات Firebase.');
        }
        const { doc, setDoc } = sdk.mods.fsMod;
        await setDoc(doc(sdk.db, 'site_settings', 'quiz_exchange'), {
          pointsPerRuby: cleanRate,
          updatedAt: Date.now(),
          updatedBy: String(st.user?.key || st.user?.name || 'owner')
        }, { merge: true });
        st.quizExchangeRate = cleanRate;
        return cleanRate;
      },
      RANK_ICON_PRESETS: DEFAULT_ICON_PRESETS,
      RANK_BADGE_STYLES: DEFAULT_BADGE_STYLES,
      BUILT_IN_RANK_SVGS: DEFAULT_RANK_SVGS
    };
  }

  function stopLiveRadarSafe() {
    // Live cabin room radar removed for performance
  }

  function normalizeAdminTabTarget(rawTab, subOverride = null) {
    const t = String(rawTab || 'auto');
    if (t === 'auto') return { tab: 'auto', sub: subOverride || null };
    if (['ranks_matrix', 'protection', 'store_gifts', 'members_control', 'quiz_bot', 'confession_chair', 'levels_mgr', 'welcome_bot', 'ads_manager', 'bans_mutes', 'audit_log', 'owner_tools', 'staff_activity', 'scheduled_messages', 'room_typography', 'sounds_manager'].includes(t)) {
      return { tab: t, sub: subOverride || null };
    }
    if (t === 'sounds') return { tab: 'sounds_manager', sub: subOverride || null };
    if (t === 'ads') return { tab: 'ads_manager', sub: null };
    if (t === 'ranks') return { tab: 'ranks_matrix', sub: subOverride || 'creator' };
    if (t === 'master_matrix') return { tab: 'ranks_matrix', sub: subOverride || 'matrix' };
    if (t === 'store_mgr') return { tab: 'store_gifts', sub: subOverride || 'frames' };
    if (t === 'stats') return { tab: 'staff_activity', sub: subOverride || null };
    if (t === 'rooms') return { tab: 'protection', sub: subOverride || 'rooms' };
    if (t === 'bans' || t === 'banned_management') return { tab: 'bans_mutes', sub: subOverride || null };
    if (t === 'bank') return { tab: 'members_control', sub: subOverride || 'bank' };
    if (t === 'cms' || t === 'news' || t === 'emojis') return { tab: 'members_control', sub: subOverride || 'appearance' };
    if (t === 'users' || t === 'owner_suite') return { tab: 'members_control', sub: subOverride || 'detector' };
    return { tab: 'auto', sub: subOverride || null };
  }

  function ensureModalElement(ctx) {
    let modal = document.getElementById('adminModal');
    if (modal) {
      const tabsBar = document.getElementById('adminModalTabsBar');
      if (
        tabsBar &&
        (modal.dataset.uiRev !== ADMIN_PANEL_UI_REV || !tabsBar.querySelector('.adm-tab[data-adm-tab="confession_chair"]') || !tabsBar.querySelector('.adm-tab[data-adm-tab="levels_mgr"]'))
      ) {
        tabsBar.innerHTML = buildAccordionNavHtml(ctx.state?.activeAdminTab || 'ranks_matrix');
        wireAccordionNav(tabsBar, (tabName) => {
          if (typeof ctx.selectTab === 'function') ctx.selectTab(tabName);
          else ctx.renderTab(tabName);
        });
        modal.dataset.uiRev = ADMIN_PANEL_UI_REV;
      }
      return modal;
    }
    modal = document.createElement('div');
    modal.id = 'adminModal';
    modal.dataset.uiRev = ADMIN_PANEL_UI_REV;
    modal.className = 'modal hidden';
    modal.innerHTML = `
      <div class="modal-card wide-modal dark-admin-modal">
        <div class="modal-header">
          <h3 id="adminModalTitle"><i class="fa-solid fa-crown" style="color:#F59E0B"></i> مركز القيادة والإدارة الموحّد</h3>
          <button type="button" class="icon-btn" id="closeAdminModalBtn" aria-label="إغلاق"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="admin-tabs-accordion-shell" id="adminModalTabsBar">
          ${buildAccordionNavHtml('ranks_matrix')}
        </div>
        <div id="ownerEmergencyBar" class="owner-emergency-bar hidden"></div>
        <div id="adminModalBody" class="modal-body-scroll"></div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('closeAdminModalBtn')?.addEventListener('click', () => {
      stopAdminRadioPreview();
      if (typeof ctx.closeModal === 'function') ctx.closeModal('adminModal');
      else modal.classList.add('hidden');
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        stopAdminRadioPreview();
        if (typeof ctx.closeModal === 'function') ctx.closeModal('adminModal');
        else modal.classList.add('hidden');
      }
    });
    wireAccordionNav(document.getElementById('adminModalTabsBar'), (tabName) => {
      if (typeof ctx.selectTab === 'function') ctx.selectTab(tabName);
      else ctx.renderTab(tabName);
    });
    return modal;
  }

  function createRenderer(rawCtx) {
    ensureAdminModalCss();
    const state = rawCtx.state;
    const api = rawCtx.api;
    const showToast = rawCtx.showToast;
    const escapeHtml = rawCtx.escapeHtml;
    const getRank = rawCtx.getRank;
    const hasPerm = rawCtx.hasPerm;
    const roleBadgeHTML = rawCtx.roleBadgeHTML;
    const formatAvatarHTML = typeof rawCtx.formatAvatarHTML === 'function'
      ? rawCtx.formatAvatarHTML
      : (userObj, sizeClass = '') => {
          const name = String(userObj?.sender_name || userObj?.name || 'ع').trim();
          const avatarUrl = userObj?.avatar_url || userObj?.avatarUrl || '';
          const frame = userObj?.avatar_frame || userObj?.avatarFrame || 'none';
          const letter = escapeHtml(name.slice(0, 1) || 'ع');
          const inner = avatarUrl
            ? `<img src="${escapeHtml(avatarUrl)}" loading="lazy" decoding="async" alt="${escapeHtml(name)}" />`
            : `<span class="avatar-letter">${letter}</span>`;
          return `<span class="avatar-wrap ${sizeClass} frame-${escapeHtml(frame)}"><span class="avatar-core-circle">${inner}</span></span>`;
        };
    const formatNameHTML = typeof rawCtx.formatNameHTML === 'function'
      ? rawCtx.formatNameHTML
      : (userObj) => {
          const name = escapeHtml(userObj?.sender_name || userObj?.name || 'عضو');
          const role = userObj?.sender_role || userObj?.role || 'member';
          const col = role === 'site_owner' ? '#fbbf24' : (userObj?.name_color || userObj?.nameColor || '#f8fafc');
          return `<span class="sender-name-btn" style="color:${escapeHtml(col)};font-weight:800;">${role === 'site_owner' ? '👑 ' : ''}${name}</span>`;
        };
    const formatRemainingMmSs = rawCtx.formatRemainingMmSs;
    const RANK_ICON_PRESETS = rawCtx.RANK_ICON_PRESETS || DEFAULT_ICON_PRESETS;
    const RANK_BADGE_STYLES = rawCtx.RANK_BADGE_STYLES || DEFAULT_BADGE_STYLES;
    const BUILT_IN_RANK_SVGS = rawCtx.BUILT_IN_RANK_SVGS || DEFAULT_RANK_SVGS;
    const $ = (id) => document.getElementById(id);

    let activeBodyEl = null;
    let activeTabsContainer = null;

    function isSafeHttpsOrLocalUrlClient(rawUrl, allowDataImage = true) {
      const val = String(rawUrl || '').trim();
      if (!val) return true;
      if (val.startsWith('/')) return !val.startsWith('//');
      if (allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(val)) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:';
      } catch {
        return false;
      }
    }

    async function isStrictAdminGifFile(file) {
      if (!file) return false;
      try {
        if (typeof file.slice === 'function') {
          const buf = await file.slice(0, 6).arrayBuffer();
          const b = new Uint8Array(buf);
          if (b.length >= 6) {
            const sig = String.fromCharCode(b[0], b[1], b[2], b[3], b[4], b[5]);
            if (sig === 'GIF87a' || sig === 'GIF89a') return true;
          }
        }
      } catch { /* ignore */ }
      return String(file.type || '').toLowerCase().split(';')[0].trim() === 'image/gif' || /\.gif$/i.test(String(file.name || ''));
    }

    function isValidAdminImageDataUrl(durl) {
      const s = String(durl || '');
      if (s.length < 64) return false;
      const commaIdx = s.indexOf(',');
      if (commaIdx < 16) return false;
      const head = s.slice(0, commaIdx).toLowerCase();
      return /^data:image\/(?:jpeg|jpg|png|webp|gif);base64$/i.test(head) && s.length - commaIdx - 1 > 32;
    }

    function adminDataUrlToBlob(dataUrl) {
      const s = String(dataUrl || '');
      const commaIdx = s.indexOf(',');
      if (commaIdx < 0) throw new Error('تعذر تحويل الصورة المضغوطة.');
      const head = s.slice(0, commaIdx);
      const b64 = s.slice(commaIdx + 1).replace(/\s+/g, '');
      if (!b64) throw new Error('بيانات الصورة المضغوطة فارغة.');
      const mimeMatch = head.match(/data:([^;]+);/i);
      const mime = mimeMatch ? mimeMatch[1] : 'image/png';
      const bin = atob(b64);
      if (!bin.length) throw new Error('بيانات الصورة المضغوطة فارغة.');
      const arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    }

    function adminCanvasToBlob(canvas, mimeType, quality) {
      return new Promise((resolve, reject) => {
        try {
          if (typeof canvas.toBlob === 'function') {
            canvas.toBlob((blob) => {
              if (blob && blob.size > 0) return resolve(blob);
              try { resolve(adminDataUrlToBlob(canvas.toDataURL(mimeType, quality))); }
              catch (err) { reject(err); }
            }, mimeType, quality);
          } else {
            resolve(adminDataUrlToBlob(canvas.toDataURL(mimeType, quality)));
          }
        } catch (err) {
          try { resolve(adminDataUrlToBlob(canvas.toDataURL(mimeType, quality))); }
          catch (fbErr) { reject(fbErr || err); }
        }
      });
    }

    function isAdminHeicFile(file) {
      if (!file) return false;
      const t = String(file.type || '').toLowerCase();
      return t === 'image/heic' || t === 'image/heif' || /\.(heic|heif)$/i.test(String(file.name || ''));
    }

    function safeAdminCanvasToDataUrl(canvas, mimeType, quality) {
      try {
        const out = quality !== undefined ? canvas.toDataURL(mimeType, quality) : canvas.toDataURL(mimeType);
        if (isValidAdminImageDataUrl(out)) return out;
      } catch { /* ignore */ }
      return '';
    }

    function decodeAdminHtmlImage(file) {
      return new Promise((resolve, reject) => {
        const img = new Image();
        let objUrl = '';
        try { objUrl = URL.createObjectURL(file); } catch { objUrl = ''; }
        const cleanup = () => {
          if (objUrl) { try { URL.revokeObjectURL(objUrl); } catch { /* ignore */ } objUrl = ''; }
          try { img.src = ''; } catch { /* ignore */ }
        };
        const fallbackReader = () => {
          const reader = new FileReader();
          reader.onload = () => {
            const img2 = new Image();
            img2.onload = () => {
              const w2 = img2.naturalWidth || img2.width || 0;
              const h2 = img2.naturalHeight || img2.height || 0;
              if (w2 <= 0 || h2 <= 0) {
                return reject(new Error('تعذر قراءة أبعاد الصورة المختارة.'));
              }
              resolve({ source: img2, width: w2, height: h2, isBitmap: false, close: () => { try { img2.src = ''; } catch { /* ignore */ } } });
            };
            img2.onerror = () => reject(new Error(
              isAdminHeicFile(file)
                ? 'صيغة الصورة (HEIC) غير مدعومة في هذا المتصفح، يرجى تحويلها إلى JPG أو PNG.'
                : 'ملف الصورة غير مدعوم أو تالف.'
            ));
            img2.src = String(reader.result || '');
          };
          reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة من الجهاز.'));
          reader.readAsDataURL(file);
        };
        img.onload = () => {
          const w = img.naturalWidth || img.width || 0;
          const h = img.naturalHeight || img.height || 0;
          if (w <= 0 || h <= 0) { cleanup(); return fallbackReader(); }
          resolve({ source: img, width: w, height: h, isBitmap: false, close: cleanup });
        };
        img.onerror = () => {
          cleanup();
          fallbackReader();
        };
        if (objUrl) img.src = objUrl;
        else fallbackReader();
      });
    }

    async function decodeAdminImage(file, { skipBitmap = false } = {}) {
      if (!skipBitmap && typeof createImageBitmap === 'function') {
        let bitmap = null;
        try {
          bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        } catch {
          try { bitmap = await createImageBitmap(file); } catch { bitmap = null; }
        }
        if (bitmap && bitmap.width > 0 && bitmap.height > 0) {
          return {
            source: bitmap,
            width: bitmap.width,
            height: bitmap.height,
            isBitmap: true,
            close: () => { try { if (typeof bitmap.close === 'function') bitmap.close(); } catch { /* ignore */ } }
          };
        }
        if (bitmap && typeof bitmap.close === 'function') {
          try { bitmap.close(); } catch { /* ignore */ }
        }
      }
      return decodeAdminHtmlImage(file);
    }

    function adminHasAlphaPixels(ctx, w, h) {
      try {
        const d = ctx.getImageData(0, 0, w, h).data;
        for (let i = 3; i < d.length; i += 16) if (d[i] < 245) return true;
      } catch { /* ignore */ }
      return false;
    }

    function adminReadFileAsDataUrl(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة بيانات الصورة من الجهاز.'));
        reader.readAsDataURL(file);
      });
    }

    async function processAdminMediaFile(file, preset = 'chat_image', _retryWithHtmlImg = false) {
      if (!file) throw new Error('لم يتم اختيار صورة.');
      if ((Number(file.size) || 0) > 25 * 1024 * 1024) {
        throw new Error('حجم الصورة الأصلية يتجاوز الحد الأقصى المسموح (25 ميجابايت). يرجى اختيار صورة أصغر.');
      }

      const GIF_MAX_BYTES = 150 * 1024;
      const isGif = await isStrictAdminGifFile(file);
      if (isGif) {
        if ((Number(file.size) || 0) >= GIF_MAX_BYTES) {
          throw new Error('حجم الصورة المتحركة (GIF) يجب أن يكون أقل من 150 كيلوبايت للحفاظ على حركتها وسرعة رفعها.');
        }
        const gifName = /\.gif$/i.test(String(file.name || '')) ? file.name : `anim_${Date.now()}.gif`;
        const dataUrl = await adminReadFileAsDataUrl(file);
        if (!dataUrl || !dataUrl.startsWith('data:')) {
          throw new Error('تعذر تحويل الصورة المتحركة (GIF) للرفع.');
        }
        return {
          file,
          dataUrl,
          fileName: gifName,
          isGif: true,
          isAnimated: true,
          isWebp: false,
          mimeType: 'image/gif',
          sizeBytes: Number(file.size) || 0
        };
      }

      const SQUARE_PNG = new Set(['logo', 'frame', 'avatar', 'bot_avatar', 'room_icon', 'rank_icon', 'emoji']);
      const isSquare = SQUARE_PNG.has(preset);
      const maxBytes = 65 * 1024;
      const maxDim = isSquare ? 180 : 650;
      const decoded = await decodeAdminImage(file, { skipBitmap: _retryWithHtmlImg });
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        decoded.close();
        throw new Error('المتصفح لا يدعم معالجة الصور حالياً.');
      }

      const baseName = String(file.name || preset)
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_')
        .slice(0, 36) || preset;

      const wrapOut = async (blob, mime, ext, directDataUrl = '') => {
        const dataUrl = directDataUrl || await adminReadFileAsDataUrl(blob);
        const actualMimeMatch = String(dataUrl || '').match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
        const actualMime = actualMimeMatch ? actualMimeMatch[1].toLowerCase() : mime;
        const actualExt = actualMime === 'image/png' ? 'png' : (actualMime === 'image/webp' ? 'webp' : (ext || 'jpg'));
        const outName = `${baseName}.${actualExt}`;
        let outFile = blob;
        if (typeof File === 'function') {
          try { outFile = new File([blob], outName, { type: actualMime, lastModified: Date.now() }); } catch { outFile = blob; }
        }
        return {
          file: outFile,
          dataUrl,
          fileName: outName,
          isGif: false,
          isAnimated: false,
          isWebp: actualMime === 'image/webp',
          mimeType: actualMime,
          sizeBytes: blob.size || Math.round((dataUrl.length * 3) / 4)
        };
      };

      const estimateDataUrlBytes = (durl) => {
        if (!isValidAdminImageDataUrl(durl)) return Number.MAX_SAFE_INTEGER;
        const idx = durl.indexOf(',');
        return Math.floor(((durl.length - idx - 1) * 3) / 4);
      };

      try {
        if (isSquare) {
          const scales = [1, 0.82, 0.66, 0.50];
          let bestPng = null;
          let hasAlpha = false;
          for (let i = 0; i < scales.length; i += 1) {
            const cap = Math.max(48, Math.round(maxDim * scales[i]));
            const ratio = Math.min(1, cap / decoded.width, cap / decoded.height);
            const w = Math.max(1, Math.round(decoded.width * ratio));
            const h = Math.max(1, Math.round(decoded.height * ratio));
            canvas.width = w;
            canvas.height = h;
            ctx.clearRect(0, 0, w, h);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(decoded.source, 0, 0, w, h);
            if (i === 0) {
              hasAlpha = adminHasAlphaPixels(ctx, w, h);
              if (!hasAlpha) break;
            }
            const pngDataUrl = safeAdminCanvasToDataUrl(canvas, 'image/png');
            const pngBytes = estimateDataUrlBytes(pngDataUrl);
            if (pngDataUrl && (!bestPng || pngBytes < bestPng.bytes)) {
              bestPng = { dataUrl: pngDataUrl, bytes: pngBytes };
            }
            if (pngDataUrl && pngBytes < maxBytes) {
              return wrapOut(adminDataUrlToBlob(pngDataUrl), 'image/png', 'png', pngDataUrl);
            }
          }
          if (hasAlpha && bestPng) {
            return wrapOut(adminDataUrlToBlob(bestPng.dataUrl), 'image/png', 'png', bestPng.dataUrl);
          }

          const jpgScales = [1, 0.80, 0.62];
          const jpgQ = [0.76, 0.60, 0.44];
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
            for (let qi = 0; qi < jpgQ.length; qi += 1) {
              const jUrl = safeAdminCanvasToDataUrl(canvas, 'image/jpeg', jpgQ[qi])
                || safeAdminCanvasToDataUrl(canvas, 'image/webp', jpgQ[qi]);
              const jBytes = estimateDataUrlBytes(jUrl);
              if (jUrl && (!bestJpg || jBytes < bestJpg.bytes)) bestJpg = { dataUrl: jUrl, bytes: jBytes };
              if (jUrl && jBytes < maxBytes) {
                return wrapOut(adminDataUrlToBlob(jUrl), 'image/jpeg', 'jpg', jUrl);
              }
            }
          }
          if (bestJpg) return wrapOut(adminDataUrlToBlob(bestJpg.dataUrl), 'image/jpeg', 'jpg', bestJpg.dataUrl);
          const fallbackPng = safeAdminCanvasToDataUrl(canvas, 'image/png');
          if (fallbackPng) return wrapOut(adminDataUrlToBlob(fallbackPng), 'image/png', 'png', fallbackPng);
          if (bestPng) return wrapOut(adminDataUrlToBlob(bestPng.dataUrl), 'image/png', 'png', bestPng.dataUrl);
          throw new Error('تعذر ضغط الصورة بالحجم المطلوب.');
        }

        // News/Wallpapers/Covers: max width 650px preserving aspect ratio, JPEG -> < 65KB
        const wScales = [1, 0.80, 0.62, 0.46];
        const wQ = [0.72, 0.56, 0.42, 0.30];
        let best = null;
        for (let si = 0; si < wScales.length; si += 1) {
          const capW = Math.max(220, Math.round(maxDim * wScales[si]));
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
          for (let qi = 0; qi < wQ.length; qi += 1) {
            const jUrl = safeAdminCanvasToDataUrl(canvas, 'image/jpeg', wQ[qi])
              || safeAdminCanvasToDataUrl(canvas, 'image/webp', wQ[qi]);
            const jBytes = estimateDataUrlBytes(jUrl);
            if (jUrl && (!best || jBytes < best.bytes)) best = { dataUrl: jUrl, bytes: jBytes };
            if (jUrl && jBytes < maxBytes) {
              return wrapOut(adminDataUrlToBlob(jUrl), 'image/jpeg', 'jpg', jUrl);
            }
          }
        }
        if (best) return wrapOut(adminDataUrlToBlob(best.dataUrl), 'image/jpeg', 'jpg', best.dataUrl);
        const fallbackWidePng = safeAdminCanvasToDataUrl(canvas, 'image/png');
        if (fallbackWidePng) return wrapOut(adminDataUrlToBlob(fallbackWidePng), 'image/png', 'png', fallbackWidePng);
        throw new Error('تعذر ضغط الصورة بالحجم المطلوب.');
      } catch (drawErr) {
        if (decoded.isBitmap && !_retryWithHtmlImg) {
          decoded.close();
          try { canvas.width = 0; canvas.height = 0; } catch { /* ignore */ }
          return processAdminMediaFile(file, preset, true);
        }
        throw drawErr;
      } finally {
        try { canvas.width = 0; canvas.height = 0; } catch { /* ignore */ }
        decoded.close();
      }
    }

    function countryFlagEmoji(rawCountry) {
      const c = String(rawCountry || '').trim();
      if (!c) return '🌐';
      if (/^[A-Za-z]{2}$/.test(c)) {
        const code = c.toUpperCase();
        return String.fromCodePoint(127397 + code.charCodeAt(0), 127397 + code.charCodeAt(1));
      }
      const map = [
        [/السعودية|saudi|\bsa\b/i, '🇸🇦'],
        [/مصر|egypt|\beg\b/i, '🇪🇬'],
        [/الإمارات|الامارات|uae|\bae\b/i, '🇦🇪'],
        [/الكويت|kuwait|\bkw\b/i, '🇰🇼'],
        [/قطر|qatar|\bqa\b/i, '🇶🇦'],
        [/البحرين|bahrain|\bbh\b/i, '🇧🇭'],
        [/عمان|oman|\bom\b/i, '🇴🇲'],
        [/الأردن|الاردن|jordan|\bjo\b/i, '🇯🇴'],
        [/العراق|iraq|\biq\b/i, '🇮🇶'],
        [/سوريا|syria|\bsy\b/i, '🇸🇾'],
        [/لبنان|lebanon|\blb\b/i, '🇱🇧'],
        [/فلسطين|palestine|\bps\b/i, '🇵🇸'],
        [/اليمن|yemen|\bye\b/i, '🇾🇪'],
        [/المغرب|morocco|\bma\b/i, '🇲🇦'],
        [/الجزائر|algeria|\bdz\b/i, '🇩🇿'],
        [/تونس|tunisia|\btn\b/i, '🇹🇳'],
        [/ليبيا|libya|\bly\b/i, '🇱🇾'],
        [/السودان|sudan|\bsd\b/i, '🇸🇩'],
        [/تركيا|turkey|\btr\b/i, '🇹🇷'],
        [/أمريكا|usa|united states|\bus\b/i, '🇺🇸'],
        [/بريطانيا|uk|britain|\bgb\b/i, '🇬🇧'],
        [/ألمانيا|germany|\bde\b/i, '🇩🇪'],
        [/فرنسا|france|\bfr\b/i, '🇫🇷']
      ];
      for (const [rx, flag] of map) {
        if (rx.test(c)) return flag;
      }
      return '🌍';
    }

    function parseUaDeviceAndBrowser(uaRaw) {
      const ua = String(uaRaw || '');
      let device = '💻 كمبيوتر';
      if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) device = '📱 تابلت';
      else if (/mobile|iphone|ipod|android|blackberry|iemobile|opera mini/i.test(ua)) device = '📱 موبايل';
      let browser = 'متصفح آخر';
      if (/edg\//i.test(ua)) browser = 'Edge';
      else if (/opr\/|opera/i.test(ua)) browser = 'Opera';
      else if (/samsungbrowser/i.test(ua)) browser = 'Samsung Browser';
      else if (/firefox|fxios/i.test(ua)) browser = 'Firefox';
      else if (/chrome|crios/i.test(ua) && !/edg/i.test(ua)) browser = 'Chrome';
      else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = 'Safari';
      return { device, browser };
    }

    function getPanelCaps(isOwner) {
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
          hasAny: true,
          myPower: 15,
          ceiling: 15,
          assignableRoles: []
        };
      }
      return {
        isOwner: false,
        canBan: false,
        canMute: false,
        canBanMute: false,
        canUpgrade: false,
        canRooms: false,
        canAds: false,
        canBot: false,
        hasAny: false,
        myPower: Number(getRank(state.user?.role)?.power || 1),
        ceiling: 0,
        assignableRoles: []
      };
    }

    function canAccessAdminTab(tab, isOwner) {
      if (!isOwner) return false;
      return ['ranks_matrix', 'protection', 'room_typography', 'members_control', 'bans_mutes', 'store_gifts', 'quiz_bot', 'confession_chair', 'levels_mgr', 'welcome_bot', 'ads_manager', 'audit_log', 'owner_tools', 'staff_activity', 'scheduled_messages', 'sounds_manager'].includes(tab);
    }

    function resolveAllowedAdminTab(wantedTab, isOwner) {
      if (!isOwner) return null;
      if (wantedTab && wantedTab !== 'auto' && canAccessAdminTab(wantedTab, true)) return wantedTab;
      return 'ranks_matrix';
    }

    function buildAssignableRankOptions(selectedKey, includeCurrentIfUnassignable = true) {
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const myRank = getRank(state.user?.role);
      const myPower = Number(myRank?.power || 0);
      const explicitList = Array.isArray(myRank?.assignable_roles) ? myRank.assignable_roles : [];
      const ceiling = isOwner ? 15 : Math.min(Math.max(0, myPower - 1), Number(myRank?.max_assignable_rank || 0));
      const allowedRanks = (state.ranks || []).filter((r) => {
        if (!r || r.key === 'guest') return false;
        if (isOwner) return true;
        if (r.key === 'site_owner') return false;
        const rPower = Number(r.power || 0);
        if (rPower >= myPower) return false;
        if (explicitList.includes(r.key)) return true;
        return ceiling > 0 && rPower <= ceiling;
      });
      if (!includeCurrentIfUnassignable && !isOwner) {
        const hasSelected = allowedRanks.some((r) => r.key === selectedKey);
        const placeholder = !hasSelected ? '<option value="" disabled selected>اختر الرتبة المسموحة...</option>' : '';
        return placeholder + allowedRanks
          .map((r) => `<option value="${escapeHtml(r.key)}" ${r.key === selectedKey ? 'selected' : ''}>${r.icon && r.icon !== '⭐' ? `${escapeHtml(r.icon)} ` : ''}${escapeHtml(r.label)} (مستوى ${r.power})</option>`)
          .join('');
      }
      return (state.ranks || [])
        .filter((r) => r.key !== 'guest' && (isOwner || r.key === selectedKey || (r.key !== 'site_owner' && Number(r.power || 0) < myPower && ((ceiling > 0 && r.power <= ceiling) || explicitList.includes(r.key)))))
        .map((r) => `<option value="${escapeHtml(r.key)}" ${r.key === selectedKey ? 'selected' : ''}>${r.icon && r.icon !== '⭐' ? `${escapeHtml(r.icon)} ` : ''}${escapeHtml(r.label)} (قوة ${r.power})</option>`)
        .join('');
    }

    const PRIMARY_SUPREME_OWNER_EMAIL = 'a38125923@gmail.com';
    let lastDbStatsPayload = null;
    let lastDbStatsFetchedAt = 0;
    let dbStatsFetchInFlight = false;
    let dbStatsLastError = '';

    function formatQuotaNum(n) {
      return Number(n || 0).toLocaleString('en-US');
    }

    function renderDbStatsCardInto(barEl) {
      if (!barEl) return;
      let slot = barEl.querySelector('#ownerDbStatsCardSlot');
      if (!slot) {
        slot = document.createElement('div');
        slot.id = 'ownerDbStatsCardSlot';
        slot.style.cssText = 'margin-top:10px;width:100%;';
        barEl.appendChild(slot);
      }

      const d = lastDbStatsPayload;
      if (!d) {
        slot.innerHTML = `
          <div style="background:rgba(15,23,42,0.72);border:1px solid rgba(148,163,184,0.28);border-radius:12px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700;color:#e2e8f0;">
              <i class="fa-solid fa-database" style="color:#38bdf8;"></i>
              <span>مراقبة استهلاك قاعدة البيانات</span>
              <span style="font-size:11.5px;font-weight:600;color:#94a3b8;">${dbStatsLastError ? escapeHtml(dbStatsLastError) : (dbStatsFetchInFlight ? 'جاري التحديث...' : 'اضغط تحديث لعرض الإحصاءات')}</span>
            </div>
            <button type="button" id="ownerDbStatsRefreshBtn" class="btn-secondary btn-xs" ${dbStatsFetchInFlight ? 'disabled' : ''}>
              <i class="fa-solid fa-rotate ${dbStatsFetchInFlight ? 'fa-spin' : ''}"></i> تحديث
            </button>
          </div>
        `;
        slot.querySelector('#ownerDbStatsRefreshBtn')?.addEventListener('click', () => fetchAndRenderDbStats(barEl, true));
        return;
      }

      const dailyLimit = Math.max(1, Number(d.dailyLimit) || 50000);
      const reads = Math.max(0, Number(d.readsToday) || 0);
      const writes = Math.max(0, Number(d.writesToday) || 0);
      const usagePct = Math.max(0, Math.min(100, Number(d.usagePercent ?? ((reads / dailyLimit) * 100))));
      const remainingReads = Math.max(0, Number(d.remainingReads ?? (dailyLimit - reads)));
      const remainingPct = Math.max(0, Math.min(100, Number(d.remainingPercent ?? (100 - usagePct))));
      const is429 = Boolean(d.quotaExhausted || d.status === 'quotaExhausted');
      const isHigh = !is429 && Boolean(d.highUsage || d.status === 'highUsage' || usagePct >= 75);
      const isDegraded = !is429 && !isHigh && d.status === 'degraded';

      const statusBadgeText = is429
        ? 'وضع التهدئة 429 🔴'
        : isHigh
          ? 'استهلاك مرتفع 🟡'
          : isDegraded
            ? 'وضع الاحتياط المحلي 🟡'
            : 'متصل ومستقر 🟢';
      const statusBadgeStyle = is429
        ? 'background:rgba(220,38,38,0.22);color:#fca5a5;border:1px solid rgba(248,113,113,0.45);'
        : (isHigh || isDegraded)
          ? 'background:rgba(217,119,6,0.22);color:#fcd34d;border:1px solid rgba(251,191,36,0.45);'
          : 'background:rgba(16,185,129,0.20);color:#6ee7b7;border:1px solid rgba(52,211,153,0.42);';
      const barColor = is429
        ? 'linear-gradient(90deg,#dc2626,#ef4444)'
        : isHigh
          ? 'linear-gradient(90deg,#d97706,#f59e0b)'
          : 'linear-gradient(90deg,#059669,#10b981)';
      const borderColor = is429
        ? 'rgba(248,113,113,0.45)'
        : isHigh
          ? 'rgba(251,191,36,0.45)'
          : 'rgba(56,189,248,0.28)';
      const resetLabel = String(d.resetLabel || '11:00 صباحاً بتوقيت اليمن ومكة المكرمة (08:00 UTC)');

      slot.innerHTML = `
        <div style="background:rgba(15,23,42,0.78);border:1px solid ${borderColor};border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;box-shadow:0 4px 14px rgba(0,0,0,0.22);">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span style="font-size:12.5px;font-weight:800;color:#f8fafc;"><i class="fa-solid fa-database" style="color:#38bdf8;margin-left:4px;"></i> مراقبة قراءات قاعدة البيانات</span>
              <span style="font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:999px;${statusBadgeStyle}">${escapeHtml(statusBadgeText)}</span>
            </div>
            <button type="button" id="ownerDbStatsRefreshBtn" class="btn-secondary btn-xs" ${dbStatsFetchInFlight ? 'disabled' : ''}>
              <i class="fa-solid fa-rotate ${dbStatsFetchInFlight ? 'fa-spin' : ''}"></i> تحديث
            </button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12px;color:#e2e8f0;">
            <div style="flex:1;min-width:130px;background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.2);border-radius:9px;padding:6px 10px;">
              <div style="font-size:11px;color:#94a3b8;">القراءات التقديرية اليوم</div>
              <div style="font-weight:800;color:#f8fafc;direction:ltr;text-align:right;">${escapeHtml(formatQuotaNum(reads))} / ${escapeHtml(formatQuotaNum(dailyLimit))} <span style="font-weight:600;color:#94a3b8;">(${escapeHtml(usagePct.toFixed(1))}%)</span></div>
            </div>
            <div style="flex:1;min-width:120px;background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.2);border-radius:9px;padding:6px 10px;">
              <div style="font-size:11px;color:#94a3b8;">الكتابات التقديرية اليوم</div>
              <div style="font-weight:800;color:#f8fafc;direction:ltr;text-align:right;">${escapeHtml(formatQuotaNum(writes))}</div>
            </div>
            <div style="flex:1;min-width:130px;background:rgba(30,41,59,0.75);border:1px solid rgba(148,163,184,0.2);border-radius:9px;padding:6px 10px;">
              <div style="font-size:11px;color:#94a3b8;">الرصيد المتبقي</div>
              <div style="font-weight:800;color:${is429 ? '#fca5a5' : isHigh ? '#fcd34d' : '#6ee7b7'};direction:ltr;text-align:right;">${escapeHtml(formatQuotaNum(remainingReads))} (${escapeHtml(remainingPct.toFixed(1))}%)</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:4px;">
            <div style="height:8px;width:100%;background:rgba(30,41,59,0.95);border-radius:999px;overflow:hidden;border:1px solid rgba(148,163,184,0.18);">
              <div style="height:100%;width:${remainingPct.toFixed(2)}%;background:${barColor};border-radius:999px;transition:width 0.3s ease;"></div>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11px;color:#94a3b8;">
              <span>المتبقي من حصة القراءات اليومية: <strong style="color:#e2e8f0;">${escapeHtml(remainingPct.toFixed(1))}%</strong></span>
              <span>إعادة التصفير: ${escapeHtml(resetLabel)}</span>
            </div>
          </div>
          ${(usagePct >= 75 || isHigh) ? `
            <div style="background:rgba(217,119,6,0.18);border:1px solid rgba(251,191,36,0.5);border-radius:9px;padding:7px 10px;font-size:12px;font-weight:700;color:#fde68a;display:flex;align-items:center;gap:6px;">
              <i class="fa-solid fa-triangle-exclamation" style="color:#fbbf24;"></i>
              <span>تنبيه: استهلاك القراءات مرتفع اليوم — يُنصح بتأجيل رفع التحديثات البرمجية إلى ما بعد الساعة 11:00 صباحاً</span>
            </div>
          ` : ''}
          ${dbStatsLastError ? `<div style="font-size:11px;color:#fca5a5;">${escapeHtml(dbStatsLastError)}</div>` : ''}
        </div>
      `;
      slot.querySelector('#ownerDbStatsRefreshBtn')?.addEventListener('click', () => fetchAndRenderDbStats(barEl, true));
    }

    async function fetchAndRenderDbStats(barEl, force = false) {
      if (!barEl) return;
      if (dbStatsFetchInFlight) return;
      if (!force && lastDbStatsPayload && (Date.now() - lastDbStatsFetchedAt) < 10000) {
        renderDbStatsCardInto(barEl);
        return;
      }
      dbStatsFetchInFlight = true;
      dbStatsLastError = '';
      renderDbStatsCardInto(barEl);
      try {
        const res = await api('/api/admin/db-stats');
        lastDbStatsPayload = res;
        lastDbStatsFetchedAt = Date.now();
        dbStatsLastError = '';
      } catch (err) {
        dbStatsLastError = err?.message || 'تعذر تحديث عداد القراءات.';
      } finally {
        dbStatsFetchInFlight = false;
        renderDbStatsCardInto(barEl);
      }
    }

    function isDeletableByOwner(u) {
      if (!u) return false;
      const targetEmail = String(u.email || '').trim().toLowerCase();
      if (targetEmail === PRIMARY_SUPREME_OWNER_EMAIL) return false;
      if (targetEmail === '' && Boolean(u.isSupremeOwner)) return false;

      const myId = Number(state.user?.userId ?? state.user?.id);
      const tId = Number(u.id);
      const matchesId = Number.isFinite(myId) && myId > 0 && Number.isFinite(tId) && tId > 0 && tId === myId;

      const myEmail = String(state.user?.email || '').trim().toLowerCase();
      const matchesEmail = myEmail !== '' && targetEmail !== '' && targetEmail === myEmail;

      const myUsername = String(state.user?.username || '').trim();
      const tUsername = String(u.username || '').trim();
      const matchesUsername = myUsername !== '' && tUsername !== '' && tUsername === myUsername;

      if (matchesId || matchesEmail || matchesUsername) return false;
      return true;
    }

    function renderOwnerEmergencyBar(isOwner, ov, suite) {
      const barEl = rawCtx.isStandalone ? $('standaloneOwnerEmergencyBar') : $('ownerEmergencyBar');
      if (!barEl) return;
      if (!isOwner) {
        barEl.innerHTML = '';
        barEl.classList.add('hidden');
        return;
      }
      const prot = suite?.protections || ov?.settings || state.settings || {};
      const guestsOpen = Number(prot.allow_guests ?? 1) !== 0;
      const registerOpen = Number(prot.allow_register ?? 1) !== 0;
      const globalMuteOn = Number(prot.global_chat_mute ?? 0) === 1;
      const pmLockedAll = Number(prot.pm_locked_all ?? 0) === 1;
      barEl.classList.remove('hidden');
      barEl.innerHTML = `
        <div class="owner-emergency-title"><i class="fa-solid fa-triangle-exclamation" style="color:#f87171;"></i> طوارئ المالك الفورية</div>
        <div class="owner-emergency-actions">
          <button type="button" id="emToggleGuestsBtn" class="owner-em-btn ${guestsOpen ? 'is-ok' : 'is-alert'}" data-next="${guestsOpen ? '0' : '1'}">
            <i class="fa-solid ${guestsOpen ? 'fa-door-open' : 'fa-lock'}"></i> ${guestsOpen ? 'قفل دخول الزوار' : 'فتح دخول الزوار (مقفل)'}
          </button>
          <button type="button" id="emToggleRegisterBtn" class="owner-em-btn ${registerOpen ? 'is-ok' : 'is-alert'}" data-next="${registerOpen ? '0' : '1'}">
            <i class="fa-solid ${registerOpen ? 'fa-user-plus' : 'fa-user-lock'}"></i> ${registerOpen ? 'قفل تسجيل الحسابات' : 'فتح تسجيل الحسابات (مقفل)'}
          </button>
          <button type="button" id="emToggleGlobalMuteBtn" class="owner-em-btn ${globalMuteOn ? 'is-alert' : 'is-ok'}" data-next="${globalMuteOn ? '0' : '1'}">
            <i class="fa-solid ${globalMuteOn ? 'fa-volume-xmark' : 'fa-volume-high'}"></i> ${globalMuteOn ? 'إلغاء الكتم الشامل (مفعّل)' : 'الكتم الشامل للدردشة'}
          </button>
          <button type="button" id="emTogglePmLockBtn" class="owner-em-btn ${pmLockedAll ? 'is-alert' : 'is-ok'}" data-next="${pmLockedAll ? '0' : '1'}">
            <i class="fa-solid ${pmLockedAll ? 'fa-envelope-open' : 'fa-lock'}"></i> ${pmLockedAll ? 'فتح الرسائل الخاصة للجميع (مقفل)' : 'قفل الرسائل الخاصة للجميع'}
          </button>
          <button type="button" id="emClearAllRoomsBtn" class="owner-em-btn is-alert">
            <i class="fa-solid fa-broom"></i> تنظيف جميع الغرف دفعة واحدة
          </button>
        </div>
        <div id="ownerDbStatsCardSlot" style="margin-top:10px;width:100%;"></div>
      `;
      $('emToggleGuestsBtn')?.addEventListener('click', () => {
        const nextVal = $('emToggleGuestsBtn')?.dataset.next === '1';
        runOwnerCmdAction({ action: 'toggle_emergency', field: 'allow_guests', enabled: nextVal }, nextVal ? 'تم فتح دخول الزوار.' : 'تم قفل دخول الزوار مؤقتاً.');
      });
      $('emToggleRegisterBtn')?.addEventListener('click', () => {
        const nextVal = $('emToggleRegisterBtn')?.dataset.next === '1';
        runOwnerCmdAction({ action: 'toggle_emergency', field: 'allow_register', enabled: nextVal }, nextVal ? 'تم فتح تسجيل الحسابات الجديدة.' : 'تم قفل تسجيل الحسابات الجديدة.');
      });
      $('emToggleGlobalMuteBtn')?.addEventListener('click', () => {
        const nextVal = $('emToggleGlobalMuteBtn')?.dataset.next === '1';
        runOwnerCmdAction({ action: 'toggle_emergency', field: 'global_chat_mute', enabled: nextVal }, nextVal ? 'تم تفعيل الكتم الشامل للدردشة العامة!' : 'تم رفع الكتم الشامل عن الدردشة.');
      });
      $('emTogglePmLockBtn')?.addEventListener('click', () => {
        const nextVal = $('emTogglePmLockBtn')?.dataset.next === '1';
        runOwnerCmdAction({ action: 'toggle_emergency', field: 'pm_locked_all', enabled: nextVal }, nextVal ? 'تم قفل الرسائل الخاصة للجميع (متاحة للإدارة فقط).' : 'تم فتح الرسائل الخاصة للجميع.');
      });
      $('emClearAllRoomsBtn')?.addEventListener('click', () => {
        if (!confirm('تنظيف وحذف رسائل جميع الغرف دفعة واحدة الآن؟')) return;
        runOwnerCmdAction({ action: 'clear_all_rooms' }, 'تم تنظيف جميع الغرف دفعة واحدة!');
      });
      renderDbStatsCardInto(barEl);
      fetchAndRenderDbStats(barEl, false);
    }

    const SECTION_CACHE_TTL_MS = 25000;
    const SUITE_REQUIRED_SECTIONS = new Set([
      'members_control',
      'bans_mutes',
      'audit_log',
      'staff_activity',
      'scheduled_messages',
      'owner_tools',
      'welcome_bot',
      'sounds_manager'
    ]);
    const sectionFetchedAt = new Map();
    let activePanelReqId = 0;

    function highlightActiveNavTab(tab) {
      const tabsWrap = activeTabsContainer || document;
      tabsWrap.querySelectorAll('.adm-tab').forEach((b) => b.classList.toggle('active', b.dataset.admTab === tab));
      tabsWrap.querySelectorAll('.adm-accordion-group').forEach((grp) => {
        const hasActive = Boolean(grp.querySelector(`.adm-tab[data-adm-tab="${tab}"]`));
        grp.classList.toggle('has-active', hasActive);
        if (hasActive) grp.open = true;
      });
    }

    function mergeOverviewSection(prevOv, nextOv, section) {
      if (!prevOv || !prevOv.stats) return nextOv;
      const merged = { ...prevOv };
      merged.section = nextOv.section || section;
      if (nextOv.stats) merged.stats = nextOv.stats;
      if (nextOv.settings) merged.settings = nextOv.settings;
      if (nextOv.ranks !== undefined) merged.ranks = nextOv.ranks;
      if (nextOv.rooms !== undefined) merged.rooms = nextOv.rooms;
      if (['protection', 'store_gifts', 'members_control', 'bans_mutes'].includes(section)) {
        merged.users = Array.isArray(nextOv.users) ? nextOv.users : [];
      }
      if (section === 'bans_mutes') {
        merged.onlineGuests = Array.isArray(nextOv.onlineGuests) ? nextOv.onlineGuests : [];
        merged.bans = Array.isArray(nextOv.bans) ? nextOv.bans : [];
        merged.mutes = Array.isArray(nextOv.mutes) ? nextOv.mutes : [];
        merged.reports = Array.isArray(nextOv.reports) ? nextOv.reports : [];
        merged.roomBans = Array.isArray(nextOv.roomBans) ? nextOv.roomBans : [];
      }
      if (section === 'members_control') {
        merged.emojis = Array.isArray(nextOv.emojis) ? nextOv.emojis : [];
        merged.news = Array.isArray(nextOv.news) ? nextOv.news : [];
      } else if (section === 'room_typography' && Array.isArray(nextOv.emojis) && nextOv.emojis.length && (!Array.isArray(merged.emojis) || !merged.emojis.length)) {
        merged.emojis = nextOv.emojis;
      }
      if (section === 'store_gifts') {
        merged.giftsCatalog = Array.isArray(nextOv.giftsCatalog) ? nextOv.giftsCatalog : [];
        merged.customFrames = Array.isArray(nextOv.customFrames) ? nextOv.customFrames : [];
      }
      if (['ranks_matrix', 'store_gifts'].includes(section)) {
        merged.framesCatalog = Array.isArray(nextOv.framesCatalog) ? nextOv.framesCatalog : [];
      }
      if (section === 'audit_log') {
        merged.adminLogs = Array.isArray(nextOv.adminLogs) ? nextOv.adminLogs : [];
        merged.pmLinkAlerts = Array.isArray(nextOv.pmLinkAlerts) ? nextOv.pmLinkAlerts : [];
        merged.violationLogs = Array.isArray(nextOv.violationLogs) ? nextOv.violationLogs : [];
      }
      if (section === 'ads_manager') {
        merged.adUnits = Array.isArray(nextOv.adUnits) ? nextOv.adUnits : [];
      }
      if (nextOv.botConfig) {
        merged.botConfig = { ...(prevOv.botConfig || {}), ...nextOv.botConfig };
      }
      return merged;
    }

    function mergeSuiteSection(prevSuite, nextSuite) {
      if (!nextSuite) return prevSuite || null;
      return { ...(prevSuite || {}), ...nextSuite };
    }

    function invalidateSectionCache(sectionName = null) {
      if (!sectionName) {
        sectionFetchedAt.clear();
        return;
      }
      sectionFetchedAt.delete(sectionName);
    }

    async function refreshPanel(tab, preselectRoomId = null, subOverride = null, silent = false, forceReload = true) {
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const { tab: rawNormTab, sub } = normalizeAdminTabTarget(tab || state.activeAdminTab || 'auto', subOverride);
      const normTab = resolveAllowedAdminTab(rawNormTab, isOwner);
      if (!isOwner || !normTab) {
        if (!rawCtx.isStandalone) {
          if (typeof rawCtx.closeModal === 'function') rawCtx.closeModal('adminModal');
          else $('adminModal')?.classList.add('hidden');
          showToast('مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.', true);
        } else if (activeBodyEl) {
          syncOwnerTabVisibility();
          activeBodyEl.innerHTML = '<div class="form-error">مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.</div>';
        }
        return;
      }
      state.activeAdminTab = normTab;
      if (sub) state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), [normTab]: sub };
      highlightActiveNavTab(normTab);

      if (!silent) {
        if (preselectRoomId !== undefined && preselectRoomId !== null) state.editingRoomId = preselectRoomId;
        else if (sub !== 'rooms') state.editingRoomId = null;
        if (normTab !== 'ranks_matrix') state.editingRankKey = null;
        state.welcomeBotDraft = null;
        state.giftsDraft = null;
      }

      if (forceReload) sectionFetchedAt.clear();
      const lastAt = sectionFetchedAt.get(normTab) || 0;
      const isFresh = !forceReload && state.adminOverview && (Date.now() - lastAt) < SECTION_CACHE_TTL_MS;
      if (isFresh) {
        syncOwnerTabVisibility();
        renderOwnerEmergencyBar(true, state.adminOverview, state.ownerSuite);
        renderTab(normTab);
        return;
      }

      if (!silent && activeBodyEl) {
        activeBodyEl.innerHTML = '<div class="muted" style="padding:22px;text-align:center;"><i class="fa-solid fa-spinner fa-spin" style="margin-left:6px;color:#F59E0B;"></i> جاري تحميل بيانات هذا القسم فقط...</div>';
      }

      const reqId = ++activePanelReqId;
      const secQuery = `?section=${encodeURIComponent(normTab)}`;
      const needSuite = SUITE_REQUIRED_SECTIONS.has(normTab);
      try {
        const [ov, suite] = await Promise.all([
          api(`/api/admin/overview${secQuery}`),
          needSuite ? api(`/api/owner/suite${secQuery}`).catch(() => null) : Promise.resolve(null),
          normTab === 'ranks_matrix' && typeof rawCtx.loadRolePermissionsFromFirebase === 'function'
            ? rawCtx.loadRolePermissionsFromFirebase().catch(() => null)
            : Promise.resolve(null)
        ]);
        if (reqId !== activePanelReqId) return;

        state.adminOverview = mergeOverviewSection(state.adminOverview, ov, normTab);
        if (suite) state.ownerSuite = mergeSuiteSection(state.ownerSuite, suite);
        sectionFetchedAt.set(normTab, Date.now());
        if (ov?.ranks) state.ranks = ov.ranks;
        if (ov?.rooms) state.rooms = ov.rooms;
        if (ov?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(ov.settings);
        syncOwnerTabVisibility();
        renderOwnerEmergencyBar(true, state.adminOverview, state.ownerSuite);
        renderTab(normTab);
      } catch (err) {
        if (reqId !== activePanelReqId) return;
        if (!silent && activeBodyEl) {
          activeBodyEl.innerHTML = `<div class="form-error" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;"><span>${escapeHtml(err.message)}</span><button type="button" id="admRetrySectionBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-rotate"></i> إعادة المحاولة</button></div>`;
          $('admRetrySectionBtn')?.addEventListener('click', () => refreshPanel(normTab, preselectRoomId, subOverride, false, true));
        }
      }
    }

    function selectTab(rawTab) {
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const { tab: rawNormTab, sub } = normalizeAdminTabTarget(rawTab || 'auto');
      const normTab = resolveAllowedAdminTab(rawNormTab, isOwner);
      if (!isOwner || !normTab) return renderTab(rawTab);
      if (sub) state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), [normTab]: sub };
      return refreshPanel(normTab, null, sub || null, false, normTab === 'quiz_bot' || normTab === 'welcome_bot');
    }

    function syncOwnerTabVisibility() {
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const container = activeTabsContainer || document;
      container.querySelectorAll('.adm-tab').forEach((b) => {
        const tabName = b.dataset.admTab;
        const allowed = canAccessAdminTab(tabName, isOwner);
        b.classList.toggle('hidden', !allowed);
      });
      const modalTitleEl = $('adminModalTitle');
      if (modalTitleEl) {
        modalTitleEl.innerHTML = '<i class="fa-solid fa-crown" style="color:#F59E0B"></i> مركز القيادة والإدارة الموحّد';
      }
      const standaloneTitleEl = $('standaloneAdminTitle');
      if (standaloneTitleEl) {
        standaloneTitleEl.textContent = 'لوحة التحكم والقيادة الشاملة — شات العرب الاصيل';
      }
    }

    async function runOwnerCmdAction(payload, okMsg, refreshTab = state.activeAdminTab, refreshSub = null) {
      try {
        const res = await api('/api/owner/action', { method: 'POST', body: payload });
        if (okMsg) showToast(okMsg);
        if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
        if (res?.ranks) state.ranks = res.ranks;
        if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror();
        if (typeof rawCtx.renderUserIdentity === 'function') rawCtx.renderUserIdentity();
        invalidateSectionCache();
        await refreshPanel(refreshTab, state.editingRoomId || null, refreshSub, false, true);
        return res;
      } catch (err) {
        showToast(err.message, true);
        return null;
      }
    }

    async function runBotCmdAction(payload, okMsg, refreshTab = state.activeAdminTab, refreshSub = null) {
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const endpoint = isOwner ? '/api/owner/action' : '/api/admin/bot/action';
      try {
        const res = await api(endpoint, { method: 'POST', body: payload });
        if (okMsg) showToast(okMsg);
        if (Array.isArray(res?.activeQuizRooms)) {
          if (state.ownerSuite) state.ownerSuite.activeQuizRooms = [...res.activeQuizRooms];
          if (state.adminOverview?.botConfig) state.adminOverview.botConfig.activeQuizRooms = [...res.activeQuizRooms];
          if (state.currentRoom?.id) {
            state.quizBotState = { ...(state.quizBotState || {}), active: res.activeQuizRooms.includes(state.currentRoom.id) };
          }
        }
        if (Array.isArray(res?.virtual_members_list)) {
          if (state.ownerSuite?.welcomeBotSettings) state.ownerSuite.welcomeBotSettings.virtual_members_list = [...res.virtual_members_list];
          if (state.adminOverview?.botConfig?.welcomeBotSettings) state.adminOverview.botConfig.welcomeBotSettings.virtual_members_list = [...res.virtual_members_list];
        }
        if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
        if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror();
        invalidateSectionCache();
        await refreshPanel(refreshTab, null, refreshSub, false, true);
        return res;
      } catch (err) {
        showToast(err.message, true);
        return null;
      }
    }

    function renderTab(rawTab) {
      stopAdminRadioPreview();
      const ov = state.adminOverview;
      const body = activeBodyEl;
      if (!ov || !body) return;
      const isOwner = state.user?.role === 'site_owner' || Boolean(state.user?.isSupremeOwner);
      const suite = state.ownerSuite || {};
      const { tab: rawNormTab, sub } = normalizeAdminTabTarget(rawTab);
      const tab = resolveAllowedAdminTab(rawNormTab, isOwner);
      if (!isOwner || !tab) {
        if (!rawCtx.isStandalone) {
          if (typeof rawCtx.closeModal === 'function') rawCtx.closeModal('adminModal');
          else $('adminModal')?.classList.add('hidden');
          showToast('مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.', true);
        } else {
          body.innerHTML = '<div class="form-error">مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.</div>';
        }
        return;
      }
      state.activeAdminTab = tab;
      if (sub && !state.activeAdminSubTab?.[tab]) {
        state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), [tab]: sub };
      }
      highlightActiveNavTab(tab);

      if (tab === 'ranks_matrix') return renderRanksMatrixTab(body, ov, suite, isOwner);
      if (tab === 'protection') return renderProtectionTab(body, ov, suite, isOwner);
      if (tab === 'store_gifts') return renderStoreGiftsTab(body, ov, suite, isOwner);
      if (tab === 'quiz_bot') return renderQuizBotTab(body, ov, suite, isOwner);
      if (tab === 'confession_chair') return renderConfessionChairTab(body, ov, suite, isOwner);
      if (tab === 'levels_mgr') return renderLevelsTab(body, ov, suite, isOwner);
      if (tab === 'welcome_bot') return renderWelcomeBotTab(body, ov, suite, isOwner);
      if (tab === 'ads_manager') return renderAdsManagerTab(body, ov, suite, isOwner);
      if (tab === 'members_control') return renderMembersControlTab(body, ov, suite, isOwner);
      if (tab === 'room_typography') return renderRoomTypographyTab(body, ov, suite, isOwner);
      if (tab === 'bans_mutes') return renderBansMutesTab(body, ov, suite, isOwner);
      if (tab === 'audit_log') return renderAuditLogTab(body, ov, suite, isOwner);
      if (tab === 'owner_tools') return renderOwnerToolsTab(body, ov, suite, isOwner);
      if (tab === 'staff_activity') return renderStaffActivityTab(body, ov, suite, isOwner);
      if (tab === 'scheduled_messages') return renderScheduledMessagesTab(body, ov, suite, isOwner);
      if (tab === 'sounds_manager') return renderSoundsManagerTab(body, ov, suite, isOwner);
    }

    function renderRanksMatrixTab(body, ov, suite, isOwner) {
      const s = ov.stats || {};
      const sub = state.activeAdminSubTab?.ranks_matrix || 'creator';
      const editRk = state.editingRankKey ? (ov.ranks || []).find((r) => r.key === state.editingRankKey) : null;
      const ep = editRk?.permissions || {};
      const isEditing = Boolean(editRk);
      const badgeStyles = state.shopItems?.rankBadgeStyles?.length ? state.shopItems.rankBadgeStyles : RANK_BADGE_STYLES;
      const rankPermDefs = [
        { key: 'pm', label: 'الرسائل الخاصة' },
        { key: 'chat_media', label: 'الصور والملصقات والصوت' },
        { key: 'mic', label: 'صعود المايك' },
        { key: 'youtube', label: 'يوتيوب الغرفة' },
        { key: 'wall', label: 'الحائط والمنشورات' },
        { key: 'gifts', label: 'إرسال الهدايا' },
        { key: 'use_addons', label: 'إضافات الملف والخط' },
        { key: 'immune', label: 'الحصانة ضد الكتم والطرد' },
        { key: 'delete_msg', label: 'حذف الرسائل' },
        { key: 'mute', label: 'الكتم' },
        { key: 'kick', label: 'الطرد' },
        { key: 'ban', label: 'الحظر' },
        { key: 'manage_rooms', label: 'إدارة الغرف' },
        { key: 'set_rank', label: 'تغيير الرتب' },
        { key: 'stealth', label: 'وضع التخفي' },
        { key: 'give_coins', label: 'منح روبي' },
        { key: 'clear_room', label: 'مسح الغرفة' },
        { key: 'access_panel', label: 'دخول لوحة التحكم' },
        { key: 'room_owner', label: 'إدارة الغرف كـ مالك غرفة' },
        { key: 'publish_news', label: 'نشر الأخبار' },
        { key: 'send_links', label: 'إرسال الروابط' },
        { key: 'change_name', label: 'تغيير الاسم المستعار' },
        { key: 'profile_music', label: 'رفع أغنية البروفايل 60 ثانية' },
        { key: 'manage_ads', label: 'إدارة الإعلانات' },
        { key: 'manage_bot', label: 'إدارة البوت' },
        { key: 'paste_text', label: 'لصق الرسائل' }
      ];
      const prot = suite.protections || ov.settings || {};
      const savedMatrix = typeof rawCtx.getRolePermissionsMatrix === 'function'
        ? (rawCtx.getRolePermissionsMatrix() || {})
        : {
          rolePermissions: state.rolePermissions || {},
          roleCeilings: state.roleCeilings || {},
          roleMaxMsgLengths: state.roleMaxMsgLengths || {}
        };
      const savedRolePerms = savedMatrix.rolePermissions || {};
      const savedRoleCeils = savedMatrix.roleCeilings || {};
      const savedRoleMaxLens = savedMatrix.roleMaxMsgLengths || {};
      const mergeMatrixIntoRank = (rk) => {
        if (!rk || !rk.key) return rk;
        const mp = savedRolePerms[rk.key];
        const mc = savedRoleCeils[rk.key];
        const ml = savedRoleMaxLens[rk.key];
        if (!mp && mc === undefined && ml === undefined) return rk;
        return {
          ...rk,
          max_assignable_rank: mc !== undefined ? Math.max(0, Number(mc) || 0) : rk.max_assignable_rank,
          max_msg_length: ml !== undefined && Number(ml) >= 1 ? Math.floor(Number(ml)) : rk.max_msg_length,
          permissions: {
            ...(rk.permissions && typeof rk.permissions === 'object' ? rk.permissions : {}),
            ...(mp && typeof mp === 'object' ? mp : {})
          }
        };
      };
      const allRanksSorted = [...(suite.ranks || ov.ranks || state.ranks || [])]
        .map(mergeMatrixIntoRank)
        .sort((a, b) => (Number(a.power) || 0) - (Number(b.power) || 0));
      const minRankSelect = (id, curVal, includeGuest = true) => {
        const list = includeGuest ? allRanksSorted : allRanksSorted.filter((r) => r.key !== 'guest');
        const opts = list.map((r) => `<option value="${escapeHtml(r.key)}" ${r.key === curVal ? 'selected' : ''}>${escapeHtml(r.icon || '⭐')} ${escapeHtml(r.label)} (مستوى ${Number(r.power) || 1})</option>`).join('');
        const disabledOpt = !includeGuest
          ? `<option value="disabled" ${curVal === 'disabled' || curVal === 'owner_only' ? 'selected' : ''}>⛔ إيقاف (للمالك فقط)</option>`
          : '';
        return `<select id="${id}" class="master-rank-select">${opts}${disabledOpt}</select>`;
      };
      const staffRoles = [...(suite.ranks || ov.ranks || state.ranks || [])]
        .map(mergeMatrixIntoRank)
        .filter((r) => Number(r.power) >= 1 && Number(r.power) <= 14 && r.key !== 'site_owner')
        .sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));
      const permCols = [
        { id: 'pm', label: 'الخاص' }, { id: 'chat_media', label: 'الميديا' }, { id: 'mic', label: 'المايك' },
        { id: 'youtube', label: 'يوتيوب' }, { id: 'wall', label: 'الحائط' }, { id: 'gifts', label: 'الهدايا' },
        { id: 'use_addons', label: 'الإضافات' }, { id: 'immune', label: 'الحصانة' }, { id: 'delete_msg', label: 'حذف رسالة' },
        { id: 'mute', label: 'كتم' }, { id: 'kick', label: 'طرد' }, { id: 'ban', label: 'حظر' },
        { id: 'manage_rooms', label: 'إدارة الغرف' }, { id: 'set_rank', label: 'تغيير الرتب' }, { id: 'stealth', label: 'تخفي' },
        { id: 'give_coins', label: 'منح روبي' }, { id: 'clear_room', label: 'مسح الغرفة' }, { id: 'access_panel', label: 'دخول اللوحة' },
        { id: 'room_owner', label: 'مالك غرفة' }, { id: 'publish_news', label: 'نشر أخبار' }, { id: 'send_links', label: 'الروابط' },
        { id: 'change_name', label: 'تغيير الاسم' }, { id: 'profile_music', label: 'أغنية البروفايل' },
        { id: 'manage_ads', label: 'الإعلانات' }, { id: 'manage_bot', label: 'البوت' },
        { id: 'paste_text', label: 'لصق الرسائل' }
      ];
      const framesCat = (suite.framesCatalog || ov.framesCatalog || state.shopItems?.frames || []).filter((f) => f.id !== 'none' && !f.ownerOnly);

      body.innerHTML = `
        <div class="gifts-wallet-summary">
          <div class="stat-mini"><span>🟢 متصلون</span><strong>${s.onlineCount || 0}</strong></div>
          <div class="stat-mini"><span>👥 الأعضاء</span><strong>${s.registeredCount || 0}</strong></div>
          <div class="stat-mini"><span>🏠 الغرف</span><strong>${s.roomsCount || 0}</strong></div>
          <div class="stat-mini"><span>👑 الرتب</span><strong>${s.ranksCount || 0}</strong></div>
        </div>
        <div class="cmd-subpills">
          <button type="button" class="cmd-subpill ${sub === 'creator' ? 'active' : ''}" data-sub="creator"><i class="fa-solid fa-crown"></i> منشئ الرتب والـ 40×40</button>
          ${isOwner ? `<button type="button" class="cmd-subpill ${sub === 'matrix' ? 'active' : ''}" data-sub="matrix"><i class="fa-solid fa-sliders"></i> مصفوفة الصلاحيات والأسعار</button>` : ''}
        </div>
        <div id="cmdPane_creator" class="${sub === 'creator' ? '' : 'hidden'}">
          <div class="news-composer">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <strong>${isEditing ? `تعديل الرتبة: ${escapeHtml(editRk.label)}` : 'منشئ الرتب والصلاحيات (المستوى 1 إلى 14)'}</strong>
              ${isEditing ? '<button type="button" id="rkCancelEditBtn" class="btn-secondary btn-xs">إلغاء التعديل</button>' : ''}
            </div>
            <div class="form-grid-2">
              <input type="text" id="rkLabel" placeholder="اسم الرتبة" value="${escapeHtml(editRk?.label || '')}" />
              <input type="number" id="rkPower" min="1" max="${editRk?.key === 'site_owner' ? 15 : 14}" value="${editRk ? editRk.power : 8}" ${editRk?.is_system ? 'disabled' : ''} placeholder="المستوى (1 - 14)" />
              <div><label class="muted">لون الخلفية</label><input type="color" id="rkBgColor" value="${escapeHtml(editRk?.bg_color || '#7c3aed')}" style="width:100%" /></div>
              <div><label class="muted">لون النص</label><input type="color" id="rkTextColor" value="${escapeHtml(editRk?.text_color || '#ffffff')}" style="width:100%" /></div>
            </div>
            <div>
              <label class="muted">مكتبة أيقونات الرتب المدمجة (SVG متحركة):</label>
              <select id="rkBadgeStyle" style="width:100%;">
                ${badgeStyles.map((bs) => `<option value="${escapeHtml(bs.id)}" ${(editRk?.badge_style || 'gold_crown') === bs.id ? 'selected' : ''}>${escapeHtml(bs.label)}</option>`).join('')}
              </select>
              <div class="rank-svg-picker-grid" id="rkSvgPickerGrid">
                ${badgeStyles.map((bs) => `
                  <button type="button" class="rank-svg-pick-btn ${(editRk?.badge_style || 'gold_crown') === bs.id ? 'active' : ''}" data-bstyle="${escapeHtml(bs.id)}">
                    <span class="rank-svg-pick-preview">${BUILT_IN_RANK_SVGS[bs.id] || `<i class="${escapeHtml(bs.iconClass || 'fa-solid fa-crown')}" style="color:#fbbf24"></i>`}</span>
                    <span>${escapeHtml(bs.label)}</span>
                  </button>
                `).join('')}
              </div>
            </div>
            <div class="inline-row" style="flex-wrap:wrap;">
              <input type="text" id="rkIconInput" value="${escapeHtml(editRk?.icon || '👑')}" style="width:70px;text-align:center;" />
              <div class="icon-preset-grid" id="rkIconPresets">
                ${RANK_ICON_PRESETS.map((ic) => `<button type="button" class="icon-preset-btn" data-ic="${ic}">${ic}</button>`).join('')}
              </div>
            </div>
            <div class="rk-icon-40-preview-wrap" style="flex-wrap:wrap;">
              <div class="rk-icon-40-preview" title="معاينة 40×40">
                ${editRk?.image_url
                  ? `<img id="rkIconPreviewImg" src="${escapeHtml(editRk.image_url)}" alt="" />`
                  : '<img id="rkIconPreviewImg" src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E" class="hidden" alt="" /><span id="rkIconPreviewPlaceholder" class="muted" style="font-size:10px;">40×40</span>'}
              </div>
              <label for="rkIconFile" class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-mobile-screen-button"></i> رفع أيقونة رتبة من الجوال (PNG / SVG / GIF)</label>
              <input type="file" id="rkIconFile" accept="image/png,image/svg+xml,image/gif,image/webp,image/jpeg,image/*" style="display:none;" />
              <input type="text" id="rkImgUrl" value="${escapeHtml(editRk?.image_url || '')}" placeholder="أو رابط صورة أيقونة (PNG/SVG/GIF)" style="flex:1;min-width:160px;" />
            </div>
            <div>
              <label class="muted">سقف الترقية (0-${editRk?.key === 'site_owner' ? 15 : 14}):</label>
              <input type="number" id="rkMaxAssign" min="0" max="${editRk?.key === 'site_owner' ? 15 : 14}" value="${editRk ? (editRk.max_assignable_rank || 0) : 0}" ${editRk?.key === 'site_owner' ? 'disabled' : ''} />
            </div>
            <div>
              <label class="muted">الرتب المحددة المسموح لهذه الرتبة بترقيتها (تعيين مرن):</label>
              <div class="adm-assignable-roles-grid">
                ${allRanksSorted.filter((rk) => rk.key !== 'guest' && rk.key !== 'site_owner').map((rk) => {
                  const isAssigned = Array.isArray(editRk?.assignable_roles) && editRk.assignable_roles.includes(rk.key);
                  return `<label class="switch-label"><input type="checkbox" class="rk-assign-role-chk" data-rkey="${escapeHtml(rk.key)}" ${isAssigned ? 'checked' : ''} ${editRk?.key === 'site_owner' ? 'disabled' : ''} /><span>${escapeHtml(rk.icon || '⭐')} ${escapeHtml(rk.label)}</span></label>`;
                }).join('')}
              </div>
            </div>
            <div class="perms-check-grid">
              ${rankPermDefs.map((p) => {
                const checked = isEditing ? Boolean(ep[p.key]) : ['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'paste_text'].includes(p.key);
                return `<label class="switch-label"><input type="checkbox" class="rk-perm-chk" data-perm="${p.key}" ${checked ? 'checked' : ''} /><span>${p.label}</span></label>`;
              }).join('')}
            </div>
            <button type="button" id="rkSaveBtn" class="btn-primary" ${!isOwner ? 'disabled' : ''}>
              ${isEditing ? 'حفظ التعديلات على الرتبة' : 'حفظ وإنشاء الرتبة'}
            </button>
          </div>
          <div class="news-feed-list" style="margin-top:10px;">
            ${(ov.ranks || []).map((r) => `
              <div class="admin-list-card">
                <div>
                  ${roleBadgeHTML(r.key)}
                  <span class="muted">المستوى ${r.power} • سقف الترقية ${r.max_assignable_rank || 0}</span>
                </div>
                <div class="inline-row">
                  ${isOwner ? `<button type="button" class="btn-secondary btn-xs edit-rk-btn" data-rk="${escapeHtml(r.key)}">تعديل</button>` : ''}
                  ${isOwner && !r.is_system ? `<button type="button" class="btn-danger btn-xs del-rk-btn" data-rk="${escapeHtml(r.key)}">حذف</button>` : ''}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
        ${isOwner ? `
          <div id="cmdPane_matrix" class="${sub === 'matrix' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-comments"></i> قيود الزوار والكتابة والمحادثة</h4>
              <label class="switch-label"><input type="checkbox" id="mmGuestCanChat" ${prot.guest_can_chat !== 0 ? 'checked' : ''} /><span>السماح للزائر بالكتابة في الغرفة العامة</span></label>
              <div class="master-matrix-grid">
                <div class="master-field"><label>أقل رتبة لفتح الخاص:</label>${minRankSelect('mmMinRankPm', prot.min_rank_pm || 'member', true)}</div>
                <div class="master-field"><label>أقل رتبة لإرسال صور/ملصقات:</label>${minRankSelect('mmMinRankChatMedia', prot.min_rank_chat_media || 'member', true)}</div>
                <div class="master-field"><label>أقل رتبة للجلوس بالمايك:</label>${minRankSelect('mmMinRankMic', prot.min_rank_mic || 'guest', true)}</div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
                <span class="muted" style="font-size:11.5px;">يتم ضبط حد أحرف الرسالة وصلاحية اللصق لكل رتبة بشكل مستقل في مصفوفة الرتب أدناه (المالك مستثنى كلياً من العداد والحدود واللصق).</span>
                <button type="button" id="ownerSaveMsgLengthsBtn" class="btn-secondary btn-xs">
                  <i class="fa-solid fa-floppy-disk"></i> حفظ حدود الأحرف واللصق في Firebase
                </button>
              </div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-user-pen"></i> صلاحيات التخصيص والميديا بالملف الشخصي</h4>
              <div class="master-matrix-grid">
                <div class="master-field"><label>تغيير الصورة الشخصية:</label>${minRankSelect('mmMinRankAvatar', prot.min_rank_avatar || 'member', false)}</div>
                <div class="master-field"><label>تغيير صورة الغلاف:</label>${minRankSelect('mmMinRankCover', prot.min_rank_cover || 'member', false)}</div>
                <div class="master-field"><label>خلفيات الملف المتحركة:</label>${minRankSelect('mmMinRankBgEffect', prot.min_rank_bg_effect || 'member', false)}</div>
                <div class="master-field"><label>إضافة أغنية البروفايل:</label>${minRankSelect('mmMinRankMusic', prot.min_rank_music || 'member', false)}</div>
                <div class="master-field"><label>تلوين الاسم والنيون:</label>${minRankSelect('mmMinRankNameStyle', prot.min_rank_name_style || 'member', false)}</div>
                <div class="master-field"><label>تلوين وتكبير خط الرسائل:</label>${minRankSelect('mmMinRankMsgStyle', prot.min_rank_msg_style || 'member', false)}</div>
              </div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-shield-halved"></i> مصفوفة الصلاحيات الشاملة للرتب (المستوى 14 إلى 1 والزوار)</h4>
              <div class="master-perm-cards">
                ${staffRoles.map((sr) => {
                  const rawRoleMax = savedRoleMaxLens[sr.key] !== undefined ? savedRoleMaxLens[sr.key] : sr.max_msg_length;
                  const roleMaxVal = Number.isFinite(Number(rawRoleMax)) && Number(rawRoleMax) >= 1
                    ? Math.floor(Number(rawRoleMax))
                    : 200;
                  return `
                  <div class="master-staff-role-card" data-staff-role="${escapeHtml(sr.key)}">
                    <div class="master-staff-role-head">
                      <span>${roleBadgeHTML(sr.key, true)} <strong>${escapeHtml(sr.label)}</strong></span>
                      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;">
                          <span class="muted">حد الأحرف:</span>
                          <input type="number" class="mm-role-maxlen-inp" data-role="${escapeHtml(sr.key)}" min="1" step="1" placeholder="200" value="${roleMaxVal}" style="width:82px;padding:3px 6px;min-height:28px;" />
                        </label>
                        ${sr.key !== 'guest' ? `
                          <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;">
                            <span class="muted">سقف الترقية:</span>
                            <input type="number" class="mm-role-ceiling-inp" data-role="${escapeHtml(sr.key)}" min="0" max="${Math.max(0, Number(sr.power || 2) - 1)}" value="${Number(sr.max_assignable_rank || 0)}" style="width:62px;padding:3px 6px;min-height:28px;" />
                          </label>
                        ` : '<span class="muted" style="font-size:11px;">رتبة زائر</span>'}
                        <span class="muted">المستوى: ${sr.power}</span>
                      </div>
                    </div>
                    <div class="master-staff-checks">
                      ${permCols.map((pc) => `
                        <label class="master-perm-chip">
                          <input type="checkbox" class="mm-role-perm-chk" data-role="${escapeHtml(sr.key)}" data-perm="${pc.id}" ${sr.permissions?.[pc.id] ? 'checked' : ''} />
                          <span>${pc.label}</span>
                        </label>
                      `).join('')}
                    </div>
                  </div>
                `;
                }).join('')}
              </div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-toggle-on"></i> مفاتيح الميزات، أسعار الرتب والإطارات، ومضاعف الروبي</h4>
              <div class="master-feature-switches">
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatMics" ${prot.feat_mics !== 0 ? 'checked' : ''} /><span>🎙️ المايكات</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatPm" ${prot.feat_pm !== 0 ? 'checked' : ''} /><span>✉️ الخاص</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatStore" ${prot.feat_store !== 0 ? 'checked' : ''} /><span>🛒 المتجر</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatGifts" ${prot.feat_gifts !== 0 ? 'checked' : ''} /><span>🎁 الهدايا</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatYoutube" ${prot.feat_youtube !== 0 ? 'checked' : ''} /><span>▶️ يوتيوب</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatWall" ${prot.feat_wall !== 0 ? 'checked' : ''} /><span>🧱 الحائط</span></label>
                <label class="master-perm-chip"><input type="checkbox" id="mmFeatVisitNotif" ${prot.feat_profile_visit_notif !== 0 ? 'checked' : ''} /><span>👁️ إشعار زيارة الملف</span></label>
              </div>
              <div class="form-grid-2" style="margin-top:6px;">
                <div><label class="muted">مضاعف روبي عضو ملكي (×)</label><input type="number" id="mmRoyalMemberMult" step="0.1" min="1" max="10" value="${Number(prot.royal_member_ruby_multiplier ?? 1.25)}" /></div>
                <div><label class="muted">سعر رتبة عضو ملكي (💎)</label><input type="number" id="mmRankPriceRoyalMember" min="0" value="${Number(prot.rank_price_royal_member ?? 250)}" /></div>
                <div><label class="muted">مضاعف روبي VIP (×)</label><input type="number" id="mmVipMult" step="0.1" min="1" max="10" value="${Number(prot.vip_ruby_multiplier ?? 2)}" /></div>
                <div><label class="muted">سعر رتبة VIP (💎)</label><input type="number" id="mmRankPriceVip" min="0" value="${Number(prot.rank_price_royal_vip ?? 1200)}" /></div>
                <div><label class="muted">مضاعف روبي البريميوم (×)</label><input type="number" id="mmPremMult" step="0.1" min="1" max="10" value="${Number(prot.premium_ruby_multiplier ?? 1.5)}" /></div>
                <div><label class="muted">سعر رتبة بريميوم (💎)</label><input type="number" id="mmRankPricePrem" min="0" value="${Number(prot.rank_price_premium ?? 500)}" /></div>
              </div>
              <div style="margin-top:6px;">
                <strong style="font-size:12px;">أسعار الإطارات المتحركة (بالروبي):</strong>
                <div class="master-frames-prices-grid">
                  ${framesCat.map((f) => `
                    <div class="master-frame-price-item">
                      <span>${escapeHtml(f.label)}</span>
                      <input type="number" class="mm-frame-price-input" data-frame-id="${escapeHtml(f.id)}" min="0" value="${Number(f.price || 0)}" />
                    </div>
                  `).join('')}
                </div>
              </div>
              <button type="button" id="ownerSaveMasterMatrixBtn" class="btn-primary btn-sm btn-full" style="margin-top:8px;">
                <i class="fa-solid fa-floppy-disk"></i> حفظ مصفوفة الصلاحيات الشاملة وتطبيقها فوراً
              </button>
            </div>
          </div>
        ` : ''}
      `;

      body.querySelectorAll('.cmd-subpill').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), ranks_matrix: b.dataset.sub };
          if (b.dataset.sub === 'matrix' && typeof rawCtx.loadRolePermissionsFromFirebase === 'function') {
            rawCtx.loadRolePermissionsFromFirebase()
              .then(() => {
                if (state.activeAdminTab === 'ranks_matrix' && state.activeAdminSubTab?.ranks_matrix === 'matrix') {
                  renderRanksMatrixTab(body, ov, suite, isOwner);
                }
              })
              .catch(() => {});
          }
          renderRanksMatrixTab(body, ov, suite, isOwner);
        });
      });
      $('rkCancelEditBtn')?.addEventListener('click', () => {
        state.editingRankKey = null;
        renderRanksMatrixTab(body, ov, suite, isOwner);
      });
      $('rkIconPresets')?.querySelectorAll('.icon-preset-btn').forEach((b) => {
        b.addEventListener('click', () => { if ($('rkIconInput')) $('rkIconInput').value = b.dataset.ic; });
      });
      const syncBadgeStyleSelection = (val) => {
        if ($('rkBadgeStyle')) $('rkBadgeStyle').value = val;
        $('rkSvgPickerGrid')?.querySelectorAll('.rank-svg-pick-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.bstyle === val));
      };
      $('rkSvgPickerGrid')?.querySelectorAll('.rank-svg-pick-btn').forEach((btn) => {
        btn.addEventListener('click', () => syncBadgeStyleSelection(btn.dataset.bstyle));
      });
      $('rkBadgeStyle')?.addEventListener('change', (e) => syncBadgeStyleSelection(e.target.value));
      const updateRkPreview = (src) => {
        const img = $('rkIconPreviewImg');
        const ph = $('rkIconPreviewPlaceholder');
        if (!img) return;
        if (src) { img.src = src; img.classList.remove('hidden'); if (ph) ph.classList.add('hidden'); }
        else { img.src = 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E'; img.classList.add('hidden'); if (ph) ph.classList.remove('hidden'); }
      };
      $('rkImgUrl')?.addEventListener('input', (e) => updateRkPreview(e.target.value.trim()));
      $('rkIconFile')?.addEventListener('change', async (e) => {
        const rawFile = e.target.files?.[0];
        if (!rawFile) return;
        const rkLbl = document.querySelector('label[for="rkIconFile"]');
        const prevRkLblHtml = rkLbl ? rkLbl.innerHTML : '';
        if (rkLbl) {
          rkLbl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الرفع...';
          rkLbl.style.pointerEvents = 'none';
          rkLbl.style.opacity = '0.7';
        }
        try {
          const processed = await processAdminMediaFile(rawFile, 'rank_icon');
          const up = await api('/api/upload/rank-icon', {
            method: 'POST',
            timeoutMs: 0,
            body: { imageData: processed.dataUrl, fileName: processed.fileName || 'rank-icon.png' }
          });
          if (up?.url) {
            if ($('rkImgUrl')) $('rkImgUrl').value = up.url;
            updateRkPreview(up.url);
            showToast('تم الحفظ ✓ — تم رفع أيقونة الرتبة، اضغط حفظ لتطبيقها.');
          }
        } catch (err) {
          showToast(err?.message || 'تعذر رفع أيقونة الرتبة.', true);
        } finally {
          if (rkLbl) {
            rkLbl.innerHTML = prevRkLblHtml;
            rkLbl.style.pointerEvents = '';
            rkLbl.style.opacity = '';
          }
          e.target.value = '';
        }
      });
      $('rkSaveBtn')?.addEventListener('click', async () => {
        const rkSaveBtn = $('rkSaveBtn');
        const prevRkSaveHtml = rkSaveBtn ? rkSaveBtn.innerHTML : '';
        if (rkSaveBtn) {
          rkSaveBtn.disabled = true;
          rkSaveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          const permissions = {};
          body.querySelectorAll('.rk-perm-chk').forEach((chk) => { permissions[chk.dataset.perm] = Boolean(chk.checked); });
          const assignableRoles = [];
          body.querySelectorAll('.rk-assign-role-chk:checked').forEach((chk) => {
            if (chk.dataset.rkey) assignableRoles.push(chk.dataset.rkey);
          });
          const payload = {
            label: $('rkLabel').value,
            power: Number($('rkPower').value),
            bgColor: $('rkBgColor').value,
            textColor: $('rkTextColor').value,
            badgeStyle: $('rkBadgeStyle')?.value || 'crown_royal',
            icon: $('rkIconInput').value,
            imageUrl: $('rkImgUrl').value.trim(),
            maxAssignableRank: Number($('rkMaxAssign').value) || 0,
            assignableRoles,
            permissions
          };
          if (isEditing && editRk) {
            const updRes = await api(`/api/admin/ranks/${encodeURIComponent(editRk.key)}`, { method: 'PUT', timeoutMs: 0, body: payload });
            if (Array.isArray(updRes?.ranks)) state.ranks = updRes.ranks;
            state.editingRankKey = null;
            showToast('تم الحفظ ✓ — تم حفظ تعديلات الرتبة بنجاح!');
          } else {
            const crtRes = await api('/api/admin/ranks', { method: 'POST', timeoutMs: 0, body: payload });
            if (Array.isArray(crtRes?.ranks)) state.ranks = crtRes.ranks;
            showToast('تم الحفظ ✓ — تم إنشاء الرتبة بنجاح!');
          }
          if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror();
          if (typeof rawCtx.renderUserIdentity === 'function') rawCtx.renderUserIdentity();
          refreshPanel('ranks_matrix', null, 'creator');
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ الرتبة.', true);
        } finally {
          if (rkSaveBtn && document.body.contains(rkSaveBtn)) {
            rkSaveBtn.disabled = false;
            rkSaveBtn.innerHTML = prevRkSaveHtml || 'حفظ الرتبة';
          }
        }
      });
      body.querySelectorAll('.edit-rk-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.editingRankKey = b.dataset.rk;
          renderRanksMatrixTab(body, ov, suite, isOwner);
        });
      });
      body.querySelectorAll('.del-rk-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          try {
            const delRes = await api(`/api/admin/ranks/${encodeURIComponent(b.dataset.rk)}`, { method: 'DELETE' });
            if (Array.isArray(delRes?.ranks)) state.ranks = delRes.ranks;
            if (state.editingRankKey === b.dataset.rk) state.editingRankKey = null;
            if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror();
            refreshPanel('ranks_matrix', null, 'creator');
          } catch (err) { showToast(err.message, true); }
        });
      });
      const collectRoleMatrixInputs = () => {
        const rolePermissions = {};
        const roleCeilings = {};
        const roleMaxMsgLengths = {};
        body.querySelectorAll('.master-staff-role-card[data-staff-role]').forEach((cardEl) => {
          const rKey = cardEl.dataset.staffRole;
          if (!rKey) return;
          const existingRank = (suite.ranks || state.ranks || []).find((r) => r.key === rKey);
          const mergedPerms = { ...(existingRank?.permissions || {}) };
          cardEl.querySelectorAll('.mm-role-perm-chk').forEach((chk) => { mergedPerms[chk.dataset.perm] = Boolean(chk.checked); });
          rolePermissions[rKey] = mergedPerms;
          const ceilInp = cardEl.querySelector('.mm-role-ceiling-inp');
          if (ceilInp) {
            const maxAllowed = Math.max(0, Number(existingRank?.power || 2) - 1);
            roleCeilings[rKey] = Math.max(0, Math.min(maxAllowed, Number(ceilInp.value) || 0));
          }
          const lenInp = cardEl.querySelector('.mm-role-maxlen-inp');
          if (lenInp) {
            const rawVal = String(lenInp.value || '').trim();
            const parsed = rawVal ? Math.floor(Number(rawVal)) : NaN;
            const finalLen = (Number.isFinite(parsed) && parsed >= 1) ? parsed : 200;
            roleMaxMsgLengths[rKey] = finalLen;
            lenInp.value = String(finalLen);
          }
        });
        const guestLen = Math.max(1, Math.min(10000, Number(roleMaxMsgLengths.guest) || 200));
        const nonGuestVals = Object.entries(roleMaxMsgLengths)
          .filter(([k]) => k !== 'guest')
          .map(([, v]) => Number(v) || 200);
        const memberLen = Math.max(1, Math.min(10000, Math.max(400, ...(nonGuestVals.length ? nonGuestVals : [200]))));
        return { rolePermissions, roleCeilings, roleMaxMsgLengths, guestLen, memberLen };
      };
      $('ownerSaveMsgLengthsBtn')?.addEventListener('click', async () => {
        const btn = $('ownerSaveMsgLengthsBtn');
        const { rolePermissions, roleCeilings, roleMaxMsgLengths, guestLen, memberLen } = collectRoleMatrixInputs();
        const prevHtml = btn ? btn.innerHTML : '';
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          if (typeof rawCtx.saveRolePermissionsMatrix === 'function') {
            await rawCtx.saveRolePermissionsMatrix(rolePermissions, roleCeilings, roleMaxMsgLengths);
          }
          const res = await api('/api/owner/action', {
            method: 'POST',
            body: {
              action: 'update_master_matrix',
              protections: {
                max_msg_length_guest: guestLen,
                max_msg_length_member: memberLen
              },
              rolePermissions,
              roleCeilings
            }
          });
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          if (Array.isArray(res?.ranks)) {
            state.ranks = res.ranks.map((r) => ({
              ...r,
              max_assignable_rank: roleCeilings[r.key] !== undefined ? roleCeilings[r.key] : r.max_assignable_rank,
              max_msg_length: roleMaxMsgLengths[r.key] !== undefined ? roleMaxMsgLengths[r.key] : r.max_msg_length,
              permissions: rolePermissions[r.key] ? { ...(r.permissions || {}), ...rolePermissions[r.key] } : r.permissions
            }));
            if (state.adminOverview) state.adminOverview.ranks = state.ranks;
            if (state.ownerSuite) state.ownerSuite.ranks = state.ranks;
          }
          if (state.ownerSuite) {
            state.ownerSuite.protections = {
              ...(state.ownerSuite.protections || {}),
              max_msg_length_guest: guestLen,
              max_msg_length_member: memberLen
            };
          }
          invalidateSectionCache();
          showToast('تم حفظ حدود الأحرف وصلاحيات اللصق لكل رتبة في Firebase وتطبيقها فوراً!');
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ حدود أحرف الرسائل.', true);
        } finally {
          if (btn && document.body.contains(btn)) {
            btn.disabled = false;
            btn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ حدود الأحرف واللصق في Firebase';
          }
        }
      });
      $('ownerSaveMasterMatrixBtn')?.addEventListener('click', async () => {
        const saveBtn = $('ownerSaveMasterMatrixBtn');
        const prevBtnHtml = saveBtn ? saveBtn.innerHTML : '';
        const frameOverrides = {};
        body.querySelectorAll('.mm-frame-price-input').forEach((inp) => {
          frameOverrides[inp.dataset.frameId] = Math.max(0, Number(inp.value) || 0);
        });
        const { rolePermissions, roleCeilings, roleMaxMsgLengths, guestLen, memberLen } = collectRoleMatrixInputs();
        const protections = {
          guest_can_chat: $('mmGuestCanChat')?.checked ? 1 : 0,
          max_msg_length_guest: guestLen,
          max_msg_length_member: memberLen,
          min_rank_pm: $('mmMinRankPm')?.value || 'member',
          min_rank_chat_media: $('mmMinRankChatMedia')?.value || 'member',
          min_rank_mic: $('mmMinRankMic')?.value || 'guest',
          min_rank_avatar: $('mmMinRankAvatar')?.value || 'member',
          min_rank_cover: $('mmMinRankCover')?.value || 'member',
          min_rank_bg_effect: $('mmMinRankBgEffect')?.value || 'member',
          min_rank_music: $('mmMinRankMusic')?.value || 'member',
          min_rank_name_style: $('mmMinRankNameStyle')?.value || 'member',
          min_rank_msg_style: $('mmMinRankMsgStyle')?.value || 'member',
          feat_mics: $('mmFeatMics')?.checked ? 1 : 0,
          feat_pm: $('mmFeatPm')?.checked ? 1 : 0,
          feat_store: $('mmFeatStore')?.checked ? 1 : 0,
          feat_gifts: $('mmFeatGifts')?.checked ? 1 : 0,
          feat_youtube: $('mmFeatYoutube')?.checked ? 1 : 0,
          feat_wall: $('mmFeatWall')?.checked ? 1 : 0,
          feat_profile_visit_notif: $('mmFeatVisitNotif')?.checked ? 1 : 0,
          royal_member_ruby_multiplier: Math.max(1, Number($('mmRoyalMemberMult')?.value) || 1.25),
          rank_price_royal_member: Math.max(0, Number($('mmRankPriceRoyalMember')?.value) || 0),
          premium_ruby_multiplier: Math.max(1, Number($('mmPremMult')?.value) || 1.5),
          vip_ruby_multiplier: Math.max(1, Number($('mmVipMult')?.value) || 2),
          rank_price_premium: Math.max(0, Number($('mmRankPricePrem')?.value) || 0),
          rank_price_royal_vip: Math.max(0, Number($('mmRankPriceVip')?.value) || 0),
          frame_price_overrides: frameOverrides
        };
        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ في قاعدة البيانات...';
        }
        try {
          if (typeof rawCtx.saveRolePermissionsMatrix === 'function') {
            await rawCtx.saveRolePermissionsMatrix(rolePermissions, roleCeilings, roleMaxMsgLengths);
          }
          const res = await api('/api/owner/action', {
            method: 'POST',
            body: { action: 'update_master_matrix', protections, rolePermissions, roleCeilings }
          });
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          if (Array.isArray(res?.ranks)) {
            state.ranks = res.ranks.map((r) => ({
              ...r,
              max_assignable_rank: roleCeilings[r.key] !== undefined ? roleCeilings[r.key] : r.max_assignable_rank,
              max_msg_length: roleMaxMsgLengths[r.key] !== undefined ? roleMaxMsgLengths[r.key] : r.max_msg_length,
              permissions: rolePermissions[r.key] ? { ...(r.permissions || {}), ...rolePermissions[r.key] } : r.permissions
            }));
            if (state.adminOverview) state.adminOverview.ranks = state.ranks;
            if (state.ownerSuite) state.ownerSuite.ranks = state.ranks;
          }
          if (state.ownerSuite) {
            state.ownerSuite.protections = { ...(state.ownerSuite.protections || {}), ...protections };
          }
          if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror();
          if (typeof rawCtx.renderUserIdentity === 'function') rawCtx.renderUserIdentity();
          invalidateSectionCache();
          showToast('تم حفظ مصفوفة الصلاحيات الشاملة وحدود الأحرف في قاعدة البيانات وتطبيقها فوراً!');
          await refreshPanel('ranks_matrix', null, 'matrix', false, true);
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ مصفوفة الصلاحيات في قاعدة البيانات.', true);
        } finally {
          if (saveBtn && document.body.contains(saveBtn)) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = prevBtnHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ مصفوفة الصلاحيات الشاملة وتطبيقها فوراً';
          }
        }
      });
    }

    function renderProtectionTab(body, ov, suite, isOwner) {
      const canRooms = isOwner || hasPerm('manage_rooms');
      let sub = isOwner
        ? (state.activeAdminSubTab?.protection || 'rules')
        : 'rooms';
      if (sub === 'bans') sub = 'rules';
      if (!isOwner) sub = 'rooms';
      if (sub === 'rooms' && !canRooms) sub = 'rules';

      const prot = suite.protections || ov.settings || {};
      const editRm = state.editingRoomId ? (ov.rooms || []).find((r) => r.id === state.editingRoomId) : null;
      const isEditingRm = Boolean(editRm);
      const userOpts = (ov.users || []).map((u) => `<option value="${u.id}" ${editRm?.owner_user_id === u.id ? 'selected' : ''}>${escapeHtml(u.displayName)} (@${escapeHtml(u.username)})</option>`).join('');
      const roomOpts = (ov.rooms || state.rooms || []).map((r) => `<option value="${escapeHtml(r.id)}" ${state.currentRoom?.id === r.id ? 'selected' : ''}>${escapeHtml(r.name)}${r.is_frozen ? ' ❄️' : ''}</option>`).join('');
      const editOwnerPerms = editRm?.owner_perms || { style_bg: true, kick: true, room_ban: true, assign_roles: false };
      const editOwnerAllowedRoles = Array.isArray(editRm?.owner_allowed_roles) ? editRm.owner_allowed_roles : [];
      const assignableRanksList = [...(ov.ranks || state.ranks || [])].filter((rk) => rk.key !== 'guest' && rk.key !== 'site_owner').sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0));

      body.innerHTML = `
        ${isOwner ? `
          <div class="cmd-subpills">
            <button type="button" class="cmd-subpill ${sub === 'rules' ? 'active' : ''}" data-sub="rules"><i class="fa-solid fa-shield"></i> الحماية والكلمات</button>
            ${canRooms ? `<button type="button" class="cmd-subpill ${sub === 'rooms' ? 'active' : ''}" data-sub="rooms"><i class="fa-solid fa-door-open"></i> إدارة الغرف</button>` : ''}
          </div>
        ` : ''}
        ${isOwner ? `
          <div id="cmdProt_rules" class="${sub === 'rules' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-shield"></i> جدار الحماية ومكافحة التكرار (Anti-Flood) والكلمات الممنوعة</h4>
              <label class="switch-label"><input type="checkbox" id="ownerLockGuestImgToggle" ${prot.lock_guest_images ? 'checked' : ''} /><span>منع الزوار من إرسال الصور والملفات</span></label>
              <label class="switch-label"><input type="checkbox" id="ownerBlockVpnToggle" ${prot.block_vpn ? 'checked' : ''} /><span>حظر دخول شبكات VPN / Proxy (يُستثنى المالك)</span></label>
              <label class="switch-label"><input type="checkbox" id="ownerAntifloodEnabled" ${prot.antiflood_enabled !== 0 ? 'checked' : ''} /><span>تفعيل الحماية التلقائية ضد التكرار (Anti-Flood)</span></label>
              <div class="form-grid-2">
                <div><label class="muted">أقصى عدد رسائل في النافذة</label><input type="number" id="ownerAntifloodMaxMsgs" min="2" max="20" value="${Number(prot.antiflood_max_msgs) || 5}" /></div>
                <div><label class="muted">مدة النافذة (ثوانٍ)</label><input type="number" id="ownerAntifloodWindowSec" min="2" max="60" value="${Number(prot.antiflood_window_sec) || 5}" /></div>
                <div><label class="muted">مدة كتم التكرار (دقائق)</label><input type="number" id="ownerAntifloodMuteMins" min="1" max="1440" value="${Number(prot.antiflood_mute_mins) || 5}" /></div>
                <div><label class="muted">مدة كتم الكلمات الممنوعة (دقائق)</label><input type="number" id="ownerBanWordMuteMins" min="1" max="1440" value="${Number(prot.banned_word_mute_mins) || 10}" /></div>
              </div>
              <label class="muted">الكلمات والعبارات المشبوهة والممنوعة (سطر لكل كلمة أو عبارة، أو افصلها بفاصلة «،» — لا تُفصل بالمسافات للحفاظ على العبارات الكاملة):</label>
              <textarea id="ownerBannedWordsInput" rows="4" placeholder="مثال:&#10;كلمة ممنوعة&#10;عبارة مشبوهة كاملة">${escapeHtml((prot.banned_words || []).join('\n'))}</textarea>
              <button type="button" id="ownerSaveProtBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ إعدادات الحماية</button>
            </div>
            <div class="owner-suite-section" id="ownerExternalLinksSection">
              <h4><i class="fa-solid fa-link-slash" style="color:#f59e0b;"></i> حظر الروابط الخارجية 🔗</h4>
              <label class="switch-label">
                <input type="checkbox" id="ownerBlockAllExternalLinksToggle" ${(typeof rawCtx.getExternalLinksFilter === 'function' ? rawCtx.getExternalLinksFilter()?.blockAllExternal : state.externalLinkFilter?.blockAllExternal) ? 'checked' : ''} />
                <span>منع جميع الروابط الخارجية تلقائياً (مع استثناء روابط يوتيوب بصيغتي youtube.com و youtu.be، واستثناء روابط الصور والملفات المرفوعة من داخل الشات عبر firebasestorage.googleapis.com ومسارات /api/)</span>
              </label>
              <label class="muted" for="ownerBlockedDomainsInput">إضافة روابط أو نطاقات مخصصة للحظر (سطر لكل نطاق، مثل: bit.ly أو t.me أو .apk):</label>
              <textarea id="ownerBlockedDomainsInput" rows="2" dir="ltr" placeholder="bit.ly&#10;t.me&#10;.apk"></textarea>
              <div class="inline-row" style="flex-wrap:wrap;gap:8px;align-items:center;">
                <button type="button" id="ownerAddBlockedDomainsBtn" class="btn-primary btn-sm"><i class="fa-solid fa-plus"></i> إضافة إلى القائمة وحفظ</button>
              </div>
              <div id="ownerBlockedDomainsList" class="owner-blocked-links-list"></div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-users-viewfinder" style="color:#fbbf24;"></i> الرقم الإضافي (الوهمي) لعدّاد المتواجدين</h4>
              <p class="muted" style="margin:0 0 6px;">يُضاف إلى عدّاد المتواجدين الظاهر في واجهة الشات فقط (عدد صحيح ≥ 0) ويُحفظ في Firebase مع بث التحديث فوراً دون إنشاء أي أسماء أو صور وهمية في القائمة.</p>
              <div class="inline-row" style="flex-wrap:wrap;gap:8px;align-items:center;">
                <input type="number" id="ownerProtOnlineBoost" min="0" max="5000" step="1" value="${Math.max(0, Math.floor(Number(prot.online_boost) || 0))}" style="max-width:160px;" />
                <button type="button" id="ownerSaveOnlineBoostBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ وبث العدّاد فوراً</button>
              </div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-door-closed"></i> تحكم فوري بالغرف والمايكات</h4>
              <select id="ownerRoomCtrlSel">${roomOpts}</select>
              <div class="inline-row" style="flex-wrap:wrap;">
                <button type="button" id="ownerFreezeRoomOnBtn" class="btn-danger btn-xs"><i class="fa-solid fa-snowflake"></i> تجميد الغرفة</button>
                <button type="button" id="ownerFreezeRoomOffBtn" class="btn-secondary btn-xs">فك التجميد</button>
                <button type="button" id="ownerMuteAllMicsBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-microphone-slash"></i> كتم كل المايكات</button>
                <button type="button" id="ownerClearRoomBtn" class="btn-danger btn-xs"><i class="fa-solid fa-broom"></i> تنظيف الغرفة</button>
              </div>
            </div>
          </div>
        ` : ''}
        ${canRooms ? `
          <div id="cmdProt_rooms" class="${sub === 'rooms' ? '' : 'hidden'}">
            <div class="news-composer">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong>${isEditingRm ? `✏️ تعديل الغرفة: ${escapeHtml(editRm.name)}` : '🏠 إنشاء غرفة جديدة'}</strong>
                ${isEditingRm ? '<button type="button" id="admCancelRoomEditBtn" class="btn-secondary btn-xs">إلغاء التعديل</button>' : ''}
              </div>
              <div class="form-grid-2">
                <input type="text" id="admRoomName" placeholder="اسم الغرفة" value="${escapeHtml(editRm?.name || '')}" />
                <input type="text" id="admRoomDesc" placeholder="وصف الغرفة" value="${escapeHtml(editRm?.description || '')}" />
                <input type="text" id="admRoomIcon" placeholder="أيقونة الغرفة" value="${escapeHtml(editRm?.icon || '💬')}" />
                <input type="text" id="admRoomPass" placeholder="${isEditingRm ? 'كلمة مرور جديدة (اختياري)' : 'كلمة مرور (اختياري)'}" />
                <select id="admRoomTheme">
                  <option value="classic_light" ${!editRm?.bg_theme || editRm?.bg_theme === 'classic_light' ? 'selected' : ''}>كلاسيكي فاتح (#f8fafc)</option>
                  <option value="warm_peach" ${editRm?.bg_theme === 'warm_peach' ? 'selected' : ''}>خوخ دافئ</option>
                  <option value="sunset_rose" ${editRm?.bg_theme === 'sunset_rose' ? 'selected' : ''}>وردي غروب</option>
                  <option value="sky_breeze" ${editRm?.bg_theme === 'sky_breeze' ? 'selected' : ''}>سماوي نقي</option>
                  <option value="royal_night" ${editRm?.bg_theme === 'royal_night' ? 'selected' : ''}>ليلي ملكي</option>
                </select>
                <select id="admRoomOwner"><option value="">— بدون مالك معيّن —</option>${userOpts}</select>
              </div>
              <div class="inline-row" style="flex-wrap:wrap;">
                <input type="file" id="admRoomWallpaperFile" accept="image/gif,image/webp,image/png,image/jpeg,image/*" />
                <input type="text" id="admRoomWallpaperUrl" value="${escapeHtml(editRm?.wallpaper_url || editRm?.bg_image_url || editRm?.background || '')}" placeholder="رابط صورة خلفية الغرفة" style="flex:1" />
                <label class="switch-label"><input type="checkbox" id="admRoomMicsEnabled" ${!editRm || editRm.mics_enabled !== 0 ? 'checked' : ''} /><span>🎙️ المايكات</span></label>
                ${isEditingRm && editRm?.hasPassword ? '<label class="switch-label"><input type="checkbox" id="admRoomClearPass" /><span>🔓 إلغاء كلمة المرور الحالية</span></label>' : ''}
              </div>
              ${isOwner ? (() => {
                const curEditIcon = editRm
                  ? (typeof rawCtx.getEffectiveRoomIconUrl === 'function' ? rawCtx.getEffectiveRoomIconUrl(editRm) : String(editRm.iconUrl || editRm.image_url || '').trim())
                  : '';
                return `
                  <div class="rm-icon-upload-row" style="margin-top:6px;">
                    <div class="rm-icon-preview-circle">
                      <img id="admRoomIconImgPreview" src="${escapeHtml(curEditIcon || 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E')}" class="${curEditIcon ? '' : 'hidden'}" alt="أيقونة الغرفة" />
                      <i id="admRoomIconFallbackIco" class="fa-solid fa-door-open ${curEditIcon ? 'hidden' : ''}"></i>
                    </div>
                    <div class="rm-icon-upload-meta">
                      <strong>🖼️ صورة / أيقونة الغرفة (تُرفع من جهازك فقط)</strong>
                      <span class="muted">يتم ضغط الصورة تلقائياً (128×128) وتظهر بشكل دائري في الشريط العلوي وقائمة الغرف.</span>
                      <div class="inline-row" style="gap:6px;flex-wrap:wrap;">
                        <input type="file" id="admRoomIconFile" accept="image/*" class="hidden" />
                        <button type="button" id="admRoomIconPickBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-image"></i> اختيار صورة من الجهاز</button>
                        <button type="button" id="admRoomIconClearBtn" class="btn-danger btn-xs"><i class="fa-solid fa-trash-can"></i> إزالة</button>
                      </div>
                    </div>
                    <input type="hidden" id="admRoomIconUrlVal" value="${escapeHtml(curEditIcon)}" />
                  </div>
                `;
              })() : ''}
              <div style="margin-top:6px;">
                <label class="muted">صلاحيات مالك الغرفة المعيّن:</label>
                <div class="perms-check-grid" style="margin-top:4px;">
                  <label class="switch-label"><input type="checkbox" id="admRoomOwnerPermStyle" ${editOwnerPerms.style_bg !== false ? 'checked' : ''} /><span>تنسيق وخلفية الغرفة</span></label>
                  <label class="switch-label"><input type="checkbox" id="admRoomOwnerPermKick" ${editOwnerPerms.kick !== false ? 'checked' : ''} /><span>الطرد من الغرفة</span></label>
                  <label class="switch-label"><input type="checkbox" id="admRoomOwnerPermBan" ${editOwnerPerms.room_ban !== false ? 'checked' : ''} /><span>الحظر من الغرفة</span></label>
                  <label class="switch-label"><input type="checkbox" id="admRoomOwnerPermAssign" ${editOwnerPerms.assign_roles ? 'checked' : ''} /><span>تغيير الرتب داخل الغرفة</span></label>
                </div>
              </div>
              <div style="margin-top:6px;">
                <label class="muted">الرتب المسموح لمالك الغرفة منحها (عند تفعيل تغيير الرتب):</label>
                <div class="adm-assignable-roles-grid">
                  ${assignableRanksList.map((rk) => `
                    <label class="switch-label"><input type="checkbox" class="rm-owner-role-chk" data-rkey="${escapeHtml(rk.key)}" ${editOwnerAllowedRoles.includes(rk.key) ? 'checked' : ''} /><span>${escapeHtml(rk.icon || '⭐')} ${escapeHtml(rk.label)}</span></label>
                  `).join('')}
                </div>
              </div>
              <button type="button" id="admSaveRoomBtn" class="btn-primary btn-sm" style="margin-top:8px;">${isEditingRm ? '💾 حفظ تعديلات الغرفة' : '➕ إنشاء الغرفة'}</button>
              ${isEditingRm ? `
                <hr style="border:none;border-top:1px solid rgba(148,163,184,0.22);" />
                <strong>🗝️ مشرفو هذه الغرفة</strong>
                <div class="inline-row">
                  <select id="admRoomStaffUserSel" style="flex:1">${userOpts}</select>
                  <input type="text" id="admRoomStaffRoleInput" value="مشرف غرفة" style="width:120px;" />
                  <button type="button" id="admAddRoomStaffBtn" class="btn-secondary btn-xs">➕ إضافة</button>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${(editRm.staff || []).map((st) => `
                    <span class="rank-pill" style="background:rgba(148,163,184,0.18);color:#f8fafc;">
                      ${escapeHtml(st.name)} (${escapeHtml(st.staffRole)})
                      <button type="button" class="btn-danger btn-xs del-rm-staff-btn" data-uid="${st.userId}" style="min-height:20px;padding:1px 6px;">✕</button>
                    </span>
                  `).join('') || '<span class="muted">لا يوجد مشرفون مخصصون.</span>'}
                </div>
              ` : ''}
            </div>
            <div class="news-feed-list" style="margin-top:10px;">
              ${(ov.rooms || []).map((r) => {
                const effIcon = typeof rawCtx.getEffectiveRoomIconUrl === 'function'
                  ? rawCtx.getEffectiveRoomIconUrl(r)
                  : String(r.iconUrl || r.image_url || '').trim();
                return `
                <div class="admin-list-card">
                  <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    ${effIcon ? `<img src="${escapeHtml(effIcon)}" class="room-list-custom-icon" style="width:28px;height:28px;" alt="" />` : ''}
                    <div style="min-width:0;">
                      <strong>${escapeHtml(r.icon)} ${escapeHtml(r.name)} ${r.hasPassword ? '🔒' : ''}</strong>
                      <div class="muted">👥 ${r.onlineCount || 0} • 🔥 ${r.activity_points || 0} تفاعل ${r.owner_name ? `• 🗝️ ${escapeHtml(r.owner_name)}` : ''}</div>
                    </div>
                  </div>
                  <div class="inline-row">
                    <button type="button" class="btn-secondary btn-xs edit-room-btn" data-rid="${escapeHtml(r.id)}">✏️ تعديل</button>
                    ${r.id !== 'general' ? `<button type="button" class="btn-danger btn-xs del-room-btn" data-rid="${escapeHtml(r.id)}">حذف</button>` : ''}
                  </div>
                </div>
              `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      `;

      body.querySelectorAll('.cmd-subpill').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), protection: b.dataset.sub };
          renderProtectionTab(body, ov, suite, isOwner);
        });
      });
      $('ownerSaveProtBtn')?.addEventListener('click', () => {
        const rawWords = String($('ownerBannedWordsInput').value || '')
          .split(/[\r\n,،]+/)
          .map((w) => w.trim())
          .filter(Boolean);
        const wordsSeen = new Set();
        const words = [];
        for (const w of rawWords) {
          if (!wordsSeen.has(w)) {
            wordsSeen.add(w);
            words.push(w);
          }
        }
        runOwnerCmdAction({
          action: 'update_protections',
          protections: {
            lock_guest_images: $('ownerLockGuestImgToggle').checked ? 1 : 0,
            block_vpn: $('ownerBlockVpnToggle').checked ? 1 : 0,
            antiflood_enabled: $('ownerAntifloodEnabled')?.checked ? 1 : 0,
            antiflood_max_msgs: Math.max(2, Number($('ownerAntifloodMaxMsgs')?.value) || 5),
            antiflood_window_sec: Math.max(2, Number($('ownerAntifloodWindowSec')?.value) || 5),
            antiflood_mute_mins: Math.max(1, Number($('ownerAntifloodMuteMins')?.value) || 5),
            banned_word_mute_mins: Math.max(1, Number($('ownerBanWordMuteMins')?.value) || 10),
            banned_words: words
          }
        }, 'تم حفظ إعدادات الحماية والكلمات المشبوهة!', 'protection', 'rules');
      });

      const readExtLinkCfg = () => (typeof rawCtx.getExternalLinksFilter === 'function'
        ? rawCtx.getExternalLinksFilter()
        : (state.externalLinkFilter || { blockAllExternal: false, blockedDomains: [] }));

      const persistExtLinkCfg = async (nextCfg, toastMsg) => {
        if (typeof rawCtx.saveExternalLinksFilter !== 'function') {
          showToast('تعذر الوصول إلى حفظ الروابط في Firebase.', true);
          return false;
        }
        try {
          await rawCtx.saveExternalLinksFilter(nextCfg);
          renderBlockedDomainsList();
          if (toastMsg) showToast(toastMsg);
          return true;
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ إعدادات حظر الروابط.', true);
          return false;
        }
      };

      const renderBlockedDomainsList = () => {
        const listEl = $('ownerBlockedDomainsList');
        const toggleEl = $('ownerBlockAllExternalLinksToggle');
        const cfg = readExtLinkCfg();
        if (toggleEl) toggleEl.checked = Boolean(cfg.blockAllExternal);
        if (!listEl) return;
        const domains = Array.isArray(cfg.blockedDomains) ? cfg.blockedDomains : [];
        if (!domains.length) {
          listEl.innerHTML = '<div class="muted" style="font-size:12px;">لا توجد نطاقات مخصصة محظورة حالياً.</div>';
          return;
        }
        listEl.innerHTML = domains.map((dom) => `
          <div class="owner-blocked-link-row">
            <span class="owner-blocked-link-text" dir="ltr">${escapeHtml(dom)}</span>
            <button type="button" class="btn-danger btn-xs owner-del-blocked-domain-btn" data-domain="${escapeHtml(dom)}"><i class="fa-solid fa-trash-can"></i> حذف</button>
          </div>
        `).join('');
        listEl.querySelectorAll('.owner-del-blocked-domain-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const targetDom = String(btn.dataset.domain || '').trim().toLowerCase();
            if (!targetDom) return;
            const cur = readExtLinkCfg();
            const nextDomains = (cur.blockedDomains || []).filter((d) => String(d || '').trim().toLowerCase() !== targetDom);
            btn.disabled = true;
            await persistExtLinkCfg({
              blockAllExternal: Boolean(cur.blockAllExternal),
              blockedDomains: nextDomains
            }, `تم حذف (${targetDom}) من قائمة الروابط المحظورة.`);
          });
        });
      };

      if (isOwner) {
        renderBlockedDomainsList();
        $('ownerBlockAllExternalLinksToggle')?.addEventListener('change', async (e) => {
          const checked = Boolean(e.target?.checked);
          const cur = readExtLinkCfg();
          const ok = await persistExtLinkCfg({
            blockAllExternal: checked,
            blockedDomains: cur.blockedDomains || []
          }, checked ? 'تم تفعيل حظر جميع الروابط الخارجية (مع استثناء يوتيوب والوسائط المرفوعة).' : 'تم إيقاف الحظر التلقائي لجميع الروابط الخارجية.');
          if (!ok && e.target) e.target.checked = !checked;
        });
        $('ownerAddBlockedDomainsBtn')?.addEventListener('click', async () => {
          const inp = $('ownerBlockedDomainsInput');
          const entries = String(inp?.value || '')
            .split(/[\r\n,،]+/)
            .map((v) => v.trim().toLowerCase())
            .filter(Boolean);
          if (!entries.length) {
            return showToast('أدخل رابطاً أو نطاقاً واحداً على الأقل.', true);
          }
          const cur = readExtLinkCfg();
          const merged = [...(cur.blockedDomains || [])];
          const seen = new Set(merged.map((d) => String(d).toLowerCase()));
          let addedCount = 0;
          for (const item of entries) {
            if (!seen.has(item)) {
              seen.add(item);
              merged.push(item);
              addedCount += 1;
            }
          }
          if (!addedCount) {
            if (inp) inp.value = '';
            return showToast('الروابط المدخلة موجودة مسبقاً في قائمة الحظر.');
          }
          const btn = $('ownerAddBlockedDomainsBtn');
          if (btn) btn.disabled = true;
          const ok = await persistExtLinkCfg({
            blockAllExternal: Boolean(cur.blockAllExternal),
            blockedDomains: merged
          }, `تمت إضافة (${addedCount}) إلى قائمة الروابط المحظورة وحفظها في Firebase.`);
          if (btn) btn.disabled = false;
          if (ok && inp) inp.value = '';
        });
      }
      $('ownerSaveOnlineBoostBtn')?.addEventListener('click', () => {
        const boostVal = Math.max(0, Math.min(5000, Math.floor(Number($('ownerProtOnlineBoost')?.value) || 0)));
        if ($('ownerProtOnlineBoost')) $('ownerProtOnlineBoost').value = String(boostVal);
        runOwnerCmdAction({
          action: 'update_protections',
          protections: { online_boost: boostVal }
        }, `تم حفظ وبث الرقم الإضافي (+${boostVal}) لعدّاد المتواجدين فوراً!`, 'protection', 'rules');
      });
      $('ownerFreezeRoomOnBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'freeze_room', roomId: $('ownerRoomCtrlSel').value, enabled: true }, 'تم تجميد الغرفة.', 'protection', 'rules'));
      $('ownerFreezeRoomOffBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'freeze_room', roomId: $('ownerRoomCtrlSel').value, enabled: false }, 'تم فك تجميد الغرفة.', 'protection', 'rules'));
      $('ownerMuteAllMicsBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'mute_all_mics', roomId: $('ownerRoomCtrlSel').value }, 'تم كتم جميع المايكات.', 'protection', 'rules'));
      $('ownerClearRoomBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'clear_room', roomId: $('ownerRoomCtrlSel').value }, 'تم تنظيف رسائل الغرفة.', 'protection', 'rules'));
      $('admCancelRoomEditBtn')?.addEventListener('click', () => {
        state.editingRoomId = null;
        renderProtectionTab(body, ov, suite, isOwner);
      });
      const syncAdmRoomIconPreview = (url) => {
        const clean = String(url || '').trim();
        if ($('admRoomIconUrlVal')) $('admRoomIconUrlVal').value = clean;
        const img = $('admRoomIconImgPreview');
        const ico = $('admRoomIconFallbackIco');
        if (img) {
          img.src = clean || 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E';
          img.classList.toggle('hidden', !clean);
        }
        if (ico) ico.classList.toggle('hidden', Boolean(clean));
      };
      $('admRoomIconPickBtn')?.addEventListener('click', () => $('admRoomIconFile')?.click());
      $('admRoomIconClearBtn')?.addEventListener('click', () => syncAdmRoomIconPreview(''));
      $('admRoomIconFile')?.addEventListener('change', async (e) => {
        const rawFile = e.target.files?.[0];
        if (!rawFile || !isOwner) return;
        const pickBtn = $('admRoomIconPickBtn');
        const prevPickHtml = pickBtn ? pickBtn.innerHTML : '';
        try {
          if (pickBtn) {
            pickBtn.disabled = true;
            pickBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الضغط والرفع...';
          }
          if (typeof rawCtx.uploadAndCompressRoomIcon !== 'function') {
            throw new Error('ميزة ضغط ورفع أيقونة الغرفة غير متاحة هنا.');
          }
          const url = await rawCtx.uploadAndCompressRoomIcon(rawFile, editRm?.id || '');
          syncAdmRoomIconPreview(url);
          showToast('تم ضغط أيقونة الغرفة ورفعها! اضغط «حفظ تعديلات الغرفة» لتطبيقها.');
        } catch (err) {
          showToast(err?.message || 'تعذر رفع أيقونة الغرفة.', true);
        } finally {
          if (pickBtn) {
            pickBtn.disabled = false;
            pickBtn.innerHTML = prevPickHtml || '<i class="fa-solid fa-image"></i> اختيار صورة من الجهاز';
          }
          e.target.value = '';
        }
      });
      $('admSaveRoomBtn')?.addEventListener('click', async () => {
        const saveRoomBtn = $('admSaveRoomBtn');
        const prevRoomBtnHtml = saveRoomBtn ? saveRoomBtn.innerHTML : '';
        if (saveRoomBtn) {
          saveRoomBtn.disabled = true;
          saveRoomBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          let wallpaperUrl = $('admRoomWallpaperUrl').value.trim();
          if (wallpaperUrl && !isSafeHttpsOrLocalUrlClient(wallpaperUrl, true)) {
            return showToast('رابط خلفية الغرفة يجب أن يبدأ بـ https:// أو يكون رابطاً محلياً.', true);
          }
          const wpFile = $('admRoomWallpaperFile')?.files?.[0];
          if (wpFile) {
            const processed = await processAdminMediaFile(wpFile, 'wallpaper');
            const up = await api('/api/upload/wallpaper', {
              method: 'POST',
              timeoutMs: 0,
              body: { imageData: processed.dataUrl, fileName: processed.fileName || 'wallpaper.jpg' }
            });
            if (!up?.url) {
              throw new Error('تعذر رفع صورة خلفية الغرفة، يرجى المحاولة مرة أخرى.');
            }
            wallpaperUrl = up.url;
          }
          const iconUrl = isOwner ? ($('admRoomIconUrlVal')?.value?.trim() || '') : '';
          const ownerPerms = {
            style_bg: Boolean($('admRoomOwnerPermStyle')?.checked),
            kick: Boolean($('admRoomOwnerPermKick')?.checked),
            room_ban: Boolean($('admRoomOwnerPermBan')?.checked),
            assign_roles: Boolean($('admRoomOwnerPermAssign')?.checked)
          };
          const ownerAllowedRoles = [];
          body.querySelectorAll('.rm-owner-role-chk:checked').forEach((chk) => {
            if (chk.dataset.rkey) ownerAllowedRoles.push(chk.dataset.rkey);
          });
          const payload = {
            name: $('admRoomName').value,
            description: $('admRoomDesc').value,
            icon: $('admRoomIcon').value.trim() || '💬',
            bgTheme: $('admRoomTheme').value,
            wallpaperUrl,
            wallpaper_url: wallpaperUrl,
            bg_image_url: wallpaperUrl,
            background: wallpaperUrl,
            ownerUserId: $('admRoomOwner').value ? Number($('admRoomOwner').value) : null,
            ownerPerms,
            ownerAllowedRoles,
            micsEnabled: $('admRoomMicsEnabled').checked
          };
          if (isOwner) {
            payload.imageUrl = iconUrl;
            payload.iconUrl = iconUrl;
          }
          const passVal = $('admRoomPass').value;
          const clearPass = Boolean(isEditingRm && $('admRoomClearPass')?.checked);
          if (clearPass) payload.roomPassword = '';
          else if (!isEditingRm || passVal.length > 0) payload.roomPassword = passVal;
          let savedRoomId = '';
          if (isEditingRm && editRm) {
            const putRes = await api(`/api/admin/rooms/${encodeURIComponent(editRm.id)}`, { method: 'PUT', timeoutMs: 0, body: payload });
            savedRoomId = putRes?.room?.id || editRm.id;
            state.editingRoomId = null;
          } else {
            const postRes = await api('/api/admin/rooms', { method: 'POST', timeoutMs: 0, body: payload });
            savedRoomId = postRes?.room?.id || '';
          }
          if (isOwner && savedRoomId && typeof rawCtx.saveRoomIconToFirebase === 'function') {
            // Non-blocking background sync: local state updates instantly and save completes immediately
            Promise.resolve(rawCtx.saveRoomIconToFirebase(savedRoomId, iconUrl)).catch(() => {});
          }
          showToast(isEditingRm ? 'تم الحفظ ✓ — تم حفظ تعديلات الغرفة!' : 'تم الحفظ ✓ — تمت إضافة الغرفة!');
          if ($('admRoomWallpaperFile')) $('admRoomWallpaperFile').value = '';
          refreshPanel('protection', null, 'rooms');
        } catch (err) {
          showToast(err.message, true);
        } finally {
          if (saveRoomBtn && document.body.contains(saveRoomBtn)) {
            saveRoomBtn.disabled = false;
            saveRoomBtn.innerHTML = prevRoomBtnHtml || '💾 حفظ تعديلات الغرفة';
          }
        }
      });
      $('admAddRoomStaffBtn')?.addEventListener('click', async () => {
        if (!editRm) return;
        try {
          await api(`/api/admin/rooms/${encodeURIComponent(editRm.id)}/staff`, {
            method: 'POST',
            body: { userId: Number($('admRoomStaffUserSel').value), staffRole: $('admRoomStaffRoleInput').value.trim() || 'مشرف غرفة' }
          });
          showToast('تم تعيين مشرف الغرفة!');
          refreshPanel('protection', editRm.id, 'rooms');
        } catch (err) { showToast(err.message, true); }
      });
      body.querySelectorAll('.del-rm-staff-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          if (!editRm) return;
          await api(`/api/admin/rooms/${encodeURIComponent(editRm.id)}/staff/${b.dataset.uid}`, { method: 'DELETE' });
          refreshPanel('protection', editRm.id, 'rooms');
        });
      });
      body.querySelectorAll('.edit-room-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.editingRoomId = b.dataset.rid;
          renderProtectionTab(body, ov, suite, isOwner);
        });
      });
      body.querySelectorAll('.del-room-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          try {
            await api(`/api/admin/rooms/${encodeURIComponent(b.dataset.rid)}`, { method: 'DELETE' });
            if (state.editingRoomId === b.dataset.rid) state.editingRoomId = null;
            refreshPanel('protection', null, 'rooms');
          } catch (err) { showToast(err.message, true); }
        });
      });
    }

    function renderStoreGiftsTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">إدارة المتجر والإطارات والهدايا متاحة للمالك فقط.</div>';
        return;
      }
      const sub = state.activeAdminSubTab?.store_gifts || 'gifts';
      if (!Array.isArray(state.giftsDraft)) {
        state.giftsDraft = (ov.giftsCatalog || []).map((g) => ({ ...g }));
      }
      const gifts = state.giftsDraft;
      const customFrames = Array.isArray(ov.customFrames) ? ov.customFrames : [];
      const allFrames = Array.isArray(ov.framesCatalog) ? ov.framesCatalog.filter((f) => f.id !== 'none') : [];
      const userOpts = (ov.users || []).map((u) => `<option value="${u.id}">${escapeHtml(u.displayName)} (@${escapeHtml(u.username)})</option>`).join('');

      body.innerHTML = `
        <div class="cmd-subpills">
          <button type="button" class="cmd-subpill ${sub === 'gifts' ? 'active' : ''}" data-sub="gifts"><i class="fa-solid fa-gift"></i> كتالوج الهدايا (${gifts.length})</button>
          <button type="button" class="cmd-subpill ${sub === 'frames' ? 'active' : ''}" data-sub="frames"><i class="fa-solid fa-circle-dot"></i> إطارات المتجر (${customFrames.length})</button>
        </div>

        <div class="${sub === 'gifts' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
          <div class="news-composer">
            <strong><i class="fa-solid fa-plus" style="color:#F59E0B;"></i> إضافة هدية جديدة إلى المتجر والهدايا</strong>
            <div class="form-grid-2">
              <input type="text" id="sgGiftName" placeholder="اسم الهدية (مثال: تاج ماسي)" />
              <input type="text" id="sgGiftIcon" placeholder="الإيموجي أو الرمز (مثال: 💎)" value="🎁" />
              <input type="number" id="sgGiftPrice" min="1" value="150" placeholder="السعر بالروبي" />
              <input type="text" id="sgGiftCategory" value="vip" placeholder="الفئة (roses / vip / royal)" />
            </div>
            <div class="inline-row">
              <input type="text" id="sgGiftImg" placeholder="رابط صورة الهدية (اختياري)" style="flex:1" />
              <button type="button" id="sgAddGiftBtn" class="btn-primary btn-sm"><i class="fa-solid fa-plus"></i> إضافة هدية</button>
            </div>
          </div>
          <div class="news-feed-list">
            ${gifts.map((g, idx) => `
              <div class="adm-store-gift-row">
                <div style="display:flex;align-items:center;gap:8px;min-width:140px;">
                  <span style="font-size:20px;">${escapeHtml(g.icon || '🎁')}</span>
                  <div>
                    <strong>${escapeHtml(g.name)}</strong>
                    <div class="muted" style="font-size:11px;">${escapeHtml(g.category || 'general')} • ${escapeHtml(g.id)}</div>
                  </div>
                </div>
                <div class="inline-row" style="flex-wrap:wrap;">
                  <input type="text" class="sg-row-name" data-idx="${idx}" value="${escapeHtml(g.name)}" style="width:120px;" />
                  <input type="number" class="sg-row-price" data-idx="${idx}" value="${Number(g.price || 50)}" min="1" style="width:90px;" />
                  <button type="button" class="btn-danger btn-xs sg-del-gift-btn" data-idx="${idx}">حذف</button>
                </div>
              </div>
            `).join('') || '<div class="muted">لا توجد هدايا حالياً.</div>'}
          </div>
          <button type="button" id="sgSaveGiftsCatalogBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ كتالوج الهدايا للجميع</button>
        </div>

        <div class="${sub === 'frames' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
          <div class="news-composer">
            <strong><i class="fa-solid fa-wand-sparkles" style="color:#F59E0B;"></i> إضافة إطار صورة ملكي مخصص للمتجر والملفات</strong>
            <div class="form-grid-2">
              <input type="text" id="sfLabel" placeholder="اسم الإطار" />
              <select id="sfFrameMode">
                <option value="paid">مدفوع بالروبي</option>
                <option value="free">مجاني للأعضاء</option>
              </select>
              <input type="number" id="sfPrice" min="0" value="300" placeholder="السعر بالروبي" />
              <select id="sfDuration">
                <option value="permanent">دائم</option>
                <option value="monthly">شهري (30 يوماً)</option>
              </select>
              <input type="text" id="sfImgUrl" placeholder="رابط صورة الإطار (PNG / SVG / GIF / WebP حتى 5MB) أو ارفع من الجوال" style="grid-column:1 / -1;" />
            </div>
            <div class="inline-row" style="flex-wrap:wrap;gap:8px;align-items:center;">
              <img id="sfFramePreviewImg" src="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E" class="hidden" style="width:42px;height:42px;object-fit:contain;border-radius:50%;border:1px solid rgba(251,191,36,0.45);background:rgba(15,23,42,0.8);" alt="" />
              <label for="sfImgFile" class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-mobile-screen-button"></i> رفع إطار من الجوال (حتى 5MB)</label>
              <input type="file" id="sfImgFile" accept="image/png,image/svg+xml,image/gif,image/webp,image/*" style="display:none;" />
              <span id="sfFileNameLbl" class="muted" style="font-size:11px;"></span>
              <button type="button" id="sfAddFrameBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ الإطار 💾</button>
            </div>
          </div>

          <div class="news-composer">
            <strong><i class="fa-solid fa-gift"></i> منح إطار لعضو مجاناً من المالك</strong>
            <div class="inline-row" style="flex-wrap:wrap;">
              <select id="sfGrantUserSel" style="flex:1;min-width:150px;">${userOpts}</select>
              <select id="sfGrantFrameSel" style="flex:1;min-width:150px;">${allFrames.map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.label)} (${f.isFree || Number(f.price || 0) === 0 ? 'مجاني' : `${Number(f.price || 0)} 💎`})</option>`).join('')}</select>
              <select id="sfGrantDurationSel"><option value="permanent">دائم</option><option value="monthly">شهري</option></select>
              <button type="button" id="sfGrantBtn" class="btn-primary btn-xs">منح الإطار</button>
            </div>
          </div>

          <div class="news-feed-list">
            ${customFrames.map((f) => `
              <div class="admin-list-card">
                <div style="display:flex;align-items:center;gap:8px;">
                  ${f.imageUrl ? `<img src="${escapeHtml(f.imageUrl)}" loading="lazy" decoding="async" style="width:36px;height:36px;object-fit:contain;border-radius:8px;" alt="" />` : ''}
                  <div><strong>${escapeHtml(f.label)}</strong><div class="muted">${f.isFree || Number(f.price || 0) === 0 ? '✨ مجاني للأعضاء' : `💎 ${Number(f.price || 0)} روبي`} • ${f.durationType === 'monthly' ? 'شهري' : 'دائم'}</div></div>
                </div>
                <button type="button" class="btn-danger btn-xs sf-del-frame-btn" data-fid="${escapeHtml(f.id)}">حذف</button>
              </div>
            `).join('') || '<div class="muted">لم تتم إضافة إطارات مخصصة بعد.</div>'}
          </div>
        </div>
      `;

      body.querySelectorAll('.cmd-subpill').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), store_gifts: b.dataset.sub };
          renderStoreGiftsTab(body, ov, suite, isOwner);
        });
      });

      const syncGiftsRows = () => {
        body.querySelectorAll('.sg-row-name').forEach((inp) => {
          const i = Number(inp.dataset.idx);
          if (gifts[i]) gifts[i].name = inp.value.trim() || gifts[i].name;
        });
        body.querySelectorAll('.sg-row-price').forEach((inp) => {
          const i = Number(inp.dataset.idx);
          if (gifts[i]) gifts[i].price = Math.max(1, Number(inp.value) || 50);
        });
      };

      $('sgAddGiftBtn')?.addEventListener('click', () => {
        syncGiftsRows();
        const name = ($('sgGiftName')?.value || '').trim();
        if (!name) return showToast('أدخل اسم الهدية أولاً.', true);
        gifts.push({
          id: `gift_${Date.now().toString(36)}`,
          name,
          icon: ($('sgGiftIcon')?.value || '🎁').trim(),
          price: Math.max(1, Number($('sgGiftPrice')?.value) || 100),
          category: ($('sgGiftCategory')?.value || 'vip').trim(),
          imageUrl: ($('sgGiftImg')?.value || '').trim(),
          animation: 'sparkle'
        });
        renderStoreGiftsTab(body, ov, suite, isOwner);
      });

      body.querySelectorAll('.sg-del-gift-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncGiftsRows();
          const idx = Number(btn.dataset.idx);
          if (gifts.length <= 1) return showToast('يجب بقاء هدية واحدة على الأقل.', true);
          gifts.splice(idx, 1);
          renderStoreGiftsTab(body, ov, suite, isOwner);
        });
      });

      $('sgSaveGiftsCatalogBtn')?.addEventListener('click', async () => {
        syncGiftsRows();
        try {
          await api('/api/admin/gifts', { method: 'PUT', body: { gifts } });
          showToast('تم حفظ وتحديث كتالوج الهدايا بنجاح!');
          state.giftsDraft = null;
          refreshPanel('store_gifts', null, 'gifts');
        } catch (err) { showToast(err.message, true); }
      });

      $('sfFrameMode')?.addEventListener('change', () => {
        const isFree = $('sfFrameMode')?.value === 'free';
        if ($('sfPrice')) {
          $('sfPrice').classList.toggle('hidden', isFree);
          if (isFree) $('sfPrice').value = '0';
          else if (Number($('sfPrice').value) === 0) $('sfPrice').value = '300';
        }
      });

      let pendingFrameProcessed = null;
      let sfPreviewObjUrl = '';
      const revokeSfPreview = () => {
        if (sfPreviewObjUrl) {
          try { URL.revokeObjectURL(sfPreviewObjUrl); } catch { /* ignore */ }
          sfPreviewObjUrl = '';
        }
      };

      $('sfImgFile')?.addEventListener('change', async (e) => {
        const f = e.target.files?.[0];
        const prev = $('sfFramePreviewImg');
        const lbl = $('sfFileNameLbl');
        pendingFrameProcessed = null;
        revokeSfPreview();
        if (!f) {
          if (lbl) lbl.textContent = '';
          if (prev) prev.classList.add('hidden');
          return;
        }
        try {
          if (lbl) lbl.textContent = 'جاري تجهيز الإطار...';
          const processed = await processAdminMediaFile(f, 'frame');
          pendingFrameProcessed = processed;
          const kb = Math.max(1, Math.round((processed.file.size || 0) / 1024));
          if (lbl) lbl.textContent = `${f.name} (${kb}KB)`;
          if (prev) {
            sfPreviewObjUrl = URL.createObjectURL(processed.file);
            prev.src = sfPreviewObjUrl;
            prev.classList.remove('hidden');
          }
        } catch (err) {
          if (lbl) lbl.textContent = '';
          if (prev) prev.classList.add('hidden');
          e.target.value = '';
          showToast(err.message || 'تعذر تجهيز صورة الإطار.', true);
        }
      });

      $('sfAddFrameBtn')?.addEventListener('click', async () => {
        const saveFrameBtn = $('sfAddFrameBtn');
        const prevBtnHtml = saveFrameBtn ? saveFrameBtn.innerHTML : '';
        if (saveFrameBtn) {
          saveFrameBtn.disabled = true;
          saveFrameBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري حفظ الإطار...';
        }
        try {
          const labelVal = String($('sfLabel')?.value || '').trim();
          if (labelVal.length < 2) {
            return showToast('أدخل اسم الإطار (حرفان على الأقل).', true);
          }
          let imageUrl = ($('sfImgUrl')?.value || '').trim();
          const rawFile = $('sfImgFile')?.files?.[0];
          if (pendingFrameProcessed?.file || rawFile) {
            const uploadTarget = pendingFrameProcessed?.dataUrl
              ? pendingFrameProcessed
              : await processAdminMediaFile(rawFile, 'frame');
            const up = await api('/api/upload/frame', {
              method: 'POST',
              timeoutMs: 0,
              body: { imageData: uploadTarget.dataUrl, fileName: uploadTarget.fileName || 'frame.png' }
            });
            imageUrl = up.url;
          }
          if (!imageUrl) {
            return showToast('اختر صورة الإطار من استوديو الجوال أو أدخل رابطاً أولاً.', true);
          }
          const isFree = $('sfFrameMode')?.value === 'free';
          const res = await api('/api/admin/store/frames', {
            method: 'POST',
            timeoutMs: 0,
            body: {
              label: labelVal,
              isFree,
              price: isFree ? 0 : (Number($('sfPrice')?.value) || 0),
              durationType: $('sfDuration')?.value || 'permanent',
              imageUrl
            }
          });
          if (Array.isArray(res?.framesCatalog)) {
            if (state.shopItems) state.shopItems.frames = res.framesCatalog;
            if (state.adminOverview) {
              state.adminOverview.framesCatalog = res.framesCatalog;
              state.adminOverview.customFrames = res.framesCatalog.filter((x) => x.isCustom);
            }
            if (typeof rawCtx.onFramesCatalog === 'function') {
              rawCtx.onFramesCatalog(res.framesCatalog);
            }
          }
          pendingFrameProcessed = null;
          revokeSfPreview();
          if ($('sfImgFile')) $('sfImgFile').value = '';
          showToast('تم الحفظ ✓ — تم حفظ الإطار وتطبيقه في المتجر بنجاح!');
          refreshPanel('store_gifts', null, 'frames');
        } catch (err) {
          showToast(err.message || 'تعذر حفظ الإطار.', true);
        } finally {
          if (saveFrameBtn && document.body.contains(saveFrameBtn)) {
            saveFrameBtn.disabled = false;
            saveFrameBtn.innerHTML = prevBtnHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ الإطار 💾';
          }
        }
      });

      body.querySelectorAll('.sf-del-frame-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api(`/api/admin/store/frames/${encodeURIComponent(btn.dataset.fid)}`, { method: 'DELETE' });
            showToast('تم حذف الإطار.');
            refreshPanel('store_gifts', null, 'frames');
          } catch (err) { showToast(err.message, true); }
        });
      });

      $('sfGrantBtn')?.addEventListener('click', async () => {
        try {
          await api('/api/admin/store/grant', {
            method: 'POST',
            body: {
              userId: Number($('sfGrantUserSel').value),
              frameId: $('sfGrantFrameSel').value,
              durationType: $('sfGrantDurationSel').value
            }
          });
          showToast('تم منح الإطار للعضو بنجاح!');
          refreshPanel('store_gifts', null, 'frames');
        } catch (err) { showToast(err.message, true); }
      });
    }

    function renderQuizBotTab(body, ov, suite, isOwner, refreshTabOverride = null) {
      const canBot = isOwner || hasPerm('manage_bot');
      if (!canBot) {
        body.innerHTML = '<div class="form-error">إدارة بوت المسابقات وبنك الأسئلة غير متاحة لرتبتك.</div>';
        return;
      }
      const qs = suite?.quizSettings || ov?.botConfig?.quizSettings || {};
      const activeQuizRooms = Array.isArray(suite?.activeQuizRooms)
        ? suite.activeQuizRooms
        : (Array.isArray(ov?.botConfig?.activeQuizRooms) ? ov.botConfig.activeQuizRooms : []);
      const customQuestions = Array.isArray(qs.quiz_custom_questions) ? qs.quiz_custom_questions : [];
      const editQ = state.editingQuizQuestionId ? customQuestions.find((x) => x.id === state.editingQuizQuestionId) : null;
      const roomsList = ov.rooms || state.rooms || [];
      const preferredRoomId = activeQuizRooms[0] || qs.quiz_bot_room_id || 'competitions';
      const selectedRoomId = state.selectedQuizRoomId && roomsList.some((r) => r.id === state.selectedQuizRoomId)
        ? state.selectedQuizRoomId
        : (roomsList.some((r) => r.id === preferredRoomId) ? preferredRoomId : (roomsList[0]?.id || 'competitions'));
      state.selectedQuizRoomId = selectedRoomId;
      const roomOpts = roomsList.map((r) => `<option value="${escapeHtml(r.id)}" ${r.id === selectedRoomId ? 'selected' : ''}>${escapeHtml(r.name)}${activeQuizRooms.includes(r.id) ? ' (نشط 🟢)' : ''}</option>`).join('');
      const targetRefreshTab = refreshTabOverride || (isOwner ? 'quiz_bot' : 'bot_manager');
      const targetRefreshSub = targetRefreshTab === 'bot_manager' ? 'quiz' : null;

      const curUnit = qs.quiz_interval_unit === 'min' ? 'min' : 'sec';
      const curIntervalVal = Number(qs.quiz_interval_value) || (curUnit === 'min' ? Math.max(1, Math.round((Number(qs.quiz_interval_sec) || 60) / 60)) : (Number(qs.quiz_interval_sec) || 25));
      const curHintUnit = qs.quiz_hint_unit === 'min' ? 'min' : 'sec';
      const curHintVal = Number(qs.quiz_hint_value) || (curHintUnit === 'min' ? Math.max(1, Math.round((Number(qs.quiz_hint_sec) || 60) / 60)) : (Number(qs.quiz_hint_sec) || 12));
      const curCardSize = ['small', 'medium', 'large'].includes(String(qs.quiz_card_size || '')) ? String(qs.quiz_card_size) : 'medium';
      const isSelectedRoomActive = activeQuizRooms.includes(selectedRoomId);
      const isBotActiveNow = activeQuizRooms.length > 0;
      const activeRoomName = activeQuizRooms.length
        ? (roomsList.find((r) => r.id === activeQuizRooms[0])?.name || activeQuizRooms[0])
        : '';
      const currentExchangeRate = Math.max(1, Math.floor(Number(
        (typeof rawCtx.getQuizExchangeRate === 'function' ? rawCtx.getQuizExchangeRate() : state.quizExchangeRate) || 10
      ) || 10));

      body.innerHTML = `
        <div class="owner-suite-section">
          <h4><i class="fa-solid fa-robot" style="color:#F59E0B;"></i> إعدادات بوت المسابقات الذكي (${qs.builtinCount || 32} سؤال مدمج + ${customQuestions.length} سؤال مخصص)</h4>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
            <label class="switch-label" style="margin:0;"><input type="checkbox" id="qbEnabledChk" ${isBotActiveNow ? 'checked' : ''} /><span>تفعيل بوت المسابقات (ينفذ فوراً عند التغيير)</span></label>
            <span id="qbLiveStatusPill" style="font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:999px;background:${isBotActiveNow ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.14)'};color:${isBotActiveNow ? '#34d399' : '#fca5a5'};border:1px solid ${isBotActiveNow ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.35)'};">
              ${isBotActiveNow ? `🟢 نشط الآن في: ${escapeHtml(activeRoomName)}` : '🔴 متوقف حالياً'}
            </span>
          </div>
          <div class="form-grid-2">
            <div>
              <label class="muted">الفاصل بين الأسئلة (ثواني / دقائق)</label>
              <div class="inline-row" style="gap:6px;">
                <input type="number" id="qbIntervalVal" min="${curUnit === 'min' ? 1 : 5}" max="${curUnit === 'min' ? 60 : 3600}" value="${curIntervalVal}" style="flex:1;" />
                <select id="qbIntervalUnit" style="width:auto;min-width:88px;">
                  <option value="sec" ${curUnit === 'sec' ? 'selected' : ''}>ثانية</option>
                  <option value="min" ${curUnit === 'min' ? 'selected' : ''}>دقيقة</option>
                </select>
              </div>
            </div>
            <div>
              <label class="muted">زمن التلميح التلقائي (ثواني / دقائق)</label>
              <div class="inline-row" style="gap:6px;">
                <input type="number" id="qbHintVal" min="${curHintUnit === 'min' ? 1 : 3}" max="${curHintUnit === 'min' ? 30 : 1800}" value="${curHintVal}" style="flex:1;" />
                <select id="qbHintUnit" style="width:auto;min-width:88px;">
                  <option value="sec" ${curHintUnit === 'sec' ? 'selected' : ''}>ثانية</option>
                  <option value="min" ${curHintUnit === 'min' ? 'selected' : ''}>دقيقة</option>
                </select>
              </div>
            </div>
            <div><label class="muted">جائزة الروبي الأساسية (💎)</label><input type="number" id="qbRewardCoins" min="10" max="5000" value="${Number(qs.quiz_reward_coins) || 100}" /></div>
            <div>
              <label class="muted">لون رسالة البوت (5 خيارات ألوان)</label>
              <select id="qbMsgStyle">
                <option value="royal_gold" ${(!qs.quiz_msg_style || qs.quiz_msg_style === 'royal_gold' || qs.quiz_msg_style === 'royal') ? 'selected' : ''}>1. ذهبي ملكي فاخر</option>
                <option value="cyber_blue" ${qs.quiz_msg_style === 'cyber_blue' ? 'selected' : ''}>2. أزرق سايبر متوهج</option>
                <option value="emerald_neon" ${qs.quiz_msg_style === 'emerald_neon' ? 'selected' : ''}>3. أخضر زمردي نيون</option>
                <option value="crimson_fire" ${qs.quiz_msg_style === 'crimson_fire' ? 'selected' : ''}>4. أحمر قرمزي ناري</option>
                <option value="glass_modern" ${(qs.quiz_msg_style === 'glass_modern' || qs.quiz_msg_style === 'glass' || qs.quiz_msg_style === 'classic' || qs.quiz_msg_style === 'classic_compact') ? 'selected' : ''}>5. سماوي زجاجي حديث</option>
              </select>
            </div>
            <div>
              <label class="muted">حجم بطاقة السؤال في الدردشة</label>
              <select id="qbCardSize">
                <option value="small" ${curCardSize === 'small' ? 'selected' : ''}>صغير (مدمج)</option>
                <option value="medium" ${curCardSize === 'medium' ? 'selected' : ''}>متوسط (افتراضي)</option>
                <option value="large" ${curCardSize === 'large' ? 'selected' : ''}>كبير (بارز)</option>
              </select>
            </div>
          </div>
          <div id="qbTimingSummaryHint" class="muted" style="font-size:11.5px;margin-top:6px;"></div>
          <div class="inline-row" style="gap:8px;flex-wrap:wrap;margin-top:6px;">
            <button type="button" id="qbSaveSettingsBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ وتطبيق التوقيت والإعدادات في الغرف</button>
          </div>
        </div>
        <div class="owner-suite-section" style="margin-top:10px;">
          <h4><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> معدل تحويل نقاط المسابقة إلى روبي (💎)</h4>
          <div class="form-grid-2" style="align-items:end;">
            <div>
              <label class="muted" for="qbExchangeRateInput">كم نقطة مسابقة تساوي 1 روبي؟ (الافتراضي: 10)</label>
              <input type="number" id="qbExchangeRateInput" min="1" step="1" value="${escapeHtml(String(currentExchangeRate))}" placeholder="10" />
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <button type="button" id="qbSaveExchangeRateBtn" class="btn-primary btn-sm">
                <i class="fa-solid fa-floppy-disk"></i> حفظ معدل التحويل في Firebase
              </button>
            </div>
          </div>
          <div id="qbExchangeRateHint" class="muted" style="font-size:11.5px;margin-top:6px;">
            المعدل الحالي: كل <strong>${currentExchangeRate}</strong> نقطة مسابقة تساوي <strong>1 روبي 💎</strong> (إذا تُركت فارغة أو 0 يتم اعتماد 10/1 تلقائياً لمنع القسمة على صفر).
          </div>
        </div>
        <div class="owner-suite-section" style="margin-top:10px;">
          <h4><i class="fa-solid fa-power-off"></i> تشغيل / نقل / إيقاف البوت في الغرف <span id="ownerQuizRoomActiveTag" style="color:#34d399;font-size:11.5px;${isSelectedRoomActive ? '' : 'display:none;'}">(الغرفة المختارة نشطة)</span></h4>
          <div class="inline-row" style="flex-wrap:wrap;gap:8px;">
            <select id="ownerQuizRoomSel" style="flex:1">${roomOpts}</select>
            <button
              type="button"
              id="ownerQuizSaveMoveBtn"
              class="btn-primary btn-xs"
              style="min-height:40px;padding:6px 12px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#111827;font-weight:900;border:1px solid #fbbf24;"
            >
              💾 حفظ ونقل البوت
            </button>
            <button
              type="button"
              id="ownerQuizToggleBtn"
              data-active="${isBotActiveNow ? '1' : '0'}"
              class="${isBotActiveNow ? 'btn-danger' : 'btn-primary'} btn-xs"
              style="${isBotActiveNow ? 'background:linear-gradient(135deg,#dc2626,#b91c1c);color:#ffffff;border:1px solid #ef4444;' : 'background:linear-gradient(135deg,#16a34a,#15803d);color:#ffffff;border:1px solid #22c55e;'}"
            >
              <i class="fa-solid ${isBotActiveNow ? 'fa-stop' : 'fa-play'}"></i> ${isBotActiveNow ? 'إيقاف البوت' : 'تشغيل البوت'}
            </button>
            <button
              type="button"
              id="ownerQuizTransferBtn"
              class="btn-primary btn-xs${isBotActiveNow && !isSelectedRoomActive ? '' : ' hidden'}"
              style="background:linear-gradient(135deg,#16a34a,#15803d);color:#ffffff;border:1px solid #22c55e;"
            >
              <i class="fa-solid fa-right-left"></i> نقل وتشغيل للغرفة
            </button>
          </div>
        </div>
        <div class="owner-suite-section" style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h4><i class="fa-solid fa-circle-question"></i> ${editQ ? 'تعديل سؤال مخصص' : 'إضافة سؤال جديد إلى بنك الأسئلة'}</h4>
            ${editQ ? '<button type="button" id="qbCancelEditBtn" class="btn-secondary btn-xs">إلغاء</button>' : ''}
          </div>
          <div class="form-grid-2">
            <div><label class="muted">التصنيف</label><input type="text" id="qbQCategory" value="${escapeHtml(editQ?.category || 'عام')}" placeholder="مثال: جغرافيا، تاريخ، ألغاز" /></div>
            <div><label class="muted">الإجابة الظاهرة</label><input type="text" id="qbQDisplayAns" value="${escapeHtml(editQ?.displayAnswer || '')}" placeholder="الإجابة الرسمية" /></div>
          </div>
          <input type="text" id="qbQText" value="${escapeHtml(editQ?.q || '')}" placeholder="نص السؤال" />
          <input type="text" id="qbQAnswers" value="${escapeHtml((editQ?.a || []).join('، '))}" placeholder="الإجابات المقبولة مفصولة بفاصلة" />
          <button type="button" id="qbSaveQuestionBtn" class="btn-primary btn-sm">
            <i class="fa-solid ${editQ ? 'fa-check' : 'fa-plus'}"></i> ${editQ ? 'حفظ تعديل السؤال' : 'إضافة السؤال للبنك'}
          </button>
        </div>
        <div class="news-feed-list" style="margin-top:10px;">
          <h4 class="sub-heading">الأسئلة المخصصة المضافة (${customQuestions.length})</h4>
          ${customQuestions.length ? customQuestions.map((cq) => `
            <div class="quiz-q-card admin-list-card">
              <div style="min-width:0;flex:1;">
                <div><span class="lvl-pill-mini">${escapeHtml(cq.category || 'عام')}</span> <strong>${escapeHtml(cq.q)}</strong></div>
                <div class="muted">الإجابة: ${escapeHtml(cq.displayAnswer)} (${escapeHtml((cq.a || []).join(' • '))})</div>
              </div>
              <div class="inline-row">
                <button type="button" class="btn-secondary btn-xs qb-edit-q-btn" data-qid="${escapeHtml(cq.id)}">تعديل</button>
                <button type="button" class="btn-danger btn-xs qb-del-q-btn" data-qid="${escapeHtml(cq.id)}">حذف</button>
              </div>
            </div>
          `).join('') : '<div class="muted">لم تتم إضافة أسئلة مخصصة بعد.</div>'}
        </div>
      `;

      const collectQuizSettingsFromForm = () => {
        const unit = $('qbIntervalUnit')?.value === 'min' ? 'min' : 'sec';
        const rawVal = Number($('qbIntervalVal')?.value) || (unit === 'min' ? 1 : 25);
        const clampedVal = unit === 'min'
          ? Math.max(1, Math.min(60, Math.round(rawVal)))
          : Math.max(5, Math.min(3600, Math.round(rawVal)));
        const intervalSec = unit === 'min' ? clampedVal * 60 : clampedVal;

        const hintUnit = $('qbHintUnit')?.value === 'min' ? 'min' : 'sec';
        const rawHintVal = Number($('qbHintVal')?.value) || (hintUnit === 'min' ? 1 : 12);
        const clampedHintVal = hintUnit === 'min'
          ? Math.max(1, Math.min(30, Math.round(rawHintVal)))
          : Math.max(3, Math.min(1800, Math.round(rawHintVal)));
        const hintSec = hintUnit === 'min' ? clampedHintVal * 60 : clampedHintVal;

        const rewardCoins = Math.max(10, Math.min(5000, Math.round(Number($('qbRewardCoins')?.value) || 100)));
        const msgStyle = $('qbMsgStyle')?.value || 'royal_gold';
        const cardSize = $('qbCardSize')?.value || 'medium';
        const roomId = $('ownerQuizRoomSel')?.value || 'competitions';
        const enabledChecked = Boolean($('qbEnabledChk')?.checked);
        return {
          enabled: enabledChecked,
          intervalValue: clampedVal,
          intervalUnit: unit,
          intervalSec,
          hintValue: clampedHintVal,
          hintUnit,
          hintSec,
          rewardCoins,
          msgStyle,
          cardSize,
          roomId
        };
      };

      const renderTimingSummaryHint = () => {
        const el = $('qbTimingSummaryHint');
        if (!el) return;
        const cfg = collectQuizSettingsFromForm();
        const intLbl = cfg.intervalUnit === 'min' ? `${cfg.intervalValue} دقيقة (${cfg.intervalSec} ثانية)` : `${cfg.intervalSec} ثانية`;
        const effHintSec = Math.min(Math.max(3, cfg.intervalSec - 2), cfg.hintSec);
        const hintLbl = cfg.hintUnit === 'min' ? `${cfg.hintValue} دقيقة (${cfg.hintSec} ثانية)` : `${cfg.hintSec} ثانية`;
        const warnTxt = cfg.hintSec >= cfg.intervalSec
          ? ` — <span style="color:#fbbf24;font-weight:700;">تنبيه: زمن التلميح أكبر من وقت السؤال، وسيتم إرساله تلقائياً بعد ${effHintSec} ثانية قبل انتهاء السؤال</span>`
          : '';
        el.innerHTML = `⏱️ الفاصل المضبوط: <strong>${intLbl}</strong> • 💡 التلميح بعد: <strong>${hintLbl}</strong>${warnTxt}`;
      };
      renderTimingSummaryHint();

      let quizSaveInFlight = false;
      const applyQuizChangeImmediately = async ({
        liveVisualOnly = false,
        overrideEnabled = null,
        overrideStartNow = null,
        skipRefresh = false,
        btnEl = null,
        toastMsg = 'تم تنفيذ وتطبيق الإعداد فوراً ✅'
      } = {}) => {
        if (quizSaveInFlight) return null;
        quizSaveInFlight = true;
        const prevBtnHtml = btnEl ? btnEl.innerHTML : '';
        if (btnEl) {
          btnEl.disabled = true;
          btnEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري التطبيق...';
        }
        try {
          const cfg = collectQuizSettingsFromForm();
          const effEnabled = overrideEnabled !== null ? Boolean(overrideEnabled) : cfg.enabled;
          const effStartNow = overrideStartNow !== null ? Boolean(overrideStartNow) : (effEnabled && activeQuizRooms.length === 0);
          const payload = {
            action: 'quiz_save_settings',
            enabled: effEnabled,
            intervalValue: cfg.intervalValue,
            intervalUnit: cfg.intervalUnit,
            intervalSec: cfg.intervalSec,
            hintValue: cfg.hintValue,
            hintUnit: cfg.hintUnit,
            hintSec: cfg.hintSec,
            rewardCoins: cfg.rewardCoins,
            msgStyle: cfg.msgStyle,
            cardSize: cfg.cardSize,
            roomId: cfg.roomId,
            startNow: effStartNow,
            liveVisualOnly
          };
          if (skipRefresh) {
            const endpoint = isOwner ? '/api/owner/action' : '/api/admin/bot/action';
            const res = await api(endpoint, { method: 'POST', body: payload });
            if (res?.settings) {
              if (typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
              if (suite?.quizSettings) {
                suite.quizSettings.quiz_msg_style = res.settings.quiz_msg_style || payload.msgStyle;
                suite.quizSettings.quiz_card_size = res.settings.quiz_card_size || payload.cardSize;
              }
              if (ov?.botConfig?.quizSettings) {
                ov.botConfig.quizSettings.quiz_msg_style = res.settings.quiz_msg_style || payload.msgStyle;
                ov.botConfig.quizSettings.quiz_card_size = res.settings.quiz_card_size || payload.cardSize;
              }
            }
            if (toastMsg) showToast(toastMsg);
            return res;
          }
          return await runBotCmdAction(payload, toastMsg, targetRefreshTab, targetRefreshSub);
        } catch (err) {
          showToast(err.message, true);
          return null;
        } finally {
          quizSaveInFlight = false;
          if (btnEl && document.body.contains(btnEl)) {
            btnEl.disabled = false;
            btnEl.innerHTML = prevBtnHtml;
          }
        }
      };

      let liveActiveQuizRooms = [...activeQuizRooms];
      const syncQuizToggleUiFromState = (nextActiveRooms = liveActiveQuizRooms) => {
        liveActiveQuizRooms = Array.isArray(nextActiveRooms) ? [...nextActiveRooms] : [];
        const isActive = liveActiveQuizRooms.length > 0;
        const curRoomId = $('ownerQuizRoomSel')?.value || state.selectedQuizRoomId || selectedRoomId;
        const selIsActive = liveActiveQuizRooms.includes(curRoomId);
        const toggleBtn = $('ownerQuizToggleBtn');
        if (toggleBtn) {
          toggleBtn.dataset.active = isActive ? '1' : '0';
          toggleBtn.className = `${isActive ? 'btn-danger' : 'btn-primary'} btn-xs`;
          if (isActive) {
            toggleBtn.style.background = 'linear-gradient(135deg,#dc2626,#b91c1c)';
            toggleBtn.style.color = '#ffffff';
            toggleBtn.style.border = '1px solid #ef4444';
            toggleBtn.innerHTML = '<i class="fa-solid fa-stop"></i> إيقاف البوت';
          } else {
            toggleBtn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
            toggleBtn.style.color = '#ffffff';
            toggleBtn.style.border = '1px solid #22c55e';
            toggleBtn.innerHTML = '<i class="fa-solid fa-play"></i> تشغيل البوت';
          }
        }
        const transferBtn = $('ownerQuizTransferBtn');
        if (transferBtn) {
          transferBtn.classList.toggle('hidden', !(isActive && !selIsActive));
        }
        const activeTag = $('ownerQuizRoomActiveTag');
        if (activeTag) {
          activeTag.style.display = selIsActive ? '' : 'none';
        }
        const chk = $('qbEnabledChk');
        if (chk) chk.checked = isActive;
        const pill = $('qbLiveStatusPill');
        if (pill) {
          const activeName = isActive
            ? (roomsList.find((r) => r.id === liveActiveQuizRooms[0])?.name || liveActiveQuizRooms[0])
            : '';
          pill.style.background = isActive ? 'rgba(16,185,129,0.16)' : 'rgba(239,68,68,0.14)';
          pill.style.color = isActive ? '#34d399' : '#fca5a5';
          pill.style.border = `1px solid ${isActive ? 'rgba(16,185,129,0.4)' : 'rgba(239,68,68,0.35)'}`;
          pill.textContent = isActive ? `🟢 نشط الآن في: ${activeName}` : '🔴 متوقف حالياً';
        }
      };

      $('ownerQuizRoomSel')?.addEventListener('change', () => {
        state.selectedQuizRoomId = $('ownerQuizRoomSel').value || 'competitions';
        syncQuizToggleUiFromState(liveActiveQuizRooms);
      });

      $('qbEnabledChk')?.addEventListener('change', () => {
        const on = Boolean($('qbEnabledChk')?.checked);
        applyQuizChangeImmediately({
          overrideEnabled: on,
          overrideStartNow: on,
          toastMsg: on ? 'تم تشغيل وتفعيل بوت المسابقات فوراً! 🟢' : 'تم إيقاف بوت المسابقات فوراً! 🛑'
        });
      });

      $('qbIntervalUnit')?.addEventListener('change', () => {
        const unit = $('qbIntervalUnit').value === 'min' ? 'min' : 'sec';
        const valInput = $('qbIntervalVal');
        if (valInput) {
          const curNum = Math.max(1, Math.round(Number(valInput.value) || 25));
          if (unit === 'min') {
            valInput.min = '1';
            valInput.max = '60';
            valInput.value = String(curNum >= 60 ? Math.max(1, Math.min(60, Math.round(curNum / 60))) : 1);
          } else {
            valInput.min = '5';
            valInput.max = '3600';
            valInput.value = String(curNum <= 60 ? Math.max(5, Math.min(3600, curNum * 60)) : Math.max(5, Math.min(3600, curNum)));
          }
        }
        renderTimingSummaryHint();
      });

      $('qbHintUnit')?.addEventListener('change', () => {
        const unit = $('qbHintUnit').value === 'min' ? 'min' : 'sec';
        const valInput = $('qbHintVal');
        if (valInput) {
          const curNum = Math.max(1, Math.round(Number(valInput.value) || 12));
          if (unit === 'min') {
            valInput.min = '1';
            valInput.max = '30';
            valInput.value = String(curNum >= 60 ? Math.max(1, Math.min(30, Math.round(curNum / 60))) : 1);
          } else {
            valInput.min = '3';
            valInput.max = '1800';
            valInput.value = String(curNum <= 30 ? Math.max(3, Math.min(1800, curNum * 60)) : Math.max(3, Math.min(1800, curNum)));
          }
        }
        renderTimingSummaryHint();
      });

      ['qbIntervalVal', 'qbHintVal'].forEach((inpId) => {
        $(inpId)?.addEventListener('input', renderTimingSummaryHint);
        $(inpId)?.addEventListener('change', renderTimingSummaryHint);
      });

      $('qbMsgStyle')?.addEventListener('change', () => {
        applyQuizChangeImmediately({ liveVisualOnly: true, skipRefresh: true, toastMsg: 'تم تغيير لون رسالة البوت وتطبيقه فوراً 🎨' });
      });

      $('qbCardSize')?.addEventListener('change', () => {
        applyQuizChangeImmediately({ liveVisualOnly: true, skipRefresh: true, toastMsg: 'تم تغيير حجم بطاقة السؤال وتطبيقه فوراً 📐' });
      });

      $('qbSaveSettingsBtn')?.addEventListener('click', () => {
        const cfg = collectQuizSettingsFromForm();
        applyQuizChangeImmediately({
          overrideEnabled: cfg.enabled,
          overrideStartNow: cfg.enabled && activeQuizRooms.length === 0 ? true : false,
          btnEl: $('qbSaveSettingsBtn'),
          toastMsg: cfg.enabled
            ? 'تم حفظ الإعدادات وتطبيق التغييرات في الغرف فوراً!'
            : 'تم حفظ إعدادات البوت وإيقافه.'
        });
      });

      const updateExchangeHint = (rawVal) => {
        const hintEl = $('qbExchangeRateHint');
        if (!hintEl) return;
        const safe = Math.max(1, Math.floor(Number(rawVal) || 10));
        hintEl.innerHTML = `المعدل الحالي: كل <strong>${safe}</strong> نقطة مسابقة تساوي <strong>1 روبي 💎</strong> (القيمة الآمنة المطبقة: ${safe}).`;
      };

      $('qbExchangeRateInput')?.addEventListener('input', (e) => {
        updateExchangeHint(e.target?.value);
      });

      if (typeof rawCtx.loadQuizExchangeRateFromFirebase === 'function') {
        rawCtx.loadQuizExchangeRateFromFirebase()
          .then((loadedRate) => {
            const inp = $('qbExchangeRateInput');
            if (inp && document.activeElement !== inp) {
              const safe = Math.max(1, Math.floor(Number(loadedRate) || 10));
              inp.value = String(safe);
              updateExchangeHint(safe);
            }
          })
          .catch(() => {});
      }

      $('qbSaveExchangeRateBtn')?.addEventListener('click', async () => {
        const btn = $('qbSaveExchangeRateBtn');
        const inp = $('qbExchangeRateInput');
        if (!btn) return;
        const rawVal = inp ? inp.value : 10;
        const safeRate = Math.max(1, Math.floor(Number(rawVal) || 10));
        const prevHtml = btn.innerHTML;
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        try {
          let savedRate = safeRate;
          if (typeof rawCtx.saveQuizExchangeRateToFirebase === 'function') {
            savedRate = await rawCtx.saveQuizExchangeRateToFirebase(safeRate);
          }
          state.quizExchangeRate = savedRate;
          if (inp) inp.value = String(savedRate);
          updateExchangeHint(savedRate);
          showToast(`تم حفظ معدل التحويل (${savedRate} نقطة = 1 روبي) في قاعدة البيانات Firebase!`);
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ معدل التحويل في قاعدة البيانات.', true);
        } finally {
          if (document.body.contains(btn)) {
            btn.disabled = false;
            btn.innerHTML = prevHtml;
          }
        }
      });

      $('ownerQuizToggleBtn')?.addEventListener('click', async () => {
        if (quizSaveInFlight) return;
        quizSaveInFlight = true;
        const btn = $('ownerQuizToggleBtn');
        if (btn) btn.disabled = true;
        try {
          const currentlyActive = liveActiveQuizRooms.length > 0;
          const cfg = collectQuizSettingsFromForm();
          state.selectedQuizRoomId = cfg.roomId;
          const payload = currentlyActive
            ? {
                action: 'quiz_bot',
                roomId: liveActiveQuizRooms[0] || cfg.roomId,
                enabled: false
              }
            : {
                action: 'quiz_bot',
                roomId: cfg.roomId,
                enabled: true,
                intervalValue: cfg.intervalValue,
                intervalUnit: cfg.intervalUnit,
                intervalSec: cfg.intervalSec,
                hintValue: cfg.hintValue,
                hintUnit: cfg.hintUnit,
                hintSec: cfg.hintSec,
                rewardCoins: cfg.rewardCoins,
                msgStyle: cfg.msgStyle,
                cardSize: cfg.cardSize
              };
          const okText = currentlyActive
            ? 'تم إيقاف بوت المسابقات في الغرفة فوراً.'
            : 'تم تشغيل بوت المسابقات في الغرفة فوراً بالإعدادات الحالية!';
          const res = await runBotCmdAction(payload, okText, targetRefreshTab, targetRefreshSub);
          if (res && Array.isArray(res.activeQuizRooms)) {
            syncQuizToggleUiFromState(res.activeQuizRooms);
          } else if (res && typeof res.active === 'boolean') {
            syncQuizToggleUiFromState(res.active ? [cfg.roomId] : []);
          }
        } finally {
          quizSaveInFlight = false;
          if (btn && document.body.contains(btn)) btn.disabled = false;
        }
      });

      $('ownerQuizSaveMoveBtn')?.addEventListener('click', async () => {
        if (quizSaveInFlight) return;
        quizSaveInFlight = true;
        const btn = $('ownerQuizSaveMoveBtn');
        const prevHtml = btn ? btn.innerHTML : '';
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري النقل...';
        }
        try {
          const cfg = collectQuizSettingsFromForm();
          const chosenRoomObj = roomsList.find((r) => r.id === cfg.roomId);
          const chosenRoomName = chosenRoomObj?.name || cfg.roomId;
          state.selectedQuizRoomId = cfg.roomId;
          const res = await runBotCmdAction({
            action: 'quiz_save_and_move',
            roomId: cfg.roomId,
            enabled: true,
            intervalValue: cfg.intervalValue,
            intervalUnit: cfg.intervalUnit,
            intervalSec: cfg.intervalSec,
            hintValue: cfg.hintValue,
            hintUnit: cfg.hintUnit,
            hintSec: cfg.hintSec,
            rewardCoins: cfg.rewardCoins,
            msgStyle: cfg.msgStyle,
            cardSize: cfg.cardSize
          }, `تم حفظ الإعدادات ونقل بوت المسابقات إلى غرفة «${chosenRoomName}» بنجاح!`, targetRefreshTab, targetRefreshSub);
          if (res && Array.isArray(res.activeQuizRooms)) {
            syncQuizToggleUiFromState(res.activeQuizRooms);
          } else {
            syncQuizToggleUiFromState([cfg.roomId]);
          }
        } finally {
          quizSaveInFlight = false;
          if (btn && document.body.contains(btn)) {
            btn.disabled = false;
            btn.innerHTML = prevHtml || '💾 حفظ ونقل البوت';
          }
        }
      });

      $('ownerQuizTransferBtn')?.addEventListener('click', async () => {
        if (quizSaveInFlight) return;
        quizSaveInFlight = true;
        const btn = $('ownerQuizTransferBtn');
        if (btn) btn.disabled = true;
        try {
          const cfg = collectQuizSettingsFromForm();
          state.selectedQuizRoomId = cfg.roomId;
          const res = await runBotCmdAction({
            action: 'quiz_bot',
            roomId: cfg.roomId,
            enabled: true,
            intervalValue: cfg.intervalValue,
            intervalUnit: cfg.intervalUnit,
            intervalSec: cfg.intervalSec,
            hintValue: cfg.hintValue,
            hintUnit: cfg.hintUnit,
            hintSec: cfg.hintSec,
            rewardCoins: cfg.rewardCoins,
            msgStyle: cfg.msgStyle,
            cardSize: cfg.cardSize
          }, 'تم نقل وتشغيل بوت المسابقات في الغرفة المختارة فوراً!', targetRefreshTab, targetRefreshSub);
          if (res && Array.isArray(res.activeQuizRooms)) {
            syncQuizToggleUiFromState(res.activeQuizRooms);
          }
        } finally {
          quizSaveInFlight = false;
          if (btn && document.body.contains(btn)) btn.disabled = false;
        }
      });

      $('qbCancelEditBtn')?.addEventListener('click', () => {
        state.editingQuizQuestionId = null;
        renderQuizBotTab(body, ov, suite, isOwner, refreshTabOverride);
      });
      $('qbSaveQuestionBtn')?.addEventListener('click', () => {
        const q = ($('qbQText')?.value || '').trim();
        const displayAnswer = ($('qbQDisplayAns')?.value || '').trim();
        const category = ($('qbQCategory')?.value || 'عام').trim();
        const rawAns = ($('qbQAnswers')?.value || '').split(/[\n,،]+/).map((s) => s.trim()).filter(Boolean);
        const answers = rawAns.length ? rawAns : (displayAnswer ? [displayAnswer] : []);
        if (editQ) {
          state.editingQuizQuestionId = null;
          runBotCmdAction({ action: 'quiz_update_question', questionId: editQ.id, category, q, answers, displayAnswer }, 'تم تحديث السؤال بنجاح!', targetRefreshTab, targetRefreshSub);
        } else {
          runBotCmdAction({ action: 'quiz_add_question', category, q, answers, displayAnswer }, 'تمت إضافة السؤال إلى بنك المسابقات!', targetRefreshTab, targetRefreshSub);
        }
      });
      body.querySelectorAll('.qb-edit-q-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.editingQuizQuestionId = b.dataset.qid;
          renderQuizBotTab(body, ov, suite, isOwner, refreshTabOverride);
        });
      });
      body.querySelectorAll('.qb-del-q-btn').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.editingQuizQuestionId === b.dataset.qid) state.editingQuizQuestionId = null;
          runBotCmdAction({ action: 'quiz_delete_question', questionId: b.dataset.qid }, 'تم حذف السؤال.', targetRefreshTab, targetRefreshSub);
        });
      });
    }

    function renderLevelsTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">إدارة نظام المستويات مخصصة لصاحب الموقع الأساسي فقط.</div>';
        return;
      }

      body.innerHTML = `
        <div class="adm-section-card" style="padding:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h3 style="margin:0;color:#FCD34D;"><i class="fa-solid fa-layer-group"></i> نظام المستويات والتحكم الكامل</h3>
            <button type="button" class="btn-secondary btn-xs" id="lvlAdmRefreshBtn"><i class="fa-solid fa-rotate"></i> تحديث</button>
          </div>
          <div id="lvlAdmContentHost" style="font-size:13px;color:#CBD5E1;">جاري تحميل بيانات المستويات...</div>
        </div>
      `;

      const host = body.querySelector('#lvlAdmContentHost');
      const loadAndPaint = async () => {
        if (!host) return;
        try {
          const data = await api('/api/admin/levels/state');
          const boost = data?.boost || { active: false, multiplier: 1, remainingMs: 0 };
          const topUsers = Array.isArray(data?.topUsers) ? data.topUsers : [];
          const remMins = boost.active ? Math.max(1, Math.ceil((Number(boost.remainingMs) || 0) / 60000)) : 0;

          const statusHtml = boost.active
            ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(16,185,129,0.16);border:1px solid rgba(16,185,129,0.45);color:#6EE7B7;font-weight:800;margin-bottom:12px;">
                 🚀 فعالية المضاعفة نشطة الآن: <strong>×${Number(boost.multiplier) || 1}</strong> لكل رسالة صالحة — المتبقي حوالي <strong>${remMins} دقيقة</strong>.
               </div>`
            : `<div style="padding:10px 12px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.28);color:#CBD5E1;font-weight:700;margin-bottom:12px;">
                 الوضع الحالي طبيعي: <strong>1 نقرة</strong> لكل رسالة صالحة (فاصل حماية 2 ثانية بين الرسائل).
               </div>`;

          const memberOptsHtml = topUsers
            .map((u) => `<option value="${escapeHtml(u.name || u.username || '')}"></option>`)
            .join('');

          const topRowsHtml = topUsers.length
            ? topUsers.slice(0, 12).map((u, idx) => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 10px;border-radius:8px;background:rgba(15,23,42,0.5);border:1px solid rgba(148,163,184,0.18);margin-top:6px;">
                  <div style="min-width:0;display:flex;align-items:center;gap:8px;">
                    <strong style="color:#F59E0B;">${idx + 1}.</strong>
                    <span style="color:#F8FAFC;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(u.name || u.username || '')}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                    <span style="background:#0f0f0f;color:#fff;border:1.5px solid #fff;border-radius:6px;padding:1px 8px;font-size:11px;font-weight:800;">${Number(u.chatLevel) || 1}</span>
                    <span style="font-size:11px;color:#94A3B8;">${Number(u.levelClicks) || 0} نقرة</span>
                  </div>
                </div>
              `).join('')
            : '<div class="muted">لا توجد بيانات مستويات بعد.</div>';

          host.innerHTML = `
            ${statusHtml}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;">
              <div style="padding:12px;border-radius:12px;background:rgba(30,41,59,0.75);border:1px solid rgba(251,191,36,0.35);">
                <h4 style="margin:0 0 8px;color:#FDE68A;"><i class="fa-solid fa-bolt"></i> فعالية مضاعفة سرعة المستويات المؤقتة</h4>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;">
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#E2E8F0;">
                    <span>مقدار الزيادة لكل رسالة (×)</span>
                    <input type="number" id="lvlBoostMultInput" class="adm-input" min="2" max="100" value="${boost.active ? Number(boost.multiplier) : 10}" />
                  </label>
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#E2E8F0;">
                    <span>المدة بالدقائق</span>
                    <input type="number" id="lvlBoostMinsInput" class="adm-input" min="1" max="1440" value="30" />
                  </label>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn-primary btn-sm" id="lvlBoostStartBtn" style="min-height:42px;flex:1 1 auto;">🚀 تفعيل المضاعفة</button>
                  <button type="button" class="btn-danger btn-sm" id="lvlBoostStopBtn" style="min-height:42px;flex:0 0 auto;">⏹️ إيقاف فوري</button>
                </div>
              </div>

              <div style="padding:12px;border-radius:12px;background:rgba(30,41,59,0.75);border:1px solid rgba(96,165,250,0.35);">
                <h4 style="margin:0 0 8px;color:#93C5FD;"><i class="fa-solid fa-user-pen"></i> تعيين / تعديل مستوى عضو محدد</h4>
                <datalist id="lvlMembersDatalist">${memberOptsHtml}</datalist>
                <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:10px;">
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#E2E8F0;">
                    <span>اسم العضو المسجل</span>
                    <input type="text" id="lvlSetUserNameInput" class="adm-input" list="lvlMembersDatalist" placeholder="اكتب اسم العضو..." />
                  </label>
                  <label style="display:flex;flex-direction:column;gap:4px;font-size:12px;color:#E2E8F0;">
                    <span>رقم المستوى المطلوب</span>
                    <input type="number" id="lvlSetUserValueInput" class="adm-input" min="1" max="1000000" value="1" />
                  </label>
                </div>
                <button type="button" class="btn-primary btn-sm" id="lvlSetUserSaveBtn" style="min-height:42px;width:100%;">💾 تحديث مستوى العضو</button>
              </div>
            </div>

            <div style="margin-top:14px;padding:12px;border-radius:12px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.22);">
              <h4 style="margin:0 0 6px;color:#F8FAFC;"><i class="fa-solid fa-ranking-star" style="color:#F59E0B;"></i> أعلى الأعضاء مستوى (ترتيب قائمة الكبار)</h4>
              <div style="font-size:11.5px;color:#94A3B8;margin-bottom:6px;">
                المعادلة: من 1-29 نقرة واحدة، ومن 30-39 (20 نقرة)، ومن 40-49 (30 نقرة)، ومن 50-59 (40 نقرة)، وهكذا مفتوحة إلى ما لا نهاية.
              </div>
              ${topRowsHtml}
            </div>
          `;

          host.querySelector('#lvlBoostStartBtn')?.addEventListener('click', async () => {
            const mult = Math.max(2, Math.min(100, Number(host.querySelector('#lvlBoostMultInput')?.value) || 10));
            const mins = Math.max(1, Math.min(1440, Number(host.querySelector('#lvlBoostMinsInput')?.value) || 30));
            try {
              const r = await api('/api/admin/levels/boost', {
                method: 'POST',
                body: { multiplier: mult, durationMins: mins }
              });
              showToast(`تم تفعيل مضاعفة المستويات ×${r?.boost?.multiplier || mult} لمدة ${r?.boost?.durationMins || mins} دقيقة بنجاح!`);
              loadAndPaint();
            } catch (err) {
              showToast(err?.message || 'تعذر تفعيل المضاعفة.', true);
            }
          });

          host.querySelector('#lvlBoostStopBtn')?.addEventListener('click', async () => {
            try {
              await api('/api/admin/levels/boost/stop', { method: 'POST' });
              showToast('تم إيقاف فعالية المضاعفة والعودة للوضع الطبيعي (1 نقرة لكل رسالة).');
              loadAndPaint();
            } catch (err) {
              showToast(err?.message || 'تعذر إيقاف الفعالية.', true);
            }
          });

          host.querySelector('#lvlSetUserSaveBtn')?.addEventListener('click', async () => {
            const targetName = String(host.querySelector('#lvlSetUserNameInput')?.value || '').trim();
            const levelVal = Math.max(1, Math.floor(Number(host.querySelector('#lvlSetUserValueInput')?.value) || 0));
            if (!targetName || !levelVal) {
              showToast('يرجى إدخال اسم العضو ورقم المستوى المطلوب.', true);
              return;
            }
            try {
              const r = await api('/api/admin/levels/set-user', {
                method: 'POST',
                body: { targetName, level: levelVal }
              });
              showToast(`تم تحديث مستوى «${r?.user?.name || targetName}» إلى (${r?.user?.chatLevel || levelVal}) وتصفير عدّاد نقراته بنجاح!`);
              loadAndPaint();
            } catch (err) {
              showToast(err?.message || 'تعذر تحديث مستوى العضو.', true);
            }
          });
        } catch (err) {
          host.innerHTML = `<div class="form-error">${escapeHtml(err?.message || 'تعذر تحميل بيانات المستويات.')}</div>`;
        }
      };

      body.querySelector('#lvlAdmRefreshBtn')?.addEventListener('click', loadAndPaint);
      loadAndPaint();
    }

    function renderConfessionChairTab(body, ov, suite, isOwner) {
      if (!isOwner && !hasPerm('manage_rooms')) {
        body.innerHTML = '<div class="form-error">إدارة كرسي الاعتراف متاحة للمالك والإدارة المخوّلة فقط.</div>';
        return;
      }

      body.innerHTML = `
        <div class="adm-section-card" style="padding:14px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <h3 style="margin:0;color:#FCD34D;"><i class="fa-solid fa-chair"></i> إدارة كرسي الاعتراف</h3>
            <button type="button" class="btn-secondary btn-xs" id="ccAdmRefreshBtn"><i class="fa-solid fa-rotate"></i> تحديث البيانات</button>
          </div>
          <div id="ccAdmContentHost" style="font-size:13px;color:#CBD5E1;">جاري تحميل بيانات كرسي الاعتراف...</div>
        </div>
      `;

      const host = body.querySelector('#ccAdmContentHost');
      const loadAndPaint = async (preferredRoomId = '') => {
        if (!host) return;
        try {
          const data = await api('/api/admin/confession-chair');
          const cfg = data?.config || { rewardRuby: 50, targetQuestions: 5 };
          const rooms = Array.isArray(data?.rooms) ? data.rooms : [];
          const onlineByRoom = (data?.onlineByRoom && typeof data.onlineByRoom === 'object') ? data.onlineByRoom : {};
          const activeChairs = Array.isArray(data?.activeChairs) ? data.activeChairs : [];

          const selRoomId = (preferredRoomId && rooms.some((r) => r.id === preferredRoomId))
            ? preferredRoomId
            : (rooms[0]?.id || '');

          const buildMemberOptions = (rid) => {
            const members = Array.isArray(onlineByRoom[rid]) ? onlineByRoom[rid] : [];
            if (!members.length) return '<option value="">— لا يوجد أعضاء متصلون في هذه الغرفة —</option>';
            return members.map((m) => (
              `<option value="${escapeHtml(m.key)}">${escapeHtml(m.name)}${m.rankLabel ? ` (${escapeHtml(m.rankLabel)})` : ''}</option>`
            )).join('');
          };

          const activeHtml = activeChairs.length
            ? activeChairs.map((ch) => {
                const qs = Array.isArray(ch.questions) ? ch.questions : [];
                const qListHtml = qs.length
                  ? qs.map((q) => `
                      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;padding:8px;border-radius:10px;background:rgba(15,23,42,0.55);border:1px solid rgba(251,191,36,0.22);margin-top:6px;">
                        <div style="min-width:0;flex:1 1 auto;">
                          <div style="font-size:11.5px;color:#FCD34D;font-weight:800;">${escapeHtml(q.askerName || 'عضو')}</div>
                          <div style="font-size:12.5px;color:#F8FAFC;word-break:break-word;margin-top:2px;">${escapeHtml(q.text || '')}</div>
                        </div>
                        <button type="button" class="btn-danger btn-xs cc-adm-del-q" data-room="${escapeHtml(ch.roomId)}" data-qid="${escapeHtml(q.id)}" style="flex:0 0 auto;min-height:36px;">
                          <i class="fa-solid fa-trash"></i> حذف
                        </button>
                      </div>
                    `).join('')
                  : '<div style="font-size:12px;color:#94A3B8;margin-top:6px;">لا توجد أسئلة معلّقة في هذه الجلسة حالياً.</div>';

                return `
                  <div style="padding:12px;border-radius:12px;background:rgba(30,27,75,0.55);border:1px solid rgba(251,191,36,0.45);margin-bottom:10px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <div>
                        <div style="font-weight:900;color:#FEF08A;font-size:13.5px;">
                          <i class="fa-solid fa-chair"></i> ${escapeHtml(ch.guestName || 'ضيف')}
                          <span style="color:#E9D5FF;font-weight:700;font-size:11.5px;">— ${escapeHtml(ch.roomName || ch.roomId)}</span>
                        </div>
                        <div style="font-size:11.5px;color:#E2E8F0;margin-top:3px;">
                          التقدم: <strong>${Number(ch.answeredCount) || 0}/${Number(ch.targetQuestions) || 5}</strong>
                          • المكافأة: <strong>${Number(ch.rewardRuby) || 0} روبي</strong>${ch.rewardClaimed ? ' (تم الصرف)' : ''}
                          • الأسئلة المعلّقة: <strong>${qs.length}</strong>
                        </div>
                      </div>
                      <button type="button" class="btn-danger btn-sm cc-adm-end-btn" data-room="${escapeHtml(ch.roomId)}" style="min-height:40px;">
                        <i class="fa-solid fa-stop"></i> إنهاء الجلسة فوراً
                      </button>
                    </div>
                    <div style="margin-top:10px;border-top:1px solid rgba(255,255,255,0.1);padding-top:8px;">
                      <div style="font-size:12px;font-weight:800;color:#DDD6FE;">الأسئلة الواردة:</div>
                      ${qListHtml}
                    </div>
                  </div>
                `;
              }).join('')
            : '<div style="padding:14px;border-radius:10px;background:rgba(15,23,42,0.45);border:1px dashed rgba(148,163,184,0.35);color:#94A3B8;text-align:center;">لا توجد جلسات كرسي اعتراف نشطة حالياً.</div>';

          host.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:14px;">
              <div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.5);border:1px solid rgba(251,191,36,0.3);">
                <h4 style="margin:0 0 10px;color:#FDE68A;"><i class="fa-solid fa-sliders"></i> إعدادات المكافأة والأسئلة</h4>
                <div class="adm-field" style="margin-bottom:8px;">
                  <label style="display:block;font-size:12px;margin-bottom:4px;">مكافأة الروبي عند الإتمام</label>
                  <input type="number" id="ccAdmRewardInput" min="0" max="100000" value="${Number(cfg.rewardRuby) || 0}" class="adm-input" style="width:100%;" />
                </div>
                <div class="adm-field" style="margin-bottom:10px;">
                  <label style="display:block;font-size:12px;margin-bottom:4px;">عدد الأسئلة المطلوب للإجابة</label>
                  <input type="number" id="ccAdmTargetInput" min="1" max="50" value="${Number(cfg.targetQuestions) || 5}" class="adm-input" style="width:100%;" />
                </div>
                <button type="button" id="ccAdmSaveCfgBtn" class="btn-primary btn-sm" style="width:100%;min-height:40px;">
                  <i class="fa-solid fa-floppy-disk"></i> حفظ الإعدادات
                </button>
              </div>

              <div style="padding:12px;border-radius:12px;background:rgba(15,23,42,0.5);border:1px solid rgba(168,85,247,0.35);">
                <h4 style="margin:0 0 10px;color:#E9D5FF;"><i class="fa-solid fa-user-plus"></i> إجلاس عضو على كرسي الاعتراف</h4>
                <div class="adm-field" style="margin-bottom:8px;">
                  <label style="display:block;font-size:12px;margin-bottom:4px;">اختر الغرفة</label>
                  <select id="ccAdmRoomSelect" class="adm-input" style="width:100%;">
                    ${rooms.map((r) => `<option value="${escapeHtml(r.id)}" ${r.id === selRoomId ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="adm-field" style="margin-bottom:10px;">
                  <label style="display:block;font-size:12px;margin-bottom:4px;">اختر عضواً متصلاً داخل الغرفة</label>
                  <select id="ccAdmMemberSelect" class="adm-input" style="width:100%;">
                    ${buildMemberOptions(selRoomId)}
                  </select>
                </div>
                <button type="button" id="ccAdmSeatBtn" class="btn-primary btn-sm" style="width:100%;min-height:40px;background:linear-gradient(135deg,#f59e0b,#d97706);color:#111827;font-weight:900;">
                  <i class="fa-solid fa-chair"></i> إجلاس على كرسي الاعتراف
                </button>
              </div>
            </div>

            <div>
              <h4 style="margin:0 0 8px;color:#FDE68A;"><i class="fa-solid fa-bolt"></i> الجلسات النشطة والأسئلة الواردة (${activeChairs.length})</h4>
              ${activeHtml}
            </div>
          `;

          const roomSel = host.querySelector('#ccAdmRoomSelect');
          const memSel = host.querySelector('#ccAdmMemberSelect');
          roomSel?.addEventListener('change', () => {
            if (memSel) memSel.innerHTML = buildMemberOptions(roomSel.value);
          });

          host.querySelector('#ccAdmSaveCfgBtn')?.addEventListener('click', async () => {
            const rewardRuby = Math.max(0, Math.min(100000, Math.floor(Number(host.querySelector('#ccAdmRewardInput')?.value) || 0)));
            const targetQuestions = Math.max(1, Math.min(50, Math.floor(Number(host.querySelector('#ccAdmTargetInput')?.value) || 5)));
            try {
              await api('/api/admin/confession-chair/settings', {
                method: 'POST',
                body: { rewardRuby, targetQuestions }
              });
              showToast('تم حفظ إعدادات كرسي الاعتراف بنجاح!');
              await loadAndPaint(roomSel?.value || selRoomId);
            } catch (err) {
              showToast(err.message || 'تعذر حفظ الإعدادات.', true);
            }
          });

          host.querySelector('#ccAdmSeatBtn')?.addEventListener('click', async () => {
            const roomId = roomSel?.value || '';
            const targetKey = memSel?.value || '';
            if (!roomId || !targetKey) {
              showToast('يرجى اختيار غرفة وعضو متصل داخلها أولاً.', true);
              return;
            }
            try {
              await api('/api/admin/confession-chair/seat', {
                method: 'POST',
                body: { roomId, targetKey }
              });
              showToast('تم إجلاس العضو على كرسي الاعتراف!');
              await loadAndPaint(roomId);
            } catch (err) {
              showToast(err.message || 'تعذر إجلاس العضو.', true);
            }
          });

          host.querySelectorAll('.cc-adm-end-btn').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const roomId = btn.dataset.room;
              btn.disabled = true;
              try {
                await api('/api/admin/confession-chair/end', {
                  method: 'POST',
                  body: { roomId }
                });
                showToast('تم إنهاء جلسة كرسي الاعتراف.');
                await loadAndPaint(roomSel?.value || selRoomId);
              } catch (err) {
                showToast(err.message || 'تعذر إنهاء الجلسة.', true);
                if (document.body.contains(btn)) btn.disabled = false;
              }
            });
          });

          host.querySelectorAll('.cc-adm-del-q').forEach((btn) => {
            btn.addEventListener('click', async () => {
              const roomId = btn.dataset.room;
              const questionId = btn.dataset.qid;
              btn.disabled = true;
              try {
                await api('/api/confession-chair/skip', {
                  method: 'POST',
                  body: { roomId, questionId }
                });
                showToast('تم حذف السؤال.');
                await loadAndPaint(roomSel?.value || selRoomId);
              } catch (err) {
                showToast(err.message || 'تعذر حذف السؤال.', true);
                if (document.body.contains(btn)) btn.disabled = false;
              }
            });
          });
        } catch (err) {
          host.innerHTML = `<div class="form-error">${escapeHtml(err.message || 'تعذر تحميل بيانات كرسي الاعتراف.')}</div>`;
        }
      };

      body.querySelector('#ccAdmRefreshBtn')?.addEventListener('click', () => {
        const curSel = body.querySelector('#ccAdmRoomSelect')?.value || '';
        loadAndPaint(curSel);
      });
      loadAndPaint();
    }

    function renderWelcomeBotTab(body, ov, suite, isOwner, refreshTabOverride = null) {
      const canBot = isOwner || hasPerm('manage_bot');
      if (!canBot) {
        body.innerHTML = '<div class="form-error">إدارة بوت النظام (الترحيب والرد الذكي والأعضاء الافتراضيين) غير متاحة لرتبتك.</div>';
        return;
      }
      const wb = suite?.welcomeBotSettings || ov?.botConfig?.welcomeBotSettings || ov?.settings || {};
      const os = ov?.settings || {};
      const targetRefreshTab = refreshTabOverride || (isOwner ? 'welcome_bot' : 'bot_manager');
      const targetRefreshSub = targetRefreshTab === 'bot_manager' ? 'welcome' : null;
      const draft = state.welcomeBotDraft && state.welcomeBotDraft._hydrated
        ? state.welcomeBotDraft
        : {
            _hydrated: true,
            enabled: wb.welcome_bot_enabled !== 0,
            mode: wb.welcome_bot_mode === 'virtual_members' ? 'virtual_members' : 'assistant',
            name: String(wb.welcome_bot_name || 'النظام'),
            avatar: String(wb.welcome_bot_avatar || ''),
            greeting: String(wb.welcome_bot_greeting || 'أهلاً وسهلاً بك يا [الاسم] في [الغرفة]! نورتنا ويسعدنا تواجدك معنا 🌹'),
            geminiKey: isOwner ? String(wb.welcome_bot_gemini_key || '') : '',
            initialGeminiKey: isOwner ? String(wb.welcome_bot_gemini_key || '') : '',
            hasGeminiKey: Boolean(wb.welcome_bot_has_gemini_key || os.welcome_bot_has_gemini_key),
            envKeyConfigured: Boolean(wb.welcome_bot_env_key_configured || os.welcome_bot_env_key_configured),
            clearGeminiKey: false,
            color: String(wb.welcome_bot_color || 'royal_gold'),
            welcomePosition: String(wb.welcome_position || os.welcome_position || 'chat'),
            welcomeTextColor: String(wb.welcome_text_color || os.welcome_text_color || '#fef3c7'),
            welcomeBgColor: String(wb.welcome_bg_color || os.welcome_bg_color || '#0f2342'),
            welcomeFontSize: String(wb.welcome_font_size || os.welcome_font_size || 'medium'),
            welcomeBorderStyle: String(wb.welcome_border_style || os.welcome_border_style || 'gold'),
            virtualMembers: Array.isArray(wb.virtual_members_list) ? wb.virtual_members_list.map((v) => ({
              id: String(v.id || `vm_${Math.random().toString(36).slice(2, 7)}`),
              name: String(v.name || '').trim(),
              avatarUrl: String(v.avatarUrl || ''),
              role: String(v.role || 'member')
            })) : []
          };
      state.welcomeBotDraft = draft;

      const colorOptions = [
        { key: 'royal_gold', label: 'ذهبي ملكي', swatch: '#f59e0b' },
        { key: 'sky_blue', label: 'أزرق سماوي', swatch: '#38bdf8' },
        { key: 'emerald_green', label: 'أخضر زمردي', swatch: '#10b981' },
        { key: 'ruby_red', label: 'أحمر ياقوتي', swatch: '#f43f5e' },
        { key: 'royal_purple', label: 'بنفسجي', swatch: '#a855f7' }
      ];
      const vmRoleOptions = [
        { key: 'member', label: 'عضو' },
        { key: 'bronze_member', label: 'عضو برونزي' },
        { key: 'silver_member', label: 'عضو فضي' },
        { key: 'gold_member', label: 'عضو ذهبي' },
        { key: 'royal_member', label: 'عضو ملكي' },
        { key: 'vip', label: 'VIP' }
      ];

      body.innerHTML = `
        <div class="owner-suite-section">
          <h4><i class="fa-solid fa-wand-magic-sparkles" style="color:#F59E0B;"></i> إعدادات بوت النظام (الترحيب والتفاعل والرد الذكي)</h4>
          <label class="switch-label"><input type="checkbox" id="wbEnabledChk" ${draft.enabled ? 'checked' : ''} /><span>تفعيل بوت النظام (الترحيب والرد الذكي في الغرف)</span></label>
          <div class="form-grid-2" style="margin-top:8px;">
            <div>
              <label class="muted">وضع التشغيل</label>
              <select id="wbModeSelect">
                <option value="assistant" ${draft.mode === 'assistant' ? 'selected' : ''}>بوت النظام (يرحب ويجيب عند المنشن)</option>
                <option value="virtual_members" ${draft.mode === 'virtual_members' ? 'selected' : ''}>أعضاء افتراضيين متفاعلين (في قائمة المتواجدين)</option>
              </select>
            </div>
            <div>
              <label class="muted">اسم البوت الموحّد (الترحيب والتفاعل والرد الذكي)</label>
              <input type="text" id="wbNameInput" value="${escapeHtml(draft.name)}" placeholder="النظام" maxlength="40" />
            </div>
          </div>
          <div style="margin-top:10px;">
            <label class="muted">صورة البوت الرئيسي</label>
            <div class="inline-row" style="gap:8px;align-items:center;flex-wrap:wrap;">
              <img id="wbMainAvatarPreview" src="${escapeHtml(draft.avatar || 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E')}" alt="صورة البوت" class="wbot-avatar-preview ${draft.avatar ? '' : 'hidden'}" />
              <input type="text" id="wbAvatarInput" value="${escapeHtml(draft.avatar)}" placeholder="رابط الصورة..." style="flex:1;min-width:160px;" />
              <label class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-upload"></i> رفع صورة<input type="file" id="wbAvatarFile" accept="image/*" style="display:none;" /></label>
              ${draft.avatar ? '<button type="button" id="wbClearAvatarBtn" class="btn-danger btn-xs">إزالة</button>' : ''}
            </div>
          </div>
          <div style="margin-top:10px;">
            <label class="muted">رسالة الترحيب المخصصة ([الاسم] و [الغرفة])</label>
            <textarea id="wbGreetingInput" rows="2" maxlength="300">${escapeHtml(draft.greeting)}</textarea>
          </div>
          ${isOwner ? (() => {
            const gemStatus = wb.lastGeminiStatus || state.lastGeminiTestResult || null;
            const gemErrHtml = gemStatus && gemStatus.ok === false && gemStatus.error
              ? `<div id="wbGeminiStatusBox" style="margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.45);color:#fecaca;font-size:12px;line-height:1.5;">
                  <strong>⚠️ فشل آخر اتصال بـ Google Gemini:</strong> ${escapeHtml(gemStatus.error)}
                </div>`
              : (gemStatus && gemStatus.ok === true
                ? `<div id="wbGeminiStatusBox" style="margin-top:6px;padding:7px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.38);color:#a7f3d0;font-size:12px;line-height:1.5;">
                    <strong>✅ متصل بنجاح عبر ${escapeHtml(gemStatus.model || 'gemini-3.5-flash-lite')}</strong>${gemStatus.reply ? ` — معاينة: ${escapeHtml(gemStatus.reply)}` : ''}
                  </div>`
                : '<div id="wbGeminiStatusBox" style="margin-top:6px;font-size:11.5px;color:#94a3b8;">اضغط "اختبار Gemini" للتحقق من استجابة نموذجي <strong>gemini-3.5-flash-lite</strong> و<strong>gemini-3.8-flash</strong> مباشرة.</div>');
            const badgeHtml = draft.hasGeminiKey
              ? (gemStatus && gemStatus.ok === false && gemStatus.error
                ? '<span style="color:#f87171;font-weight:800;margin-right:6px;">⚠ المفتاح محفوظ لكن الاتصال فشل</span>'
                : `<span style="color:#10b981;font-weight:800;margin-right:6px;">✓ مفتاح Gemini محفوظ ${draft.envKeyConfigured && !draft.geminiKey ? '(من الخادم)' : ''}</span>`)
              : '<span style="color:#fbbf24;font-weight:700;margin-right:6px;">! لم يُحفظ مفتاح Gemini بعد (يعمل البديل الحر مؤقتاً)</span>';
            return `
            <div style="margin-top:10px;">
              <label class="muted">
                مفتاح Gemini API (نماذج <strong>gemini-3.5-flash-lite</strong> / <strong>gemini-3.8-flash</strong>)
                ${badgeHtml}
              </label>
              <div class="inline-row" style="gap:6px;flex-wrap:wrap;">
                <input type="password" id="wbGeminiKeyInput" value="${escapeHtml(draft.geminiKey)}" placeholder="${draft.hasGeminiKey && !draft.geminiKey ? 'المفتاح محفوظ (اتركه كما هو للحفاظ عليه أو أدخل مفتاحاً جديداً)...' : 'AIzaSy...'}" autocomplete="off" style="flex:1;min-width:170px;" />
                <button type="button" id="wbToggleKeyVisBtn" class="btn-secondary btn-xs" title="إظهار/إخفاء المفتاح"><i class="fa-solid fa-eye"></i></button>
                <button type="button" id="wbTestGeminiBtn" class="btn-primary btn-xs"><i class="fa-solid fa-plug-circle-check"></i> اختبار Gemini</button>
                ${draft.hasGeminiKey && !draft.envKeyConfigured ? '<button type="button" id="wbClearKeyBtn" class="btn-danger btn-xs" title="مسح المفتاح المحفوظ">إزالة المفتاح</button>' : ''}
              </div>
              ${gemErrHtml}
            </div>
            <div style="margin-top:12px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.45);border:1px solid rgba(245,158,11,0.28);">
              <strong style="display:block;margin-bottom:8px;color:#fbbf24;"><i class="fa-solid fa-paint-roller"></i> مكان وشكل رسالة الترحيب داخل الغرف</strong>
              <div class="form-grid-2">
                <div>
                  <label class="muted">مكان الظهور</label>
                  <select id="wbWelcomePositionSel">
                    <option value="chat" ${draft.welcomePosition === 'chat' ? 'selected' : ''}>💬 رسالة ترحيبية داخل محادثة الغرفة</option>
                    <option value="top" ${draft.welcomePosition === 'top' ? 'selected' : ''}>📌 شريط ثابت في أعلى الغرفة</option>
                    <option value="bottom" ${draft.welcomePosition === 'bottom' ? 'selected' : ''}>⬇️ شريط ثابت في أسفل الغرفة فوق مربع الكتابة</option>
                  </select>
                </div>
                <div>
                  <label class="muted">نمط الإطار</label>
                  <select id="wbWelcomeBorderSel">
                    <option value="normal" ${draft.welcomeBorderStyle === 'normal' ? 'selected' : ''}>إطار عادي</option>
                    <option value="gold" ${draft.welcomeBorderStyle === 'gold' ? 'selected' : ''}>إطار ذهبي ملكي</option>
                    <option value="animated" ${draft.welcomeBorderStyle === 'animated' ? 'selected' : ''}>إطار متحرك مضيء</option>
                  </select>
                </div>
                <div>
                  <label class="muted">حجم الخط</label>
                  <select id="wbWelcomeFontSizeSel">
                    <option value="small" ${draft.welcomeFontSize === 'small' ? 'selected' : ''}>صغير</option>
                    <option value="medium" ${draft.welcomeFontSize === 'medium' ? 'selected' : ''}>متوسط</option>
                    <option value="large" ${draft.welcomeFontSize === 'large' ? 'selected' : ''}>كبير</option>
                  </select>
                </div>
                <div class="form-grid-2">
                  <div><label class="muted">لون النص</label><input type="color" id="wbWelcomeTextColor" value="${escapeHtml(draft.welcomeTextColor || '#fef3c7')}" /></div>
                  <div><label class="muted">لون الخلفية</label><input type="color" id="wbWelcomeBgColor" value="${escapeHtml(draft.welcomeBgColor || '#0f2342')}" /></div>
                </div>
              </div>
            </div>
            `;
          })() : ''}
          <div style="margin-top:12px;">
            <label class="muted">لون بطاقة بوت النظام:</label>
            <div class="wbot-color-grid" id="wbColorGrid">
              ${colorOptions.map((c) => `
                <button type="button" class="wbot-color-pill ${draft.color === c.key ? 'active' : ''}" data-wb-color="${c.key}">
                  <span class="wbot-swatch" style="background:${c.swatch};"></span>
                  <span>${c.label}</span>
                </button>
              `).join('')}
            </div>
          </div>
        </div>
        <div class="owner-suite-section" style="margin-top:12px;">
          <h4><i class="fa-solid fa-users" style="color:#38bdf8;"></i> الأعضاء الافتراضيين المتفاعلين (${draft.virtualMembers.length}/25)</h4>
          <div class="form-grid-2">
            <div><label class="muted">اسم العضو الافتراضي</label><input type="text" id="wbNewVmName" placeholder="مثال: سارة، فهد..." maxlength="36" /></div>
            <div><label class="muted">الرتبة</label><select id="wbNewVmRole">${vmRoleOptions.map((r) => `<option value="${r.key}">${r.label}</option>`).join('')}</select></div>
          </div>
          <div class="inline-row" style="gap:8px;margin-top:6px;flex-wrap:wrap;">
            <input type="text" id="wbNewVmAvatar" placeholder="رابط الصورة الشخصية" style="flex:1;min-width:150px;" />
            <label class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-camera"></i> رفع صورة<input type="file" id="wbNewVmFile" accept="image/*" style="display:none;" /></label>
            <button type="button" id="wbAddVmBtn" class="btn-primary btn-xs"><i class="fa-solid fa-plus"></i> إضافة عضو افتراضي</button>
          </div>
          <div class="news-feed-list" style="margin-top:10px;">
            ${draft.virtualMembers.length ? draft.virtualMembers.map((vm, idx) => `
              <div class="admin-list-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  ${vm.avatarUrl ? `<img src="${escapeHtml(vm.avatarUrl)}" loading="lazy" decoding="async" alt="${escapeHtml(vm.name)}" class="wbot-avatar-preview" />` : `<span class="wbot-avatar-fallback">${escapeHtml((vm.name || 'ع').slice(0, 1))}</span>`}
                  <div style="min-width:0;"><strong>${escapeHtml(vm.name)}</strong><div class="muted" style="font-size:11.5px;">${escapeHtml(vmRoleOptions.find((x) => x.key === vm.role)?.label || vm.role)}</div></div>
                </div>
                <button type="button" class="btn-danger btn-xs wb-del-vm-btn" data-vm-idx="${idx}"><i class="fa-solid fa-trash"></i> حذف</button>
              </div>
            `).join('') : '<div class="muted">لا يوجد أعضاء افتراضيين حالياً.</div>'}
          </div>
        </div>
        <div style="margin-top:14px;display:flex;justify-content:flex-end;">
          <button type="button" id="wbSaveAllBtn" class="btn-primary"><i class="fa-solid fa-floppy-disk"></i> حفظ وتطبيق إعدادات بوت النظام</button>
        </div>
      `;

      const syncInputsIntoDraft = () => {
        draft.enabled = Boolean($('wbEnabledChk')?.checked);
        draft.mode = $('wbModeSelect')?.value === 'virtual_members' ? 'virtual_members' : 'assistant';
        draft.name = String($('wbNameInput')?.value || '').trim();
        draft.avatar = String($('wbAvatarInput')?.value || '').trim();
        draft.greeting = String($('wbGreetingInput')?.value || '').trim();
        if (isOwner) {
          if ($('wbGeminiKeyInput')) draft.geminiKey = String($('wbGeminiKeyInput').value || '').trim();
          if ($('wbWelcomePositionSel')) draft.welcomePosition = $('wbWelcomePositionSel').value || 'chat';
          if ($('wbWelcomeBorderSel')) draft.welcomeBorderStyle = $('wbWelcomeBorderSel').value || 'gold';
          if ($('wbWelcomeFontSizeSel')) draft.welcomeFontSize = $('wbWelcomeFontSizeSel').value || 'medium';
          if ($('wbWelcomeTextColor')) draft.welcomeTextColor = $('wbWelcomeTextColor').value || '#fef3c7';
          if ($('wbWelcomeBgColor')) draft.welcomeBgColor = $('wbWelcomeBgColor').value || '#0f2342';
        }
      };
      const uploadBotAvatarFile = async (file) => {
        if (!file) return null;
        const processed = await processAdminMediaFile(file, 'bot_avatar');
        const up = await api('/api/upload/bot-avatar', {
          method: 'POST',
          timeoutMs: 0,
          body: { imageData: processed.dataUrl, fileName: processed.fileName || 'bot-avatar.png' }
        });
        return up.url || null;
      };
      $('wbToggleKeyVisBtn')?.addEventListener('click', () => {
        const inp = $('wbGeminiKeyInput');
        if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
      });
      $('wbClearKeyBtn')?.addEventListener('click', () => {
        syncInputsIntoDraft();
        draft.geminiKey = '';
        draft.initialGeminiKey = '__FORCE_CLEAR__';
        draft.clearGeminiKey = true;
        draft.hasGeminiKey = false;
        if ($('wbGeminiKeyInput')) $('wbGeminiKeyInput').value = '';
        renderWelcomeBotTab(body, ov, suite, isOwner, refreshTabOverride);
        showToast('تم تجهيز مسح المفتاح — اضغط "حفظ وتطبيق" لتأكيد الحذف.');
      });
      $('wbTestGeminiBtn')?.addEventListener('click', async () => {
        syncInputsIntoDraft();
        const btn = $('wbTestGeminiBtn');
        const statusBox = $('wbGeminiStatusBox');
        const enteredKey = String(draft.geminiKey || '').replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '');
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الاختبار...';
        }
        try {
          const res = await api('/api/owner/action', {
            method: 'POST',
            body: {
              action: 'welcome_bot_test_gemini',
              ...(enteredKey ? { welcome_bot_gemini_key: enteredKey } : {})
            }
          });
          const statusObj = res?.lastGeminiStatus || (res?.ok
            ? { ok: true, model: res?.model || 'gemini-3.5-flash-lite', reply: res?.reply || '' }
            : { ok: false, model: res?.model || 'gemini-3.5-flash-lite', error: res?.error || 'فشل الاتصال' });
          if (res?.reply) statusObj.reply = res.reply;
          state.lastGeminiTestResult = statusObj;
          if (state.ownerSuite?.welcomeBotSettings) {
            state.ownerSuite.welcomeBotSettings.lastGeminiStatus = statusObj;
          }
          if (res?.ok) {
            if (statusBox) {
              statusBox.style.cssText = 'margin-top:6px;padding:7px 10px;border-radius:8px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.38);color:#a7f3d0;font-size:12px;line-height:1.5;';
              statusBox.innerHTML = `<strong>✅ متصل بنجاح عبر ${escapeHtml(res.model || 'gemini-3.5-flash-lite')}</strong> — رد تجريبي: ${escapeHtml(res.reply || '')}`;
            }
            showToast(`تم الاتصال بـ ${res.model || 'gemini-3.5-flash-lite'} بنجاح!`);
          } else {
            const errTxt = res?.error || 'تعذر الاتصال بـ Google Gemini API';
            if (statusBox) {
              statusBox.style.cssText = 'margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.45);color:#fecaca;font-size:12px;line-height:1.5;';
              statusBox.innerHTML = `<strong>⚠️ فشل اتصال Google Gemini:</strong> ${escapeHtml(errTxt)}`;
            }
            showToast(`فشل Gemini: ${errTxt}`, true);
          }
        } catch (err) {
          if (statusBox) {
            statusBox.style.cssText = 'margin-top:6px;padding:8px 10px;border-radius:8px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.45);color:#fecaca;font-size:12px;line-height:1.5;';
            statusBox.innerHTML = `<strong>⚠️ خطأ الاختبار:</strong> ${escapeHtml(err.message)}`;
          }
          showToast(err.message, true);
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-plug-circle-check"></i> اختبار Gemini';
          }
        }
      });
      $('wbAvatarFile')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          syncInputsIntoDraft();
          const url = await uploadBotAvatarFile(file);
          if (url) { draft.avatar = url; renderWelcomeBotTab(body, ov, suite, isOwner, refreshTabOverride); showToast('تم رفع صورة البوت!'); }
        } catch (err) { showToast(err.message, true); }
        finally { e.target.value = ''; }
      });
      $('wbClearAvatarBtn')?.addEventListener('click', () => {
        syncInputsIntoDraft();
        draft.avatar = '';
        renderWelcomeBotTab(body, ov, suite, isOwner, refreshTabOverride);
      });
      $('wbNewVmFile')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const url = await uploadBotAvatarFile(file);
          if (url && $('wbNewVmAvatar')) { $('wbNewVmAvatar').value = url; showToast('تم رفع الصورة!'); }
        } catch (err) { showToast(err.message, true); }
        finally { e.target.value = ''; }
      });
      body.querySelectorAll('.wbot-color-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          syncInputsIntoDraft();
          draft.color = btn.dataset.wbColor || 'royal_gold';
          body.querySelectorAll('.wbot-color-pill').forEach((x) => x.classList.toggle('active', x === btn));
        });
      });
      let wbSaveInFlight = false;
      const persistWelcomeBotNow = async ({ successMsg, includePendingVm = false, triggerBtn = null } = {}) => {
        if (wbSaveInFlight) return;
        wbSaveInFlight = true;
        const prevBtnHtml = triggerBtn ? triggerBtn.innerHTML : '';
        if (triggerBtn) {
          triggerBtn.disabled = true;
          triggerBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          syncInputsIntoDraft();
          if (includePendingVm) {
            const pendingName = String($('wbNewVmName')?.value || '').trim();
            if (pendingName) {
              if (draft.virtualMembers.length >= 25) {
                showToast('الحد الأقصى للأعضاء الافتراضيين 25 عضواً.', true);
                return;
              }
              const pendingRole = String($('wbNewVmRole')?.value || 'member').trim() || 'member';
              const pendingAvatar = String($('wbNewVmAvatar')?.value || '').trim();
              const alreadyExists = draft.virtualMembers.some(
                (m) => String(m?.name || '').trim() === pendingName && String(m?.role || 'member') === pendingRole
              );
              if (!alreadyExists) {
                draft.virtualMembers.push({
                  id: `vm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
                  name: pendingName,
                  avatarUrl: pendingAvatar,
                  role: pendingRole
                });
              }
            }
          }
          const savePayload = {
            action: 'welcome_bot_save',
            welcome_bot_enabled: draft.enabled,
            welcome_bot_mode: draft.mode,
            welcome_bot_name: draft.name || 'النظام',
            welcome_bot_avatar: draft.avatar,
            welcome_bot_greeting: draft.greeting,
            welcome_bot_color: draft.color,
            virtual_members_list: draft.virtualMembers
          };
          if (isOwner) {
            const cleanGemKey = String(draft.geminiKey || '').replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '');
            if (draft.clearGeminiKey) {
              savePayload.welcome_bot_gemini_key = '';
            } else if (cleanGemKey) {
              savePayload.welcome_bot_gemini_key = cleanGemKey;
            } else if (draft.initialGeminiKey) {
              savePayload.welcome_bot_gemini_key = '';
            }
            savePayload.welcome_position = draft.welcomePosition || 'chat';
            savePayload.welcome_text_color = draft.welcomeTextColor || '#fef3c7';
            savePayload.welcome_bg_color = draft.welcomeBgColor || '#0f2342';
            savePayload.welcome_font_size = draft.welcomeFontSize || 'medium';
            savePayload.welcome_border_style = draft.welcomeBorderStyle || 'gold';
          }
          state.lastGeminiTestResult = null;
          state.welcomeBotDraft = null;
          const res = await runBotCmdAction(
            savePayload,
            successMsg || 'تم حفظ وتطبيق إعدادات بوت النظام بنجاح!',
            targetRefreshTab,
            targetRefreshSub
          );
          if (!res) {
            state.welcomeBotDraft = draft;
          }
        } finally {
          wbSaveInFlight = false;
          if (triggerBtn && document.body.contains(triggerBtn)) {
            triggerBtn.disabled = false;
            triggerBtn.innerHTML = prevBtnHtml;
          }
        }
      };

      $('wbAddVmBtn')?.addEventListener('click', async () => {
        syncInputsIntoDraft();
        const vmName = String($('wbNewVmName')?.value || '').trim();
        if (!vmName) return showToast('يرجى كتابة اسم العضو الافتراضي.', true);
        if (draft.virtualMembers.length >= 25) return showToast('الحد الأقصى للأعضاء الافتراضيين 25 عضواً.', true);
        draft.virtualMembers.push({
          id: `vm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
          name: vmName,
          avatarUrl: String($('wbNewVmAvatar')?.value || '').trim(),
          role: String($('wbNewVmRole')?.value || 'member').trim() || 'member'
        });
        await persistWelcomeBotNow({
          successMsg: `تمت إضافة وحفظ العضو "${vmName}" في قاعدة البيانات بنجاح!`,
          triggerBtn: $('wbAddVmBtn')
        });
      });
      body.querySelectorAll('.wb-del-vm-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          syncInputsIntoDraft();
          const idx = Number(btn.dataset.vmIdx);
          if (Number.isInteger(idx) && idx >= 0 && idx < draft.virtualMembers.length) {
            draft.virtualMembers.splice(idx, 1);
            await persistWelcomeBotNow({
              successMsg: 'تم حذف العضو الافتراضي وحفظ القائمة بنجاح.',
              triggerBtn: btn
            });
          }
        });
      });
      $('wbSaveAllBtn')?.addEventListener('click', async () => {
        await persistWelcomeBotNow({
          successMsg: 'تم حفظ وتطبيق إعدادات بوت النظام وأعضاء البوت بنجاح!',
          includePendingVm: true,
          triggerBtn: $('wbSaveAllBtn')
        });
      });
    }

    function renderRoomTypographyTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">هذا القسم مخصص لصاحب الموقع (المستوى 15) فقط.</div>';
        return;
      }
      const s = ov?.settings || {};
      const wTextCol = /^#[0-9a-fA-F]{3,8}$/.test(String(s.welcome_text_color || '').trim()) ? String(s.welcome_text_color).trim() : '#fef3c7';
      const wBgCol = /^#[0-9a-fA-F]{3,8}$/.test(String(s.welcome_bg_color || '').trim()) ? String(s.welcome_bg_color).trim() : '#0f2342';
      const wPos = ['top', 'bottom', 'chat'].includes(String(s.welcome_position || '')) ? String(s.welcome_position) : 'chat';
      const wBorder = ['normal', 'gold', 'animated'].includes(String(s.welcome_border_style || '')) ? String(s.welcome_border_style) : 'gold';
      const wSize = ['small', 'medium', 'large'].includes(String(s.welcome_font_size || '')) ? String(s.welcome_font_size) : 'medium';
      const defFont = String(s.default_msg_font_family || 'Cairo');
      const defSize = Math.max(12, Math.min(20, Number(s.default_msg_font_size) || 14));
      const defStyle = String(s.default_msg_font_style || 'Normal');
      const defColor = /^#[0-9a-fA-F]{3,8}$/.test(String(s.default_msg_text_color || '').trim()) ? String(s.default_msg_text_color).trim() : '';
      const defEmojiSize = Math.max(24, Math.min(120, Math.round(Number(s.chat_emoji_size) || 28)));

      body.innerHTML = `
        <div class="owner-suite-section" style="border-color:rgba(245,158,11,0.42);">
          <h4><i class="fa-solid fa-door-open" style="color:#F59E0B;"></i> تحكم المالك في مكان وشكل وحجم ولون رسالة الترحيب داخل الغرف</h4>
          <div style="margin-bottom:10px;">
            <label class="muted">نص رسالة الترحيب داخل الغرف (يدعم [الاسم] و [الغرفة])</label>
            <input type="text" id="rtWelcomeMessage" value="${escapeHtml(s.welcome_bot_greeting || s.welcome_message || 'أهلاً وسهلاً بك يا [الاسم] في [الغرفة]! نورتنا ويسعدنا تواجدك معنا 🌹')}" maxlength="400" />
          </div>
          <div class="form-grid-2">
            <div>
              <label class="muted">مكان الظهور داخل الغرفة</label>
              <select id="rtWelcomePosition">
                <option value="chat" ${wPos === 'chat' ? 'selected' : ''}>💬 رسالة ترحيبية داخل محادثة الغرفة</option>
                <option value="top" ${wPos === 'top' ? 'selected' : ''}>📌 شريط ثابت في أعلى الغرفة</option>
                <option value="bottom" ${wPos === 'bottom' ? 'selected' : ''}>⬇️ شريط ثابت في أسفل الغرفة فوق مربع الكتابة</option>
              </select>
            </div>
            <div>
              <label class="muted">نمط الإطار</label>
              <select id="rtWelcomeBorderStyle">
                <option value="normal" ${wBorder === 'normal' ? 'selected' : ''}>إطار عادي</option>
                <option value="gold" ${wBorder === 'gold' ? 'selected' : ''}>إطار ذهبي ملكي</option>
                <option value="animated" ${wBorder === 'animated' ? 'selected' : ''}>إطار متحرك مضيء</option>
              </select>
            </div>
            <div>
              <label class="muted">حجم خط الترحيب</label>
              <select id="rtWelcomeFontSize">
                <option value="small" ${wSize === 'small' ? 'selected' : ''}>صغير</option>
                <option value="medium" ${wSize === 'medium' ? 'selected' : ''}>متوسط</option>
                <option value="large" ${wSize === 'large' ? 'selected' : ''}>كبير</option>
              </select>
            </div>
            <div class="form-grid-2">
              <div><label class="muted">لون نص الترحيب</label><input type="color" id="rtWelcomeTextColor" value="${escapeHtml(wTextCol)}" /></div>
              <div><label class="muted">لون خلفية الترحيب</label><input type="color" id="rtWelcomeBgColor" value="${escapeHtml(wBgCol)}" /></div>
            </div>
          </div>
          <div style="margin-top:10px;">
            <label class="muted">معاينة مباشرة لشكل الترحيب:</label>
            <div id="rtWelcomeLivePreview" style="margin-top:4px;padding:10px 14px;border-radius:12px;transition:all .2s ease;"></div>
          </div>
        </div>

        <div class="owner-suite-section" style="margin-top:12px;border-color:rgba(56,189,248,0.42);">
          <h4><i class="fa-solid fa-font" style="color:#38bdf8;"></i> تحكم المالك في خط ولون وحجم رسائل الأعضاء الافتراضي داخل الغرف</h4>
          <p class="muted" style="font-size:12px;margin-bottom:8px;">يُطبّق فوراً على رسائل الأعضاء داخل الغرف مع احترام التخصيص الفردي لمن غيّر خطه بنفسه.</p>
          <div class="form-grid-2">
            <div>
              <label class="muted">نوع الخط العربي الافتراضي</label>
              <select id="rtDefMsgFontFamily">
                ${ARABIC_MSG_FONT_OPTIONS.map((f) => `<option value="${escapeHtml(f.id)}" ${defFont === f.id ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="muted">حجم الخط الافتراضي (px)</label>
              <input type="number" id="rtDefMsgFontSize" value="${defSize}" min="12" max="20" />
            </div>
            <div>
              <label class="muted">نمط الخط (Bold / Italic)</label>
              <select id="rtDefMsgFontStyle">
                <option value="Normal" ${defStyle === 'Normal' ? 'selected' : ''}>عادي (Normal)</option>
                <option value="Bold" ${defStyle === 'Bold' ? 'selected' : ''}>عريض (Bold)</option>
                <option value="Italic" ${defStyle === 'Italic' ? 'selected' : ''}>مائل (Italic)</option>
                <option value="BoldItalic" ${defStyle === 'BoldItalic' ? 'selected' : ''}>عريض ومائل</option>
              </select>
            </div>
            <div>
              <label class="muted">لون خط الرسائل الافتراضي <span id="rtDefMsgColorModeLbl" style="color:#38bdf8;font-weight:700;">(${defColor ? escapeHtml(defColor) : 'تلقائي متباين'})</span></label>
              <div class="inline-row" style="gap:6px;align-items:center;">
                <input type="color" id="rtDefMsgTextColor" value="${escapeHtml(defColor || '#f1f5f9')}" data-custom-active="${defColor ? '1' : '0'}" style="flex:1;" />
                <button type="button" id="rtDefMsgAutoColorBtn" class="btn-secondary btn-xs">تلقائي</button>
              </div>
            </div>
          </div>
          <div style="margin-top:10px;">
            <label class="muted">معاينة مباشرة لرسالة عضو داخل الغرفة:</label>
            <div id="rtMsgLivePreview" style="margin-top:4px;padding:10px 14px;border-radius:12px;background:rgba(15,23,42,0.75);border:1px solid rgba(148,163,184,0.28);"></div>
          </div>
        </div>

        <div class="owner-suite-section" style="margin-top:12px;border-color:rgba(16,185,129,0.42);">
          <h4><i class="fa-solid fa-face-smile" style="color:#10b981;"></i> التحكم المفتوح بحجم الإيموجيات والملصقات داخل الغرف (24px – 120px)</h4>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:6px;">
            <input type="range" id="rtEmojiSizeSlider" min="24" max="120" step="1" value="${defEmojiSize}" style="flex:1;min-width:160px;accent-color:#10b981;" />
            <div class="inline-row" style="gap:4px;align-items:center;">
              <input type="number" id="rtEmojiSizeInput" min="24" max="120" step="1" value="${defEmojiSize}" style="width:76px;text-align:center;font-weight:800;" />
              <span class="muted" style="font-size:12px;font-weight:700;">px</span>
            </div>
            <button type="button" id="rtEmojiSizeResetBtn" class="btn-secondary btn-xs">28px افتراضي</button>
          </div>
          <div id="rtEmojiSizePreview" style="margin-top:8px;padding:10px 14px;border-radius:10px;background:rgba(15,23,42,0.65);border:1px solid rgba(16,185,129,0.28);display:flex;align-items:center;gap:10px;min-height:54px;"></div>
        </div>

        <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="rtSaveAllBtn" class="btn-primary"><i class="fa-solid fa-floppy-disk"></i> حفظ وتطبيق إعدادات الترحيب والخطوط وحجم الإيموجي في Firebase</button>
        </div>
      `;

      const updateLivePreviews = () => {
        const wPv = $('rtWelcomeLivePreview');
        if (wPv) {
          const msgTxt = String($('rtWelcomeMessage')?.value || 'أهلاً وسهلاً بك معنا في الغرفة 🌹')
            .replace(/\[الاسم\]/g, state.user?.name || 'أحمد')
            .replace(/\[الغرفة\]/g, 'الغرفة العامة');
          const bg = $('rtWelcomeBgColor')?.value || '#0f2342';
          const tc = $('rtWelcomeTextColor')?.value || '#fef3c7';
          const bdr = $('rtWelcomeBorderStyle')?.value || 'gold';
          const sz = $('rtWelcomeFontSize')?.value || 'medium';
          const pos = $('rtWelcomePosition')?.value || 'chat';
          const fontPx = sz === 'small' ? '12px' : sz === 'large' ? '16px' : '14px';
          const borderCss = bdr === 'gold'
            ? '1.5px solid #f59e0b;box-shadow:0 0 14px rgba(245,158,11,0.3);'
            : bdr === 'animated'
              ? '2px solid #38bdf8;box-shadow:0 0 18px rgba(56,189,248,0.4);'
              : '1px solid rgba(148,163,184,0.35);';
          const posBadge = pos === 'top' ? '📌 أعلى الغرفة' : pos === 'bottom' ? '⬇️ أسفل الغرفة' : '💬 داخل المحادثة';
          wPv.style.cssText = `margin-top:4px;padding:10px 14px;border-radius:12px;background:${bg};color:${tc};font-size:${fontPx};font-weight:700;${borderCss}`;
          wPv.innerHTML = `<span style="opacity:0.78;font-size:11px;margin-left:8px;">[${posBadge}]</span> ✨ ${escapeHtml(msgTxt)}`;
        }
        const mPv = $('rtMsgLivePreview');
        if (mPv) {
          const ff = $('rtDefMsgFontFamily')?.value || 'Cairo';
          const fs = Math.max(12, Math.min(20, Number($('rtDefMsgFontSize')?.value) || 14));
          const fst = $('rtDefMsgFontStyle')?.value || 'Normal';
          const customActive = $('rtDefMsgTextColor')?.dataset.customActive === '1';
          const col = customActive ? ($('rtDefMsgTextColor')?.value || '#f1f5f9') : '#f1f5f9';
          const fw = (fst === 'Bold' || fst === 'BoldItalic') ? '800' : '500';
          const fi = (fst === 'Italic' || fst === 'BoldItalic') ? 'italic' : 'normal';
          mPv.style.cssText = `margin-top:4px;padding:10px 14px;border-radius:12px;background:rgba(15,23,42,0.78);border:1px solid rgba(148,163,184,0.28);font-family:'${ff}','Cairo',sans-serif;font-size:${fs}px;font-weight:${fw};font-style:${fi};color:${col};`;
          mPv.textContent = 'أهلاً بالجميع في شات العرب الاصيل! هذه معاينة لرسائل الأعضاء داخل الغرف.';
        }
        const ePv = $('rtEmojiSizePreview');
        if (ePv) {
          const ePx = Math.max(24, Math.min(120, Math.round(Number($('rtEmojiSizeInput')?.value || $('rtEmojiSizeSlider')?.value) || 28)));
          const sampleCustom = Array.isArray(ov.emojis) && ov.emojis[0]?.image_url
            ? `<img src="${escapeHtml(ov.emojis[0].image_url)}" style="width:${ePx}px;height:${ePx}px;object-fit:contain;vertical-align:middle;" alt="" />`
            : '';
          ePv.innerHTML = `<span style="font-size:13px;color:#e2e8f0;">معاينة الحجم (${ePx}px):</span> <span style="font-size:${ePx}px;line-height:1.08;">😍</span> <span style="font-size:${ePx}px;line-height:1.08;">🌹</span> ${sampleCustom}`;
        }
      };

      ['rtWelcomeMessage', 'rtWelcomePosition', 'rtWelcomeBorderStyle', 'rtWelcomeFontSize', 'rtWelcomeTextColor', 'rtWelcomeBgColor', 'rtDefMsgFontFamily', 'rtDefMsgFontSize', 'rtDefMsgFontStyle'].forEach((id) => {
        $(id)?.addEventListener('input', updateLivePreviews);
        $(id)?.addEventListener('change', updateLivePreviews);
      });
      $('rtEmojiSizeSlider')?.addEventListener('input', (e) => {
        const v = Math.max(24, Math.min(120, Math.round(Number(e.target.value) || 28)));
        if ($('rtEmojiSizeInput')) $('rtEmojiSizeInput').value = String(v);
        updateLivePreviews();
      });
      $('rtEmojiSizeInput')?.addEventListener('input', (e) => {
        const raw = Number(e.target.value);
        if (Number.isFinite(raw) && raw >= 24 && raw <= 120 && $('rtEmojiSizeSlider')) {
          $('rtEmojiSizeSlider').value = String(Math.round(raw));
        }
        updateLivePreviews();
      });
      $('rtEmojiSizeInput')?.addEventListener('change', (e) => {
        const v = Math.max(24, Math.min(120, Math.round(Number(e.target.value) || 28)));
        e.target.value = String(v);
        if ($('rtEmojiSizeSlider')) $('rtEmojiSizeSlider').value = String(v);
        updateLivePreviews();
      });
      $('rtEmojiSizeResetBtn')?.addEventListener('click', () => {
        if ($('rtEmojiSizeSlider')) $('rtEmojiSizeSlider').value = '28';
        if ($('rtEmojiSizeInput')) $('rtEmojiSizeInput').value = '28';
        updateLivePreviews();
      });
      $('rtDefMsgTextColor')?.addEventListener('input', (e) => {
        e.target.dataset.customActive = '1';
        if ($('rtDefMsgColorModeLbl')) $('rtDefMsgColorModeLbl').textContent = `(${e.target.value})`;
        updateLivePreviews();
      });
      $('rtDefMsgAutoColorBtn')?.addEventListener('click', () => {
        if ($('rtDefMsgTextColor')) $('rtDefMsgTextColor').dataset.customActive = '0';
        if ($('rtDefMsgColorModeLbl')) $('rtDefMsgColorModeLbl').textContent = '(تلقائي متباين)';
        updateLivePreviews();
      });
      updateLivePreviews();

      $('rtSaveAllBtn')?.addEventListener('click', async () => {
        const btn = $('rtSaveAllBtn');
        const prevHtml = btn ? btn.innerHTML : '';
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ في Firebase...';
        }
        try {
          const welcomeTxt = String($('rtWelcomeMessage')?.value || '').trim();
          const bodyPayload = {
            welcome_message: welcomeTxt,
            welcome_bot_greeting: welcomeTxt,
            welcome_position: $('rtWelcomePosition')?.value || 'chat',
            welcome_border_style: $('rtWelcomeBorderStyle')?.value || 'gold',
            welcome_font_size: $('rtWelcomeFontSize')?.value || 'medium',
            welcome_text_color: $('rtWelcomeTextColor')?.value || '#fef3c7',
            welcome_bg_color: $('rtWelcomeBgColor')?.value || '#0f2342',
            default_msg_font_family: $('rtDefMsgFontFamily')?.value || 'Cairo',
            default_msg_font_size: Math.max(12, Math.min(20, Number($('rtDefMsgFontSize')?.value) || 14)),
            default_msg_font_style: $('rtDefMsgFontStyle')?.value || 'Normal',
            default_msg_text_color: $('rtDefMsgTextColor')?.dataset.customActive === '1'
              ? ($('rtDefMsgTextColor')?.value || '')
              : '',
            chat_emoji_size: Math.max(24, Math.min(120, Math.round(Number($('rtEmojiSizeInput')?.value || $('rtEmojiSizeSlider')?.value) || 28)))
          };
          const res = await api('/api/admin/settings', { method: 'PUT', body: bodyPayload });
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') {
            rawCtx.applySiteSettings(res.settings);
          }
          showToast('تم حفظ وتطبيق إعدادات الترحيب وخطوط الغرفة في Firebase فوراً!');
          await refreshPanel('room_typography');
        } catch (err) {
          showToast(err.message || 'تعذر حفظ الإعدادات.', true);
        } finally {
          if (btn && document.body.contains(btn)) {
            btn.disabled = false;
            btn.innerHTML = prevHtml || 'حفظ';
          }
        }
      });
    }

    function renderMembersControlTab(body, ov, suite, isOwner) {
      const canBank = isOwner || state.user?.role === 'co_owner' || Number(getRank(state.user?.role)?.power || 0) >= 14;
      const canPub = isOwner || hasPerm('publish_news');
      const canBan = isOwner || hasPerm('ban');
      const canMod = isOwner || hasPerm('mute') || hasPerm('kick');
      const canSetRank = isOwner || hasPerm('set_rank');
      const canGiveCoins = isOwner || hasPerm('give_coins');
      const canEditFull = isOwner || hasPerm('access_panel');
      const canAppearanceSub = canEditFull || canPub;
      const canDetectorSub = isOwner || canSetRank || canGiveCoins || canBan || canMod || canEditFull;

      let sub = state.activeAdminSubTab?.members_control || (canDetectorSub ? 'detector' : (canBank ? 'bank' : 'appearance'));
      if (sub === 'detector' && !canDetectorSub) sub = canBank ? 'bank' : 'appearance';
      if (sub === 'bank' && !canBank) sub = canDetectorSub ? 'detector' : 'appearance';
      if (sub === 'appearance' && !canAppearanceSub) sub = canDetectorSub ? 'detector' : 'bank';
      if (sub === 'engagement' && !isOwner) sub = canDetectorSub ? 'detector' : 'appearance';

      const prot = suite.protections || ov.settings || {};
      const s = ov.settings || {};
      const roomOpts = (ov.rooms || state.rooms || []).map((r) => `<option value="${escapeHtml(r.id)}" ${state.currentRoom?.id === r.id ? 'selected' : ''}>${escapeHtml(r.name)}${r.is_frozen ? ' ❄️' : ''}</option>`).join('');
      const targetOpts = [
        ...(suite.users || ov.users || []).filter((u) => !u.isSupremeOwner).map((u) => ({
          key: u.key || `user:${u.id}`,
          label: `${u.displayName} (@${u.username})${u.isShadowMuted ? ' [صامت]' : ''}${u.isFrozen ? ' [مجمد]' : ''}`
        })),
        ...(suite.liveSockets || []).filter((sk) => sk.isGuest).map((sk) => ({
          key: sk.key,
          label: `زائر: ${sk.name}${sk.isShadowMuted ? ' [صامت]' : ''}${sk.isFrozen ? ' [مجمد]' : ''}`
        }))
      ].map((t) => `<option value="${escapeHtml(t.key)}">${escapeHtml(t.label)}</option>`).join('');

      body.innerHTML = `
        <div class="cmd-subpills">
          ${canDetectorSub ? `<button type="button" class="cmd-subpill ${sub === 'detector' ? 'active' : ''}" data-sub="detector"><i class="fa-solid fa-fingerprint"></i> كاشف الهوية والأعضاء</button>` : ''}
          ${canBank ? `<button type="button" class="cmd-subpill ${sub === 'bank' ? 'active' : ''}" data-sub="bank"><i class="fa-solid fa-vault"></i> بنك الروبي</button>` : ''}
          ${canAppearanceSub ? `<button type="button" class="cmd-subpill ${sub === 'appearance' ? 'active' : ''}" data-sub="appearance"><i class="fa-solid fa-wand-magic-sparkles"></i> المظهر والأخبار</button>` : ''}
          ${isOwner ? `<button type="button" class="cmd-subpill ${sub === 'engagement' ? 'active' : ''}" data-sub="engagement"><i class="fa-solid fa-bullhorn"></i> البث والتنشيط</button>` : ''}
        </div>

        ${canDetectorSub ? `
          <div id="cmdMem_detector" class="${sub === 'detector' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
            ${isOwner ? `
              <div class="owner-suite-section">
                <h4><i class="fa-solid fa-satellite-dish" style="color:#38bdf8;"></i> كاشف الهوية الحقيقية للمتصلين (${(suite.liveSockets || []).length})</h4>
                ${(suite.liveSockets || []).map((sk) => `
                  <div class="identity-detector-card admin-list-card">
                    <div style="min-width:0;flex:1;">
                      <strong>${escapeHtml(sk.name)} (${escapeHtml(getRank(sk.role).label)}) ${sk.isStealth ? '• <span style="color:#F59E0B;">متخفي</span>' : ''}</strong>
                      <div class="identity-meta-grid">
                        <span><i class="fa-solid fa-door-open"></i> ${escapeHtml(sk.roomName || sk.roomId || '—')}</span>
                        <span><i class="fa-solid fa-globe"></i> IP: ${escapeHtml(sk.ipAddress || '—')}</span>
                        <span><i class="fa-solid fa-earth-asia"></i> الدولة: ${escapeHtml(sk.country || 'غير محدد')}</span>
                        <span><i class="fa-solid fa-microchip"></i> البصمة: ${escapeHtml((sk.fingerprint || sk.deviceId || '—').slice(0, 16))}</span>
                      </div>
                    </div>
                    ${sk.role !== 'site_owner' ? `<button type="button" class="btn-danger btn-xs owner-ban-ip-btn" data-ip="${escapeHtml(sk.ipAddress || '')}" data-dev="${escapeHtml(sk.deviceId || '')}" data-tk="${escapeHtml(sk.key)}"><i class="fa-solid fa-shield-virus"></i> إكس باند</button>` : ''}
                  </div>
                `).join('') || '<div class="muted">لا يوجد متصلون حالياً.</div>'}
              </div>
              <div class="owner-suite-section">
                <h4><i class="fa-solid fa-users-viewfinder" style="color:#F59E0B;"></i> كاشف الحسابات المتعددة (${(suite.multiAccounts || []).length})</h4>
                ${(suite.multiAccounts || []).length ? (suite.multiAccounts || []).map((m) => `
                  <div class="admin-list-card">
                    <div><strong>${escapeHtml(m.type)}: ${escapeHtml(String(m.fingerprint || '').slice(0, 22))}</strong><div class="muted">${(m.accounts || []).map((a) => escapeHtml(a.displayName)).join(' ، ')}</div></div>
                  </div>
                `).join('') : '<div class="muted">لا توجد حسابات متعددة متطابقة حالياً.</div>'}
              </div>
            ` : ''}

            ${canSetRank ? `
              <div class="news-composer">
                <strong><i class="fa-solid fa-user-plus"></i> إنشاء حساب عضو جديد وتعيين رتبته</strong>
                <div class="form-grid-2">
                  <input type="text" id="admNewUsername" placeholder="اسم المستخدم" />
                  <input type="text" id="admNewDisplay" placeholder="الاسم المعروض" />
                  <input type="email" id="admNewEmail" placeholder="البريد الإلكتروني" />
                  <input type="password" id="admNewPass" placeholder="كلمة المرور (5+ أحرف)" />
                </div>
                <div class="inline-row">
                  <select id="admNewRole" style="flex:1">${buildAssignableRankOptions('member')}</select>
                  <button type="button" id="admCreateUserBtn" class="btn-primary btn-sm">إنشاء الحساب</button>
                </div>
              </div>
            ` : ''}

            <div class="news-feed-list">
              ${(ov.users || []).map((u) => `
                <div class="admin-list-card" style="flex-direction:column;align-items:stretch;">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      ${u.avatarUrl ? `<img src="${escapeHtml(u.avatarUrl)}" loading="lazy" decoding="async" style="width:36px;height:36px;border-radius:10px;object-fit:cover;border:1px solid rgba(251,191,36,0.35);" alt="" />` : ''}
                      <div>
                        <strong>${escapeHtml(u.displayName)} (@${escapeHtml(u.username)}) ${u.isSupremeOwner ? '<i class="fa-solid fa-shield-halved" style="color:#F59E0B;"></i>' : ''}</strong>
                        <div class="muted">${escapeHtml(u.email)} • ${roleBadgeHTML(u.role)} • 💎 ${u.coins} ${u.isBanned ? '<span class="adm-ban-badge-pill">محظور isBanned</span>' : ''} ${u.isGhosted ? '• <span style="color:#a78bfa;">شبح</span>' : ''}</div>
                      </div>
                    </div>
                    <div class="inline-row" style="flex-wrap:wrap;">
                      ${canSetRank ? `
                        <select class="adm-user-role-sel" data-uid="${u.id}" ${u.isSupremeOwner && !isOwner ? 'disabled' : ''}>${buildAssignableRankOptions(u.role)}</select>
                        <button type="button" class="btn-primary btn-xs adm-save-role-btn" data-uid="${u.id}" ${u.isSupremeOwner && !isOwner ? 'disabled' : ''}>تطبيق</button>
                      ` : ''}
                      ${canEditFull && (!u.isSupremeOwner || isOwner) ? `<button type="button" class="btn-secondary btn-xs adm-edit-full-btn" data-uid="${u.id}"><i class="fa-solid fa-user-pen"></i> تعديل شامل والصور</button>` : ''}
                      ${!u.isSupremeOwner || isOwner ? `<button type="button" class="btn-secondary btn-xs adm-rename-user-btn" data-uid="${u.id}" data-cur="${escapeHtml(u.displayName)}"><i class="fa-solid fa-pen"></i> الاسم</button>` : ''}
                      ${canGiveCoins ? `<button type="button" class="btn-secondary btn-xs adm-give-coins-btn" data-uid="${u.id}">+500</button>` : ''}
                      ${canBan && !u.isSupremeOwner && u.id !== state.user?.userId ? `<button type="button" class="${u.isBanned ? 'btn-primary' : 'btn-danger'} btn-xs adm-toggle-isbanned-btn" data-uid="${u.id}" data-banned="${u.isBanned ? '1' : '0'}">${u.isBanned ? 'فك isBanned' : 'تفعيل isBanned'}</button>` : ''}
                      ${canMod && !u.isSupremeOwner && u.id !== state.user?.userId ? `<button type="button" class="btn-secondary btn-xs adm-ghost-user-btn" data-uid="${u.id}" data-ghosted="${u.isGhosted ? '1' : '0'}"><i class="fa-solid fa-ghost"></i> ${u.isGhosted ? 'إلغاء شبح' : 'شبح'}</button>` : ''}
                      ${canBan && !u.isSupremeOwner && u.id !== state.user?.userId ? `<button type="button" class="btn-danger btn-xs adm-xban-user-btn" data-uid="${u.id}" data-uname="${escapeHtml(u.displayName)}"><i class="fa-solid fa-shield-virus"></i> إكس باند</button>` : ''}
                      ${canBan && !u.isSupremeOwner && u.id !== state.user?.userId ? `<button type="button" class="btn-danger btn-xs adm-ban-user-btn" data-uid="${u.id}" data-uname="${escapeHtml(u.displayName)}"><i class="fa-solid fa-ban"></i> حظر</button>` : ''}
                      ${isOwner && isDeletableByOwner(u) ? `<button type="button" class="btn-danger btn-xs adm-del-user-btn" data-uid="${escapeHtml(String(u.id ?? ''))}" data-username="${escapeHtml(u.username || '')}" data-email="${escapeHtml(u.email || '')}" data-uname="${escapeHtml(u.displayName || u.username || u.email || 'حساب يتيم')}"><i class="fa-solid fa-user-slash"></i> حذف</button>` : ''}
                    </div>
                  </div>
                  <div class="adm-user-inline-box hidden" data-uid="${escapeHtml(String(u.id ?? ''))}"></div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${canBank ? `
          <div id="cmdMem_bank" class="${sub === 'bank' ? '' : 'hidden'}">
            <div class="bank-panel-header">
              <h4><i class="fa-solid fa-vault"></i> بنك المالك لإدارة الروبي ونقاط التفاعل</h4>
              <div class="muted">ابحث عن أي عضو مسجل لإضافة أو خصم الروبي ونقاط التفاعل مع الترقية التلقائية.</div>
            </div>
            <div class="bank-search-bar" style="margin-top:8px;">
              <input type="text" id="bankSearchInput" placeholder="ابحث باسم العضو أو اسم المستخدم أو البريد..." />
              <button type="button" id="bankSearchBtn" class="btn-primary btn-sm"><i class="fa-solid fa-magnifying-glass"></i> بحث</button>
            </div>
            <div id="bankResultsList" class="news-feed-list" style="margin-top:8px;"></div>
          </div>
        ` : ''}

        ${canAppearanceSub ? `
          <div id="cmdMem_appearance" class="${sub === 'appearance' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
            ${canEditFull ? `
              <div class="news-composer">
                <strong>🎨 هوية الموقع والمظهر الكلاسيكي الافتراضي</strong>
                <div class="form-grid-2">
                  <div><label>اسم الموقع</label><input type="text" id="cmsSiteName" value="${escapeHtml((s.site_name && s.site_name !== 'شات الغرف المباشر') ? s.site_name : 'شات العرب الاصيل')}" /></div>
                  <div><label>وصف الموقع</label><input type="text" id="cmsSiteDesc" value="${escapeHtml(s.site_description || '')}" /></div>
                  <div><label>لون الشريط العلوي</label><input type="color" id="cmsTopColor" value="${escapeHtml(s.top_bar_color || '#0f2342')}" /></div>
                  <div><label>لون الشريط السفلي</label><input type="color" id="cmsBotColor" value="${escapeHtml(s.bottom_bar_color || '#0f2342')}" /></div>
                  <div><label>لون الأزرار</label><input type="color" id="cmsBtnColor" value="${escapeHtml(s.button_color || '#1d4ed8')}" /></div>
                  <div><label>حجم الخط (px)</label><input type="number" id="cmsFontSize" value="${s.font_size || 14}" min="12" max="22" /></div>
                </div>
                <label>شعار الموقع (صورة الشعار)</label>
                <div class="inline-row" style="flex-wrap:wrap;align-items:center;">
                  <img id="cmsSiteLogoPreview" src="${s.site_logo ? escapeHtml(s.site_logo) : 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E'}" class="${s.site_logo ? '' : 'hidden'}" style="width:38px;height:38px;border-radius:10px;object-fit:cover;border:1px solid rgba(251,191,36,0.4);" alt="شعار الموقع" />
                  <input type="text" id="cmsSiteLogo" value="${escapeHtml(s.site_logo || '')}" placeholder="رابط الشعار (https://... أو مسار محلي)" style="flex:1;min-width:160px;" />
                  <label for="cmsSiteLogoFile" class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-upload"></i> رفع شعار</label>
                  <input type="file" id="cmsSiteLogoFile" accept="image/*" style="display:none;" />
                  <button type="button" id="cmsSiteLogoClearBtn" class="btn-danger btn-xs" title="مسح الشعار"><i class="fa-solid fa-trash"></i></button>
                </div>
                <label>الرسالة الترحيبية للموقع</label>
                <input type="text" id="cmsWelcomeMsg" value="${escapeHtml(s.welcome_message || '')}" placeholder="أهلاً وسهلاً بكم في الشات..." maxlength="400" />
                ${isOwner ? `
                  <div style="margin-top:8px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.38);border:1px solid rgba(251,191,36,0.28);">
                    <strong style="display:block;margin-bottom:6px;color:#fbbf24;"><i class="fa-solid fa-door-open"></i> مكان وتصميم رسالة الترحيب داخل الغرف</strong>
                    <div class="form-grid-2">
                      <div>
                        <label>مكان الظهور داخل الغرفة</label>
                        <select id="cmsWelcomePosition">
                          <option value="chat" ${(s.welcome_position || 'chat') === 'chat' ? 'selected' : ''}>💬 رسالة ترحيبية داخل محادثة الغرفة</option>
                          <option value="top" ${s.welcome_position === 'top' ? 'selected' : ''}>📌 شريط ثابت في أعلى الغرفة</option>
                          <option value="bottom" ${s.welcome_position === 'bottom' ? 'selected' : ''}>⬇️ شريط ثابت في أسفل الغرفة فوق مربع الكتابة</option>
                        </select>
                      </div>
                      <div>
                        <label>نمط الإطار</label>
                        <select id="cmsWelcomeBorderStyle">
                          <option value="normal" ${s.welcome_border_style === 'normal' ? 'selected' : ''}>عادي</option>
                          <option value="gold" ${(s.welcome_border_style || 'gold') === 'gold' ? 'selected' : ''}>ذهبي ملكي</option>
                          <option value="animated" ${s.welcome_border_style === 'animated' ? 'selected' : ''}>متحرك مضيء</option>
                        </select>
                      </div>
                      <div>
                        <label>حجم خط الترحيب</label>
                        <select id="cmsWelcomeFontSize">
                          <option value="small" ${s.welcome_font_size === 'small' ? 'selected' : ''}>صغير</option>
                          <option value="medium" ${(s.welcome_font_size || 'medium') === 'medium' ? 'selected' : ''}>متوسط</option>
                          <option value="large" ${s.welcome_font_size === 'large' ? 'selected' : ''}>كبير</option>
                        </select>
                      </div>
                      <div class="form-grid-2">
                        <div><label>لون نص الترحيب</label><input type="color" id="cmsWelcomeTextColor" value="${escapeHtml(s.welcome_text_color || '#fef3c7')}" /></div>
                        <div><label>لون خلفية الترحيب</label><input type="color" id="cmsWelcomeBgColor" value="${escapeHtml(s.welcome_bg_color || '#0f2342')}" /></div>
                      </div>
                    </div>
                  </div>
                  <div style="margin-top:8px;padding:10px;border-radius:10px;background:rgba(15,23,42,0.38);border:1px solid rgba(56,189,248,0.28);">
                    <strong style="display:block;margin-bottom:6px;color:#38bdf8;"><i class="fa-solid fa-font"></i> خط ولون رسائل الأعضاء الافتراضي في الغرف (يحترم تخصيص العضو الفردي)</strong>
                    <div class="form-grid-2">
                      <div>
                        <label>الخط العربي الافتراضي للرسائل</label>
                        <select id="cmsDefMsgFontFamily">
                          ${ARABIC_MSG_FONT_OPTIONS.map((f) => `<option value="${escapeHtml(f.id)}" ${(s.default_msg_font_family || 'Cairo') === f.id ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
                        </select>
                      </div>
                      <div>
                        <label>حجم خط الرسائل الافتراضي (px)</label>
                        <input type="number" id="cmsDefMsgFontSize" value="${Math.max(12, Math.min(20, Number(s.default_msg_font_size) || 14))}" min="12" max="20" />
                      </div>
                      <div>
                        <label>نمط خط الرسائل الافتراضي</label>
                        <select id="cmsDefMsgFontStyle">
                          <option value="Normal" ${(s.default_msg_font_style || 'Normal') === 'Normal' ? 'selected' : ''}>عادي (Normal)</option>
                          <option value="Bold" ${s.default_msg_font_style === 'Bold' ? 'selected' : ''}>عريض (Bold)</option>
                          <option value="Italic" ${s.default_msg_font_style === 'Italic' ? 'selected' : ''}>مائل (Italic)</option>
                          <option value="BoldItalic" ${s.default_msg_font_style === 'BoldItalic' ? 'selected' : ''}>عريض ومائل</option>
                        </select>
                      </div>
                      <div>
                        <label>لون خط الرسائل الافتراضي <span id="cmsDefMsgColorModeLbl" class="muted" style="font-size:11px;">(${s.default_msg_text_color ? escapeHtml(s.default_msg_text_color) : 'تلقائي متباين'})</span></label>
                        <div class="inline-row" style="gap:6px;align-items:center;">
                          <input type="color" id="cmsDefMsgTextColor" value="${escapeHtml(s.default_msg_text_color || '#0f172a')}" data-custom-active="${s.default_msg_text_color ? '1' : '0'}" style="flex:1;" />
                          <button type="button" id="cmsDefMsgAutoColorBtn" class="btn-secondary btn-xs" title="استعادة اللون التلقائي المتباين">تلقائي</button>
                        </div>
                      </div>
                    </div>
                  </div>
                ` : ''}
                <label>CSS مخصص للموقع</label><textarea id="cmsCustomCss" rows="2">${escapeHtml(s.custom_css || '')}</textarea>
                <label>شريط HTML علوي مخصص</label><textarea id="cmsCustomHtml" rows="2">${escapeHtml(s.custom_html || '')}</textarea>
                ${isOwner ? `<label>رسالة دخول المالك المخصصة</label><input type="text" id="cmsOwnerJoinMsg" value="${escapeHtml(s.owner_join_message || 'انضم إلى الغرفه مؤسس ومالك الشات [الاسم] • أهلاً بك')}" />` : ''}
                <button type="button" id="cmsSaveBtn" class="btn-primary btn-sm">💾 حفظ وتحديث المظهر فوراً</button>
              </div>
            ` : ''}
            ${isOwner ? (() => {
              const rawRadioList = (
                state.radioCleanedV3 === true && !state.radioServerSyncedV3 && Array.isArray(state.shopItems?.radioStations) && state.shopItems.radioStations.length
                  ? state.shopItems.radioStations
                  : (Array.isArray(prot.radio_stations) && prot.radio_stations.length
                    ? prot.radio_stations
                    : (Array.isArray(s.radio_stations) ? s.radio_stations : []))
              );
              const cleanServerList = sanitizeAdminRadioStationsList(rawRadioList);
              const displayedRadioList = (
                cleanServerList.length &&
                (state.radioCleanedV3 === true || !isLegacyUncleanedAdminRadioList(cleanServerList))
              )
                ? cleanServerList
                : CLEAN_RADIO_STATIONS_V3;
              return `
              <div class="owner-suite-section">
                <h4><i class="fa-solid fa-radio" style="color:#38bdf8;"></i> إدارة محطات الراديو المباشرة (${displayedRadioList.length})</h4>
                <div class="muted" style="font-size:11.5px;margin-bottom:8px;">يدعم جميع صيغ البث المباشر (MP3 / AAC / OGG / HLS .m3u8) مع اختبار فوري قبل الحفظ.</div>
                <div id="ownerRadioStationsList" class="news-feed-list">
                  ${displayedRadioList.map((st, idx) => `
                    <div class="admin-list-card owner-radio-row" data-ridx="${idx}" data-rid="${escapeHtml(st.id || `radio_${idx}`)}" style="flex-direction:column;align-items:stretch;gap:6px;">
                      <div class="form-grid-2">
                        <input type="text" class="radio-st-name" value="${escapeHtml(st.name || '')}" placeholder="اسم المحطة" />
                        <input type="text" class="radio-st-genre" value="${escapeHtml(st.genre || '')}" placeholder="التصنيف (مثال: طرب أصيل)" />
                      </div>
                      <div class="inline-row" style="flex-wrap:wrap;">
                        <input type="text" class="radio-st-url" value="${escapeHtml(st.streamUrl || '')}" placeholder="https://... (MP3 / AAC / OGG / .m3u8)" style="flex:1;min-width:170px;" />
                        <button type="button" class="btn-secondary btn-xs owner-test-radio-btn"><i class="fa-solid fa-play"></i> اختبار</button>
                        <button type="button" class="btn-danger btn-xs owner-del-radio-btn"><i class="fa-solid fa-trash"></i> حذف</button>
                      </div>
                    </div>
                  `).join('') || '<div class="muted">لا توجد محطات مسجلة.</div>'}
                </div>
                <div class="form-grid-2" style="margin-top:8px;">
                  <input type="text" id="newRadioName" placeholder="اسم محطة جديدة..." />
                  <input type="text" id="newRadioGenre" placeholder="التصنيف (اختياري)" />
                  <input type="text" id="newRadioUrl" placeholder="رابط البث المباشر https://... (MP3 / AAC / OGG / .m3u8)" style="grid-column:1 / -1;" />
                </div>
                <div class="inline-row" style="flex-wrap:wrap;margin-top:6px;">
                  <button type="button" id="ownerTestNewRadioBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-play"></i> اختبار الرابط</button>
                  <button type="button" id="ownerAddRadioBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-plus"></i> إضافة محطة</button>
                  <button type="button" id="ownerSaveRadiosBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ وتحديث محطات الراديو للجميع</button>
                </div>
              </div>
              `;
            })() : ''}
            ${isOwner ? `
              <div class="owner-suite-section luxury-fx-panel">
                <h4><i class="fa-solid fa-wand-magic-sparkles" style="color:#F59E0B;"></i> المؤثرات البصرية الحصرية</h4>
                <div class="luxury-fx-grid">
                  <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="ownerFxGalaxyToggle" ${Number(prot.fx_owner_galaxy_identity ?? s.fx_owner_galaxy_identity ?? 1) !== 0 ? 'checked' : ''} /><strong>هوية المالك الحصرية للملف</strong></div></label>
                  <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="ownerFxGlassToggle" ${Number(prot.fx_glass_bubbles ?? s.fx_glass_bubbles ?? 1) !== 0 ? 'checked' : ''} /><strong>فقاعات الدردشة الزجاجية</strong></div></label>
                  <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="ownerFxMicWavesToggle" ${Number(prot.fx_mic_waves ?? s.fx_mic_waves ?? 1) !== 0 ? 'checked' : ''} /><strong>موجات الصوت حول المايكات</strong></div></label>
                  <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="ownerFxEntranceToggle" ${Number(prot.fx_cinematic_entrance ?? s.fx_cinematic_entrance ?? 1) !== 0 ? 'checked' : ''} /><strong>بطاقة الدخول السينمائية</strong></div></label>
                  <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="ownerFxTypingToggle" ${Number(prot.fx_typing_avatars ?? s.fx_typing_avatars ?? 1) !== 0 ? 'checked' : ''} /><strong>مؤشر الكتابة بالصور</strong></div></label>
                  <div class="luxury-fx-card">
                    <div class="luxury-fx-head"><strong>السهرة الليلية</strong></div>
                    <select id="ownerFxNightSelect">
                      <option value="off" ${String(prot.fx_night_atmosphere ?? s.fx_night_atmosphere ?? 'off') === 'off' ? 'selected' : ''}>☀️ متوقفة (الوضع الفاتح افتراضي)</option>
                      <option value="auto" ${String(prot.fx_night_atmosphere ?? s.fx_night_atmosphere ?? 'off') === 'auto' ? 'selected' : ''}>🌗 تلقائي ليلاً</option>
                      <option value="always_on" ${String(prot.fx_night_atmosphere ?? s.fx_night_atmosphere ?? 'off') === 'always_on' ? 'selected' : ''}>🌙 مفعّلة دائماً</option>
                    </select>
                  </div>
                </div>
                <div class="inline-row" style="flex-wrap:wrap;margin-top:6px;">
                  <button type="button" id="ownerSaveLuxuryFxBtn" class="btn-primary btn-sm">💾 حفظ المؤثرات للجميع</button>
                </div>
              </div>
              ${(() => {
                const introCfg = (typeof rawCtx.getOwnerProfileIntro === 'function' ? rawCtx.getOwnerProfileIntro() : null) || { enabled: false, mediaUrl: '', loaded: false };
                const hasIntroUrl = Boolean(introCfg.mediaUrl);
                const isIntroOn = Boolean(introCfg.enabled && hasIntroUrl);
                return `
                  <div class="owner-suite-section owner-profile-intro-admin-card" id="ownerProfileIntroAdminBox">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                      <h4 style="margin:0;"><i class="fa-solid fa-film" style="color:#fbbf24;"></i> انيميشن الملف الشخصي للمالك</h4>
                      <button type="button" id="ownerProfileIntroToggleBtn" class="${isIntroOn ? 'btn-primary' : 'btn-secondary'} btn-xs" data-enabled="${isIntroOn ? '1' : '0'}">${isIntroOn ? '🟢 مفعّل' : '⚫ متوقف'}</button>
                    </div>
                    <div class="muted" style="font-size:12px;">يعرض صورة متحركة (GIF أو WebP) بإطار ذهبي فوق بطاقة ملف المالك لمدة 3 ثوانٍ عند فتحه (بحد أقصى 5 ميجابايت).</div>
                    <div class="inline-row" style="align-items:center;gap:10px;flex-wrap:wrap;">
                      <img id="ownerProfileIntroPreviewImg" src="${hasIntroUrl ? escapeHtml(introCfg.mediaUrl) : 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E'}" class="owner-profile-intro-preview-thumb ${hasIntroUrl ? '' : 'hidden'}" alt="معاينة انيميشن المالك" />
                      <input type="text" id="ownerProfileIntroUrlInput" value="${escapeHtml(introCfg.mediaUrl || '')}" placeholder="رابط مباشر لصورة GIF أو WebP (https://...)" style="flex:1;min-width:190px;" />
                    </div>
                    <div class="inline-row" style="flex-wrap:wrap;gap:8px;">
                      <label for="ownerProfileIntroFileInput" class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-cloud-arrow-up"></i> رفع GIF / WebP (5MB)</label>
                      <input type="file" id="ownerProfileIntroFileInput" accept="image/gif,image/webp,.gif,.webp" style="display:none;" />
                      <button type="button" id="ownerProfileIntroSaveBtn" class="btn-primary btn-xs"><i class="fa-solid fa-floppy-disk"></i> حفظ</button>
                      <button type="button" id="ownerProfileIntroDeleteBtn" class="btn-danger btn-xs ${hasIntroUrl ? '' : 'hidden'}"><i class="fa-solid fa-trash"></i> حذف الصورة</button>
                    </div>
                  </div>
                `;
              })()}
            ` : ''}
            ${canPub ? `
              <div class="news-composer">
                <strong>📰 نشر خبر جديد</strong>
                <textarea id="admNewsContent" rows="2" placeholder="اكتب نص الخبر هنا..."></textarea>
                <div class="inline-row">
                  <input type="file" id="admNewsFile" accept="image/gif,image/webp,image/png,image/jpeg,image/*" />
                  <button type="button" id="admNewsPublishBtn" class="btn-primary btn-sm">🚀 نشر</button>
                </div>
                <div class="news-feed-list" style="margin-top:6px;">
                  ${(ov.news || []).map((n) => `
                    <div class="admin-list-card"><div><strong>${escapeHtml(n.title || (n.content || '').slice(0, 48) || 'خبر')}</strong>${n.title ? `<div class="muted">${escapeHtml((n.content || '').slice(0, 80))}</div>` : ''}</div><button type="button" class="btn-danger btn-xs adm-del-news-btn" data-nid="${n.id}">حذف</button></div>
                  `).join('') || '<div class="muted">لا توجد أخبار.</div>'}
                </div>
              </div>
            ` : ''}
            ${canEditFull ? (() => {
              const curEmojiPx = Math.max(24, Math.min(120, Math.round(Number(s.chat_emoji_size) || 28)));
              const orgSectionsMeta = [
                { key: 'custom', label: 'ملصقات مخصصة', icon: 'fa-solid fa-icons' },
                { key: 'faces', label: 'وجوه', icon: 'fa-regular fa-face-laugh' },
                { key: 'hearts', label: 'قلوب وورود', icon: 'fa-solid fa-heart' },
                { key: 'arabic_stickers', label: 'ملصقات عربية', icon: 'fa-solid fa-hand-sparkles' },
                { key: 'animated', label: 'متحركة', icon: 'fa-solid fa-wand-sparkles' }
              ];
              const activeOrgSec = orgSectionsMeta.some((x) => x.key === state.adminEmojiOrgTab)
                ? state.adminEmojiOrgTab
                : 'custom';
              return `
              <div class="owner-suite-section" style="border-color:rgba(16,185,129,0.42);">
                <h4><i class="fa-solid fa-up-right-and-down-left-from-center" style="color:#10b981;"></i> التحكم بحجم الإيموجيات والملصقات في الدردشة (24px – 120px)</h4>
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:6px;">
                  <input type="range" id="admEmojiSizeRange" min="24" max="120" step="1" value="${curEmojiPx}" style="flex:1;min-width:150px;accent-color:#10b981;" />
                  <div class="inline-row" style="gap:4px;align-items:center;">
                    <input type="number" id="admEmojiSizeNum" min="24" max="120" step="1" value="${curEmojiPx}" style="width:76px;text-align:center;font-weight:800;" />
                    <span class="muted" style="font-size:12px;font-weight:700;">px</span>
                  </div>
                  <button type="button" id="admSaveEmojiSizeBtn" class="btn-primary btn-sm"><i class="fa-solid fa-floppy-disk"></i> حفظ المقاس في Firebase</button>
                </div>
                <div id="admEmojiSizeLivePreview" style="margin-top:8px;padding:8px 12px;border-radius:10px;background:rgba(15,23,42,0.58);border:1px solid rgba(16,185,129,0.28);display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:48px;"></div>
              </div>
              <div class="news-composer" id="admEmojiManagerWrap">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong>➕ رفع وإدارة وترتيب الإيموجيات والملصقات والأقسام</strong>
                  <button type="button" id="admResetEmojiLayoutBtn" class="btn-secondary btn-xs" title="استعادة الترتيب الافتراضي للأقسام دون حذف أي ملصق"><i class="fa-solid fa-rotate-left"></i> استعادة الترتيب الافتراضي</button>
                </div>
                <div class="inline-row" style="flex-wrap:wrap;gap:8px;align-items:center;">
                  <input type="text" id="admEmojiCode" placeholder="الكود مثال: :وردة: (اختياري للحزم)" style="flex:1;min-width:140px;" />
                  <select id="admEmojiUploadCat" title="القسم المستهدف عند الرفع" style="min-width:130px;">
                    ${orgSectionsMeta.map((sec) => `<option value="${sec.key}" ${sec.key === activeOrgSec ? 'selected' : ''}>قسم: ${escapeHtml(sec.label)}</option>`).join('')}
                  </select>
                  <label for="admEmojiFile" class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-mobile-screen-button"></i> رفع فيسات / GIF من الجوال</label>
                  <input type="file" id="admEmojiFile" multiple accept="image/gif,image/webp,image/png,image/jpeg,image/svg+xml,image/*" style="display:none;" />
                  <span id="admEmojiFilesLbl" class="muted" style="font-size:11px;"></span>
                  <button type="button" id="admAddEmojiBtn" class="btn-primary btn-sm">إضافة / رفع</button>
                </div>
                ${isOwner ? (() => {
                  const secNames = typeof rawCtx.getEmojiSectionNames === 'function'
                    ? (rawCtx.getEmojiSectionNames() || {})
                    : (state.emojiSectionNames || {});
                  return `
                    <div id="admEmojiSectionNamesBox" class="owner-emoji-sec-names-box">
                      <div class="owner-emoji-sec-names-head">
                        <span><i class="fa-solid fa-pen-to-square" style="color:#fbbf24;"></i> تغيير أسماء أقسام الإيموجي (اترك الحقل فارغاً للإبقاء على الأيقونة الافتراضية)</span>
                        <button type="button" id="admSaveEmojiSecNamesBtn" class="btn-primary btn-xs"><i class="fa-solid fa-floppy-disk"></i> حفظ الأسماء</button>
                      </div>
                      <div class="owner-emoji-sec-names-grid">
                        ${orgSectionsMeta.map((sec) => `
                          <label class="owner-emoji-sec-name-item">
                            <span><i class="${sec.icon}"></i> ${escapeHtml(sec.label)}</span>
                            <input type="text" class="adm-emoji-sec-name-inp" data-sec-key="${sec.key}" maxlength="32" value="${escapeHtml(secNames[sec.key] || '')}" placeholder="افتراضي: أيقونة ${escapeHtml(sec.label)}" />
                          </label>
                        `).join('')}
                      </div>
                    </div>
                  `;
                })() : ''}
                <div id="admEmojiOrgTabs" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;"></div>
                <div id="admEmojiOrgList" style="display:flex;flex-direction:column;gap:6px;margin-top:8px;max-height:360px;overflow-y:auto;padding-left:2px;"></div>
              </div>
              `;
            })() : ''}
          </div>
        ` : ''}

        ${isOwner ? `
          <div id="cmdMem_engagement" class="${sub === 'engagement' ? '' : 'hidden'}" style="display:flex;flex-direction:column;gap:10px;">
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-gavel"></i> ردع وتحكم فوري بالأعضاء</h4>
              <select id="ownerModTargetSel">${targetOpts || '<option value="">لا يوجد أعضاء</option>'}</select>
              <div class="inline-row" style="flex-wrap:wrap;">
                <button type="button" id="ownerShadowMuteOnBtn" class="btn-secondary btn-xs">كتم صامت</button>
                <button type="button" id="ownerShadowMuteOffBtn" class="btn-secondary btn-xs">فك الكتم الصامت</button>
                <button type="button" id="ownerFreezeUserOnBtn" class="btn-danger btn-xs">تجميد تام</button>
                <button type="button" id="ownerFreezeUserOffBtn" class="btn-secondary btn-xs">فك التجميد</button>
              </div>
              <div class="inline-row" style="flex-wrap:wrap;">
                <select id="ownerMoveDestRoomSel" style="flex:1">${roomOpts}</select>
                <button type="button" id="ownerMoveUserBtn" class="btn-primary btn-xs">سحب ونقل للغرفة</button>
              </div>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-bullhorn"></i> إعلان إداري عاجل وتثبيت ملكي</h4>
              <input type="text" id="ownerBroadcastTitle" value="📢 إعلان إداري عاجل" placeholder="عنوان الإعلان" />
              <textarea id="ownerBroadcastMsg" rows="2" placeholder="اكتب نص الإعلان العاجل..."></textarea>
              <div class="form-grid-2">
                <div>
                  <label class="muted">لون النص</label>
                  <input type="color" id="ownerBroadcastColor" value="#fef3c7" />
                </div>
                <div>
                  <label class="muted">نوع الخط</label>
                  <select id="ownerBroadcastFont">
                    ${BROADCAST_FONT_OPTIONS.map((f) => `<option value="${escapeHtml(f.id)}">${escapeHtml(f.label)}</option>`).join('')}
                  </select>
                </div>
              </div>
              <div>
                <label class="muted">تصميم إطار البث العاجل:</label>
                <div class="broadcast-style-grid" id="ownerBroadcastStyleGrid">
                  ${CARD_STYLE_OPTIONS.map((st, i) => `
                    <button type="button" class="broadcast-style-chip ${i === 1 ? 'active' : ''}" data-bc-style="${st.id}">${escapeHtml(st.label)}</button>
                  `).join('')}
                </div>
                <input type="hidden" id="ownerBroadcastStyle" value="breaking_glow" />
              </div>
              <div>
                <label class="muted">معاينة البث الفوري:</label>
                <div id="ownerBroadcastPreview" class="broadcast-preview-box broadcast-style-breaking_glow" style="color:#fef3c7;font-family:Cairo, sans-serif;">
                  <div class="msg-broadcast-title">📢 إعلان إداري عاجل</div>
                  <div class="msg-broadcast-body">معاينة نص الإعلان العاجل قبل الإرسال</div>
                </div>
              </div>
              <button type="button" id="ownerBroadcastBtn" class="btn-primary btn-sm"><i class="fa-solid fa-rocket"></i> بث عاجل للجميع</button>
              <hr style="border:none;border-top:1px solid rgba(148,163,184,0.22);" />
              <select id="ownerPinRoomSel">${roomOpts}</select>
              <input type="text" id="ownerPinText" placeholder="نص الرسالة المثبتة أعلى الغرفة (فارغ للإزالة)" />
              <button type="button" id="ownerPinBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-thumbtack"></i> حفظ التثبيت الملكي</button>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-masks-theater"></i> الإرسال باسم النظام أو عضو آخر</h4>
              <div class="form-grid-2">
                <select id="ownerSendAsRoom">${roomOpts}</select>
                <select id="ownerSendAsMode"><option value="system">🛡️ باسم النظام الرسمي</option><option value="user">🎭 نيابة عن عضو</option></select>
              </div>
              <select id="ownerSendAsTarget">${targetOpts || '<option value="">اختر عضواً</option>'}</select>
              <input type="text" id="ownerSendAsText" placeholder="اكتب نص الرسالة..." />
              <button type="button" id="ownerSendAsBtn" class="btn-secondary btn-sm">إرسال الرسالة</button>
            </div>
            <div class="owner-suite-section">
              <h4><i class="fa-solid fa-coins"></i> المطر الذهبي، صندوق الحظ، والتعزيز</h4>
              <div class="form-grid-2">
                <select id="ownerRainRoomSel"><option value="all">🌟 جميع الغرف</option>${roomOpts}</select>
                <input type="number" id="ownerRainAmount" value="100" min="10" max="10000" />
              </div>
              <button type="button" id="ownerRainBtn" class="btn-primary btn-sm"><i class="fa-solid fa-cloud-showers-heavy"></i> إطلاق المطر الذهبي</button>
              <label class="switch-label"><input type="checkbox" id="ownerLuckyEnabled" ${prot.lucky_box_enabled !== 0 ? 'checked' : ''} /><span>تفعيل صندوق الحظ اليومي</span></label>
              <div class="form-grid-2">
                <div><label class="muted">أقل جائزة</label><input type="number" id="ownerLuckyMin" value="${Number(prot.lucky_box_min) || 50}" min="10" /></div>
                <div><label class="muted">أكبر جائزة</label><input type="number" id="ownerLuckyMax" value="${Number(prot.lucky_box_max) || 500}" min="10" /></div>
                <div><label class="muted">الرقم الإضافي لعدّاد المتواجدين (+)</label><input type="number" id="ownerOnlineBoost" value="${Math.max(0, Math.floor(Number(prot.online_boost) || 0))}" min="0" max="5000" step="1" /></div>
                <div><label class="muted">مكافأة الدعوة</label><input type="number" id="ownerRefBonus" value="${Number(prot.referral_bonus) || 200}" min="0" max="10000" /></div>
              </div>
              <button type="button" id="ownerSaveBoostsBtn" class="btn-primary btn-sm">حفظ إعدادات التنشيط</button>
            </div>
          </div>
        ` : ''}
      `;

      body.querySelectorAll('.cmd-subpill').forEach((b) => {
        b.addEventListener('click', () => {
          state.activeAdminSubTab = { ...(state.activeAdminSubTab || {}), members_control: b.dataset.sub };
          renderMembersControlTab(body, ov, suite, isOwner);
        });
      });
      body.querySelectorAll('.owner-ban-ip-btn').forEach((b) => {
        b.addEventListener('click', () => {
          runOwnerCmdAction({ action: 'ban_ip', ipAddress: b.dataset.ip, deviceId: b.dataset.dev, targetKey: b.dataset.tk, reason: 'حظر IP / جهاز من المالك' }, 'تم حظر IP والجهاز نهائياً!', 'members_control', 'detector');
        });
      });
      const openInlineUserBox = (uid, title, bodyHtml, confirmText, danger, onConfirm, explicitCardEl = null) => {
        body.querySelectorAll('.adm-user-inline-box').forEach((b) => { b.innerHTML = ''; b.classList.add('hidden'); });
        const box = explicitCardEl
          ? explicitCardEl.querySelector('.adm-user-inline-box')
          : body.querySelector(`.adm-user-inline-box[data-uid="${String(uid ?? '').replace(/"/g, '\\"')}"]`);
        if (!box) return;
        box.classList.remove('hidden');
        box.innerHTML = `
          <div class="adm-user-inline-head"><span>${title}</span><button type="button" class="btn-secondary btn-xs adm-inline-cancel-btn" style="padding:2px 7px;min-height:24px;">✕</button></div>
          ${bodyHtml}
          <div class="inline-row" style="justify-content:flex-end;">
            <button type="button" class="btn-secondary btn-xs adm-inline-cancel-btn">إلغاء</button>
            <button type="button" class="${danger ? 'btn-danger' : 'btn-primary'} btn-xs adm-inline-confirm-btn">${escapeHtml(confirmText)}</button>
          </div>
        `;
        box.querySelectorAll('.adm-inline-cancel-btn').forEach((c) => c.addEventListener('click', () => { box.innerHTML = ''; box.classList.add('hidden'); }));
        box.querySelector('.adm-inline-confirm-btn')?.addEventListener('click', () => onConfirm(box));
      };

      $('admCreateUserBtn')?.addEventListener('click', async () => {
        try {
          await api('/api/admin/users', {
            method: 'POST',
            body: { username: $('admNewUsername').value, displayName: $('admNewDisplay').value, email: $('admNewEmail').value, password: $('admNewPass').value, role: $('admNewRole').value }
          });
          showToast('تم إنشاء الحساب بنجاح!');
          refreshPanel('members_control', null, 'detector');
        } catch (err) { showToast(err.message, true); }
      });
      body.querySelectorAll('.adm-save-role-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.uid);
          const sel = body.querySelector(`.adm-user-role-sel[data-uid="${uid}"]`);
          const targetUser = (ov.users || []).find((x) => Number(x.id) === uid);
          const prevRole = targetUser?.role;
          const nextRole = sel?.value;
          try {
            await api(`/api/admin/users/${uid}`, { method: 'PUT', body: { role: nextRole, roomId: state.currentRoom?.id || 'general' } });
            showToast('تم تحديث الرتبة!');
            refreshPanel('members_control', null, 'detector');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.adm-edit-full-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const uid = Number(btn.dataset.uid);
          const targetUser = (ov.users || []).find((x) => Number(x.id) === uid);
          if (!targetUser) return;
          const htmlBody = `
            <div class="adm-full-edit-grid">
              <div><label class="muted">الاسم المعروض</label><input type="text" class="adm-fe-display" value="${escapeHtml(targetUser.displayName || '')}" maxlength="28" /></div>
              <div><label class="muted">اسم المستخدم</label><input type="text" class="adm-fe-username" value="${escapeHtml(targetUser.username || '')}" maxlength="24" /></div>
              <div><label class="muted">البريد الإلكتروني</label><input type="email" class="adm-fe-email" value="${escapeHtml(targetUser.email || '')}" /></div>
              <div><label class="muted">كلمة مرور جديدة (اختياري)</label><input type="password" class="adm-fe-pass" placeholder="اتركه فارغاً دون تغيير" /></div>
              ${canGiveCoins ? `<div><label class="muted">رصيد الروبي</label><input type="number" class="adm-fe-coins" min="0" value="${Number(targetUser.coins || 0)}" /></div>` : ''}
              ${canSetRank ? `<div><label class="muted">الرتبة</label><select class="adm-fe-role" ${targetUser.isSupremeOwner && !isOwner ? 'disabled' : ''}>${buildAssignableRankOptions(targetUser.role)}</select></div>` : ''}
            </div>
            <div class="adm-media-ctrl-row">
              ${targetUser.avatarUrl ? `<img src="${escapeHtml(targetUser.avatarUrl)}" alt="avatar" />` : '<span class="muted">بدون صورة</span>'}
              <input type="text" class="adm-fe-avatar-url" value="${escapeHtml(targetUser.avatarUrl || '')}" placeholder="رابط الصورة الشخصية (https://...)" style="flex:1;min-width:150px;" />
              <label class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-upload"></i> رفع صورة<input type="file" class="adm-fe-avatar-file" accept="image/*" style="display:none;" /></label>
              <button type="button" class="btn-primary btn-xs adm-fe-save-media-btn" data-kind="avatar">حفظ الرابط</button>
              <button type="button" class="btn-danger btn-xs adm-fe-del-media-btn" data-kind="avatar">حذف الصورة</button>
            </div>
            <div class="adm-media-ctrl-row">
              ${targetUser.coverUrl ? `<img src="${escapeHtml(targetUser.coverUrl)}" alt="cover" />` : '<span class="muted">بدون غلاف</span>'}
              <input type="text" class="adm-fe-cover-url" value="${escapeHtml(targetUser.coverUrl || '')}" placeholder="رابط صورة الغلاف (https://...)" style="flex:1;min-width:150px;" />
              <label class="btn-secondary btn-xs" style="cursor:pointer;"><i class="fa-solid fa-upload"></i> رفع غلاف<input type="file" class="adm-fe-cover-file" accept="image/*" style="display:none;" /></label>
              <button type="button" class="btn-primary btn-xs adm-fe-save-media-btn" data-kind="cover">حفظ الغلاف</button>
              <button type="button" class="btn-danger btn-xs adm-fe-del-media-btn" data-kind="cover">حذف الغلاف</button>
            </div>
            ${isOwner && Array.isArray(ov.framesCatalog) && ov.framesCatalog.length > 1 ? `
              <div class="adm-media-ctrl-row">
                <span class="muted"><i class="fa-solid fa-crown" style="color:#f59e0b;"></i> منح وتطبيق إطار:</span>
                <select class="adm-fe-frame-sel" style="flex:1;min-width:150px;">
                  ${ov.framesCatalog.filter((f) => f && f.id !== 'none').map((f) => `<option value="${escapeHtml(f.id)}" ${f.id === targetUser.avatarFrame ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
                </select>
                <button type="button" class="btn-primary btn-xs adm-fe-grant-frame-btn">تطبيق الإطار</button>
              </div>
            ` : ''}
          `;
          openInlineUserBox(uid, `تعديل شامل وإدارة صور "${escapeHtml(targetUser.displayName)}"`, htmlBody, 'حفظ البيانات', false, async (box) => {
            const avatarUrlVal = (box.querySelector('.adm-fe-avatar-url')?.value || '').trim();
            const coverUrlVal = (box.querySelector('.adm-fe-cover-url')?.value || '').trim();
            if (avatarUrlVal && !isSafeHttpsOrLocalUrlClient(avatarUrlVal, true)) {
              return showToast('رابط الصورة الشخصية غير صالح (يجب أن يكون https:// أو مساراً محلياً).', true);
            }
            if (coverUrlVal && !isSafeHttpsOrLocalUrlClient(coverUrlVal, true)) {
              return showToast('رابط الغلاف غير صالح (يجب أن يكون https:// أو مساراً محلياً).', true);
            }
            const payload = {
              displayName: (box.querySelector('.adm-fe-display')?.value || '').trim(),
              username: (box.querySelector('.adm-fe-username')?.value || '').trim(),
              email: (box.querySelector('.adm-fe-email')?.value || '').trim(),
              avatarUrl: avatarUrlVal,
              coverUrl: coverUrlVal
            };
            const passVal = box.querySelector('.adm-fe-pass')?.value || '';
            if (passVal) {
              if (passVal.length < 5) return showToast('كلمة المرور يجب أن تكون 5 أحرف على الأقل.', true);
              payload.password = passVal;
            }
            const coinsInp = box.querySelector('.adm-fe-coins');
            if (coinsInp) payload.coins = Math.max(0, Number(coinsInp.value) || 0);
            const roleSel = box.querySelector('.adm-fe-role');
            if (roleSel && roleSel.value) payload.role = roleSel.value;
            const prevRole = targetUser.role;
            const prevCoins = Number(targetUser?.coins || 0);
            try {
              await api(`/api/admin/users/${uid}`, { method: 'PUT', body: { ...payload, roomId: state.currentRoom?.id || 'general' } });
              showToast('تم حفظ جميع بيانات العضو بنجاح!');
              const addedRuby = payload.coins !== undefined ? Math.trunc(Number(payload.coins) - prevCoins) : 0;
              if (addedRuby > 0 && typeof rawCtx.broadcastRubyGift === 'function') {
                rawCtx.broadcastRubyGift({
                  targetKey: `user:${uid}`,
                  targetName: payload.displayName || targetUser?.displayName || targetUser?.name || targetUser?.username || 'عضو',
                  targetFirebaseUid: targetUser?.firebaseUid || '',
                  amount: addedRuby,
                  roomId: state.currentRoom?.id || 'general',
                  roomName: state.currentRoom?.name || 'الغرفة العامة'
                }).catch(() => {});
              }
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
          });
          const box = body.querySelector(`.adm-user-inline-box[data-uid="${uid}"]`);
          if (!box) return;
          box.querySelector('.adm-fe-grant-frame-btn')?.addEventListener('click', async () => {
            const frameId = box.querySelector('.adm-fe-frame-sel')?.value || '';
            if (!frameId) return showToast('اختر إطاراً أولاً.', true);
            try {
              await api('/api/admin/store/grant', { method: 'POST', body: { userId: uid, frameId, durationType: 'permanent' } });
              showToast('تم منح وتطبيق الإطار للعضو بنجاح!');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
          });
          box.querySelector('.adm-fe-avatar-file')?.addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const processed = await processAdminMediaFile(file, 'avatar');
              await api(`/api/admin/users/${uid}/media`, {
                method: 'POST',
                timeoutMs: 0,
                body: { kind: 'avatar', imageData: processed.dataUrl, fileName: processed.fileName || 'avatar.png' }
              });
              showToast('تم الحفظ ✓ — تم رفع وتحديث الصورة الشخصية للعضو.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err?.message || 'تعذر حفظ الصورة.', true); }
            finally { e.target.value = ''; }
          });
          box.querySelector('.adm-fe-cover-file')?.addEventListener('change', async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const processed = await processAdminMediaFile(file, 'cover');
              await api(`/api/admin/users/${uid}/media`, {
                method: 'POST',
                timeoutMs: 0,
                body: { kind: 'cover', imageData: processed.dataUrl, fileName: processed.fileName || 'cover.jpg' }
              });
              showToast('تم الحفظ ✓ — تم رفع وتحديث صورة الغلاف للعضو.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err?.message || 'تعذر حفظ الغلاف.', true); }
            finally { e.target.value = ''; }
          });
          box.querySelectorAll('.adm-fe-save-media-btn').forEach((mbtn) => {
            mbtn.addEventListener('click', async () => {
              const kind = mbtn.dataset.kind;
              const urlVal = (box.querySelector(kind === 'cover' ? '.adm-fe-cover-url' : '.adm-fe-avatar-url')?.value || '').trim();
              if (!isSafeHttpsOrLocalUrlClient(urlVal, true)) {
                return showToast('الرابط يجب أن يبدأ بـ https:// أو يكون محلياً.', true);
              }
              try {
                await api(`/api/admin/users/${uid}/media`, { method: 'POST', body: { kind, mode: 'url', url: urlVal } });
                showToast(kind === 'cover' ? 'تم حفظ رابط الغلاف.' : 'تم حفظ رابط الصورة.');
                refreshPanel('members_control', null, 'detector');
              } catch (err) { showToast(err.message, true); }
            });
          });
          box.querySelectorAll('.adm-fe-del-media-btn').forEach((mbtn) => {
            mbtn.addEventListener('click', async () => {
              const kind = mbtn.dataset.kind;
              try {
                await api(`/api/admin/users/${uid}/media`, { method: 'POST', body: { kind, mode: 'delete' } });
                showToast(kind === 'cover' ? 'تم حذف الغلاف.' : 'تم حذف الصورة الشخصية.');
                refreshPanel('members_control', null, 'detector');
              } catch (err) { showToast(err.message, true); }
            });
          });
        });
      });

      body.querySelectorAll('.adm-rename-user-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const uid = Number(btn.dataset.uid);
          openInlineUserBox(uid, 'تغيير الاسم المعروض', `<input type="text" class="adm-inline-rename-inp" value="${escapeHtml(btn.dataset.cur || '')}" maxlength="28" />`, 'حفظ', false, async (box) => {
            const nextName = (box.querySelector('.adm-inline-rename-inp')?.value || '').trim();
            if (nextName.length < 2) return showToast('أدخل اسماً من حرفين على الأقل.', true);
            try {
              await api(`/api/admin/users/${uid}`, { method: 'PUT', body: { displayName: nextName } });
              showToast('تم تحديث الاسم المعروض!');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
          });
        });
      });
      body.querySelectorAll('.adm-give-coins-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.uid);
          const targetUser = (ov.users || []).find((x) => Number(x.id) === uid);
          try {
            await api('/api/mod/give-coins', { method: 'POST', body: { userId: uid, amount: 500 } });
            showToast('تم إرسال +500 روبي للعضو.');
            if (typeof rawCtx.broadcastRubyGift === 'function') {
              rawCtx.broadcastRubyGift({
                targetKey: `user:${uid}`,
                targetName: targetUser?.displayName || targetUser?.name || targetUser?.username || 'عضو',
                targetFirebaseUid: targetUser?.firebaseUid || '',
                amount: 500,
                roomId: state.currentRoom?.id || 'general',
                roomName: state.currentRoom?.name || 'الغرفة العامة'
              }).catch(() => {});
            }
            refreshPanel('members_control', null, 'detector');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.adm-toggle-isbanned-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.uid);
          const nextBanned = btn.dataset.banned !== '1';
          try {
            await api(`/api/admin/users/${uid}`, { method: 'PUT', body: { isBanned: nextBanned } });
            showToast(nextBanned ? 'تم تفعيل حظر isBanned وطرد العضو فوراً.' : 'تم إلغاء حظر isBanned بنجاح.');
            refreshPanel('members_control', null, 'detector');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.adm-ghost-user-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const next = btn.dataset.ghosted !== '1';
          try {
            await api('/api/admin/ghost', { method: 'POST', body: { userId: Number(btn.dataset.uid), enabled: next } });
            showToast(next ? 'تم تفعيل وضع الشبح.' : 'تم إلغاء وضع الشبح.');
            refreshPanel('members_control', null, 'detector');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.adm-xban-user-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.uid);
          if (isOwner) {
            try {
              await api('/api/admin/ban', { method: 'POST', body: { targetKey: `user:${uid}`, reason: 'بقرار من المالك', banType: 'xban' } });
              showToast('تم تنفيذ الإكس باند الشامل بنجاح.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
            return;
          }
          openInlineUserBox(uid, `إكس باند شامل "${escapeHtml(btn.dataset.uname)}"`, `<input type="text" class="adm-inline-ban-reason" placeholder="سبب الإكس باند..." />`, 'تأكيد إكس باند', true, async (box) => {
            const reason = (box.querySelector('.adm-inline-ban-reason')?.value || '').trim();
            if (reason.length < 2) return showToast('يرجى كتابة السبب.', true);
            try {
              await api('/api/admin/ban', { method: 'POST', body: { targetKey: `user:${uid}`, reason, banType: 'xban' } });
              showToast('تم تنفيذ الإكس باند الشامل بنجاح.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
          });
        });
      });
      body.querySelectorAll('.adm-ban-user-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const uid = Number(btn.dataset.uid);
          if (isOwner) {
            try {
              await api('/api/admin/ban', { method: 'POST', body: { targetKey: `user:${uid}`, reason: 'بقرار من المالك', banType: 'device' } });
              showToast('تم تنفيذ حظر الجهاز والمتصفح الذكي بنجاح.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
            return;
          }
          const html = `
            <select class="adm-inline-ban-type" style="margin-bottom:6px;">
              <option value="device">📱 حظر ذكي للجهاز والمتصفح (يمنع الزائر والحساب الجديد حتى مع VPN)</option>
              <option value="account">👤 حظر الحساب فقط (لا يمس الأجهزة والشبكات المشتركة)</option>
              <option value="xban">🛡️ حظر شامل X-Ban (حساب + جهاز + متصفح + IP)</option>
            </select>
            <input type="text" class="adm-inline-ban-reason" placeholder="سبب الحظر..." />
          `;
          openInlineUserBox(uid, `الحظر الذكي لـ "${escapeHtml(btn.dataset.uname)}"`, html, 'تأكيد الحظر', true, async (box) => {
            const banType = box.querySelector('.adm-inline-ban-type')?.value || 'device';
            const reason = (box.querySelector('.adm-inline-ban-reason')?.value || '').trim();
            if (reason.length < 2) return showToast('يرجى كتابة السبب.', true);
            try {
              await api('/api/admin/ban', { method: 'POST', body: { targetKey: `user:${uid}`, reason, banType } });
              showToast(banType === 'device' ? 'تم تنفيذ حظر الجهاز والمتصفح الذكي بنجاح.' : banType === 'xban' ? 'تم تنفيذ الحظر الشامل (X-Ban).' : 'تم حظر الحساب بنجاح.');
              refreshPanel('members_control', null, 'detector');
            } catch (err) { showToast(err.message, true); }
          });
        });
      });
      body.querySelectorAll('.adm-del-user-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const rawUid = String(btn.dataset.uid ?? '').trim();
          const username = String(btn.dataset.username ?? '').trim();
          const email = String(btn.dataset.email ?? '').trim();
          const label = btn.dataset.uname || username || email || 'حساب يتيم';
          const cardEl = btn.closest('.admin-list-card');
          openInlineUserBox(rawUid, `حذف حساب "${escapeHtml(label)}" نهائياً؟`, '<div class="muted">لا يمكن التراجع عن الحذف النهائي (سيتم الحذف من الذاكرة والحزم المجمّعة والنسخة الاحتياطية فوراً).</div>', 'تأكيد الحذف', true, async () => {
            try {
              const targetSegment = encodeURIComponent(rawUid || '__orphan__');
              await api(`/api/admin/users/${targetSegment}`, {
                method: 'DELETE',
                body: { id: rawUid, username, email }
              });
              showToast('تم حذف الحساب نهائياً.');
              refreshPanel('members_control', null, 'detector', false, true);
            } catch (err) { showToast(err.message, true); }
          }, cardEl);
        });
      });

      if (canBank && sub === 'bank') {
        const loadBankUsers = async (query = '') => {
          const listEl = $('bankResultsList');
          if (!listEl) return;
          listEl.innerHTML = '<div class="muted" style="text-align:center;padding:12px;">جاري البحث...</div>';
          try {
            const res = await api(`/api/owner/bank/search?q=${encodeURIComponent(query)}`);
            const usersList = res?.users || [];
            listEl.innerHTML = usersList.length ? usersList.map((bu) => `
              <div class="bank-user-card" data-bank-uk="${escapeHtml(bu.key)}">
                <div class="bank-user-top">
                  <div><strong>${escapeHtml(bu.displayName)} (@${escapeHtml(bu.username)})</strong><div style="margin-top:2px;">${roleBadgeHTML(bu.role)}</div></div>
                  <div class="bank-balance-pills">
                    <span class="bank-balance-pill"><i class="fa-solid fa-gem" style="color:#f43f5e;"></i> <span class="bank-cur-coins">${Number(bu.coins || 0)}</span> روبي</span>
                    <span class="bank-balance-pill"><i class="fa-solid fa-fire" style="color:#fb923c;"></i> <span class="bank-cur-act">${Number(bu.activityPoints || 0)}</span> تفاعل</span>
                  </div>
                </div>
                <div class="bank-adjust-controls">
                  <div><label class="muted">كمية الروبي</label><input type="number" class="bank-ruby-inp" value="100" min="0" max="1000000" /></div>
                  <div><label class="muted">نقاط التفاعل</label><input type="number" class="bank-act-inp" value="0" min="0" max="1000000" /></div>
                  <div><label class="muted">ملاحظة</label><input type="text" class="bank-note-inp" placeholder="سبب التعديل..." /></div>
                </div>
                <div class="bank-adjust-actions">
                  <button type="button" class="btn-primary btn-xs bank-apply-btn" data-dir="1"><i class="fa-solid fa-plus"></i> إضافة</button>
                  <button type="button" class="btn-danger btn-xs bank-apply-btn" data-dir="-1"><i class="fa-solid fa-minus"></i> خصم</button>
                </div>
              </div>
            `).join('') : '<div class="muted" style="text-align:center;padding:12px;">لا توجد نتائج مطابقة.</div>';
            listEl.querySelectorAll('.bank-apply-btn').forEach((btn) => {
              btn.addEventListener('click', async () => {
                const card = btn.closest('.bank-user-card');
                const targetKey = card?.dataset.bankUk;
                if (!targetKey) return;
                const dir = Number(btn.dataset.dir) || 1;
                const rubyAmt = Math.abs(Number(card.querySelector('.bank-ruby-inp')?.value) || 0);
                const actAmt = Math.abs(Number(card.querySelector('.bank-act-inp')?.value) || 0);
                const reason = (card.querySelector('.bank-note-inp')?.value || '').trim();
                if (!rubyAmt && !actAmt) return showToast('أدخل كمية أكبر من صفر.', true);
                try {
                  const adjRes = await api('/api/owner/bank/adjust', { method: 'POST', body: { targetKey, rubyDelta: dir * rubyAmt, activityDelta: dir * actAmt, reason } });
                  const matchedBankUser = usersList.find((x) => x.key === targetKey);
                  if (adjRes?.user) {
                    if (card.querySelector('.bank-cur-coins')) card.querySelector('.bank-cur-coins').textContent = String(adjRes.user.coins || 0);
                    if (card.querySelector('.bank-cur-act')) card.querySelector('.bank-cur-act').textContent = String(adjRes.user.activityPoints || 0);
                    if (state.user && state.user.key === adjRes.user.key) {
                      state.user.coins = adjRes.user.coins;
                      if (typeof rawCtx.renderUserIdentity === 'function') rawCtx.renderUserIdentity();
                    }
                  }
                  if (dir > 0 && rubyAmt > 0 && typeof rawCtx.broadcastRubyGift === 'function') {
                    rawCtx.broadcastRubyGift({
                      targetKey,
                      targetName: adjRes?.user?.displayName || matchedBankUser?.displayName || matchedBankUser?.username || 'عضو',
                      targetFirebaseUid: adjRes?.user?.firebaseUid || matchedBankUser?.firebaseUid || '',
                      amount: rubyAmt,
                      roomId: state.currentRoom?.id || 'general',
                      roomName: state.currentRoom?.name || 'الغرفة العامة'
                    }).catch(() => {});
                  }
                  showToast(dir > 0 ? 'تمت إضافة الرصيد بنجاح!' : 'تم خصم الرصيد بنجاح!');
                } catch (err) { showToast(err.message, true); }
              });
            });
          } catch (err) { listEl.innerHTML = `<div class="form-error">${escapeHtml(err.message)}</div>`; }
        };
        $('bankSearchBtn')?.addEventListener('click', () => loadBankUsers($('bankSearchInput')?.value || ''));
        $('bankSearchInput')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); loadBankUsers($('bankSearchInput')?.value || ''); } });
        loadBankUsers('');
      }

      let savedSiteLogoSnapshot = String(s.site_logo || '').trim();
      let siteLogoTouched = false;
      const updateLogoPrev = (url) => {
        const img = $('cmsSiteLogoPreview');
        if (!img) return;
        if (url) { img.src = url; img.classList.remove('hidden'); }
        else { img.src = 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E'; img.classList.add('hidden'); }
      };
      $('cmsSiteLogo')?.addEventListener('input', (e) => {
        siteLogoTouched = true;
        updateLogoPrev(e.target.value.trim());
      });
      $('cmsSiteLogoClearBtn')?.addEventListener('click', () => {
        siteLogoTouched = true;
        if ($('cmsSiteLogo')) $('cmsSiteLogo').value = '';
        updateLogoPrev('');
      });
      $('cmsSiteLogoFile')?.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const uploadLbl = document.querySelector('label[for="cmsSiteLogoFile"]');
        const prevLblHtml = uploadLbl ? uploadLbl.innerHTML : '';
        if (uploadLbl) {
          uploadLbl.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري رفع الشعار...';
          uploadLbl.style.pointerEvents = 'none';
          uploadLbl.style.opacity = '0.7';
        }
        try {
          const processed = await processAdminMediaFile(file, 'logo');
          const up = await api('/api/upload/site-logo', {
            method: 'POST',
            timeoutMs: 0,
            body: { imageData: processed.dataUrl, fileName: processed.fileName || 'site-logo.png' }
          });
          if (up?.url) {
            s.site_logo = up.url;
            savedSiteLogoSnapshot = up.url;
            siteLogoTouched = false;
            if ($('cmsSiteLogo')) $('cmsSiteLogo').value = up.url;
            updateLogoPrev(up.url);
            showToast('تم الحفظ ✓ — تم رفع وحفظ شعار الموقع وتحديث أيقونته بنجاح!');
          }
        } catch (err) { showToast(err.message, true); }
        finally {
          e.target.value = '';
          if (uploadLbl) {
            uploadLbl.innerHTML = prevLblHtml || '<i class="fa-solid fa-upload"></i> رفع شعار';
            uploadLbl.style.pointerEvents = '';
            uploadLbl.style.opacity = '';
          }
        }
      });

      $('cmsDefMsgTextColor')?.addEventListener('input', (e) => {
        e.target.dataset.customActive = '1';
        if ($('cmsDefMsgColorModeLbl')) $('cmsDefMsgColorModeLbl').textContent = `(${e.target.value})`;
      });
      $('cmsDefMsgAutoColorBtn')?.addEventListener('click', () => {
        if ($('cmsDefMsgTextColor')) $('cmsDefMsgTextColor').dataset.customActive = '0';
        if ($('cmsDefMsgColorModeLbl')) $('cmsDefMsgColorModeLbl').textContent = '(تلقائي متباين)';
      });

      $('cmsSaveBtn')?.addEventListener('click', async () => {
        const cmsSaveBtn = $('cmsSaveBtn');
        const prevCmsHtml = cmsSaveBtn ? cmsSaveBtn.innerHTML : '';
        if (cmsSaveBtn) {
          cmsSaveBtn.disabled = true;
          cmsSaveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          const logoUrl = ($('cmsSiteLogo')?.value || '').trim();
          if (logoUrl && !isSafeHttpsOrLocalUrlClient(logoUrl, true)) {
            return showToast('رابط شعار الموقع يجب أن يبدأ بـ https:// أو يكون رابطاً محلياً.', true);
          }
          const isLogoUpdated = siteLogoTouched || logoUrl !== savedSiteLogoSnapshot;
          const cmsBody = {
            site_name: ($('cmsSiteName').value || '').trim() || 'شات العرب الاصيل',
            site_description: $('cmsSiteDesc').value,
            site_logo: logoUrl,
            ...(isLogoUpdated ? { iconUpdatedAt: Date.now() } : {}),
            welcome_message: ($('cmsWelcomeMsg')?.value || '').trim(),
            top_bar_color: $('cmsTopColor').value,
            bottom_bar_color: $('cmsBotColor').value,
            button_color: $('cmsBtnColor').value,
            font_size: Number($('cmsFontSize').value),
            custom_css: $('cmsCustomCss').value,
            custom_html: $('cmsCustomHtml').value
          };
          if (isOwner) {
            if ($('cmsOwnerJoinMsg')) cmsBody.owner_join_message = $('cmsOwnerJoinMsg').value;
            if ($('cmsWelcomePosition')) cmsBody.welcome_position = $('cmsWelcomePosition').value;
            if ($('cmsWelcomeBorderStyle')) cmsBody.welcome_border_style = $('cmsWelcomeBorderStyle').value;
            if ($('cmsWelcomeFontSize')) cmsBody.welcome_font_size = $('cmsWelcomeFontSize').value;
            if ($('cmsWelcomeTextColor')) cmsBody.welcome_text_color = $('cmsWelcomeTextColor').value;
            if ($('cmsWelcomeBgColor')) cmsBody.welcome_bg_color = $('cmsWelcomeBgColor').value;
            if ($('cmsDefMsgFontFamily')) cmsBody.default_msg_font_family = $('cmsDefMsgFontFamily').value;
            if ($('cmsDefMsgFontSize')) cmsBody.default_msg_font_size = Number($('cmsDefMsgFontSize').value) || 14;
            if ($('cmsDefMsgFontStyle')) cmsBody.default_msg_font_style = $('cmsDefMsgFontStyle').value;
            if ($('cmsDefMsgTextColor')) {
              cmsBody.default_msg_text_color = $('cmsDefMsgTextColor').dataset.customActive === '1'
                ? $('cmsDefMsgTextColor').value
                : '';
            }
          }
          const res = await api('/api/admin/settings', { method: 'PUT', timeoutMs: 0, body: cmsBody });
          savedSiteLogoSnapshot = logoUrl;
          siteLogoTouched = false;
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          showToast('تم الحفظ ✓ — تم تحديث المظهر والشعار والرسالة الترحيبية!');
        } catch (err) {
          showToast(err?.message || 'تعذر حفظ إعدادات المظهر.', true);
        } finally {
          if (cmsSaveBtn && document.body.contains(cmsSaveBtn)) {
            cmsSaveBtn.disabled = false;
            cmsSaveBtn.innerHTML = prevCmsHtml || 'حفظ وتحديث المظهر';
          }
        }
      });

      const collectRadioRows = () => {
        const out = [];
        const seenUrls = new Set();
        body.querySelectorAll('.owner-radio-row').forEach((row, idx) => {
          const name = (row.querySelector('.radio-st-name')?.value || '').trim();
          const genre = (row.querySelector('.radio-st-genre')?.value || '').trim() || 'بث مباشر';
          const streamUrl = (row.querySelector('.radio-st-url')?.value || '').trim();
          const normUrl = normalizeAdminRadioUrlKey(streamUrl);
          if (name && /^https?:\/\//i.test(streamUrl) && !seenUrls.has(normUrl)) {
            seenUrls.add(normUrl);
            out.push({ id: row.dataset.rid || `radio_${idx}`, name, genre, streamUrl });
          }
        });
        return out;
      };
      body.querySelectorAll('.owner-test-radio-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const row = btn.closest('.owner-radio-row');
          const url = (row?.querySelector('.radio-st-url')?.value || '').trim();
          const name = (row?.querySelector('.radio-st-name')?.value || '').trim() || 'محطة راديو';
          toggleAdminRadioPreview(url, name, btn, showToast);
        });
      });
      $('ownerTestNewRadioBtn')?.addEventListener('click', () => {
        const btn = $('ownerTestNewRadioBtn');
        const url = ($('newRadioUrl')?.value || '').trim();
        const name = ($('newRadioName')?.value || '').trim() || 'المحطة الجديدة';
        toggleAdminRadioPreview(url, name, btn, showToast);
      });
      body.querySelectorAll('.owner-del-radio-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const row = btn.closest('.owner-radio-row');
          if (row && adminRadioPreview.activeBtn && row.contains(adminRadioPreview.activeBtn)) {
            stopAdminRadioPreview();
          }
          row?.remove();
        });
      });
      $('ownerAddRadioBtn')?.addEventListener('click', async () => {
        const name = ($('newRadioName')?.value || '').trim();
        const genre = ($('newRadioGenre')?.value || '').trim() || 'بث مباشر';
        const streamUrl = ($('newRadioUrl')?.value || '').trim();
        if (!name || !/^https?:\/\//i.test(streamUrl)) {
          return showToast('أدخل اسم المحطة ورابط بث صالح يبدأ بـ https:// أو http://.', true);
        }
        const stations = collectRadioRows();
        const normNewUrl = normalizeAdminRadioUrlKey(streamUrl);
        if (stations.some((st) => normalizeAdminRadioUrlKey(st.streamUrl) === normNewUrl)) {
          return showToast('رابط هذه المحطة مضاف مسبقاً في القائمة.', true);
        }
        stopAdminRadioPreview();
        stations.push({ id: `radio_${Date.now().toString(36)}`, name, genre, streamUrl });
        await saveAdminRadioStationsToFirebaseV3(stations, rawCtx, api).catch(() => {});
        runOwnerCmdAction({ action: 'save_radio_stations', stations }, 'تمت إضافة محطة الراديو وحفظها للجميع!', 'members_control', 'appearance');
      });
      $('ownerSaveRadiosBtn')?.addEventListener('click', async () => {
        const stations = collectRadioRows();
        if (!stations.length) return showToast('أبقِ محطة راديو واحدة صالحة على الأقل.', true);
        stopAdminRadioPreview();
        await saveAdminRadioStationsToFirebaseV3(stations, rawCtx, api).catch(() => {});
        runOwnerCmdAction({ action: 'save_radio_stations', stations }, 'تم حفظ وتحديث محطات الراديو للجميع!', 'members_control', 'appearance');
      });
      if (isOwner) {
        ensureAdminRadioCleanedV3Once(rawCtx, api, ov, suite, () => {
          if (state.activeAdminTab === 'members_control' && (state.activeAdminSubTab?.members_control || 'appearance') === 'appearance') {
            renderTab('members_control');
          }
        }).catch(() => {});
      }
      $('ownerSaveLuxuryFxBtn')?.addEventListener('click', () => runOwnerCmdAction({
        action: 'update_protections',
        protections: {
          fx_owner_galaxy_identity: $('ownerFxGalaxyToggle')?.checked ? 1 : 0,
          fx_glass_bubbles: $('ownerFxGlassToggle')?.checked ? 1 : 0,
          fx_mic_waves: $('ownerFxMicWavesToggle')?.checked ? 1 : 0,
          fx_cinematic_entrance: $('ownerFxEntranceToggle')?.checked ? 1 : 0,
          fx_typing_avatars: $('ownerFxTypingToggle')?.checked ? 1 : 0,
          fx_night_atmosphere: $('ownerFxNightSelect')?.value || 'off'
        }
      }, 'تم حفظ وتطبيق المؤثرات للجميع!', 'members_control', 'appearance'));

      if (isOwner) {
        const blankIntroSvg = 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%201%201%22%2F%3E';
        const syncOwnerIntroAdminUi = (cfg = {}) => {
          const mediaUrl = String(cfg.mediaUrl || '').trim();
          const hasUrl = Boolean(mediaUrl);
          const isOn = Boolean(cfg.enabled && hasUrl);
          const urlInp = $('ownerProfileIntroUrlInput');
          if (urlInp) urlInp.value = mediaUrl;
          const prevImg = $('ownerProfileIntroPreviewImg');
          if (prevImg) {
            prevImg.src = hasUrl ? mediaUrl : blankIntroSvg;
            prevImg.classList.toggle('hidden', !hasUrl);
          }
          const delBtn = $('ownerProfileIntroDeleteBtn');
          if (delBtn) delBtn.classList.toggle('hidden', !hasUrl);
          const toggleBtn = $('ownerProfileIntroToggleBtn');
          if (toggleBtn) {
            toggleBtn.dataset.enabled = isOn ? '1' : '0';
            toggleBtn.className = `${isOn ? 'btn-primary' : 'btn-secondary'} btn-xs`;
            toggleBtn.textContent = isOn ? '🟢 مفعّل' : '⚫ متوقف';
          }
        };

        if (typeof rawCtx.loadOwnerProfileIntroFromFirebase === 'function' && !rawCtx.getOwnerProfileIntro?.()?.loaded) {
          rawCtx.loadOwnerProfileIntroFromFirebase({ force: true })
            .then((cfg) => {
              if ($('ownerProfileIntroAdminBox') && cfg) syncOwnerIntroAdminUi(cfg);
            })
            .catch(() => {});
        }

        $('ownerProfileIntroUrlInput')?.addEventListener('input', (e) => {
          const val = String(e.target.value || '').trim();
          const prevImg = $('ownerProfileIntroPreviewImg');
          const delBtn = $('ownerProfileIntroDeleteBtn');
          if (prevImg) {
            prevImg.src = val || blankIntroSvg;
            prevImg.classList.toggle('hidden', !val);
          }
          if (delBtn) delBtn.classList.toggle('hidden', !val);
        });

        $('ownerProfileIntroFileInput')?.addEventListener('change', async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          const saveBtn = $('ownerProfileIntroSaveBtn');
          const prevHtml = saveBtn ? saveBtn.innerHTML : '';
          if (saveBtn) {
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الرفع...';
          }
          try {
            const uploadedUrl = await rawCtx.uploadOwnerProfileIntroFile(file);
            const saved = await rawCtx.saveOwnerProfileIntroToFirebase({ enabled: true, mediaUrl: uploadedUrl });
            syncOwnerIntroAdminUi(saved);
            showToast('تم رفع وتفعيل انيميشن الملف الشخصي للمالك!');
          } catch (err) {
            showToast(err.message || 'تعذر رفع الصورة المتحركة.', true);
          } finally {
            e.target.value = '';
            if (saveBtn && document.body.contains(saveBtn)) {
              saveBtn.disabled = false;
              saveBtn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ';
            }
          }
        });

        $('ownerProfileIntroSaveBtn')?.addEventListener('click', async () => {
          const url = String($('ownerProfileIntroUrlInput')?.value || '').trim();
          if (!url) {
            return showToast('أدخل رابط الصورة أو ارفع ملف GIF / WebP أولاً.', true);
          }
          const btn = $('ownerProfileIntroSaveBtn');
          const prevHtml = btn ? btn.innerHTML : '';
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
          }
          try {
            const curEnabled = $('ownerProfileIntroToggleBtn')?.dataset.enabled === '1';
            const saved = await rawCtx.saveOwnerProfileIntroToFirebase({ enabled: curEnabled, mediaUrl: url });
            syncOwnerIntroAdminUi(saved);
            showToast(saved.enabled ? 'تم حفظ وتفعيل انيميشن الملف الشخصي للمالك!' : 'تم حفظ رابط الصورة (اضغط على زر التفعيل لتشغيله).');
          } catch (err) {
            showToast(err.message || 'تعذر حفظ الإعدادات.', true);
          } finally {
            if (btn && document.body.contains(btn)) {
              btn.disabled = false;
              btn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ';
            }
          }
        });

        $('ownerProfileIntroToggleBtn')?.addEventListener('click', async () => {
          const toggleBtn = $('ownerProfileIntroToggleBtn');
          const nextEnabled = toggleBtn?.dataset.enabled !== '1';
          const curUrl = String($('ownerProfileIntroUrlInput')?.value || '').trim();
          if (nextEnabled && !curUrl) {
            return showToast('ارفع صورة متحركة أو أدخل رابطاً مباشراً أولاً.', true);
          }
          if (toggleBtn) toggleBtn.disabled = true;
          try {
            const saved = await rawCtx.saveOwnerProfileIntroToFirebase({ enabled: nextEnabled, mediaUrl: curUrl });
            syncOwnerIntroAdminUi(saved);
            showToast(saved.enabled ? 'تم تفعيل انيميشن الملف الشخصي للمالك!' : 'تم إيقاف انيميشن الملف الشخصي للمالك.');
          } catch (err) {
            showToast(err.message || 'تعذر تحديث الحالة.', true);
          } finally {
            if (toggleBtn && document.body.contains(toggleBtn)) toggleBtn.disabled = false;
          }
        });

        $('ownerProfileIntroDeleteBtn')?.addEventListener('click', async () => {
          const delBtn = $('ownerProfileIntroDeleteBtn');
          if (delBtn) delBtn.disabled = true;
          try {
            const saved = await rawCtx.saveOwnerProfileIntroToFirebase({ enabled: false, mediaUrl: '' });
            syncOwnerIntroAdminUi(saved);
            showToast('تم حذف صورة انيميشن الملف الشخصي للمالك.');
          } catch (err) {
            showToast(err.message || 'تعذر حذف الصورة.', true);
          } finally {
            if (delBtn && document.body.contains(delBtn)) delBtn.disabled = false;
          }
        });
      }

      $('admNewsPublishBtn')?.addEventListener('click', async () => {
        const pubBtn = $('admNewsPublishBtn');
        const prevHtml = pubBtn ? pubBtn.innerHTML : '';
        if (pubBtn) {
          pubBtn.disabled = true;
          pubBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري النشر...';
        }
        try {
          let imageUrl = '';
          const file = $('admNewsFile')?.files?.[0];
          if (file) {
            const processed = await processAdminMediaFile(file, 'news');
            const up = await api('/api/upload/news', {
              method: 'POST',
              timeoutMs: 0,
              body: { imageData: processed.dataUrl, fileName: processed.fileName || 'news.jpg' }
            });
            imageUrl = up.url;
          }
          await api('/api/news', { method: 'POST', timeoutMs: 0, body: { title: '', content: $('admNewsContent')?.value || '', imageUrl } });
          if ($('admNewsFile')) $('admNewsFile').value = '';
          showToast('تم الحفظ ✓ — تم نشر الخبر!');
          refreshPanel('members_control', null, 'appearance');
        } catch (err) { showToast(err?.message || 'تعذر نشر الخبر.', true); }
        finally {
          if (pubBtn && document.body.contains(pubBtn)) {
            pubBtn.disabled = false;
            pubBtn.innerHTML = prevHtml || 'نشر الخبر';
          }
        }
      });
      body.querySelectorAll('.adm-del-news-btn').forEach((b) => {
        b.addEventListener('click', async () => {
          await api(`/api/news/${b.dataset.nid}`, { method: 'DELETE' });
          refreshPanel('members_control', null, 'appearance');
        });
      });
      const renderEmojiSizePreview = () => {
        const pv = $('admEmojiSizeLivePreview');
        if (!pv) return;
        const px = Math.max(24, Math.min(120, Math.round(Number($('admEmojiSizeNum')?.value || $('admEmojiSizeRange')?.value) || 28)));
        const firstCustom = Array.isArray(ov.emojis) && ov.emojis[0]?.image_url
          ? `<img src="${escapeHtml(ov.emojis[0].image_url)}" style="width:${px}px;height:${px}px;object-fit:contain;vertical-align:middle;" alt="" />`
          : '';
        pv.innerHTML = `<span style="font-size:12.5px;color:#e2e8f0;font-weight:700;">معاينة فورية (${px}px):</span> <span style="font-size:${px}px;line-height:1.08;">😍</span> <span style="font-size:${px}px;line-height:1.08;">🌹</span> ${firstCustom}`;
      };
      $('admEmojiSizeRange')?.addEventListener('input', (e) => {
        const v = Math.max(24, Math.min(120, Math.round(Number(e.target.value) || 28)));
        if ($('admEmojiSizeNum')) $('admEmojiSizeNum').value = String(v);
        renderEmojiSizePreview();
      });
      $('admEmojiSizeNum')?.addEventListener('input', (e) => {
        const raw = Number(e.target.value);
        if (Number.isFinite(raw) && raw >= 24 && raw <= 120 && $('admEmojiSizeRange')) {
          $('admEmojiSizeRange').value = String(Math.round(raw));
        }
        renderEmojiSizePreview();
      });
      $('admEmojiSizeNum')?.addEventListener('change', (e) => {
        const v = Math.max(24, Math.min(120, Math.round(Number(e.target.value) || 28)));
        e.target.value = String(v);
        if ($('admEmojiSizeRange')) $('admEmojiSizeRange').value = String(v);
        renderEmojiSizePreview();
      });
      renderEmojiSizePreview();

      $('admSaveEmojiSizeBtn')?.addEventListener('click', async () => {
        const btn = $('admSaveEmojiSizeBtn');
        const prevHtml = btn ? btn.innerHTML : '';
        const px = Math.max(24, Math.min(120, Math.round(Number($('admEmojiSizeNum')?.value || $('admEmojiSizeRange')?.value) || 28)));
        if (btn) {
          btn.disabled = true;
          btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
        }
        try {
          const res = await api('/api/admin/settings', { method: 'PUT', body: { chat_emoji_size: px } });
          if (res?.settings) {
            ov.settings = res.settings;
            if (typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          }
          showToast(`تم حفظ مقاس الإيموجيات والملصقات (${px}px) في Firebase وتطبيقه في الغرف!`);
        } catch (err) {
          showToast(err.message || 'تعذر حفظ المقاس.', true);
        } finally {
          if (btn && document.body.contains(btn)) {
            btn.disabled = false;
            btn.innerHTML = prevHtml || 'حفظ المقاس';
          }
        }
      });

      const EMOJI_ORG_SECS = [
        { key: 'custom', label: 'ملصقات مخصصة', icon: 'fa-solid fa-icons' },
        { key: 'faces', label: 'وجوه', icon: 'fa-regular fa-face-laugh' },
        { key: 'hearts', label: 'قلوب وورود', icon: 'fa-solid fa-heart' },
        { key: 'arabic_stickers', label: 'ملصقات عربية', icon: 'fa-solid fa-hand-sparkles' },
        { key: 'animated', label: 'متحركة', icon: 'fa-solid fa-wand-sparkles' }
      ];

      const getAdminEmojiCatalogSections = () => {
        const curEmojis = Array.isArray(ov.emojis) ? ov.emojis : (Array.isArray(state.emojis) ? state.emojis : []);
        const curLayout = ov.settings?.emoji_catalog_layout ?? state.settings?.emoji_catalog_layout ?? null;
        if (typeof rawCtx.resolveOrganizedEmojiCatalog === 'function') {
          return rawCtx.resolveOrganizedEmojiCatalog(curEmojis, curLayout);
        }
        return {
          faces: [],
          hearts: [],
          arabic_stickers: [],
          animated: [],
          custom: curEmojis.map((e) => ({ token: `custom:${e.id}`, type: 'custom', emoji: e, label: e.code }))
        };
      };

      const persistEmojiOrgSections = async (sectionsMap, successMsg) => {
        const layout = {};
        const customUpdates = [];
        let globalOrder = 0;
        const seenCustomIds = new Set();
        for (const secMeta of EMOJI_ORG_SECS) {
          const secKey = secMeta.key;
          const items = Array.isArray(sectionsMap[secKey]) ? sectionsMap[secKey] : [];
          layout[secKey] = items.map((it) => it.token);
          for (const it of items) {
            if (it.type === 'custom' && it.emoji?.id && !seenCustomIds.has(Number(it.emoji.id))) {
              seenCustomIds.add(Number(it.emoji.id));
              customUpdates.push({
                id: Number(it.emoji.id),
                category: secKey,
                sort_order: globalOrder++
              });
            }
          }
        }
        const res = await api('/api/admin/emojis/layout', {
          method: 'PUT',
          body: { layout, customUpdates }
        });
        if (Array.isArray(res?.emojis)) {
          ov.emojis = res.emojis;
          state.emojis = res.emojis;
        }
        if (res?.settings) {
          ov.settings = res.settings;
          if (typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
        }
        renderEmojiOrgView();
        renderEmojiSizePreview();
        if (successMsg) showToast(successMsg);
      };

      const getSecDisplayLabel = (secMeta) => {
        const curNames = typeof rawCtx.getEmojiSectionNames === 'function'
          ? (rawCtx.getEmojiSectionNames() || {})
          : (state.emojiSectionNames || {});
        const custom = String(curNames[secMeta.key] || '').trim();
        return custom || secMeta.label;
      };

      const renderEmojiOrgView = () => {
        const tabsEl = $('admEmojiOrgTabs');
        const listEl = $('admEmojiOrgList');
        if (!tabsEl || !listEl) return;
        const sectionsMap = getAdminEmojiCatalogSections();
        const activeSec = EMOJI_ORG_SECS.some((x) => x.key === state.adminEmojiOrgTab)
          ? state.adminEmojiOrgTab
          : 'custom';
        state.adminEmojiOrgTab = activeSec;

        tabsEl.innerHTML = EMOJI_ORG_SECS.map((sec) => {
          const cnt = Array.isArray(sectionsMap[sec.key]) ? sectionsMap[sec.key].length : 0;
          const isAct = sec.key === activeSec;
          return `
            <button type="button" class="btn-xs ${isAct ? 'btn-primary' : 'btn-secondary'} adm-em-org-tab-btn" data-em-sec="${sec.key}">
              <i class="${sec.icon}"></i> ${escapeHtml(getSecDisplayLabel(sec))} (${cnt})
            </button>
          `;
        }).join('');

        tabsEl.querySelectorAll('.adm-em-org-tab-btn').forEach((tb) => {
          tb.addEventListener('click', () => {
            state.adminEmojiOrgTab = tb.dataset.emSec || 'custom';
            if ($('admEmojiUploadCat')) $('admEmojiUploadCat').value = state.adminEmojiOrgTab;
            renderEmojiOrgView();
          });
        });

        const curList = Array.isArray(sectionsMap[activeSec]) ? sectionsMap[activeSec] : [];
        if (!curList.length) {
          listEl.innerHTML = '<div class="muted" style="padding:10px;text-align:center;">لا توجد عناصر في هذا القسم حالياً.</div>';
          return;
        }

        listEl.innerHTML = curList.map((item, idx) => {
          let previewHtml = '';
          let titleTxt = item.label || '';
          let badgeTxt = '';
          if (item.type === 'custom') {
            const e = item.emoji;
            previewHtml = `<img src="${escapeHtml(e.image_url)}" loading="lazy" decoding="async" style="width:34px;height:34px;object-fit:contain;border-radius:6px;background:rgba(255,255,255,0.06);" alt="" />`;
            titleTxt = e.code || 'ملصق';
            badgeTxt = e.is_animated ? '<span class="muted" style="font-size:10.5px;">(متحرك)</span>' : '<span class="muted" style="font-size:10.5px;">(مرفوع)</span>';
          } else if (item.type === 'animated_sticker') {
            previewHtml = `<span style="display:inline-flex;width:32px;height:32px;align-items:center;justify-content:center;">${item.sticker?.svg || escapeHtml(item.sticker?.glyph || '✨')}</span>`;
            titleTxt = item.sticker?.label || 'ملصق متحرك';
            badgeTxt = '<span class="muted" style="font-size:10.5px;">(ملصق متحرك)</span>';
          } else if (item.type === 'arabic_sticker') {
            previewHtml = `<span style="padding:3px 8px;border-radius:8px;background:rgba(245,158,11,0.16);color:#fef3c7;font-size:11.5px;font-weight:700;">${escapeHtml(item.value)}</span>`;
            titleTxt = '';
          } else {
            previewHtml = `<span style="font-size:24px;line-height:1;min-width:34px;text-align:center;">${escapeHtml(item.value)}</span>`;
            titleTxt = 'إيموجي';
          }

          return `
            <div class="admin-list-card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:6px 8px;">
              <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                <span class="muted" style="font-size:11px;min-width:22px;">#${idx + 1}</span>
                ${previewHtml}
                ${titleTxt ? `<strong style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:130px;">${escapeHtml(titleTxt)}</strong>` : ''}
                ${badgeTxt}
              </div>
              <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn-secondary btn-xs adm-em-up-btn" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''} title="تحريك للأعلى"><i class="fa-solid fa-arrow-up"></i></button>
                <button type="button" class="btn-secondary btn-xs adm-em-down-btn" data-idx="${idx}" ${idx === curList.length - 1 ? 'disabled' : ''} title="تحريك للأسفل"><i class="fa-solid fa-arrow-down"></i></button>
                <select class="adm-em-move-sel" data-idx="${idx}" title="نقل إلى قسم آخر" style="font-size:11.5px;padding:3px 6px;border-radius:7px;">
                  ${EMOJI_ORG_SECS.map((sec) => `<option value="${sec.key}" ${sec.key === activeSec ? 'selected' : ''}>${sec.key === activeSec ? `القسم: ${escapeHtml(getSecDisplayLabel(sec))}` : `نقل إلى: ${escapeHtml(getSecDisplayLabel(sec))}`}</option>`).join('')}
                </select>
                ${item.type === 'custom' ? `<button type="button" class="btn-danger btn-xs del-em-btn" data-eid="${item.emoji.id}">حذف</button>` : ''}
              </div>
            </div>
          `;
        }).join('');

        listEl.querySelectorAll('.adm-em-up-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const idx = Number(btn.dataset.idx);
            if (!Number.isInteger(idx) || idx <= 0 || idx >= curList.length) return;
            const nextSections = { ...sectionsMap, [activeSec]: [...curList] };
            const tmp = nextSections[activeSec][idx - 1];
            nextSections[activeSec][idx - 1] = nextSections[activeSec][idx];
            nextSections[activeSec][idx] = tmp;
            try {
              await persistEmojiOrgSections(nextSections, 'تم تحديث ترتيب الإيموجيات في Firebase!');
            } catch (err) { showToast(err.message, true); }
          });
        });

        listEl.querySelectorAll('.adm-em-down-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const idx = Number(btn.dataset.idx);
            if (!Number.isInteger(idx) || idx < 0 || idx >= curList.length - 1) return;
            const nextSections = { ...sectionsMap, [activeSec]: [...curList] };
            const tmp = nextSections[activeSec][idx + 1];
            nextSections[activeSec][idx + 1] = nextSections[activeSec][idx];
            nextSections[activeSec][idx] = tmp;
            try {
              await persistEmojiOrgSections(nextSections, 'تم تحديث ترتيب الإيموجيات في Firebase!');
            } catch (err) { showToast(err.message, true); }
          });
        });

        listEl.querySelectorAll('.adm-em-move-sel').forEach((sel) => {
          sel.addEventListener('change', async () => {
            const idx = Number(sel.dataset.idx);
            const targetSec = sel.value;
            if (!targetSec || targetSec === activeSec || !Number.isInteger(idx) || idx < 0 || idx >= curList.length) return;
            const movedItem = curList[idx];
            const nextSections = {};
            for (const secMeta of EMOJI_ORG_SECS) {
              nextSections[secMeta.key] = (sectionsMap[secMeta.key] || []).filter((x) => x.token !== movedItem.token);
            }
            if (movedItem.type === 'custom') {
              movedItem.emoji = { ...movedItem.emoji, category: targetSec };
            }
            nextSections[targetSec] = [movedItem, ...(nextSections[targetSec] || [])];
            const targetLabel = EMOJI_ORG_SECS.find((x) => x.key === targetSec)?.label || targetSec;
            try {
              await persistEmojiOrgSections(nextSections, `تم النقل إلى قسم "${targetLabel}" وحفظه في Firebase!`);
            } catch (err) {
              sel.value = activeSec;
              showToast(err.message, true);
            }
          });
        });

        listEl.querySelectorAll('.del-em-btn').forEach((b) => {
          b.addEventListener('click', async () => {
            try {
              const delId = Number(b.dataset.eid);
              await api(`/api/admin/emojis/${delId}`, { method: 'DELETE' });
              ov.emojis = (ov.emojis || []).filter((e) => Number(e.id) !== delId);
              if (Array.isArray(state.emojis)) state.emojis = state.emojis.filter((e) => Number(e.id) !== delId);
              if (ov.settings?.emoji_catalog_layout) {
                const tok = `custom:${delId}`;
                for (const secMeta of EMOJI_ORG_SECS) {
                  if (Array.isArray(ov.settings.emoji_catalog_layout[secMeta.key])) {
                    ov.settings.emoji_catalog_layout[secMeta.key] = ov.settings.emoji_catalog_layout[secMeta.key].filter((x) => x !== tok);
                  }
                }
              }
              renderEmojiOrgView();
              renderEmojiSizePreview();
              showToast('تم حذف الملصق بنجاح.');
            } catch (err) { showToast(err.message, true); }
          });
        });
      };

      renderEmojiOrgView();

      if (isOwner) {
        $('admSaveEmojiSecNamesBtn')?.addEventListener('click', async () => {
          const btn = $('admSaveEmojiSecNamesBtn');
          const prevHtml = btn ? btn.innerHTML : '';
          if (typeof rawCtx.saveEmojiSectionNames !== 'function') {
            return showToast('تعذر الوصول إلى حفظ أسماء الأقسام في Firebase.', true);
          }
          const nextNames = {};
          body.querySelectorAll('.adm-emoji-sec-name-inp').forEach((inp) => {
            const k = String(inp.dataset.secKey || '').trim();
            if (k) nextNames[k] = String(inp.value || '').trim().slice(0, 32);
          });
          if (btn) {
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الحفظ...';
          }
          try {
            await rawCtx.saveEmojiSectionNames(nextNames);
            const uploadCatSel = $('admEmojiUploadCat');
            if (uploadCatSel) {
              uploadCatSel.querySelectorAll('option').forEach((opt) => {
                const secMeta = EMOJI_ORG_SECS.find((x) => x.key === opt.value);
                if (secMeta) opt.textContent = `قسم: ${getSecDisplayLabel(secMeta)}`;
              });
            }
            renderEmojiOrgView();
            showToast('تم حفظ أسماء أقسام الإيموجي في Firebase وتحديث الشات فوراً!');
          } catch (err) {
            showToast(err?.message || 'تعذر حفظ أسماء الأقسام.', true);
          } finally {
            if (btn && document.body.contains(btn)) {
              btn.disabled = false;
              btn.innerHTML = prevHtml || '<i class="fa-solid fa-floppy-disk"></i> حفظ الأسماء';
            }
          }
        });
      }

      $('admResetEmojiLayoutBtn')?.addEventListener('click', async () => {
        try {
          const curEmojis = Array.isArray(ov.emojis) ? ov.emojis : [];
          const customUpdates = curEmojis.map((e, i) => ({
            id: Number(e.id),
            category: 'custom',
            sort_order: i
          }));
          const res = await api('/api/admin/emojis/layout', {
            method: 'PUT',
            body: { layout: null, customUpdates }
          });
          if (Array.isArray(res?.emojis)) {
            ov.emojis = res.emojis;
            state.emojis = res.emojis;
          }
          if (res?.settings) {
            ov.settings = res.settings;
            if (typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          }
          renderEmojiOrgView();
          showToast('تمت استعادة الترتيب والأقسام الافتراضية في Firebase.');
        } catch (err) { showToast(err.message, true); }
      });

      $('admEmojiFile')?.addEventListener('change', (e) => {
        const count = e.target.files?.length || 0;
        if ($('admEmojiFilesLbl')) $('admEmojiFilesLbl').textContent = count ? `تم اختيار ${count} ملف` : '';
      });
      $('admAddEmojiBtn')?.addEventListener('click', async () => {
        const addBtn = $('admAddEmojiBtn');
        const prevBtnHtml = addBtn ? addBtn.innerHTML : '';
        if (addBtn) {
          addBtn.disabled = true;
          addBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الرفع...';
        }
        try {
          const files = Array.from($('admEmojiFile')?.files || []);
          if (!files.length) return showToast('اختر صورة أو ملف GIF للملصق أولاً.', true);
          const customCode = ($('admEmojiCode')?.value || '').trim();
          const uploadCat = $('admEmojiUploadCat')?.value || 'custom';
          let uploadedCount = 0;
          for (let i = 0; i < files.length; i += 1) {
            const rawFile = files[i];
            const processed = await processAdminMediaFile(rawFile, 'emoji');
            const up = await api('/api/upload/emoji', {
              method: 'POST',
              timeoutMs: 0,
              body: { imageData: processed.dataUrl, fileName: processed.fileName || 'emoji.png' }
            });
            const baseName = String(rawFile.name || `sticker_${Date.now()}_${i + 1}`)
              .replace(/\.[^.]+$/, '')
              .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_')
              .slice(0, 18) || `stk_${i + 1}`;
            const codeVal = (files.length === 1 && customCode)
              ? customCode
              : `:${customCode ? `${customCode.replace(/^:+|:+$/g, '')}_${i + 1}` : baseName}:`;
            const resEm = await api('/api/admin/emojis', {
              method: 'POST',
              body: {
                code: codeVal,
                imageUrl: up.url,
                category: uploadCat,
                isAnimated: Boolean(up.isAnimated || processed.isAnimated || processed.isGif)
              }
            });
            if (resEm?.emoji) {
              if (Array.isArray(state.emojis)) state.emojis.unshift(resEm.emoji);
              if (Array.isArray(ov.emojis)) ov.emojis.unshift(resEm.emoji);
            }
            uploadedCount += 1;
          }
          if ($('admEmojiFile')) $('admEmojiFile').value = '';
          if ($('admEmojiFilesLbl')) $('admEmojiFilesLbl').textContent = '';
          if ($('admEmojiCode')) $('admEmojiCode').value = '';
          state.adminEmojiOrgTab = uploadCat;
          showToast(uploadedCount > 1 ? `تم رفع وإضافة ${uploadedCount} فيسات/ملصقات بنجاح!` : 'تمت إضافة الملصق بنجاح!');
          refreshPanel('members_control', null, 'appearance');
        } catch (err) { showToast(err.message, true); }
        finally {
          if (addBtn && document.body.contains(addBtn)) {
            addBtn.disabled = false;
            addBtn.innerHTML = prevBtnHtml || 'رفع وإضافة';
          }
        }
      });

      $('ownerShadowMuteOnBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'shadow_mute', targetKey: $('ownerModTargetSel').value, enabled: true }, 'تم تطبيق الكتم الصامت.', 'members_control', 'engagement'));
      $('ownerShadowMuteOffBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'shadow_mute', targetKey: $('ownerModTargetSel').value, enabled: false }, 'تم إلغاء الكتم الصامت.', 'members_control', 'engagement'));
      $('ownerFreezeUserOnBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'freeze_user', targetKey: $('ownerModTargetSel').value, enabled: true }, 'تم تجميد العضو.', 'members_control', 'engagement'));
      $('ownerFreezeUserOffBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'freeze_user', targetKey: $('ownerModTargetSel').value, enabled: false }, 'تم فك تجميد العضو.', 'members_control', 'engagement'));
      $('ownerMoveUserBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'move_user', targetKey: $('ownerModTargetSel').value, toRoomId: $('ownerMoveDestRoomSel').value }, 'تم نقل العضو للغرفة المحددة.', 'members_control', 'engagement'));
      const updateBroadcastPreview = () => {
        const pv = $('ownerBroadcastPreview');
        if (!pv) return;
        const stKey = $('ownerBroadcastStyle')?.value || 'breaking_glow';
        const txtCol = $('ownerBroadcastColor')?.value || '#fef3c7';
        const ff = $('ownerBroadcastFont')?.value || 'Cairo, sans-serif';
        const titleTxt = ($('ownerBroadcastTitle')?.value || '📢 إعلان إداري عاجل').trim();
        const msgTxt = ($('ownerBroadcastMsg')?.value || 'معاينة نص الإعلان العاجل قبل الإرسال').trim();
        pv.className = `broadcast-preview-box broadcast-style-${stKey}`;
        pv.style.color = txtCol;
        pv.style.fontFamily = ff;
        pv.innerHTML = `<div class="msg-broadcast-title">${escapeHtml(titleTxt)}</div><div class="msg-broadcast-body">${escapeHtml(msgTxt)}</div>`;
      };
      body.querySelectorAll('#ownerBroadcastStyleGrid .broadcast-style-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          body.querySelectorAll('#ownerBroadcastStyleGrid .broadcast-style-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          if ($('ownerBroadcastStyle')) $('ownerBroadcastStyle').value = chip.dataset.bcStyle || 'breaking_glow';
          updateBroadcastPreview();
        });
      });
      $('ownerBroadcastTitle')?.addEventListener('input', updateBroadcastPreview);
      $('ownerBroadcastMsg')?.addEventListener('input', updateBroadcastPreview);
      $('ownerBroadcastColor')?.addEventListener('input', updateBroadcastPreview);
      $('ownerBroadcastFont')?.addEventListener('change', updateBroadcastPreview);
      $('ownerBroadcastBtn')?.addEventListener('click', () => runOwnerCmdAction({
        action: 'global_broadcast',
        title: $('ownerBroadcastTitle').value,
        content: $('ownerBroadcastMsg').value,
        textColor: $('ownerBroadcastColor')?.value || '#fef3c7',
        fontFamily: $('ownerBroadcastFont')?.value || 'Cairo, sans-serif',
        cardStyle: $('ownerBroadcastStyle')?.value || 'breaking_glow'
      }, 'تم إرسال الإعلان العاجل لكل الغرف!', 'members_control', 'engagement'));
      $('ownerPinBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'pin_message', roomId: $('ownerPinRoomSel').value, message: $('ownerPinText').value }, 'تم تحديث التثبيت الملكي.', 'members_control', 'engagement'));
      $('ownerSendAsBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'send_as', roomId: $('ownerSendAsRoom').value, asMode: $('ownerSendAsMode').value, targetUserKey: $('ownerSendAsTarget').value, content: $('ownerSendAsText').value }, 'تم إرسال الرسالة!', 'members_control', 'engagement'));
      $('ownerRainBtn')?.addEventListener('click', () => runOwnerCmdAction({ action: 'golden_rain', roomId: $('ownerRainRoomSel').value, amountPerUser: Number($('ownerRainAmount').value) || 100 }, 'تم إطلاق المطر الذهبي!', 'members_control', 'engagement'));
      $('ownerSaveBoostsBtn')?.addEventListener('click', () => runOwnerCmdAction({
        action: 'update_protections',
        protections: {
          lucky_box_enabled: $('ownerLuckyEnabled').checked ? 1 : 0,
          lucky_box_min: Number($('ownerLuckyMin').value) || 50,
          lucky_box_max: Number($('ownerLuckyMax').value) || 500,
          online_boost: Math.max(0, Math.min(5000, Math.floor(Number($('ownerOnlineBoost').value) || 0))),
          referral_bonus: Number($('ownerRefBonus').value) || 200
        }
      }, 'تم حفظ إعدادات التنشيط وبث العدّاد فوراً!', 'members_control', 'engagement'));
    }

    function renderBansMutesTab(body, ov, suite, isOwner) {
      const canBan = isOwner || hasPerm('ban');
      const canMute = isOwner || hasPerm('mute');
      if (!canBan && !canMute) {
        body.innerHTML = '<div class="form-error">صلاحيات الحظر والكتم غير مفعّلة لرتبتك.</div>';
        return;
      }
      const bans = canBan ? (Array.isArray(suite.bans) ? suite.bans : (Array.isArray(ov.bans) ? ov.bans : [])) : [];
      const bannedDevices = canBan && Array.isArray(suite.bannedDevices) ? suite.bannedDevices : [];
      const banTargetKeysSet = new Set(bans.map((b) => String(b.target_key || '')));
      const orphanDeviceBans = bannedDevices.filter((bd) => bd && bd.id && !banTargetKeysSet.has(String(bd.target_key || '')));
      const roomBansList = canBan ? (Array.isArray(suite.roomBans) ? suite.roomBans : (Array.isArray(ov.roomBans) ? ov.roomBans : [])) : [];
      const mutes = canMute ? (Array.isArray(suite.mutes) ? suite.mutes : (Array.isArray(ov.mutes) ? ov.mutes : [])) : [];
      const reports = Array.isArray(ov.reports) ? ov.reports : [];
      const myPower = Number(getRank(state.user?.role)?.power || 0);
      const eligibleUsers = (ov.users || []).filter((u) => {
        if (!u || u.isSupremeOwner || u.role === 'site_owner' || Number(u.id) === Number(state.user?.userId)) return false;
        if (isOwner) return true;
        const tp = Number(getRank(u.role)?.power || u.rank?.power || 0);
        return tp < myPower;
      });
      const onlineGuests = Array.isArray(ov.onlineGuests) ? ov.onlineGuests : [];
      const targetOpts = [
        ...eligibleUsers.map((u) => `<option value="${escapeHtml(u.key || `user:${u.id}`)}">${escapeHtml(u.displayName)} (@${escapeHtml(u.username)}) — ${escapeHtml(getRank(u.role)?.label || u.role)}</option>`),
        ...onlineGuests.map((g) => `<option value="${escapeHtml(g.key)}">زائر: ${escapeHtml(g.name || 'زائر')}</option>`)
      ].join('');

      const getBanPillHtml = (banTypeRaw) => {
        const bt = String(banTypeRaw || '').toLowerCase();
        if (bt === 'xban') return '<span class="ban-type-pill is-xban"><i class="fa-solid fa-shield-virus"></i> إكس باند شامل</span>';
        if (bt === 'device') return '<span class="ban-type-pill is-device"><i class="fa-solid fa-mobile-screen-button"></i> حظر جهاز ومتصفح</span>';
        return '<span class="ban-type-pill is-account"><i class="fa-solid fa-user-lock"></i> حظر حساب</span>';
      };

      body.innerHTML = `
        <div class="owner-suite-section">
          <h4><i class="fa-solid fa-gavel" style="color:#f87171;"></i> نظام الحظر الذكي المحصّن والكتم</h4>
          <div class="form-grid-2">
            <div>
              <label class="muted">اختر العضو أو الزائر المستهدف</label>
              <select id="bmTargetSel">${targetOpts || '<option value="">لا يوجد مستهدفون متاحون</option>'}</select>
            </div>
            <div>
              <label class="muted">السبب</label>
              <input type="text" id="bmReasonInput" placeholder="سبب الإجراء..." maxlength="160" />
            </div>
            ${canBan ? `
              <div>
                <label class="muted">نوع الحظر الذكي</label>
                <select id="bmBanTypeSel">
                  <option value="device">📱 حظر الجهاز والمتصفح الذكي (يمنع الزائر والحساب الجديد حتى مع VPN)</option>
                  <option value="account">👤 حظر الحساب فقط (لا يمس الشبكات المشتركة)</option>
                  <option value="xban">🛡️ حظر شامل X-Ban (حساب + جهاز + متصفح + IP)</option>
                </select>
              </div>
            ` : ''}
            ${canMute ? `
              <div>
                <label class="muted">مدة الكتم</label>
                <select id="bmMuteDurationSel">
                  <option value="5">5 دقائق</option>
                  <option value="15" selected>15 دقيقة</option>
                  <option value="30">30 دقيقة</option>
                  <option value="60">ساعة واحدة</option>
                  <option value="1440">24 ساعة</option>
                </select>
              </div>
            ` : ''}
          </div>
          <div class="inline-row" style="flex-wrap:wrap;margin-top:8px;gap:8px;">
            ${canBan ? `<button type="button" id="bmExecBanBtn" class="btn-danger btn-xs"><i class="fa-solid fa-ban"></i> تنفيذ الحظر المحدد</button>` : ''}
            ${canBan ? `<button type="button" id="bmExecXBanBtn" class="btn-danger btn-xs"><i class="fa-solid fa-shield-virus"></i> إكس باند سريع</button>` : ''}
            ${canMute ? `<button type="button" id="bmExecMuteBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-volume-xmark"></i> كتم مؤقت</button>` : ''}
            ${canMute ? `<button type="button" id="bmExecUnmuteBtn" class="btn-primary btn-xs"><i class="fa-solid fa-volume-high"></i> فك الكتم</button>` : ''}
            ${(isOwner || canBan || canMute) ? `<button type="button" id="bmExecKickBtn" class="btn-danger btn-xs"><i class="fa-solid fa-door-open"></i> طرد فوري</button>` : ''}
          </div>
        </div>

        ${canBan ? `
          <div class="owner-suite-section" style="margin-top:12px;">
            <h4><i class="fa-solid fa-ban" style="color:#f87171;"></i> إدارة المحظورين (${bans.length + orphanDeviceBans.length})</h4>
            <div class="news-feed-list">
              ${bans.length ? bans.map((b) => `
                <div class="admin-list-card">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <strong>${escapeHtml(b.target_name || b.target_key)}</strong>
                      ${getBanPillHtml(b.ban_type)}
                    </div>
                    <div class="muted" style="margin-top:4px;">
                      <strong>المنفّذ:</strong> ${escapeHtml(b.banned_by || 'الإدارة')}
                      • <strong>السبب:</strong> ${escapeHtml(b.reason || 'بدون سبب')}
                      ${b.device_id ? `• <strong>جهاز:</strong> <code>${escapeHtml(String(b.device_id).slice(0, 14))}…</code>` : ''}
                      ${b.fingerprint ? `• <strong>بصمة:</strong> <code>${escapeHtml(String(b.fingerprint).slice(0, 12))}</code>` : ''}
                    </div>
                  </div>
                  <button type="button" class="btn-primary btn-xs owner-unban-tab-btn" data-bk="${escapeHtml(b.target_key)}"><i class="fa-solid fa-unlock"></i> فك الحظر</button>
                </div>
              `).join('') : ''}
              ${orphanDeviceBans.map((bd) => `
                <div class="admin-list-card">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      <strong>${escapeHtml(bd.target_name || bd.device_id || bd.id)}</strong>
                      ${getBanPillHtml(bd.ban_type || 'device')}
                    </div>
                    <div class="muted" style="margin-top:4px;">
                      <strong>المنفّذ:</strong> ${escapeHtml(bd.banned_by || 'الإدارة')}
                      • <strong>السبب:</strong> ${escapeHtml(bd.reason || 'حظر جهاز')}
                    </div>
                  </div>
                  <button type="button" class="btn-primary btn-xs owner-unban-device-btn" data-did="${escapeHtml(bd.id)}"><i class="fa-solid fa-unlock"></i> فك الحظر</button>
                </div>
              `).join('')}
              ${!bans.length && !orphanDeviceBans.length ? '<div class="muted">لا يوجد محظورون حالياً.</div>' : ''}
            </div>
          </div>

          <div class="owner-suite-section" style="margin-top:12px;">
            <h4><i class="fa-solid fa-door-closed" style="color:#fb923c;"></i> محظورو الغرف المحددة (${roomBansList.length})</h4>
            <div class="news-feed-list">
              ${roomBansList.length ? roomBansList.map((rb) => `
                <div class="admin-list-card">
                  <div style="min-width:0;flex:1;">
                    <strong>${escapeHtml(rb.target_name || rb.target_key)}</strong>
                    <div class="muted">الغرفة: ${escapeHtml((ov.rooms || []).find((x) => x.id === rb.room_id)?.name || rb.room_id)} • بواسطة: ${escapeHtml(rb.banned_by || 'إدارة الغرفة')} • السبب: ${escapeHtml(rb.reason || '—')}</div>
                  </div>
                  <button type="button" class="btn-secondary btn-xs owner-unban-room-btn" data-rid="${escapeHtml(rb.room_id)}" data-tk="${escapeHtml(rb.target_key)}"><i class="fa-solid fa-door-open"></i> فك حظر الغرفة</button>
                </div>
              `).join('') : '<div class="muted">لا يوجد محظورون على مستوى الغرف.</div>'}
            </div>
          </div>
        ` : ''}

        ${canMute ? `
          <div class="owner-suite-section" style="margin-top:12px;">
            <h4><i class="fa-solid fa-volume-xmark" style="color:#fbbf24;"></i> قائمة المكتومين مؤقتاً (${mutes.length})</h4>
            <div class="news-feed-list">
              ${mutes.length ? mutes.map((m) => `
                <div class="admin-list-card">
                  <div style="min-width:0;flex:1;">
                    <div><strong>${escapeHtml(m.target_name || m.target_key)}</strong></div>
                    <div class="muted" style="margin-top:4px;"><strong>المنفّذ:</strong> ${escapeHtml(m.muted_by || 'الإدارة')} • <strong>السبب:</strong> ${escapeHtml(m.reason || 'بدون سبب')}${m.violating_word ? ` • <strong style="color:#fda4af;">المخالفة: "${escapeHtml(m.violating_word)}"</strong>` : ''} • المتبقي: ${formatRemainingMmSs(m.remaining_ms ?? m.remainingMs ?? Math.max(0, Number(m.expires_at || m.expires_at_ms || 0) - Date.now()))}</div>
                  </div>
                  <button type="button" class="btn-primary btn-xs owner-unmute-tab-btn" data-mk="${escapeHtml(m.target_key)}"><i class="fa-solid fa-volume-high"></i> فك الكتم</button>
                </div>
              `).join('') : '<div class="muted">لا يوجد مكتومون حالياً.</div>'}
            </div>
          </div>
        ` : ''}

        <div class="owner-suite-section" style="margin-top:12px;">
          <h4><i class="fa-solid fa-flag" style="color:#f87171;"></i> البلاغات الواردة (${reports.length})</h4>
          <div class="news-feed-list">
            ${reports.length ? reports.map((r) => `
              <div class="admin-list-card">
                <div style="min-width:0;flex:1;"><strong>${escapeHtml(r.target_name)}</strong><div class="muted">من ${escapeHtml(r.reporter_name)}: ${escapeHtml(r.reason)}</div></div>
                <div class="inline-row">
                  <button type="button" class="btn-primary btn-xs bm-resolve-report-btn" data-rep-id="${escapeHtml(r.id)}">معالجة</button>
                  <button type="button" class="btn-danger btn-xs bm-del-report-btn" data-rep-id="${escapeHtml(r.id)}">حذف</button>
                </div>
              </div>
            `).join('') : '<div class="muted">لا توجد بلاغات حالياً.</div>'}
          </div>
        </div>
      `;

      const execBan = async (banType) => {
        const targetKey = $('bmTargetSel')?.value || '';
        if (!targetKey) return showToast('اختر العضو أو الزائر المستهدف أولاً.', true);
        const rawReason = ($('bmReasonInput')?.value || '').trim();
        if (!isOwner && rawReason.length < 2) {
          $('bmReasonInput')?.focus();
          return showToast('يرجى كتابة سبب الإجراء في الخانة أعلاه.', true);
        }
        const reason = rawReason || 'بقرار من المالك';
        try {
          await api('/api/mod/ban', { method: 'POST', body: { targetKey, reason, banType } });
          const msg = banType === 'xban'
            ? 'تم تنفيذ X-Ban الشامل بنجاح!'
            : banType === 'device'
              ? 'تم تنفيذ حظر الجهاز والمتصفح الذكي بنجاح!'
              : 'تم حظر الحساب بنجاح!';
          showToast(msg);
          refreshPanel('bans_mutes');
        } catch (err) { showToast(err.message, true); }
      };
      $('bmExecBanBtn')?.addEventListener('click', () => execBan($('bmBanTypeSel')?.value || 'device'));
      $('bmExecXBanBtn')?.addEventListener('click', () => execBan('xban'));
      $('bmExecMuteBtn')?.addEventListener('click', async () => {
        const targetKey = $('bmTargetSel')?.value || '';
        if (!targetKey) return showToast('اختر العضو أو الزائر المستهدف أولاً.', true);
        const rawReason = ($('bmReasonInput')?.value || '').trim();
        const durationMinutes = Math.max(1, Number($('bmMuteDurationSel')?.value) || 15);
        if (!isOwner && rawReason.length < 2) {
          $('bmReasonInput')?.focus();
          return showToast('يرجى كتابة سبب الكتم في الخانة أعلاه.', true);
        }
        const reason = rawReason || 'بقرار من المالك';
        try {
          await api('/api/mod/mute', { method: 'POST', body: { targetKey, reason, durationMinutes } });
          showToast(`تم كتم المستخدم لمدة ${durationMinutes} دقيقة.`);
          refreshPanel('bans_mutes');
        } catch (err) { showToast(err.message, true); }
      });
      $('bmExecUnmuteBtn')?.addEventListener('click', async () => {
        const targetKey = $('bmTargetSel')?.value || '';
        if (!targetKey) return showToast('اختر العضو أو الزائر المستهدف أولاً.', true);
        try {
          await api('/api/admin/unmute', { method: 'POST', body: { targetKey } });
          showToast('تم فك الكتم فوراً!');
          refreshPanel('bans_mutes');
        } catch (err) { showToast(err.message, true); }
      });
      $('bmExecKickBtn')?.addEventListener('click', async () => {
        const targetKey = $('bmTargetSel')?.value || '';
        if (!targetKey) return showToast('اختر العضو أو الزائر المستهدف أولاً.', true);
        const rawReason = ($('bmReasonInput')?.value || '').trim();
        if (!isOwner && rawReason.length < 2) {
          $('bmReasonInput')?.focus();
          return showToast('يرجى كتابة سبب الطرد في الخانة أعلاه.', true);
        }
        try {
          await api('/api/mod/kick', { method: 'POST', body: { targetKey, reason: rawReason || 'بقرار من المالك' } });
          showToast('تم طرد المستخدم من الشات فوراً!');
          refreshPanel('bans_mutes');
        } catch (err) { showToast(err.message, true); }
      });

      body.querySelectorAll('.owner-unban-tab-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api(`/api/admin/ban/${encodeURIComponent(btn.dataset.bk)}`, { method: 'DELETE' });
            showToast('تم فك الحظر وإزالة بصمة الجهاز بنجاح!');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.owner-unban-device-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api(`/api/admin/banned-device/${encodeURIComponent(btn.dataset.did)}`, { method: 'DELETE' });
            showToast('تم فك حظر الجهاز بنجاح!');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.owner-unban-room-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api('/api/mod/room-ban', { method: 'POST', body: { roomId: btn.dataset.rid, targetKey: btn.dataset.tk, unban: true } });
            showToast('تم فك حظر الغرفة بنجاح!');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.owner-unmute-tab-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api('/api/admin/unmute', { method: 'POST', body: { targetKey: btn.dataset.mk } });
            showToast('تم فك الكتم بنجاح!');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.bm-resolve-report-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api(`/api/admin/reports/${encodeURIComponent(btn.dataset.repId)}/resolve`, { method: 'POST' });
            showToast('تمت معالجة البلاغ.');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
      body.querySelectorAll('.bm-del-report-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          try {
            await api(`/api/admin/reports/${encodeURIComponent(btn.dataset.repId)}`, { method: 'DELETE' });
            showToast('تم حذف البلاغ.');
            refreshPanel('bans_mutes');
          } catch (err) { showToast(err.message, true); }
        });
      });
    }

    function renderAuditLogTab(body, ov, suite, isOwner) {
      const logs = Array.isArray(suite.adminLogs) ? suite.adminLogs : (Array.isArray(ov.adminLogs) ? ov.adminLogs : []);
      const pmAlerts = Array.isArray(suite.pmLinkAlerts) ? suite.pmLinkAlerts : [];
      const violationLogs = Array.isArray(suite.violationLogs) ? suite.violationLogs : (Array.isArray(ov.violationLogs) ? ov.violationLogs : []);
      const liveSockets = Array.isArray(suite.liveSockets) ? suite.liveSockets : [];
      body.innerHTML = `
        ${!isOwner ? '<div class="form-error">السجل الرقابي ورادار المتواجدين مخصصان لحساب المالك فقط.</div>' : `
          <div class="owner-suite-section">
            <h4><i class="fa-solid fa-radar fa-satellite-dish" style="color:#38bdf8;"></i> رادار المتواجدين المباشر (${liveSockets.length})</h4>
            <div class="radar-table-wrap">
              ${liveSockets.length ? liveSockets.map((sk) => {
                const parsed = parseUaDeviceAndBrowser(sk.userAgent);
                const flag = countryFlagEmoji(sk.country);
                return `
                  <div class="radar-row-card">
                    <div style="min-width:0;flex:1;">
                      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                        <strong>${escapeHtml(sk.name)}</strong>
                        <span class="radar-meta-pill">${sk.isGuest ? 'زائر' : 'عضو'}</span>
                        ${roleBadgeHTML(sk.role)}
                        ${sk.isStealth ? '<span class="adm-ban-badge-pill" style="background:rgba(245,158,11,0.2);color:#fde68a;border-color:rgba(245,158,11,0.4);">متخفي</span>' : ''}
                      </div>
                      <div class="radar-meta-pills">
                        <span class="radar-meta-pill">${flag} ${escapeHtml(sk.country || 'غير محدد')}</span>
                        <span class="radar-meta-pill">${parsed.device} • ${escapeHtml(parsed.browser)}</span>
                        <span class="radar-meta-pill"><i class="fa-solid fa-globe"></i> ${escapeHtml(sk.ipAddress || '—')}</span>
                        <span class="radar-meta-pill"><i class="fa-solid fa-door-open"></i> ${escapeHtml(sk.roomName || sk.roomId || '—')}</span>
                      </div>
                    </div>
                  </div>
                `;
              }).join('') : '<div class="muted">لا يوجد متواجدون متصلون حالياً.</div>'}
            </div>
          </div>

          <div class="owner-suite-section" style="margin-top:12px;">
            <h4><i class="fa-solid fa-user-secret" style="color:#f87171;"></i> السجل السري للمخالفات والكلمات المحظورة (${violationLogs.length})</h4>
            <div class="news-feed-list">
              ${violationLogs.length ? violationLogs.map((v) => `
                <div class="adm-violation-card">
                  <div style="min-width:0;flex:1;">
                    <div><strong>${escapeHtml(v.offender_name || v.offender_key || 'مخالف')}</strong> <span class="muted">• ${escapeHtml(v.penalty_type || 'كتم تلقائي')}</span></div>
                    <div class="muted" style="margin-top:3px;">السبب: ${escapeHtml(v.reason || 'مخالفة')} ${v.room_id ? `• الغرفة: ${escapeHtml(v.room_id)}` : ''}</div>
                    ${v.violating_detail ? `<div class="adm-violation-word">التفاصيل / الكلمة المخالفة: ${escapeHtml(v.violating_detail)}</div>` : ''}
                  </div>
                  <span class="muted" style="font-size:10.5px;">${v.created_at ? new Date(v.created_at).toLocaleString('ar-EG') : ''}</span>
                </div>
              `).join('') : '<div class="muted">لا توجد مخالفات مسجلة حالياً.</div>'}
            </div>
          </div>

          <div class="owner-suite-section" style="margin-top:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <h4 style="margin:0;"><i class="fa-solid fa-clipboard-list" style="color:#F59E0B;"></i> السجل الرقابي والتنبيهات (<span id="auditLogsCountBadge">${logs.length}</span> إجراء • ${pmAlerts.length} رادار روابط)</h4>
              <button type="button" id="auditClearAllLogsBtn" class="btn-danger btn-xs" ${logs.length ? '' : 'disabled'} title="حذف جميع سجلات الإجراءات الإدارية">
                <i class="fa-solid fa-trash-can"></i> حذف جميع السجلات
              </button>
            </div>
            <div class="inline-row" style="flex-wrap:wrap;margin-bottom:8px;">
              <input type="text" id="auditSearchInput" placeholder="تصفية السجل (اسم، إجراء، هدف)..." style="flex:1;min-width:180px;" />
              <select id="auditTypeFilter">
                <option value="all">الكل</option>
                <option value="logs">الإجراءات الإدارية</option>
                <option value="pm">رادار الروابط</option>
              </select>
            </div>
            <div id="auditListContainer" class="news-feed-list"></div>
          </div>
        `}
      `;
      if (!isOwner) return;
      let currentLogs = [...logs];
      const syncCachedLogs = () => {
        if (suite && typeof suite === 'object') suite.adminLogs = [...currentLogs];
        if (ov && typeof ov === 'object') ov.adminLogs = [...currentLogs];
        const countEl = $('auditLogsCountBadge');
        if (countEl) countEl.textContent = String(currentLogs.length);
        const clearBtn = $('auditClearAllLogsBtn');
        if (clearBtn) clearBtn.disabled = currentLogs.length === 0;
      };
      const renderFiltered = () => {
        const q = ($('auditSearchInput')?.value || '').trim().toLowerCase();
        const kind = $('auditTypeFilter')?.value || 'all';
        const box = $('auditListContainer');
        if (!box) return;
        const items = [];
        if (kind !== 'pm') {
          currentLogs.forEach((lg) => items.push({
            kind: 'log',
            logId: lg.id,
            ts: lg.created_at || '',
            title: `${lg.action} — بواسطة ${lg.actor_name}`,
            sub: `${lg.target_name || lg.target_key || ''}${lg.details ? ` • ${lg.details}` : ''}`
          }));
        }
        if (kind !== 'logs') {
          pmAlerts.forEach((al) => items.push({
            kind: 'pm',
            logId: null,
            ts: al.created_at || '',
            title: `🔗 رادار الخاص: ${al.fromName} ← ${al.toName}`,
            sub: al.content || ''
          }));
        }
        const filtered = q ? items.filter((it) => `${it.title} ${it.sub}`.toLowerCase().includes(q)) : items;
        box.innerHTML = filtered.slice(0, 80).map((it) => `
          <div class="admin-list-card">
            <div style="min-width:0;flex:1;"><strong>${escapeHtml(it.title)}</strong><div class="muted">${escapeHtml(it.sub)}</div></div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              <span class="muted" style="font-size:10.5px;">${it.ts ? new Date(it.ts).toLocaleTimeString('ar-EG') : ''}</span>
              ${it.kind === 'log' && it.logId !== null && it.logId !== undefined
                ? `<button type="button" class="btn-danger btn-xs audit-del-log-btn" data-log-id="${escapeHtml(String(it.logId))}" title="حذف هذا السجل" style="padding:2px 8px;min-height:24px;font-size:11px;"><i class="fa-solid fa-trash-can"></i> حذف</button>`
                : ''}
            </div>
          </div>
        `).join('') || '<div class="muted">لا توجد سجلات مطابقة.</div>';

        box.querySelectorAll('.audit-del-log-btn').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const lid = String(btn.dataset.logId || '').trim();
            if (!lid || btn.disabled) return;
            btn.disabled = true;
            try {
              const res = await api(`/api/admin/logs/${encodeURIComponent(lid)}`, { method: 'DELETE' });
              if (Array.isArray(res?.logs)) {
                currentLogs = res.logs;
              } else {
                currentLogs = currentLogs.filter((x) => String(x?.id) !== lid);
              }
              syncCachedLogs();
              renderFiltered();
              showToast('تم حذف السجل الإداري بنجاح.');
            } catch (err) {
              btn.disabled = false;
              showToast(err.message, true);
            }
          });
        });
      };

      $('auditClearAllLogsBtn')?.addEventListener('click', async () => {
        const btn = $('auditClearAllLogsBtn');
        if (!btn || btn.disabled || currentLogs.length === 0) return;
        if (!confirm(`هل أنت متأكد من حذف جميع السجلات الإدارية (${currentLogs.length} سجل) نهائياً من قاعدة البيانات؟`)) return;
        btn.disabled = true;
        try {
          await api('/api/admin/logs', { method: 'DELETE' });
          currentLogs = [];
          syncCachedLogs();
          renderFiltered();
          showToast('تم حذف جميع السجلات الإدارية بنجاح.');
        } catch (err) {
          syncCachedLogs();
          showToast(err.message, true);
        }
      });

      $('auditSearchInput')?.addEventListener('input', renderFiltered);
      $('auditTypeFilter')?.addEventListener('change', renderFiltered);
      syncCachedLogs();
      renderFiltered();
    }

    function renderOwnerToolsTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">هذه الأدوات حصرية للمالك فقط.</div>';
        return;
      }
      const s = ov.settings || state.settings || {};
      const storage = suite.storageStatus || {};
      const counts = storage.counts || {};
      let drawerSections = Array.isArray(s.custom_drawer_sections) ? JSON.parse(JSON.stringify(s.custom_drawer_sections)) : [];
      const profileFields = Array.isArray(s.custom_profile_fields) ? JSON.parse(JSON.stringify(s.custom_profile_fields)) : [];
      const editingDrawerId = state.editingCustomDrawerId || null;
      const editingDrawerSec = editingDrawerId ? drawerSections.find((x) => x.id === editingDrawerId) : null;
      const lastJsonText = storage.lastJsonSavedAt ? new Date(storage.lastJsonSavedAt).toLocaleString('ar-EG') : 'محدّث الآن';

      body.innerHTML = `
        <div class="owner-suite-section">
          <h4><i class="fa-solid fa-database" style="color:#F59E0B;"></i> الحفظ الدائم (JSON المنظم) والنسخ الاحتياطي والاستعادة</h4>
          <div class="owner-json-status-chips">
            <span><i class="fa-solid fa-users"></i> الحسابات: ${Number(counts.users || 0)}</span>
            <span><i class="fa-solid fa-crown"></i> الرتب: ${Number(counts.ranks || 0)}</span>
            <span><i class="fa-solid fa-door-open"></i> الغرف: ${Number(counts.rooms || 0)}</span>
            <span><i class="fa-solid fa-comments"></i> الرسائل: ${Number(counts.messages || 0)}</span>
            <span><i class="fa-regular fa-clock"></i> آخر مزامنة: ${escapeHtml(lastJsonText)}</span>
          </div>
          <div class="owner-backup-actions-row">
            <button type="button" id="ownerExportBackupBtn" class="btn-primary btn-sm"><i class="fa-solid fa-download"></i> نسخ احتياطي للبيانات</button>
            <div class="owner-restore-upload-box">
              <input type="file" id="ownerRestoreBackupFile" accept=".json,application/json" />
              <button type="button" id="ownerRestoreBackupBtn" class="btn-secondary btn-sm"><i class="fa-solid fa-upload"></i> استعادة البيانات</button>
            </div>
          </div>
        </div>

        <div class="owner-suite-section" style="margin-top:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <h4><i class="fa-solid fa-bars-staggered" style="color:#38bdf8;"></i> منشئ أقسام القائمة الجانبية (${drawerSections.length})</h4>
            ${editingDrawerSec ? '<button type="button" id="ownerCancelDrawerSecBtn" class="btn-secondary btn-xs">إلغاء</button>' : ''}
          </div>
          <div class="form-grid-2">
            <div><label class="muted">عنوان القسم</label><input type="text" id="ownerDrawerSecTitle" value="${escapeHtml(editingDrawerSec?.title || '')}" /></div>
            <div><label class="muted">الأيقونة</label><input type="text" id="ownerDrawerSecIcon" value="${escapeHtml(editingDrawerSec?.icon || 'fa-solid fa-star')}" /></div>
          </div>
          <select id="ownerDrawerSecType">
            <option value="text" ${(!editingDrawerSec || editingDrawerSec.type === 'text') ? 'selected' : ''}>صفحة محتوى نصي</option>
            <option value="rules" ${editingDrawerSec?.type === 'rules' ? 'selected' : ''}>قسم القوانين والإرشادات</option>
            <option value="leaderboards" ${editingDrawerSec?.type === 'leaderboards' ? 'selected' : ''}>تصدر الكبار والأثرياء</option>
            <option value="quiz_points" ${editingDrawerSec?.type === 'quiz_points' ? 'selected' : ''}>نقاط المسابقات المباشرة</option>
          </select>
          <div id="ownerDrawerSecContentWrap">
            <textarea id="ownerDrawerSecContent" rows="3" placeholder="محتوى القسم...">${escapeHtml(editingDrawerSec?.content || '')}</textarea>
          </div>
          <button type="button" id="ownerSaveDrawerSecBtn" class="btn-primary btn-sm">${editingDrawerSec ? 'تحديث القسم' : 'إضافة قسم للقائمة الجانبية'}</button>
          <div class="news-feed-list" style="margin-top:8px;">
            ${drawerSections.map((sec, idx) => `
              <div class="admin-list-card">
                <div><strong><i class="${escapeHtml(sec.icon || 'fa-solid fa-star')}" style="color:#F59E0B;"></i> ${escapeHtml(sec.title)}</strong></div>
                <div class="inline-row">
                  <button type="button" class="btn-secondary btn-xs drw-move-btn" data-idx="${idx}" data-dir="-1" ${idx === 0 ? 'disabled' : ''}>▲</button>
                  <button type="button" class="btn-secondary btn-xs drw-move-btn" data-idx="${idx}" data-dir="1" ${idx === drawerSections.length - 1 ? 'disabled' : ''}>▼</button>
                  <button type="button" class="btn-secondary btn-xs drw-edit-btn" data-sid="${escapeHtml(sec.id)}">تعديل</button>
                  <button type="button" class="btn-danger btn-xs drw-del-btn" data-sid="${escapeHtml(sec.id)}">حذف</button>
                </div>
              </div>
            `).join('') || '<div class="muted">لا توجد أقسام مخصصة.</div>'}
          </div>
        </div>

        <div class="owner-suite-section" style="margin-top:10px;">
          <h4><i class="fa-solid fa-id-card-clip" style="color:#a78bfa;"></i> حقول البروفايل الديناميكية والميزات التفاعلية</h4>
          <div class="luxury-fx-grid">
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatLikes" ${Number(s.feat_profile_likes ?? 1) !== 0 ? 'checked' : ''} /><strong>الإعجابات</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatRating" ${Number(s.feat_profile_rating ?? 1) !== 0 ? 'checked' : ''} /><strong>التقييم</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatMusic" ${Number(s.feat_profile_music ?? 1) !== 0 ? 'checked' : ''} /><strong>أغنية البروفايل</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatFriends" ${Number(s.feat_profile_friends ?? 1) !== 0 ? 'checked' : ''} /><strong>الأصدقاء</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatGifts" ${Number(s.feat_profile_gifts ?? 1) !== 0 ? 'checked' : ''} /><strong>الهدايا</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatRelations" ${Number(s.feat_profile_relations ?? 1) !== 0 ? 'checked' : ''} /><strong>العلاقات</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatWall" ${Number(s.feat_profile_wall ?? 1) !== 0 ? 'checked' : ''} /><strong>الحائط</strong></div></label>
            <label class="luxury-fx-card"><div class="luxury-fx-head"><input type="checkbox" id="profFeatVisitNotif" ${Number(s.feat_profile_visit_notif ?? 1) !== 0 ? 'checked' : ''} /><strong>إشعار زيارة الملف</strong></div></label>
          </div>
          <div class="form-grid-2" style="margin-top:6px;">
            <input type="text" id="ownerProfFieldLabel" placeholder="اسم الحقل" />
            <input type="text" id="ownerProfFieldPlaceholder" placeholder="نص توضيحي" />
          </div>
          <button type="button" id="ownerAddProfFieldBtn" class="btn-secondary btn-xs" style="margin-top:4px;"><i class="fa-solid fa-plus"></i> إضافة حقل</button>
          <div class="news-feed-list" style="margin-top:8px;">
            ${profileFields.map((fld, idx) => `
              <div class="admin-list-card">
                <div><strong>${escapeHtml(fld.label)}</strong><div class="muted">${escapeHtml(fld.placeholder || '')}</div></div>
                <div class="inline-row">
                  <label class="switch-label" style="margin:0;"><input type="checkbox" class="prof-dyn-enable-chk" data-idx="${idx}" ${fld.enabled !== false ? 'checked' : ''} /><span>مفعّل</span></label>
                  <button type="button" class="btn-danger btn-xs prof-dyn-del-btn" data-idx="${idx}">حذف</button>
                </div>
              </div>
            `).join('') || '<div class="muted">لا توجد حقول إضافية.</div>'}
          </div>
          <button type="button" id="ownerSaveProfileBuilderBtn" class="btn-primary btn-sm" style="margin-top:8px;"><i class="fa-solid fa-floppy-disk"></i> حفظ حقول البروفايل</button>
        </div>
      `;

      const syncContentWrap = () => {
        const tp = $('ownerDrawerSecType')?.value || 'text';
        $('ownerDrawerSecContentWrap')?.classList.toggle('hidden', tp === 'leaderboards' || tp === 'quiz_points');
      };
      syncContentWrap();
      $('ownerDrawerSecType')?.addEventListener('change', syncContentWrap);

      $('ownerExportBackupBtn')?.addEventListener('click', async () => {
        const btn = $('ownerExportBackupBtn');
        try {
          if (btn) btn.disabled = true;
          const headers = { 'X-Device-Id': state.deviceId, 'X-Client-Fingerprint': state.fingerprint };
          if (state.token) headers.Authorization = `Bearer ${state.token}`;
          const res = await fetch('/api/owner/backup', { headers });
          if (!res.ok) throw new Error('تعذر إنشاء النسخة الاحتياطية.');
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `asil-chat-backup-${new Date().toISOString().slice(0, 10)}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
          showToast('تم تحميل النسخة الاحتياطية الكاملة بنجاح!');
        } catch (err) { showToast(err.message, true); }
        finally { if (btn) btn.disabled = false; }
      });

      $('ownerRestoreBackupBtn')?.addEventListener('click', async () => {
        const file = $('ownerRestoreBackupFile')?.files?.[0];
        if (!file) return showToast('اختر ملف النسخة الاحتياطية (.json) أولاً.', true);
        if (!confirm('سيتم استعادة البيانات من هذا الملف مع بقاء جلسات الدخول نشطة. متابعة؟')) return;
        const btn = $('ownerRestoreBackupBtn');
        try {
          if (btn) btn.disabled = true;
          const parsed = JSON.parse(await file.text());
          const res = await api('/api/owner/restore', { method: 'POST', body: { backup: parsed } });
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
          if (res?.ranks) state.ranks = res.ranks;
          if (typeof rawCtx.syncLocalMirror === 'function') rawCtx.syncLocalMirror(true);
          showToast('تمت استعادة البيانات بنجاح!');
          await refreshPanel('owner_tools');
        } catch (err) { showToast(err.message || 'ملف النسخة الاحتياطية غير صالح.', true); }
        finally { if (btn) btn.disabled = false; }
      });

      $('ownerCancelDrawerSecBtn')?.addEventListener('click', () => {
        state.editingCustomDrawerId = null;
        renderOwnerToolsTab(body, ov, suite, isOwner);
      });
      $('ownerSaveDrawerSecBtn')?.addEventListener('click', () => {
        const title = ($('ownerDrawerSecTitle')?.value || '').trim();
        if (!title) return showToast('اكتب عنوان القسم أولاً.', true);
        const icon = ($('ownerDrawerSecIcon')?.value || 'fa-solid fa-star').trim();
        const type = $('ownerDrawerSecType')?.value || 'text';
        const content = ($('ownerDrawerSecContent')?.value || '').trim();
        if (editingDrawerSec) {
          drawerSections = drawerSections.map((sec) => (sec.id === editingDrawerSec.id ? { ...sec, title, icon, type, content } : sec));
          state.editingCustomDrawerId = null;
        } else {
          drawerSections.push({ id: `sec_${Date.now().toString(36)}`, title, icon, type, content });
        }
        runOwnerCmdAction({ action: 'save_custom_drawer_sections', sections: drawerSections }, 'تم حفظ أقسام القائمة الجانبية!', 'owner_tools');
      });
      body.querySelectorAll('.drw-move-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.idx);
          const target = idx + Number(b.dataset.dir);
          if (target < 0 || target >= drawerSections.length) return;
          const copy = [...drawerSections];
          const [item] = copy.splice(idx, 1);
          copy.splice(target, 0, item);
          runOwnerCmdAction({ action: 'save_custom_drawer_sections', sections: copy }, 'تم تعديل الترتيب.', 'owner_tools');
        });
      });
      body.querySelectorAll('.drw-edit-btn').forEach((b) => {
        b.addEventListener('click', () => {
          state.editingCustomDrawerId = b.dataset.sid;
          renderOwnerToolsTab(body, ov, suite, isOwner);
        });
      });
      body.querySelectorAll('.drw-del-btn').forEach((b) => {
        b.addEventListener('click', () => {
          if (state.editingCustomDrawerId === b.dataset.sid) state.editingCustomDrawerId = null;
          runOwnerCmdAction({ action: 'save_custom_drawer_sections', sections: drawerSections.filter((sec) => sec.id !== b.dataset.sid) }, 'تم حذف القسم.', 'owner_tools');
        });
      });

      const collectBuilderPayload = () => ({
        action: 'save_profile_builder',
        toggles: {
          feat_profile_likes: $('profFeatLikes')?.checked ? 1 : 0,
          feat_profile_rating: $('profFeatRating')?.checked ? 1 : 0,
          feat_profile_music: $('profFeatMusic')?.checked ? 1 : 0,
          feat_profile_friends: $('profFeatFriends')?.checked ? 1 : 0,
          feat_profile_gifts: $('profFeatGifts')?.checked ? 1 : 0,
          feat_profile_relations: $('profFeatRelations')?.checked ? 1 : 0,
          feat_profile_wall: $('profFeatWall')?.checked ? 1 : 0,
          feat_profile_visit_notif: $('profFeatVisitNotif')?.checked ? 1 : 0
        },
        fields: profileFields.map((fld, idx) => {
          const chk = body.querySelector(`.prof-dyn-enable-chk[data-idx="${idx}"]`);
          return { ...fld, enabled: chk ? chk.checked : fld.enabled !== false };
        })
      });

      $('ownerAddProfFieldBtn')?.addEventListener('click', () => {
        const label = ($('ownerProfFieldLabel')?.value || '').trim();
        const placeholder = ($('ownerProfFieldPlaceholder')?.value || '').trim();
        if (!label) return showToast('اكتب اسم الحقل أولاً.', true);
        const payload = collectBuilderPayload();
        payload.fields.push({ id: `fld_${Date.now().toString(36)}`, label, placeholder, enabled: true });
        runOwnerCmdAction(payload, 'تمت إضافة الحقل الجديد للبروفايل!', 'owner_tools');
      });
      body.querySelectorAll('.prof-dyn-del-btn').forEach((b) => {
        b.addEventListener('click', () => {
          const idx = Number(b.dataset.idx);
          const payload = collectBuilderPayload();
          payload.fields = payload.fields.filter((_, i) => i !== idx);
          runOwnerCmdAction(payload, 'تم حذف الحقل من البروفايل.', 'owner_tools');
        });
      });
      $('ownerSaveProfileBuilderBtn')?.addEventListener('click', () => {
        runOwnerCmdAction(collectBuilderPayload(), 'تم حفظ إعدادات وحقول الملف الشخصي للجميع!', 'owner_tools');
      });
    }

    function renderAdsManagerTab(body, ov, suite, isOwner) {
      if (!isOwner && !hasPerm('manage_ads')) {
        body.innerHTML = '<div class="form-error">إدارة الإعلانات غير متاحة لرتبتك.</div>';
        return;
      }
      const existingAds = Array.isArray(suite?.adUnits)
        ? suite.adUnits
        : (Array.isArray(ov?.adUnits)
            ? ov.adUnits
            : (Array.isArray(ov?.settings?.ad_units) ? ov.settings.ad_units : (state.settings?.ad_units || [])));
      if (!Array.isArray(state.adUnitsDraft)) {
        state.adUnitsDraft = existingAds.map((ad) => ({ ...ad }));
      }
      const list = state.adUnitsDraft;
      const editAd = state.editingAdId ? list.find((a) => a.id === state.editingAdId) : null;
      const placeLabels = {
        both: 'صفحة الدخول + القائمة الجانبية',
        auth: 'أسفل صفحة الدخول فقط',
        drawer: 'أسفل القائمة الجانبية فقط'
      };

      const persistAds = async (nextList, okMsg) => {
        try {
          const res = await api('/api/owner/ads', { method: 'PUT', body: { adUnits: nextList } });
          const savedList = Array.isArray(res?.adUnits) ? res.adUnits : nextList;
          state.adUnitsDraft = savedList.map((a) => ({ ...a }));
          if (state.ownerSuite) state.ownerSuite.adUnits = savedList;
          if (state.adminOverview) {
            state.adminOverview.adUnits = savedList;
            if (state.adminOverview.settings) state.adminOverview.settings.ad_units = savedList;
          }
          if (res?.settings && typeof rawCtx.applySiteSettings === 'function') {
            rawCtx.applySiteSettings(res.settings);
          }
          showToast(okMsg);
          renderAdsManagerTab(body, ov, suite, isOwner);
        } catch (err) {
          showToast(err.message || 'تعذر حفظ الإعلانات.', true);
        }
      };

      body.innerHTML = `
        <div class="owner-suite-section">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h4><i class="fa-solid fa-rectangle-ad" style="color:#F59E0B;"></i> إدارة الإعلانات والأكواد المخصصة (HTML / Script)</h4>
            <span class="muted">يدعم أكواد Google AdSense ووسوم &lt;script&gt;</span>
          </div>

          <div class="news-composer" style="margin-top:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong>${editAd ? `✏️ تعديل الإعلان: ${escapeHtml(editAd.title)}` : '➕ إضافة كود إعلان جديد'}</strong>
              ${editAd ? '<button type="button" id="adCancelEditBtn" class="btn-secondary btn-xs">إلغاء التعديل</button>' : ''}
            </div>
            <div class="form-grid-2">
              <div>
                <label class="muted">عنوان الإعلان</label>
                <input type="text" id="adTitleInput" placeholder="مثال: بانر Google AdSense السفلي" value="${escapeHtml(editAd?.title || '')}" maxlength="80" />
              </div>
              <div>
                <label class="muted">مكان الظهور</label>
                <select id="adPlacementSel">
                  <option value="both" ${(!editAd || editAd.placement === 'both') ? 'selected' : ''}>صفحة الدخول + أسفل القائمة الجانبية</option>
                  <option value="auth" ${editAd?.placement === 'auth' ? 'selected' : ''}>أسفل صفحة الدخول فقط</option>
                  <option value="drawer" ${editAd?.placement === 'drawer' ? 'selected' : ''}>أسفل القائمة الجانبية فقط</option>
                </select>
              </div>
            </div>
            <div>
              <label class="muted">كود الإعلان (HTML أو &lt;script&gt;)</label>
              <textarea id="adCodeInput" rows="4" dir="ltr" style="font-family:monospace;font-size:12px;" placeholder="<script async src=...></script> أو كود HTML">${escapeHtml(editAd?.code || '')}</textarea>
            </div>
            <div class="inline-row" style="justify-content:space-between;flex-wrap:wrap;gap:8px;">
              <label class="switch-label">
                <input type="checkbox" id="adEnabledChk" ${(!editAd || editAd.enabled !== false) ? 'checked' : ''} />
                <span>تشغيل الإعلان فوراً بعد الحفظ</span>
              </label>
              <button type="button" id="adSaveUnitBtn" class="btn-primary btn-sm">
                <i class="fa-solid ${editAd ? 'fa-floppy-disk' : 'fa-plus'}"></i> ${editAd ? 'حفظ تعديلات الإعلان' : '+ إضافة كود إعلان'}
              </button>
            </div>
          </div>

          <div class="news-feed-list" style="margin-top:10px;">
            ${list.length ? list.map((ad) => `
              <div class="admin-list-card" style="flex-direction:column;align-items:stretch;gap:8px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <strong>${escapeHtml(ad.title || 'إعلان')}</strong>
                    <span class="radar-meta-pill">${escapeHtml(placeLabels[ad.placement] || placeLabels.both)}</span>
                    <span class="radar-meta-pill" style="background:${ad.enabled !== false ? 'rgba(16,185,129,0.22)' : 'rgba(239,68,68,0.2)'};color:${ad.enabled !== false ? '#6ee7b7' : '#fca5a5'};border-color:${ad.enabled !== false ? 'rgba(52,211,153,0.45)' : 'rgba(248,113,113,0.4)'};">
                      ${ad.enabled !== false ? '● قيد التشغيل' : '○ متوقف'}
                    </span>
                  </div>
                  <div class="inline-row" style="gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn-xs ad-toggle-btn ${ad.enabled !== false ? 'btn-secondary' : 'btn-primary'}" data-ad-id="${escapeHtml(ad.id)}">
                      <i class="fa-solid ${ad.enabled !== false ? 'fa-pause' : 'fa-play'}"></i> ${ad.enabled !== false ? 'إيقاف' : 'تشغيل'}
                    </button>
                    <button type="button" class="btn-secondary btn-xs ad-edit-btn" data-ad-id="${escapeHtml(ad.id)}"><i class="fa-solid fa-pen"></i> تعديل</button>
                    <button type="button" class="btn-danger btn-xs ad-del-btn" data-ad-id="${escapeHtml(ad.id)}"><i class="fa-solid fa-trash"></i> حذف</button>
                  </div>
                </div>
                <pre dir="ltr" style="margin:0;padding:8px;border-radius:8px;background:rgba(2,6,23,0.65);border:1px solid rgba(148,163,184,0.18);color:#cbd5e1;font-size:11px;overflow:auto;max-height:80px;">${escapeHtml(String(ad.code || '').slice(0, 360))}</pre>
              </div>
            `).join('') : '<div class="muted" style="text-align:center;padding:14px;">لا توجد أكواد إعلانية مضافة حالياً. أضف أول كود إعلان من النموذج أعلاه.</div>'}
          </div>
        </div>
      `;

      $('adCancelEditBtn')?.addEventListener('click', () => {
        state.editingAdId = null;
        renderAdsManagerTab(body, ov, suite, isOwner);
      });

      $('adSaveUnitBtn')?.addEventListener('click', async () => {
        const title = ($('adTitleInput')?.value || '').trim() || `إعلان ${list.length + 1}`;
        const placement = $('adPlacementSel')?.value || 'both';
        const code = ($('adCodeInput')?.value || '').trim();
        const enabled = Boolean($('adEnabledChk')?.checked);
        if (!code) return showToast('أدخل كود HTML أو Script للإعلان أولاً.', true);

        const nextList = list.map((a) => ({ ...a }));
        if (editAd) {
          const idx = nextList.findIndex((a) => a.id === editAd.id);
          if (idx >= 0) {
            nextList[idx] = { ...nextList[idx], title, placement, code, enabled, updatedAt: new Date().toISOString() };
          }
          state.editingAdId = null;
          await persistAds(nextList, 'تم تحديث وحفظ كود الإعلان بنجاح!');
        } else {
          nextList.push({
            id: `ad_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
            title,
            placement,
            code,
            enabled,
            updatedAt: new Date().toISOString()
          });
          await persistAds(nextList, 'تمت إضافة كود الإعلان وحفظه بنجاح!');
        }
      });

      body.querySelectorAll('.ad-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.adId;
          const nextList = list.map((a) => (a.id === id ? { ...a, enabled: a.enabled === false } : { ...a }));
          const toggled = nextList.find((a) => a.id === id);
          await persistAds(nextList, toggled?.enabled ? 'تم تشغيل الإعلان.' : 'تم إيقاف الإعلان.');
        });
      });

      body.querySelectorAll('.ad-edit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.editingAdId = btn.dataset.adId;
          renderAdsManagerTab(body, ov, suite, isOwner);
        });
      });

      body.querySelectorAll('.ad-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.dataset.adId;
          if (!confirm('حذف كود الإعلان نهائياً؟')) return;
          if (state.editingAdId === id) state.editingAdId = null;
          const nextList = list.filter((a) => a.id !== id);
          await persistAds(nextList, 'تم حذف الإعلان بنجاح.');
        });
      });
    }

    function renderStaffActivityTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">سجل التزام ونشاط الإداريين مخصص للمالك فقط.</div>';
        return;
      }
      const rows = Array.isArray(suite?.staffActivity) ? suite.staffActivity : [];
      const onlineCount = rows.filter((r) => r.isOnline).length;
      const totalHours = rows.reduce((sum, r) => sum + Number(r.totalOnlineHours || 0), 0);
      const totalActions = rows.reduce((sum, r) => sum + Number(r.actionsCount || 0), 0);

      body.innerHTML = `
        <div class="owner-suite-section">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h4><i class="fa-solid fa-user-clock" style="color:#F59E0B;"></i> سجل التزام ونشاط الإداريين</h4>
            <button type="button" id="staffActivityRefreshBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-rotate"></i> تحديث مباشر</button>
          </div>
          <div class="stats-grid-4" style="margin:10px 0;">
            <div class="stat-mini"><span>إجمالي الطاقم</span><strong>${rows.length}</strong></div>
            <div class="stat-mini"><span>متواجدون الآن</span><strong style="color:#6ee7b7;">${onlineCount}</strong></div>
            <div class="stat-mini"><span>إجمالي الساعات</span><strong>${totalHours.toFixed(1)} س</strong></div>
            <div class="stat-mini"><span>إجمالي الإجراءات</span><strong>${totalActions}</strong></div>
          </div>
          <div class="adm-staff-table-wrap">
            <table class="adm-staff-table">
              <thead>
                <tr>
                  <th>الإداري</th>
                  <th>الرتبة</th>
                  <th>الحالة</th>
                  <th>ساعات التواجد</th>
                  <th>الإجراءات الإدارية</th>
                </tr>
              </thead>
              <tbody>
                ${rows.length ? rows.map((row) => `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:8px;">
                        ${row.avatarUrl ? `<img src="${escapeHtml(row.avatarUrl)}" loading="lazy" decoding="async" style="width:30px;height:30px;border-radius:8px;object-fit:cover;" alt="" />` : ''}
                        <div>
                          <strong>${escapeHtml(row.displayName || row.username)}</strong>
                          <div class="muted" style="font-size:11px;">@${escapeHtml(row.username || '')}</div>
                        </div>
                      </div>
                    </td>
                    <td>${roleBadgeHTML(row.role)}</td>
                    <td>
                      <span class="adm-staff-live-pill ${row.isOnline ? 'is-online' : 'is-offline'}">
                        ${row.isOnline ? '● متصل الآن' : '○ غير متصل'}
                      </span>
                    </td>
                    <td><strong>${Number(row.totalOnlineHours || 0).toFixed(2)}</strong> ساعة <span class="muted">(${Number(row.totalOnlineMinutes || 0)} د)</span></td>
                    <td><strong>${Number(row.actionsCount || 0)}</strong> إجراء</td>
                  </tr>
                `).join('') : '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">لا توجد حسابات إدارية مسجلة بعد.</td></tr>'}
              </tbody>
            </table>
          </div>
        </div>
      `;

      $('staffActivityRefreshBtn')?.addEventListener('click', async () => {
        try {
          const res = await api('/api/owner/staff-activity');
          if (Array.isArray(res?.staffActivity)) {
            if (!state.ownerSuite) state.ownerSuite = {};
            state.ownerSuite.staffActivity = res.staffActivity;
          }
          showToast('تم تحديث سجل نشاط الإداريين.');
          renderStaffActivityTab(body, ov, state.ownerSuite || suite, isOwner);
        } catch (err) {
          showToast(err.message || 'تعذر التحديث.', true);
        }
      });
    }

    function renderScheduledMessagesTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">الرسائل المجدولة مخصصة للمالك فقط.</div>';
        return;
      }
      const list = Array.isArray(suite?.scheduledMessages) ? suite.scheduledMessages : [];
      const editItem = state.editingScheduledId ? list.find((x) => x.id === state.editingScheduledId) : null;
      const roomsList = ov.rooms || state.rooms || [];
      const curStyle = editItem?.cardStyle || 'gold_3d';
      const curColor = editItem?.textColor || '#fef3c7';
      const curFont = editItem?.fontFamily || 'Cairo, sans-serif';

      body.innerHTML = `
        <div class="owner-suite-section">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <h4><i class="fa-solid fa-clock-rotate-left" style="color:#F59E0B;"></i> ${editItem ? `✏️ تعديل رسالة مجدولة` : 'الرسائل المجدولة والتنبيهات الدورية'}</h4>
            ${editItem ? '<button type="button" id="schedCancelEditBtn" class="btn-secondary btn-xs">إلغاء التعديل</button>' : ''}
          </div>
          <div class="news-composer" style="margin-top:8px;">
            <div class="form-grid-2">
              <div>
                <label class="muted">عنوان التنبيه</label>
                <input type="text" id="schedMsgTitle" placeholder="مثال: ترحيب وتذكير بالقوانين" value="${escapeHtml(editItem?.title || '')}" maxlength="80" />
              </div>
              <div>
                <label class="muted">الغرفة المستهدفة</label>
                <select id="schedMsgRoom">
                  <option value="all" ${(!editItem || editItem.targetRoomId === 'all') ? 'selected' : ''}>🌟 جميع الغرف</option>
                  ${roomsList.map((r) => `<option value="${escapeHtml(r.id)}" ${editItem?.targetRoomId === r.id ? 'selected' : ''}>${escapeHtml(r.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="muted">التكرار كل (بالدقائق)</label>
                <input type="number" id="schedMsgInterval" min="1" max="1440" value="${Number(editItem?.intervalMinutes || 15)}" />
              </div>
              <div>
                <label class="muted">نوع الخط</label>
                <select id="schedMsgFont">
                  ${BROADCAST_FONT_OPTIONS.map((f) => `<option value="${escapeHtml(f.id)}" ${curFont === f.id ? 'selected' : ''}>${escapeHtml(f.label)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div>
              <label class="muted">نص الرسالة الدورية</label>
              <textarea id="schedMsgContent" rows="2" maxlength="500" placeholder="اكتب محتوى التنبيه أو الإعلان الدوري...">${escapeHtml(editItem?.content || '')}</textarea>
            </div>
            <div class="form-grid-2">
              <div>
                <label class="muted">لون النص</label>
                <input type="color" id="schedMsgColor" value="${escapeHtml(curColor)}" />
              </div>
              <div style="display:flex;align-items:flex-end;">
                <label class="switch-label"><input type="checkbox" id="schedMsgActiveChk" ${!editItem || editItem.isActive !== false ? 'checked' : ''} /><span>تشغيل تلقائي فوري</span></label>
              </div>
            </div>
            <div>
              <label class="muted">تصميم البطاقة:</label>
              <div class="broadcast-style-grid" id="schedStyleGrid">
                ${CARD_STYLE_OPTIONS.map((st) => `
                  <button type="button" class="broadcast-style-chip ${curStyle === st.id ? 'active' : ''}" data-sched-style="${st.id}">${escapeHtml(st.label)}</button>
                `).join('')}
              </div>
              <input type="hidden" id="schedMsgStyle" value="${escapeHtml(curStyle)}" />
            </div>
            <div>
              <label class="muted">معاينة مباشرة:</label>
              <div id="schedMsgPreviewBox" class="broadcast-preview-box broadcast-style-${escapeHtml(curStyle)}" style="color:${escapeHtml(curColor)};font-family:${escapeHtml(curFont)};">
                <div class="msg-broadcast-title">${escapeHtml(editItem?.title || '🔔 تنبيه دوري')}</div>
                <div class="msg-broadcast-body">${escapeHtml(editItem?.content || 'هنا يظهر شكل الرسالة الدورية للأعضاء')}</div>
              </div>
            </div>
            <button type="button" id="schedMsgSaveBtn" class="btn-primary btn-sm">
              <i class="fa-solid ${editItem ? 'fa-floppy-disk' : 'fa-plus'}"></i> ${editItem ? 'حفظ التعديلات' : 'إضافة وتفعيل الرسالة المجدولة'}
            </button>
          </div>

          <div class="news-feed-list" style="margin-top:12px;">
            ${list.length ? list.map((item) => {
              const roomName = item.targetRoomId === 'all'
                ? 'جميع الغرف'
                : (roomsList.find((r) => r.id === item.targetRoomId)?.name || item.targetRoomId);
              const styleLabel = CARD_STYLE_OPTIONS.find((s) => s.id === item.cardStyle)?.label || item.cardStyle;
              return `
                <div class="sched-msg-card ${item.isActive ? '' : 'is-paused'}">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <div>
                      <strong>${escapeHtml(item.title || '🔔 تنبيه دوري')}</strong>
                      <div class="muted" style="font-size:11.5px;">
                        الغرفة: ${escapeHtml(roomName)} • كل <strong>${Number(item.intervalMinutes || 15)}</strong> دقيقة • مرات الإرسال: ${Number(item.sentCount || 0)} • ${escapeHtml(styleLabel)}
                      </div>
                    </div>
                    <span class="adm-staff-live-pill ${item.isActive ? 'is-online' : 'is-offline'}">
                      ${item.isActive ? '● نشط' : '⏸ متوقف مؤقتاً'}
                    </span>
                  </div>
                  <div class="broadcast-preview-box broadcast-style-${escapeHtml(item.cardStyle || 'gold_3d')}" style="color:${escapeHtml(item.textColor || '#fef3c7')};font-family:${escapeHtml(item.fontFamily || 'Cairo, sans-serif')};padding:8px 10px;">
                    <div class="msg-broadcast-body" style="font-size:12.5px;">${escapeHtml(item.content)}</div>
                  </div>
                  <div class="inline-row" style="justify-content:flex-end;gap:6px;flex-wrap:wrap;">
                    <button type="button" class="btn-xs sched-toggle-btn ${item.isActive ? 'btn-secondary' : 'btn-primary'}" data-id="${escapeHtml(item.id)}" data-active="${item.isActive ? '1' : '0'}">
                      <i class="fa-solid ${item.isActive ? 'fa-pause' : 'fa-play'}"></i> ${item.isActive ? 'إيقاف مؤقت' : 'تشغيل'}
                    </button>
                    <button type="button" class="btn-secondary btn-xs sched-edit-btn" data-id="${escapeHtml(item.id)}"><i class="fa-solid fa-pen"></i> تعديل</button>
                    <button type="button" class="btn-danger btn-xs sched-del-btn" data-id="${escapeHtml(item.id)}"><i class="fa-solid fa-trash"></i> حذف نهائي</button>
                  </div>
                </div>
              `;
            }).join('') : '<div class="muted" style="text-align:center;padding:12px;">لا توجد رسائل مجدولة حالياً. أضف أول رسالة دورية من الأعلى.</div>'}
          </div>
        </div>
      `;

      const updateSchedPreview = () => {
        const pv = $('schedMsgPreviewBox');
        if (!pv) return;
        const stKey = $('schedMsgStyle')?.value || 'gold_3d';
        const txtCol = $('schedMsgColor')?.value || '#fef3c7';
        const ff = $('schedMsgFont')?.value || 'Cairo, sans-serif';
        const titleTxt = ($('schedMsgTitle')?.value || '🔔 تنبيه دوري').trim();
        const msgTxt = ($('schedMsgContent')?.value || 'هنا يظهر شكل الرسالة الدورية للأعضاء').trim();
        pv.className = `broadcast-preview-box broadcast-style-${stKey}`;
        pv.style.color = txtCol;
        pv.style.fontFamily = ff;
        pv.innerHTML = `<div class="msg-broadcast-title">${escapeHtml(titleTxt)}</div><div class="msg-broadcast-body">${escapeHtml(msgTxt)}</div>`;
      };
      body.querySelectorAll('#schedStyleGrid .broadcast-style-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
          body.querySelectorAll('#schedStyleGrid .broadcast-style-chip').forEach((c) => c.classList.remove('active'));
          chip.classList.add('active');
          if ($('schedMsgStyle')) $('schedMsgStyle').value = chip.dataset.schedStyle || 'gold_3d';
          updateSchedPreview();
        });
      });
      $('schedMsgTitle')?.addEventListener('input', updateSchedPreview);
      $('schedMsgContent')?.addEventListener('input', updateSchedPreview);
      $('schedMsgColor')?.addEventListener('input', updateSchedPreview);
      $('schedMsgFont')?.addEventListener('change', updateSchedPreview);
      $('schedCancelEditBtn')?.addEventListener('click', () => {
        state.editingScheduledId = null;
        renderScheduledMessagesTab(body, ov, suite, isOwner);
      });

      $('schedMsgSaveBtn')?.addEventListener('click', async () => {
        const content = ($('schedMsgContent')?.value || '').trim();
        if (!content) return showToast('يرجى كتابة نص الرسالة الدورية أولاً.', true);
        const payload = {
          title: ($('schedMsgTitle')?.value || '').trim(),
          content,
          intervalMinutes: Math.max(1, Math.min(1440, Number($('schedMsgInterval')?.value) || 15)),
          targetRoomId: $('schedMsgRoom')?.value || 'all',
          isActive: Boolean($('schedMsgActiveChk')?.checked),
          textColor: $('schedMsgColor')?.value || '#fef3c7',
          fontFamily: $('schedMsgFont')?.value || 'Cairo, sans-serif',
          cardStyle: $('schedMsgStyle')?.value || 'gold_3d'
        };
        try {
          if (editItem) {
            await api(`/api/owner/scheduled-messages/${encodeURIComponent(editItem.id)}`, { method: 'PUT', body: payload });
            state.editingScheduledId = null;
            showToast('تم تعديل الرسالة المجدولة بنجاح!');
          } else {
            await api('/api/owner/scheduled-messages', { method: 'POST', body: payload });
            showToast('تمت إضافة الرسالة المجدولة بنجاح!');
          }
          await refreshPanel('scheduled_messages');
        } catch (err) {
          showToast(err.message || 'تعذر حفظ الرسالة المجدولة.', true);
        }
      });

      body.querySelectorAll('.sched-toggle-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const isCurrentlyActive = btn.dataset.active === '1';
          try {
            await api(`/api/owner/scheduled-messages/${encodeURIComponent(btn.dataset.id)}`, {
              method: 'PUT',
              body: { toggleOnly: true, isActive: !isCurrentlyActive }
            });
            showToast(isCurrentlyActive ? 'تم إيقاف الرسالة مؤقتاً.' : 'تم تشغيل الرسالة المجدولة.');
            await refreshPanel('scheduled_messages');
          } catch (err) { showToast(err.message, true); }
        });
      });

      body.querySelectorAll('.sched-edit-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.editingScheduledId = btn.dataset.id;
          renderScheduledMessagesTab(body, ov, suite, isOwner);
        });
      });

      body.querySelectorAll('.sched-del-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (!confirm('حذف هذه الرسالة المجدولة نهائياً؟')) return;
          try {
            if (state.editingScheduledId === btn.dataset.id) state.editingScheduledId = null;
            await api(`/api/owner/scheduled-messages/${encodeURIComponent(btn.dataset.id)}`, { method: 'DELETE' });
            showToast('تم حذف الرسالة المجدولة نهائياً.');
            await refreshPanel('scheduled_messages');
          } catch (err) { showToast(err.message, true); }
        });
      });
    }

    function renderSoundsManagerTab(body, ov, suite, isOwner) {
      if (!isOwner) {
        body.innerHTML = '<div class="form-error">إدارة النغمات الصوتية مخصصة لصاحب الموقع فقط.</div>';
        return;
      }

      const SOUND_SLOTS = [
        {
          key: 'room_msg',
          title: 'نغمة رسائل الغرفة العامة',
          desc: 'تعمل عند وصول رسالة جديدة في الغرفة للمستقبلين فقط (دون إزعاج مرسل الرسالة نفسه).',
          icon: 'fa-solid fa-comments',
          accent: '#38bdf8'
        },
        {
          key: 'mention',
          title: 'نغمة المنشن / النداء بالاسم',
          desc: 'تعمل فقط على جهاز العضو الذي تم عمل منشن له أو ذكر اسمه في الغرفة.',
          icon: 'fa-solid fa-at',
          accent: '#f59e0b'
        },
        {
          key: 'pm',
          title: 'نغمة الرسائل الخاصة وإشعار الخاص',
          desc: 'تعمل عند استلام رسالة خاصة جديدة أو ظهور تنبيه رسالة غير مقروءة.',
          icon: 'fa-solid fa-envelope',
          accent: '#a855f7'
        },
        {
          key: 'admin_notice',
          title: 'نغمة التنبيهات والإعلانات الإدارية العامة',
          desc: 'تعمل عند إرسال إعلان عام أو رسالة تنبيه إدارية في الغرف.',
          icon: 'fa-solid fa-bullhorn',
          accent: '#facc15'
        },
        {
          key: 'sanction',
          title: 'نغمة العقوبات الموحدة (الكتم، الطرد، الحظر)',
          desc: 'نغمة واحدة موحدة تعمل عند تطبيق الكتم (يدوي/تلقائي)، أو الطرد، أو الحظر.',
          icon: 'fa-solid fa-gavel',
          accent: '#ef4444'
        },
        {
          key: 'news_wall',
          title: 'نغمة الأخبار والحائط',
          desc: 'تعمل عند نشر خبر جديد أو منشور أو تفاعل/تعليق على حائط الأصدقاء.',
          icon: 'fa-solid fa-newspaper',
          accent: '#10b981'
        },
        {
          key: 'notif',
          title: 'نغمة الإشعارات العامة',
          desc: 'تعمل عند وصول أي إشعار عام في قائمة الإشعارات.',
          icon: 'fa-solid fa-bell',
          accent: '#60a5fa'
        },
        {
          key: 'quiz_win',
          title: 'نغمة الفوز في بوت المسابقات',
          desc: 'تعمل فور إجابة أحد الأعضاء إجابة صحيحة وفوزه في سؤال بوت المسابقات.',
          icon: 'fa-solid fa-trophy',
          accent: '#fbbf24'
        }
      ];

      const siteSet = ov.settings || state.settings || {};
      const effects = suite?.soundEffects || siteSet.sound_effects || {};
      const defaultVol = Math.max(0, Math.min(10, Math.round(Number(suite?.soundDefaultVolume ?? siteSet.sound_default_volume ?? 8))));

      body.innerHTML = `
        <div class="adm-box">
          <h4><i class="fa-solid fa-volume-high" style="color:#fbbf24;"></i> مستوى الصوت الافتراضي للتنبيهات (0 – 10)</h4>
          <p class="muted" style="font-size:12px;margin:0 0 10px;">يحدد مستوى الصوت الافتراضي لجميع الأعضاء (0 = صامت / كتم، 10 = أعلى صوت)، مع بقاء شريط التحكم الشخصي متاحاً لكل عضو في إعداداته.</p>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:rgba(15,23,42,0.55);border:1px solid rgba(251,191,36,0.22);padding:12px;border-radius:12px;">
            <span id="admSoundVolIcon" style="font-size:18px;color:#fbbf24;"><i class="fa-solid ${defaultVol === 0 ? 'fa-volume-xmark' : 'fa-volume-high'}"></i></span>
            <input type="range" id="admSoundVolRange" min="0" max="10" step="1" value="${defaultVol}" style="flex:1;min-width:160px;accent-color:#fbbf24;" />
            <span id="admSoundVolBadge" style="min-width:86px;text-align:center;font-weight:800;font-size:13px;padding:4px 10px;border-radius:999px;background:rgba(251,191,36,0.16);color:#fde68a;border:1px solid rgba(251,191,36,0.35);">
              ${defaultVol === 0 ? 'صامت (0)' : `${defaultVol} / 10`}
            </span>
            <button type="button" id="admSoundVolTestBtn" class="btn-secondary btn-xs"><i class="fa-solid fa-play"></i> تجربة الصوت</button>
            <button type="button" id="admSoundVolSaveBtn" class="btn-primary btn-xs"><i class="fa-solid fa-floppy-disk"></i> حفظ مستوى الصوت</button>
          </div>
        </div>

        <div class="adm-box" style="margin-top:12px;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
            <div>
              <h4 style="margin:0;"><i class="fa-solid fa-music" style="color:#38bdf8;"></i> إدارة النغمات الصوتية المخصصة (8 أحداث)</h4>
              <p class="muted" style="font-size:11.5px;margin:4px 0 0;">صيغ الجوال المدعومة: <strong>MP3 / M4A / AAC / WAV / OGG</strong> • الحد الأقصى للحجم: <strong>1 ميجابايت</strong> (تحفظ في Firebase وتُحمّل مسبقاً لتعمل فوراً).</p>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(275px,1fr));gap:10px;">
            ${SOUND_SLOTS.map((slot) => {
              const curUrl = String(effects[slot.key] || '').trim();
              const hasCustom = Boolean(curUrl);
              return `
                <div class="adm-sound-slot-card" data-sound-key="${slot.key}" style="background:rgba(15,23,42,0.72);border:1px solid ${hasCustom ? 'rgba(16,185,129,0.45)' : 'rgba(148,163,184,0.22)'};border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span style="width:34px;height:34px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;background:rgba(30,41,59,0.9);color:${slot.accent};border:1px solid rgba(148,163,184,0.2);flex-shrink:0;">
                        <i class="${slot.icon}"></i>
                      </span>
                      <div>
                        <div style="font-weight:800;font-size:13px;color:#f8fafc;">${escapeHtml(slot.title)}</div>
                        <div style="font-size:11px;color:#94a3b8;line-height:1.45;margin-top:2px;">${escapeHtml(slot.desc)}</div>
                      </div>
                    </div>
                  </div>

                  <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;border-radius:8px;background:rgba(2,6,23,0.45);font-size:11.5px;">
                    <span style="color:${hasCustom ? '#6ee7b7' : '#cbd5e1'};font-weight:700;">
                      <i class="fa-solid ${hasCustom ? 'fa-circle-check' : 'fa-wave-square'}" style="margin-left:4px;"></i>
                      ${hasCustom ? 'نغمة مخصصة محفوظة' : 'النغمة الافتراضية الذكية'}
                    </span>
                    <span class="adm-sound-status-lbl" data-sound-status="${slot.key}" style="color:#94a3b8;font-size:10.5px;">${hasCustom ? 'Firebase ✓' : 'تلقائي'}</span>
                  </div>

                  <input type="file" class="hidden adm-sound-file-input" data-sound-key="${slot.key}" accept=".mp3,.m4a,.mp4,.aac,.wav,.ogg,.webm,audio/mpeg,audio/mp3,audio/mp4,audio/m4a,audio/x-m4a,audio/mp4a-latm,audio/aac,audio/x-aac,audio/wav,audio/x-wav,audio/ogg,audio/webm,audio/*" />

                  <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:auto;">
                    <button type="button" class="btn-primary btn-xs adm-sound-upload-btn" data-sound-key="${slot.key}" style="flex:1;min-width:115px;">
                      <i class="fa-solid fa-upload"></i> ${hasCustom ? 'استبدال النغمة' : 'رفع نغمة من الجوال'}
                    </button>
                    <button type="button" class="btn-secondary btn-xs adm-sound-test-btn" data-sound-key="${slot.key}" data-sound-url="${escapeHtml(curUrl)}">
                      <i class="fa-solid fa-play"></i> تجربة الصوت
                    </button>
                    ${hasCustom ? `
                      <button type="button" class="btn-danger btn-xs adm-sound-delete-btn" data-sound-key="${slot.key}" title="حذف النغمة المخصصة والعودة للافتراضية">
                        <i class="fa-solid fa-trash"></i> حذف
                      </button>
                    ` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;

      let activePreviewAudio = null;
      let activePreviewBtn = null;
      const stopActivePreview = () => {
        if (activePreviewAudio) {
          try {
            activePreviewAudio.pause();
            activePreviewAudio.currentTime = 0;
          } catch {}
          activePreviewAudio = null;
        }
        if (activePreviewBtn) {
          activePreviewBtn.innerHTML = '<i class="fa-solid fa-play"></i> تجربة الصوت';
          activePreviewBtn = null;
        }
      };

      const readSelectedPreviewVol = () => Math.max(0, Math.min(10, Math.round(Number($('admSoundVolRange')?.value ?? defaultVol))));

      const playAdminSoundPreview = (soundKey, customUrl, triggerBtn) => {
        const previewVol = Math.max(1, readSelectedPreviewVol());
        const sameBtn = activePreviewBtn && activePreviewBtn === triggerBtn && activePreviewAudio;
        stopActivePreview();
        if (sameBtn) return;

        if (customUrl) {
          try {
            const aud = new Audio(customUrl);
            aud.playsInline = true;
            aud.setAttribute('playsinline', '');
            aud.muted = false;
            aud.volume = Math.min(1, Math.pow(previewVol / 10, 1.25));
            activePreviewAudio = aud;
            activePreviewBtn = triggerBtn;
            if (triggerBtn) triggerBtn.innerHTML = '<i class="fa-solid fa-stop"></i> إيقاف';
            aud.onended = () => stopActivePreview();
            aud.onerror = () => {
              stopActivePreview();
              if (typeof rawCtx.playNotificationChime === 'function') {
                rawCtx.playNotificationChime(soundKey, { ignoreMute: true, overrideVolume: previewVol, overrideUrl: '' });
              }
            };
            const pr = aud.play();
            if (pr && typeof pr.catch === 'function') {
              pr.catch(() => {
                stopActivePreview();
                showToast('تعذر تشغيل المقطع الصوتي.', true);
              });
            }
            return;
          } catch {
            stopActivePreview();
          }
        }
        if (typeof rawCtx.playNotificationChime === 'function') {
          rawCtx.playNotificationChime(soundKey, { ignoreMute: true, overrideVolume: previewVol, overrideUrl: '' });
        } else {
          showToast('تم تشغيل معاينة النغمة الافتراضية.');
        }
      };

      const validateSoundFileBeforeUpload = async (file) => {
        if (!file) throw new Error('يرجى اختيار ملف صوتي.');
        const mime = String(file.type || '').toLowerCase().split(';')[0].trim();
        const name = String(file.name || '').toLowerCase().trim();
        const validExt = /\.(mp3|mp4|m4a|aac|wav|ogg|webm|flac)$/i.test(name);
        const allowedMimes = new Set([
          'audio/mpeg',
          'audio/mp3',
          'audio/mp4',
          'audio/m4a',
          'audio/x-m4a',
          'audio/mp4a-latm',
          'audio/aac',
          'audio/x-aac',
          'audio/ogg',
          'audio/wav',
          'audio/x-wav',
          'audio/wave',
          'audio/vnd.wave',
          'audio/webm',
          'audio/flac',
          'audio/x-flac'
        ]);
        const isMobileAudioMime = allowedMimes.has(mime) || mime.startsWith('audio/') || (mime === 'video/mp4' && /\.(m4a|mp4|aac)$/i.test(name));
        if (!validExt && !isMobileAudioMime) {
          throw new Error('صيغة الملف غير مدعومة. يُسمح بصيغ الجوال المعروفة: MP3, M4A, AAC, WAV, OGG.');
        }
        if (file.size <= 0) {
          throw new Error('الملف الصوتي فارغ أو تالف.');
        }
        const MAX_DB_SOUND_BYTES = 1024 * 1024;
        if (file.size > MAX_DB_SOUND_BYTES) {
          const mb = (file.size / (1024 * 1024)).toFixed(2);
          throw new Error(`عذراً، حجم الملف (${mb} ميجابايت) يتجاوز الحد الأقصى المسموح (1 ميجابايت) لضمان الحفظ الآمن في قاعدة البيانات وسرعة تشغيل الإشعارات.`);
        }

        const measureViaAudioTag = () => new Promise((resolve) => {
          const objUrl = URL.createObjectURL(file);
          const probe = new Audio();
          probe.preload = 'metadata';
          const timer = setTimeout(() => {
            URL.revokeObjectURL(objUrl);
            resolve(NaN);
          }, 2500);
          probe.onloadedmetadata = () => {
            clearTimeout(timer);
            const dur = Number(probe.duration);
            URL.revokeObjectURL(objUrl);
            resolve(dur);
          };
          probe.onerror = () => {
            clearTimeout(timer);
            URL.revokeObjectURL(objUrl);
            resolve(NaN);
          };
          probe.src = objUrl;
        });

        let duration = await measureViaAudioTag();
        if (!Number.isFinite(duration) || duration <= 0) {
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
              const ctx = new AudioCtx();
              const arrBuf = await file.arrayBuffer();
              const decoded = await ctx.decodeAudioData(arrBuf);
              duration = Number(decoded?.duration || 0);
              ctx.close().catch(() => {});
            }
          } catch {
            duration = NaN;
          }
        }
        if (Number.isFinite(duration) && duration > 30) {
          throw new Error(`مدة المقطع (${duration.toFixed(1)} ثانية) طويلة جداً لنغمة إشعار (الحد المناسب حتى 30 ثانية).`);
        }
        return Number.isFinite(duration) && duration > 0 ? duration : null;
      };

      const volRange = $('admSoundVolRange');
      const volBadge = $('admSoundVolBadge');
      const volIcon = $('admSoundVolIcon');
      volRange?.addEventListener('input', () => {
        const v = readSelectedPreviewVol();
        if (volBadge) volBadge.textContent = v === 0 ? 'صامت (0)' : `${v} / 10`;
        if (volIcon) volIcon.innerHTML = `<i class="fa-solid ${v === 0 ? 'fa-volume-xmark' : 'fa-volume-high'}"></i>`;
      });

      $('admSoundVolTestBtn')?.addEventListener('click', () => {
        const v = readSelectedPreviewVol();
        if (v === 0) {
          return showToast('مستوى الصوت مضبوط على 0 (صامت). ارفع المؤشر للتجربة.');
        }
        playAdminSoundPreview('notif', String(effects.notif || ''), $('admSoundVolTestBtn'));
      });

      $('admSoundVolSaveBtn')?.addEventListener('click', async () => {
        const vol = readSelectedPreviewVol();
        await runOwnerCmdAction(
          { action: 'sound_save_settings', sound_default_volume: vol },
          vol === 0
            ? 'تم حفظ مستوى الصوت الافتراضي (صامت / 0) في Firebase.'
            : `تم حفظ مستوى الصوت الافتراضي (${vol} / 10) في Firebase وتطبيقه!`,
          'sounds_manager'
        );
      });

      body.querySelectorAll('.adm-sound-upload-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const sk = btn.dataset.soundKey;
          const inp = body.querySelector(`.adm-sound-file-input[data-sound-key="${sk}"]`);
          if (inp) {
            inp.value = '';
            inp.click();
          }
        });
      });

      body.querySelectorAll('.adm-sound-file-input').forEach((inp) => {
        inp.addEventListener('change', async () => {
          const file = inp.files?.[0];
          const sk = inp.dataset.soundKey;
          if (!file || !sk) return;
          const uploadBtn = body.querySelector(`.adm-sound-upload-btn[data-sound-key="${sk}"]`);
          const prevHtml = uploadBtn ? uploadBtn.innerHTML : '';
          try {
            if (uploadBtn) {
              uploadBtn.disabled = true;
              uploadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الفحص...';
            }
            const dur = await validateSoundFileBeforeUpload(file);
            if (uploadBtn) uploadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الرفع...';

            const fd = new FormData();
            fd.append('soundKey', sk);
            fd.append('file', file);
            const res = await api('/api/upload/sound', { method: 'POST', body: fd });
            if (res?.settings) {
              ov.settings = res.settings;
              if (suite) suite.soundEffects = res.settings.sound_effects || {};
              if (typeof rawCtx.applySiteSettings === 'function') rawCtx.applySiteSettings(res.settings);
            }
            invalidateSectionCache('sounds_manager');
            const durTxt = dur ? `${dur.toFixed(1)}ث • ` : '';
            showToast(`تم حفظ النغمة (${durTxt}${Math.ceil(file.size / 1024)}KB) وتفعيلها لجميع الغرف فوراً!`);
            await refreshPanel('sounds_manager', null, null, false, true);
          } catch (err) {
            showToast(err?.message || 'تعذر رفع النغمة الصوتية.', true);
          } finally {
            if (uploadBtn && document.body.contains(uploadBtn)) {
              uploadBtn.disabled = false;
              uploadBtn.innerHTML = prevHtml;
            }
          }
        });
      });

      body.querySelectorAll('.adm-sound-test-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          playAdminSoundPreview(btn.dataset.soundKey, btn.dataset.soundUrl || '', btn);
        });
      });

      body.querySelectorAll('.adm-sound-delete-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const sk = btn.dataset.soundKey;
          if (!sk || !confirm('هل تريد حذف النغمة المخصصة والعودة إلى النغمة الافتراضية الذكية؟')) return;
          stopActivePreview();
          await runOwnerCmdAction(
            { action: 'sound_delete', soundKey: sk },
            'تم حذف النغمة المخصصة وإعادة النغمة الافتراضية.',
            'sounds_manager'
          );
        });
      });
    }

    return {
      setTargets(bodyEl, tabsEl) {
        activeBodyEl = bodyEl;
        activeTabsContainer = tabsEl;
      },
      refreshPanel,
      selectTab,
      renderTab,
      syncOwnerTabVisibility,
      getPanelCaps,
      resolveAllowedAdminTab,
      renderOwnerEmergencyBar
    };
  }

  window.AsilAdminPanel = {
    stopLiveRadar: stopLiveRadarSafe,
    openModal(ctx, rawTab = 'auto', preselectRoomId = null, subOverride = null) {
      const isOwnerInit = ctx.state.user?.role === 'site_owner' || Boolean(ctx.state.user?.isSupremeOwner);
      if (!isOwnerInit) {
        if (typeof ctx.showToast === 'function') {
          ctx.showToast('مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.', true);
        }
        return Promise.resolve();
      }
      ensureAdminModalCss();
      const renderer = createRenderer(ctx);
      ctx.renderTab = renderer.renderTab;
      ctx.selectTab = renderer.selectTab;
      const modal = ensureModalElement(ctx);
      const bodyEl = document.getElementById('adminModalBody');
      const tabsEl = document.getElementById('adminModalTabsBar');
      renderer.setTargets(bodyEl, tabsEl);
      renderer.syncOwnerTabVisibility();

      let syncDebounceTimer = null;
      window.__asilAdminPanelSync = (payload = {}) => {
        const mEl = document.getElementById('adminModal');
        if (!mEl || mEl.classList.contains('hidden')) return;
        const ownerNow = ctx.state.user?.role === 'site_owner' || Boolean(ctx.state.user?.isSupremeOwner);
        if (!ownerNow) {
          if (typeof ctx.closeModal === 'function') ctx.closeModal('adminModal');
          else mEl.classList.add('hidden');
          if (typeof ctx.showToast === 'function') ctx.showToast('تم سحب صلاحيات لوحة التحكم من حسابك.', true);
          return;
        }
        renderer.syncOwnerTabVisibility();
        if (payload?.kind === 'gemini_error' && payload?.lastGeminiStatus) {
          ctx.state.lastGeminiTestResult = payload.lastGeminiStatus;
          if (ctx.state.ownerSuite?.welcomeBotSettings) {
            ctx.state.ownerSuite.welcomeBotSettings.lastGeminiStatus = payload.lastGeminiStatus;
          }
        }
        if (ctx.state.adminOverview) {
          ctx.state.adminOverview.ranks = ctx.state.ranks;
          const activeTag = document.activeElement?.tagName;
          const isTypingInsideModal = activeTag && ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) && mEl.contains(document.activeElement);
          const curTab = ctx.state.activeAdminTab || 'ranks_matrix';
          if (payload && payload.kind && !isTypingInsideModal) {
            clearTimeout(syncDebounceTimer);
            syncDebounceTimer = setTimeout(() => {
              renderer.refreshPanel(curTab, ctx.state.editingRoomId || null, null, true, true);
            }, 400);
          } else if (!isTypingInsideModal) {
            renderer.renderOwnerEmergencyBar(true, ctx.state.adminOverview, ctx.state.ownerSuite);
            renderer.renderTab(curTab);
          }
        }
      };

      if (typeof ctx.openModal === 'function') ctx.openModal('adminModal');
      else modal.classList.remove('hidden');
      return renderer.refreshPanel(rawTab, preselectRoomId, subOverride, false, true);
    },
    mountStandalone(rootEl, opts = {}) {
      ensureAdminModalCss();
      const ctx = createStandaloneContext(opts);
      const renderer = createRenderer(ctx);
      const isOwner = ctx.state.user?.role === 'site_owner' || Boolean(ctx.state.user?.isSupremeOwner);
      if (!isOwner) {
        rootEl.innerHTML = '<div class="form-error" style="margin:24px;">مركز القيادة والإدارة الموحّد مخصص لصاحب الموقع (المستوى 15) فقط.</div>';
        return Promise.resolve();
      }

      rootEl.innerHTML = `
        <div class="adm-shell-bar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:20px;">👑</span>
            <div>
              <h2 id="standaloneAdminTitle" style="margin:0;font-size:17px;color:#fef3c7;">لوحة التحكم والقيادة الشاملة — شات العرب الاصيل</h2>
              <div class="muted" style="font-size:12px;">${ctx.escapeHtml(ctx.state.user?.name || ctx.state.user?.displayName || 'المالك')} • ${ctx.escapeHtml(ctx.state.user?.email || '')}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <a href="/" class="btn-secondary btn-xs" style="text-decoration:none;"><i class="fa-solid fa-arrow-right"></i> العودة للدردشة</a>
            <button type="button" id="standaloneAdmLogoutBtn" class="btn-danger btn-xs"><i class="fa-solid fa-right-from-bracket"></i> خروج</button>
          </div>
        </div>
        <div class="admin-tabs-accordion-shell" id="standaloneAdminTabsBar">
          ${buildAccordionNavHtml(opts.initialTab || 'ranks_matrix')}
        </div>
        <div id="standaloneOwnerEmergencyBar" class="owner-emergency-bar hidden"></div>
        <div id="standaloneAdminBody" class="adm-standalone-body"></div>
      `;

      const tabsEl = document.getElementById('standaloneAdminTabsBar');
      const bodyEl = document.getElementById('standaloneAdminBody');
      renderer.setTargets(bodyEl, tabsEl);
      renderer.syncOwnerTabVisibility();

      wireAccordionNav(tabsEl, (tabName) => {
        renderer.selectTab(tabName);
      });
      document.getElementById('standaloneAdmLogoutBtn')?.addEventListener('click', () => {
        if (typeof opts.onLogout === 'function') opts.onLogout();
        else {
          localStorage.removeItem('arabic_chat_token_v3');
          window.location.href = '/';
        }
      });

      return renderer.refreshPanel(opts.initialTab || 'ranks_matrix', null, null, false, true);
    }
  };
})();
