(() => {
  'use strict';

  const TOKEN_KEY = 'arabic_chat_token_v3';
  const SESSION_ID_KEY = 'arabic_chat_session_id_v1';
  const DEVICE_ID_KEY = 'arabic_chat_device_id_v1';
  const FINGERPRINT_KEY = 'arabic_chat_fp_v1';
  const REF_KEY = 'arabic_chat_ref_v1';
  const GUEST_PROFILE_KEY = 'arabic_chat_guest_profile_v1';
  const USER_CACHE_KEY = 'arabic_chat_user_cache_v1';
  const FB_HINT_KEY = 'arabic_chat_fb_hint_v1';
  const SESSION_COOKIE_NAME = 'ac_session_token';
  const IDB_NAME = 'arabic_chat_persistence_v1';
  const IDB_STORE = 'session';
  const IDB_KEY = 'active_session';

  const CLIENT_BUILD_VERSION = String(window.__APP_BUILD_VERSION__ || '').trim();
  const $ = (id) => document.getElementById(id);

  // Strip temporary cache-bust query param cleanly
  try {
    const bootUrl = new URL(window.location.href);
    if (bootUrl.searchParams.has('_upd')) {
      bootUrl.searchParams.delete('_upd');
      const cleanQ = bootUrl.searchParams.toString();
      window.history.replaceState(null, '', bootUrl.pathname + (cleanQ ? `?${cleanQ}` : '') + bootUrl.hash);
    }
  } catch {
    // ignore URL rewrite errors
  }

  // Register Network-First Service Worker for genuine WebAPK installation
  if ('serviceWorker' in navigator && typeof navigator.serviceWorker.register === 'function') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    });
  }

  // Automatic Battery Saving: pause non-audio CSS animations while hidden
  const syncBackgroundPauseClass = () => {
    const isHidden = document.visibilityState === 'hidden';
    document.body?.classList.toggle('app-bg-paused', isHidden);
  };
  document.addEventListener('visibilitychange', syncBackgroundPauseClass);
  window.addEventListener('pageshow', syncBackgroundPauseClass);
  syncBackgroundPauseClass();

  // Capture PWA Install Prompt cleanly
  window.__ASIL_DEFERRED_INSTALL_PROMPT__ = null;
  function refreshInstallButtons() {
    const btn = $('authInstallPwaBtn');
    if (!btn) return;
    const isStandalone = window.matchMedia?.('(display-mode: standalone)')?.matches || window.navigator?.standalone === true;
    btn.classList.toggle('hidden', Boolean(isStandalone || !window.__ASIL_DEFERRED_INSTALL_PROMPT__));
  }
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__ASIL_DEFERRED_INSTALL_PROMPT__ = e;
    refreshInstallButtons();
  });
  window.addEventListener('appinstalled', () => {
    window.__ASIL_DEFERRED_INSTALL_PROMPT__ = null;
    refreshInstallButtons();
  });

  function getOrCreateDeviceId() {
    try {
      let did = localStorage.getItem(DEVICE_ID_KEY);
      if (!did) {
        did = `web_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem(DEVICE_ID_KEY, did);
      }
      return did;
    } catch {
      return `web_${Date.now().toString(36)}`;
    }
  }

  function getClientFingerprint() {
    try {
      let fp = localStorage.getItem(FINGERPRINT_KEY);
      if (fp) return fp;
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
      localStorage.setItem(FINGERPRINT_KEY, fp);
      return fp;
    } catch {
      return `fp_${Math.random().toString(36).slice(2, 10)}`;
    }
  }

  const deviceId = getOrCreateDeviceId();
  const fingerprint = getClientFingerprint();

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

  function readTokenFromStorage() {
    try {
      return localStorage.getItem(TOKEN_KEY) || readSessionCookie() || '';
    } catch {
      return readSessionCookie() || '';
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

  function persistBasicSession(user, token, sessionId = '') {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
        writeSessionCookie(token);
      }
      if (sessionId) localStorage.setItem(SESSION_ID_KEY, sessionId);
      if (user && typeof user === 'object') {
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(user));
        if (user.isGuest && user.key) {
          localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify({ key: user.key, name: user.name || '' }));
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  function clearBasicSession() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(SESSION_ID_KEY);
      localStorage.removeItem(USER_CACHE_KEY);
      document.cookie = `${SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
    } catch {
      // ignore
    }
  }

  async function apiPublic(url, options = {}, token = '') {
    const headers = {
      'X-Device-Id': deviceId,
      'X-Client-Fingerprint': fingerprint,
      ...(options.headers || {})
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    let body = options.body;
    if (body && typeof body === 'object' && !(body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(body);
    }
    const res = await fetch(url, {
      ...options,
      credentials: 'same-origin',
      headers,
      body
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'تعذر تنفيذ الطلب حالياً.');
      err.status = res.status;
      if (data.banned) {
        err.banned = true;
        err.banReason = data.error || 'تم حظرك من الشات';
        err.banType = data.banType || 'device';
      }
      throw err;
    }
    return data;
  }

  function showBannedOverlay(banInfo) {
    $('authView')?.classList.add('hidden');
    $('appShellHost')?.classList.add('hidden');
    const overlay = $('bannedOverlay');
    if (overlay) {
      overlay.classList.remove('hidden');
      if ($('bannedOverlayReasonText')) {
        $('bannedOverlayReasonText').textContent = banInfo?.reason || 'تم حظرك من الشات';
      }
      if ($('bannedOverlaySubText')) {
        $('bannedOverlaySubText').textContent = 'هذا الحساب أو الجهاز مقيد من الوصول إلى غرف الدردشة.';
      }
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyAuthGateConfig(gateRes) {
    const g = gateRes?.gate || {};
    const siteName = String(g.siteName || 'شات العرب الاصيل').trim();
    if (siteName) {
      document.title = siteName.includes('شات العرب الاصيل') ? siteName : `شات العرب الاصيل | ${siteName}`;
      if ($('authSiteName')) $('authSiteName').textContent = siteName;
    }
    if (g.siteDescription && $('authSiteDesc')) {
      $('authSiteDesc').textContent = g.siteDescription;
    }
    if ($('authWelcomeMsg')) {
      const wMsg = String(g.welcomeMessage || '').trim();
      $('authWelcomeMsg').textContent = wMsg;
      $('authWelcomeMsg').classList.toggle('hidden', !wMsg);
    }
    if (g.siteLogo && $('authSiteLogo')) {
      $('authSiteLogo').src = g.siteLogo;
      $('authSiteLogo').classList.remove('hidden');
    }
    if (g.customCss && $('dynamicCmsCss')) {
      $('dynamicCmsCss').textContent = g.customCss;
    }
    if (g.customHtml && $('customHtmlBanner')) {
      $('customHtmlBanner').innerHTML = g.customHtml;
      $('customHtmlBanner').classList.remove('hidden');
    }
    const adsSlot = $('authAdsSlot');
    if (adsSlot && Array.isArray(g.adsAuth) && g.adsAuth.length) {
      adsSlot.innerHTML = '';
      for (const ad of g.adsAuth) {
        if (ad?.code && String(ad.code).trim()) {
          const box = document.createElement('div');
          box.className = 'ad-unit-box';
          const tpl = document.createElement('template');
          tpl.innerHTML = String(ad.code).trim();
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
          adsSlot.appendChild(box);
        } else if (ad?.imageUrl || ad?.title) {
          const inner = ad.imageUrl
            ? `<img src="${escapeHtml(ad.imageUrl)}" loading="lazy" decoding="async" alt="${escapeHtml(ad.title || 'إعلان')}" class="ad-banner-img" />`
            : `<div class="ad-banner-text">${escapeHtml(ad.title || '')}</div>`;
          const wrap = document.createElement('div');
          wrap.innerHTML = (ad.linkUrl && /^https?:\/\//i.test(ad.linkUrl))
            ? `<a class="ad-banner-item" href="${escapeHtml(ad.linkUrl)}" target="_blank" rel="noopener noreferrer">${inner}</a>`
            : `<div class="ad-banner-item">${inner}</div>`;
          if (wrap.firstElementChild) adsSlot.appendChild(wrap.firstElementChild);
        }
      }
      adsSlot.classList.toggle('hidden', adsSlot.children.length === 0);
    }

    const allowReg = g.allowRegister !== false;
    const allowGuest = g.allowGuests !== false;
    const regTabBtn = document.querySelector('.auth-tab[data-auth-tab="register"]');
    const guestTabBtn = document.querySelector('.auth-tab[data-auth-tab="guest"]');
    if (regTabBtn) {
      regTabBtn.classList.toggle('is-locked-tab', !allowReg);
      regTabBtn.title = allowReg ? '' : 'التسجيل الجديد مغلق مؤقتاً من الإدارة';
    }
    if (guestTabBtn) {
      guestTabBtn.classList.toggle('is-locked-tab', !allowGuest);
      guestTabBtn.title = allowGuest ? '' : 'دخول الزوار مغلق مؤقتاً من الإدارة';
    }
    const regSubmit = $('registerForm')?.querySelector('button[type="submit"]');
    if (regSubmit) {
      regSubmit.disabled = !allowReg;
      regSubmit.innerHTML = allowReg
        ? '<i class="fa-solid fa-user-plus"></i> إنشاء حساب ودخول'
        : '<i class="fa-solid fa-lock"></i> التسجيل مغلق مؤقتاً';
    }
    const guestSubmit = $('guestForm')?.querySelector('button[type="submit"]');
    if (guestSubmit) {
      guestSubmit.disabled = !allowGuest;
      guestSubmit.innerHTML = allowGuest
        ? '<i class="fa-solid fa-bolt"></i> دخول فوري كزائر'
        : '<i class="fa-solid fa-lock"></i> دخول الزوار مغلق مؤقتاً';
    }
  }

  function triggerVersionReload(nextVer) {
    const ver = String(nextVer || '').trim();
    if (!ver || (CLIENT_BUILD_VERSION && ver === CLIENT_BUILD_VERSION)) return false;
    try {
      const guard = JSON.parse(sessionStorage.getItem('asil_ver_reload_guard') || 'null');
      if (guard && guard.ver === ver && Date.now() - Number(guard.ts || 0) < 15000) return false;
      sessionStorage.setItem('asil_ver_reload_guard', JSON.stringify({ ver, ts: Date.now() }));
      const u = new URL(window.location.href);
      u.searchParams.set('_upd', ver.slice(0, 8));
      window.location.replace(u.toString());
      return true;
    } catch {
      return false;
    }
  }

  function loadScriptOnce(src, { optional = false } = {}) {
    return new Promise((resolve, reject) => {
      if (!src) return resolve();
      const existing = document.querySelector(`script[data-asil-src="${src}"]`);
      if (existing) return resolve();
      const s = document.createElement('script');
      s.src = src;
      s.async = false;
      s.dataset.asilSrc = src;
      s.onload = () => resolve();
      s.onerror = () => (optional ? resolve() : reject(new Error('تعذر تحميل ملفات الغرف.')));
      document.body.appendChild(s);
    });
  }

  let latestGateData = null;
  let workspaceBooted = false;
  let workspaceBootPromise = null;

  async function bootAuthenticatedWorkspace(authData, opts = {}) {
    if (!authData?.user || !authData?.token) {
      throw new Error('بيانات الجلسة غير مكتملة.');
    }
    persistBasicSession(authData.user, authData.token, authData.sessionId || '');

    if (workspaceBooted && typeof window.__ASIL_ON_AUTH_SUCCESS__ === 'function') {
      $('authView')?.classList.add('hidden');
      $('appShellHost')?.classList.remove('hidden');
      window.__ASIL_ON_AUTH_SUCCESS__(authData, opts);
      return;
    }

    if (workspaceBootPromise) return workspaceBootPromise;

    workspaceBootPromise = (async () => {
      const assets = authData.appAssets || {};
      const shellUrl = assets.chatShellUrl || '/api/app/shell';

      const shellRes = await fetch(shellUrl, {
        credentials: 'same-origin',
        headers: {
          Authorization: `Bearer ${authData.token}`,
          'X-Device-Id': deviceId,
          'X-Client-Fingerprint': fingerprint
        }
      });
      if (!shellRes.ok) {
        if (shellRes.status === 401 || shellRes.status === 403) {
          clearBasicSession();
        }
        throw new Error('يرجى تسجيل الدخول للوصول إلى غرف الدردشة.');
      }
      const shellHtml = await shellRes.text();
      const host = $('appShellHost');
      if (!host) throw new Error('تعذر تهيئة حاوية الدردشة.');
      host.innerHTML = shellHtml;

      window.__ASIL_PRE_AUTH__ = {
        user: authData.user,
        token: authData.token,
        sessionId: authData.sessionId || '',
        freshLogin: Boolean(opts.freshLogin),
        authGate: latestGateData || null,
        appAssets: assets
      };

      await loadScriptOnce('https://unpkg.com/lucide@latest', { optional: true });
      await loadScriptOnce('/socket.io/socket.io.js');
      await loadScriptOnce(assets.mediaResizerJsUrl || '/media-resizer.js');
      await loadScriptOnce(assets.firebaseClientJsUrl || '/firebase-client.js');
      await loadScriptOnce(assets.appJsUrl || '/app.js');

      workspaceBooted = true;
      $('authView')?.classList.add('hidden');
      host.classList.remove('hidden');
    })();

    try {
      await workspaceBootPromise;
    } finally {
      workspaceBootPromise = null;
    }
  }

  function wirePrivacyModal() {
    const modal = $('privacyModal');
    if (!modal) return;
    const open = () => modal.classList.remove('hidden');
    const close = () => modal.classList.add('hidden');
    $('openPrivacyModalBtn')?.addEventListener('click', open);
    $('closePrivacyModalBtn')?.addEventListener('click', close);
    $('closePrivacyModalFooterBtn')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }

  function wireAuthUi() {
    wirePrivacyModal();

    $('authInstallPwaBtn')?.addEventListener('click', async () => {
      const ev = window.__ASIL_DEFERRED_INSTALL_PROMPT__;
      if (!ev) return;
      ev.prompt();
      const choice = await ev.userChoice.catch(() => ({ outcome: 'dismissed' }));
      if (choice?.outcome === 'accepted') {
        window.__ASIL_DEFERRED_INSTALL_PROMPT__ = null;
        refreshInstallButtons();
      }
    });

    document.querySelectorAll('.auth-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.authTab;
        document.querySelectorAll('.auth-tab').forEach((b) => b.classList.toggle('active', b === btn));
        $('loginForm')?.classList.toggle('hidden', t !== 'login');
        $('registerForm')?.classList.toggle('hidden', t !== 'register');
        $('guestForm')?.classList.toggle('hidden', t !== 'guest');
        $('authError')?.classList.add('hidden');
      });
    });

    let authSubmitInFlight = false;
    const setAuthError = (msg) => {
      const errEl = $('authError');
      if (!errEl) return;
      if (!msg) {
        errEl.textContent = '';
        errEl.classList.add('hidden');
        return;
      }
      errEl.textContent = msg;
      errEl.classList.remove('hidden');
    };

    $('loginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (authSubmitInFlight) return;
      const btn = $('loginForm')?.querySelector('button[type="submit"]');
      if (btn && !btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      const identifier = String($('loginIdentifier')?.value || '').trim();
      const password = String($('loginPassword')?.value || '');
      if (!identifier || !password) {
        return setAuthError('يرجى إدخال اسم المستخدم أو البريد الإلكتروني وكلمة المرور.');
      }
      authSubmitInFlight = true;
      setAuthError('');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الدخول...';
      }
      try {
        const res = await apiPublic('/api/login', {
          method: 'POST',
          body: { identifier, password }
        });
        await bootAuthenticatedWorkspace(res, { freshLogin: true });
      } catch (err) {
        if (err?.banned) showBannedOverlay({ reason: err.banReason || err.message });
        else setAuthError(err?.message || 'تعذر تسجيل الدخول حالياً.');
      } finally {
        authSubmitInFlight = false;
        if (btn) {
          btn.disabled = false;
          if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
        }
      }
    });

    $('registerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (authSubmitInFlight) return;
      const btn = $('registerForm')?.querySelector('button[type="submit"]');
      if (btn && !btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      authSubmitInFlight = true;
      setAuthError('');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري إنشاء الحساب...';
      }
      try {
        let invitedBy = '';
        try { invitedBy = localStorage.getItem(REF_KEY) || ''; } catch {}
        const res = await apiPublic('/api/register', {
          method: 'POST',
          body: {
            username: String($('regUsername')?.value || '').trim(),
            email: String($('regEmail')?.value || '').trim(),
            password: String($('regPassword')?.value || ''),
            invitedBy
          }
        });
        try { localStorage.removeItem(REF_KEY); } catch {}
        await bootAuthenticatedWorkspace(res, { freshLogin: true });
      } catch (err) {
        if (err?.banned) showBannedOverlay({ reason: err.banReason || err.message });
        else setAuthError(err?.message || 'تعذر إنشاء الحساب حالياً.');
      } finally {
        authSubmitInFlight = false;
        if (btn) {
          const allowReg = latestGateData?.gate?.allowRegister !== false;
          btn.disabled = !allowReg;
          btn.innerHTML = allowReg
            ? (btn.dataset.origHtml || '<i class="fa-solid fa-user-plus"></i> إنشاء حساب ودخول')
            : '<i class="fa-solid fa-lock"></i> التسجيل مغلق مؤقتاً';
        }
      }
    });

    $('guestForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (authSubmitInFlight) return;
      const btn = $('guestForm')?.querySelector('button[type="submit"]');
      if (btn && !btn.dataset.origHtml) btn.dataset.origHtml = btn.innerHTML;
      authSubmitInFlight = true;
      setAuthError('');
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> جاري الدخول كزائر...';
      }
      try {
        let savedGuestKey = '';
        try {
          const saved = JSON.parse(localStorage.getItem(GUEST_PROFILE_KEY) || 'null');
          if (saved?.key) savedGuestKey = String(saved.key);
        } catch {}
        const res = await apiPublic('/api/guest', {
          method: 'POST',
          body: { name: String($('guestName')?.value || '').trim(), guestKey: savedGuestKey }
        });
        await bootAuthenticatedWorkspace(res, { freshLogin: true });
      } catch (err) {
        if (err?.banned) showBannedOverlay({ reason: err.banReason || err.message });
        else setAuthError(err?.message || 'تعذر دخول الزائر حالياً.');
      } finally {
        authSubmitInFlight = false;
        if (btn) {
          const allowGuest = latestGateData?.gate?.allowGuests !== false;
          btn.disabled = !allowGuest;
          btn.innerHTML = allowGuest
            ? (btn.dataset.origHtml || '<i class="fa-solid fa-bolt"></i> دخول فوري كزائر')
            : '<i class="fa-solid fa-lock"></i> دخول الزوار مغلق مؤقتاً';
        }
      }
    });
  }

  async function tryRecoverFirebaseSession(fbCfg) {
    if (!fbCfg?.apiKey) return null;
    try {
      if (localStorage.getItem(FB_HINT_KEY) !== '1') return null;
      await loadScriptOnce('/firebase-client.js', { optional: true });
      if (!window.AsilRealtime?.tryRestoreFirebaseAuthSession) return null;
      const fbUser = await window.AsilRealtime.tryRestoreFirebaseAuthSession(fbCfg);
      if (!fbUser || (!fbUser.idToken && !fbUser.firebaseUid)) return null;
      const authRes = await apiPublic('/api/auth/firebase', {
        method: 'POST',
        body: {
          idToken: fbUser.idToken,
          firebaseUid: fbUser.firebaseUid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          avatarUrl: fbUser.photoURL
        }
      });
      return authRes;
    } catch (err) {
      if (err?.banned) {
        showBannedOverlay({ reason: err.banReason || err.message });
        return { banned: true };
      }
      return null;
    }
  }

  async function bootstrapAuthGate() {
    try {
      const refParam = new URLSearchParams(window.location.search).get('ref');
      if (refParam) localStorage.setItem(REF_KEY, String(refParam).trim());
    } catch {}
    try {
      const savedGuest = JSON.parse(localStorage.getItem(GUEST_PROFILE_KEY) || 'null');
      if (savedGuest?.name && $('guestName') && !$('guestName').value) {
        $('guestName').value = savedGuest.name;
      }
    } catch {}

    wireAuthUi();
    refreshInstallButtons();

    let token = readTokenFromStorage();
    if (!token) {
      const idbSess = await readSessionFromIdb();
      if (idbSess?.token) {
        token = String(idbSess.token);
        persistBasicSession(idbSess.user || null, token, idbSess.sessionId || '');
      }
    }

    if (token) {
      $('authView')?.classList.add('hidden');
    }

    try {
      const gate = await apiPublic(`/api/auth/gate?_t=${Date.now()}`, { cache: 'no-store' });
      latestGateData = gate;
      if (gate?.buildVersion && triggerVersionReload(gate.buildVersion)) return;
      if (gate?.deviceBan?.banned) {
        clearBasicSession();
        showBannedOverlay(gate.deviceBan);
        return;
      }
      applyAuthGateConfig(gate);
    } catch {
      // proceed gracefully if gate check fails temporarily
    }

    if (token) {
      try {
        const me = await apiPublic('/api/me', {}, token);
        if (me?.user) {
          const effToken = me.token || token;
          await bootAuthenticatedWorkspace({ ...me, token: effToken }, { freshLogin: false });
          return;
        }
      } catch (err) {
        if (err?.banned) {
          clearBasicSession();
          showBannedOverlay({ reason: err.banReason || err.message });
          return;
        }
        if (err?.status === 401) {
          const fbRes = await tryRecoverFirebaseSession(latestGateData?.firebaseWebConfig);
          if (fbRes?.banned) return;
          if (fbRes?.user && fbRes?.token) {
            await bootAuthenticatedWorkspace(fbRes, { freshLogin: false });
            return;
          }
          clearBasicSession();
        }
      }
    } else if (latestGateData?.firebaseWebConfig?.apiKey) {
      const fbRes = await tryRecoverFirebaseSession(latestGateData.firebaseWebConfig);
      if (fbRes?.banned) return;
      if (fbRes?.user && fbRes?.token) {
        await bootAuthenticatedWorkspace(fbRes, { freshLogin: false });
        return;
      }
    }

    $('authView')?.classList.remove('hidden');
  }

  window.__ASIL_AUTH_BOOT__ = {
    getGateData: () => latestGateData,
    setWorkspaceBooted: (val) => { workspaceBooted = Boolean(val); }
  };

  bootstrapAuthGate();
})();
