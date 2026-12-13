(function (globalScope) {
  'use strict';

  const FIREBASE_PROJECT_ID = 'gen-lang-client-0018513004';
  const FIRESTORE_DATABASE_ID = 'ai-studio-android-34a0c37b-d80d-4f0d-80fc-e6a16720a8bb';

  let sdkState = {
    configuredKey: '',
    loadingPromise: null,
    app: null,
    auth: null,
    db: null,
    mods: null
  };

  let session = {
    active: false,
    token: '',
    user: null,
    roomId: 'general',
    apiFetch: null,
    callbacks: {},
    firestoreActive: false,
    socket: null,
    socketConnected: false,
    hasSocketJoinedOnce: false,
    isSessionRestore: false,
    unsubs: [],
    roomUnsubs: [],
    heartbeatTimer: null,
    socialTimer: null,
    typingInRoom: '',
    lastMsgId: 0,
    presenceSeq: 0,
    roomsSeq: 0,
    roomUsersSeq: 0,
    lastKnownUserState: {},
    seenWebRtcIds: new Set(),
    lastGoldRainAt: 0,
    lastForcedMoveAt: 0,
    lastWarningAt: 0,
    lastKickedAt: 0,
    lastForcedNameAt: 0,
    lastAvatarClearedAt: 0,
    lastMentionAt: 0,
    lastSanctionAt: 0
  };

  function getClientTokensForSocket() {
    try {
      return {
        deviceId: String(globalScope.localStorage?.getItem('arabic_chat_device_id_v1') || '').trim(),
        fingerprint: String(globalScope.localStorage?.getItem('arabic_chat_fp_v1') || '').trim()
      };
    } catch {
      return { deviceId: '', fingerprint: '' };
    }
  }

  function safeFirestoreDocId(raw) {
    return String(raw || '').replace(/[^a-zA-Z0-9:_-]/g, '_');
  }

  async function ensureFirebaseWebSdk(firebaseWebConfig) {
    const cfg = firebaseWebConfig && typeof firebaseWebConfig === 'object' ? firebaseWebConfig : {};
    const apiKey = String(cfg.apiKey || '').trim();
    if (!apiKey) return null;

    const projectId = String(cfg.projectId || FIREBASE_PROJECT_ID);
    const databaseId = String(cfg.firestoreDatabaseId || FIRESTORE_DATABASE_ID);
    const sig = `${apiKey}|${projectId}|${databaseId}`;
    if (sdkState.configuredKey === sig && sdkState.db && sdkState.auth) {
      return sdkState;
    }
    if (sdkState.loadingPromise) return sdkState.loadingPromise;

    sdkState.loadingPromise = (async () => {
      try {
        const [appMod, authMod, fsMod] = await Promise.all([
          import('https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js'),
          import('https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js'),
          import('https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js')
        ]);

        const appConfig = {
          apiKey,
          authDomain: cfg.authDomain || `${projectId}.firebaseapp.com`,
          projectId,
          ...(cfg.appId ? { appId: cfg.appId } : {})
        };
        const existingApps = typeof appMod.getApps === 'function' ? appMod.getApps() : [];
        const app = existingApps.length ? existingApps[0] : appMod.initializeApp(appConfig);
        const auth = authMod.getAuth(app);
        if (typeof authMod.setPersistence === 'function' && authMod.browserLocalPersistence) {
          await authMod.setPersistence(auth, authMod.browserLocalPersistence).catch(() => {});
        }
        let fsDb = null;
        try {
          fsDb = fsMod.initializeFirestore(app, {}, databaseId);
        } catch {
          fsDb = fsMod.getFirestore(app, databaseId);
        }

        sdkState.app = app;
        sdkState.auth = auth;
        sdkState.db = fsDb;
        sdkState.mods = { appMod, authMod, fsMod };
        sdkState.configuredKey = sig;
        return sdkState;
      } catch (err) {
        console.warn('[Firebase Web SDK] Unavailable, using server-synced Firestore REST:', err?.message || err);
        return null;
      } finally {
        sdkState.loadingPromise = null;
      }
    })();

    return sdkState.loadingPromise;
  }

  async function tryRestoreFirebaseAuthSession(firebaseWebConfig) {
    const sdk = await ensureFirebaseWebSdk(firebaseWebConfig);
    if (!sdk || !sdk.auth || !sdk.mods?.authMod) return null;
    try {
      const auth = sdk.auth;
      const { onAuthStateChanged } = sdk.mods.authMod;
      const user = await new Promise((resolve) => {
        if (auth.currentUser) return resolve(auth.currentUser);
        let settled = false;
        let unsub = null;
        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          try { unsub?.(); } catch {}
          resolve(auth.currentUser || null);
        }, 1200);
        unsub = onAuthStateChanged(auth, (fbUser) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          try { unsub?.(); } catch {}
          resolve(fbUser || null);
        }, () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(null);
        });
      });
      if (!user) return null;
      const idToken = await user.getIdToken();
      return {
        idToken,
        firebaseUid: user.uid,
        email: user.email || '',
        displayName: user.displayName || '',
        photoURL: user.photoURL || ''
      };
    } catch {
      return null;
    }
  }

  async function signOutFirebaseAuth() {
    if (!sdkState.auth || !sdkState.mods?.authMod?.signOut) return;
    try {
      await sdkState.mods.authMod.signOut(sdkState.auth);
    } catch {
      // ignore
    }
  }

  async function signInWithGoogle(firebaseWebConfig) {
    const sdk = await ensureFirebaseWebSdk(firebaseWebConfig);
    if (!sdk || !sdk.auth || !sdk.mods?.authMod) {
      return { error: 'تسجيل دخول جوجل المباشر يتطلب ضبط FIREBASE_WEB_API_KEY في إعدادات الموقع، أو يمكنك الدخول بالبريد وكلمة المرور.' };
    }
    try {
      const { GoogleAuthProvider, signInWithPopup, setPersistence, browserLocalPersistence } = sdk.mods.authMod;
      if (typeof setPersistence === 'function' && browserLocalPersistence) {
        await setPersistence(sdk.auth, browserLocalPersistence).catch(() => {});
      }
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(sdk.auth, provider);
      const idToken = await cred.user.getIdToken();
      return {
        idToken,
        firebaseUid: cred.user.uid,
        email: cred.user.email || '',
        displayName: cred.user.displayName || '',
        photoURL: cred.user.photoURL || ''
      };
    } catch (err) {
      return { error: err?.message || 'تم إلغاء تسجيل الدخول عبر جوجل.' };
    }
  }

  async function registerWithEmailPassword(firebaseWebConfig, { email, password, displayName } = {}) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    const cleanName = String(displayName || '').trim();
    if (!firebaseWebConfig?.apiKey) {
      return { unavailable: true };
    }
    const sdk = await ensureFirebaseWebSdk(firebaseWebConfig);
    if (!sdk || !sdk.auth || !sdk.mods?.authMod?.createUserWithEmailAndPassword) {
      return { unavailable: true };
    }
    try {
      const { createUserWithEmailAndPassword, updateProfile, setPersistence, browserLocalPersistence } = sdk.mods.authMod;
      if (typeof setPersistence === 'function' && browserLocalPersistence) {
        await setPersistence(sdk.auth, browserLocalPersistence).catch(() => {});
      }
      const cred = await createUserWithEmailAndPassword(sdk.auth, cleanEmail, cleanPass);
      if (cleanName && typeof updateProfile === 'function') {
        await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
      }
      const idToken = await cred.user.getIdToken().catch(() => '');
      return {
        idToken,
        firebaseUid: cred.user.uid,
        email: cred.user.email || cleanEmail,
        displayName: cleanName || cred.user.displayName || ''
      };
    } catch (err) {
      const code = String(err?.code || '');
      let msg = 'تعذر إنشاء الحساب في Firebase Authentication.';
      if (code === 'auth/email-already-in-use') msg = 'هذا البريد الإلكتروني مسجل مسبقاً.';
      else if (code === 'auth/invalid-email') msg = 'صيغة البريد الإلكتروني غير صالحة.';
      else if (code === 'auth/weak-password') msg = 'كلمة المرور ضعيفة، يجب أن تكون 6 أحرف على الأقل.';
      else if (code === 'auth/operation-not-allowed') return { unavailable: true };
      else if (err?.message) msg = err.message;
      return { error: msg, code };
    }
  }

  function clearUnsubs(list) {
    while (list.length) {
      const fn = list.pop();
      try {
        if (typeof fn === 'function') fn();
      } catch {
        // ignore
      }
    }
  }

  function handleUserStateSnapshot(st) {
    if (!st || typeof st !== 'object') return;
    const cb = session.callbacks || {};
    session.lastKnownUserState = st;

    if (st.isBanned === true && typeof cb.onBanned === 'function') {
      cb.onBanned({ reason: 'تم حظرك من الشات' });
      return;
    }

    const kickedAtNum = Number(st.kickedAt) || 0;
    if (kickedAtNum > session.lastKickedAt && (session.lastKickedAt > 0 || kickedAtNum >= (session.startedAt || 0) - 2000)) {
      session.lastKickedAt = kickedAtNum;
      if (typeof cb.onKicked === 'function') {
        cb.onKicked({
          reason: st.kickedReason || 'تم طردك من الغرفة',
          banned: Boolean(st.isBanned)
        });
      }
      return;
    }
    if (kickedAtNum > 0 && session.lastKickedAt === 0) {
      session.lastKickedAt = kickedAtNum;
    }

    if (Number(st.lastWarningAt) > session.lastWarningAt && st.lastWarning) {
      session.lastWarningAt = Number(st.lastWarningAt);
      if (typeof cb.onWarning === 'function') cb.onWarning(st.lastWarning);
    }

    if (Number(st.goldRainAt) > session.lastGoldRainAt) {
      const firstInit = session.lastGoldRainAt === 0;
      session.lastGoldRainAt = Number(st.goldRainAt);
      if (!firstInit && typeof cb.onGoldRain === 'function') cb.onGoldRain();
    }

    if (Number(st.forcedMoveAt) > session.lastForcedMoveAt && st.forcedRoomId && st.forcedRoomId !== session.roomId) {
      session.lastForcedMoveAt = Number(st.forcedMoveAt);
      if (typeof cb.onForcedRoomMove === 'function') cb.onForcedRoomMove(st.forcedRoomId);
    }

    if (Number(st.forcedNameAt) > session.lastForcedNameAt && st.name) {
      session.lastForcedNameAt = Number(st.forcedNameAt);
      if (typeof cb.onSessionPatch === 'function') {
        cb.onSessionPatch({ name: st.name, displayName: st.displayName || st.name });
      }
    }

    if (Number(st.avatarClearedAt) > session.lastAvatarClearedAt) {
      session.lastAvatarClearedAt = Number(st.avatarClearedAt);
      if (typeof cb.onSessionPatch === 'function') cb.onSessionPatch({ avatarUrl: '' });
    }

    const mentionAtNum = Number(st.lastMentionAt) || 0;
    if (mentionAtNum > session.lastMentionAt) {
      const isInitialOld = session.lastMentionAt === 0 && mentionAtNum < (session.startedAt || 0) - 2000;
      session.lastMentionAt = mentionAtNum;
      if (!isInitialOld && typeof cb.onMentionAlert === 'function') {
        cb.onMentionAlert(st.lastMentionData || {});
      }
    }

    const sanctionAtNum = Number(st.lastSanctionAt) || 0;
    if (sanctionAtNum > session.lastSanctionAt) {
      const isInitialOld = session.lastSanctionAt === 0 && sanctionAtNum < (session.startedAt || 0) - 2000;
      session.lastSanctionAt = sanctionAtNum;
      if (!isInitialOld && typeof cb.onSanctionAlert === 'function') {
        cb.onSanctionAlert({ kind: st.lastSanctionKind || 'mute', at: sanctionAtNum });
      }
    }

    if (typeof st.isStealth === 'boolean' || typeof st.isHidden === 'boolean') {
      const nextStealth = Boolean(st.isStealth ?? st.isHidden);
      if (session.user && Boolean(session.user.isStealth) !== nextStealth && typeof cb.onSessionPatch === 'function') {
        cb.onSessionPatch({ isStealth: nextStealth, isHidden: nextStealth });
      }
    }

    if (typeof cb.onUserState === 'function') cb.onUserState(st);
  }

  const CLIENT_ALL_RANK_PERMISSIONS = [
    'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
    'delete_msg', 'mute', 'kick', 'ban', 'manage_rooms', 'set_rank', 'stealth',
    'give_coins', 'clear_room', 'access_panel', 'room_owner', 'publish_news',
    'send_links', 'change_name', 'profile_music', 'manage_ads', 'manage_bot', 'paste_text'
  ];

  function normalizeClientRankDoc(raw) {
    if (!raw || typeof raw !== 'object') return raw;
    const key = String(raw.key || '').trim();
    const isOwner = key === 'site_owner';
    const power = Math.max(1, Math.min(15, Number(raw.power) || 1));
    const permissions = {};
    for (const p of CLIENT_ALL_RANK_PERMISSIONS) {
      if (isOwner) {
        permissions[p] = true;
      } else if (raw.permissions && typeof raw.permissions === 'object' && raw.permissions[p] !== undefined) {
        permissions[p] = Boolean(raw.permissions[p]);
      } else if (raw[`perm_${p}`] !== undefined) {
        permissions[p] = Number(raw[`perm_${p}`]) === 1 || raw[`perm_${p}`] === true;
      } else {
        permissions[p] = false;
      }
    }
    const rawMax = raw.max_assignable_rank !== undefined
      ? Math.max(0, Math.min(14, Number(raw.max_assignable_rank) || 0))
      : (permissions.set_rank ? Math.max(0, power - 1) : 0);
    return {
      ...raw,
      key,
      power,
      tier_order: Number(raw.tier_order) || power,
      max_assignable_rank: isOwner ? 15 : rawMax,
      assignable_roles: isOwner
        ? []
        : Array.isArray(raw.assignable_roles)
          ? raw.assignable_roles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest')
          : [],
      max_msg_length: isOwner
        ? 0
        : (Number(raw.max_msg_length) >= 1 ? Math.floor(Number(raw.max_msg_length)) : 200),
      permissions
    };
  }

  function attachFirestoreGlobalListeners() {
    clearUnsubs(session.unsubs);
    if (!sdkState.db || !sdkState.mods?.fsMod) return;
    // Skip client Firestore listeners when client has no Firebase Auth user; Socket.IO delivers realtime updates directly
    if (!sdkState.auth?.currentUser) {
      session.firestoreActive = false;
      return;
    }
    const fsDb = sdkState.db;
    const { collection, doc, onSnapshot, query, where } = sdkState.mods.fsMod;
    const cb = session.callbacks || {};

    try {
      let initialRoomsSnap = true;
      let roomsRefreshTimer = null;
      session.unsubs.push(() => {
        if (roomsRefreshTimer) {
          clearTimeout(roomsRefreshTimer);
          roomsRefreshTimer = null;
        }
      });
      session.unsubs.push(
        onSnapshot(collection(fsDb, 'rooms'), () => {
          if (initialRoomsSnap) {
            initialRoomsSnap = false;
            return;
          }
          if (session.socketConnected) return;
          if (roomsRefreshTimer) return;
          roomsRefreshTimer = setTimeout(() => {
            roomsRefreshTimer = null;
            if (session.active && !session.socketConnected) refreshRoomsAndUsersViaHttp();
          }, 300);
        }, () => {})
      );
      let initialRanksSnap = true;
      session.unsubs.push(
        onSnapshot(collection(fsDb, 'ranks'), (snap) => {
          if (initialRanksSnap) {
            initialRanksSnap = false;
            if (session.socketConnected && session.hasSocketJoinedOnce) return;
          } else if (session.socketConnected && session.hasSocketJoinedOnce) {
            return;
          }
          const ranks = snap.docs
            .map((d) => normalizeClientRankDoc(d.data()))
            .filter((r) => r && r.key && r.isActive !== false)
            .sort(
              (a, b) =>
                (Number(b.power) || 0) - (Number(a.power) || 0) ||
                (Number(b.tier_order) || 0) - (Number(a.tier_order) || 0)
            );
          if (ranks.length && typeof cb.onRanks === 'function') cb.onRanks(ranks);
        }, () => {})
      );
      let initialSettingsSnap = true;
      session.unsubs.push(
        onSnapshot(doc(fsDb, 'settings', 'site'), (snap) => {
          if (initialSettingsSnap) {
            initialSettingsSnap = false;
            if (session.socketConnected && session.hasSocketJoinedOnce) return;
          } else if (session.socketConnected && session.hasSocketJoinedOnce) {
            return;
          }
          if (!snap.exists()) return;
          const raw = { ...(snap.data() || {}) };
          delete raw.welcome_bot_gemini_key;
          if (typeof cb.onSettings === 'function') cb.onSettings(raw);
        }, () => {})
      );
      let presenceFlushTimer = null;
      let latestPresenceList = null;
      session.unsubs.push(() => {
        if (presenceFlushTimer) {
          clearTimeout(presenceFlushTimer);
          presenceFlushTimer = null;
        }
        latestPresenceList = null;
      });
      session.unsubs.push(
        onSnapshot(collection(fsDb, 'online_presence'), (snap) => {
          if (session.socketConnected && session.hasSocketJoinedOnce) return;
          const viewerIsOwner = Boolean(
            session.user &&
              (session.user.role === 'site_owner' ||
                session.user.isSupremeOwner ||
                String(session.user.email || '').toLowerCase() === 'a38125923@gmail.com')
          );
          latestPresenceList = snap.docs
            .map((d) => d.data())
            .filter((u) => u && u.key && (viewerIsOwner || (!u.isStealth && !u.isHidden)));
          if (presenceFlushTimer) return;
          presenceFlushTimer = setTimeout(() => {
            presenceFlushTimer = null;
            if (session.active && latestPresenceList && typeof cb.onPresenceSnapshot === 'function') {
              cb.onPresenceSnapshot(latestPresenceList);
            }
          }, 120);
        }, () => {})
      );
      if (session.user?.key) {
        const safeKey = safeFirestoreDocId(session.user.key);
        session.unsubs.push(
          onSnapshot(doc(fsDb, 'user_states', safeKey), (snap) => {
            if (snap.exists()) handleUserStateSnapshot(snap.data());
          }, () => {})
        );
        const fbUid = sdkState.auth?.currentUser?.uid;
        if (fbUid) {
          session.unsubs.push(
            onSnapshot(
              query(collection(fsDb, 'webrtc_signals'), where('toFirebaseUid', '==', fbUid)),
              (snap) => {
                snap.docs.forEach((d) => {
                  const data = d.data();
                  if (!data || session.seenWebRtcIds.has(d.id)) return;
                  if (session.seenWebRtcIds.size > 500) session.seenWebRtcIds.clear();
                  session.seenWebRtcIds.add(d.id);
                  if (typeof cb.onWebRtcSignal === 'function') cb.onWebRtcSignal(data);
                });
              },
              () => {}
            )
          );
        }
      }
      if (session.user?.role === 'site_owner' || session.user?.isSupremeOwner) {
        const triggerOwnerSync = (colName) => {
          if (session.active && typeof cb.onAdminSync === 'function') {
            cb.onAdminSync({ kind: 'firestore_sync', collection: colName, at: Date.now() });
          }
        };
        session.unsubs.push(
          onSnapshot(collection(fsDb, 'banned_users'), () => triggerOwnerSync('banned_users'), () => {})
        );
        session.unsubs.push(
          onSnapshot(collection(fsDb, 'muted_users'), () => triggerOwnerSync('muted_users'), () => {})
        );
        session.unsubs.push(
          onSnapshot(collection(fsDb, 'reports'), () => triggerOwnerSync('reports'), () => {})
        );
      }
      session.firestoreActive = true;
    } catch (err) {
      console.warn('[Firestore Global Listeners] Falling back to HTTP delta sync:', err?.message || err);
      session.firestoreActive = false;
    }
  }

  function getFirestoreRoomHistoryLimit(user) {
    if (!user) return 10;
    if (
      user.role === 'site_owner' ||
      user.isSupremeOwner ||
      String(user.email || '').toLowerCase() === 'a38125923@gmail.com'
    ) {
      return 60;
    }
    if (user.isGuest || user.role === 'guest') return 10;
    const power = Math.max(1, Math.min(14, Number(user.rank?.power ?? user.level) || 2));
    return Math.max(10, Math.min(75, (power + 1) * 5));
  }

  function attachFirestoreRoomListeners(roomId) {
    clearUnsubs(session.roomUnsubs);
    if (!session.firestoreActive || !sdkState.db || !sdkState.mods?.fsMod || !roomId) return;
    const fsDb = sdkState.db;
    const { collection, doc, limit, onSnapshot, orderBy, query, where } = sdkState.mods.fsMod;
    const cb = session.callbacks || {};
    const historyLimit = getFirestoreRoomHistoryLimit(session.user);

    const emitMessagesSnap = (snap) => {
      if (!session.active || session.roomId !== roomId) return;
      if (session.socketConnected && session.hasSocketJoinedOnce) return;
      const msgs = snap.docs
        .map((d) => d.data())
        .filter((m) => m && m.id)
        .sort((a, b) => Number(a.id) - Number(b.id));
      if (msgs.length) {
        session.lastMsgId = Math.max(session.lastMsgId, Number(msgs[msgs.length - 1].id) || 0);
      }
      if (typeof cb.onMessages === 'function') cb.onMessages(msgs, { roomId, fromSnapshot: true });
    };

    const attachUnorderedFallback = () => {
      if (!session.active || session.roomId !== roomId) return;
      try {
        session.roomUnsubs.push(
          onSnapshot(
            query(collection(fsDb, 'messages'), where('room_id', '==', roomId), limit(historyLimit)),
            emitMessagesSnap,
            () => {}
          )
        );
      } catch {
        // ignore if Firestore query unavailable
      }
    };

    try {
      session.roomUnsubs.push(
        onSnapshot(
          query(
            collection(fsDb, 'messages'),
            where('room_id', '==', roomId),
            orderBy('id', 'desc'),
            limit(historyLimit)
          ),
          emitMessagesSnap,
          () => {
            // Fallback seamlessly when Firestore composite index (room_id, id) is not yet created
            attachUnorderedFallback();
            refreshRoomsAndUsersViaHttp();
          }
        )
      );
      session.roomUnsubs.push(
        onSnapshot(
          doc(fsDb, 'room_mics', safeFirestoreDocId(roomId)),
          (snap) => {
            if (!snap.exists() || !session.active || session.roomId !== roomId) return;
            if (session.socketConnected && session.hasSocketJoinedOnce) return;
            const data = snap.data();
            if (Array.isArray(data?.slots) && typeof cb.onRoomMics === 'function') {
              cb.onRoomMics(roomId, data.slots);
            }
          },
          () => {}
        )
      );
    } catch (err) {
      console.warn('[Firestore Room Listeners] Fallback active:', err?.message || err);
    }
  }

  async function refreshRoomsAndUsersViaHttp() {
    if (!session.active || !session.apiFetch) return;
    try {
      const data = await session.apiFetch('/api/chat/heartbeat', {
        method: 'POST',
        body: {
          roomId: session.roomId,
          includeMessages: false,
          lastMsgId: session.lastMsgId,
          typingInRoom: session.typingInRoom
        }
      });
      applyHeartbeatPayload(data);
    } catch {
      // silent retry on next tick
    }
  }

  function applyHeartbeatPayload(data) {
    if (!data || !session.active) return;
    const cb = session.callbacks || {};
    if (Number.isFinite(Number(data.presenceSeq))) session.presenceSeq = Number(data.presenceSeq);
    if (Number.isFinite(Number(data.roomsSeq))) session.roomsSeq = Number(data.roomsSeq);
    if (Number.isFinite(Number(data.roomUsersSeq))) session.roomUsersSeq = Number(data.roomUsersSeq);
    if (data.user && typeof cb.onSessionPatch === 'function') cb.onSessionPatch(data.user);
    if ((typeof data.isRoomManager === 'boolean' || typeof data.canStyleRoom === 'boolean') && typeof cb.onRoomPermissions === 'function') {
      cb.onRoomPermissions({ isRoomManager: Boolean(data.isRoomManager), canStyleRoom: Boolean(data.canStyleRoom) });
    }
    if (data.userState) handleUserStateSnapshot(data.userState);
    if (Array.isArray(data.rooms) && typeof cb.onRooms === 'function') cb.onRooms(data.rooms);
    if (Array.isArray(data.roomUsers) && typeof cb.onRoomUsers === 'function') cb.onRoomUsers(data.roomUsers);
    const gOnline = Array.isArray(data.globalOnlineUsers) ? data.globalOnlineUsers : (Array.isArray(data.onlineUsers) ? data.onlineUsers : null);
    if (gOnline && typeof cb.onGlobalOnlineUsers === 'function') cb.onGlobalOnlineUsers(gOnline);
    if (Array.isArray(data.persistentMembers) && typeof cb.onPersistentMembers === 'function') cb.onPersistentMembers(data.persistentMembers);
    if (Array.isArray(data.mics) && typeof cb.onRoomMics === 'function') cb.onRoomMics(data.roomId || session.roomId, data.mics);
    if (Array.isArray(data.typingUsers) && typeof cb.onTypingUsers === 'function') cb.onTypingUsers(data.typingUsers);
    if (Array.isArray(data.ranks) && typeof cb.onRanks === 'function') cb.onRanks(data.ranks);
    if (data.settings && typeof cb.onSettings === 'function') cb.onSettings(data.settings);
    if (Array.isArray(data.deletedMsgIds) && data.deletedMsgIds.length && typeof cb.onDeletedMessages === 'function') {
      cb.onDeletedMessages(data.deletedMsgIds, data.roomId || session.roomId);
    }
    if (Array.isArray(data.updatedMessages) && data.updatedMessages.length && typeof cb.onUpdatedMessages === 'function') {
      cb.onUpdatedMessages(data.updatedMessages, data.roomId || session.roomId);
    }
    if (Array.isArray(data.messages) && data.messages.length && typeof cb.onDeltaMessages === 'function') {
      const maxId = Number(data.messages[data.messages.length - 1]?.id) || 0;
      if (maxId > session.lastMsgId) session.lastMsgId = maxId;
      cb.onDeltaMessages(data.messages, data.roomId || session.roomId);
    }
    if (Array.isArray(data.webrtcSignals) && data.webrtcSignals.length && typeof cb.onWebRtcSignal === 'function') {
      const ackIds = [];
      for (const sig of data.webrtcSignals) {
        if (!sig || !sig.id || session.seenWebRtcIds.has(sig.id)) continue;
        if (session.seenWebRtcIds.size > 500) session.seenWebRtcIds.clear();
        session.seenWebRtcIds.add(sig.id);
        ackIds.push(sig.id);
        cb.onWebRtcSignal(sig);
      }
      if (ackIds.length && session.apiFetch) {
        session.apiFetch('/api/chat/webrtc/signal/ack', { method: 'POST', body: { ids: ackIds } }).catch(() => {});
      }
    }
    if (typeof data.unreadPmCount === 'number' && typeof cb.onUnreadPmCount === 'function') {
      cb.onUnreadPmCount(data.unreadPmCount);
    }
    if (typeof data.unreadNotifCount === 'number' && typeof cb.onUnreadNotifCount === 'function') {
      cb.onUnreadNotifCount(data.unreadNotifCount);
    }
  }

  async function syncBootstrap(roomId) {
    if (!session.active || !session.apiFetch) return null;
    const targetRoom = roomId || session.roomId || 'general';
    const restoreSuffix = session.isSessionRestore ? '&sessionRestore=1' : '';
    const data = await session.apiFetch(`/api/chat/bootstrap?roomId=${encodeURIComponent(targetRoom)}${restoreSuffix}`);
    const roomPayload = data?.roomState || (data?.room ? data : null);
    if (roomPayload?.room?.id) {
      session.roomId = roomPayload.room.id;
      session.hasSocketJoinedOnce = true;
    }
    if (Array.isArray(roomPayload?.messages) && roomPayload.messages.length) {
      session.lastMsgId = Number(roomPayload.messages[roomPayload.messages.length - 1]?.id) || 0;
    } else {
      session.lastMsgId = 0;
    }
    if (Number.isFinite(Number(data?.presenceSeq))) session.presenceSeq = Number(data.presenceSeq);
    if (Number.isFinite(Number(data?.roomsSeq))) session.roomsSeq = Number(data.roomsSeq);
    if (Number.isFinite(Number(data?.roomUsersSeq))) session.roomUsersSeq = Number(data.roomUsersSeq);
    if (typeof session.callbacks.onBootstrap === 'function') {
      session.callbacks.onBootstrap(data);
    }
    return data;
  }

  async function syncSocialState() {
    if (!session.active || !session.apiFetch) return null;
    try {
      const res = await session.apiFetch('/api/social/state');
      if (typeof session.callbacks.onSocialState === 'function') {
        session.callbacks.onSocialState(res);
      }
      return res;
    } catch {
      return null;
    }
  }

  function connectSocket() {
    if (typeof globalScope.io !== 'function' || !session.active || !session.token) return null;
    if (session.socket) {
      try {
        session.socket.removeAllListeners();
        session.socket.disconnect();
      } catch {
        // ignore
      }
      session.socket = null;
      session.socketConnected = false;
    }

    const sock = globalScope.io({
      auth: { token: session.token, roomId: session.roomId, ...getClientTokensForSocket() },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000
    });
    session.socket = sock;

    sock.on('connect', () => {
      if (!session.active || session.socket !== sock) return;
      session.socketConnected = true;
      const targetRoomId = session.roomId || 'general';
      sock.auth = { token: session.token, roomId: targetRoomId, ...getClientTokensForSocket() };
      sock.emit('join_room', { roomId: targetRoomId, silent: Boolean(session.hasSocketJoinedOnce || session.isSessionRestore) }, (ack) => {
        if (!session.active || session.socket !== sock) return;
        if (ack && ack.ok) {
          session.hasSocketJoinedOnce = true;
          if (ack.room?.id) session.roomId = ack.room.id;
          if (Array.isArray(ack.messages) && ack.messages.length) {
            const lastId = Number(ack.messages[ack.messages.length - 1]?.id) || 0;
            if (lastId > session.lastMsgId) session.lastMsgId = lastId;
          }
          if (session.firestoreActive && session.roomUnsubs.length === 0) {
            attachFirestoreRoomListeners(session.roomId);
          }
          if (typeof session.callbacks?.onRoomJoined === 'function') {
            session.callbacks.onRoomJoined(ack);
          }
        }
      });
      scheduleLoops();
    });

    sock.on('disconnect', () => {
      if (session.socket !== sock) return;
      session.socketConnected = false;
      // Silent automatic reconnect — never show disconnect UI
      scheduleLoops();
    });

    sock.on('connect_error', (err) => {
      if (session.socket !== sock) return;
      session.socketConnected = false;
      if (err?.message === 'BANNED' && typeof session.callbacks?.onBanned === 'function') {
        session.callbacks.onBanned({ reason: 'تم حظرك من الشات' });
      }
    });

    sock.on('new_message', (msg) => {
      if (!session.active || !msg) return;
      const numId = Number(msg.id);
      if (Number.isFinite(numId) && numId > session.lastMsgId) {
        session.lastMsgId = numId;
      }
      const cb = session.callbacks || {};
      if (typeof cb.onNewMessage === 'function') cb.onNewMessage(msg);
      else if (typeof cb.onDeltaMessages === 'function') cb.onDeltaMessages([msg], msg.room_id || session.roomId);
    });

    sock.on('message_updated', (msg) => {
      if (!session.active || !msg) return;
      session.callbacks?.onUpdatedMessages?.([msg], msg.room_id || session.roomId);
    });

    sock.on('message_deleted', (data) => {
      if (!session.active || !data?.id) return;
      session.callbacks?.onDeletedMessages?.([data.id], data.roomId || session.roomId);
    });

    sock.on('room_cleared', (data) => {
      if (!session.active) return;
      session.callbacks?.onRoomCleared?.(data?.roomId || session.roomId);
    });

    sock.on('room_users', (data) => {
      if (!session.active || !data) return;
      if (data.roomId && data.roomId !== session.roomId) return;
      session.callbacks?.onRoomUsers?.(data.users || []);
    });

    sock.on('online_users', (list) => {
      if (!session.active) return;
      session.callbacks?.onGlobalOnlineUsers?.(list || []);
    });

    sock.on('persistent_members', (list) => {
      if (!session.active) return;
      session.callbacks?.onPersistentMembers?.(Array.isArray(list) ? list : []);
    });

    sock.on('rooms', (rooms) => {
      if (!session.active) return;
      session.callbacks?.onRooms?.(rooms || []);
    });

    sock.on('room_updated', (room) => {
      if (!session.active || !room) return;
      session.callbacks?.onRoomUpdated?.(room);
    });

    sock.on('room_mics', (data) => {
      if (!session.active || !data) return;
      session.callbacks?.onRoomMics?.(data.roomId || session.roomId, data.slots || []);
    });

    sock.on('typing_users', (data) => {
      if (!session.active) return;
      const users = Array.isArray(data) ? data : (data?.users || []);
      const rId = Array.isArray(data) ? session.roomId : (data?.roomId || session.roomId);
      session.callbacks?.onTypingUsers?.(users, rId);
    });

    sock.on('private_message', (pm) => {
      if (!session.active) return;
      syncSocialState();
      session.callbacks?.onPrivateMessage?.(pm);
    });

    sock.on('notification', (notif) => {
      if (!session.active) return;
      syncSocialState();
      session.callbacks?.onNotification?.(notif);
    });

    sock.on('news_updated', (payload) => {
      if (!session.active) return;
      session.callbacks?.onNewsUpdated?.(payload || {});
    });

    sock.on('wall_updated', (payload) => {
      if (!session.active) return;
      session.callbacks?.onWallUpdated?.(payload || {});
    });

    sock.on('session_patch', (patch) => {
      if (!session.active || !patch) return;
      session.callbacks?.onSessionPatch?.(patch);
    });

    sock.on('user_state', (st) => {
      if (!session.active || !st) return;
      handleUserStateSnapshot(st);
    });

    sock.on('mute_state', (payload) => {
      if (!session.active) return;
      session.callbacks?.onUserState?.({ activeMute: payload || null });
    });

    sock.on('kicked', (payload) => {
      if (!session.active) return;
      session.callbacks?.onKicked?.(payload || {});
    });

    sock.on('banned', (payload) => {
      if (!session.active) return;
      session.callbacks?.onBanned?.(payload || {});
    });

    sock.on('warning', (payload) => {
      if (!session.active) return;
      session.callbacks?.onWarning?.(payload || {});
    });

    sock.on('gold_rain', (payload) => {
      if (!session.active) return;
      session.callbacks?.onGoldRain?.(payload || {});
    });

    sock.on('royal_entrance', (payload) => {
      if (!session.active || !payload) return;
      session.callbacks?.onRoyalEntrance?.(payload);
    });

    sock.on('global_broadcast', (payload) => {
      if (!session.active || !payload) return;
      session.callbacks?.onGlobalBroadcast?.(payload);
    });

    sock.on('scheduled_broadcast', (payload) => {
      if (!session.active || !payload) return;
      session.callbacks?.onGlobalBroadcast?.(payload);
    });

    sock.on('forced_room_move', (payload) => {
      if (!session.active || !payload?.roomId) return;
      session.callbacks?.onForcedRoomMove?.(payload.roomId);
    });

    sock.on('mention_alert', (payload) => {
      if (!session.active) return;
      session.callbacks?.onMentionAlert?.(payload || {});
    });

    sock.on('sanction_alert', (payload) => {
      if (!session.active) return;
      session.callbacks?.onSanctionAlert?.(payload || {});
    });

    sock.on('quiz_won', (payload) => {
      if (!session.active) return;
      session.callbacks?.onQuizWon?.(payload || {});
    });

    sock.on('ranks', (ranks) => {
      if (!session.active) return;
      session.callbacks?.onRanks?.(ranks || []);
    });

    sock.on('settings', (settings) => {
      if (!session.active || !settings) return;
      session.callbacks?.onSettings?.(settings);
    });

    sock.on('emojis', (emojis) => {
      if (!session.active) return;
      session.callbacks?.onEmojis?.(Array.isArray(emojis) ? emojis : []);
    });

    sock.on('frames_catalog', (catalog) => {
      if (!session.active) return;
      session.callbacks?.onFramesCatalog?.(Array.isArray(catalog) ? catalog : []);
    });

    sock.on('gifts_catalog', (catalog) => {
      if (!session.active) return;
      session.callbacks?.onGiftsCatalog?.(Array.isArray(catalog) ? catalog : []);
    });

    sock.on('webrtc_signal', (sig) => {
      if (!session.active || !sig || !sig.id || session.seenWebRtcIds.has(sig.id)) return;
      if (session.seenWebRtcIds.size > 500) session.seenWebRtcIds.clear();
      session.seenWebRtcIds.add(sig.id);
      session.callbacks?.onWebRtcSignal?.(sig);
    });

    sock.on('admin_sync', (payload) => {
      if (!session.active) return;
      session.callbacks?.onAdminSync?.(payload || {});
    });

    sock.on('app_version', (payload) => {
      if (!session.active) return;
      session.callbacks?.onServerVersion?.(String(payload?.version || '').trim());
    });

    return sock;
  }

  function scheduleLoops() {
    if (session.heartbeatTimer) clearInterval(session.heartbeatTimer);
    if (session.socialTimer) clearInterval(session.socialTimer);

    const hasLiveSocket = Boolean(session.socketConnected);
    const hbMs = hasLiveSocket ? 15000 : (session.firestoreActive ? 9000 : 3500);
    session.heartbeatTimer = setInterval(async () => {
      if (!session.active || !session.apiFetch) return;
      try {
        const res = await session.apiFetch('/api/chat/heartbeat', {
          method: 'POST',
          body: {
            roomId: session.roomId,
            includeMessages: !hasLiveSocket,
            lastMsgId: session.lastMsgId,
            typingInRoom: session.typingInRoom,
            presenceSeq: hasLiveSocket ? session.presenceSeq : 0,
            roomsSeq: hasLiveSocket ? session.roomsSeq : 0,
            roomUsersSeq: hasLiveSocket ? session.roomUsersSeq : 0
          }
        });
        applyHeartbeatPayload(res);
      } catch {
        // silent background retry; never display disconnect banner
      }
    }, hbMs);

    const socialMs = hasLiveSocket ? 18000 : (session.firestoreActive ? 14000 : 6000);
    session.socialTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      syncSocialState();
    }, socialMs);
  }

  async function start({ token, user, roomId = 'general', firebaseWebConfig = null, apiFetch, isSessionRestore = false, callbacks = {} }) {
    stop({ keepServerPresence: true });
    session.active = true;
    session.token = token || '';
    session.user = user || null;
    session.roomId = roomId || 'general';
    session.hasSocketJoinedOnce = false;
    session.isSessionRestore = Boolean(isSessionRestore);
    session.apiFetch = apiFetch;
    session.callbacks = callbacks || {};
    session.lastMsgId = 0;
    session.typingInRoom = '';
    session.seenWebRtcIds.clear();
    session.startedAt = Date.now();
    session.lastGoldRainAt = 0;
    session.lastForcedMoveAt = 0;
    session.lastWarningAt = 0;
    session.lastKickedAt = 0;
    session.lastForcedNameAt = 0;
    session.lastAvatarClearedAt = 0;

    // Initialize Firebase Web SDK in background so external CDN loading never blocks joining the room
    if (firebaseWebConfig?.apiKey) {
      ensureFirebaseWebSdk(firebaseWebConfig).then((sdk) => {
        if (!session.active || !sdk) return;
        attachFirestoreGlobalListeners();
        attachFirestoreRoomListeners(session.roomId);
      }).catch(() => {});
    }

    let boot = null;
    try {
      boot = await syncBootstrap(session.roomId);
    } catch (err) {
      if (err?.status === 401 || err?.status === 403) throw err;
    }
    if (session.firestoreActive) {
      attachFirestoreRoomListeners(session.roomId);
    }
    connectSocket();
    scheduleLoops();
    if (typeof session.callbacks.onConnected === 'function') {
      session.callbacks.onConnected(boot);
    }
    return boot;
  }

  async function switchRoom(roomId, password = '', opts = {}) {
    if (!session.active || !session.apiFetch) return { error: 'الجلسة غير نشطة' };
    if (session.typingInRoom) setTyping(false);
    const res = await session.apiFetch(`/api/chat/rooms/${encodeURIComponent(roomId)}/join`, {
      method: 'POST',
      body: { password, silent: Boolean(opts?.silent) }
    });
    if (res && !res.error) {
      session.roomId = res.room?.id || roomId;
      session.typingInRoom = '';
      session.hasSocketJoinedOnce = true;
      session.roomUsersSeq = 0;
      session.lastMsgId = Array.isArray(res.messages) && res.messages.length
        ? Number(res.messages[res.messages.length - 1]?.id) || 0
        : 0;
      if (session.socket) {
        session.socket.auth = { token: session.token, roomId: session.roomId, ...getClientTokensForSocket() };
      }
      attachFirestoreRoomListeners(session.roomId);
    }
    return res;
  }

  async function resumeOnForeground() {
    if (!session.active || !session.apiFetch) return null;
    const targetRoomId = session.roomId || 'general';
    if (session.firestoreActive && session.roomUnsubs.length === 0) {
      attachFirestoreRoomListeners(targetRoomId);
    }
    if (session.socket) {
      session.socket.auth = { token: session.token, roomId: targetRoomId, ...getClientTokensForSocket() };
      if (!session.socket.connected) {
        try {
          session.socket.connect();
        } catch {
          // ignore
        }
      } else {
        session.socket.emit('join_room', { roomId: targetRoomId, silent: Boolean(session.hasSocketJoinedOnce) }, (ack) => {
          if (!session.active) return;
          if (ack && ack.ok) {
            session.hasSocketJoinedOnce = true;
            if (ack.room?.id) session.roomId = ack.room.id;
            if (typeof session.callbacks?.onRoomJoined === 'function') {
              session.callbacks.onRoomJoined(ack);
            }
          }
        });
        return null;
      }
    }
    try {
      const res = await switchRoom(targetRoomId, '', { silent: Boolean(session.hasSocketJoinedOnce) });
      if (res && !res.error && typeof session.callbacks?.onRoomJoined === 'function') {
        session.callbacks.onRoomJoined(res);
      }
      return res;
    } catch {
      return null;
    }
  }

  async function triggerHeartbeatNow(includeMessages = true) {
    if (!session.active || !session.apiFetch) return null;
    const res = await session.apiFetch('/api/chat/heartbeat', {
      method: 'POST',
      body: {
        roomId: session.roomId,
        includeMessages,
        lastMsgId: session.lastMsgId,
        typingInRoom: session.typingInRoom
      }
    });
    applyHeartbeatPayload(res);
    return res;
  }

  async function sendMessage(payload = {}) {
    if (!session.active || !session.apiFetch) throw new Error('الجلسة غير نشطة');
    const body = { roomId: session.roomId, ...payload };
    if (session.socket && session.socket.connected) {
      try {
        const ackRes = await new Promise((resolve, reject) => {
          let settled = false;
          const timer = setTimeout(() => {
            if (!settled) {
              settled = true;
              reject(new Error('SOCKET_ACK_TIMEOUT'));
            }
          }, 5000);
          session.socket.emit('send_message', body, (resp) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            resolve(resp);
          });
        });
        if (ackRes?.error) {
          const err = new Error(ackRes.error);
          if (ackRes.status) err.status = ackRes.status;
          throw err;
        }
        if (ackRes?.message?.id) {
          const numId = Number(ackRes.message.id);
          if (Number.isFinite(numId) && numId > session.lastMsgId) session.lastMsgId = numId;
        }
        return ackRes;
      } catch (err) {
        if (err?.message !== 'SOCKET_ACK_TIMEOUT') throw err;
      }
    }
    return session.apiFetch('/api/chat/messages', { method: 'POST', body });
  }

  function setTyping(isTyping) {
    if (!session.active || !session.apiFetch) return;
    const nextRoom = isTyping ? session.roomId : '';
    if (session.typingInRoom === nextRoom) return;
    session.typingInRoom = nextRoom;
    if (session.socket && session.socket.connected) {
      session.socket.emit('typing', { roomId: session.roomId, isTyping: Boolean(isTyping) });
      return;
    }
    session.apiFetch('/api/chat/typing', {
      method: 'POST',
      body: { roomId: session.roomId, isTyping: Boolean(isTyping) }
    }).catch(() => {});
  }

  function updateUser(nextUser) {
    session.user = nextUser || session.user;
  }

  function stop({ keepServerPresence = false } = {}) {
    if (!keepServerPresence && session.active && session.apiFetch && session.token) {
      session.apiFetch('/api/chat/logout', { method: 'POST', body: {} }).catch(() => {});
    }
    session.active = false;
    session.typingInRoom = '';
    session.presenceSeq = 0;
    session.roomsSeq = 0;
    session.roomUsersSeq = 0;
    session.seenWebRtcIds.clear();
    session.lastKnownUserState = {};
    session.callbacks = {};
    if (session.socket) {
      try {
        session.socket.removeAllListeners();
        session.socket.disconnect();
      } catch {
        // ignore
      }
      session.socket = null;
      session.socketConnected = false;
    }
    clearUnsubs(session.roomUnsubs);
    clearUnsubs(session.unsubs);
    session.firestoreActive = false;
    if (session.heartbeatTimer) {
      clearInterval(session.heartbeatTimer);
      session.heartbeatTimer = null;
    }
    if (session.socialTimer) {
      clearInterval(session.socialTimer);
      session.socialTimer = null;
    }
  }

  globalScope.AsilRealtime = {
    FIREBASE_PROJECT_ID,
    FIRESTORE_DATABASE_ID,
    ensureFirebaseWebSdk,
    tryRestoreFirebaseAuthSession,
    signOutFirebaseAuth,
    signInWithGoogle,
    registerWithEmailPassword,
    start,
    switchRoom,
    resumeOnForeground,
    syncBootstrap,
    syncSocialState,
    triggerHeartbeatNow,
    sendMessage,
    setTyping,
    updateUser,
    stop,
    isSocketConnected: () => session.socketConnected,
    isFirestoreSdkActive: () => session.firestoreActive
  };
})(window);
