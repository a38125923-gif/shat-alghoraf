const path = require('node:path');
const fs = require('node:fs');
const { initializeApp, getApps } = require('firebase/app');
const {
  initializeFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  setDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
  runTransaction,
  query,
  where,
  orderBy,
  limit
} = require('firebase/firestore');

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'gen-lang-client-0018513004';
const FIRESTORE_DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID || 'ai-studio-android-34a0c37b-d80d-4f0d-80fc-e6a16720a8bb';
const FIREBASE_WEB_CONFIG = {
  apiKey: process.env.FIREBASE_API_KEY || 'AIzaSyB0CmJYtorLqJvL6Mr97B-7az5zTKtmfEk',
  projectId: FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || `${FIREBASE_PROJECT_ID}.firebasestorage.app`,
  appId: process.env.FIREBASE_APP_ID || '1:723801973538:android:d6b9f31aeca7ee2faebb7b'
};

const SUPREME_OWNER_EMAIL = 'a38125923@gmail.com';

const GIFT_CATALOG = [
  { id: 'rose', name: 'وردة حمراء', emoji: '🌹', cost: 50, reward: 25, tier: 'classic', color: '#e11d48' },
  { id: 'coffee', name: 'فنجان قهوة', emoji: '☕', cost: 75, reward: 40, tier: 'classic', color: '#b45309' },
  { id: 'heart', name: 'قلب متوهج', emoji: '💖', cost: 120, reward: 60, tier: 'warm', color: '#ec4899' },
  { id: 'bouquet', name: 'باقة زهور', emoji: '💐', cost: 200, reward: 100, tier: 'warm', color: '#db2777' },
  { id: 'perfume', name: 'عطر فاخر', emoji: '✨', cost: 320, reward: 160, tier: 'vip', color: '#8b5cf6' },
  { id: 'ring', name: 'خاتم ألماس', emoji: '💍', cost: 500, reward: 250, tier: 'vip', color: '#0284c7' },
  { id: 'crown', name: 'تاج ملكي', emoji: '👑', cost: 750, reward: 375, tier: 'royal', color: '#d97706' },
  { id: 'diamond', name: 'جوهرة نادرة', emoji: '💎', cost: 1000, reward: 500, tier: 'royal', color: '#0ea5e9' },
  { id: 'car', name: 'سيارة رياضية', emoji: '🏎️', cost: 1800, reward: 900, tier: 'legend', color: '#dc2626' },
  { id: 'castle', name: 'قصر الأحلام', emoji: '🏰', cost: 3000, reward: 1500, tier: 'legend', color: '#7c3aed' }
];

function isSupremeOwnerEmail(email) {
  return String(email || '').trim().toLowerCase() === SUPREME_OWNER_EMAIL;
}

function normalizeNameForUniqueness(raw) {
  return String(raw || '')
    .normalize('NFKC')
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g, '')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/\u0640/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const userFirestoreDocIdById = new Map();
const pendingDuplicateOwnerDocs = [];
const DUPLICATE_OWNER_MIN_ACTIVITY_POINTS = 1000000000;
const DUPLICATE_OWNER_MIN_COINS = 1000000000000;
const PROTECTED_OWNER_COINS = 100299;
const PROTECTED_OWNER_ACTIVITY_POINTS = 54;

function isInflatedDuplicateOwnerDoc(u) {
  if (!u) return false;
  return (
    Number(u.activity_points) > DUPLICATE_OWNER_MIN_ACTIVITY_POINTS ||
    Number(u.coins) > DUPLICATE_OWNER_MIN_COINS
  );
}

const USER_REFRESH_TTL_MS = 120000;
const userRefreshStampById = new Map();
const userMissCooldownByKey = new Map();
const QUOTA_COOLDOWN_MS = 5 * 60 * 1000;
const USER_MISS_COOLDOWN_MS = 60 * 1000;

function withTimeout(promise, ms = 2500, fallbackValue = undefined) {
  let timer = null;
  return Promise.race([
    Promise.resolve(promise),
    new Promise((resolve, reject) => {
      timer = setTimeout(() => {
        if (fallbackValue !== undefined) resolve(fallbackValue);
        else reject(new Error(`TIMEOUT_${ms}MS`));
      }, ms);
      if (typeof timer.unref === 'function') timer.unref();
    })
  ]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function sanitizePlainText(input, maxLen = 4000) {
  let s = String(input ?? '');
  s = s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  s = s.replace(/<\/?[a-zA-Z!][^>]*>/g, '');
  s = s.replace(/\b(?:javascript|vbscript)\s*:/gi, '');
  s = s.replace(/\bon(?:click|load|error|mouseover|focus|blur|input|submit)\s*=/gi, '');
  s = s.trim();
  if (maxLen > 0 && s.length > maxLen) s = s.slice(0, maxLen);
  return s;
}

function sanitizeSafeUrl(rawUrl, { allowDataImage = true, maxLen = 600 } = {}) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (/[\u0000-\u001F\s<>'"`\\]/.test(s.slice(0, 120)) && !s.startsWith('data:image/')) {
    return '';
  }
  if (s.startsWith('/uploads/') || s.startsWith('/assets/') || s.startsWith('/api/profile-media/')) {
    return s.replace(/[<>"'`]/g, '').slice(0, maxLen);
  }
  if (s.startsWith('preset:')) {
    return /^preset:[a-zA-Z0-9_-]{1,40}$/.test(s) ? s : '';
  }
  if (allowDataImage && /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(s)) {
    const limit = Math.max(maxLen, 160000);
    return s.length <= limit ? s : '';
  }
  if (/^https:\/\//i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'https:') {
        return parsed.href.slice(0, maxLen);
      }
    } catch {
      return '';
    }
  }
  return '';
}

function isProtectedSupremeOwnerKey(targetKey) {
  if (!targetKey || !String(targetKey).startsWith('user:')) return false;
  const uid = Number(String(targetKey).replace('user:', ''));
  if (Number.isNaN(uid)) return false;
  const u = store.usersById.get(uid);
  return Boolean(u && isSupremeOwnerEmail(u.email));
}

function enforceSupremeOwnerUser(u) {
  if (!u || !isSupremeOwnerEmail(u.email)) return u;
  const patch = {};
  let changed = false;
  if (u.role !== 'site_owner') {
    u.role = 'site_owner';
    patch.role = 'site_owner';
    changed = true;
  }
  if (u.is_banned !== 0 || u.isBanned !== false || u.ban_reason) {
    u.is_banned = 0;
    u.isBanned = false;
    u.ban_reason = '';
    patch.is_banned = 0;
    patch.isBanned = false;
    patch.ban_reason = '';
    changed = true;
  }
  if (!u.avatar_frame || u.avatar_frame === 'none' || u.avatar_frame === 'gold_royal') {
    u.avatar_frame = 'owner_sovereign';
    patch.avatar_frame = 'owner_sovereign';
    changed = true;
  }
  if (!u.nameplate_style || u.nameplate_style === 'default') {
    u.nameplate_style = 'crimson_royal';
    patch.nameplate_style = 'crimson_royal';
    changed = true;
  }
  if (u.coins === undefined || u.coins === null || Number.isNaN(Number(u.coins))) {
    u.coins = 99999;
    patch.coins = 99999;
    changed = true;
  }
  if (u.is_ghosted || u.is_shadow_muted || u.is_frozen) {
    u.is_ghosted = 0;
    u.is_shadow_muted = 0;
    u.is_frozen = 0;
    patch.is_ghosted = 0;
    patch.is_shadow_muted = 0;
    patch.is_frozen = 0;
    changed = true;
  }
  if (changed) {
    enqueueSet('users', String(u.id), patch, true);
    const senderKey = `user:${u.id}`;
    for (const m of store.messagesById.values()) {
      if (m.sender_key === senderKey && m.sender_role !== 'site_owner') {
        m.sender_role = 'site_owner';
        enqueueSet('messages', String(m.doc_id || m.id), { sender_role: 'site_owner' }, true);
      }
    }
  }
  const targetKey = `user:${u.id}`;
  if (store.bansByKey.has(targetKey)) {
    store.bansByKey.delete(targetKey);
    enqueueDelete('banned_users', safeDocId(targetKey));
    enqueueDelete('bans', safeDocId(targetKey));
  }
  for (const [bk, b] of [...store.bansByKey.entries()]) {
    if (isSupremeOwnerEmail(b.email)) {
      store.bansByKey.delete(bk);
      enqueueDelete('banned_users', safeDocId(bk));
      enqueueDelete('bans', safeDocId(bk));
    }
  }
  for (const [did, bd] of [...store.bannedDevicesById.entries()]) {
    if (
      isSupremeOwnerEmail(bd?.email) ||
      bd?.target_key === targetKey ||
      (u.last_device_id && (bd?.device_id === u.last_device_id || bd?.device_token === u.last_device_id)) ||
      (u.last_fingerprint && bd?.fingerprint === u.last_fingerprint)
    ) {
      store.bannedDevicesById.delete(did);
      enqueueDelete('banned_devices', did);
    }
  }
  for (const [mk, m] of [...store.mutesByKey.entries()]) {
    if (m.target_key === targetKey) {
      store.mutesByKey.delete(mk);
      enqueueDelete('muted_users', safeDocId(mk));
      enqueueDelete('mutes', safeDocId(mk));
    }
  }
  return u;
}

function isProtectedSupremeOwnerDevice(deviceId = '', fingerprint = '') {
  const cleanDev = String(deviceId || '').trim();
  const cleanFp = String(fingerprint || '').trim();
  if (!cleanDev && !cleanFp) return false;
  for (const u of store.usersById.values()) {
    if (!u || (!isSupremeOwnerEmail(u.email) && u.role !== 'site_owner')) continue;
    if (cleanDev && u.last_device_id && String(u.last_device_id).trim() === cleanDev) return true;
    if (cleanFp && u.last_fingerprint && String(u.last_fingerprint).trim() === cleanFp) return true;
  }
  return false;
}

const ALL_RANK_PERMISSIONS = [
  'pm',
  'chat_media',
  'mic',
  'youtube',
  'wall',
  'gifts',
  'use_addons',
  'immune',
  'delete_msg',
  'mute',
  'kick',
  'ban',
  'manage_rooms',
  'set_rank',
  'stealth',
  'give_coins',
  'clear_room',
  'access_panel',
  'room_owner',
  'publish_news',
  'send_links',
  'change_name',
  'profile_music',
  'manage_ads',
  'manage_bot',
  'paste_text'
];

function makeRankPerms(enabledList = []) {
  const set = new Set(enabledList);
  const out = {};
  for (const p of ALL_RANK_PERMISSIONS) {
    out[`perm_${p}`] = set.has('*') || set.has(p) ? 1 : 0;
  }
  return out;
}

const LEGACY_ROLE_MIGRATION_MAP = {
  senior_admin: 'co_owner',
  vip_owner: 'super_owner',
  master_owner: 'super_owner',
  master_super: 'super_owner',
  director: 'general_admin',
  general_mod: 'general_admin',
  moderator: 'super_admin',
  support_94: 'super_admin',
  support_93: 'super_admin',
  support_92: 'super_admin',
  support_91: 'admin',
  support_90: 'admin',
  supervisor: 'admin',
  admin_87: 'admin',
  admin_86: 'admin',
  admin_85: 'admin',
  admin_84: 'admin',
  admin_83: 'admin',
  admin_82: 'admin',
  admin_81: 'admin',
  admin_80: 'admin',
  founder_79: 'admin',
  vip: 'royal_vip',
  silver_vip: 'silver_member',
  participant_10: 'gold_member',
  participant_9: 'gold_member',
  participant_8: 'silver_member',
  participant_7: 'silver_member',
  participant_6: 'silver_member',
  participant_5: 'bronze_member',
  participant_4: 'bronze_member',
  participant_3: 'bronze_member',
  participant_2: 'bronze_member',
  participant_1: 'bronze_member'
};

function isProtectedOwnerAccountKey(targetKey) {
  if (!targetKey) return false;
  if (isProtectedSupremeOwnerKey(targetKey)) return true;
  if (String(targetKey).startsWith('user:')) {
    const uid = Number(String(targetKey).replace('user:', ''));
    const u = Number.isNaN(uid) ? null : store.usersById.get(uid);
    if (u && (isSupremeOwnerEmail(u.email) || u.role === 'site_owner')) return true;
  }
  return false;
}

function purgeOwnerBansAndMutes() {
  for (const [bk, b] of [...store.bansByKey.entries()]) {
    const tKey = String(b?.target_key || bk || '');
    if (isSupremeOwnerEmail(b?.email) || isProtectedOwnerAccountKey(tKey)) {
      store.bansByKey.delete(bk);
      enqueueDelete('banned_users', safeDocId(bk));
      enqueueDelete('bans', safeDocId(bk));
    }
  }
  for (const [mk, m] of [...store.mutesByKey.entries()]) {
    const tKey = String(m?.target_key || '');
    if (isProtectedOwnerAccountKey(tKey)) {
      store.mutesByKey.delete(mk);
      enqueueDelete('muted_users', safeDocId(mk));
      enqueueDelete('mutes', safeDocId(mk));
    }
  }
}

function ensureSupremeOwnersInStore() {
  for (const u of store.usersById.values()) {
    if (isSupremeOwnerEmail(u.email)) {
      enforceSupremeOwnerUser(u);
    } else if (u.role === 'site_owner') {
      u.role = 'co_owner';
      enqueueSet('users', String(u.id), { role: 'co_owner' }, true);
      const senderKey = `user:${u.id}`;
      for (const m of store.messagesById.values()) {
        if (m.sender_key === senderKey && m.sender_role === 'site_owner') {
          m.sender_role = 'co_owner';
          enqueueSet('messages', String(m.doc_id || m.id), { sender_role: 'co_owner' }, true);
        }
      }
    }
  }
  purgeOwnerBansAndMutes();
}

const DEFAULT_RANKS = [
  {
    key: 'site_owner',
    label: 'مالك',
    icon: '👑',
    badge_style: 'crown_royal',
    image_url: '',
    bg_color: '#b91c1c',
    text_color: '#fef3c7',
    power: 15,
    tier_order: 15,
    is_system: 1,
    max_assignable_rank: 15,
    ...makeRankPerms(['*'])
  },
  {
    key: 'co_owner',
    label: 'صاحب موقع',
    icon: '🛡️',
    badge_style: 'gold_eagle',
    image_url: '',
    bg_color: '#dc2626',
    text_color: '#ffffff',
    power: 14,
    tier_order: 14,
    is_system: 1,
    max_assignable_rank: 13,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'ban', 'manage_rooms', 'set_rank', 'stealth',
      'give_coins', 'clear_room', 'access_panel', 'room_owner', 'publish_news',
      'send_links', 'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'general_admin',
    label: 'مدير عام',
    icon: '🎖️',
    badge_style: 'royal_shield',
    image_url: '',
    bg_color: '#9333ea',
    text_color: '#ffffff',
    power: 13,
    tier_order: 13,
    is_system: 1,
    max_assignable_rank: 12,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'ban', 'manage_rooms', 'set_rank',
      'clear_room', 'access_panel', 'room_owner', 'publish_news', 'send_links',
      'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'super_owner',
    label: 'سوبر أونر',
    icon: '⚜️',
    badge_style: 'diamond_medal',
    image_url: '',
    bg_color: '#d97706',
    text_color: '#fffbeb',
    power: 12,
    tier_order: 12,
    is_system: 1,
    max_assignable_rank: 11,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'ban', 'manage_rooms', 'set_rank',
      'clear_room', 'access_panel', 'room_owner', 'send_links',
      'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'owner',
    label: 'أونر',
    icon: '⭐',
    badge_style: 'gold_crown',
    image_url: '',
    bg_color: '#f59e0b',
    text_color: '#1f1300',
    power: 11,
    tier_order: 11,
    is_system: 1,
    max_assignable_rank: 10,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'ban', 'manage_rooms', 'set_rank',
      'clear_room', 'access_panel', 'room_owner', 'send_links',
      'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'super_admin',
    label: 'سوبر أدمن',
    icon: '🛡️',
    badge_style: 'silver_shield',
    image_url: '',
    bg_color: '#2563eb',
    text_color: '#ffffff',
    power: 10,
    tier_order: 10,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'ban', 'clear_room', 'access_panel', 'send_links',
      'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'admin',
    label: 'أدمن',
    icon: '🔰',
    badge_style: 'royal_shield',
    image_url: '',
    bg_color: '#0284c7',
    text_color: '#ffffff',
    power: 9,
    tier_order: 9,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms([
      'pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune',
      'delete_msg', 'mute', 'kick', 'clear_room', 'access_panel',
      'change_name', 'profile_music', 'paste_text'
    ])
  },
  {
    key: 'premium',
    label: 'بريميوم',
    icon: '💎',
    badge_style: 'diamond_gem',
    image_url: '',
    bg_color: '#7c3aed',
    text_color: '#ffffff',
    power: 8,
    tier_order: 8,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune', 'send_links', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'royal_vip',
    label: 'VIP',
    icon: '🏆',
    badge_style: 'vip_wings',
    image_url: '',
    bg_color: '#eab308',
    text_color: '#1c1917',
    power: 7,
    tier_order: 7,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'immune', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'royal_member',
    label: 'عضو ملكي',
    icon: '👑',
    badge_style: 'silver_crown',
    image_url: '',
    bg_color: '#db2777',
    text_color: '#ffffff',
    power: 6,
    tier_order: 6,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'gold_member',
    label: 'عضو ذهبي',
    icon: '🥇',
    badge_style: 'gold_star',
    image_url: '',
    bg_color: '#ca8a04',
    text_color: '#ffffff',
    power: 5,
    tier_order: 5,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'silver_member',
    label: 'عضو فضي',
    icon: '🥈',
    badge_style: 'silver_wing',
    image_url: '',
    bg_color: '#64748b',
    text_color: '#ffffff',
    power: 4,
    tier_order: 4,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'bronze_member',
    label: 'عضو برونزي',
    icon: '🥉',
    badge_style: 'gold_star',
    image_url: '',
    bg_color: '#b45309',
    text_color: '#ffffff',
    power: 3,
    tier_order: 3,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'member',
    label: 'عضو',
    icon: '',
    badge_style: 'royal_shield',
    image_url: '',
    bg_color: '#0f766e',
    text_color: '#ffffff',
    power: 2,
    tier_order: 2,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms(['pm', 'chat_media', 'mic', 'youtube', 'wall', 'gifts', 'use_addons', 'change_name', 'profile_music', 'paste_text'])
  },
  {
    key: 'guest',
    label: 'زائر',
    icon: '👤',
    badge_style: 'neon_badge',
    image_url: '',
    bg_color: '#475569',
    text_color: '#ffffff',
    power: 1,
    tier_order: 1,
    is_system: 1,
    max_assignable_rank: 0,
    ...makeRankPerms([])
  }
];

const DEFAULT_RADIO_STATIONS = [
  {
    id: 'arabic_hits',
    name: 'إذاعة الأغاني العربية المباشرة',
    genre: 'طرب وموسيقى عربية',
    streamUrl: 'https://n0e.radiojar.com/8s5u5tpdtwzuv'
  },
  {
    id: 'quran_live',
    name: 'إذاعة القرآن الكريم المباشرة',
    genre: 'تلاوات عطرة على مدار الساعة',
    streamUrl: 'https://n0a.radiojar.com/0tpy1h0kxtzuv'
  },
  {
    id: 'chill_lofi',
    name: 'موسيقى استرخاء ولوفاي',
    genre: 'أجواء هادئة للدردشة',
    streamUrl: 'https://streams.fluxfm.de/Chillhop/mp3-320/audio/'
  },
  {
    id: 'classic_tarab',
    name: 'سهرة الطرب الأصيل والعود',
    genre: 'طرب أصيل',
    streamUrl: 'https://n09.radiojar.com/4wqre23fytzuv'
  }
];

const DEFAULT_SITE_SETTINGS = {
  id: 1,
  site_name: 'شات العرب الاصيل',
  site_description: 'دردشة عربية فورية • مايكات صوتية • رتب وإطارات ملكية',
  site_logo: '',
  iconUpdatedAt: 0,
  welcome_message: '',
  welcome_position: 'chat',
  welcome_text_color: '#fef3c7',
  welcome_bg_color: '#0f2342',
  welcome_font_size: 'medium',
  welcome_border_style: 'gold',
  owner_join_message: '',
  maintenance_mode: 0,
  top_bar_color: '#0f2342',
  bottom_bar_color: '#0f2342',
  button_color: '#1d4ed8',
  font_family: 'Cairo',
  font_size: 14,
  default_msg_font_family: 'Cairo',
  default_msg_font_size: 14,
  default_msg_font_style: 'Normal',
  default_msg_text_color: '',
  chat_emoji_size: 28,
  emoji_catalog_layout: null,
  custom_css: '',
  custom_html: '',
  lock_guest_images: 0,
  block_vpn: 0,
  banned_words: [],
  antiflood_enabled: 1,
  antiflood_max_msgs: 5,
  antiflood_window_sec: 6,
  antiflood_mute_mins: 5,
  banned_word_mute_mins: 10,
  online_boost: 0,
  lucky_box_enabled: 1,
  lucky_box_min: 50,
  lucky_box_max: 500,
  referral_bonus: 200,
  quiz_bot_enabled: 1,
  quiz_bot_room_id: 'competitions',
  quiz_interval_value: 25,
  quiz_interval_unit: 'sec',
  quiz_interval_sec: 25,
  quiz_hint_value: 12,
  quiz_hint_unit: 'sec',
  quiz_hint_sec: 12,
  quiz_reward_coins: 100,
  quiz_msg_style: 'royal_gold',
  quiz_card_size: 'medium',
  quiz_custom_questions: [],
  welcome_bot_enabled: 1,
  welcome_bot_mode: 'assistant',
  welcome_bot_name: 'النظام',
  welcome_bot_name_unified_v1: true,
  welcome_bot_avatar: '',
  welcome_bot_greeting: 'أهلاً وسهلاً بك يا [الاسم] في [الغرفة]! نورتنا ويسعدنا تواجدك معنا 🌹',
  welcome_bot_gemini_key: '',
  welcome_bot_color: 'royal_gold',
  virtual_members_list: [
    { id: 'vm_sara', name: 'سارة', avatarUrl: '', role: 'royal_member' },
    { id: 'vm_rashed', name: 'راشد', avatarUrl: '', role: 'vip' },
    { id: 'vm_layan', name: 'ليان', avatarUrl: '', role: 'gold_member' }
  ],
  fx_owner_galaxy_identity: 1,
  fx_glass_bubbles: 1,
  fx_mic_waves: 1,
  fx_cinematic_entrance: 1,
  fx_typing_avatars: 1,
  fx_night_atmosphere: 'off',
  guest_can_chat: 1,
  max_msg_length_guest: 150,
  max_msg_length_member: 400,
  allow_guests: 1,
  allow_register: 1,
  global_chat_mute: 0,
  pm_locked_all: 0,
  min_rank_pm: 'member',
  min_rank_chat_media: 'member',
  min_rank_mic: 'guest',
  min_rank_avatar: 'member',
  min_rank_cover: 'member',
  min_rank_bg_effect: 'member',
  min_rank_music: 'member',
  min_rank_name_style: 'member',
  min_rank_msg_style: 'member',
  feat_mics: 1,
  feat_pm: 1,
  feat_store: 1,
  feat_gifts: 1,
  feat_youtube: 1,
  feat_wall: 1,
  feat_profile_likes: 1,
  feat_profile_rating: 1,
  feat_profile_music: 1,
  feat_profile_friends: 1,
  feat_profile_gifts: 1,
  feat_profile_relations: 1,
  feat_profile_wall: 1,
  feat_profile_visit_notif: 1,
  radio_stations: DEFAULT_RADIO_STATIONS,
  custom_drawer_sections: [],
  custom_profile_fields: [],
  royal_member_ruby_multiplier: 1.2,
  vip_ruby_multiplier: 1.5,
  premium_ruby_multiplier: 2,
  rank_price_royal_member: 250,
  rank_price_royal_vip: 600,
  rank_price_premium: 1200,
  frame_price_overrides: {},
  ad_units: [],
  sound_effects: {
    room_msg: '',
    mention: '',
    pm: '',
    admin_notice: '',
    sanction: '',
    news_wall: '',
    notif: '',
    quiz_win: ''
  },
  sound_default_volume: 8,
  updated_at: new Date().toISOString()
};

const DEFAULT_ROOMS = [
  {
    id: 'general',
    name: 'الغرفة العامة',
    description: 'الغرفة الرئيسية للتعارف والدردشة المباشرة للجميع',
    icon: '💬',
    image_url: '/assets/rooms/general.svg',
    bg_theme: 'classic_light',
    wallpaper_url: '',
    bg_custom: '',
    welcome_message: '',
    room_password: '',
    min_rank_power: 0,
    mics_enabled: 1,
    owner_user_id: null,
    owner_name: '',
    card_bg_color: '',
    card_text_color: '',
    activity_points: 0,
    youtube_video_id: '',
    youtube_title: '',
    youtube_is_playing: 0,
    youtube_updated_at: '',
    created_by: 'system',
    created_at: new Date(1700000000000).toISOString()
  },
  {
    id: 'competitions',
    name: 'غرفة المسابقات',
    description: 'تحديات ثقافية وألغاز ومسابقات تفاعلية ممتعة',
    icon: '🏆',
    image_url: '/assets/rooms/competitions.svg',
    bg_theme: 'sunset_rose',
    wallpaper_url: '',
    bg_custom: '',
    welcome_message: '',
    room_password: '',
    min_rank_power: 0,
    mics_enabled: 1,
    owner_user_id: null,
    owner_name: '',
    card_bg_color: '',
    card_text_color: '',
    activity_points: 0,
    youtube_video_id: '',
    youtube_title: '',
    youtube_is_playing: 0,
    youtube_updated_at: '',
    created_by: 'system',
    created_at: new Date(1700000001000).toISOString()
  },
  {
    id: 'tech-games',
    name: 'التقنية والألعاب',
    description: 'نقاشات البرمجة والتقنية وأحدث الألعاب الإلكترونية',
    icon: '🎮',
    image_url: '/assets/rooms/tech.svg',
    bg_theme: 'sky_breeze',
    wallpaper_url: '',
    bg_custom: '',
    welcome_message: '',
    room_password: '',
    min_rank_power: 0,
    mics_enabled: 1,
    owner_user_id: null,
    owner_name: '',
    card_bg_color: '',
    card_text_color: '',
    activity_points: 0,
    youtube_video_id: '',
    youtube_title: '',
    youtube_is_playing: 0,
    youtube_updated_at: '',
    created_by: 'system',
    created_at: new Date(1700000002000).toISOString()
  }
];

function safeDocId(raw) {
  const s = String(raw || '').trim();
  if (!s) return 'empty';
  return Buffer.from(s, 'utf8').toString('base64url');
}

function nowIso() {
  return new Date().toISOString();
}

function toMs(isoOrSql) {
  if (!isoOrSql) return Date.now();
  if (typeof isoOrSql === 'number') return isoOrSql;
  const s = String(isoOrSql);
  const normalized = s.includes('T') ? s : `${s.replace(' ', 'T')}Z`;
  const t = new Date(normalized).getTime();
  return Number.isNaN(t) ? Date.now() : t;
}

let fsMode = 'client';
let fsAdminDb = null;
let fsClientDb = null;
let sqliteDb = null;
let initialized = false;
let firestoreHydrated = false;
let localFallbackActive = false;
let hasVerifiedLocalBackup = false;
let degradedDefaultsActive = false;
let initPromise = null;
let lastFirestoreError = null;
let lastFirestoreSyncAt = null;
let lastInitError = null;
let initAttemptCount = 0;
let quotaExhaustedUntil = 0;
let quotaExhaustedMessage = null;
const pendingListeners = new Map();
const unsubscribers = [];
const pendingWrites = new Set();
const localEmittedMessageIds = new Set();

const JSON_DATA_DIR = path.join(__dirname, 'data', 'json');
const BACKUP_META_FILE = 'backup_meta.json';
const QUOTA_TRACKER_FILE = 'quota_tracker.json';
const DAILY_READ_QUOTA_LIMIT = 50000;
const QUOTA_RESET_UTC_HOUR = 8; // 08:00 UTC = 11:00 AM Yemen / Makkah (UTC+3)
const MAX_CACHED_MESSAGES = 500;
let quotaTrackerLoaded = false;
let quotaTrackerSaveTimer = null;
const quotaTracker = {
  cycleKey: '',
  reads: 0,
  writes: 0,
  lastReadAt: null,
  lastWriteAt: null,
  updatedAt: null
};
const LEGACY_BUNDLE_META_DOC_ID = 'bundle_meta';
const LEGACY_BUNDLE_DOC_PREFIX = 'bundle_';
let ownerIntroConfigCache = null;
let ownerIntroMediaCache = undefined;
let jsonSnapshotDirty = false;
let jsonSnapshotTimer = null;
let periodicJsonTimer = null;
let jsonWritePromise = null;
let lastJsonSavedAt = null;

function ensureJsonDataDir() {
  fs.mkdirSync(JSON_DATA_DIR, { recursive: true });
}

function writeJsonAtomicSync(filename, dataObj) {
  ensureJsonDataDir();
  const target = path.join(JSON_DATA_DIR, filename);
  const tmp = `${target}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(dataObj, null, 2), 'utf8');
  fs.renameSync(tmp, target);
}

function readJsonFileSafe(filename) {
  try {
    const filePath = path.join(JSON_DATA_DIR, filename);
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, 'utf8');
    if (!raw || !raw.trim()) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildOrganizedJsonBuckets() {
  return {
    'users.json': {
      updatedAt: nowIso(),
      items: Array.from(store.usersById.values())
    },
    'guests.json': {
      updatedAt: nowIso(),
      items: Array.from(store.guestsByKey.values())
    },
    'ranks.json': {
      updatedAt: nowIso(),
      items: Array.from(store.ranksByKey.values())
    },
    'settings.json': {
      updatedAt: nowIso(),
      siteSettings: store.siteSettings,
      customFrames: Array.from(store.customFramesById.values()),
      giftsCatalog: getGiftsCatalog()
    },
    'rooms.json': {
      updatedAt: nowIso(),
      rooms: Array.from(store.roomsById.values()),
      roomStaff: Array.from(store.roomStaffByKey.values()),
      roomBans: Array.from(store.roomBansByKey.values())
    },
    'messages.json': {
      updatedAt: nowIso(),
      items: Array.from(store.messagesById.values())
        .sort(
          (a, b) =>
            (Number(a?.created_at_ms) || 0) - (Number(b?.created_at_ms) || 0) ||
            (Number(a?.id) || 0) - (Number(b?.id) || 0)
        )
        .slice(-MAX_CACHED_MESSAGES)
    },
    'social.json': {
      updatedAt: nowIso(),
      customEmojis: Array.from(store.customEmojisById.values()),
      privateMessages: Array.from(store.privateMessagesById.values()),
      friendships: Array.from(store.friendshipsByKey.values()),
      wallPosts: Array.from(store.wallPostsById.values()),
      news: Array.from(store.newsById.values()),
      gifts: Array.from(store.giftsById.values())
    },
    'moderation.json': {
      updatedAt: nowIso(),
      bans: Array.from(store.bansByKey.values()),
      bannedDevices: Array.from(store.bannedDevicesById.values()),
      mutes: Array.from(store.mutesByKey.values()),
      reports: Array.from(store.reportsById.values()),
      adminLogs: Array.from(store.adminLogsById.values()),
      pmLinkAlerts: Array.from(store.pmLinkAlertsById.values()),
      violationLogs: Array.from(store.violationLogsById.values()),
      notifications: Array.from(store.notificationsById.values())
    },
    'sessions.json': {
      updatedAt: nowIso(),
      items: Array.from(store.sessionsById.values())
    },
    'media.json': {
      updatedAt: nowIso(),
      items: Array.from(store.profileMediaById.values())
    },
    'scheduled_messages.json': {
      updatedAt: nowIso(),
      items: Array.from(store.scheduledMessagesById.values())
    },
    'staff_activity.json': {
      updatedAt: nowIso(),
      items: Array.from(store.staffActivityByKey.values())
    },
    'counters.json': {
      updatedAt: nowIso(),
      counters: { ...store.counters }
    },
    [BACKUP_META_FILE]: {
      source: 'firestore-live',
      savedAt: nowIso(),
      projectId: FIREBASE_PROJECT_ID,
      databaseId: FIRESTORE_DATABASE_ID,
      counts: {
        users: store.usersById.size,
        rooms: store.roomsById.size,
        ranks: store.ranksByKey.size,
        messages: Math.min(store.messagesById.size, MAX_CACHED_MESSAGES),
        sessions: store.sessionsById.size
      }
    }
  };
}

function hasUsableLocalBackup() {
  const meta = readJsonFileSafe(BACKUP_META_FILE);
  if (!meta || meta.source !== 'firestore-live') return false;
  if (String(meta.projectId || '') !== FIREBASE_PROJECT_ID) return false;
  if (String(meta.databaseId || '') !== FIRESTORE_DATABASE_ID) return false;
  const roomsJson = readJsonFileSafe('rooms.json');
  const usersJson = readJsonFileSafe('users.json');
  const hasRooms = Array.isArray(roomsJson?.rooms) && roomsJson.rooms.length > 0;
  const hasUsers = Array.isArray(usersJson?.items) && usersJson.items.length > 0;
  return hasRooms || hasUsers;
}

async function writeAllOrganizedJsonFiles({ force = false } = {}) {
  // Never overwrite a real local backup with degraded empty defaults
  if (!force && !firestoreHydrated && !hasVerifiedLocalBackup) {
    return;
  }
  if (jsonWritePromise) {
    jsonSnapshotDirty = true;
    return jsonWritePromise;
  }
  jsonWritePromise = (async () => {
    try {
      ensureJsonDataDir();
      let pass = 0;
      do {
        jsonSnapshotDirty = false;
        pass += 1;
        const buckets = buildOrganizedJsonBuckets();
        for (const [fname, payload] of Object.entries(buckets)) {
          const target = path.join(JSON_DATA_DIR, fname);
          const tmp = `${target}.${process.pid}.tmp`;
          await fs.promises.writeFile(tmp, JSON.stringify(payload), 'utf8');
          await fs.promises.rename(tmp, target);
        }
        lastJsonSavedAt = nowIso();
        hasVerifiedLocalBackup = true;
      } while (jsonSnapshotDirty && pass < 2);
    } catch (err) {
      console.error('JSON persistence snapshot failed:', err.message);
    } finally {
      jsonWritePromise = null;
      if (jsonSnapshotDirty && (firestoreHydrated || hasVerifiedLocalBackup)) {
        scheduleJsonSnapshot();
      }
    }
  })();
  return jsonWritePromise;
}

function scheduleJsonSnapshot() {
  if (!firestoreHydrated && !hasVerifiedLocalBackup) return;
  jsonSnapshotDirty = true;
  if (jsonSnapshotTimer) return;
  jsonSnapshotTimer = setTimeout(() => {
    jsonSnapshotTimer = null;
    if (jsonSnapshotDirty && (firestoreHydrated || hasVerifiedLocalBackup)) {
      writeAllOrganizedJsonFiles().catch(() => {});
    }
  }, 3000);
  if (typeof jsonSnapshotTimer.unref === 'function') jsonSnapshotTimer.unref();
}

function hydrateMissingStoreFromOrganizedJson({ hasSiteSettings = false } = {}) {
  let hydratedCount = 0;
  const countersJson = readJsonFileSafe('counters.json');
  if (countersJson?.counters && typeof countersJson.counters === 'object') {
    for (const [k, v] of Object.entries(countersJson.counters)) {
      store.counters[k] = Math.max(store.counters[k] || 0, Number(v) || 0);
    }
  }

  const usersJson = readJsonFileSafe('users.json');
  if (Array.isArray(usersJson?.items)) {
    for (const raw of usersJson.items) {
      const u = normalizeUserDoc(raw.id, raw);
      if (u.id && !store.usersById.has(u.id)) {
        store.usersById.set(u.id, u);
        store.counters.users = Math.max(store.counters.users, u.id);
        hydratedCount += 1;
      }
    }
  }

  const guestsJson = readJsonFileSafe('guests.json');
  if (Array.isArray(guestsJson?.items)) {
    for (const raw of guestsJson.items) {
      const g = normalizeGuestDoc(raw.key, raw);
      if (g.key && !store.guestsByKey.has(g.key)) {
        store.guestsByKey.set(g.key, g);
      }
    }
  }

  const ranksJson = readJsonFileSafe('ranks.json');
  if (Array.isArray(ranksJson?.items)) {
    for (const raw of ranksJson.items) {
      if (raw?.key && !Object.prototype.hasOwnProperty.call(LEGACY_ROLE_MIGRATION_MAP, raw.key) && !store.ranksByKey.has(raw.key)) {
        const rk = normalizeRankDoc(raw.key, raw);
        store.ranksByKey.set(rk.key, rk);
        hydratedCount += 1;
      }
    }
  }

  const settingsJson = readJsonFileSafe('settings.json');
  if (settingsJson?.siteSettings && !hasSiteSettings) {
    store.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...settingsJson.siteSettings, id: 1 };
  }
  if (Array.isArray(settingsJson?.customFrames) && store.customFramesById.size === 0) {
    for (const cf of settingsJson.customFrames) {
      const norm = normalizeCustomFrameDoc(cf?.id, cf);
      if (norm) store.customFramesById.set(norm.id, norm);
    }
  }
  if (Array.isArray(settingsJson?.giftsCatalog) && store.giftsCatalogById.size === 0) {
    settingsJson.giftsCatalog.forEach((gf, idx) => {
      const norm = normalizeGiftCatalogDoc(gf?.id, gf, idx);
      if (norm) store.giftsCatalogById.set(norm.id, norm);
    });
  }

  const roomsJson = readJsonFileSafe('rooms.json');
  if (Array.isArray(roomsJson?.rooms)) {
    for (const raw of roomsJson.rooms) {
      const rm = normalizeRoomDoc(raw.id, raw);
      if (rm.id && !store.roomsById.has(rm.id)) {
        store.roomsById.set(rm.id, rm);
        hydratedCount += 1;
      }
    }
  }
  if (Array.isArray(roomsJson?.roomStaff)) {
    for (const st of roomsJson.roomStaff) {
      if (st?.room_id && st?.user_id) {
        const sk = `${st.room_id}:${st.user_id}`;
        if (!store.roomStaffByKey.has(sk)) store.roomStaffByKey.set(sk, st);
      }
    }
  }
  if (Array.isArray(roomsJson?.roomBans)) {
    for (const rb of roomsJson.roomBans) {
      if (rb?.room_id && rb?.target_key) {
        const rbk = `${rb.room_id}::${rb.target_key}`;
        if (!store.roomBansByKey.has(rbk)) store.roomBansByKey.set(rbk, rb);
      }
    }
  }

  const messagesJson = readJsonFileSafe('messages.json');
  if (Array.isArray(messagesJson?.items)) {
    for (const raw of messagesJson.items) {
      const msg = normalizeMessageDoc(raw.doc_id || raw.id, raw);
      if (msg.id && !store.messagesById.has(String(msg.id))) {
        store.messagesById.set(String(msg.id), msg);
        if (typeof msg.id === 'number') store.counters.messages = Math.max(store.counters.messages, msg.id);
      }
    }
  }

  const socialJson = readJsonFileSafe('social.json');
  if (socialJson) {
    for (const e of socialJson.customEmojis || []) {
      if (e?.id && !store.customEmojisById.has(Number(e.id))) {
        store.customEmojisById.set(Number(e.id), e);
        store.counters.custom_emojis = Math.max(store.counters.custom_emojis, Number(e.id));
      }
    }
    for (const pm of socialJson.privateMessages || []) {
      if (pm?.id && !store.privateMessagesById.has(Number(pm.id))) {
        store.privateMessagesById.set(Number(pm.id), pm);
        store.counters.private_messages = Math.max(store.counters.private_messages, Number(pm.id));
      }
    }
    for (const fr of socialJson.friendships || []) {
      if (fr?.user_key && fr?.friend_key) {
        const fk = `${fr.user_key}::${fr.friend_key}`;
        if (!store.friendshipsByKey.has(fk)) store.friendshipsByKey.set(fk, fr);
      }
    }
    for (const wp of socialJson.wallPosts || []) {
      if (wp?.id && !store.wallPostsById.has(Number(wp.id))) {
        store.wallPostsById.set(Number(wp.id), wp);
        store.counters.wall_posts = Math.max(store.counters.wall_posts, Number(wp.id));
      }
    }
    for (const n of socialJson.news || []) {
      if (n?.id && !store.newsById.has(Number(n.id))) {
        store.newsById.set(Number(n.id), n);
        store.counters.news = Math.max(store.counters.news, Number(n.id));
      }
    }
    for (const g of socialJson.gifts || []) {
      if (g?.id && !store.giftsById.has(Number(g.id))) {
        store.giftsById.set(Number(g.id), g);
        store.counters.gifts = Math.max(store.counters.gifts, Number(g.id));
      }
    }
  }

  const modJson = readJsonFileSafe('moderation.json');
  if (modJson) {
    for (const b of modJson.bans || []) {
      if (b?.target_key && !store.bansByKey.has(b.target_key)) store.bansByKey.set(b.target_key, b);
    }
    for (const bd of modJson.bannedDevices || []) {
      const did = String(bd?.id || '').trim();
      if (did && !store.bannedDevicesById.has(did) && !isProtectedSupremeOwnerDevice(bd?.device_id, bd?.fingerprint)) {
        store.bannedDevicesById.set(did, bd);
      }
    }
    const nowTs = Date.now();
    for (const m of modJson.mutes || []) {
      if (m?.target_key && Number(m.expires_at) > nowTs) {
        const mk = `${m.target_key}::${m.room_id || '*'}`;
        if (!store.mutesByKey.has(mk)) store.mutesByKey.set(mk, m);
      }
    }
    for (const r of modJson.reports || []) {
      if (r?.id && !store.reportsById.has(Number(r.id))) store.reportsById.set(Number(r.id), r);
    }
    for (const lg of modJson.adminLogs || []) {
      if (lg?.id && !store.adminLogsById.has(Number(lg.id))) store.adminLogsById.set(Number(lg.id), lg);
    }
    for (const al of modJson.pmLinkAlerts || []) {
      if (al?.id && !store.pmLinkAlertsById.has(Number(al.id))) store.pmLinkAlertsById.set(Number(al.id), al);
    }
    for (const vl of modJson.violationLogs || []) {
      if (vl?.id && !store.violationLogsById.has(Number(vl.id))) {
        store.violationLogsById.set(Number(vl.id), vl);
        store.counters.violation_logs = Math.max(store.counters.violation_logs || 0, Number(vl.id));
      }
    }
    for (const nt of modJson.notifications || []) {
      if (nt?.id && !store.notificationsById.has(Number(nt.id))) store.notificationsById.set(Number(nt.id), nt);
    }
  }

  const sessionsJson = readJsonFileSafe('sessions.json');
  if (Array.isArray(sessionsJson?.items)) {
    const nowTs = Date.now();
    for (const raw of sessionsJson.items) {
      const sess = normalizeSessionDoc(raw.id, raw);
      if (sess.id && !store.sessionsById.has(sess.id) && (!sess.expires_at || sess.expires_at > nowTs)) {
        store.sessionsById.set(sess.id, sess);
      }
    }
  }

  const mediaJson = readJsonFileSafe('media.json');
  if (Array.isArray(mediaJson?.items)) {
    for (const m of mediaJson.items) {
      if (m?.id && m?.dataBase64 && !store.profileMediaById.has(String(m.id))) {
        store.profileMediaById.set(String(m.id), m);
      }
    }
  }

  const schedJson = readJsonFileSafe('scheduled_messages.json');
  if (Array.isArray(schedJson?.items)) {
    for (const raw of schedJson.items) {
      const item = normalizeScheduledMessageDoc(raw?.id, raw);
      if (item.id && !store.scheduledMessagesById.has(item.id)) {
        store.scheduledMessagesById.set(item.id, item);
      }
    }
  }

  const staffActJson = readJsonFileSafe('staff_activity.json');
  if (Array.isArray(staffActJson?.items)) {
    for (const raw of staffActJson.items) {
      const act = normalizeStaffActivityDoc(raw?.user_key || raw?.key, raw);
      if (act.user_key && !store.staffActivityByKey.has(act.user_key)) {
        store.staffActivityByKey.set(act.user_key, act);
      }
    }
  }
  return hydratedCount;
}

function trackWrite(promise) {
  pendingWrites.add(promise);
  promise.finally(() => pendingWrites.delete(promise));
  return promise;
}

async function flushWrites({ waitJson = false, maxWaitMs = 1500 } = {}) {
  const deadline = Date.now() + Math.max(200, Number(maxWaitMs) || 1500);
  while (pendingWrites.size > 0) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;
    await withTimeout(Promise.allSettled([...pendingWrites]), remaining, null);
    if (Date.now() >= deadline) break;
  }
  if (waitJson) {
    if (jsonSnapshotTimer) {
      clearTimeout(jsonSnapshotTimer);
      jsonSnapshotTimer = null;
    }
    if (jsonSnapshotDirty || !lastJsonSavedAt) {
      await writeAllOrganizedJsonFiles();
    }
  } else if (jsonSnapshotDirty && initialized && !jsonSnapshotTimer) {
    scheduleJsonSnapshot();
  }
}

function createSqliteFallbackDriver() {
  const { DatabaseSync } = require('node:sqlite');
  const dataDir = path.join(__dirname, 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  sqliteDb = new DatabaseSync(path.join(dataDir, 'chat.db'));
  sqliteDb.exec(`
    CREATE TABLE IF NOT EXISTS kv_docs (
      col TEXT NOT NULL,
      doc_id TEXT NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (col, doc_id)
    )
  `);
  fsMode = 'sqlite';
}

function isQuotaExhaustedError(err) {
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code === '8' ||
    code.includes('resource-exhausted') ||
    code.includes('quota') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota limit exceeded') ||
    msg.includes('quota exceeded') ||
    msg.includes('free daily read units') ||
    msg.includes('429')
  );
}

function getQuotaCycleKey(nowMs = Date.now()) {
  const shifted = new Date(nowMs - QUOTA_RESET_UTC_HOUR * 3600 * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getNextQuotaResetIso(nowMs = Date.now()) {
  const cur = new Date(nowMs);
  const reset = new Date(
    Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth(), cur.getUTCDate(), QUOTA_RESET_UTC_HOUR, 0, 0, 0)
  );
  if (nowMs >= reset.getTime()) {
    reset.setUTCDate(reset.getUTCDate() + 1);
  }
  return reset.toISOString();
}

function persistQuotaTrackerLocalSoon() {
  if (quotaTrackerSaveTimer) return;
  quotaTrackerSaveTimer = setTimeout(() => {
    quotaTrackerSaveTimer = null;
    try {
      writeJsonAtomicSync(QUOTA_TRACKER_FILE, {
        cycleKey: quotaTracker.cycleKey,
        reads: quotaTracker.reads,
        writes: quotaTracker.writes,
        lastReadAt: quotaTracker.lastReadAt,
        lastWriteAt: quotaTracker.lastWriteAt,
        updatedAt: nowIso()
      });
    } catch {
      // ignore local tracker save error
    }
  }, 1500);
  if (typeof quotaTrackerSaveTimer.unref === 'function') quotaTrackerSaveTimer.unref();
}

function ensureQuotaCycleCurrent(nowMs = Date.now()) {
  const currentCycle = getQuotaCycleKey(nowMs);
  if (!quotaTrackerLoaded) {
    quotaTrackerLoaded = true;
    const saved = readJsonFileSafe(QUOTA_TRACKER_FILE);
    if (saved && saved.cycleKey === currentCycle) {
      quotaTracker.cycleKey = currentCycle;
      quotaTracker.reads = Math.max(0, Number(saved.reads) || 0);
      quotaTracker.writes = Math.max(0, Number(saved.writes) || 0);
      quotaTracker.lastReadAt = saved.lastReadAt || null;
      quotaTracker.lastWriteAt = saved.lastWriteAt || null;
      quotaTracker.updatedAt = saved.updatedAt || null;
      return currentCycle;
    }
  }
  if (quotaTracker.cycleKey !== currentCycle) {
    quotaTracker.cycleKey = currentCycle;
    quotaTracker.reads = 0;
    quotaTracker.writes = 0;
    quotaTracker.lastReadAt = null;
    quotaTracker.lastWriteAt = null;
    quotaTracker.updatedAt = nowIso();
    persistQuotaTrackerLocalSoon();
  }
  return currentCycle;
}

function recordFirestoreReads(count = 1) {
  const delta = Math.max(0, Number(count) || 0);
  if (delta <= 0) return;
  ensureQuotaCycleCurrent();
  quotaTracker.reads += delta;
  const ts = nowIso();
  quotaTracker.lastReadAt = ts;
  quotaTracker.updatedAt = ts;
  persistQuotaTrackerLocalSoon();
}

function recordFirestoreWrites(count = 1) {
  const delta = Math.max(0, Number(count) || 0);
  if (delta <= 0) return;
  ensureQuotaCycleCurrent();
  quotaTracker.writes += delta;
  const ts = nowIso();
  quotaTracker.lastWriteAt = ts;
  quotaTracker.updatedAt = ts;
  persistQuotaTrackerLocalSoon();
}

function getDbStats() {
  ensureQuotaCycleCurrent();
  const quotaExhausted = isQuotaCooldownActive();
  const reads = Math.max(0, Number(quotaTracker.reads) || 0);
  const writes = Math.max(0, Number(quotaTracker.writes) || 0);
  const dailyLimit = DAILY_READ_QUOTA_LIMIT;
  const usagePercent = Math.min(100, Number(((reads / dailyLimit) * 100).toFixed(2)));
  const remainingReads = Math.max(0, dailyLimit - reads);
  const remainingPercent = Math.max(0, Number((100 - usagePercent).toFixed(2)));
  const highUsage = !quotaExhausted && usagePercent >= 75;
  const status = quotaExhausted
    ? 'quotaExhausted'
    : highUsage
      ? 'highUsage'
      : firestoreHydrated
        ? 'connected'
        : 'degraded';
  return {
    status,
    connected: firestoreHydrated && !quotaExhausted,
    quotaExhausted,
    highUsage,
    readsToday: reads,
    writesToday: writes,
    dailyLimit,
    usagePercent,
    remainingReads,
    remainingPercent,
    cycleKey: quotaTracker.cycleKey,
    resetAtUtc: getNextQuotaResetIso(),
    resetLabel: '11:00 صباحاً بتوقيت اليمن ومكة المكرمة (08:00 UTC)',
    lastReadAt: quotaTracker.lastReadAt,
    lastWriteAt: quotaTracker.lastWriteAt,
    quotaCooldownUntil: quotaExhausted ? new Date(quotaExhaustedUntil).toISOString() : null,
    bundleModeActive: false,
    lastBundleSavedAt: null,
    bundleChunkCounts: {},
    zeroReadRuntime: firestoreHydrated && !quotaExhausted,
    isHydrated: firestoreHydrated,
    lastSyncAt: lastFirestoreSyncAt,
    lastError: lastFirestoreError,
    checkedAt: nowIso()
  };
}

function isQuotaCooldownActive() {
  return quotaExhaustedUntil > Date.now();
}

function markQuotaExhausted(err, context = '') {
  const msg = String(err?.message || err || 'RESOURCE_EXHAUSTED');
  quotaExhaustedUntil = Date.now() + QUOTA_COOLDOWN_MS;
  quotaExhaustedMessage = context ? `${context}: ${msg}` : msg;
  lastFirestoreError = quotaExhaustedMessage;
}

function cleanupPendingListeners() {
  for (const entry of pendingListeners.values()) {
    try {
      if (typeof entry.unsub === 'function') entry.unsub();
    } catch {
      // ignore
    }
  }
  pendingListeners.clear();
}

function isNonRetryableFirestoreError(err) {
  if (isQuotaExhaustedError(err)) return true;
  const code = String(err?.code || '').toLowerCase();
  const msg = String(err?.message || '').toLowerCase();
  return (
    code.includes('permission-denied') ||
    code.includes('unauthenticated') ||
    code.includes('invalid-argument') ||
    msg.includes('permission_denied') ||
    msg.includes('missing or insufficient permissions')
  );
}

function createFirestoreDriver() {
  const saJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const gacPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;

  if (saJson || (gacPath && fs.existsSync(gacPath))) {
    try {
      const adminApp = require('firebase-admin/app');
      const adminFs = require('firebase-admin/firestore');
      let app;
      if (adminApp.getApps().length > 0) {
        app = adminApp.getApps()[0];
      } else if (saJson) {
        app = adminApp.initializeApp({
          credential: adminApp.cert(JSON.parse(saJson))
        });
      } else {
        app = adminApp.initializeApp({
          credential: adminApp.applicationDefault()
        });
      }
      fsAdminDb = adminFs.getFirestore(app, FIRESTORE_DATABASE_ID);
      fsMode = 'admin';
      return;
    } catch (err) {
      console.warn('Admin SDK fallback to Firebase Web/Node SDK:', err.message);
    }
  }

  if (!FIREBASE_WEB_CONFIG?.apiKey || !FIREBASE_PROJECT_ID || !FIRESTORE_DATABASE_ID) {
    throw new Error('Firebase Firestore configuration is incomplete.');
  }

  const clientApp = getApps().length > 0 ? getApps()[0] : initializeApp(FIREBASE_WEB_CONFIG);
  if (!fsClientDb) {
    fsClientDb = initializeFirestore(
      clientApp,
      { experimentalForceLongPolling: true },
      FIRESTORE_DATABASE_ID
    );
  }
  fsMode = 'client';
}

async function fsGetAll(colName, { fromServer = false } = {}) {
  if (isQuotaCooldownActive()) {
    const e = new Error(quotaExhaustedMessage || 'Firestore daily quota exhausted (cooldown active)');
    e.code = 'resource-exhausted';
    throw e;
  }
  if (fsMode === 'admin') {
    try {
      const snap = await fsAdminDb.collection(colName).get();
      recordFirestoreReads(Math.max(1, snap.docs.length));
      lastFirestoreSyncAt = nowIso();
      if (!lastInitError) lastFirestoreError = null;
      return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    } catch (err) {
      if (isQuotaExhaustedError(err)) markQuotaExhausted(err, colName);
      else lastFirestoreError = `${colName}: ${err?.message || err}`;
      throw err;
    }
  }
  const colRef = collection(fsClientDb, colName);
  if (fromServer) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const snap = await getDocsFromServer(colRef);
        recordFirestoreReads(Math.max(1, snap.docs.length));
        lastFirestoreSyncAt = nowIso();
        if (!lastInitError) lastFirestoreError = null;
        return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
      } catch (err) {
        lastErr = err;
        if (isQuotaExhaustedError(err)) {
          markQuotaExhausted(err, colName);
          throw err;
        }
        if (isNonRetryableFirestoreError(err)) {
          lastFirestoreError = `${colName}: ${err.message}`;
          throw err;
        }
        if (attempt === 1) await new Promise((r) => setTimeout(r, 250));
      }
    }
    try {
      const snap = await getDocs(colRef);
      recordFirestoreReads(Math.max(1, snap.docs.length));
      lastFirestoreSyncAt = nowIso();
      return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    } catch (fallbackErr) {
      if (isQuotaExhaustedError(fallbackErr)) markQuotaExhausted(fallbackErr, colName);
      else lastFirestoreError = `${colName}: ${fallbackErr?.message || lastErr?.message || 'Firestore read failed'}`;
      throw fallbackErr || lastErr;
    }
  }
  try {
    const snap = await getDocs(colRef);
    recordFirestoreReads(Math.max(1, snap.docs.length));
    lastFirestoreSyncAt = nowIso();
    if (!lastInitError) lastFirestoreError = null;
    return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
  } catch (err) {
    if (isQuotaExhaustedError(err)) markQuotaExhausted(err, colName);
    else lastFirestoreError = `${colName}: ${err?.message || err}`;
    throw err;
  }
}

function getMessageTimestampMs(m) {
  const rawMs = Number(m?.created_at_ms);
  if (Number.isFinite(rawMs) && rawMs > 0) return rawMs;
  return toMs(m?.created_at) || 0;
}

async function fsGetLimited(colName, { orderField = '', fallbackOrderField = '', maxDocs = 300, direction = 'desc' } = {}) {
  if (isQuotaCooldownActive()) {
    const e = new Error(quotaExhaustedMessage || 'Firestore daily quota exhausted (cooldown active)');
    e.code = 'resource-exhausted';
    throw e;
  }
  const cap = Math.max(1, Math.min(1000, Number(maxDocs) || 300));
  const orderFields = [];
  if (orderField) orderFields.push(orderField);
  if (fallbackOrderField && fallbackOrderField !== orderField) orderFields.push(fallbackOrderField);

  if (fsMode === 'admin') {
    for (const field of orderFields) {
      try {
        const snap = await fsAdminDb.collection(colName).orderBy(field, direction).limit(cap).get();
        recordFirestoreReads(Math.max(1, snap.docs.length));
        lastFirestoreSyncAt = nowIso();
        if (!lastInitError) lastFirestoreError = null;
        return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
      } catch (err) {
        if (isQuotaExhaustedError(err)) {
          markQuotaExhausted(err, colName);
          throw err;
        }
        if (isNonRetryableFirestoreError(err)) throw err;
        console.warn(`[fsGetLimited] ${colName} orderBy(${field}, ${direction}) failed, trying fallback:`, err?.message || err);
      }
    }
    if (orderFields.length) {
      console.warn(`[fsGetLimited] ${colName} falling back to unordered limit(${cap})`);
    }
    try {
      const snap = await fsAdminDb.collection(colName).limit(cap).get();
      recordFirestoreReads(Math.max(1, snap.docs.length));
      lastFirestoreSyncAt = nowIso();
      if (!lastInitError) lastFirestoreError = null;
      return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    } catch (err) {
      if (isQuotaExhaustedError(err)) markQuotaExhausted(err, colName);
      else lastFirestoreError = `${colName}: ${err?.message || err}`;
      throw err;
    }
  }
  const colRef = collection(fsClientDb, colName);
  for (const field of orderFields) {
    try {
      const orderedQuery = query(colRef, orderBy(field, direction), limit(cap));
      const snap = await getDocsFromServer(orderedQuery);
      recordFirestoreReads(Math.max(1, snap.docs.length));
      lastFirestoreSyncAt = nowIso();
      if (!lastInitError) lastFirestoreError = null;
      return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
    } catch (err) {
      if (isQuotaExhaustedError(err)) {
        markQuotaExhausted(err, colName);
        throw err;
      }
      if (isNonRetryableFirestoreError(err)) throw err;
      console.warn(`[fsGetLimited] ${colName} orderBy(${field}, ${direction}) failed, trying fallback:`, err?.message || err);
    }
  }
  if (orderFields.length) {
    console.warn(`[fsGetLimited] ${colName} falling back to unordered limit(${cap})`);
  }
  try {
    const cappedQuery = query(colRef, limit(cap));
    const snap = await getDocsFromServer(cappedQuery);
    recordFirestoreReads(Math.max(1, snap.docs.length));
    lastFirestoreSyncAt = nowIso();
    if (!lastInitError) lastFirestoreError = null;
    return snap.docs.map((d) => ({ id: d.id, data: d.data() }));
  } catch (err) {
    if (isQuotaExhaustedError(err)) markQuotaExhausted(err, colName);
    else lastFirestoreError = `${colName}: ${err?.message || err}`;
    throw err;
  }
}

async function fsGetDoc(colName, docId, { fromServer = false, bypassQuotaCooldown = false } = {}) {
  if (!bypassQuotaCooldown && isQuotaCooldownActive()) {
    const e = new Error(quotaExhaustedMessage || 'Firestore daily quota exhausted (cooldown active)');
    e.code = 'resource-exhausted';
    throw e;
  }
  if (fsMode === 'admin') {
    try {
      const snap = await fsAdminDb.collection(colName).doc(String(docId)).get();
      recordFirestoreReads(1);
      lastFirestoreSyncAt = nowIso();
      quotaExhaustedUntil = 0;
      quotaExhaustedMessage = null;
      if (!lastInitError) lastFirestoreError = null;
      return snap.exists ? snap.data() : null;
    } catch (err) {
      if (isQuotaExhaustedError(err)) markQuotaExhausted(err, `${colName}/${docId}`);
      else lastFirestoreError = `${colName}/${docId}: ${err?.message || err}`;
      throw err;
    }
  }
  const docRef = doc(collection(fsClientDb, colName), String(docId));
  if (fromServer) {
    let lastErr = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        const snap = await getDocFromServer(docRef);
        recordFirestoreReads(1);
        lastFirestoreSyncAt = nowIso();
        quotaExhaustedUntil = 0;
        quotaExhaustedMessage = null;
        if (!lastInitError) lastFirestoreError = null;
        return snap.exists() ? snap.data() : null;
      } catch (err) {
        lastErr = err;
        if (isQuotaExhaustedError(err)) {
          markQuotaExhausted(err, `${colName}/${docId}`);
          throw err;
        }
        if (isNonRetryableFirestoreError(err)) {
          lastFirestoreError = `${colName}/${docId}: ${err.message}`;
          throw err;
        }
        if (attempt === 1) await new Promise((r) => setTimeout(r, 200));
      }
    }
    try {
      const snap = await getDoc(docRef);
      recordFirestoreReads(1);
      lastFirestoreSyncAt = nowIso();
      return snap.exists() ? snap.data() : null;
    } catch (fallbackErr) {
      if (isQuotaExhaustedError(fallbackErr)) markQuotaExhausted(fallbackErr, `${colName}/${docId}`);
      else lastFirestoreError = `${colName}/${docId}: ${fallbackErr?.message || lastErr?.message || 'Firestore read failed'}`;
      throw fallbackErr || lastErr;
    }
  }
  try {
    const snap = await getDoc(docRef);
    recordFirestoreReads(1);
    lastFirestoreSyncAt = nowIso();
    quotaExhaustedUntil = 0;
    quotaExhaustedMessage = null;
    if (!lastInitError) lastFirestoreError = null;
    return snap.exists() ? snap.data() : null;
  } catch (err) {
    if (isQuotaExhaustedError(err)) markQuotaExhausted(err, `${colName}/${docId}`);
    else lastFirestoreError = `${colName}/${docId}: ${err?.message || err}`;
    throw err;
  }
}

async function fsSetDoc(colName, docId, data, merge = false) {
  const cleanData = JSON.parse(JSON.stringify(data));
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      if (fsMode === 'admin') {
        await fsAdminDb.collection(colName).doc(String(docId)).set(cleanData, { merge });
      } else {
        await setDoc(doc(collection(fsClientDb, colName), String(docId)), cleanData, { merge });
      }
      recordFirestoreWrites(1);
      lastFirestoreSyncAt = nowIso();
      // Preserve init/quota read errors so /api/health does not mask a failed read bootstrap
      if (!lastInitError && !isQuotaCooldownActive()) lastFirestoreError = null;
      return;
    } catch (err) {
      if (isQuotaExhaustedError(err)) {
        markQuotaExhausted(err, `set ${colName}/${docId}`);
        throw err;
      }
      if (isNonRetryableFirestoreError(err) || attempt === 3) {
        lastFirestoreError = `${colName}/${docId}: ${err?.message || err}`;
        console.error(`Firestore setDoc failed [${colName}/${docId}]:`, err?.message || err);
        throw err;
      }
      await new Promise((r) => setTimeout(r, attempt * 250));
    }
  }
}

async function fsDeleteDoc(colName, docId) {
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      if (fsMode === 'admin') {
        await fsAdminDb.collection(colName).doc(String(docId)).delete();
      } else {
        await deleteDoc(doc(collection(fsClientDb, colName), String(docId)));
      }
      recordFirestoreWrites(1);
      lastFirestoreSyncAt = nowIso();
      return;
    } catch (err) {
      if (isQuotaExhaustedError(err)) {
        markQuotaExhausted(err, `delete ${colName}/${docId}`);
        throw err;
      }
      if (isNonRetryableFirestoreError(err) || attempt === 3) {
        lastFirestoreError = `${colName}/${docId} delete: ${err?.message || err}`;
        console.error(`Firestore deleteDoc failed [${colName}/${docId}]:`, err?.message || err);
        throw err;
      }
      await new Promise((r) => setTimeout(r, attempt * 250));
    }
  }
}

async function fsBatchSet(colName, entries) {
  if (!entries || entries.length === 0) return;
  if (fsMode === 'sqlite') {
    for (const { docId, data, merge } of entries) {
      await fsSetDoc(colName, docId, data, merge);
    }
    return;
  }
  for (let i = 0; i < entries.length; i += 400) {
    const chunk = entries.slice(i, i + 400);
    if (fsMode === 'admin') {
      const batch = fsAdminDb.batch();
      for (const { docId, data, merge } of chunk) {
        batch.set(fsAdminDb.collection(colName).doc(String(docId)), JSON.parse(JSON.stringify(data)), {
          merge: Boolean(merge)
        });
      }
      await batch.commit();
    } else {
      const batch = writeBatch(fsClientDb);
      const colRef = collection(fsClientDb, colName);
      for (const { docId, data, merge } of chunk) {
        batch.set(doc(colRef, String(docId)), JSON.parse(JSON.stringify(data)), {
          merge: Boolean(merge)
        });
      }
      await batch.commit();
    }
    recordFirestoreWrites(chunk.length);
  }
}

async function fsBatchDelete(colName, docIds) {
  if (!docIds || docIds.length === 0) return;
  if (fsMode === 'sqlite') {
    for (const id of docIds) {
      await fsDeleteDoc(colName, id);
    }
    return;
  }
  for (let i = 0; i < docIds.length; i += 400) {
    const chunk = docIds.slice(i, i + 400);
    if (fsMode === 'admin') {
      const batch = fsAdminDb.batch();
      for (const id of chunk) {
        batch.delete(fsAdminDb.collection(colName).doc(String(id)));
      }
      await batch.commit();
    } else {
      const batch = writeBatch(fsClientDb);
      const colRef = collection(fsClientDb, colName);
      for (const id of chunk) {
        batch.delete(doc(colRef, String(id)));
      }
      await batch.commit();
    }
    recordFirestoreWrites(chunk.length);
  }
}

function fetchInitialViaListener(colName) {
  if (fsMode === 'sqlite') return Promise.resolve([]);
  if (isQuotaCooldownActive()) {
    const e = new Error(quotaExhaustedMessage || 'Firestore daily quota exhausted (cooldown active)');
    e.code = 'resource-exhausted';
    return Promise.reject(e);
  }
  const existing = pendingListeners.get(colName);
  if (existing) {
    try {
      if (typeof existing.unsub === 'function') existing.unsub();
    } catch {
      // ignore
    }
    pendingListeners.delete(colName);
  }
  return new Promise((resolve, reject) => {
    let resolved = false;
    const entry = { unsub: null, queue: [], onChanges: null };
    pendingListeners.set(colName, entry);

    const handleSnapshot = (snapshot) => {
      try {
        lastFirestoreSyncAt = nowIso();
        if (!resolved) {
          resolved = true;
          const docs = snapshot.docs.map((d) => ({ id: d.id, data: d.data() }));
          resolve(docs);
          return;
        }
        const changes = snapshot.docChanges().map((ch) => ({
          type: ch.type,
          id: ch.doc.id,
          data: ch.doc.data()
        }));
        if (!changes.length) return;
        if (typeof entry.onChanges === 'function') {
          entry.onChanges(changes);
        } else {
          entry.queue.push(changes);
        }
      } catch (err) {
        console.error(`Firestore snapshot processing error [${colName}]:`, err?.message || err);
        if (!resolved) {
          resolved = true;
          reject(err);
        }
      }
    };

    const handleError = (err) => {
      if (isQuotaExhaustedError(err)) {
        markQuotaExhausted(err, colName);
      } else {
        lastFirestoreError = `${colName}: ${err?.message || err}`;
      }
      console.error(`Firestore onSnapshot error [${colName}]:`, err?.message || err);
      if (!resolved) {
        resolved = true;
        try {
          if (typeof entry.unsub === 'function') entry.unsub();
        } catch {
          // ignore
        }
        pendingListeners.delete(colName);
        reject(err);
      }
    };

    try {
      if (fsMode === 'admin') {
        entry.unsub = fsAdminDb.collection(colName).onSnapshot(handleSnapshot, handleError);
      } else {
        entry.unsub = onSnapshot(collection(fsClientDb, colName), handleSnapshot, handleError);
      }
    } catch (err) {
      pendingListeners.delete(colName);
      if (isQuotaExhaustedError(err)) markQuotaExhausted(err, colName);
      if (!resolved) {
        resolved = true;
        reject(err);
      }
    }
  });
}

function fsListen(colName, onChanges) {
  if (fsMode === 'sqlite') return () => {};
  const pending = pendingListeners.get(colName);
  if (pending) {
    pendingListeners.delete(colName);
    pending.onChanges = onChanges;
    if (pending.queue.length > 0) {
      const queued = pending.queue.splice(0, pending.queue.length);
      for (const changes of queued) {
        try {
          onChanges(changes);
        } catch (err) {
          console.error(`Firestore queued snapshot error [${colName}]:`, err?.message || err);
        }
      }
    }
    return pending.unsub || (() => {});
  }
  const handleSnapshot = (snapshot) => {
    try {
      const changes = snapshot.docChanges().map((ch) => ({
        type: ch.type,
        id: ch.doc.id,
        data: ch.doc.data()
      }));
      onChanges(changes);
    } catch (err) {
      console.error(`Firestore snapshot processing error [${colName}]:`, err?.message || err);
    }
  };
  const handleError = (err) => {
    if (isQuotaExhaustedError(err)) {
      markQuotaExhausted(err, colName);
    } else {
      lastFirestoreError = `${colName}: ${err?.message || err}`;
    }
    console.error(`Firestore onSnapshot error [${colName}]:`, err.message);
  };
  try {
    if (fsMode === 'admin') {
      return fsAdminDb.collection(colName).onSnapshot(handleSnapshot, handleError);
    }
    return onSnapshot(collection(fsClientDb, colName), handleSnapshot, handleError);
  } catch (err) {
    console.error(`Firestore fsListen attach error [${colName}]:`, err?.message || err);
    return () => {};
  }
}

async function migrateLegacyBundleDocsToCollections(legacyChunkDocs, legacyBundleDocIds, { hasSiteSettingsDoc = false } = {}) {
  const chunks = Array.isArray(legacyChunkDocs) ? legacyChunkDocs : [];
  const docIdsToClean = Array.from(new Set((Array.isArray(legacyBundleDocIds) ? legacyBundleDocIds : []).filter(Boolean)));
  if (chunks.length === 0 && docIdsToClean.length === 0) {
    return { migrated: false, migratedDocs: 0, cleanedDocs: 0, hasSiteSettingsDoc };
  }

  const parsedEntries = [];
  for (const ch of chunks) {
    const rawJson = ch?.data?.payloadJson;
    if (typeof rawJson !== 'string' || !rawJson.trim()) continue;
    let arr;
    try {
      arr = JSON.parse(rawJson);
    } catch {
      console.warn(`[LegacyBundleMigration] Skipping unparseable chunk: ${ch?.id || 'unknown'}`);
      continue;
    }
    if (!Array.isArray(arr)) continue;
    const bucket = String(ch?.data?.bucket || '').trim();
    for (const item of arr) {
      if (item && typeof item === 'object') {
        parsedEntries.push({ bucket, item });
      }
    }
  }

  const writeQueues = {
    ranks: new Map(),
    rooms: new Map(),
    room_staff: new Map(),
    custom_frames: new Map(),
    gifts_catalog: new Map(),
    custom_emojis: new Map(),
    scheduled_messages: new Map(),
    users: new Map(),
    guests: new Map(),
    private_messages: new Map(),
    friendships: new Map(),
    wall_posts: new Map(),
    reports: new Map(),
    banned_users: new Map(),
    banned_devices: new Map(),
    muted_users: new Map(),
    notifications: new Map(),
    staff_activity: new Map(),
    user_sessions: new Map(),
    messages: new Map()
  };
  let siteDirty = false;
  let countersDirty = false;
  let sawSiteInBundle = hasSiteSettingsDoc;
  const nowTs = Date.now();

  const bucketOrder = { core: 0, users: 1, social: 2, sessions: 3, messages: 4 };
  parsedEntries.sort((a, b) => (bucketOrder[a.bucket] ?? 9) - (bucketOrder[b.bucket] ?? 9));

  for (const { bucket, item } of parsedEntries) {
    if (bucket === 'users' || (!bucket && !item.t && item.username && item.id)) {
      const u = normalizeUserDoc(item.id, item);
      if (!u?.id) continue;
      const cur = store.usersById.get(u.id);
      if (!cur) {
        if (isSupremeOwnerEmail(u.email)) enforceSupremeOwnerUser(u);
        store.usersById.set(u.id, u);
        store.counters.users = Math.max(store.counters.users, u.id);
        countersDirty = true;
        writeQueues.users.set(String(u.id), { docId: String(u.id), data: u, merge: true });
      } else {
        const bunUpd = Math.max(toMs(u.updated_at), Number(u.last_seen_ms) || 0, toMs(u.last_seen_at));
        const curUpd = Math.max(toMs(cur.updated_at), Number(cur.last_seen_ms) || 0, toMs(cur.last_seen_at));
        if (bunUpd > curUpd) {
          const mergedUser = { ...cur, ...u };
          const curLvl = Math.max(1, Math.floor(Number(cur.chat_level) || 1));
          const bunLvl = Math.max(1, Math.floor(Number(u.chat_level) || 1));
          const mergedChatLvl = Math.max(curLvl, bunLvl);
          const mergedClicks = bunLvl > curLvl
            ? Math.max(0, Math.floor(Number(u.level_clicks) || 0))
            : curLvl > bunLvl
              ? Math.max(0, Math.floor(Number(cur.level_clicks) || 0))
              : Math.max(Math.floor(Number(u.level_clicks) || 0), Math.floor(Number(cur.level_clicks) || 0));
          mergedUser.chat_level = mergedChatLvl;
          mergedUser.level_clicks = mergedClicks;
          mergedUser.levelClicks = mergedClicks;
          mergedUser.chat_level_updated_at = Math.max(Number(cur.chat_level_updated_at) || 0, Number(u.chat_level_updated_at) || 0);
          if (isSupremeOwnerEmail(mergedUser.email)) enforceSupremeOwnerUser(mergedUser);
          store.usersById.set(u.id, mergedUser);
          writeQueues.users.set(String(u.id), { docId: String(u.id), data: mergedUser, merge: true });
        } else if (bunUpd === curUpd) {
          const nextUser = { ...cur };
          let patched = false;
          if ((Number(u.coins) || 0) > (Number(cur.coins) || 0)) {
            nextUser.coins = Number(u.coins) || 0;
            patched = true;
          }
          if ((Number(u.activity_points) || 0) > (Number(cur.activity_points) || 0)) {
            nextUser.activity_points = Number(u.activity_points) || 0;
            patched = true;
          }
          const curLvl = Math.max(1, Math.floor(Number(cur.chat_level) || 1));
          const bunLvl = Math.max(1, Math.floor(Number(u.chat_level) || 1));
          if (bunLvl > curLvl) {
            nextUser.chat_level = bunLvl;
            nextUser.level_clicks = Math.max(0, Math.floor(Number(u.level_clicks) || 0));
            nextUser.levelClicks = nextUser.level_clicks;
            patched = true;
          } else if (bunLvl === curLvl && (Number(u.level_clicks) || 0) > (Number(cur.level_clicks) || 0)) {
            nextUser.level_clicks = Math.max(0, Math.floor(Number(u.level_clicks) || 0));
            nextUser.levelClicks = nextUser.level_clicks;
            patched = true;
          }
          if (!String(cur.avatar_url || '').trim() && String(u.avatar_url || '').trim()) {
            nextUser.avatar_url = u.avatar_url;
            patched = true;
          }
          if (!String(cur.cover_url || '').trim() && String(u.cover_url || '').trim()) {
            nextUser.cover_url = u.cover_url;
            patched = true;
          }
          if (patched) {
            if (isSupremeOwnerEmail(nextUser.email)) enforceSupremeOwnerUser(nextUser);
            store.usersById.set(u.id, nextUser);
            writeQueues.users.set(String(u.id), { docId: String(u.id), data: nextUser, merge: true });
          }
        }
      }
      continue;
    }

    if (bucket === 'sessions') {
      if (!item?.id) continue;
      const sess = normalizeSessionDoc(item.id, item);
      if (!sess.id) continue;
      if (sess.expires_at && Number(sess.expires_at) <= nowTs) continue;
      if (sess.revoked && sess.revoked_at && nowTs - toMs(sess.revoked_at) > 7 * 24 * 60 * 60 * 1000) continue;
      if (!store.sessionsById.has(sess.id)) {
        store.sessionsById.set(sess.id, sess);
        writeQueues.user_sessions.set(sess.id, { docId: sess.id, data: sess, merge: true });
      }
      continue;
    }

    if (bucket === 'messages') {
      const msg = normalizeMessageDoc(item.doc_id || item.id, item);
      if (!msg?.id) continue;
      const key = String(msg.id);
      if (!store.messagesById.has(key)) {
        store.messagesById.set(key, msg);
        if (typeof msg.id === 'number') {
          if (msg.id > (store.counters.messages || 0)) {
            store.counters.messages = msg.id;
            countersDirty = true;
          }
        }
        const docId = String(msg.doc_id || msg.id);
        writeQueues.messages.set(docId, { docId, data: msg, merge: true });
      }
      continue;
    }

    const d = item.d;
    if (!d || typeof d !== 'object') continue;
    switch (item.t) {
      case 'site': {
        const bunSiteTs = Math.max(toMs(d.updated_at), Number(d.iconUpdatedAt) || 0);
        const curSiteTs = Math.max(toMs(store.siteSettings?.updated_at), Number(store.siteSettings?.iconUpdatedAt) || 0);
        if (!sawSiteInBundle || bunSiteTs > curSiteTs) {
          const preservedKey = store.siteSettings?.welcome_bot_gemini_key || '';
          const preservedLogo = String(store.siteSettings?.site_logo || '').trim();
          store.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...store.siteSettings, ...d, id: 1 };
          if (preservedLogo && !String(d.site_logo || '').trim()) {
            store.siteSettings.site_logo = preservedLogo;
          }
          if (preservedKey && !store.siteSettings.welcome_bot_gemini_key) {
            store.siteSettings.welcome_bot_gemini_key = preservedKey;
          }
          const loadedSiteName = String(store.siteSettings.site_name || '').trim();
          if (!loadedSiteName || loadedSiteName === 'شات الغرف المباشر') {
            store.siteSettings.site_name = 'شات العرب الاصيل';
          }
          sawSiteInBundle = true;
          siteDirty = true;
        } else if (!String(store.siteSettings?.site_logo || '').trim() && String(d.site_logo || '').trim()) {
          store.siteSettings.site_logo = String(d.site_logo).trim();
          siteDirty = true;
        }
        break;
      }
      case 'counters': {
        for (const [k, v] of Object.entries(d)) {
          const num = Number(v) || 0;
          if (num > (Number(store.counters[k]) || 0)) {
            store.counters[k] = num;
            countersDirty = true;
          }
        }
        break;
      }
      case 'rank': {
        const rk = normalizeRankDoc(d.key, d);
        if (!rk?.key || Object.prototype.hasOwnProperty.call(LEGACY_ROLE_MIGRATION_MAP, rk.key)) break;
        const cur = store.ranksByKey.get(rk.key);
        if (!cur || toMs(rk.updated_at) > toMs(cur.updated_at)) {
          store.ranksByKey.set(rk.key, rk);
          writeQueues.ranks.set(rk.key, { docId: rk.key, data: rk, merge: true });
        }
        break;
      }
      case 'room': {
        const rm = normalizeRoomDoc(d.id, d);
        if (!rm?.id) break;
        const cur = store.roomsById.get(rm.id);
        if (!cur) {
          store.roomsById.set(rm.id, rm);
          writeQueues.rooms.set(rm.id, { docId: rm.id, data: rm, merge: true });
        } else {
          const bunTs = toMs(rm.updated_at);
          const curTs = toMs(cur.updated_at);
          if (bunTs > curTs) {
            const merged = { ...cur, ...rm };
            store.roomsById.set(rm.id, merged);
            writeQueues.rooms.set(rm.id, { docId: rm.id, data: merged, merge: true });
          } else if (bunTs === curTs) {
            const bunWp = String(rm.wallpaper_url || rm.bg_image_url || rm.background || '').trim();
            const curWp = String(cur.wallpaper_url || cur.bg_image_url || cur.background || '').trim();
            const bunIcon = String(rm.image_url || '').trim();
            const curIcon = String(cur.image_url || '').trim();
            const nextRm = { ...cur };
            let patched = false;
            if (!curWp && bunWp) {
              nextRm.wallpaper_url = bunWp;
              nextRm.bg_image_url = bunWp;
              nextRm.background = bunWp;
              patched = true;
            }
            if ((!curIcon || curIcon === '/assets/rooms/default.svg') && bunIcon && bunIcon !== '/assets/rooms/default.svg') {
              nextRm.image_url = bunIcon;
              nextRm.iconUrl = bunIcon;
              patched = true;
            }
            if (patched) {
              store.roomsById.set(rm.id, nextRm);
              writeQueues.rooms.set(rm.id, { docId: rm.id, data: nextRm, merge: true });
            }
          }
        }
        break;
      }
      case 'room_staff': {
        if (d.room_id && d.user_id) {
          const k = `${d.room_id}:${d.user_id}`;
          if (!store.roomStaffByKey.has(k)) {
            const rec = {
              room_id: String(d.room_id),
              user_id: Number(d.user_id),
              staff_role: String(d.staff_role || 'مشرف غرفة'),
              assigned_by: String(d.assigned_by || ''),
              created_at: String(d.created_at || nowIso())
            };
            store.roomStaffByKey.set(k, rec);
            const docId = safeDocId(k);
            writeQueues.room_staff.set(docId, { docId, data: rec, merge: true });
          }
        }
        break;
      }
      case 'frame': {
        const cf = normalizeCustomFrameDoc(d.id, d);
        if (!cf) break;
        const cur = store.customFramesById.get(cf.id);
        if (!cur || toMs(cf.updatedAt || cf.updated_at) > toMs(cur.updatedAt || cur.updated_at)) {
          store.customFramesById.set(cf.id, cf);
          writeQueues.custom_frames.set(cf.id, { docId: cf.id, data: cf, merge: true });
        }
        break;
      }
      case 'gift_cat': {
        const gf = normalizeGiftCatalogDoc(d.id, d, store.giftsCatalogById.size);
        if (!gf) break;
        const cur = store.giftsCatalogById.get(gf.id);
        if (!cur || toMs(gf.updatedAt || gf.updated_at) > toMs(cur.updatedAt || cur.updated_at)) {
          store.giftsCatalogById.set(gf.id, gf);
          writeQueues.gifts_catalog.set(gf.id, { docId: gf.id, data: gf, merge: true });
        }
        break;
      }
      case 'emoji': {
        const id = Number(d.id);
        if (id && !store.customEmojisById.has(id)) {
          const rec = { ...d, id };
          store.customEmojisById.set(id, rec);
          if (id > (store.counters.custom_emojis || 0)) {
            store.counters.custom_emojis = id;
            countersDirty = true;
          }
          writeQueues.custom_emojis.set(String(id), { docId: String(id), data: rec, merge: true });
        }
        break;
      }
      case 'sched_msg': {
        const sm = normalizeScheduledMessageDoc(d.id, d);
        if (!sm?.id) break;
        const cur = store.scheduledMessagesById.get(sm.id);
        if (!cur || toMs(sm.updatedAt || sm.updated_at) > toMs(cur.updatedAt || cur.updated_at)) {
          store.scheduledMessagesById.set(sm.id, sm);
          writeQueues.scheduled_messages.set(sm.id, { docId: sm.id, data: sm, merge: true });
        }
        break;
      }
      case 'guest': {
        const g = normalizeGuestDoc(d.key, d);
        if (g?.key && !store.guestsByKey.has(g.key)) {
          store.guestsByKey.set(g.key, g);
          const docId = safeDocId(g.key);
          writeQueues.guests.set(docId, { docId, data: g, merge: true });
        }
        break;
      }
      case 'pm': {
        const id = Number(d.id);
        if (id && !store.privateMessagesById.has(id)) {
          const rec = { ...d, id };
          store.privateMessagesById.set(id, rec);
          if (id > (store.counters.private_messages || 0)) {
            store.counters.private_messages = id;
            countersDirty = true;
          }
          writeQueues.private_messages.set(String(id), { docId: String(id), data: rec, merge: true });
        }
        break;
      }
      case 'friend': {
        if (d.user_key && d.friend_key) {
          const k = `${d.user_key}::${d.friend_key}`;
          if (!store.friendshipsByKey.has(k)) {
            store.friendshipsByKey.set(k, d);
            const docId = safeDocId(k);
            writeQueues.friendships.set(docId, { docId, data: d, merge: true });
          }
        }
        break;
      }
      case 'wall': {
        const id = Number(d.id);
        if (id && !store.wallPostsById.has(id)) {
          const rec = { ...d, id };
          store.wallPostsById.set(id, rec);
          if (id > (store.counters.wall_posts || 0)) {
            store.counters.wall_posts = id;
            countersDirty = true;
          }
          writeQueues.wall_posts.set(String(id), { docId: String(id), data: rec, merge: true });
        }
        break;
      }
      case 'news': {
        const nid = Number(d.id);
        if (nid && !store.newsById.has(nid)) {
          const rec = {
            ...d,
            id: nid,
            post_type: 'news',
            liked_by: Array.isArray(d.liked_by) ? d.liked_by.map((x) => String(x || '')).filter(Boolean) : [],
            likes_count: Number(d.likes_count) || 0,
            comments: Array.isArray(d.comments) ? d.comments : []
          };
          store.newsById.set(nid, rec);
          if (nid > (store.counters.news || 0)) {
            store.counters.news = nid;
            countersDirty = true;
          }
          writeQueues.wall_posts.set(`news_${nid}`, { docId: `news_${nid}`, data: rec, merge: true });
        }
        break;
      }
      case 'gift': {
        const gid = Number(d.id);
        if (gid && !store.giftsById.has(gid)) {
          const rec = { ...d, id: gid, post_type: 'gift_tx' };
          store.giftsById.set(gid, rec);
          if (gid > (store.counters.gifts || 0)) {
            store.counters.gifts = gid;
            countersDirty = true;
          }
          writeQueues.wall_posts.set(`gift_${gid}`, { docId: `gift_${gid}`, data: rec, merge: true });
        }
        break;
      }
      case 'room_ban': {
        if (d.room_id && d.target_key && !isProtectedSupremeOwnerKey(d.target_key)) {
          const k = `${d.room_id}::${d.target_key}`;
          if (!store.roomBansByKey.has(k)) {
            const rec = { ...d, log_type: 'room_ban' };
            store.roomBansByKey.set(k, rec);
            const docId = `rban_${safeDocId(k)}`;
            writeQueues.reports.set(docId, { docId, data: rec, merge: true });
          }
        }
        break;
      }
      case 'ban': {
        if (d.target_key && !isSupremeOwnerEmail(d.email) && !isProtectedOwnerAccountKey(d.target_key)) {
          const tk = String(d.target_key);
          if (!store.bansByKey.has(tk)) {
            store.bansByKey.set(tk, d);
            const docId = safeDocId(tk);
            writeQueues.banned_users.set(docId, { docId, data: d, merge: true });
          }
        }
        break;
      }
      case 'banned_device': {
        const did = String(d.id || '').trim();
        if (did && !isProtectedSupremeOwnerDevice(d.device_id || d.device_token, d.fingerprint) && !store.bannedDevicesById.has(did)) {
          const rec = { ...d, id: did };
          store.bannedDevicesById.set(did, rec);
          writeQueues.banned_devices.set(did, { docId: did, data: rec, merge: true });
        }
        break;
      }
      case 'mute': {
        if (d.target_key && Number(d.expires_at) > nowTs) {
          const k = `${d.target_key}::${d.room_id || '*'}`;
          if (!store.mutesByKey.has(k)) {
            store.mutesByKey.set(k, d);
            const docId = safeDocId(k);
            writeQueues.muted_users.set(docId, { docId, data: d, merge: true });
          }
        }
        break;
      }
      case 'report': {
        const id = Number(d.id);
        if (id && !store.reportsById.has(id)) {
          const rec = { ...d, id };
          store.reportsById.set(id, rec);
          if (id > (store.counters.reports || 0)) {
            store.counters.reports = id;
            countersDirty = true;
          }
          writeQueues.reports.set(String(id), { docId: String(id), data: rec, merge: true });
        }
        break;
      }
      case 'admin_log': {
        const lid = Number(d.id);
        if (lid && !store.adminLogsById.has(lid)) {
          const rec = { ...d, id: lid, log_type: 'admin_log' };
          store.adminLogsById.set(lid, rec);
          if (lid > (store.counters.admin_logs || 0)) {
            store.counters.admin_logs = lid;
            countersDirty = true;
          }
          writeQueues.reports.set(`log_${lid}`, { docId: `log_${lid}`, data: rec, merge: true });
        }
        break;
      }
      case 'pm_link': {
        const pid = Number(d.id);
        if (pid && !store.pmLinkAlertsById.has(pid)) {
          const rec = { ...d, id: pid, log_type: 'pm_link_alert' };
          store.pmLinkAlertsById.set(pid, rec);
          if (pid > (store.counters.pm_link_alerts || 0)) {
            store.counters.pm_link_alerts = pid;
            countersDirty = true;
          }
          writeQueues.reports.set(`pml_${pid}`, { docId: `pml_${pid}`, data: rec, merge: true });
        }
        break;
      }
      case 'violation': {
        const vid = Number(d.id);
        if (vid && !store.violationLogsById.has(vid)) {
          const rec = { ...d, id: vid, log_type: 'violation_log' };
          store.violationLogsById.set(vid, rec);
          if (vid > (store.counters.violation_logs || 0)) {
            store.counters.violation_logs = vid;
            countersDirty = true;
          }
          writeQueues.reports.set(`vio_${vid}`, { docId: `vio_${vid}`, data: rec, merge: true });
        }
        break;
      }
      case 'notif': {
        const id = Number(d.id);
        if (id && !store.notificationsById.has(id)) {
          const rec = { ...d, id };
          store.notificationsById.set(id, rec);
          if (id > (store.counters.notifications || 0)) {
            store.counters.notifications = id;
            countersDirty = true;
          }
          writeQueues.notifications.set(String(id), { docId: String(id), data: rec, merge: true });
        }
        break;
      }
      case 'staff_act': {
        const act = normalizeStaffActivityDoc(d.user_key, d);
        if (act?.user_key && !store.staffActivityByKey.has(act.user_key)) {
          store.staffActivityByKey.set(act.user_key, act);
          const docId = safeDocId(act.user_key);
          writeQueues.staff_activity.set(docId, { docId, data: act, merge: true });
        }
        break;
      }
    }
  }

  let allWritesOk = true;
  let migratedDocs = 0;

  const writeCollectionSafe = async (colName, entries) => {
    if (!entries || entries.length === 0) return;
    try {
      await fsBatchSet(colName, entries);
      migratedDocs += entries.length;
    } catch (batchErr) {
      console.warn(`[LegacyBundleMigration] Batch failed for ${colName}, retrying doc-by-doc:`, batchErr?.message || batchErr);
      for (const entry of entries) {
        try {
          await fsSetDoc(colName, entry.docId, entry.data, Boolean(entry.merge));
          migratedDocs += 1;
        } catch (docErr) {
          allWritesOk = false;
          console.error(`[LegacyBundleMigration] Doc write failed ${colName}/${entry.docId}:`, docErr?.message || docErr);
        }
      }
    }
  };

  for (const [colName, map] of Object.entries(writeQueues)) {
    if (map.size > 0) {
      await writeCollectionSafe(colName, Array.from(map.values()));
    }
  }

  if (siteDirty) {
    try {
      await fsSetDoc('settings', 'site', getPublicSiteSettingsForFirestore(store.siteSettings), true);
      migratedDocs += 1;
    } catch (err) {
      allWritesOk = false;
      console.error('[LegacyBundleMigration] Failed saving settings/site:', err?.message || err);
    }
  }

  if (countersDirty) {
    try {
      await fsSetDoc('counters', 'sequences', store.counters, true);
      migratedDocs += 1;
    } catch (err) {
      allWritesOk = false;
      console.error('[LegacyBundleMigration] Failed saving counters/sequences:', err?.message || err);
    }
  }

  let cleanedDocs = 0;
  if (allWritesOk && docIdsToClean.length > 0) {
    try {
      await fsBatchDelete('settings', docIdsToClean);
      cleanedDocs = docIdsToClean.length;
    } catch (err) {
      console.warn('[LegacyBundleMigration] Migration succeeded but cleanup of old bundle docs failed:', err?.message || err);
    }
  } else if (!allWritesOk) {
    console.warn('[LegacyBundleMigration] Kept legacy bundle docs intact because some writes failed; will retry on next boot.');
  }

  return {
    migrated: migratedDocs > 0 || cleanedDocs > 0,
    migratedDocs,
    cleanedDocs,
    hasSiteSettingsDoc: sawSiteInBundle,
    allWritesOk
  };
}

function getRecordTimestampMs(rec) {
  if (!rec || typeof rec !== 'object') return 0;
  const numMs = Number(rec.created_at_ms ?? rec.timestamp ?? rec.updated_at_ms);
  if (Number.isFinite(numMs) && numMs > 0) return numMs;
  return toMs(rec.created_at || rec.updated_at || rec.createdAt || rec.updatedAt || '');
}

function compareNewestFirst(a, b) {
  const diff = getRecordTimestampMs(b) - getRecordTimestampMs(a);
  if (diff !== 0) return diff;
  return (Number(b?.id) || 0) - (Number(a?.id) || 0);
}

function shouldSkipFirestoreWrite() {
  return isQuotaCooldownActive() || !firestoreHydrated;
}

function enqueueSet(colName, docId, data, merge = false) {
  scheduleJsonSnapshot();
  if (shouldSkipFirestoreWrite()) return Promise.resolve();
  return trackWrite(
    fsSetDoc(colName, docId, data, merge).catch((err) => {
      if (!isQuotaExhaustedError(err)) {
        lastFirestoreError = `enqueueSet(${colName}/${docId}): ${err?.message || err}`;
        console.error(`[Firestore enqueueSet error] ${colName}/${docId}:`, err?.message || err);
      }
    })
  );
}

function enqueueDelete(colName, docId) {
  scheduleJsonSnapshot();
  if (shouldSkipFirestoreWrite()) return Promise.resolve();
  return trackWrite(
    fsDeleteDoc(colName, docId).catch((err) => {
      if (!isQuotaExhaustedError(err)) {
        lastFirestoreError = `enqueueDelete(${colName}/${docId}): ${err?.message || err}`;
        console.error(`[Firestore enqueueDelete error] ${colName}/${docId}:`, err?.message || err);
      }
    })
  );
}

function enqueueBatchDelete(colName, docIds) {
  scheduleJsonSnapshot();
  if (shouldSkipFirestoreWrite()) return Promise.resolve();
  return trackWrite(
    fsBatchDelete(colName, docIds).catch((err) => {
      if (!isQuotaExhaustedError(err)) {
        lastFirestoreError = `batchDelete(${colName}): ${err?.message || err}`;
        console.error(`Batch delete error [${colName}]:`, err?.message || err);
      }
    })
  );
}

// ==========================================
// REACTIVE IN-MEMORY CACHE
// ==========================================
const store = {
  usersById: new Map(),
  guestsByKey: new Map(),
  ranksByKey: new Map(),
  siteSettings: { ...DEFAULT_SITE_SETTINGS },
  roomsById: new Map(),
  roomStaffByKey: new Map(),
  roomBansByKey: new Map(),
  messagesById: new Map(),
  mutesByKey: new Map(),
  bansByKey: new Map(),
  bannedDevicesById: new Map(),
  customEmojisById: new Map(),
  customFramesById: new Map(),
  giftsCatalogById: new Map(),
  privateMessagesById: new Map(),
  friendshipsByKey: new Map(),
  wallPostsById: new Map(),
  newsById: new Map(),
  giftsById: new Map(),
  reportsById: new Map(),
  adminLogsById: new Map(),
  pmLinkAlertsById: new Map(),
  violationLogsById: new Map(),
  notificationsById: new Map(),
  profileMediaById: new Map(),
  sessionsById: new Map(),
  scheduledMessagesById: new Map(),
  staffActivityByKey: new Map(),
  counters: {
    users: 0,
    messages: 0,
    custom_emojis: 0,
    private_messages: 0,
    wall_posts: 0,
    news: 0,
    gifts: 0,
    reports: 0,
    admin_logs: 0,
    pm_link_alerts: 0,
    violation_logs: 0,
    notifications: 0
  }
};

function nextSeq(name) {
  const nextVal = (Number(store.counters[name]) || 0) + 1;
  store.counters[name] = nextVal;
  enqueueSet('counters', 'sequences', { [name]: nextVal }, true);
  return nextVal;
}

let hooks = {};

function normalizeUserDoc(docId, data) {
  const numId = Number(data.id) || Number(docId) || 0;
  const email = String(data.email || '').toLowerCase();
  const role = String(data.role || 'member');
  const allowStealth =
    role === 'site_owner' || role === 'co_owner' || isSupremeOwnerEmail(email) || hasPermission(role, 'stealth');
  const avatarFrame = String(data.avatar_frame || 'none');
  const rawMeta = data.owned_frames_meta && typeof data.owned_frames_meta === 'object' ? data.owned_frames_meta : {};
  const ownedFramesMeta = {};
  const nowTs = Date.now();
  for (const [fId, meta] of Object.entries(rawMeta)) {
    if (!meta || typeof meta !== 'object') continue;
    const exp = meta.expiresAt ? Number(meta.expiresAt) : null;
    if (exp && exp <= nowTs) continue;
    ownedFramesMeta[String(fId)] = {
      durationType: meta.durationType === 'monthly' ? 'monthly' : 'permanent',
      expiresAt: exp || null,
      grantedAt: Number(meta.grantedAt) || nowTs,
      source: String(meta.source || 'buy')
    };
  }
  const rawOwned = Array.isArray(data.owned_frames) ? data.owned_frames.map((x) => String(x)) : [];
  const ownedFrames = rawOwned.filter((fId) => {
    const m = rawMeta[fId];
    return !(m && m.expiresAt && Number(m.expiresAt) <= nowTs);
  });
  const effectiveFrame =
    avatarFrame && avatarFrame !== 'none' && rawMeta[avatarFrame]?.expiresAt && Number(rawMeta[avatarFrame].expiresAt) <= nowTs
      ? 'none'
      : avatarFrame;
  if (effectiveFrame && effectiveFrame !== 'none' && !ownedFrames.includes(effectiveFrame)) {
    ownedFrames.push(effectiveFrame);
  }
  return {
    id: numId,
    username: String(data.username || ''),
    email,
    password_hash: String(data.password_hash || ''),
    role,
    display_name: String(data.display_name || ''),
    name_color: String(data.name_color || '#f8fafc'),
    text_color: String(data.text_color || '#e2e8f0'),
    name_bg_color: String(data.name_bg_color || ''),
    neon_color: String(data.neon_color || ''),
    font_family: String(data.font_family || 'Cairo'),
    font_style: String(data.font_style || 'Normal'),
    name_font_style: String(data.name_font_style || data.font_style || 'Normal'),
    font_size: Math.max(13, Math.min(17, Number(data.font_size) || 14)),
    name_font_size: Math.max(13, Math.min(18, Number(data.name_font_size) || 14)),
    name_style_mode: ['solid', 'gradient', 'glow'].includes(String(data.name_style_mode)) ? String(data.name_style_mode) : 'solid',
    name_gradient: String(data.name_gradient || 'gold_royal'),
    avatar_url: String(data.avatar_url || ''),
    cover_url: String(data.cover_url || ''),
    avatar_frame: effectiveFrame,
    owned_frames: ownedFrames,
    owned_frames_meta: ownedFramesMeta,
    nameplate_style: String(data.nameplate_style || 'default'),
    name_shine: String(data.name_shine || 'none'),
    name_anim: String(data.name_anim || 'none'),
    name_anim_speed: String(data.name_anim_speed || 'normal'),
    profile_bg_effect: String(data.profile_bg_effect || 'none'),
    vip_wings: data.vip_wings ? 1 : 0,
    profile_music: String(data.profile_music || ''),
    bio: String(data.bio || ''),
    status_text: String(data.status_text || ''),
    age: String(data.age || ''),
    gender: String(data.gender || ''),
    country: String(data.country || ''),
    language: sanitizePlainText(data.language || 'العربية', 32) || 'العربية',
    allow_calls: data.allow_calls === 0 || data.allow_calls === false ? 0 : 1,
    allow_pm: data.allow_pm === 0 || data.allow_pm === false ? 0 : 1,
    visitors_count: Math.max(0, Number(data.visitors_count) || 0),
    likes_count: Number(data.likes_count) || 0,
    liked_by: Array.isArray(data.liked_by) ? data.liked_by.map((x) => String(x || '').trim()).filter(Boolean).slice(0, 500) : [],
    rating_sum: Number(data.rating_sum) || 0,
    rating_count: Number(data.rating_count) || 0,
    coins: data.coins !== undefined ? Number(data.coins) : 0,
    vip_family: String(data.vip_family || ''),
    is_stealth: allowStealth && (data.is_stealth || data.isHidden || data.isStealth) ? 1 : 0,
    is_ghosted: !isSupremeOwnerEmail(email) && data.is_ghosted ? 1 : 0,
    is_shadow_muted: !isSupremeOwnerEmail(email) && (data.is_shadow_muted || data.is_ghosted) ? 1 : 0,
    is_frozen: !isSupremeOwnerEmail(email) && data.is_frozen ? 1 : 0,
    name_history: Array.isArray(data.name_history) ? data.name_history.slice(-30) : [],
    last_lucky_box_at: Number(data.last_lucky_box_at) || 0,
    invited_by: data.invited_by ? Number(data.invited_by) : null,
    invites_count: Number(data.invites_count) || 0,
    activity_points: Number(data.activity_points) || 0,
    quiz_points: Number(data.quiz_points) || 0,
    chat_level: Math.max(1, Math.floor(Number(data.chat_level ?? data.chatLevel ?? data.level) || 1)),
    level_clicks: Math.max(0, Math.floor(Number(data.level_clicks ?? data.levelClicks) || 0)),
    levelClicks: Math.max(0, Math.floor(Number(data.level_clicks ?? data.levelClicks) || 0)),
    chat_level_updated_at: Math.max(0, Number(data.chat_level_updated_at) || 0),
    gifts_received: Number(data.gifts_received) || 0,
    gifts_sent: Number(data.gifts_sent) || 0,
    last_ip: String(data.last_ip || ''),
    last_device_id: String(data.last_device_id || ''),
    last_fingerprint: String(data.last_fingerprint || ''),
    last_ua: String(data.last_ua || ''),
    custom_fields:
      data.custom_fields && typeof data.custom_fields === 'object' && !Array.isArray(data.custom_fields)
        ? Object.fromEntries(
            Object.entries(data.custom_fields)
              .slice(0, 30)
              .map(([k, v]) => [String(k).slice(0, 48), String(v || '').slice(0, 180)])
          )
        : {},
    firebase_uid: String(data.firebase_uid || data.firebaseUid || ''),
    message_count: Math.max(0, Number(data.message_count) || 0),
    lastRewardAt: Math.max(0, Number(data.lastRewardAt || data.last_reward_at) || 0),
    isBanned: Boolean(data.isBanned || data.is_banned),
    is_banned: (data.isBanned || data.is_banned) ? 1 : 0,
    ban_reason: String(data.ban_reason || ''),
    last_seen_at: String(data.last_seen_at || data.created_at || nowIso()),
    last_seen_ms: Number(data.last_seen_ms) || toMs(data.last_seen_at || data.created_at),
    last_seen_news_id: Math.max(0, Number(data.last_seen_news_id) || 0),
    last_seen_wall_id: Math.max(0, Number(data.last_seen_wall_id) || 0),
    created_at: String(data.created_at || nowIso()),
    updated_at: String(data.updated_at || data.last_seen_at || data.created_at || nowIso())
  };
}

function normalizeGuestDoc(docId, data = {}) {
  const rawKey = String(data.key || docId || '').replace(/^guest_/, 'guest:');
  const key = rawKey.startsWith('guest:') ? rawKey : `guest:${rawKey}`;
  const cleanName = String(data.name || data.display_name || 'زائر').trim().slice(0, 24) || 'زائر';
  return {
    key,
    isGuest: true,
    name: cleanName,
    display_name: cleanName,
    username: cleanName,
    role: 'guest',
    name_color: String(data.name_color || '#f8fafc'),
    text_color: String(data.text_color || '#e2e8f0'),
    name_bg_color: String(data.name_bg_color || ''),
    neon_color: String(data.neon_color || ''),
    font_family: String(data.font_family || 'Cairo'),
    font_style: String(data.font_style || 'Normal'),
    name_font_style: String(data.name_font_style || data.font_style || 'Normal'),
    font_size: Math.max(13, Math.min(17, Number(data.font_size) || 14)),
    name_font_size: Math.max(13, Math.min(18, Number(data.name_font_size) || 14)),
    name_style_mode: ['solid', 'gradient', 'glow'].includes(String(data.name_style_mode)) ? String(data.name_style_mode) : 'solid',
    name_gradient: String(data.name_gradient || 'gold_royal'),
    avatar_url: String(data.avatar_url || ''),
    cover_url: String(data.cover_url || ''),
    avatar_frame: String(data.avatar_frame || 'none'),
    nameplate_style: String(data.nameplate_style || 'default'),
    name_shine: String(data.name_shine || 'none'),
    name_anim: String(data.name_anim || 'none'),
    name_anim_speed: String(data.name_anim_speed || 'normal'),
    vip_wings: data.vip_wings ? 1 : 0,
    bio: String(data.bio || ''),
    country: String(data.country || ''),
    last_ip: String(data.last_ip || ''),
    last_device_id: String(data.last_device_id || ''),
    last_fingerprint: String(data.last_fingerprint || ''),
    last_ua: String(data.last_ua || ''),
    last_seen_at: String(data.last_seen_at || data.created_at || nowIso()),
    created_at: String(data.created_at || nowIso())
  };
}

function normalizeVideoMeta(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const videoId = String(raw.videoId || raw.video_id || '').trim();
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null;
  return {
    videoId,
    title: sanitizePlainText(String(raw.title || 'فيديو يوتيوب'), 120) || 'فيديو يوتيوب',
    author: sanitizePlainText(String(raw.author || 'YouTube'), 60) || 'YouTube',
    duration: sanitizePlainText(String(raw.duration || 'فيديو'), 24) || 'فيديو',
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
  };
}

function normalizeMessageDoc(docId, data) {
  const numericId = Number(data.id) || Number(docId) || 0;
  return {
    id: numericId || String(docId),
    doc_id: String(docId),
    room_id: String(data.room_id || ''),
    sender_key: String(data.sender_key || ''),
    sender_name: String(data.sender_name || ''),
    sender_role: String(data.sender_role || 'member'),
    name_color: String(data.name_color || '#f8fafc'),
    text_color: String(data.text_color || '#e2e8f0'),
    name_bg_color: String(data.name_bg_color || ''),
    neon_color: String(data.neon_color || ''),
    font_family: String(data.font_family || 'Cairo'),
    font_style: String(data.font_style || 'Normal'),
    name_font_style: String(data.name_font_style || data.font_style || 'Normal'),
    font_size: Math.max(13, Math.min(17, Number(data.font_size) || 14)),
    name_font_size: Math.max(13, Math.min(18, Number(data.name_font_size) || 14)),
    name_style_mode: ['solid', 'gradient', 'glow'].includes(String(data.name_style_mode)) ? String(data.name_style_mode) : 'solid',
    name_gradient: String(data.name_gradient || 'gold_royal'),
    avatar_url: String(data.avatar_url || ''),
    avatar_frame: String(data.avatar_frame || 'none'),
    nameplate_style: String(data.nameplate_style || 'default'),
    name_shine: String(data.name_shine || 'none'),
    name_anim: String(data.name_anim || 'none'),
    name_anim_speed: String(data.name_anim_speed || 'normal'),
    vip_wings: data.vip_wings ? 1 : 0,
    is_admin_notice: Boolean(data.is_admin_notice),
    broadcast_style: ['gold_3d', 'breaking_glow', 'laser_lightning'].includes(String(data.broadcast_style || ''))
      ? String(data.broadcast_style)
      : '',
    broadcast_title: String(data.broadcast_title || '').slice(0, 100),
    quiz_style: String(data.quiz_style || ''),
    quiz_card_size: ['small', 'medium', 'large'].includes(String(data.quiz_card_size || '')) ? String(data.quiz_card_size) : 'medium',
    is_welcome_bot: Boolean(data.is_welcome_bot),
    bot_color: String(data.bot_color || ''),
    is_gift: Boolean(data.is_gift),
    is_ghost_only: Boolean(data.is_ghost_only),
    gift_data: data.gift_data || null,
    msg_type: String(data.msg_type || 'text'),
    content: String(data.content || ''),
    media_url: String(data.media_url || ''),
    video_meta: normalizeVideoMeta(data.video_meta),
    reply_to: data.reply_to && typeof data.reply_to === 'object'
      ? {
          id: String(data.reply_to.id || '').slice(0, 60),
          senderName: sanitizePlainText(data.reply_to.senderName || '', 40),
          senderKey: String(data.reply_to.senderKey || '').slice(0, 80),
          content: sanitizePlainText(data.reply_to.content || '', 160)
        }
      : null,
    reactions: (() => {
      const base = { heart: [], ok: [], broken: [], laugh: [], fire: [] };
      if (data.reactions && typeof data.reactions === 'object') {
        for (const k of Object.keys(base)) {
          if (Array.isArray(data.reactions[k])) {
            base[k] = data.reactions[k].map((x) => String(x || '')).filter(Boolean).slice(0, 500);
          }
        }
      }
      return base;
    })(),
    mentioned_user_id: data.mentioned_user_id ? String(data.mentioned_user_id) : null,
    mentioned_user_name: String(data.mentioned_user_name || ''),
    client_msg_id: String(data.client_msg_id || ''),
    created_at: String(data.created_at || nowIso()),
    created_at_ms: Number(data.created_at_ms) || toMs(data.created_at)
  };
}

function normalizeRoomDoc(docId, data) {
  const unifiedWp = String(
    data.wallpaper_url ??
    data.bg_image_url ??
    data.wallpaperUrl ??
    data.bgImageUrl ??
    data.background ??
    data.bg ??
    ''
  ).trim();
  const unifiedIcon = String(data.image_url ?? data.iconUrl ?? '/assets/rooms/default.svg').trim() || '/assets/rooms/default.svg';
  return {
    id: String(data.id || docId),
    name: String(data.name || ''),
    description: String(data.description || ''),
    icon: String(data.icon || '💬'),
    image_url: unifiedIcon,
    iconUrl: unifiedIcon,
    bg_theme: String(data.bg_theme || data.bgTheme || 'warm_peach'),
    wallpaper_url: unifiedWp,
    bg_image_url: unifiedWp,
    background: unifiedWp,
    bg_custom: String(data.bg_custom || data.bgCustom || ''),
    welcome_message: String(data.welcome_message || ''),
    room_password: String(data.room_password || ''),
    min_rank_power: Number(data.min_rank_power) || 0,
    mics_enabled: data.mics_enabled === 0 ? 0 : 1,
    is_frozen: data.is_frozen ? 1 : 0,
    pinned_message: String(data.pinned_message || ''),
    pinned_by: String(data.pinned_by || ''),
    pinned_at: String(data.pinned_at || ''),
    owner_user_id: data.owner_user_id ? Number(data.owner_user_id) : null,
    owner_name: sanitizePlainText(data.owner_name || '', 60),
    owner_perms: {
      style_bg: data.owner_perms?.style_bg !== false,
      kick: data.owner_perms?.kick !== false,
      room_ban: data.owner_perms?.room_ban !== false,
      assign_roles: Boolean(data.owner_perms?.assign_roles)
    },
    owner_allowed_roles: Array.isArray(data.owner_allowed_roles)
      ? data.owner_allowed_roles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest').slice(0, 30)
      : [],
    card_bg_color: String(data.card_bg_color || ''),
    card_text_color: String(data.card_text_color || ''),
    activity_points: Number(data.activity_points) || 0,
    youtube_video_id: String(data.youtube_video_id || ''),
    youtube_title: sanitizePlainText(data.youtube_title || '', 120),
    youtube_is_playing: data.youtube_is_playing ? 1 : 0,
    youtube_mini_mode: data.youtube_mini_mode ? 1 : 0,
    youtube_by_key: String(data.youtube_by_key || ''),
    youtube_by_name: sanitizePlainText(data.youtube_by_name || '', 60),
    youtube_updated_at: String(data.youtube_updated_at || ''),
    isActive: data.isActive === false ? false : true,
    created_by: String(data.created_by || 'system'),
    created_at: String(data.created_at || nowIso())
  };
}

function normalizeRankDoc(docId, data) {
  const key = String(data.key || docId);
  const canonicalDef = DEFAULT_RANKS.find((r) => r.key === key);
  let power = Number(data.power);
  if (key === 'site_owner') {
    power = 15;
  } else if (key === 'guest') {
    power = 1;
  } else if (!Number.isFinite(power) || power < 1) {
    power = canonicalDef ? canonicalDef.power : 2;
  } else if (power > 15) {
    power = Math.max(1, Math.min(14, Math.round((power / 100) * 14)));
  }

  const fallbackPerms = (pName, defaultVal = 0) => {
    if (data[`perm_${pName}`] !== undefined) return data[`perm_${pName}`] ? 1 : 0;
    if (canonicalDef && canonicalDef[`perm_${pName}`] !== undefined) return canonicalDef[`perm_${pName}`] ? 1 : 0;
    return defaultVal;
  };

  const defaultMaxAssign =
    key === 'site_owner' ? 15 : data.perm_set_rank ? Math.max(0, Math.min(14, power - 1)) : 0;
  const defaultBadgeStyle =
    canonicalDef?.badge_style ||
    (key === 'site_owner'
      ? 'crown_royal'
      : power >= 13
        ? 'gold_eagle'
        : power >= 10
          ? 'diamond_medal'
          : power >= 7
            ? 'vip_wings'
            : power >= 3
              ? 'royal_shield'
              : 'neon_badge');

  const isOwner = key === 'site_owner';
  const permDeleteMsg = isOwner ? 1 : (data.perm_delete_msg !== undefined ? (data.perm_delete_msg ? 1 : 0) : fallbackPerms('delete_msg', data.perm_clear_room ? 1 : 0));
  const permClearRoom = isOwner ? 1 : (data.perm_clear_room !== undefined ? (data.perm_clear_room ? 1 : 0) : permDeleteMsg);

  const resolvedIcon =
    data.icon !== undefined
      ? String(data.icon)
      : canonicalDef && canonicalDef.icon !== undefined
        ? String(canonicalDef.icon)
        : '⭐';

  const resolvedLabel =
    sanitizePlainText(data.label || canonicalDef?.label || docId, 32) || String(canonicalDef?.label || docId);

  const obj = {
    key,
    label: resolvedLabel,
    icon: resolvedIcon,
    badge_style: String(data.badge_style || defaultBadgeStyle),
    image_url: sanitizeSafeUrl(data.image_url || ''),
    bg_color: String(data.bg_color || canonicalDef?.bg_color || '#334155'),
    text_color: String(data.text_color || canonicalDef?.text_color || '#ffffff'),
    power,
    tier_order: canonicalDef ? canonicalDef.tier_order : (Number(data.tier_order) || power),
    is_system: canonicalDef ? 1 : (data.is_system ? 1 : 0),
    perm_pm: isOwner ? 1 : fallbackPerms('pm', key === 'guest' ? 0 : 1),
    perm_chat_media: isOwner ? 1 : fallbackPerms('chat_media', key === 'guest' ? 0 : 1),
    perm_mic: isOwner ? 1 : fallbackPerms('mic', key === 'guest' ? 0 : 1),
    perm_youtube: isOwner ? 1 : fallbackPerms('youtube', key === 'guest' ? 0 : 1),
    perm_wall: isOwner ? 1 : fallbackPerms('wall', key === 'guest' ? 0 : 1),
    perm_gifts: isOwner ? 1 : fallbackPerms('gifts', key === 'guest' ? 0 : 1),
    perm_use_addons: isOwner ? 1 : fallbackPerms('use_addons', key === 'guest' ? 0 : 1),
    perm_immune: isOwner ? 1 : fallbackPerms('immune', power >= 7 ? 1 : 0),
    perm_delete_msg: permDeleteMsg,
    perm_clear_room: permClearRoom,
    perm_mute: isOwner ? 1 : fallbackPerms('mute', 0),
    perm_kick: isOwner ? 1 : fallbackPerms('kick', 0),
    perm_ban: isOwner ? 1 : fallbackPerms('ban', 0),
    perm_manage_rooms: isOwner ? 1 : fallbackPerms('manage_rooms', 0),
    perm_set_rank: isOwner ? 1 : fallbackPerms('set_rank', 0),
    perm_stealth: isOwner ? 1 : fallbackPerms('stealth', key === 'co_owner' ? 1 : 0),
    perm_give_coins: isOwner ? 1 : fallbackPerms('give_coins', key === 'co_owner' ? 1 : 0),
    perm_access_panel: isOwner ? 1 : fallbackPerms('access_panel', power >= 9 ? 1 : 0),
    perm_room_owner: isOwner ? 1 : fallbackPerms('room_owner', data.perm_manage_rooms ? 1 : 0),
    perm_publish_news: isOwner ? 1 : fallbackPerms('publish_news', power >= 13 ? 1 : 0),
    perm_send_links: isOwner ? 1 : fallbackPerms('send_links', power >= 8 ? 1 : 0),
    perm_change_name: isOwner ? 1 : fallbackPerms('change_name', key === 'guest' ? 0 : 1),
    perm_profile_music: isOwner ? 1 : fallbackPerms('profile_music', key === 'guest' ? 0 : 1),
    perm_manage_ads: isOwner ? 1 : fallbackPerms('manage_ads', 0),
    perm_manage_bot: isOwner ? 1 : fallbackPerms('manage_bot', 0),
    perm_paste_text: isOwner ? 1 : fallbackPerms('paste_text', key === 'guest' ? 0 : 1),
    max_assignable_rank: isOwner
      ? 15
      : data.max_assignable_rank !== undefined
        ? Math.max(0, Math.min(14, Number(data.max_assignable_rank) > 15 ? Math.max(0, power - 1) : Number(data.max_assignable_rank) || 0))
        : defaultMaxAssign,
    assignable_roles: isOwner
      ? []
      : Array.isArray(data.assignable_roles)
        ? data.assignable_roles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest').slice(0, 40)
        : [],
    isActive: data.isActive === false ? false : true,
    created_at: String(data.created_at || nowIso())
  };
  return obj;
}

function normalizeSessionDoc(docId, data = {}) {
  const sid = String(data.id || docId || '').trim();
  return {
    id: sid,
    user_id: data.user_id ? Number(data.user_id) : null,
    user_key: String(data.user_key || ''),
    email: String(data.email || '').toLowerCase(),
    role: String(data.role || 'member'),
    is_guest: Boolean(data.is_guest),
    name: String(data.name || ''),
    device_id: String(data.device_id || ''),
    fingerprint: String(data.fingerprint || ''),
    ip_address: String(data.ip_address || ''),
    user_agent: String(data.user_agent || '').slice(0, 200),
    revoked: Boolean(data.revoked),
    revoked_at: String(data.revoked_at || ''),
    created_at: String(data.created_at || nowIso()),
    last_seen_at: String(data.last_seen_at || nowIso()),
    last_seen_ms: Number(data.last_seen_ms) || Date.now(),
    expires_at: Number(data.expires_at) || Date.now() + 365 * 24 * 60 * 60 * 1000
  };
}

function attachRealtimeListeners() {
  for (const unsub of unsubscribers) {
    try {
      unsub();
    } catch {
      // ignore
    }
  }
  unsubscribers.length = 0;

  let initialMessagesReady = false;
  unsubscribers.push(
    fsListen('messages', (changes) => {
      for (const ch of changes) {
        if (ch.type === 'removed') {
          store.messagesById.delete(String(ch.id));
          const num = Number(ch.id);
          if (!Number.isNaN(num)) store.messagesById.delete(String(num));
          continue;
        }
        const msg = normalizeMessageDoc(ch.id, ch.data);
        const key = String(msg.id);
        const alreadyKnown =
          store.messagesById.has(key) ||
          (msg.client_msg_id && localEmittedMessageIds.has(msg.client_msg_id)) ||
          localEmittedMessageIds.has(key);
        store.messagesById.set(key, msg);
        if (typeof msg.id === 'number') {
          store.counters.messages = Math.max(store.counters.messages, msg.id);
        }
        if (initialMessagesReady && ch.type === 'added' && !alreadyKnown && hooks.onExternalMessage) {
          hooks.onExternalMessage(msg);
        }
      }
      initialMessagesReady = true;
    })
  );

  let initialUsersReady = false;
  unsubscribers.push(
    fsListen('users', (changes) => {
      for (const ch of changes) {
        const uid = Number(ch.id);
        if (ch.type === 'removed') {
          store.usersById.delete(uid);
        } else {
          const u = normalizeUserDoc(ch.id, ch.data);
          const prev = store.usersById.get(u.id);
          if (prev) {
            const hasIncomingLevel = ch.data?.chat_level !== undefined || ch.data?.chatLevel !== undefined || ch.data?.level !== undefined;
            const incomingLvlTs = Math.max(0, Number(ch.data?.chat_level_updated_at) || 0);
            const prevLvlTs = Math.max(0, Number(prev.chat_level_updated_at) || 0);
            if (!hasIncomingLevel || (prevLvlTs > incomingLvlTs && prevLvlTs > 0)) {
              u.chat_level = Math.max(1, Math.floor(Number(prev.chat_level) || 1));
              u.level_clicks = Math.max(0, Math.floor(Number(prev.level_clicks) || 0));
              u.levelClicks = u.level_clicks;
              u.chat_level_updated_at = prevLvlTs;
            }
          }
          store.usersById.set(u.id, u);
          if (ch.id) userFirestoreDocIdById.set(u.id, String(ch.id).trim());
          if (isSupremeOwnerEmail(u.email)) {
            enforceSupremeOwnerUser(u);
          }
          store.counters.users = Math.max(store.counters.users, u.id);
        }
      }
      if (initialUsersReady && hooks.onUsersChanged) hooks.onUsersChanged();
      initialUsersReady = true;
    })
  );

  let initialRanksReady = false;
  unsubscribers.push(
    fsListen('ranks', (changes) => {
      for (const ch of changes) {
        if (ch.type === 'removed') {
          store.ranksByKey.delete(ch.id);
        } else {
          const rk = normalizeRankDoc(ch.id, ch.data);
          store.ranksByKey.set(rk.key, rk);
        }
      }
      if (initialRanksReady && hooks.onRanksChanged) hooks.onRanksChanged(getAllRanks());
      initialRanksReady = true;
    })
  );

  let initialRoomsReady = false;
  unsubscribers.push(
    fsListen('rooms', (changes) => {
      for (const ch of changes) {
        if (ch.type === 'removed') {
          store.roomsById.delete(ch.id);
        } else {
          const rm = normalizeRoomDoc(ch.id, ch.data);
          store.roomsById.set(rm.id, rm);
        }
      }
      if (initialRoomsReady && hooks.onRoomsChanged) hooks.onRoomsChanged();
      initialRoomsReady = true;
    })
  );

  unsubscribers.push(
    fsListen('room_staff', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        const key = `${d.room_id}:${d.user_id}`;
        if (ch.type === 'removed') {
          for (const [k] of store.roomStaffByKey.entries()) {
            if (safeDocId(k) === ch.id || k === key) store.roomStaffByKey.delete(k);
          }
        } else if (d.room_id && d.user_id) {
          store.roomStaffByKey.set(key, {
            room_id: String(d.room_id),
            user_id: Number(d.user_id),
            staff_role: String(d.staff_role || 'مشرف غرفة'),
            assigned_by: String(d.assigned_by || ''),
            created_at: String(d.created_at || nowIso())
          });
        }
      }
    })
  );

  let initialSettingsReady = false;
  unsubscribers.push(
    fsListen('settings', (changes) => {
      let siteChanged = false;
      for (const ch of changes) {
        if (ch.id === 'site' && ch.type !== 'removed') {
          const prevKey = String(store.siteSettings?.welcome_bot_gemini_key || '');
          store.siteSettings = {
            ...DEFAULT_SITE_SETTINGS,
            ...ch.data,
            welcome_bot_gemini_key: String(ch.data?.welcome_bot_gemini_key || prevKey || ''),
            id: 1
          };
          siteChanged = true;
        }
      }
      if (initialSettingsReady && siteChanged && hooks.onSettingsChanged) hooks.onSettingsChanged(getSiteSettings());
      initialSettingsReady = true;
    })
  );

  let initialFramesReady = false;
  unsubscribers.push(
    fsListen('custom_frames', (changes) => {
      for (const ch of changes) {
        if (ch.type === 'removed') {
          store.customFramesById.delete(String(ch.id));
        } else {
          const norm = normalizeCustomFrameDoc(ch.id, ch.data || {});
          if (norm) store.customFramesById.set(norm.id, norm);
        }
      }
      if (initialFramesReady && hooks.onFramesChanged) hooks.onFramesChanged(getAllCustomFrames());
      initialFramesReady = true;
    })
  );

  let initialGiftsReady = false;
  unsubscribers.push(
    fsListen('gifts_catalog', (changes) => {
      for (const ch of changes) {
        if (ch.type === 'removed') {
          store.giftsCatalogById.delete(String(ch.id));
        } else {
          const norm = normalizeGiftCatalogDoc(ch.id, ch.data || {}, store.giftsCatalogById.size);
          if (norm) store.giftsCatalogById.set(norm.id, norm);
        }
      }
      if (initialGiftsReady && hooks.onGiftsChanged) hooks.onGiftsChanged(getGiftsCatalog());
      initialGiftsReady = true;
    })
  );

  unsubscribers.push(
    fsListen('admin_secrets', (changes) => {
      for (const ch of changes) {
        if (ch.id === 'bots' && ch.type !== 'removed' && ch.data) {
          store.siteSettings.welcome_bot_gemini_key = String(ch.data.welcome_bot_gemini_key || '').replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '');
        }
      }
    })
  );

  let initialEmojisReady = false;
  unsubscribers.push(
    fsListen('custom_emojis', (changes) => {
      for (const ch of changes) {
        const id = Number(ch.id);
        if (ch.type === 'removed') {
          store.customEmojisById.delete(id);
        } else {
          store.customEmojisById.set(id, { id, ...ch.data });
          store.counters.custom_emojis = Math.max(store.counters.custom_emojis, id);
        }
      }
      if (initialEmojisReady && hooks.onEmojisChanged) hooks.onEmojisChanged(getAllCustomEmojis());
      initialEmojisReady = true;
    })
  );

  unsubscribers.push(
    fsListen('banned_users', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        if (ch.type === 'removed') {
          for (const [k] of store.bansByKey.entries()) {
            if (safeDocId(k) === ch.id || k === d.target_key) store.bansByKey.delete(k);
          }
        } else if (d.target_key) {
          const tk = String(d.target_key);
          if (isSupremeOwnerEmail(d.email) || isProtectedOwnerAccountKey(tk)) {
            store.bansByKey.delete(tk);
            enqueueDelete('banned_users', safeDocId(tk));
            enqueueDelete('bans', safeDocId(tk));
            continue;
          }
          store.bansByKey.set(tk, d);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('banned_devices', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        const docId = String(ch.id || d.id || '').trim();
        if (!docId) continue;
        if (ch.type === 'removed') {
          store.bannedDevicesById.delete(docId);
        } else {
          if (
            isSupremeOwnerEmail(d.email) ||
            isProtectedOwnerAccountKey(d.target_key) ||
            isProtectedSupremeOwnerDevice(d.device_id || d.device_token, d.fingerprint)
          ) {
            store.bannedDevicesById.delete(docId);
            enqueueDelete('banned_devices', docId);
            continue;
          }
          store.bannedDevicesById.set(docId, { id: docId, ...d });
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('muted_users', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        const key = `${d.target_key}::${d.room_id}`;
        if (ch.type === 'removed') {
          for (const [k] of store.mutesByKey.entries()) {
            if (safeDocId(k) === ch.id || k === key) store.mutesByKey.delete(k);
          }
        } else if (d.target_key) {
          store.mutesByKey.set(key, d);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('private_messages', (changes) => {
      for (const ch of changes) {
        const id = Number(ch.id);
        if (ch.type === 'removed') store.privateMessagesById.delete(id);
        else {
          store.privateMessagesById.set(id, { id, ...ch.data });
          store.counters.private_messages = Math.max(store.counters.private_messages, id);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('friendships', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        const key = `${d.user_key}::${d.friend_key}`;
        if (ch.type === 'removed') {
          for (const [k] of store.friendshipsByKey.entries()) {
            if (safeDocId(k) === ch.id || k === key) store.friendshipsByKey.delete(k);
          }
        } else if (d.user_key && d.friend_key) {
          store.friendshipsByKey.set(key, d);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('wall_posts', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        if (String(ch.id).startsWith('news_') || d.post_type === 'news') {
          const nid = Number(d.id || String(ch.id).replace('news_', ''));
          if (ch.type === 'removed') store.newsById.delete(nid);
          else if (nid) {
            store.newsById.set(nid, {
              ...d,
              id: nid,
              liked_by: Array.isArray(d.liked_by) ? d.liked_by.map((x) => String(x || '')).filter(Boolean) : [],
              likes_count: Number(d.likes_count) || 0,
              comments: Array.isArray(d.comments) ? d.comments : []
            });
            store.counters.news = Math.max(store.counters.news, nid);
          }
          continue;
        }
        if (String(ch.id).startsWith('gift_') || d.post_type === 'gift_tx') {
          const gid = Number(d.id || String(ch.id).replace('gift_', ''));
          if (ch.type === 'removed') store.giftsById.delete(gid);
          else if (gid) {
            store.giftsById.set(gid, { ...d, id: gid });
            store.counters.gifts = Math.max(store.counters.gifts, gid);
          }
          continue;
        }
        const id = Number(ch.id);
        if (ch.type === 'removed') store.wallPostsById.delete(id);
        else if (id) {
          store.wallPostsById.set(id, { id, ...d });
          store.counters.wall_posts = Math.max(store.counters.wall_posts, id);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('reports', (changes) => {
      for (const ch of changes) {
        const d = ch.data || {};
        if (String(ch.id).startsWith('log_') || d.log_type === 'admin_log') {
          const lid = Number(d.id || String(ch.id).replace('log_', ''));
          if (ch.type === 'removed') store.adminLogsById.delete(lid);
          else if (lid) {
            store.adminLogsById.set(lid, { ...d, id: lid });
            store.counters.admin_logs = Math.max(store.counters.admin_logs, lid);
          }
          continue;
        }
        if (String(ch.id).startsWith('pml_') || d.log_type === 'pm_link_alert') {
          const pid = Number(d.id || String(ch.id).replace('pml_', ''));
          if (ch.type === 'removed') store.pmLinkAlertsById.delete(pid);
          else if (pid) {
            store.pmLinkAlertsById.set(pid, { ...d, id: pid });
            store.counters.pm_link_alerts = Math.max(store.counters.pm_link_alerts, pid);
          }
          continue;
        }
        if (String(ch.id).startsWith('vio_') || d.log_type === 'violation_log') {
          const vid = Number(d.id || String(ch.id).replace('vio_', ''));
          if (ch.type === 'removed') store.violationLogsById.delete(vid);
          else if (vid) {
            store.violationLogsById.set(vid, { ...d, id: vid });
            store.counters.violation_logs = Math.max(store.counters.violation_logs || 0, vid);
          }
          continue;
        }
        if (String(ch.id).startsWith('rban_') || d.log_type === 'room_ban') {
          const rbk = d.room_id && d.target_key ? `${d.room_id}::${d.target_key}` : '';
          if (ch.type === 'removed') {
            for (const [k] of store.roomBansByKey.entries()) {
              if (`rban_${safeDocId(k)}` === ch.id || k === rbk) store.roomBansByKey.delete(k);
            }
          } else if (rbk) {
            store.roomBansByKey.set(rbk, d);
          }
          continue;
        }
        const id = Number(ch.id);
        if (ch.type === 'removed') store.reportsById.delete(id);
        else if (id) {
          store.reportsById.set(id, { id, ...d });
          store.counters.reports = Math.max(store.counters.reports, id);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('notifications', (changes) => {
      for (const ch of changes) {
        const id = Number(ch.id);
        if (ch.type === 'removed') store.notificationsById.delete(id);
        else if (id) {
          store.notificationsById.set(id, { id, ...ch.data });
          store.counters.notifications = Math.max(store.counters.notifications, id);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('user_sessions', (changes) => {
      for (const ch of changes) {
        if (!ch.id) continue;
        if (ch.type === 'removed') {
          store.sessionsById.delete(String(ch.id));
        } else {
          const sess = normalizeSessionDoc(ch.id, ch.data || {});
          if (sess.id) store.sessionsById.set(sess.id, sess);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('scheduled_messages', (changes) => {
      for (const ch of changes) {
        if (!ch.id) continue;
        if (ch.type === 'removed') {
          store.scheduledMessagesById.delete(String(ch.id));
        } else {
          const item = normalizeScheduledMessageDoc(ch.id, ch.data || {});
          if (item.id) store.scheduledMessagesById.set(item.id, item);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('staff_activity', (changes) => {
      for (const ch of changes) {
        if (!ch.id) continue;
        const d = ch.data || {};
        const key = String(d.user_key || ch.id);
        if (ch.type === 'removed') {
          store.staffActivityByKey.delete(key);
        } else if (key) {
          const act = normalizeStaffActivityDoc(key, d);
          store.staffActivityByKey.set(act.user_key, act);
        }
      }
    })
  );

  unsubscribers.push(
    fsListen('guests', (changes) => {
      for (const ch of changes) {
        if (!ch.id) continue;
        const d = ch.data || {};
        const g = normalizeGuestDoc(ch.id, d);
        if (ch.type === 'removed') {
          store.guestsByKey.delete(g.key);
        } else if (g.key) {
          store.guestsByKey.set(g.key, g);
        }
      }
    })
  );
}

function activateLocalFallback(reason = '') {
  if (hasUsableLocalBackup()) {
    hydrateMissingStoreFromOrganizedJson({ hasSiteSettings: false });
    hasVerifiedLocalBackup = true;
    degradedDefaultsActive = false;
    localFallbackActive = true;
    initialized = true;
    console.warn(
      `[24/7 Continuity] Loaded verified local backup -> users=${store.usersById.size}, rooms=${store.roomsById.size}, ranks=${store.ranksByKey.size}, messages=${store.messagesById.size}, sessions=${store.sessionsById.size} (${reason})`
    );
  } else {
    // Load safe in-memory defaults ONLY (never written to Firestore) so "الغرفة غير موجودة" never breaks the app during a quota outage
    if (store.ranksByKey.size === 0) {
      for (const dr of DEFAULT_RANKS) {
        const norm = normalizeRankDoc(dr.key, { ...dr, created_at: nowIso() });
        store.ranksByKey.set(norm.key, norm);
      }
    }
    if (store.roomsById.size === 0) {
      for (const r of DEFAULT_ROOMS) {
        store.roomsById.set(r.id, { ...r, isActive: true });
      }
    }
    degradedDefaultsActive = true;
    localFallbackActive = true;
    initialized = true;
    console.warn(
      `[24/7 Continuity] No verified local backup yet; running on in-memory defaults (Firestore untouched) until daily quota resets (${reason})`
    );
  }
  ensureSupremeOwnersInStore();
  if (!periodicJsonTimer && hasVerifiedLocalBackup) {
    periodicJsonTimer = setInterval(() => {
      if ((firestoreHydrated || hasVerifiedLocalBackup) && jsonSnapshotDirty) {
        writeAllOrganizedJsonFiles().catch(() => {});
      }
    }, 15000);
    if (typeof periodicJsonTimer.unref === 'function') periodicJsonTimer.unref();
  }
}

async function init(eventHooks = {}) {
  hooks = eventHooks || {};
  if (firestoreHydrated && initialized) return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    initAttemptCount += 1;
    const withTimeout = (promise, ms, label) =>
      Promise.race([
        promise,
        new Promise((_, reject) => {
          const t = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
          if (typeof t.unref === 'function') t.unref();
        })
      ]);

    // Ultra-light ONE-SHOT load: ZERO persistent onSnapshot listeners, strict 500-message cap in memory
    const fetchAllCollections = () =>
      Promise.all([
        fsGetAll('users', { fromServer: true }),
        fsGetAll('ranks', { fromServer: true }),
        fsGetAll('settings', { fromServer: true }),
        fsGetAll('rooms', { fromServer: true }),
        fsGetAll('room_staff', { fromServer: true }),
        fsGetLimited('messages', { orderField: 'created_at_ms', fallbackOrderField: 'created_at', maxDocs: MAX_CACHED_MESSAGES, direction: 'desc' }),
        fsGetAll('custom_emojis', { fromServer: true }),
        fsGetLimited('banned_users', { maxDocs: 300 }),
        fsGetLimited('muted_users', { maxDocs: 200 }),
        fsGetLimited('bans', { maxDocs: 100 }),
        fsGetLimited('mutes', { maxDocs: 100 }),
        fsGetLimited('private_messages', { orderField: 'created_at', maxDocs: 250, direction: 'desc' }),
        fsGetLimited('friendships', { maxDocs: 500 }),
        fsGetLimited('wall_posts', { orderField: 'created_at', maxDocs: 300, direction: 'desc' }),
        fsGetLimited('reports', { orderField: 'created_at', maxDocs: 250, direction: 'desc' }),
        fsGetLimited('notifications', { orderField: 'created_at', maxDocs: 150, direction: 'desc' }),
        fsGetAll('counters', { fromServer: true }),
        fsGetLimited('user_sessions', { orderField: 'last_seen_at', maxDocs: 500, direction: 'desc' }),
        fsGetAll('admin_secrets', { fromServer: true }),
        fsGetAll('scheduled_messages', { fromServer: true }),
        fsGetLimited('staff_activity', { maxDocs: 200 }),
        fsGetLimited('banned_devices', { maxDocs: 300 }),
        fsGetAll('custom_frames', { fromServer: true }),
        fsGetAll('gifts_catalog', { fromServer: true }),
        fsGetLimited('guests', { maxDocs: 100 })
      ]);

    let loadedCollections;
    createFirestoreDriver();

    let lastInitErr = null;
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        loadedCollections = await withTimeout(
          fetchAllCollections(),
          attempt === 1 ? 20000 : 25000,
          `Firestore initial fetch (attempt ${attempt})`
        );
        lastInitErr = null;
        break;
      } catch (err) {
        lastInitErr = err;
        cleanupPendingListeners();
        console.warn(`Firestore initial fetch attempt ${attempt}/2 failed:`, err?.message || err);
        if (isNonRetryableFirestoreError(err) || isQuotaCooldownActive() || attempt === 2) break;
        await new Promise((r) => setTimeout(r, attempt * 1000));
      }
    }
    if (!loadedCollections) {
      cleanupPendingListeners();
      lastInitError = lastInitErr?.message || 'Cloud Firestore connection failed';
      lastFirestoreError = lastInitError;
      activateLocalFallback(lastInitError);
      throw lastInitErr || new Error('Cloud Firestore connection failed during init.');
    }

    // Clear degraded defaults cleanly before hydrating real Firestore documents (preserve active sessions in memory!)
    if (degradedDefaultsActive) {
      store.roomsById.clear();
      store.ranksByKey.clear();
    }

    const [
      usersDocs,
      ranksDocs,
      settingsDocs,
      roomsDocs,
      roomStaffDocs,
      messagesDocs,
      emojisDocs,
      bannedUsersDocs,
      mutedUsersDocs,
      legacyBansDocs,
      legacyMutesDocs,
      pmDocs,
      friendsDocs,
      wallDocs,
      reportsDocs,
      notifDocs,
      counterDocs,
      sessionsDocs,
      adminSecretsDocs,
      scheduledMsgDocs,
      staffActivityDocs,
      bannedDevicesDocs,
      customFramesDocs,
      giftsCatalogDocs,
      guestsDocs
    ] = loadedCollections;

    for (const c of counterDocs) {
      if (c.id === 'sequences' && c.data) {
        for (const [k, v] of Object.entries(c.data)) {
          store.counters[k] = Math.max(store.counters[k] || 0, Number(v) || 0);
        }
      }
    }

    userFirestoreDocIdById.clear();
    pendingDuplicateOwnerDocs.length = 0;
    for (const d of usersDocs) {
      const u = normalizeUserDoc(d.id, d.data);
      const docIdStr = String(d.id || '').trim();
      const existingSameId = store.usersById.get(u.id);
      if (existingSameId) {
        const existingDocId = userFirestoreDocIdById.get(u.id) || String(existingSameId.id);
        const existingIsInflated = isInflatedDuplicateOwnerDoc(existingSameId);
        const incomingIsInflated = isInflatedDuplicateOwnerDoc(u);
        const existingIsOwnerLike = isSupremeOwnerEmail(existingSameId.email) || existingSameId.role === 'site_owner';
        const incomingIsOwnerLike = isSupremeOwnerEmail(u.email) || u.role === 'site_owner';
        if (
          (existingIsOwnerLike || incomingIsOwnerLike) &&
          existingDocId !== docIdStr
        ) {
          if (existingIsInflated && !incomingIsInflated) {
            pendingDuplicateOwnerDocs.push({ docId: existingDocId, id: u.id, user: { ...existingSameId } });
            store.usersById.set(u.id, u);
            if (docIdStr) userFirestoreDocIdById.set(u.id, docIdStr);
            store.counters.users = Math.max(store.counters.users, u.id);
            continue;
          }
          if (incomingIsInflated && !existingIsInflated) {
            pendingDuplicateOwnerDocs.push({ docId: docIdStr, id: u.id, user: { ...u } });
            store.counters.users = Math.max(store.counters.users, u.id);
            continue;
          }
        }
      }
      store.usersById.set(u.id, u);
      if (docIdStr) userFirestoreDocIdById.set(u.id, docIdStr);
      store.counters.users = Math.max(store.counters.users, u.id);
    }

    for (const d of guestsDocs || []) {
      const g = normalizeGuestDoc(d.id, d.data || {});
      if (g.key) store.guestsByKey.set(g.key, g);
    }

    for (const d of ranksDocs) {
      const rk = normalizeRankDoc(d.id, d.data);
      store.ranksByKey.set(rk.key, rk);
    }

    let hasSiteSettingsDoc = false;
    let shouldStripKeyFromPublicSiteDoc = false;
    let legacyFramesDocData = null;
    let legacyGiftsDocData = null;
    const legacyBundleDocIds = [];
    const legacyBundleChunkDocs = [];
    for (const d of settingsDocs) {
      if (d.id === 'site') {
        hasSiteSettingsDoc = true;
        store.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...d.data, id: 1 };
        const loadedSiteName = String(store.siteSettings.site_name || '').trim();
        if (!loadedSiteName || loadedSiteName === 'شات الغرف المباشر') {
          store.siteSettings.site_name = 'شات العرب الاصيل';
        }
        if (!d.data?.welcome_bot_name_unified_v1) {
          const curBotName = String(store.siteSettings.welcome_bot_name || '').trim();
          if (!curBotName || curBotName === 'مساعد الأصيل' || curBotName === 'مساعد الأصيل الذكي' || curBotName === 'المساعد الذكي') {
            store.siteSettings.welcome_bot_name = 'النظام';
          }
          store.siteSettings.welcome_bot_name_unified_v1 = true;
          enqueueSet('settings', 'site', {
            welcome_bot_name: store.siteSettings.welcome_bot_name,
            welcome_bot_name_unified_v1: true,
            isPublic: true
          }, true);
        }
        if (d.data && String(d.data.welcome_bot_gemini_key || '').trim()) {
          shouldStripKeyFromPublicSiteDoc = true;
        }
      } else if (d.id === 'store_frames_catalog') {
        legacyFramesDocData = d.data;
      } else if (d.id === 'gifts_catalog') {
        legacyGiftsDocData = d.data;
      } else if (d.id === 'connectivity_probe' || d.id === 'probe_1') {
        enqueueDelete('settings', d.id);
      } else if (d.id === LEGACY_BUNDLE_META_DOC_ID) {
        legacyBundleDocIds.push(d.id);
      } else if (String(d.id || '').startsWith(LEGACY_BUNDLE_DOC_PREFIX)) {
        legacyBundleDocIds.push(d.id);
        legacyBundleChunkDocs.push(d);
      }
    }

    // Separate documents for custom_frames (never store monolithic arrays in one document)
    for (const d of customFramesDocs || []) {
      const norm = normalizeCustomFrameDoc(d.id, d.data || {});
      if (norm) store.customFramesById.set(norm.id, norm);
    }
    if ((customFramesDocs || []).length === 0 && legacyFramesDocData) {
      loadCustomFramesCatalogFromDoc(legacyFramesDocData);
      if (store.customFramesById.size > 0) {
        await fsBatchSet(
          'custom_frames',
          Array.from(store.customFramesById.values()).map((cf) => ({ docId: cf.id, data: cf, merge: false }))
        );
      }
      enqueueDelete('settings', 'store_frames_catalog');
    }

    // Separate documents for gifts_catalog (Zero-Reset: seed GIFT_CATALOG only when empty on server)
    (giftsCatalogDocs || []).forEach((d, idx) => {
      const norm = normalizeGiftCatalogDoc(d.id, d.data || {}, idx);
      if (norm) store.giftsCatalogById.set(norm.id, norm);
    });
    if ((giftsCatalogDocs || []).length === 0) {
      if (legacyGiftsDocData && Array.isArray(legacyGiftsDocData.items) && legacyGiftsDocData.items.length > 0) {
        loadCustomGiftsCatalogFromDoc(legacyGiftsDocData);
        if (store.giftsCatalogById.size > 0) {
          await fsBatchSet(
            'gifts_catalog',
            Array.from(store.giftsCatalogById.values()).map((g) => ({ docId: g.id, data: g, merge: false }))
          );
        }
        enqueueDelete('settings', 'gifts_catalog');
      } else {
        const giftSeedBatch = [];
        GIFT_CATALOG.forEach((g, idx) => {
          const norm = normalizeGiftCatalogDoc(g.id, g, idx);
          if (norm) {
            store.giftsCatalogById.set(norm.id, norm);
            giftSeedBatch.push({ docId: norm.id, data: norm, merge: true });
          }
        });
        if (giftSeedBatch.length > 0) {
          await fsBatchSet('gifts_catalog', giftSeedBatch);
        }
      }
    }

    for (const sDoc of adminSecretsDocs || []) {
      if (sDoc.id === 'bots' && sDoc.data && String(sDoc.data.welcome_bot_gemini_key || '').trim()) {
        store.siteSettings.welcome_bot_gemini_key = String(sDoc.data.welcome_bot_gemini_key).replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '');
      }
    }
    if (shouldStripKeyFromPublicSiteDoc && store.siteSettings.welcome_bot_gemini_key) {
      enqueueSet('admin_secrets', 'bots', { welcome_bot_gemini_key: store.siteSettings.welcome_bot_gemini_key, updated_at: nowIso() }, true);
      enqueueSet('settings', 'site', { welcome_bot_gemini_key: '', welcome_bot_has_gemini_key: true, isPublic: true }, true);
    }

    for (const d of roomsDocs) {
      const rm = normalizeRoomDoc(d.id, d.data);
      store.roomsById.set(rm.id, rm);
    }

    for (const d of roomStaffDocs) {
      const s = d.data || {};
      if (s.room_id && s.user_id) {
        store.roomStaffByKey.set(`${s.room_id}:${s.user_id}`, {
          room_id: String(s.room_id),
          user_id: Number(s.user_id),
          staff_role: String(s.staff_role || 'مشرف غرفة'),
          assigned_by: String(s.assigned_by || ''),
          created_at: String(s.created_at || nowIso())
        });
      }
    }

    const normalizedMessages = [];
    for (const d of messagesDocs) {
      const msg = normalizeMessageDoc(d.id, d.data);
      normalizedMessages.push(msg);
      if (typeof msg.id === 'number') {
        store.counters.messages = Math.max(store.counters.messages, msg.id);
      }
    }
    normalizedMessages.sort(
      (a, b) =>
        (getMessageTimestampMs(a) - getMessageTimestampMs(b)) ||
        ((Number(a.id) || 0) - (Number(b.id) || 0))
    );
    const keepStartIdx = Math.max(0, normalizedMessages.length - MAX_CACHED_MESSAGES);
    for (let i = keepStartIdx; i < normalizedMessages.length; i += 1) {
      const msg = normalizedMessages[i];
      store.messagesById.set(String(msg.id), msg);
    }

    for (const d of emojisDocs) {
      const id = Number(d.id) || Number(d.data?.id);
      if (id) {
        store.customEmojisById.set(id, { id, ...d.data });
        store.counters.custom_emojis = Math.max(store.counters.custom_emojis, id);
      }
    }

    for (const d of legacyBansDocs) {
      if (d.data?.target_key) {
        const tk = String(d.data.target_key);
        store.bansByKey.set(tk, d.data);
        enqueueSet('banned_users', safeDocId(tk), d.data, true);
        enqueueDelete('bans', d.id);
      }
    }
    for (const d of bannedUsersDocs) {
      if (d.data?.target_key) store.bansByKey.set(String(d.data.target_key), d.data);
    }
    for (const d of bannedDevicesDocs || []) {
      const docId = String(d.id || d.data?.id || '').trim();
      if (docId && d.data && !isProtectedSupremeOwnerDevice(d.data.device_id || d.data.device_token, d.data.fingerprint)) {
        store.bannedDevicesById.set(docId, { id: docId, ...d.data });
      }
    }

    const nowInitTs = Date.now();
    for (const d of legacyMutesDocs) {
      if (d.data?.target_key) {
        const mKey = `${d.data.target_key}::${d.data.room_id || '*'}`;
        if (Number(d.data.expires_at) > nowInitTs) {
          store.mutesByKey.set(mKey, d.data);
          enqueueSet('muted_users', safeDocId(mKey), d.data, true);
        }
        enqueueDelete('mutes', d.id);
      }
    }
    for (const d of mutedUsersDocs) {
      if (d.data?.target_key) {
        const mKey = `${d.data.target_key}::${d.data.room_id || '*'}`;
        if (Number(d.data.expires_at) <= nowInitTs) {
          enqueueDelete('muted_users', d.id);
        } else {
          store.mutesByKey.set(mKey, d.data);
        }
      }
    }

    for (const d of pmDocs) {
      const id = Number(d.id) || Number(d.data?.id);
      if (id) {
        store.privateMessagesById.set(id, { id, ...d.data });
        store.counters.private_messages = Math.max(store.counters.private_messages, id);
      }
    }

    for (const d of friendsDocs) {
      if (d.data?.user_key && d.data?.friend_key) {
        store.friendshipsByKey.set(`${d.data.user_key}::${d.data.friend_key}`, d.data);
      }
    }

    for (const d of wallDocs) {
      const data = d.data || {};
      if (String(d.id).startsWith('news_') || data.post_type === 'news') {
        const nid = Number(data.id || String(d.id).replace('news_', ''));
        if (nid) {
          store.newsById.set(nid, {
            ...data,
            id: nid,
            liked_by: Array.isArray(data.liked_by) ? data.liked_by.map((x) => String(x || '')).filter(Boolean) : [],
            likes_count: Number(data.likes_count) || 0,
            comments: Array.isArray(data.comments) ? data.comments : []
          });
          store.counters.news = Math.max(store.counters.news, nid);
        }
        continue;
      }
      if (String(d.id).startsWith('gift_') || data.post_type === 'gift_tx') {
        const gid = Number(data.id || String(d.id).replace('gift_', ''));
        if (gid) {
          store.giftsById.set(gid, { ...data, id: gid });
          store.counters.gifts = Math.max(store.counters.gifts, gid);
        }
        continue;
      }
      const id = Number(d.id) || Number(data.id);
      if (id) {
        store.wallPostsById.set(id, { id, ...data });
        store.counters.wall_posts = Math.max(store.counters.wall_posts, id);
      }
    }

    for (const d of reportsDocs) {
      const data = d.data || {};
      if (String(d.id).startsWith('log_') || data.log_type === 'admin_log') {
        const lid = Number(data.id || String(d.id).replace('log_', ''));
        if (lid) {
          store.adminLogsById.set(lid, { ...data, id: lid });
          store.counters.admin_logs = Math.max(store.counters.admin_logs, lid);
        }
        continue;
      }
      if (String(d.id).startsWith('pml_') || data.log_type === 'pm_link_alert') {
        const pid = Number(data.id || String(d.id).replace('pml_', ''));
        if (pid) {
          store.pmLinkAlertsById.set(pid, { ...data, id: pid });
          store.counters.pm_link_alerts = Math.max(store.counters.pm_link_alerts, pid);
        }
        continue;
      }
      if (String(d.id).startsWith('vio_') || data.log_type === 'violation_log') {
        const vid = Number(data.id || String(d.id).replace('vio_', ''));
        if (vid) {
          store.violationLogsById.set(vid, { ...data, id: vid });
          store.counters.violation_logs = Math.max(store.counters.violation_logs || 0, vid);
        }
        continue;
      }
      if (String(d.id).startsWith('rban_') || data.log_type === 'room_ban') {
        if (data.room_id && data.target_key) {
          store.roomBansByKey.set(`${data.room_id}::${data.target_key}`, data);
        }
        continue;
      }
      const id = Number(d.id) || Number(data.id);
      if (id) {
        store.reportsById.set(id, { id, ...data });
        store.counters.reports = Math.max(store.counters.reports, id);
      }
    }

    for (const d of notifDocs) {
      const id = Number(d.id) || Number(d.data?.id);
      if (id) {
        store.notificationsById.set(id, { id, ...d.data });
        store.counters.notifications = Math.max(store.counters.notifications, id);
      }
    }

    const sessionCleanupIds = [];
    const nowSessionTs = Date.now();
    for (const d of sessionsDocs || []) {
      const sess = normalizeSessionDoc(d.id, d.data || {});
      if (!sess.id) continue;
      const isExpired = sess.expires_at && sess.expires_at <= nowSessionTs;
      const isOldRevoked =
        sess.revoked && sess.revoked_at && nowSessionTs - toMs(sess.revoked_at) > 7 * 24 * 60 * 60 * 1000;
      if (isExpired || isOldRevoked) {
        sessionCleanupIds.push(sess.id);
      } else {
        store.sessionsById.set(sess.id, sess);
      }
    }
    if (sessionCleanupIds.length > 0) {
      enqueueBatchDelete('user_sessions', sessionCleanupIds);
    }

    for (const d of scheduledMsgDocs || []) {
      const item = normalizeScheduledMessageDoc(d.id, d.data || {});
      if (item.id) store.scheduledMessagesById.set(item.id, item);
    }
    for (const d of staffActivityDocs || []) {
      const act = normalizeStaffActivityDoc(d.data?.user_key || d.id, d.data || {});
      if (act.user_key) store.staffActivityByKey.set(act.user_key, act);
    }

    ensureSupremeOwnersInStore();

    // One-time lossless migration from legacy chunked bundles back to direct Firestore collections
    let legacyMigrationRes = { migrated: false, migratedDocs: 0, cleanedDocs: 0, hasSiteSettingsDoc };
    if (legacyBundleChunkDocs.length > 0 || legacyBundleDocIds.length > 0) {
      legacyMigrationRes = await migrateLegacyBundleDocsToCollections(
        legacyBundleChunkDocs,
        legacyBundleDocIds,
        { hasSiteSettingsDoc }
      );
      if (legacyMigrationRes.hasSiteSettingsDoc) {
        hasSiteSettingsDoc = true;
      }
      // Trim messages in RAM only after persisting any missing migrated messages
      if (store.messagesById.size > MAX_CACHED_MESSAGES) {
        const sortedMsgs = Array.from(store.messagesById.entries()).sort(
          (a, b) =>
            (Number(a[1]?.created_at_ms) || 0) - (Number(b[1]?.created_at_ms) || 0) ||
            (Number(a[1]?.id) || 0) - (Number(b[1]?.id) || 0)
        );
        const dropCount = sortedMsgs.length - MAX_CACHED_MESSAGES;
        for (let i = 0; i < dropCount; i += 1) {
          store.messagesById.delete(sortedMsgs[i][0]);
        }
      }
      ensureSupremeOwnersInStore();
    }

    // Zero-Reset Policy for 15-rank hierarchy + one-time canonical restoration:
    // Restore canonical 15 rank names, order, colors, and permissions once while
    // strictly preserving any uploaded rank icons (`image_url` / custom `icon`) and member roles.
    const legacyKeysToDelete = [];
    for (const k of [...store.ranksByKey.keys()]) {
      if (Object.prototype.hasOwnProperty.call(LEGACY_ROLE_MIGRATION_MAP, k)) {
        store.ranksByKey.delete(k);
        legacyKeysToDelete.push(k);
      }
    }
    if (legacyKeysToDelete.length > 0) {
      await fsBatchDelete('ranks', legacyKeysToDelete);
    }

    const shouldRestoreCanonicalRanks =
      store.ranksByKey.size === 0 || !store.siteSettings.ranks_15_canonical_restored_v1;
    if (shouldRestoreCanonicalRanks) {
      const isUploadedRankIcon = (val) => {
        const s = String(val || '').trim();
        return (
          s.startsWith('data:image/') ||
          s.startsWith('/uploads/') ||
          s.startsWith('/api/profile-media/') ||
          s.startsWith('https://') ||
          s.startsWith('http://')
        );
      };
      const rankSeedBatch = [];
      for (const dr of DEFAULT_RANKS) {
        const existing = store.ranksByKey.get(dr.key) || {};
        const preservedIcon = isUploadedRankIcon(existing.icon) ? existing.icon : dr.icon;
        const preservedImageUrl = sanitizeSafeUrl(existing.image_url || '') || dr.image_url || '';
        const merged = {
          ...existing,
          ...dr,
          icon: preservedIcon,
          image_url: preservedImageUrl,
          assignable_roles: Array.isArray(existing.assignable_roles) ? existing.assignable_roles : dr.assignable_roles,
          created_at: existing.created_at || dr.created_at || nowIso()
        };
        const norm = normalizeRankDoc(dr.key, merged);
        store.ranksByKey.set(norm.key, norm);
        rankSeedBatch.push({ docId: norm.key, data: norm, merge: true });
      }
      if (rankSeedBatch.length > 0) {
        await fsBatchSet('ranks', rankSeedBatch);
      }
      if (!store.siteSettings.ranks_15_canonical_restored_v1) {
        store.siteSettings.ranks_15_canonical_restored_v1 = 1;
        await fsSetDoc('settings', 'site', { ranks_15_canonical_restored_v1: 1 }, true);
      }
    }

    // Migrate any user holding legacy rank key without altering coins, points, or profile
    const migratedUsersBatch = [];
    for (const u of store.usersById.values()) {
      let targetRole = u.role;
      if (isSupremeOwnerEmail(u.email)) {
        targetRole = 'site_owner';
      } else if (targetRole === 'site_owner') {
        targetRole = 'co_owner';
      } else if (LEGACY_ROLE_MIGRATION_MAP[targetRole]) {
        targetRole = LEGACY_ROLE_MIGRATION_MAP[targetRole];
      } else if (store.ranksByKey.size > 0 && (!store.ranksByKey.has(targetRole) || targetRole === 'guest')) {
        targetRole = 'member';
      }
      if (targetRole !== u.role) {
        u.role = targetRole;
        migratedUsersBatch.push({ docId: String(u.id), data: { role: targetRole }, merge: true });
      }
    }
    if (migratedUsersBatch.length > 0) {
      await fsBatchSet('users', migratedUsersBatch);
    }
    for (const m of store.messagesById.values()) {
      const mr = m.sender_role;
      if (LEGACY_ROLE_MIGRATION_MAP[mr]) {
        m.sender_role = LEGACY_ROLE_MIGRATION_MAP[mr];
        enqueueSet('messages', String(m.doc_id || m.id), { sender_role: m.sender_role }, true);
      }
    }

    // Zero-Reset Policy: seed site settings ONLY if document does not exist in Firestore
    if (!hasSiteSettingsDoc) {
      await fsSetDoc('settings', 'site', getPublicSiteSettingsForFirestore(store.siteSettings), true);
    }

    // Zero-Reset Policy: seed DEFAULT_ROOMS ONLY if rooms collection is completely empty on server
    if (store.roomsById.size === 0) {
      const roomBatch = [];
      for (const r of DEFAULT_ROOMS) {
        const norm = { ...r, isActive: true };
        store.roomsById.set(norm.id, norm);
        roomBatch.push({ docId: norm.id, data: norm, merge: true });
      }
      await fsBatchSet('rooms', roomBatch);
    }

    await fsSetDoc('counters', 'sequences', store.counters, true);

    ensureSupremeOwnersInStore();
    firestoreHydrated = true;
    localFallbackActive = false;
    degradedDefaultsActive = false;
    initialized = true;
    lastInitError = null;
    quotaExhaustedUntil = 0;
    quotaExhaustedMessage = null;
    lastFirestoreError = null;
    lastFirestoreSyncAt = nowIso();
    await writeAllOrganizedJsonFiles({ force: true });

    // Direct per-collection Firestore mode: every write goes straight to its collection & RAM is updated immediately
    if (!periodicJsonTimer) {
      periodicJsonTimer = setInterval(() => {
        if ((firestoreHydrated || hasVerifiedLocalBackup) && jsonSnapshotDirty) {
          writeAllOrganizedJsonFiles().catch(() => {});
        }
      }, 15000);
      if (typeof periodicJsonTimer.unref === 'function') periodicJsonTimer.unref();
    }
    console.log(
      `Cloud Firestore connected DIRECT ONE-SHOT (${fsMode} mode, direct collections, no bundling, migratedDocs=${legacyMigrationRes.migratedDocs}, cleanedBundleDocs=${legacyMigrationRes.cleanedDocs}) -> project=${FIREBASE_PROJECT_ID}, database=${FIRESTORE_DATABASE_ID} | JSON dir=${JSON_DATA_DIR} | users=${store.usersById.size}, rooms=${store.roomsById.size}, messages=${store.messagesById.size}, ranks=${store.ranksByKey.size}, sessions=${store.sessionsById.size}`
    );
  })().catch((err) => {
    cleanupPendingListeners();
    initPromise = null;
    if (!lastInitError) lastInitError = err?.message || String(err);
    throw err;
  });

  return initPromise;
}

function getStorageStatus() {
  let jsonFiles = [];
  try {
    ensureJsonDataDir();
    jsonFiles = fs
      .readdirSync(JSON_DATA_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => {
        const st = fs.statSync(path.join(JSON_DATA_DIR, f));
        return { name: f, sizeBytes: st.size, updatedAt: st.mtime.toISOString() };
      });
  } catch {
    jsonFiles = [];
  }
  const quotaExhausted = isQuotaCooldownActive();
  return {
    provider: 'firebase-firestore',
    mode: fsMode,
    firestoreHealthy: firestoreHydrated && !lastFirestoreError && !quotaExhausted,
    firestoreHydrated,
    isHydrated: firestoreHydrated,
    localFallbackActive,
    hasVerifiedLocalBackup,
    degradedDefaultsActive,
    persistentListeners: false,
    bundleModeActive: false,
    lastBundleSavedAt: null,
    bundleChunkCounts: {},
    quotaExhausted,
    quotaCooldownUntil: quotaExhausted ? new Date(quotaExhaustedUntil).toISOString() : null,
    initError: lastInitError,
    initAttempts: initAttemptCount,
    lastFirestoreError,
    lastFirestoreSyncAt,
    projectId: FIREBASE_PROJECT_ID,
    databaseId: FIRESTORE_DATABASE_ID,
    jsonDataDir: JSON_DATA_DIR,
    jsonFiles,
    lastJsonSavedAt,
    initialized,
    counts: {
      users: store.usersById.size,
      guests: store.guestsByKey.size,
      messages: store.messagesById.size,
      rooms: store.roomsById.size,
      ranks: store.ranksByKey.size,
      customFrames: store.customFramesById.size,
      giftsCatalog: getGiftsCatalog().length,
      news: store.newsById.size,
      gifts: store.giftsById.size,
      bans: store.bansByKey.size,
      bannedDevices: store.bannedDevicesById.size,
      sessions: store.sessionsById.size,
      media: store.profileMediaById.size
    }
  };
}

// ==========================================
// DYNAMIC RANKS & PERMISSIONS HELPERS
// ==========================================
function mapRankRow(row) {
  if (!row) return null;
  const power = Math.max(1, Math.min(15, Number(row.power) || 1));
  const isOwner = row.key === 'site_owner';
  const permissions = {};
  for (const p of ALL_RANK_PERMISSIONS) {
    permissions[p] = isOwner || row[`perm_${p}`] === 1;
  }
  if (permissions.delete_msg || permissions.clear_room) {
    permissions.delete_msg = Boolean(permissions.delete_msg);
    permissions.clear_room = Boolean(permissions.clear_room);
  }
  return {
    key: row.key,
    label: row.label,
    icon:
      row.icon !== undefined
        ? row.key === 'member' && row.icon === '⭐'
          ? ''
          : String(row.icon)
        : row.key === 'member'
          ? ''
          : '⭐',
    badge_style: row.badge_style || 'royal_shield',
    image_url: row.image_url || '',
    bg_color: row.bg_color || '#334155',
    text_color: row.text_color || '#ffffff',
    power,
    tier_order: Number(row.tier_order) || power,
    is_system: row.is_system === 1,
    max_assignable_rank: isOwner
      ? 15
      : row.max_assignable_rank !== undefined
        ? Math.max(0, Math.min(14, Number(row.max_assignable_rank) || 0))
        : row.perm_set_rank === 1
          ? Math.max(0, power - 1)
          : 0,
    assignable_roles: isOwner
      ? []
      : Array.isArray(row.assignable_roles)
        ? row.assignable_roles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest')
        : [],
    permissions
  };
}

function getAllRanks() {
  return [...store.ranksByKey.values()]
    .sort(
      (a, b) =>
        (Number(b.power) || 0) - (Number(a.power) || 0) ||
        (Number(b.tier_order) || 0) - (Number(a.tier_order) || 0) ||
        String(a.created_at || '').localeCompare(String(b.created_at || ''))
    )
    .map(mapRankRow);
}

function getRankByKey(key) {
  const row = store.ranksByKey.get(key);
  if (row) return mapRankRow(row);
  if (key === 'guest') {
    return mapRankRow(DEFAULT_RANKS.find((r) => r.key === 'guest'));
  }
  const member = store.ranksByKey.get('member');
  return mapRankRow(member) || mapRankRow(DEFAULT_RANKS.find((r) => r.key === 'member'));
}

function getRankPower(role) {
  const row = store.ranksByKey.get(role);
  return row ? Math.max(1, Math.min(15, Number(row.power) || 1)) : 1;
}

function getMaxAssignablePower(role) {
  if (role === 'site_owner') return 15;
  const row = store.ranksByKey.get(role);
  if (!row || role === 'guest') return -1;
  const ownPower = Math.max(1, Math.min(15, Number(row.power) || 1));
  if (row.max_assignable_rank !== undefined) {
    const ceiling = Math.max(0, Number(row.max_assignable_rank) || 0);
    if (ceiling <= 0) return -1;
    return Math.min(ownPower - 1, ceiling);
  }
  if (row.perm_set_rank === 1) {
    return Math.max(0, ownPower - 1);
  }
  return -1;
}

function canAssignRankTo(actorRole, targetRoleKey, { roomId = null, actorUserId = null } = {}) {
  if (!targetRoleKey || !isValidRank(targetRoleKey) || targetRoleKey === 'site_owner' || targetRoleKey === 'guest') {
    return false;
  }
  if (actorRole === 'site_owner') return true;
  const row = store.ranksByKey.get(actorRole);
  if (row && actorRole !== 'guest') {
    const ownPower = getRankPower(actorRole);
    const targetPower = getRankPower(targetRoleKey);
    if (targetPower < ownPower) {
      const allowedList = Array.isArray(row.assignable_roles) ? row.assignable_roles : [];
      if (allowedList.includes(targetRoleKey)) return true;
      const maxPower = getMaxAssignablePower(actorRole);
      if (maxPower > 0 && targetPower <= maxPower) return true;
    }
  }
  if (roomId && actorUserId) {
    const rm = store.roomsById.get(roomId);
    if (rm && rm.owner_user_id && Number(rm.owner_user_id) === Number(actorUserId)) {
      if (rm.owner_perms?.assign_roles) {
        const roomAllowed = Array.isArray(rm.owner_allowed_roles) ? rm.owner_allowed_roles : [];
        if (roomAllowed.includes(targetRoleKey)) return true;
      }
    }
  }
  return false;
}

function hasUpgradePrivilege(role) {
  if (!role || role === 'guest') return false;
  if (role === 'site_owner') return true;
  const row = store.ranksByKey.get(role);
  if (!row) return false;
  const ownPower = getRankPower(role);
  if (getMaxAssignablePower(role) > 0) return true;
  const allowedList = Array.isArray(row.assignable_roles) ? row.assignable_roles : [];
  return allowedList.some((rk) => rk && rk !== 'site_owner' && rk !== 'guest' && isValidRank(rk) && getRankPower(rk) < ownPower);
}

function hasMiniPanelAccess(role) {
  return role === 'site_owner';
}

function getRankSortWeight(role) {
  const row = store.ranksByKey.get(role);
  return row ? (Number(row.power) || 0) * 100 + (Number(row.tier_order) || 0) : 0;
}

function isValidRank(role) {
  if (!role || role === 'guest') return false;
  return store.ranksByKey.has(role);
}

const VALID_PERM_COLUMNS = Object.fromEntries(ALL_RANK_PERMISSIONS.map((p) => [p, `perm_${p}`]));

function hasPermission(role, permName) {
  if (!role) return false;
  if (role === 'site_owner') return true;
  const col = VALID_PERM_COLUMNS[permName];
  if (!col) return false;
  const row = store.ranksByKey.get(role);
  return Boolean(row && row[col] === 1);
}

function sanitizeHexColor(val, fallback) {
  const s = String(val || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(s) ? s : fallback;
}

function sanitizeRankImageUrl(rawUrl) {
  return sanitizeSafeUrl(rawUrl, { allowDataImage: true, maxLen: 500 });
}

function createRank({
  key,
  label,
  icon,
  badgeStyle,
  imageUrl,
  bgColor,
  textColor,
  power,
  maxAssignableRank,
  assignableRoles,
  permissions = {}
}) {
  const cleanLabel = sanitizePlainText(label || '', 32);
  if (cleanLabel.length < 2) return { error: 'اسم الرتبة يجب أن يكون حرفين على الأقل.' };
  const safeKey =
    String(key || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .slice(0, 36) || `rank_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

  if (store.ranksByKey.has(safeKey)) return { error: 'مفتاح هذه الرتبة موجود مسبقاً.' };

  const clampedPower = Math.max(1, Math.min(14, Number(power) || 2));
  const cleanAssignableRoles = Array.isArray(assignableRoles)
    ? assignableRoles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest').slice(0, 40)
    : [];
  const rawMaxAssign =
    maxAssignableRank !== undefined ? Number(maxAssignableRank) || 0 : permissions.set_rank ? Math.max(0, clampedPower - 1) : 0;
  const clampedMaxAssign = Math.max(0, Math.min(14, rawMaxAssign));

  const permFields = {};
  for (const p of ALL_RANK_PERMISSIONS) {
    if (p === 'clear_room') {
      permFields.perm_clear_room = permissions.clear_room !== undefined ? (permissions.clear_room ? 1 : 0) : (permissions.delete_msg ? 1 : 0);
    } else if (p === 'delete_msg') {
      permFields.perm_delete_msg = permissions.delete_msg !== undefined ? (permissions.delete_msg ? 1 : 0) : (permissions.clear_room ? 1 : 0);
    } else {
      permFields[`perm_${p}`] = permissions[p] ? 1 : 0;
    }
  }
  if (clampedMaxAssign > 0 || cleanAssignableRoles.length > 0) {
    permFields.perm_set_rank = 1;
  } else if (maxAssignableRank !== undefined) {
    permFields.perm_set_rank = 0;
  }

  const docObj = {
    key: safeKey,
    label: cleanLabel,
    icon: sanitizePlainText(icon || '⭐', 8) || '⭐',
    badge_style: String(badgeStyle || 'royal_shield').trim().slice(0, 40) || 'royal_shield',
    image_url: sanitizeRankImageUrl(imageUrl),
    bg_color: sanitizeHexColor(bgColor, '#334155'),
    text_color: sanitizeHexColor(textColor, '#ffffff'),
    power: clampedPower,
    tier_order: clampedPower,
    is_system: 0,
    ...permFields,
    max_assignable_rank: clampedMaxAssign,
    assignable_roles: cleanAssignableRoles,
    created_at: nowIso()
  };

  store.ranksByKey.set(safeKey, docObj);
  enqueueSet('ranks', safeKey, docObj);
  return { rank: getRankByKey(safeKey) };
}

function updateRank(key, { label, icon, badgeStyle, imageUrl, bgColor, textColor, power, maxAssignableRank, assignableRoles, permissions }) {
  const existing = store.ranksByKey.get(key);
  if (!existing) return { error: 'الرتبة غير موجودة.' };

  const nextLabel = label !== undefined && sanitizePlainText(label, 32) ? sanitizePlainText(label, 32) : existing.label;
  const nextIcon = icon !== undefined ? sanitizePlainText(icon, 8) || '⭐' : existing.icon;
  const nextBadgeStyle =
    badgeStyle !== undefined && String(badgeStyle).trim()
      ? String(badgeStyle).trim().slice(0, 40)
      : existing.badge_style || 'royal_shield';
  const nextImg = imageUrl !== undefined ? sanitizeRankImageUrl(imageUrl) : existing.image_url;
  const nextBg = bgColor !== undefined ? sanitizeHexColor(bgColor, existing.bg_color) : existing.bg_color;
  const nextText = textColor !== undefined ? sanitizeHexColor(textColor, existing.text_color) : existing.text_color;

  let nextPower = existing.power;
  if (key === 'site_owner') {
    nextPower = 15;
  } else if (key === 'guest') {
    nextPower = 1;
  } else if (power !== undefined) {
    nextPower = Math.max(1, Math.min(14, Number(power) || existing.power));
  }

  const p = permissions || {};
  const isOwner = key === 'site_owner';
  let nextMaxAssign = isOwner
    ? 15
    : maxAssignableRank !== undefined
      ? Math.max(0, Math.min(14, Number(maxAssignableRank) || 0))
      : existing.max_assignable_rank !== undefined
        ? Math.min(14, Number(existing.max_assignable_rank) || 0)
        : Math.max(0, nextPower - 1);
  let nextAssignableRoles = isOwner
    ? []
    : Array.isArray(assignableRoles)
      ? assignableRoles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner' && r !== 'guest').slice(0, 40)
      : Array.isArray(existing.assignable_roles)
        ? existing.assignable_roles
        : [];

  const permPatch = {};
  for (const permName of ALL_RANK_PERMISSIONS) {
    const col = `perm_${permName}`;
    if (isOwner) {
      permPatch[col] = 1;
    } else if (p[permName] !== undefined) {
      permPatch[col] = p[permName] ? 1 : 0;
    } else if (permName === 'clear_room' && p.delete_msg !== undefined) {
      permPatch[col] = p.delete_msg ? 1 : 0;
    } else if (permName === 'delete_msg' && p.clear_room !== undefined) {
      permPatch[col] = p.clear_room ? 1 : 0;
    } else {
      permPatch[col] = existing[col] ? 1 : 0;
    }
  }

  if (key === 'guest') {
    nextMaxAssign = 0;
    nextAssignableRoles = [];
    permPatch.perm_set_rank = 0;
  } else if (!isOwner) {
    if (maxAssignableRank !== undefined || Array.isArray(assignableRoles)) {
      permPatch.perm_set_rank = nextMaxAssign > 0 || nextAssignableRoles.length > 0 ? 1 : 0;
    } else if (p.set_rank !== undefined) {
      if (!p.set_rank) {
        nextMaxAssign = 0;
        nextAssignableRoles = [];
        permPatch.perm_set_rank = 0;
      } else if (nextMaxAssign === 0 && nextAssignableRoles.length === 0) {
        nextMaxAssign = Math.max(0, nextPower - 1);
      }
    }
  }

  const updated = {
    ...existing,
    label: nextLabel,
    icon: nextIcon,
    badge_style: nextBadgeStyle,
    image_url: nextImg,
    bg_color: nextBg,
    text_color: nextText,
    power: nextPower,
    ...permPatch,
    max_assignable_rank: nextMaxAssign,
    assignable_roles: nextAssignableRoles
  };

  store.ranksByKey.set(key, updated);
  enqueueSet('ranks', key, updated);
  return { rank: getRankByKey(key) };
}

function deleteRank(key) {
  const existing = store.ranksByKey.get(key);
  if (!existing) return { error: 'الرتبة غير موجودة.' };
  if (existing.is_system === 1) return { error: 'لا يمكن حذف الرتب الأساسية للنظام.' };

  const affectedUserIds = [];
  for (const u of store.usersById.values()) {
    if (u.role === key) {
      u.role = 'member';
      affectedUserIds.push(u.id);
      enqueueSet('users', String(u.id), { role: 'member' }, true);
    }
  }
  for (const m of store.messagesById.values()) {
    if (m.sender_role === key) {
      m.sender_role = 'member';
      enqueueSet('messages', String(m.doc_id || m.id), { sender_role: 'member' }, true);
    }
  }

  store.ranksByKey.delete(key);
  enqueueDelete('ranks', key);
  return { ok: true, affectedUserIds };
}

// ==========================================
// CUSTOM EMOJIS & STICKERS HELPERS
// ==========================================
function normalizeEmojiCode(rawCode) {
  let cleaned = String(rawCode || '').trim().replace(/\s+/g, '_').slice(0, 28);
  if (!cleaned) return '';
  if (!cleaned.startsWith(':')) cleaned = `:${cleaned}`;
  if (!cleaned.endsWith(':')) cleaned = `${cleaned}:`;
  return cleaned;
}

const VALID_EMOJI_CATEGORIES = new Set(['faces', 'hearts', 'arabic_stickers', 'animated', 'custom']);

function normalizeEmojiCategory(cat, fallback = 'custom') {
  const c = String(cat || '').trim();
  return VALID_EMOJI_CATEGORIES.has(c) ? c : fallback;
}

function getAllCustomEmojis() {
  return [...store.customEmojisById.values()].sort((a, b) => {
    const ao = Number.isFinite(Number(a.sort_order)) ? Number(a.sort_order) : Number.MAX_SAFE_INTEGER;
    const bo = Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return Number(b.id) - Number(a.id);
  });
}

function addCustomEmoji({ code, imageUrl, isAnimated, category, createdBy }) {
  const norm = normalizeEmojiCode(code);
  if (norm.length < 3) return { error: 'أدخل رمز اختصار الإيموجي (مثال: :وردة:).' };
  const cleanUrl = String(imageUrl || '').trim();
  if (!cleanUrl || (!cleanUrl.startsWith('/uploads/emojis/') && !cleanUrl.startsWith('/api/profile-media/'))) {
    return { error: 'يرجى رفع صورة الإيموجي أو الملصق أولاً.' };
  }
  for (const e of store.customEmojisById.values()) {
    if (String(e.code || '').toLowerCase() === norm.toLowerCase()) {
      return { error: `الرمز "${norm}" مستخدم مسبقاً.` };
    }
  }

  const detectedAnimated = Boolean(isAnimated) || /\.(gif|webp|apng|svg)(\?|$)/i.test(cleanUrl);
  const cat = normalizeEmojiCategory(category, 'custom');
  let minOrder = 0;
  for (const existing of store.customEmojisById.values()) {
    const ord = Number(existing.sort_order);
    if (Number.isFinite(ord) && ord <= minOrder) minOrder = ord - 1;
  }
  const id = nextSeq('custom_emojis');
  const emoji = {
    id,
    code: norm,
    image_url: cleanUrl,
    is_animated: detectedAnimated,
    category: cat,
    sort_order: minOrder,
    created_by: createdBy || '',
    created_at: nowIso()
  };
  store.customEmojisById.set(id, emoji);
  enqueueSet('custom_emojis', String(id), emoji);
  return { emoji };
}

function updateCustomEmoji(id, patch = {}) {
  const numId = Number(id);
  if (Number.isNaN(numId)) return { error: 'معرف الإيموجي غير صالح.' };
  const existing = store.customEmojisById.get(numId);
  if (!existing) return { error: 'الإيموجي غير موجود.' };
  const next = {
    ...existing,
    ...(patch.category !== undefined ? { category: normalizeEmojiCategory(patch.category, existing.category || 'custom') } : {}),
    ...(patch.sort_order !== undefined && Number.isFinite(Number(patch.sort_order))
      ? { sort_order: Math.round(Number(patch.sort_order)) }
      : {})
  };
  store.customEmojisById.set(numId, next);
  enqueueSet('custom_emojis', String(numId), next, true);
  return { emoji: next };
}

function syncCustomEmojiOrdersAndCategories(updates = []) {
  if (!Array.isArray(updates) || !updates.length) return getAllCustomEmojis();
  for (const item of updates) {
    const numId = Number(item?.id);
    if (Number.isNaN(numId)) continue;
    const existing = store.customEmojisById.get(numId);
    if (!existing) continue;
    const nextCat = item?.category !== undefined
      ? normalizeEmojiCategory(item.category, existing.category || 'custom')
      : (existing.category || 'custom');
    const nextOrder = item?.sort_order !== undefined && Number.isFinite(Number(item.sort_order))
      ? Math.round(Number(item.sort_order))
      : existing.sort_order;
    if (existing.category !== nextCat || existing.sort_order !== nextOrder) {
      const next = {
        ...existing,
        category: nextCat,
        ...(Number.isFinite(Number(nextOrder)) ? { sort_order: Number(nextOrder) } : {})
      };
      store.customEmojisById.set(numId, next);
      enqueueSet('custom_emojis', String(numId), next, true);
    }
  }
  return getAllCustomEmojis();
}

function deleteCustomEmoji(id) {
  const numId = Number(id);
  if (Number.isNaN(numId)) return false;
  const existing = store.customEmojisById.get(numId);
  if (existing?.image_url && String(existing.image_url).startsWith('/api/profile-media/')) {
    const mediaId = String(existing.image_url).replace('/api/profile-media/', '').split('?')[0];
    if (mediaId) deleteProfileMedia(mediaId);
  }
  store.customEmojisById.delete(numId);
  enqueueDelete('custom_emojis', String(numId));
  return true;
}

// ==========================================
// CUSTOM STORE FRAMES CATALOG (SEPARATE DOCUMENTS IN `custom_frames`)
// ==========================================
function normalizeCustomFrameDoc(docId, item) {
  if (!item || !item.imageUrl) return null;
  const id = String(item.id || docId || '').trim();
  if (!id) return null;
  const price = Math.max(0, Number(item.price) || 0);
  const isFree = Boolean(item.isFree || price === 0);
  return {
    id,
    label: String(item.label || 'إطار مخصص').trim().slice(0, 60),
    imageUrl: String(item.imageUrl || '').trim(),
    price: isFree ? 0 : price,
    isFree,
    durationType: item.durationType === 'monthly' ? 'monthly' : 'permanent',
    tier: isFree ? 'free' : 'ruby',
    isCustom: true,
    preview: sanitizeHexColor(item.preview, '#3b82f6'),
    createdBy: String(item.createdBy || ''),
    createdAt: String(item.createdAt || nowIso())
  };
}

function loadCustomFramesCatalogFromDoc(docData) {
  store.customFramesById.clear();
  const rawItems = docData?.items;
  const items = Array.isArray(rawItems)
    ? rawItems
    : rawItems && typeof rawItems === 'object'
      ? Object.values(rawItems)
      : [];
  for (const item of items) {
    const norm = normalizeCustomFrameDoc(item?.id, item);
    if (norm) store.customFramesById.set(norm.id, norm);
  }
}

function getAllCustomFrames() {
  return [...store.customFramesById.values()].sort((a, b) =>
    String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
  );
}

function addCustomFrame({ label, imageUrl, price = 0, isFree = false, durationType = 'permanent', preview = '#3b82f6', createdBy = '' }) {
  const cleanLabel = String(label || '').trim().slice(0, 60);
  const cleanUrl = String(imageUrl || '').trim();
  if (cleanLabel.length < 2) return { error: 'أدخل اسم الإطار (حرفان على الأقل).' };
  const isAllowedFrameUrl =
    cleanUrl.startsWith('/uploads/frames/') ||
    cleanUrl.startsWith('/api/profile-media/') ||
    cleanUrl.startsWith('https://');
  if (!cleanUrl || !isAllowedFrameUrl) {
    return { error: 'يرجى رفع صورة الإطار (GIF / WebP / PNG) أولاً.' };
  }
  const resolvedPrice = isFree ? 0 : Math.max(0, Math.round(Number(price) || 0));
  const resolvedFree = Boolean(isFree || resolvedPrice === 0);
  const id = `cframe_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const frame = {
    id,
    label: cleanLabel,
    imageUrl: cleanUrl,
    price: resolvedPrice,
    isFree: resolvedFree,
    durationType: durationType === 'monthly' ? 'monthly' : 'permanent',
    tier: resolvedFree ? 'free' : 'ruby',
    isCustom: true,
    preview: sanitizeHexColor(preview, '#3b82f6'),
    createdBy: String(createdBy || ''),
    createdAt: nowIso()
  };
  store.customFramesById.set(id, frame);
  enqueueSet('custom_frames', id, frame, false);
  return { frame };
}

function deleteCustomFrame(frameId) {
  const id = String(frameId || '').trim();
  const existing = store.customFramesById.get(id);
  if (!existing) return false;
  if (existing.imageUrl && existing.imageUrl.startsWith('/api/profile-media/')) {
    const mediaId = existing.imageUrl.replace('/api/profile-media/', '').split('?')[0];
    if (mediaId) {
      Promise.resolve(deleteProfileMedia(mediaId)).catch(() => {});
    }
  }
  store.customFramesById.delete(id);
  enqueueDelete('custom_frames', id);
  const affectedUserIds = [];
  for (const u of store.usersById.values()) {
    let changed = false;
    const patch = {};
    if (u.avatar_frame === id) {
      u.avatar_frame = 'none';
      patch.avatar_frame = 'none';
      changed = true;
    }
    if (Array.isArray(u.owned_frames) && u.owned_frames.includes(id)) {
      u.owned_frames = u.owned_frames.filter((x) => x !== id);
      patch.owned_frames = u.owned_frames;
      changed = true;
    }
    if (u.owned_frames_meta && u.owned_frames_meta[id]) {
      delete u.owned_frames_meta[id];
      patch.owned_frames_meta = u.owned_frames_meta;
      changed = true;
    }
    if (changed) {
      affectedUserIds.push(u.id);
      enqueueSet('users', String(u.id), patch, true);
    }
  }
  return { ok: true, affectedUserIds };
}

// ==========================================
// GIFTS CATALOG HELPERS (SEPARATE DOCUMENTS IN `gifts_catalog`)
// ==========================================
function normalizeGiftCatalogDoc(docId, g, fallbackOrder = 0) {
  const name = String(g?.name || '').trim().slice(0, 60);
  if (!name) return null;
  const cleanId =
    String(g?.id || docId || `gift_${fallbackOrder + 1}`)
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 40) || `gift_${fallbackOrder + 1}`;
  return {
    id: cleanId,
    name,
    emoji: String(g?.emoji || '🎁').trim().slice(0, 12) || '🎁',
    cost: Math.max(1, Math.min(100000, Math.round(Number(g?.cost) || 50))),
    reward: Math.max(0, Math.min(100000, Math.round(Number(g?.reward) || 25))),
    tier: ['classic', 'warm', 'vip', 'royal', 'legend'].includes(String(g?.tier)) ? String(g.tier) : 'classic',
    color: sanitizeHexColor(g?.color, '#e11d48'),
    sort_order: Number.isFinite(Number(g?.sort_order)) ? Number(g.sort_order) : fallbackOrder
  };
}

function loadCustomGiftsCatalogFromDoc(docData) {
  store.giftsCatalogById.clear();
  if (!docData || !Array.isArray(docData.items)) return;
  docData.items.forEach((g, idx) => {
    const norm = normalizeGiftCatalogDoc(g?.id, g, idx);
    if (norm) store.giftsCatalogById.set(norm.id, norm);
  });
}

function getGiftsCatalog() {
  if (store.giftsCatalogById.size > 0) {
    return [...store.giftsCatalogById.values()]
      .sort((a, b) => (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0))
      .map((g) => ({ ...g }));
  }
  return GIFT_CATALOG.map((g) => ({ ...g }));
}

function updateGiftsCatalog(items = []) {
  const clean = (Array.isArray(items) ? items : [])
    .map((g, idx) => normalizeGiftCatalogDoc(g?.id || `gift_${Date.now()}_${idx}`, g, idx))
    .filter(Boolean)
    .slice(0, 40);
  if (clean.length === 0) return { error: 'يجب الإبقاء على هدية واحدة على الأقل.' };
  const nextIds = new Set(clean.map((g) => g.id));
  for (const oldId of [...store.giftsCatalogById.keys()]) {
    if (!nextIds.has(oldId)) {
      enqueueDelete('gifts_catalog', oldId);
    }
  }
  store.giftsCatalogById.clear();
  for (const g of clean) {
    store.giftsCatalogById.set(g.id, g);
    enqueueSet('gifts_catalog', g.id, g, false);
  }
  return { gifts: getGiftsCatalog() };
}

// ==========================================
// SITE SETTINGS & THEME CMS HELPERS
// ==========================================
function getPublicSiteSettingsForFirestore(s = store.siteSettings) {
  const base = { ...DEFAULT_SITE_SETTINGS, ...s, id: 1, isPublic: true };
  const hasEnvKey = Boolean(String(process.env.GEMINI_API_KEY || '').trim());
  const hasKey = Boolean(hasEnvKey || String(base.welcome_bot_gemini_key || '').trim());
  base.welcome_bot_gemini_key = '';
  base.welcome_bot_has_gemini_key = hasKey;
  base.welcome_bot_env_key_configured = hasEnvKey;
  return base;
}

function getSiteSettings() {
  const merged = { ...DEFAULT_SITE_SETTINGS, ...store.siteSettings };
  const cleanName = String(merged.site_name || '').trim();
  if (!cleanName || cleanName === 'شات الغرف المباشر') {
    merged.site_name = 'شات العرب الاصيل';
  }
  return merged;
}

function getPublicSiteSettings(sOverride = null) {
  const s = sOverride ? { ...DEFAULT_SITE_SETTINGS, ...sOverride } : getSiteSettings();
  const cleanName = String(s.site_name || '').trim();
  if (!cleanName || cleanName === 'شات الغرف المباشر') {
    s.site_name = 'شات العرب الاصيل';
  }
  const hasEnvKey = Boolean(String(process.env.GEMINI_API_KEY || '').trim());
  const hasKey = Boolean(hasEnvKey || String(s.welcome_bot_gemini_key || '').trim());
  return {
    ...s,
    welcome_bot_gemini_key: '',
    welcome_bot_has_gemini_key: hasKey,
    welcome_bot_env_key_configured: hasEnvKey
  };
}

function updateSiteSettings(patch = {}) {
  const cur = getSiteSettings();
  const next = {
    id: 1,
    site_name: (() => {
      if (patch.site_name === undefined) return cur.site_name || 'شات العرب الاصيل';
      const clean = sanitizePlainText(patch.site_name, 60);
      if (!clean || clean === 'شات الغرف المباشر') return cur.site_name || 'شات العرب الاصيل';
      return clean;
    })(),
    site_description:
      patch.site_description !== undefined ? sanitizePlainText(patch.site_description, 180) : cur.site_description,
    site_logo: patch.site_logo !== undefined ? sanitizeSafeUrl(patch.site_logo, { maxLen: 2000 }) : cur.site_logo,
    iconUpdatedAt: (() => {
      if (patch.iconUpdatedAt !== undefined && Number.isFinite(Number(patch.iconUpdatedAt)) && Number(patch.iconUpdatedAt) > 0) {
        return Math.floor(Number(patch.iconUpdatedAt));
      }
      if (patch.site_logo !== undefined) {
        const nextLogo = sanitizeSafeUrl(patch.site_logo, { maxLen: 2000 });
        if (String(nextLogo || '').trim() !== String(cur.site_logo || '').trim()) {
          return Date.now();
        }
      }
      return Number(cur.iconUpdatedAt) || 0;
    })(),
    welcome_message:
      patch.welcome_message !== undefined ? sanitizePlainText(patch.welcome_message, 400) : cur.welcome_message,
    welcome_position: (() => {
      const p = patch.welcome_position !== undefined ? String(patch.welcome_position) : String(cur.welcome_position || 'chat');
      return ['top', 'bottom', 'chat'].includes(p) ? p : 'chat';
    })(),
    welcome_text_color:
      patch.welcome_text_color !== undefined
        ? sanitizeHexColor(patch.welcome_text_color, cur.welcome_text_color || '#fef3c7')
        : sanitizeHexColor(cur.welcome_text_color, '#fef3c7'),
    welcome_bg_color:
      patch.welcome_bg_color !== undefined
        ? sanitizeHexColor(patch.welcome_bg_color, cur.welcome_bg_color || '#0f2342')
        : sanitizeHexColor(cur.welcome_bg_color, '#0f2342'),
    welcome_font_size: (() => {
      const sz = patch.welcome_font_size !== undefined ? String(patch.welcome_font_size) : String(cur.welcome_font_size || 'medium');
      return ['small', 'medium', 'large'].includes(sz) ? sz : 'medium';
    })(),
    welcome_border_style: (() => {
      const bs = patch.welcome_border_style !== undefined ? String(patch.welcome_border_style) : String(cur.welcome_border_style || 'gold');
      return ['normal', 'gold', 'animated'].includes(bs) ? bs : 'gold';
    })(),
    owner_join_message:
      patch.owner_join_message !== undefined
        ? sanitizePlainText(patch.owner_join_message, 220)
        : String(cur.owner_join_message || ''),
    maintenance_mode:
      patch.maintenance_mode !== undefined ? (patch.maintenance_mode ? 1 : 0) : cur.maintenance_mode,
    top_bar_color:
      patch.top_bar_color !== undefined ? sanitizeHexColor(patch.top_bar_color, cur.top_bar_color) : cur.top_bar_color,
    bottom_bar_color:
      patch.bottom_bar_color !== undefined
        ? sanitizeHexColor(patch.bottom_bar_color, cur.bottom_bar_color)
        : cur.bottom_bar_color,
    button_color:
      patch.button_color !== undefined ? sanitizeHexColor(patch.button_color, cur.button_color) : cur.button_color,
    font_family: patch.font_family !== undefined ? sanitizePlainText(patch.font_family, 50) || 'Cairo' : cur.font_family,
    font_size:
      patch.font_size !== undefined ? Math.max(12, Math.min(22, Number(patch.font_size) || 14)) : cur.font_size,
    default_msg_font_family:
      patch.default_msg_font_family !== undefined
        ? sanitizePlainText(patch.default_msg_font_family, 50) || 'Cairo'
        : String(cur.default_msg_font_family || 'Cairo'),
    default_msg_font_size:
      patch.default_msg_font_size !== undefined
        ? Math.max(12, Math.min(20, Number(patch.default_msg_font_size) || 14))
        : Math.max(12, Math.min(20, Number(cur.default_msg_font_size) || 14)),
    default_msg_font_style: (() => {
      const st = patch.default_msg_font_style !== undefined ? String(patch.default_msg_font_style) : String(cur.default_msg_font_style || 'Normal');
      return ['Normal', 'Bold', 'Italic', 'BoldItalic'].includes(st) ? st : 'Normal';
    })(),
    default_msg_text_color: (() => {
      if (patch.default_msg_text_color === undefined) {
        const rawCur = String(cur.default_msg_text_color || '').trim();
        return rawCur ? sanitizeHexColor(rawCur, '') : '';
      }
      const raw = String(patch.default_msg_text_color || '').trim();
      if (!raw) return '';
      return /^#[0-9a-fA-F]{3,8}$/.test(raw) ? raw : '';
    })(),
    chat_emoji_size:
      patch.chat_emoji_size !== undefined
        ? Math.max(24, Math.min(120, Math.round(Number(patch.chat_emoji_size) || 28)))
        : Math.max(24, Math.min(120, Math.round(Number(cur.chat_emoji_size) || 28))),
    emoji_catalog_layout: (() => {
      const sanitizeLayout = (rawLay) => {
        if (!rawLay || typeof rawLay !== 'object' || Array.isArray(rawLay)) return null;
        const out = {};
        for (const sec of ['faces', 'hearts', 'arabic_stickers', 'animated', 'custom']) {
          const arr = Array.isArray(rawLay[sec]) ? rawLay[sec] : [];
          const seen = new Set();
          const cleanArr = [];
          for (const tok of arr) {
            const sTok = String(tok || '').trim().slice(0, 120);
            if (!sTok || seen.has(sTok)) continue;
            seen.add(sTok);
            cleanArr.push(sTok);
            if (cleanArr.length >= 400) break;
          }
          out[sec] = cleanArr;
        }
        return out;
      };
      if (patch.emoji_catalog_layout === undefined) {
        return cur.emoji_catalog_layout ? sanitizeLayout(cur.emoji_catalog_layout) : null;
      }
      if (patch.emoji_catalog_layout === null) return null;
      return sanitizeLayout(patch.emoji_catalog_layout);
    })(),
    custom_css: patch.custom_css !== undefined ? String(patch.custom_css).slice(0, 8000) : cur.custom_css,
    custom_html: patch.custom_html !== undefined ? String(patch.custom_html).slice(0, 8000) : cur.custom_html,
    lock_guest_images:
      patch.lock_guest_images !== undefined ? (patch.lock_guest_images ? 1 : 0) : cur.lock_guest_images ? 1 : 0,
    block_vpn: patch.block_vpn !== undefined ? (patch.block_vpn ? 1 : 0) : cur.block_vpn ? 1 : 0,
    banned_words:
      patch.banned_words !== undefined
        ? (Array.isArray(patch.banned_words)
            ? patch.banned_words
            : String(patch.banned_words || '').split(/[\n,،]+/)
          )
            .map((w) => String(w || '').trim().toLowerCase())
            .filter(Boolean)
            .slice(0, 200)
        : Array.isArray(cur.banned_words)
          ? cur.banned_words
          : [],
    online_boost:
      patch.online_boost !== undefined
        ? Math.max(0, Math.min(5000, Math.floor(Number(patch.online_boost) || 0)))
        : Math.max(0, Math.floor(Number(cur.online_boost) || 0)),
    lucky_box_enabled:
      patch.lucky_box_enabled !== undefined ? (patch.lucky_box_enabled ? 1 : 0) : cur.lucky_box_enabled !== 0 ? 1 : 0,
    lucky_box_min:
      patch.lucky_box_min !== undefined
        ? Math.max(10, Math.min(5000, Number(patch.lucky_box_min) || 50))
        : Number(cur.lucky_box_min) || 50,
    lucky_box_max:
      patch.lucky_box_max !== undefined
        ? Math.max(20, Math.min(10000, Number(patch.lucky_box_max) || 500))
        : Number(cur.lucky_box_max) || 500,
    referral_bonus:
      patch.referral_bonus !== undefined
        ? Math.max(0, Math.min(5000, Number(patch.referral_bonus) || 200))
        : Number(cur.referral_bonus ?? 200),
    quiz_bot_enabled:
      patch.quiz_bot_enabled !== undefined ? (patch.quiz_bot_enabled ? 1 : 0) : cur.quiz_bot_enabled !== 0 ? 1 : 0,
    quiz_bot_room_id:
      patch.quiz_bot_room_id !== undefined
        ? (sanitizePlainText(patch.quiz_bot_room_id, 64) || String(cur.quiz_bot_room_id || 'competitions'))
        : (String(cur.quiz_bot_room_id || 'competitions') || 'competitions'),
    quiz_interval_unit: (() => {
      const u = patch.quiz_interval_unit !== undefined ? String(patch.quiz_interval_unit) : String(cur.quiz_interval_unit || 'sec');
      return u === 'min' ? 'min' : 'sec';
    })(),
    quiz_interval_value: (() => {
      const unit = patch.quiz_interval_unit !== undefined
        ? (String(patch.quiz_interval_unit) === 'min' ? 'min' : 'sec')
        : (String(cur.quiz_interval_unit || 'sec') === 'min' ? 'min' : 'sec');
      if (patch.quiz_interval_value !== undefined) {
        const rawV = Number(patch.quiz_interval_value);
        if (unit === 'min') return Math.max(1, Math.min(60, Math.round(rawV) || 1));
        return Math.max(5, Math.min(3600, Math.round(rawV) || 25));
      }
      if (patch.quiz_interval_sec !== undefined) {
        const sec = Math.max(5, Math.min(3600, Math.round(Number(patch.quiz_interval_sec) || 25)));
        return unit === 'min' ? Math.max(1, Math.min(60, Math.round(sec / 60))) : sec;
      }
      const curVal = Number(cur.quiz_interval_value);
      if (Number.isFinite(curVal) && curVal > 0) {
        return unit === 'min' ? Math.max(1, Math.min(60, Math.round(curVal))) : Math.max(5, Math.min(3600, Math.round(curVal)));
      }
      return unit === 'min' ? Math.max(1, Math.min(60, Math.round((Number(cur.quiz_interval_sec) || 60) / 60))) : Math.max(5, Math.min(3600, Number(cur.quiz_interval_sec) || 25));
    })(),
    quiz_interval_sec: (() => {
      const unit = patch.quiz_interval_unit !== undefined
        ? (String(patch.quiz_interval_unit) === 'min' ? 'min' : 'sec')
        : (String(cur.quiz_interval_unit || 'sec') === 'min' ? 'min' : 'sec');
      if (patch.quiz_interval_value !== undefined) {
        const v = Number(patch.quiz_interval_value);
        const clampedVal = unit === 'min'
          ? Math.max(1, Math.min(60, Math.round(v) || 1))
          : Math.max(5, Math.min(3600, Math.round(v) || 25));
        return Math.max(5, Math.min(3600, unit === 'min' ? clampedVal * 60 : clampedVal));
      }
      if (patch.quiz_interval_sec !== undefined) {
        const sec = Math.max(5, Math.min(3600, Math.round(Number(patch.quiz_interval_sec) || 25)));
        return unit === 'min' ? Math.max(60, Math.min(3600, sec)) : sec;
      }
      if (patch.quiz_interval_unit !== undefined) {
        const baseVal = Number(cur.quiz_interval_value) || (unit === 'min' ? 1 : 25);
        const clampedVal = unit === 'min'
          ? Math.max(1, Math.min(60, Math.round(baseVal)))
          : Math.max(5, Math.min(3600, Math.round(baseVal)));
        return Math.max(5, Math.min(3600, unit === 'min' ? clampedVal * 60 : clampedVal));
      }
      const existingSec = Math.max(5, Math.min(3600, Math.round(Number(cur.quiz_interval_sec) || 25)));
      return unit === 'min' ? Math.max(60, existingSec) : existingSec;
    })(),
    quiz_hint_unit: (() => {
      const u = patch.quiz_hint_unit !== undefined ? String(patch.quiz_hint_unit) : String(cur.quiz_hint_unit || 'sec');
      return u === 'min' ? 'min' : 'sec';
    })(),
    quiz_hint_value: (() => {
      const unit = patch.quiz_hint_unit !== undefined
        ? (String(patch.quiz_hint_unit) === 'min' ? 'min' : 'sec')
        : (String(cur.quiz_hint_unit || 'sec') === 'min' ? 'min' : 'sec');
      if (patch.quiz_hint_value !== undefined) {
        const rawV = Number(patch.quiz_hint_value);
        if (unit === 'min') return Math.max(1, Math.min(30, Math.round(rawV) || 1));
        return Math.max(3, Math.min(1800, Math.round(rawV) || 12));
      }
      if (patch.quiz_hint_sec !== undefined) {
        const sec = Math.max(3, Math.min(1800, Math.round(Number(patch.quiz_hint_sec) || 12)));
        return unit === 'min' ? Math.max(1, Math.min(30, Math.round(sec / 60))) : sec;
      }
      const curVal = Number(cur.quiz_hint_value);
      if (Number.isFinite(curVal) && curVal > 0) {
        return unit === 'min' ? Math.max(1, Math.min(30, Math.round(curVal))) : Math.max(3, Math.min(1800, Math.round(curVal)));
      }
      return unit === 'min' ? Math.max(1, Math.min(30, Math.round((Number(cur.quiz_hint_sec) || 60) / 60))) : Math.max(3, Math.min(1800, Number(cur.quiz_hint_sec) || 12));
    })(),
    quiz_hint_sec: (() => {
      const unit = patch.quiz_hint_unit !== undefined
        ? (String(patch.quiz_hint_unit) === 'min' ? 'min' : 'sec')
        : (String(cur.quiz_hint_unit || 'sec') === 'min' ? 'min' : 'sec');
      if (patch.quiz_hint_value !== undefined) {
        const v = Number(patch.quiz_hint_value);
        const clampedVal = unit === 'min'
          ? Math.max(1, Math.min(30, Math.round(v) || 1))
          : Math.max(3, Math.min(1800, Math.round(v) || 12));
        return Math.max(3, Math.min(1800, unit === 'min' ? clampedVal * 60 : clampedVal));
      }
      if (patch.quiz_hint_sec !== undefined) {
        const sec = Math.max(3, Math.min(1800, Math.round(Number(patch.quiz_hint_sec) || 12)));
        return unit === 'min' ? Math.max(60, Math.min(1800, sec)) : sec;
      }
      if (patch.quiz_hint_unit !== undefined) {
        const baseVal = Number(cur.quiz_hint_value) || (unit === 'min' ? 1 : 12);
        const clampedVal = unit === 'min'
          ? Math.max(1, Math.min(30, Math.round(baseVal)))
          : Math.max(3, Math.min(1800, Math.round(baseVal)));
        return Math.max(3, Math.min(1800, unit === 'min' ? clampedVal * 60 : clampedVal));
      }
      const existingSec = Math.max(3, Math.min(1800, Math.round(Number(cur.quiz_hint_sec) || 12)));
      return unit === 'min' ? Math.max(60, existingSec) : existingSec;
    })(),
    quiz_reward_coins:
      patch.quiz_reward_coins !== undefined
        ? Math.max(10, Math.min(5000, Number(patch.quiz_reward_coins) || 100))
        : Math.max(10, Math.min(5000, Number(cur.quiz_reward_coins) || 100)),
    quiz_msg_style: (() => {
      const legacyMap = { royal: 'royal_gold', glass: 'glass_modern', classic: 'glass_modern', classic_compact: 'glass_modern' };
      const allowed = ['royal_gold', 'cyber_blue', 'emerald_neon', 'crimson_fire', 'glass_modern'];
      const pick = patch.quiz_msg_style !== undefined ? String(patch.quiz_msg_style) : String(cur.quiz_msg_style || 'royal_gold');
      const normalized = legacyMap[pick] || pick;
      return allowed.includes(normalized) ? normalized : 'royal_gold';
    })(),
    quiz_card_size: (() => {
      const pick = patch.quiz_card_size !== undefined ? String(patch.quiz_card_size) : String(cur.quiz_card_size || 'medium');
      return ['small', 'medium', 'large'].includes(pick) ? pick : 'medium';
    })(),
    quiz_custom_questions:
      patch.quiz_custom_questions !== undefined
        ? (Array.isArray(patch.quiz_custom_questions) ? patch.quiz_custom_questions : [])
            .map((item, idx) => {
              const q = sanitizePlainText(item?.q || '', 240);
              const displayAnswer = sanitizePlainText(item?.displayAnswer || (Array.isArray(item?.a) ? item.a[0] : '') || '', 80);
              const answers = Array.isArray(item?.a)
                ? item.a.map((s) => sanitizePlainText(s || '', 80)).filter(Boolean)
                : String(item?.a || displayAnswer).split(/[,،|]/).map((s) => sanitizePlainText(s, 80)).filter(Boolean);
              if (!q || (!displayAnswer && answers.length === 0)) return null;
              const finalAnswers = answers.length > 0 ? answers : [displayAnswer];
              return {
                id: String(item?.id || `q_${Date.now()}_${idx}`).slice(0, 50),
                category: sanitizePlainText(item?.category || 'مخصصة', 30) || 'مخصصة',
                q,
                displayAnswer: displayAnswer || finalAnswers[0],
                a: finalAnswers.slice(0, 10)
              };
            })
            .filter(Boolean)
            .slice(0, 300)
        : Array.isArray(cur.quiz_custom_questions)
          ? cur.quiz_custom_questions
          : [],
    welcome_bot_enabled:
      patch.welcome_bot_enabled !== undefined ? (patch.welcome_bot_enabled ? 1 : 0) : cur.welcome_bot_enabled !== 0 ? 1 : 0,
    welcome_bot_mode:
      patch.welcome_bot_mode !== undefined && ['assistant', 'virtual_members'].includes(String(patch.welcome_bot_mode))
        ? String(patch.welcome_bot_mode)
        : ['assistant', 'virtual_members'].includes(String(cur.welcome_bot_mode))
          ? String(cur.welcome_bot_mode)
          : 'assistant',
    welcome_bot_name:
      patch.welcome_bot_name !== undefined
        ? sanitizePlainText(patch.welcome_bot_name, 36) || 'النظام'
        : String(cur.welcome_bot_name || 'النظام'),
    welcome_bot_name_unified_v1: true,
    welcome_bot_avatar:
      patch.welcome_bot_avatar !== undefined
        ? sanitizeSafeUrl(patch.welcome_bot_avatar, { maxLen: 400 })
        : String(cur.welcome_bot_avatar || ''),
    welcome_bot_greeting:
      patch.welcome_bot_greeting !== undefined
        ? sanitizePlainText(patch.welcome_bot_greeting, 320) || DEFAULT_SITE_SETTINGS.welcome_bot_greeting
        : String(cur.welcome_bot_greeting || DEFAULT_SITE_SETTINGS.welcome_bot_greeting),
    welcome_bot_gemini_key:
      patch.welcome_bot_gemini_key !== undefined
        ? String(patch.welcome_bot_gemini_key).replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '').slice(0, 200)
        : String(cur.welcome_bot_gemini_key || ''),
    welcome_bot_color: (() => {
      const allowed = ['royal_gold', 'sky_blue', 'emerald_green', 'ruby_red', 'royal_purple'];
      const pick = patch.welcome_bot_color !== undefined
        ? String(patch.welcome_bot_color)
        : String(cur.welcome_bot_color || 'royal_gold');
      return allowed.includes(pick) ? pick : 'royal_gold';
    })(),
    virtual_members_list:
      patch.virtual_members_list !== undefined
        ? (Array.isArray(patch.virtual_members_list) ? patch.virtual_members_list : [])
            .map((vm, idx) => {
              const name = sanitizePlainText(vm?.name || '', 32);
              if (!name) return null;
              const allowedRoles = ['member', 'bronze_member', 'silver_member', 'gold_member', 'royal_member', 'vip'];
              const role = allowedRoles.includes(String(vm?.role)) ? String(vm.role) : 'member';
              return {
                id: String(vm?.id || `vm_${Date.now()}_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `vm_${idx}`,
                name,
                avatarUrl: sanitizeSafeUrl(vm?.avatarUrl || '', { maxLen: 400 }),
                role
              };
            })
            .filter(Boolean)
            .slice(0, 25)
        : Array.isArray(cur.virtual_members_list)
          ? cur.virtual_members_list
          : DEFAULT_SITE_SETTINGS.virtual_members_list,
    fx_owner_galaxy_identity:
      patch.fx_owner_galaxy_identity !== undefined
        ? (patch.fx_owner_galaxy_identity ? 1 : 0)
        : cur.fx_owner_galaxy_identity !== 0 ? 1 : 0,
    fx_glass_bubbles:
      patch.fx_glass_bubbles !== undefined
        ? (patch.fx_glass_bubbles ? 1 : 0)
        : cur.fx_glass_bubbles !== 0 ? 1 : 0,
    fx_mic_waves:
      patch.fx_mic_waves !== undefined
        ? (patch.fx_mic_waves ? 1 : 0)
        : cur.fx_mic_waves !== 0 ? 1 : 0,
    fx_cinematic_entrance:
      patch.fx_cinematic_entrance !== undefined
        ? (patch.fx_cinematic_entrance ? 1 : 0)
        : cur.fx_cinematic_entrance !== 0 ? 1 : 0,
    fx_typing_avatars:
      patch.fx_typing_avatars !== undefined
        ? (patch.fx_typing_avatars ? 1 : 0)
        : cur.fx_typing_avatars !== 0 ? 1 : 0,
    fx_night_atmosphere:
      patch.fx_night_atmosphere !== undefined && ['always_on', 'auto', 'off'].includes(String(patch.fx_night_atmosphere))
        ? String(patch.fx_night_atmosphere)
        : ['always_on', 'auto', 'off'].includes(String(cur.fx_night_atmosphere))
          ? String(cur.fx_night_atmosphere)
          : 'off',
    guest_can_chat:
      patch.guest_can_chat !== undefined ? (patch.guest_can_chat ? 1 : 0) : cur.guest_can_chat !== 0 ? 1 : 0,
    max_msg_length_guest:
      patch.max_msg_length_guest !== undefined
        ? Math.max(1, Math.min(10000, Math.floor(Number(patch.max_msg_length_guest) || 150)))
        : Math.max(1, Math.min(10000, Math.floor(Number(cur.max_msg_length_guest) || 150))),
    max_msg_length_member:
      patch.max_msg_length_member !== undefined
        ? Math.max(1, Math.min(10000, Math.floor(Number(patch.max_msg_length_member) || 400)))
        : Math.max(1, Math.min(10000, Math.floor(Number(cur.max_msg_length_member) || 400))),
    allow_guests:
      patch.allow_guests !== undefined ? (patch.allow_guests ? 1 : 0) : cur.allow_guests !== 0 ? 1 : 0,
    allow_register:
      patch.allow_register !== undefined ? (patch.allow_register ? 1 : 0) : cur.allow_register !== 0 ? 1 : 0,
    global_chat_mute:
      patch.global_chat_mute !== undefined ? (patch.global_chat_mute ? 1 : 0) : cur.global_chat_mute ? 1 : 0,
    pm_locked_all:
      patch.pm_locked_all !== undefined ? (patch.pm_locked_all ? 1 : 0) : cur.pm_locked_all ? 1 : 0,
    min_rank_pm:
      patch.min_rank_pm !== undefined ? String(patch.min_rank_pm || 'member').slice(0, 36) : cur.min_rank_pm || 'member',
    min_rank_chat_media:
      patch.min_rank_chat_media !== undefined
        ? String(patch.min_rank_chat_media || 'member').slice(0, 36)
        : cur.min_rank_chat_media || 'member',
    min_rank_mic:
      patch.min_rank_mic !== undefined ? String(patch.min_rank_mic || 'guest').slice(0, 36) : cur.min_rank_mic || 'guest',
    min_rank_avatar:
      patch.min_rank_avatar !== undefined
        ? String(patch.min_rank_avatar || 'member').slice(0, 36)
        : cur.min_rank_avatar || 'member',
    min_rank_cover:
      patch.min_rank_cover !== undefined
        ? String(patch.min_rank_cover || 'member').slice(0, 36)
        : cur.min_rank_cover || 'member',
    min_rank_bg_effect:
      patch.min_rank_bg_effect !== undefined
        ? String(patch.min_rank_bg_effect || 'member').slice(0, 36)
        : cur.min_rank_bg_effect || 'member',
    min_rank_music:
      patch.min_rank_music !== undefined
        ? String(patch.min_rank_music || 'member').slice(0, 36)
        : cur.min_rank_music || 'member',
    min_rank_name_style:
      patch.min_rank_name_style !== undefined
        ? String(patch.min_rank_name_style || 'member').slice(0, 36)
        : cur.min_rank_name_style || 'member',
    min_rank_msg_style:
      patch.min_rank_msg_style !== undefined
        ? String(patch.min_rank_msg_style || 'member').slice(0, 36)
        : cur.min_rank_msg_style || 'member',
    feat_mics: patch.feat_mics !== undefined ? (patch.feat_mics ? 1 : 0) : cur.feat_mics !== 0 ? 1 : 0,
    feat_pm: patch.feat_pm !== undefined ? (patch.feat_pm ? 1 : 0) : cur.feat_pm !== 0 ? 1 : 0,
    feat_store: patch.feat_store !== undefined ? (patch.feat_store ? 1 : 0) : cur.feat_store !== 0 ? 1 : 0,
    feat_gifts: patch.feat_gifts !== undefined ? (patch.feat_gifts ? 1 : 0) : cur.feat_gifts !== 0 ? 1 : 0,
    feat_youtube: patch.feat_youtube !== undefined ? (patch.feat_youtube ? 1 : 0) : cur.feat_youtube !== 0 ? 1 : 0,
    feat_wall: patch.feat_wall !== undefined ? (patch.feat_wall ? 1 : 0) : cur.feat_wall !== 0 ? 1 : 0,
    feat_profile_likes:
      patch.feat_profile_likes !== undefined ? (patch.feat_profile_likes ? 1 : 0) : cur.feat_profile_likes !== 0 ? 1 : 0,
    feat_profile_rating:
      patch.feat_profile_rating !== undefined ? (patch.feat_profile_rating ? 1 : 0) : cur.feat_profile_rating !== 0 ? 1 : 0,
    feat_profile_music:
      patch.feat_profile_music !== undefined ? (patch.feat_profile_music ? 1 : 0) : cur.feat_profile_music !== 0 ? 1 : 0,
    feat_profile_friends:
      patch.feat_profile_friends !== undefined ? (patch.feat_profile_friends ? 1 : 0) : cur.feat_profile_friends !== 0 ? 1 : 0,
    feat_profile_gifts:
      patch.feat_profile_gifts !== undefined ? (patch.feat_profile_gifts ? 1 : 0) : cur.feat_profile_gifts !== 0 ? 1 : 0,
    feat_profile_relations:
      patch.feat_profile_relations !== undefined ? (patch.feat_profile_relations ? 1 : 0) : cur.feat_profile_relations !== 0 ? 1 : 0,
    feat_profile_wall:
      patch.feat_profile_wall !== undefined ? (patch.feat_profile_wall ? 1 : 0) : cur.feat_profile_wall !== 0 ? 1 : 0,
    feat_profile_visit_notif:
      patch.feat_profile_visit_notif !== undefined
        ? (patch.feat_profile_visit_notif ? 1 : 0)
        : cur.feat_profile_visit_notif !== 0 ? 1 : 0,
    sound_effects: (() => {
      const soundKeys = ['room_msg', 'mention', 'pm', 'admin_notice', 'sanction', 'news_wall', 'notif', 'quiz_win'];
      const curMap = cur.sound_effects && typeof cur.sound_effects === 'object' ? cur.sound_effects : {};
      const patchMap = patch.sound_effects && typeof patch.sound_effects === 'object' ? patch.sound_effects : null;
      const out = {};
      for (const k of soundKeys) {
        const rawVal = patchMap && patchMap[k] !== undefined ? patchMap[k] : curMap[k];
        out[k] = rawVal ? sanitizeSafeUrl(rawVal, { maxLen: 400 }) : '';
      }
      return out;
    })(),
    sound_default_volume: (() => {
      const rawV = patch.sound_default_volume !== undefined ? Number(patch.sound_default_volume) : Number(cur.sound_default_volume);
      if (!Number.isFinite(rawV)) return 8;
      return Math.max(0, Math.min(10, Math.round(rawV)));
    })(),
    radio_stations:
      patch.radio_stations !== undefined
        ? (Array.isArray(patch.radio_stations) ? patch.radio_stations : [])
            .map((st, idx) => {
              const name = sanitizePlainText(st?.name || '', 60);
              const genre = sanitizePlainText(st?.genre || '', 80) || 'بث مباشر';
              const rawUrl = String(st?.streamUrl || '').trim().slice(0, 500);
              const isHttpStream = /^https?:\/\/[^\s"'<>]+$/i.test(rawUrl);
              if (!name || !isHttpStream) return null;
              return {
                id: String(st?.id || `radio_${Date.now()}_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || `radio_${idx}`,
                name,
                genre,
                streamUrl: rawUrl
              };
            })
            .filter(Boolean)
            .slice(0, 25)
        : Array.isArray(cur.radio_stations) && cur.radio_stations.length
          ? cur.radio_stations
          : DEFAULT_RADIO_STATIONS,
    custom_drawer_sections:
      patch.custom_drawer_sections !== undefined
        ? (Array.isArray(patch.custom_drawer_sections) ? patch.custom_drawer_sections : [])
            .map((sec, idx) => {
              const title = String(sec?.title || '').trim().slice(0, 48);
              if (!title) return null;
              const rawType = String(sec?.type || 'text');
              const type = ['text', 'rules', 'quiz_points', 'leaderboards'].includes(rawType) ? rawType : 'text';
              return {
                id: String(sec?.id || `sec_${Date.now()}_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || `sec_${idx}`,
                title,
                icon: String(sec?.icon || '📌').trim().slice(0, 12) || '📌',
                type,
                content: String(sec?.content || '').trim().slice(0, 4000)
              };
            })
            .filter(Boolean)
            .slice(0, 30)
        : Array.isArray(cur.custom_drawer_sections)
          ? cur.custom_drawer_sections
          : [],
    custom_profile_fields:
      patch.custom_profile_fields !== undefined
        ? (Array.isArray(patch.custom_profile_fields) ? patch.custom_profile_fields : [])
            .map((fld, idx) => {
              const label = String(fld?.label || '').trim().slice(0, 40);
              if (!label) return null;
              return {
                id: String(fld?.id || `fld_${Date.now()}_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40) || `fld_${idx}`,
                label,
                placeholder: String(fld?.placeholder || '').trim().slice(0, 80),
                enabled: fld?.enabled !== false
              };
            })
            .filter(Boolean)
            .slice(0, 20)
        : Array.isArray(cur.custom_profile_fields)
          ? cur.custom_profile_fields
          : [],
    antiflood_enabled:
      patch.antiflood_enabled !== undefined ? (patch.antiflood_enabled ? 1 : 0) : cur.antiflood_enabled !== 0 ? 1 : 0,
    antiflood_max_msgs:
      patch.antiflood_max_msgs !== undefined
        ? Math.max(2, Math.min(30, Number(patch.antiflood_max_msgs) || 5))
        : Number(cur.antiflood_max_msgs) || 5,
    antiflood_window_sec:
      patch.antiflood_window_sec !== undefined
        ? Math.max(2, Math.min(60, Number(patch.antiflood_window_sec) || 6))
        : Number(cur.antiflood_window_sec) || 6,
    antiflood_mute_mins:
      patch.antiflood_mute_mins !== undefined
        ? Math.max(1, Math.min(1440, Number(patch.antiflood_mute_mins) || 5))
        : Number(cur.antiflood_mute_mins) || 5,
    banned_word_mute_mins:
      patch.banned_word_mute_mins !== undefined
        ? Math.max(1, Math.min(1440, Number(patch.banned_word_mute_mins) || 10))
        : Number(cur.banned_word_mute_mins) || 10,
    royal_member_ruby_multiplier:
      patch.royal_member_ruby_multiplier !== undefined
        ? Math.max(1, Math.min(10, Number(patch.royal_member_ruby_multiplier) || 1.2))
        : Number(cur.royal_member_ruby_multiplier) || 1.2,
    vip_ruby_multiplier:
      patch.vip_ruby_multiplier !== undefined
        ? Math.max(1, Math.min(10, Number(patch.vip_ruby_multiplier) || 1.5))
        : Number(cur.vip_ruby_multiplier) || 1.5,
    premium_ruby_multiplier:
      patch.premium_ruby_multiplier !== undefined
        ? Math.max(1, Math.min(10, Number(patch.premium_ruby_multiplier) || 2))
        : Number(cur.premium_ruby_multiplier) || 2,
    rank_price_royal_member:
      patch.rank_price_royal_member !== undefined
        ? Math.max(0, Math.min(1000000, Number(patch.rank_price_royal_member) || 0))
        : Number(cur.rank_price_royal_member ?? 250),
    rank_price_royal_vip:
      patch.rank_price_royal_vip !== undefined
        ? Math.max(0, Math.min(1000000, Number(patch.rank_price_royal_vip) || 0))
        : Number(cur.rank_price_royal_vip ?? 600),
    rank_price_premium:
      patch.rank_price_premium !== undefined
        ? Math.max(0, Math.min(1000000, Number(patch.rank_price_premium) || 0))
        : Number(cur.rank_price_premium ?? 1200),
    frame_price_overrides:
      patch.frame_price_overrides && typeof patch.frame_price_overrides === 'object' && !Array.isArray(patch.frame_price_overrides)
        ? Object.fromEntries(
            Object.entries(patch.frame_price_overrides).map(([k, v]) => [String(k).slice(0, 40), Math.max(0, Math.min(1000000, Number(v) || 0))])
          )
        : cur.frame_price_overrides && typeof cur.frame_price_overrides === 'object'
          ? cur.frame_price_overrides
          : {},
    ad_units:
      patch.ad_units !== undefined
        ? (Array.isArray(patch.ad_units) ? patch.ad_units : [])
            .map((ad, idx) => {
              const code = String(ad?.code || '').trim().slice(0, 20000);
              const title = sanitizePlainText(ad?.title || `إعلان ${idx + 1}`, 80) || `إعلان ${idx + 1}`;
              if (!code) return null;
              const rawPlace = String(ad?.placement || 'both');
              const placement = ['both', 'auth', 'drawer'].includes(rawPlace) ? rawPlace : 'both';
              return {
                id: String(ad?.id || `ad_${Date.now()}_${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48) || `ad_${idx}`,
                title,
                placement,
                enabled: ad?.enabled !== false,
                code,
                updatedAt: String(ad?.updatedAt || nowIso())
              };
            })
            .filter(Boolean)
            .slice(0, 25)
        : Array.isArray(cur.ad_units)
          ? cur.ad_units
          : [],
    updated_at: nowIso()
  };

  store.siteSettings = next;
  enqueueSet('settings', 'site', getPublicSiteSettingsForFirestore(next));
  enqueueSet('admin_secrets', 'bots', { welcome_bot_gemini_key: next.welcome_bot_gemini_key || '', updated_at: next.updated_at }, true);
  return getSiteSettings();
}

// ==========================================
// USERS HELPERS
// ==========================================
function getEffectiveName(userRow) {
  if (!userRow) return '';
  const dn = (userRow.display_name || '').trim();
  return dn || userRow.username;
}

function getUserCount() {
  return store.usersById.size;
}

function registerUser({ username, email, passwordHash, ipAddress, deviceId, fingerprint = '', userAgent = '', country = '' }) {
  const cleanUser = sanitizePlainText(username || '', 24);
  const cleanEmail = String(email || '').trim().toLowerCase();

  for (const existing of store.usersById.values()) {
    if (existing.username.toLowerCase() === cleanUser.toLowerCase()) {
      return { error: 'اسم المستخدم مسجل مسبقاً، اختر اسماً آخر.' };
    }
    if (existing.email.toLowerCase() === cleanEmail) {
      return { error: 'البريد الإلكتروني مسجل مسبقاً.' };
    }
  }

  const role = isSupremeOwnerEmail(cleanEmail) ? 'site_owner' : 'member';
  const id = nextSeq('users');
  const user = {
    id,
    username: cleanUser,
    email: cleanEmail,
    password_hash: passwordHash,
    role,
    display_name: cleanUser,
    name_color: '#f8fafc',
    text_color: '#e2e8f0',
    custom_msg_text_color: 0,
    custom_msg_font_family: 0,
    custom_msg_font_style: 0,
    custom_msg_font_size: 0,
    name_bg_color: '',
    neon_color: '',
    font_family: 'Cairo',
    font_style: 'Normal',
    font_size: 14,
    name_font_size: 14,
    name_style_mode: 'solid',
    name_gradient: 'gold_royal',
    avatar_url: '',
    cover_url: '',
    avatar_frame: role === 'site_owner' ? 'owner_sovereign' : 'none',
    owned_frames: role === 'site_owner' ? ['owner_sovereign'] : [],
    owned_frames_meta: {},
    nameplate_style: role === 'site_owner' ? 'crimson_royal' : 'default',
    name_shine: 'none',
    name_anim: 'none',
    name_anim_speed: 'normal',
    profile_bg_effect: role === 'site_owner' ? 'aurora_glow' : 'none',
    vip_wings: role === 'site_owner' ? 1 : 0,
    profile_music: '',
    bio: '',
    age: '',
    gender: '',
    country: String(country || '').trim().slice(0, 36),
    allow_calls: 1,
    allow_pm: 1,
    likes_count: 0,
    rating_sum: 0,
    rating_count: 0,
    coins: role === 'site_owner' ? 99999 : 0,
    vip_family: '',
    is_stealth: 0,
    is_ghosted: 0,
    activity_points: 0,
    quiz_points: 0,
    chat_level: 1,
    level_clicks: 0,
    levelClicks: 0,
    chat_level_updated_at: 0,
    gifts_received: 0,
    gifts_sent: 0,
    last_ip: ipAddress || '',
    last_device_id: deviceId || '',
    last_fingerprint: String(fingerprint || '').trim().slice(0, 128),
    last_ua: String(userAgent || '').trim().slice(0, 200),
    firebase_uid: '',
    message_count: 0,
    lastRewardAt: 0,
    isBanned: false,
    is_banned: 0,
    ban_reason: '',
    created_at: nowIso(),
    updated_at: nowIso()
  };

  store.usersById.set(id, user);
  enqueueSet('users', String(id), user);
  return { user: { ...user } };
}

function pickPreferredActiveUser(matches) {
  if (!matches || matches.length === 0) return null;
  if (matches.length === 1) return matches[0];
  const getTs = (u) => {
    const t = Math.max(
      Date.parse(String(u?.updated_at || '')) || 0,
      Number(u?.last_seen_ms) || 0,
      Date.parse(String(u?.last_seen_at || '')) || 0
    );
    return t;
  };
  const sorted = [...matches].sort((a, b) => {
    const aHealthy = isInflatedDuplicateOwnerDoc(a) ? 0 : 1;
    const bHealthy = isInflatedDuplicateOwnerDoc(b) ? 0 : 1;
    if (bHealthy !== aHealthy) return bHealthy - aHealthy;

    const aProt = Number(a.coins) === PROTECTED_OWNER_COINS || Number(a.activity_points) === PROTECTED_OWNER_ACTIVITY_POINTS ? 1 : 0;
    const bProt = Number(b.coins) === PROTECTED_OWNER_COINS || Number(b.activity_points) === PROTECTED_OWNER_ACTIVITY_POINTS ? 1 : 0;
    if (bProt !== aProt) return bProt - aProt;

    const aSup = isSupremeOwnerEmail(a.email) ? 1 : 0;
    const bSup = isSupremeOwnerEmail(b.email) ? 1 : 0;
    if (bSup !== aSup) return bSup - aSup;

    const tDiff = getTs(b) - getTs(a);
    if (tDiff !== 0) return tDiff;
    return (Number(b.id) || 0) - (Number(a.id) || 0);
  });
  return sorted[0];
}

function findUserByIdentifier(identifier) {
  const needle = String(identifier || '').trim().toLowerCase();
  if (!needle) return null;
  const matches = [];
  for (const u of store.usersById.values()) {
    if (
      String(u.username || '').toLowerCase() === needle ||
      String(u.email || '').toLowerCase() === needle
    ) {
      matches.push(u);
    }
  }
  const chosen = pickPreferredActiveUser(matches);
  if (!chosen) return null;
  if (isSupremeOwnerEmail(chosen.email)) enforceSupremeOwnerUser(chosen);
  return { ...chosen };
}

function findActiveUserByNameOrId(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;
  if (/^\d+$/.test(raw)) {
    return findUserById(Number(raw));
  }
  if (raw.startsWith('user:')) {
    return findUserById(Number(raw.slice(5)));
  }
  const needleLower = raw.toLowerCase();
  const exactMatches = [];
  for (const u of store.usersById.values()) {
    if (
      String(u.username || '').toLowerCase() === needleLower ||
      String(u.display_name || '').toLowerCase() === needleLower ||
      String(u.email || '').toLowerCase() === needleLower
    ) {
      exactMatches.push(u);
    }
  }
  if (exactMatches.length > 0) {
    const chosen = pickPreferredActiveUser(exactMatches);
    return chosen ? { ...chosen } : null;
  }
  const targetNorm = normalizeNameForUniqueness(raw);
  if (!targetNorm) return null;
  const normMatches = [];
  for (const u of store.usersById.values()) {
    const n1 = normalizeNameForUniqueness(u.display_name || '');
    const n2 = normalizeNameForUniqueness(u.username || '');
    if ((n1 && n1 === targetNorm) || (n2 && n2 === targetNorm)) {
      normMatches.push(u);
    }
  }
  const chosen = pickPreferredActiveUser(normMatches);
  return chosen ? { ...chosen } : null;
}

function findUserById(id) {
  const num = Number(id);
  const u = store.usersById.get(num);
  if (!u) return null;
  if (isSupremeOwnerEmail(u.email)) enforceSupremeOwnerUser(u);
  return { ...u };
}

async function ensureUserLoadedById(id) {
  const num = Number(id);
  if (!num || Number.isNaN(num)) return null;
  const cached = findUserById(num);
  if (cached) return cached;
  // Zero extra runtime reads once hydrated; only query Firebase directly during cold boot before hydration finishes
  if (firestoreHydrated || isQuotaCooldownActive()) return null;
  const missKey = `id:${num}`;
  const lastMiss = userMissCooldownByKey.get(missKey) || 0;
  if (Date.now() - lastMiss < USER_MISS_COOLDOWN_MS) return null;
  try {
    const directDoc = await withTimeout(fsGetDoc('users', String(num), { fromServer: true }), 2500, null);
    if (directDoc) {
      const norm = normalizeUserDoc(String(num), directDoc);
      if (norm.id) {
        store.usersById.set(norm.id, norm);
        store.counters.users = Math.max(store.counters.users, norm.id);
        if (isSupremeOwnerEmail(norm.email)) enforceSupremeOwnerUser(norm);
        return { ...norm };
      }
    }
    userMissCooldownByKey.set(missKey, Date.now());
  } catch (err) {
    userMissCooldownByKey.set(missKey, Date.now());
    console.warn(`[ensureUserLoadedById ${num}] Firestore lookup error:`, err?.message || err);
  }
  return findUserById(num);
}

async function ensureUserLoadedByEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;
  const cached = findUserByIdentifier(cleanEmail);
  if (cached) return cached;
  // Zero extra runtime reads once hydrated; only query Firebase directly during cold boot before hydration finishes
  if (firestoreHydrated || isQuotaCooldownActive()) return null;
  const missKey = `email:${cleanEmail}`;
  const lastMiss = userMissCooldownByKey.get(missKey) || 0;
  if (Date.now() - lastMiss < USER_MISS_COOLDOWN_MS) return null;
  try {
    let matchedDocs = [];
    if (fsMode === 'admin' && fsAdminDb) {
      const snap = await withTimeout(
        fsAdminDb.collection('users').where('email', '==', cleanEmail).limit(1).get(),
        3000,
        null
      );
      if (snap && Array.isArray(snap.docs)) {
        matchedDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() || {} }));
      }
    } else if (fsMode === 'client' && fsClientDb) {
      const q = query(collection(fsClientDb, 'users'), where('email', '==', cleanEmail), limit(1));
      const snap = await withTimeout(getDocsFromServer(q), 3000, null);
      if (snap && Array.isArray(snap.docs)) {
        matchedDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() || {} }));
      }
    }
    for (const d of matchedDocs) {
      const norm = normalizeUserDoc(d.id, d.data || {});
      if (norm.id && !store.usersById.has(norm.id)) {
        store.usersById.set(norm.id, norm);
        store.counters.users = Math.max(store.counters.users, norm.id);
      }
    }
    if (matchedDocs.length === 0) userMissCooldownByKey.set(missKey, Date.now());
  } catch (err) {
    if (isQuotaExhaustedError(err)) markQuotaExhausted(err, 'ensureUserLoadedByEmail');
    userMissCooldownByKey.set(missKey, Date.now());
    console.warn(`[ensureUserLoadedByEmail] Firestore lookup error:`, err?.message || err);
  }
  return findUserByIdentifier(cleanEmail);
}

async function ensureUserLoadedByUsername(username) {
  const cleanName = String(username || '').trim();
  if (!cleanName) return null;
  const cached = findUserByIdentifier(cleanName);
  if (cached) return cached;
  // Zero extra runtime reads once hydrated; only query Firebase directly during cold boot before hydration finishes
  if (firestoreHydrated || isQuotaCooldownActive()) return null;
  const missKey = `uname:${cleanName.toLowerCase()}`;
  const lastMiss = userMissCooldownByKey.get(missKey) || 0;
  if (Date.now() - lastMiss < USER_MISS_COOLDOWN_MS) return null;
  try {
    let matchedDocs = [];
    if (fsMode === 'admin' && fsAdminDb) {
      const snap = await withTimeout(
        fsAdminDb.collection('users').where('username', '==', cleanName).limit(1).get(),
        3000,
        null
      );
      if (snap && Array.isArray(snap.docs)) {
        matchedDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() || {} }));
      }
    } else if (fsMode === 'client' && fsClientDb) {
      const q = query(collection(fsClientDb, 'users'), where('username', '==', cleanName), limit(1));
      const snap = await withTimeout(getDocsFromServer(q), 3000, null);
      if (snap && Array.isArray(snap.docs)) {
        matchedDocs = snap.docs.map((d) => ({ id: d.id, data: d.data() || {} }));
      }
    }
    for (const d of matchedDocs) {
      const norm = normalizeUserDoc(d.id, d.data || {});
      if (norm.id && !store.usersById.has(norm.id)) {
        store.usersById.set(norm.id, norm);
        store.counters.users = Math.max(store.counters.users, norm.id);
      }
    }
    if (matchedDocs.length === 0) userMissCooldownByKey.set(missKey, Date.now());
  } catch (err) {
    if (isQuotaExhaustedError(err)) markQuotaExhausted(err, 'ensureUserLoadedByUsername');
    userMissCooldownByKey.set(missKey, Date.now());
    console.warn(`[ensureUserLoadedByUsername] Firestore lookup error:`, err?.message || err);
  }
  return findUserByIdentifier(cleanName);
}

async function refreshUserFromDb(id, { force = false } = {}) {
  const num = Number(id);
  if (!num || Number.isNaN(num)) return null;
  const now = Date.now();
  const prevStamp = userRefreshStampById.get(num) || 0;
  const existing = findUserById(num);
  // Zero extra runtime reads once hydrated: serve strictly from RAM (< 30ms)
  if (firestoreHydrated || isQuotaCooldownActive()) {
    return existing || null;
  }
  if (!force && existing && now - prevStamp < USER_REFRESH_TTL_MS) {
    return existing;
  }
  try {
    if (fsMode === 'admin' || fsMode === 'client') {
      const directDoc = await withTimeout(fsGetDoc('users', String(num), { fromServer: true }), 2000, null);
      if (directDoc) {
        const norm = normalizeUserDoc(String(num), directDoc);
        if (norm.id) {
          if (isSupremeOwnerEmail(norm.email)) enforceSupremeOwnerUser(norm);
          store.usersById.set(norm.id, norm);
          store.counters.users = Math.max(store.counters.users, norm.id);
          userRefreshStampById.set(norm.id, now);
          return { ...norm };
        }
      }
    }
  } catch {
    // Fallback gracefully to live reactive store
  }
  if (existing) {
    userRefreshStampById.set(num, now);
    return existing;
  }
  return findUserById(num);
}

async function ensureSessionLoadedById(sessionId) {
  const sid = String(sessionId || '').trim();
  if (!sid) return null;
  const cached = getUserSession(sid);
  if (cached) return cached;
  // Zero extra runtime reads once hydrated; only query Firebase directly during cold boot before hydration finishes
  if (firestoreHydrated || isQuotaCooldownActive()) return null;
  const missKey = `sess:${sid}`;
  const lastMiss = userMissCooldownByKey.get(missKey) || 0;
  if (Date.now() - lastMiss < USER_MISS_COOLDOWN_MS) return null;
  try {
    const docData = await withTimeout(fsGetDoc('user_sessions', sid, { fromServer: true }), 2000, null);
    if (docData) {
      const sess = normalizeSessionDoc(sid, docData);
      if (sess.id) {
        store.sessionsById.set(sess.id, sess);
        return { ...sess };
      }
    }
    userMissCooldownByKey.set(missKey, Date.now());
  } catch (err) {
    userMissCooldownByKey.set(missKey, Date.now());
    console.warn(`[ensureSessionLoadedById ${sid}] Firestore lookup error:`, err?.message || err);
  }
  return getUserSession(sid);
}

function findUserByFirebaseUid(firebaseUid) {
  const uid = String(firebaseUid || '').trim();
  if (!uid) return null;
  for (const u of store.usersById.values()) {
    if (u.firebase_uid && u.firebase_uid === uid) {
      if (isSupremeOwnerEmail(u.email)) enforceSupremeOwnerUser(u);
      return { ...u };
    }
  }
  return null;
}

function linkUserFirebaseUid(userId, firebaseUid) {
  const u = store.usersById.get(Number(userId));
  const fuid = String(firebaseUid || '').trim().slice(0, 128);
  if (!u || !fuid) return u ? { ...u } : null;
  if (u.firebase_uid !== fuid) {
    u.firebase_uid = fuid;
    enqueueSet('users', String(u.id), { firebase_uid: fuid }, true);
  }
  syncUserStateDoc(u);
  return { ...u };
}

function syncUserStateDoc(userRow) {
  if (!userRow || !userRow.id) return;
  const userKey = `user:${userRow.id}`;
  const isBanned = Boolean(userRow.isBanned || userRow.is_banned === 1) && !isSupremeOwnerEmail(userRow.email);
  const stateDoc = {
    userKey,
    userId: userRow.id,
    firebaseUid: String(userRow.firebase_uid || ''),
    isBanned,
    role: String(userRow.role || 'member'),
    coins: Number(userRow.coins) || 0,
    ruby: Number(userRow.coins) || 0,
    isGhosted: Boolean(userRow.is_ghosted),
    isShadowMuted: Boolean(userRow.is_shadow_muted),
    isFrozen: Boolean(userRow.is_frozen),
    isStealth: Boolean(userRow.is_stealth),
    isHidden: Boolean(userRow.is_stealth),
    displayName: getEffectiveName(userRow),
    avatarUrl: String(userRow.avatar_url || ''),
    coverUrl: String(userRow.cover_url || ''),
    updatedAt: nowIso()
  };
  enqueueSet('user_states', safeDocId(userKey), stateDoc, true);
  if (userRow.firebase_uid) {
    enqueueSet('user_states', safeDocId(userRow.firebase_uid), stateDoc, true);
    if (isBanned) {
      enqueueSet('user_bans', safeDocId(userRow.firebase_uid), { userKey, isBanned: true, updatedAt: nowIso() }, true);
    } else {
      enqueueDelete('user_bans', safeDocId(userRow.firebase_uid));
    }
  }
}

function patchUserStateDoc(userKey, patch = {}) {
  const key = String(userKey || '').trim();
  if (!key || !patch || typeof patch !== 'object') return;
  if (key.startsWith('guest:')) return;
  const payload = {
    userKey: key,
    ...patch,
    updatedAtMs: Date.now(),
    updatedAt: nowIso()
  };
  enqueueSet('user_states', safeDocId(key), payload, true);
  if (key.startsWith('user:')) {
    const u = store.usersById.get(Number(key.slice(5)));
    if (u && u.firebase_uid) {
      enqueueSet('user_states', safeDocId(u.firebase_uid), payload, true);
    }
  }
}

function processMessageAutoRubyReward(userId, nowTs = Date.now()) {
  if (!userId) return { awarded: false };
  const u = store.usersById.get(Number(userId));
  if (!u) return { awarded: false };
  const COOLDOWN_MS = 3 * 60 * 1000;
  const nextCount = (Number(u.message_count) || 0) + 1;
  u.message_count = nextCount;
  const lastReward = Number(u.lastRewardAt) || 0;
  if (nextCount >= 50 && nowTs - lastReward >= COOLDOWN_MS) {
    u.coins = (Number(u.coins) || 0) + 10;
    u.message_count = 0;
    u.lastRewardAt = nowTs;
    enqueueSet(
      'users',
      String(u.id),
      { coins: u.coins, message_count: 0, lastRewardAt: nowTs },
      true
    );
    syncUserStateDoc(u);
    return { awarded: true, delta: 10, coins: u.coins, message_count: 0, lastRewardAt: nowTs };
  }
  enqueueSet('users', String(u.id), { message_count: nextCount }, true);
  return {
    awarded: false,
    coins: u.coins,
    message_count: nextCount,
    waitingCooldown: nextCount >= 50,
    remainingMs: nextCount >= 50 ? Math.max(0, COOLDOWN_MS - (nowTs - lastReward)) : 0
  };
}

function updateUserIp(userId, ipAddress, deviceId = '', extra = {}) {
  if (!userId) return;
  const u = store.usersById.get(Number(userId));
  if (!u) return;
  const patch = {};
  if (ipAddress && u.last_ip !== ipAddress) {
    u.last_ip = ipAddress;
    patch.last_ip = ipAddress;
  }
  if (deviceId && u.last_device_id !== deviceId) {
    u.last_device_id = deviceId;
    patch.last_device_id = deviceId;
  }
  const fp = String(extra?.fingerprint || '').trim().slice(0, 128);
  if (fp && u.last_fingerprint !== fp) {
    u.last_fingerprint = fp;
    patch.last_fingerprint = fp;
  }
  const ua = String(extra?.userAgent || '').trim().slice(0, 200);
  if (ua && u.last_ua !== ua) {
    u.last_ua = ua;
    patch.last_ua = ua;
  }
  const ctry = String(extra?.country || '').trim().slice(0, 36);
  if (ctry && !u.country) {
    u.country = ctry;
    patch.country = ctry;
  }
  if (Object.keys(patch).length > 0) {
    enqueueSet('users', String(u.id), patch, true);
  }
}

function setUserStealth(userId, enabled) {
  const u = store.usersById.get(Number(userId));
  if (!u) return null;
  if (u.role !== 'site_owner' && !isSupremeOwnerEmail(u.email) && !hasPermission(u.role, 'stealth')) {
    return { error: 'وضع التخفي غير مفعل لرتبتك الحالية.' };
  }
  u.is_stealth = enabled ? 1 : 0;
  enqueueSet('users', String(u.id), { is_stealth: u.is_stealth, isHidden: Boolean(u.is_stealth) }, true);
  syncUserStateDoc(u);
  return { user: { ...u } };
}

function setUserGhosted(userId, enabled) {
  const u = store.usersById.get(Number(userId));
  if (!u) return { error: 'العضو غير موجود.' };
  if (isSupremeOwnerEmail(u.email) || u.role === 'site_owner') {
    return { error: 'حساب صاحب الموقع محمي ولا يمكن تجميده.' };
  }
  u.is_ghosted = enabled ? 1 : 0;
  u.is_shadow_muted = enabled ? 1 : 0;
  enqueueSet('users', String(u.id), { is_ghosted: u.is_ghosted, is_shadow_muted: u.is_shadow_muted }, true);
  return { user: { ...u } };
}

function setUserShadowMuted(userId, enabled) {
  const u = store.usersById.get(Number(userId));
  if (!u) return { error: 'العضو غير موجود.' };
  if (isSupremeOwnerEmail(u.email) || u.role === 'site_owner') {
    return { error: 'حساب صاحب الموقع محمي ولا يمكن كتمه صامتاً.' };
  }
  u.is_shadow_muted = enabled ? 1 : 0;
  u.is_ghosted = enabled ? 1 : 0;
  enqueueSet('users', String(u.id), { is_shadow_muted: u.is_shadow_muted, is_ghosted: u.is_ghosted }, true);
  return { user: { ...u } };
}

function setUserFrozen(userId, enabled) {
  const u = store.usersById.get(Number(userId));
  if (!u) return { error: 'العضو غير موجود.' };
  if (isSupremeOwnerEmail(u.email) || u.role === 'site_owner') {
    return { error: 'حساب صاحب الموقع محمي ولا يمكن تجميده.' };
  }
  u.is_frozen = enabled ? 1 : 0;
  enqueueSet('users', String(u.id), { is_frozen: u.is_frozen }, true);
  return { user: { ...u } };
}

function claimLuckyBox(userId) {
  const u = store.usersById.get(Number(userId));
  if (!u) return { error: 'الحساب غير موجود.' };
  const s = getSiteSettings();
  if (s.lucky_box_enabled === 0) return { error: 'صندوق الحظ مغلق حالياً من المالك.' };
  const now = Date.now();
  const last = Number(u.last_lucky_box_at) || 0;
  const cooldownMs = 24 * 60 * 60 * 1000;
  if (now - last < cooldownMs) {
    const hrsLeft = Math.max(1, Math.ceil((cooldownMs - (now - last)) / 3600000));
    return { error: `لقد فتحت صندوق الحظ اليوم! حاول بعد ${hrsLeft} ساعة.` };
  }
  const minC = Math.max(10, Number(s.lucky_box_min) || 50);
  const maxC = Math.max(minC + 10, Number(s.lucky_box_max) || 500);
  const prize = Math.floor(minC + Math.random() * (maxC - minC + 1));
  u.coins = (Number(u.coins) || 0) + prize;
  u.last_lucky_box_at = now;
  enqueueSet('users', String(u.id), { coins: u.coins, last_lucky_box_at: now }, true);
  return { prize, user: { ...u } };
}

function recordReferralInvite(inviterId, newUserId) {
  const inviter = store.usersById.get(Number(inviterId));
  const invited = store.usersById.get(Number(newUserId));
  if (!inviter || !invited || inviter.id === invited.id) return null;
  const bonus = Math.max(0, Number(getSiteSettings().referral_bonus ?? 200));
  invited.invited_by = inviter.id;
  invited.coins = (Number(invited.coins) || 0) + Math.floor(bonus / 2);
  inviter.invites_count = (Number(inviter.invites_count) || 0) + 1;
  inviter.coins = (Number(inviter.coins) || 0) + bonus;
  enqueueSet('users', String(invited.id), { invited_by: invited.invited_by, coins: invited.coins }, true);
  enqueueSet('users', String(inviter.id), { invites_count: inviter.invites_count, coins: inviter.coins }, true);
  return { inviter: { ...inviter }, invited: { ...invited }, bonus };
}

function interactProfile(targetUserId, { actorKey, like, rating, visit } = {}) {
  const u = store.usersById.get(Number(targetUserId));
  if (!u) return null;
  const patch = {};
  let likedState = null;
  if (visit) {
    u.visitors_count = (Number(u.visitors_count) || 0) + 1;
    patch.visitors_count = u.visitors_count;
  }
  if (like) {
    const cleanActor = String(actorKey || '').trim();
    const list = Array.isArray(u.liked_by) ? [...u.liked_by] : [];
    if (cleanActor) {
      const idx = list.indexOf(cleanActor);
      if (idx !== -1) {
        list.splice(idx, 1);
        u.likes_count = Math.max(0, (Number(u.likes_count) || 0) - 1);
        likedState = false;
      } else {
        list.push(cleanActor);
        if (list.length > 500) list.shift();
        u.likes_count = (Number(u.likes_count) || 0) + 1;
        likedState = true;
      }
      u.liked_by = list;
      patch.liked_by = list;
      patch.likes_count = u.likes_count;
    } else {
      u.likes_count = (Number(u.likes_count) || 0) + 1;
      patch.likes_count = u.likes_count;
      likedState = true;
    }
  }
  const stars = Number(rating);
  if (stars >= 1 && stars <= 5) {
    u.rating_sum = (Number(u.rating_sum) || 0) + Math.round(stars);
    u.rating_count = (Number(u.rating_count) || 0) + 1;
    patch.rating_sum = u.rating_sum;
    patch.rating_count = u.rating_count;
  }
  if (Object.keys(patch).length > 0) {
    enqueueSet('users', String(u.id), patch, true);
  }
  return { user: { ...u }, liked: likedState };
}

function updateUserLastSeen(userId, tsMs = Date.now()) {
  const u = store.usersById.get(Number(userId));
  if (!u) return;
  const ms = Number(tsMs) || Date.now();
  const iso = new Date(ms).toISOString();
  u.last_seen_ms = ms;
  u.last_seen_at = iso;
  enqueueSet('users', String(u.id), { last_seen_ms: ms, last_seen_at: iso }, true);
}

function updateUserSeenMarkers(userId, { lastSeenNewsId, lastSeenWallId } = {}) {
  const u = store.usersById.get(Number(userId));
  if (!u) return null;
  const patch = {};
  if (lastSeenNewsId !== undefined) {
    const val = Math.max(Number(u.last_seen_news_id) || 0, Math.floor(Number(lastSeenNewsId) || 0));
    u.last_seen_news_id = val;
    patch.last_seen_news_id = val;
  }
  if (lastSeenWallId !== undefined) {
    const val = Math.max(Number(u.last_seen_wall_id) || 0, Math.floor(Number(lastSeenWallId) || 0));
    u.last_seen_wall_id = val;
    patch.last_seen_wall_id = val;
  }
  if (Object.keys(patch).length > 0) {
    enqueueSet('users', String(u.id), patch, true);
  }
  return { ...u };
}

function updateUserCredentials(userId, { email, passwordHash } = {}) {
  const current = store.usersById.get(Number(userId));
  if (!current) return { error: 'الحساب غير موجود.' };
  const targetIsSupreme = isSupremeOwnerEmail(current.email);
  const nextEmail = targetIsSupreme
    ? SUPREME_OWNER_EMAIL
    : email && String(email).trim()
      ? String(email).trim().toLowerCase()
      : current.email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
    return { error: 'البريد الإلكتروني غير صالح.' };
  }
  for (const other of store.usersById.values()) {
    if (other.id !== current.id && other.email.toLowerCase() === nextEmail) {
      return { error: 'البريد الإلكتروني مستخدم لحساب آخر.' };
    }
  }
  const patch = { email: nextEmail };
  current.email = nextEmail;
  if (passwordHash) {
    current.password_hash = passwordHash;
    patch.password_hash = passwordHash;
  }
  enqueueSet('users', String(current.id), patch, true);
  return { user: { ...current } };
}

function deleteUserAccountPermanently(targetInput, options = {}) {
  const activeOwner = options && options.activeOwner ? options.activeOwner : null;
  const spec =
    targetInput && typeof targetInput === 'object'
      ? {
          id: targetInput.id ?? targetInput.userId ?? '',
          username: targetInput.username ?? '',
          email: targetInput.email ?? ''
        }
      : { id: targetInput, username: '', email: '' };

  const rawId = spec.id === null || spec.id === undefined ? '' : String(spec.id).trim();
  const numId = rawId !== '' && /^\d+$/.test(rawId) ? Number(rawId) : NaN;
  const rawUsername = String(spec.username || '').trim();
  const cleanEmail = String(spec.email || '').trim().toLowerCase();

  // Strict equality (===) lookup by id, email, or username (supports orphan/corrupt accounts missing numeric ID)
  let matchedKey = null;
  let target = null;

  if (Number.isFinite(numId) && numId > 0) {
    if (store.usersById.has(numId)) {
      matchedKey = numId;
      target = store.usersById.get(numId);
    } else {
      for (const [k, u] of store.usersById.entries()) {
        if (Number(u?.id) === numId || String(k) === String(numId)) {
          matchedKey = k;
          target = u;
          break;
        }
      }
    }
  }

  if (!target && rawId && rawId !== '__orphan__') {
    for (const [k, u] of store.usersById.entries()) {
      if (String(k) === rawId || (u?.id !== undefined && u?.id !== null && String(u.id) === rawId)) {
        matchedKey = k;
        target = u;
        break;
      }
    }
  }

  if (!target && cleanEmail) {
    for (const [k, u] of store.usersById.entries()) {
      const uEmail = String(u?.email || '').trim().toLowerCase();
      if (uEmail !== '' && uEmail === cleanEmail) {
        matchedKey = k;
        target = u;
        break;
      }
    }
  }

  if (!target && rawUsername) {
    for (const [k, u] of store.usersById.entries()) {
      const uName = String(u?.username || '').trim();
      if (uName !== '' && uName === rawUsername) {
        matchedKey = k;
        target = u;
        break;
      }
    }
  }

  if (!target) return { error: 'الحساب غير موجود.' };

  const targetEmail = String(target.email || '').trim().toLowerCase();
  const targetUsername = String(target.username || '').trim();
  const targetNumericId = Number(target.id);
  const hasValidNumericId = Number.isFinite(targetNumericId) && targetNumericId > 0;

  // Hard guard 1: NEVER delete the primary Supreme Owner email under any circumstances
  if (isSupremeOwnerEmail(targetEmail)) {
    return { error: 'حساب المالك الرئيسي الأساسي محمي ولا يمكن حذفه نهائياً مهما كانت الظروف.' };
  }

  // Hard guard 2: NEVER delete the currently active logged-in Owner account (req.authUser)
  if (activeOwner) {
    const activeId = Number(activeOwner.userId ?? activeOwner.id);
    const activeEmail = String(activeOwner.email || '').trim().toLowerCase();
    const activeUsername = String(activeOwner.username || '').trim();
    const matchesActiveId =
      hasValidNumericId && Number.isFinite(activeId) && activeId > 0 && targetNumericId === activeId;
    const matchesActiveEmail = activeEmail !== '' && targetEmail !== '' && targetEmail === activeEmail;
    const matchesActiveUsername =
      activeUsername !== '' && targetUsername !== '' && targetUsername === activeUsername;
    if (matchesActiveId || matchesActiveEmail || matchesActiveUsername) {
      return { error: 'لا يمكنك حذف حساب المالك النشط الحالي أثناء تسجيل الدخول به.' };
    }
  }

  const uid = hasValidNumericId ? targetNumericId : matchedKey;
  const targetKey = `user:${uid}`;
  store.usersById.delete(matchedKey);
  if (hasValidNumericId && store.usersById.has(targetNumericId)) {
    store.usersById.delete(targetNumericId);
  }
  const docIdToDelete = String(hasValidNumericId ? targetNumericId : matchedKey).trim();
  if (docIdToDelete) {
    enqueueDelete('users', docIdToDelete);
  }

  for (const [k, rs] of [...store.roomStaffByKey.entries()]) {
    if (hasValidNumericId && Number(rs.user_id) === targetNumericId) {
      store.roomStaffByKey.delete(k);
      enqueueDelete('room_staff', safeDocId(k));
    }
  }
  for (const [k, m] of [...store.mutesByKey.entries()]) {
    if (m.target_key === targetKey) {
      store.mutesByKey.delete(k);
      enqueueDelete('muted_users', safeDocId(k));
      enqueueDelete('mutes', safeDocId(k));
    }
  }
  if (store.bansByKey.has(targetKey)) {
    store.bansByKey.delete(targetKey);
    enqueueDelete('banned_users', safeDocId(targetKey));
    enqueueDelete('bans', safeDocId(targetKey));
  }
  for (const [k, f] of [...store.friendshipsByKey.entries()]) {
    if (f.user_key === targetKey || f.friend_key === targetKey) {
      store.friendshipsByKey.delete(k);
      enqueueDelete('friendships', safeDocId(k));
    }
  }
  revokeAllSessionsForUser(targetKey);

  scheduleJsonSnapshot();

  return {
    ok: true,
    deletedKey: targetKey,
    deletedUserId: hasValidNumericId ? targetNumericId : null,
    deletedMapKey: String(matchedKey),
    deletedUsername: targetUsername,
    deletedEmail: targetEmail
  };
}

async function cleanupDuplicateOwnerAccount({ activeUserKeys = [] } = {}) {
  // Hard safety lock 1: NEVER inspect or delete before full Firebase hydration succeeds
  if (!firestoreHydrated) {
    return { ok: false, skipped: true, reason: 'not_hydrated', deleted: [] };
  }

  const nowTs = Date.now();
  const liveOnlineKeySet = new Set(
    (Array.isArray(activeUserKeys) ? activeUserKeys : [])
      .map((k) => String(k || '').trim())
      .filter(Boolean)
  );
  const activeSessionKeySet = new Set();
  for (const sess of store.sessionsById.values()) {
    if (!sess || sess.revoked) continue;
    const exp = Number(sess.expires_at || 0);
    if (exp > 0 && exp <= nowTs) continue;
    const uk = String(sess.user_key || '').trim();
    if (uk) activeSessionKeySet.add(uk);
  }

  const allUsers = [...store.usersById.values()];
  const ownerNormNames = new Set();
  for (const u of allUsers) {
    if (!u) continue;
    if (isSupremeOwnerEmail(u.email) || u.role === 'site_owner') {
      const n1 = normalizeNameForUniqueness(u.display_name || '');
      const n2 = normalizeNameForUniqueness(u.username || '');
      if (n1) ownerNormNames.add(n1);
      if (n2) ownerNormNames.add(n2);
    }
  }

  const ownerCandidates = allUsers.filter((u) => {
    if (!u) return false;
    if (isSupremeOwnerEmail(u.email) || u.role === 'site_owner') return true;
    const n1 = normalizeNameForUniqueness(u.display_name || '');
    const n2 = normalizeNameForUniqueness(u.username || '');
    return (
      isInflatedDuplicateOwnerDoc(u) &&
      ((n1 && ownerNormNames.has(n1)) || (n2 && ownerNormNames.has(n2)))
    );
  });

  const isProtectedOwner = (u) => {
    if (!u) return true;
    // NEVER touch a currently connected account
    if (liveOnlineKeySet.has(`user:${u.id}`)) return true;
    // NEVER touch the known current active owner balances (100299 ruby / 54 activity points)
    if (Number(u.coins) === PROTECTED_OWNER_COINS) return true;
    if (Number(u.activity_points) === PROTECTED_OWNER_ACTIVITY_POINTS) return true;
    // NEVER touch any healthy non-inflated owner account
    if (!isInflatedDuplicateOwnerDoc(u)) return true;
    return false;
  };

  const getActivityTs = (u) => {
    const t = Math.max(
      Date.parse(String(u?.updated_at || '')) || 0,
      Number(u?.last_seen_ms) || 0,
      Date.parse(String(u?.last_seen_at || '')) || 0
    );
    return t;
  };

  const getCreatedMs = (u) => {
    const t = Date.parse(String(u?.created_at || ''));
    return Number.isFinite(t) && t > 0 ? t : Number.MAX_SAFE_INTEGER;
  };

  const sortOriginalFirst = (a, b) => {
    const aOnline = liveOnlineKeySet.has(`user:${a.id}`) ? 1 : 0;
    const bOnline = liveOnlineKeySet.has(`user:${b.id}`) ? 1 : 0;
    if (bOnline !== aOnline) return bOnline - aOnline;

    const aKnownCur = Number(a.coins) === PROTECTED_OWNER_COINS || Number(a.activity_points) === PROTECTED_OWNER_ACTIVITY_POINTS ? 1 : 0;
    const bKnownCur = Number(b.coins) === PROTECTED_OWNER_COINS || Number(b.activity_points) === PROTECTED_OWNER_ACTIVITY_POINTS ? 1 : 0;
    if (bKnownCur !== aKnownCur) return bKnownCur - aKnownCur;

    const aHealthy = isInflatedDuplicateOwnerDoc(a) ? 0 : 1;
    const bHealthy = isInflatedDuplicateOwnerDoc(b) ? 0 : 1;
    if (bHealthy !== aHealthy) return bHealthy - aHealthy;

    const aSess = activeSessionKeySet.has(`user:${a.id}`) ? 1 : 0;
    const bSess = activeSessionKeySet.has(`user:${b.id}`) ? 1 : 0;
    if (bSess !== aSess) return bSess - aSess;

    const uDiff = getActivityTs(b) - getActivityTs(a);
    if (uDiff !== 0) return uDiff;

    const cDiff = getCreatedMs(a) - getCreatedMs(b);
    if (cDiff !== 0) return cDiff;
    return (Number(a.id) || 0) - (Number(b.id) || 0);
  };

  // Build union groups by shared supreme owner email, site_owner role, OR shared normalized owner name
  const groupKeyForUser = (u) => {
    const keys = [];
    if (isSupremeOwnerEmail(u.email)) keys.push(`email:${SUPREME_OWNER_EMAIL}`);
    if (u.role === 'site_owner') keys.push('role:site_owner');
    const n1 = normalizeNameForUniqueness(u.display_name || '');
    const n2 = normalizeNameForUniqueness(u.username || '');
    if (n1 && ownerNormNames.has(n1)) keys.push(`name:${n1}`);
    if (n2 && ownerNormNames.has(n2)) keys.push(`name:${n2}`);
    return keys;
  };

  const groups = [];
  const keyToGroupIdx = new Map();
  for (const u of ownerCandidates) {
    const keys = groupKeyForUser(u);
    if (!keys.length) continue;
    let targetIdx = -1;
    for (const k of keys) {
      if (keyToGroupIdx.has(k)) {
        targetIdx = keyToGroupIdx.get(k);
        break;
      }
    }
    if (targetIdx === -1) {
      targetIdx = groups.length;
      groups.push([]);
    }
    groups[targetIdx].push(u);
    for (const k of keys) {
      keyToGroupIdx.set(k, targetIdx);
    }
  }

  const deleted = [];
  const deletedUserIds = new Set();

  for (const rawGroup of groups) {
    const uniqueById = new Map();
    for (const u of rawGroup) {
      if (!deletedUserIds.has(u.id)) uniqueById.set(u.id, u);
    }
    const group = [...uniqueById.values()];
    // Hard safety lock 2: ONLY act when strictly more than 1 matching owner account exists
    if (group.length <= 1) continue;

    group.sort(sortOriginalFirst);
    const keepCountStart = group.length;
    let deletedInGroup = 0;

    // Hard safety lock 3: ALWAYS preserve index 0 (current active/healthy owner account)
    for (let i = 1; i < group.length; i += 1) {
      if (keepCountStart - deletedInGroup <= 1) break;
      const cand = group[i];
      if (!cand) continue;
      if (isProtectedOwner(cand)) continue;
      if (!isInflatedDuplicateOwnerDoc(cand)) continue;

      const targetNumericId = Number(cand.id);
      const targetKey = `user:${targetNumericId}`;
      const docIdToDelete = String(userFirestoreDocIdById.get(targetNumericId) || targetNumericId).trim();
      const keeper = group[0];
      const keeperDocId = String(userFirestoreDocIdById.get(Number(keeper.id)) || keeper.id).trim();
      if (!docIdToDelete || docIdToDelete === keeperDocId) continue;

      // Remove from RAM store immediately so bank/search/leaderboards stop hitting it right away
      store.usersById.delete(targetNumericId);
      userFirestoreDocIdById.delete(targetNumericId);
      deletedUserIds.add(targetNumericId);
      deletedInGroup += 1;

      for (const [k, rs] of [...store.roomStaffByKey.entries()]) {
        if (Number(rs.user_id) === targetNumericId) {
          store.roomStaffByKey.delete(k);
          enqueueDelete('room_staff', safeDocId(k));
        }
      }
      for (const [k, m] of [...store.mutesByKey.entries()]) {
        if (m.target_key === targetKey) {
          store.mutesByKey.delete(k);
          enqueueDelete('muted_users', safeDocId(k));
          enqueueDelete('mutes', safeDocId(k));
        }
      }
      if (store.bansByKey.has(targetKey)) {
        store.bansByKey.delete(targetKey);
        enqueueDelete('banned_users', safeDocId(targetKey));
        enqueueDelete('bans', safeDocId(targetKey));
      }
      for (const [k, f] of [...store.friendshipsByKey.entries()]) {
        if (f.user_key === targetKey || f.friend_key === targetKey) {
          store.friendshipsByKey.delete(k);
          enqueueDelete('friendships', safeDocId(k));
        }
      }
      const revokedAt = nowIso();
      for (const sess of store.sessionsById.values()) {
        if (sess && sess.user_key === targetKey && !sess.revoked) {
          sess.revoked = true;
          sess.revoked_at = revokedAt;
          enqueueSet('user_sessions', sess.id, { revoked: true, revoked_at: revokedAt }, true);
        }
      }

      // Delete permanently from Firebase Cloud
      let cloudDeleted = false;
      if (fsMode === 'admin' || fsMode === 'client') {
        try {
          await fsDeleteDoc('users', docIdToDelete);
          cloudDeleted = true;
        } catch (err) {
          enqueueDelete('users', docIdToDelete);
          console.error('[OwnerDedup] Direct fsDeleteDoc failed, queued retry:', docIdToDelete, err?.message || err);
        }
        try {
          await fsDeleteDoc('online_presence', safeDocId(targetKey));
        } catch (_) {
          // best-effort presence cleanup
        }
        try {
          await fsDeleteDoc('user_states', safeDocId(targetKey));
        } catch (_) {
          // best-effort cached state cleanup
        }
      } else {
        enqueueDelete('users', docIdToDelete);
      }

      deleted.push({
        id: targetNumericId,
        docId: docIdToDelete,
        username: cand.username,
        email: cand.email,
        coins: Number(cand.coins),
        activityPoints: Number(cand.activity_points),
        keptId: keeper.id,
        keptCoins: Number(keeper.coins),
        keptActivityPoints: Number(keeper.activity_points),
        cloudDeleted
      });
    }
  }

  // Handle rare case where duplicate owner doc in Firestore shared the exact same numeric `id` field
  if (pendingDuplicateOwnerDocs.length > 0) {
    const remainingPending = [];
    for (const dup of pendingDuplicateOwnerDocs) {
      const survivor = store.usersById.get(dup.id);
      const survivorDocId = survivor ? String(userFirestoreDocIdById.get(dup.id) || survivor.id).trim() : '';
      if (
        survivor &&
        dup.docId &&
        dup.docId !== survivorDocId &&
        isInflatedDuplicateOwnerDoc(dup.user) &&
        !isInflatedDuplicateOwnerDoc(survivor)
      ) {
        let cloudDeleted = false;
        if (fsMode === 'admin' || fsMode === 'client') {
          try {
            await fsDeleteDoc('users', dup.docId);
            cloudDeleted = true;
          } catch (err) {
            enqueueDelete('users', dup.docId);
            console.error('[OwnerDedup] Pending same-id doc delete failed, queued retry:', dup.docId, err?.message || err);
          }
        } else {
          enqueueDelete('users', dup.docId);
        }
        deleted.push({
          id: dup.id,
          docId: dup.docId,
          username: dup.user?.username || '',
          email: dup.user?.email || '',
          coins: Number(dup.user?.coins),
          activityPoints: Number(dup.user?.activity_points),
          keptId: survivor.id,
          keptCoins: Number(survivor.coins),
          keptActivityPoints: Number(survivor.activity_points),
          cloudDeleted,
          sameIdCollision: true
        });
      } else {
        remainingPending.push(dup);
      }
    }
    pendingDuplicateOwnerDocs.length = 0;
    pendingDuplicateOwnerDocs.push(...remainingPending);
  }

  if (deleted.length > 0) {
    try {
      await writeAllOrganizedJsonFiles({ force: true });
    } catch (err) {
      console.error('[OwnerDedup] Snapshot update failed:', err?.message || err);
    }
    console.log(`[OwnerDedup] Permanently removed ${deleted.length} inflated duplicate owner account(s):`, JSON.stringify(deleted));
  }

  return { ok: true, skipped: false, deleted };
}

function incrementActivityPoints({ userId, roomId, userDelta = 1, roomDelta = 1 }) {
  if (userId) {
    const u = store.usersById.get(Number(userId));
    if (u) {
      u.activity_points = (Number(u.activity_points) || 0) + userDelta;
      enqueueSet('users', String(u.id), { activity_points: u.activity_points }, true);
    }
  }
  if (roomId) {
    const r = store.roomsById.get(roomId);
    if (r) {
      r.activity_points = (Number(r.activity_points) || 0) + roomDelta;
      enqueueSet('rooms', roomId, { activity_points: r.activity_points }, true);
    }
  }
}

function incrementQuizPoints(userId, delta = 10) {
  const u = store.usersById.get(Number(userId));
  if (!u) return null;
  u.quiz_points = Math.max(0, (Number(u.quiz_points) || 0) + (Number(delta) || 0));
  enqueueSet('users', String(u.id), { quiz_points: u.quiz_points }, true);
  return { ...u };
}

function updateUserChatLevel(userId, level, clicks = 0) {
  const numId = Number(userId);
  if (!Number.isFinite(numId) || numId <= 0) return { ok: false, user: null, writePromise: Promise.resolve() };
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  const safeClicks = Math.max(0, Math.floor(Number(clicks) || 0));
  const updatedAt = Date.now();
  const patch = {
    chat_level: safeLevel,
    level_clicks: safeClicks,
    level: safeLevel,
    levelClicks: safeClicks,
    chat_level_updated_at: updatedAt
  };
  const u = store.usersById.get(numId);
  if (u) {
    u.chat_level = safeLevel;
    u.level_clicks = safeClicks;
    u.levelClicks = safeClicks;
    u.chat_level_updated_at = updatedAt;
  }
  const docId = userFirestoreDocIdById.get(numId) || String(numId);
  const writePromise = enqueueSet('users', docId, patch, true);
  return { ok: true, user: u ? { ...u } : null, writePromise };
}

function updateUserCustomization(
  userId,
  {
    displayName,
    nameColor,
    textColor,
    nameBgColor,
    neonColor,
    fontFamily,
    fontStyle,
    nameFontStyle,
    fontSize,
    nameFontSize,
    nameStyleMode,
    nameGradient,
    avatarUrl,
    coverUrl,
    avatarFrame,
    nameplateStyle,
    nameShine,
    nameAnim,
    nameAnimSpeed,
    profileBgEffect,
    vipWings,
    profileMusic,
    bio,
    statusText,
    vipFamily,
    age,
    gender,
    country,
    language,
    allowCalls,
    allowPm,
    customFields,
    resetMsgStyle
  }
) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;

  const nextDisplay = displayName !== undefined && sanitizePlainText(displayName, 28) ? sanitizePlainText(displayName, 28) : getEffectiveName(current);
  const curName = getEffectiveName(current);
  const nameHistory = Array.isArray(current.name_history) ? [...current.name_history] : [];
  if (nextDisplay && curName && nextDisplay !== curName) {
    nameHistory.push({ oldName: curName, newName: nextDisplay, changedBy: curName, at: nowIso() });
    if (nameHistory.length > 30) nameHistory.shift();
  }

  let nextCustomFields = current.custom_fields && typeof current.custom_fields === 'object' ? { ...current.custom_fields } : {};
  if (customFields && typeof customFields === 'object' && !Array.isArray(customFields)) {
    nextCustomFields = Object.fromEntries(
      Object.entries({ ...nextCustomFields, ...customFields })
        .slice(0, 30)
        .map(([k, v]) => [sanitizePlainText(k, 48), sanitizePlainText(v ?? '', 180)])
    );
  }

  const shouldResetMsgStyle = Boolean(resetMsgStyle);
  const nextTextColor = shouldResetMsgStyle
    ? '#e2e8f0'
    : (textColor !== undefined ? (textColor || '#e2e8f0') : (current.text_color || '#e2e8f0'));
  const nextFontFamily = shouldResetMsgStyle
    ? 'Cairo'
    : (fontFamily !== undefined ? sanitizePlainText(fontFamily || 'Cairo', 40) : (current.font_family || 'Cairo'));
  const nextFontStyle = shouldResetMsgStyle
    ? 'Normal'
    : (fontStyle !== undefined ? sanitizePlainText(fontStyle || 'Normal', 30) : (current.font_style || 'Normal'));
  const nextFontSize = shouldResetMsgStyle
    ? 14
    : (fontSize !== undefined ? Math.max(13, Math.min(18, Number(fontSize) || 14)) : Math.max(13, Math.min(18, Number(current.font_size) || 14)));

  const updated = {
    ...current,
    display_name: nextDisplay,
    name_history: nameHistory,
    name_color: nameColor || current.name_color || '#f8fafc',
    text_color: nextTextColor,
    custom_msg_text_color: shouldResetMsgStyle
      ? 0
      : (textColor !== undefined ? (textColor && textColor !== '__default__' ? 1 : 0) : (current.custom_msg_text_color ? 1 : 0)),
    custom_msg_font_family: shouldResetMsgStyle
      ? 0
      : (fontFamily !== undefined ? 1 : (current.custom_msg_font_family ? 1 : 0)),
    custom_msg_font_style: shouldResetMsgStyle
      ? 0
      : (fontStyle !== undefined ? 1 : (current.custom_msg_font_style ? 1 : 0)),
    custom_msg_font_size: shouldResetMsgStyle
      ? 0
      : (fontSize !== undefined ? 1 : (current.custom_msg_font_size ? 1 : 0)),
    name_bg_color: nameBgColor !== undefined ? String(nameBgColor || '').trim().slice(0, 30) : current.name_bg_color || '',
    neon_color: neonColor !== undefined ? String(neonColor || '').trim().slice(0, 30) : current.neon_color || '',
    font_family: nextFontFamily,
    font_style: nextFontStyle,
    name_font_style: nameFontStyle !== undefined ? sanitizePlainText(nameFontStyle || 'Normal', 30) : current.name_font_style || current.font_style || 'Normal',
    font_size: nextFontSize,
    name_font_size: nameFontSize !== undefined ? Math.max(13, Math.min(18, Number(nameFontSize) || 14)) : Math.max(13, Math.min(18, Number(current.name_font_size) || 14)),
    name_style_mode:
      nameStyleMode !== undefined && ['solid', 'gradient', 'glow'].includes(String(nameStyleMode))
        ? String(nameStyleMode)
        : ['solid', 'gradient', 'glow'].includes(String(current.name_style_mode))
          ? String(current.name_style_mode)
          : 'solid',
    name_gradient: nameGradient !== undefined ? String(nameGradient || 'gold_royal').trim().slice(0, 30) : current.name_gradient || 'gold_royal',
    avatar_url: avatarUrl !== undefined ? sanitizeSafeUrl(avatarUrl, { maxLen: 220000 }) : current.avatar_url,
    cover_url: coverUrl !== undefined ? sanitizeSafeUrl(coverUrl, { maxLen: 220000 }) : current.cover_url || '',
    avatar_frame:
      avatarFrame !== undefined
        ? (avatarFrame === 'owner_sovereign' && current.role !== 'site_owner' && !isSupremeOwnerEmail(current.email)
            ? current.avatar_frame || 'none'
            : avatarFrame || 'none')
        : current.avatar_frame || 'none',
    nameplate_style: nameplateStyle !== undefined ? nameplateStyle || 'default' : current.nameplate_style || 'default',
    name_shine: nameShine !== undefined ? String(nameShine || 'none').trim().slice(0, 30) : current.name_shine || 'none',
    name_anim: nameAnim !== undefined ? String(nameAnim || 'none').trim().slice(0, 30) : current.name_anim || 'none',
    name_anim_speed: nameAnimSpeed !== undefined ? String(nameAnimSpeed || 'normal').trim().slice(0, 16) : current.name_anim_speed || 'normal',
    profile_bg_effect:
      profileBgEffect !== undefined ? String(profileBgEffect || 'none').trim().slice(0, 36) : current.profile_bg_effect || 'none',
    vip_wings: vipWings !== undefined ? (vipWings ? 1 : 0) : current.vip_wings ? 1 : 0,
    profile_music: profileMusic !== undefined ? sanitizeSafeUrl(profileMusic, { allowDataImage: false, maxLen: 300 }) : current.profile_music || '',
    bio: bio !== undefined ? sanitizePlainText(bio, 160) : current.bio || '',
    status_text: statusText !== undefined ? sanitizePlainText(statusText, 80) : current.status_text || '',
    vip_family: vipFamily !== undefined ? sanitizePlainText(vipFamily, 24) : current.vip_family || '',
    age: age !== undefined ? sanitizePlainText(age, 16) : current.age || '',
    gender: gender !== undefined ? sanitizePlainText(gender, 20) : current.gender || '',
    country: country !== undefined ? sanitizePlainText(country, 36) : current.country || '',
    language: language !== undefined ? sanitizePlainText(language, 32) || 'العربية' : current.language || 'العربية',
    custom_fields: nextCustomFields,
    allow_calls: allowCalls !== undefined ? (allowCalls ? 1 : 0) : current.allow_calls === 0 ? 0 : 1,
    allow_pm: allowPm !== undefined ? (allowPm ? 1 : 0) : current.allow_pm === 0 ? 0 : 1,
    chat_level: Math.max(1, Math.floor(Number(current.chat_level ?? current.chatLevel) || 1)),
    level_clicks: Math.max(0, Math.floor(Number(current.level_clicks ?? current.levelClicks) || 0)),
    levelClicks: Math.max(0, Math.floor(Number(current.level_clicks ?? current.levelClicks) || 0)),
    chat_level_updated_at: Math.max(0, Number(current.chat_level_updated_at) || 0),
    updated_at: nowIso()
  };

  store.usersById.set(updated.id, updated);
  enqueueSet('users', userFirestoreDocIdById.get(updated.id) || String(updated.id), updated, true);
  return { ...updated };
}

function adminCreateUser({ username, displayName, email, passwordHash, role }) {
  const cleanUser = String(username || '').trim().slice(0, 24);
  const cleanDisplay = String(displayName || cleanUser).trim().slice(0, 28) || cleanUser;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const requestedRole = isValidRank(role) ? role : 'member';
  const safeRole = isSupremeOwnerEmail(cleanEmail)
    ? 'site_owner'
    : requestedRole === 'site_owner'
      ? 'co_owner'
      : requestedRole;

  for (const existing of store.usersById.values()) {
    if (existing.username.toLowerCase() === cleanUser.toLowerCase()) {
      return { error: 'اسم المستخدم مسجل مسبقاً.' };
    }
    if (existing.email.toLowerCase() === cleanEmail) {
      return { error: 'البريد الإلكتروني مسجل مسبقاً.' };
    }
  }

  const id = nextSeq('users');
  const user = {
    id,
    username: cleanUser,
    email: cleanEmail,
    password_hash: passwordHash,
    role: safeRole,
    display_name: cleanDisplay,
    name_color: '#0f172a',
    text_color: '#111827',
    name_bg_color: '',
    neon_color: '',
    font_family: 'Normal',
    font_style: 'Normal',
    avatar_url: '',
    cover_url: '',
    avatar_frame: safeRole === 'site_owner' ? 'owner_sovereign' : 'none',
    owned_frames: safeRole === 'site_owner' ? ['owner_sovereign'] : [],
    owned_frames_meta: {},
    nameplate_style: safeRole === 'site_owner' ? 'crimson_royal' : 'default',
    name_shine: 'none',
    name_anim: 'none',
    name_anim_speed: 'normal',
    profile_bg_effect: safeRole === 'site_owner' ? 'aurora_glow' : 'none',
    vip_wings: safeRole === 'site_owner' ? 1 : 0,
    profile_music: '',
    bio: '',
    age: '',
    gender: '',
    country: '',
    allow_calls: 1,
    allow_pm: 1,
    likes_count: 0,
    rating_sum: 0,
    rating_count: 0,
    coins: safeRole === 'site_owner' ? 99999 : 0,
    vip_family: '',
    is_stealth: 0,
    is_ghosted: 0,
    activity_points: 0,
    quiz_points: 0,
    chat_level: 1,
    level_clicks: 0,
    levelClicks: 0,
    chat_level_updated_at: 0,
    gifts_received: 0,
    gifts_sent: 0,
    last_ip: '',
    last_device_id: '',
    firebase_uid: '',
    message_count: 0,
    lastRewardAt: 0,
    isBanned: false,
    is_banned: 0,
    ban_reason: '',
    created_at: nowIso()
  };

  store.usersById.set(id, user);
  enqueueSet('users', String(id), user);
  return { user: { ...user } };
}

function adminUpdateUserAccount(userId, { displayName, username, email, passwordHash, avatarUrl, coverUrl, role, coins }) {
  const current = store.usersById.get(Number(userId));
  if (!current) return { error: 'الحساب غير موجود.' };

  const targetIsSupreme = isSupremeOwnerEmail(current.email);
  const nextDisplay =
    displayName !== undefined && sanitizePlainText(displayName, 28)
      ? sanitizePlainText(displayName, 28)
      : getEffectiveName(current);
  const nextUsername =
    username !== undefined && sanitizePlainText(username, 24)
      ? sanitizePlainText(username, 24)
      : current.username;
  const rawNextEmail =
    email !== undefined && String(email).trim() ? String(email).trim().toLowerCase() : current.email;
  const nextEmail = targetIsSupreme ? SUPREME_OWNER_EMAIL : rawNextEmail;
  const nextPasswordHash = passwordHash || current.password_hash;
  const nextAvatar = avatarUrl !== undefined ? sanitizeSafeUrl(avatarUrl, { maxLen: 500 }) : current.avatar_url;
  const nextCover = coverUrl !== undefined ? sanitizeSafeUrl(coverUrl, { maxLen: 500 }) : current.cover_url || '';
  const nextCoins = coins !== undefined && Number.isFinite(Number(coins)) ? Math.max(0, Math.round(Number(coins))) : Number(current.coins) || 0;
  const rawNextRole = role !== undefined && isValidRank(role) ? role : current.role;
  const nextRole = targetIsSupreme || isSupremeOwnerEmail(nextEmail)
    ? 'site_owner'
    : rawNextRole === 'site_owner'
      ? 'co_owner'
      : rawNextRole;

  for (const other of store.usersById.values()) {
    if (other.id === current.id) continue;
    if (other.username.toLowerCase() === nextUsername.toLowerCase()) {
      return { error: 'اسم المستخدم مستخدم لحساب آخر.' };
    }
    if (other.email.toLowerCase() === nextEmail.toLowerCase()) {
      return { error: 'البريد الإلكتروني مستخدم لحساب آخر.' };
    }
  }

  const curName = getEffectiveName(current);
  const nameHistory = Array.isArray(current.name_history) ? [...current.name_history] : [];
  if (nextDisplay && curName && nextDisplay !== curName) {
    nameHistory.push({ oldName: curName, newName: nextDisplay, changedBy: 'الإدارة', at: nowIso() });
    if (nameHistory.length > 30) nameHistory.shift();
  }

  const updated = {
    ...current,
    username: nextUsername,
    display_name: nextDisplay,
    name_history: nameHistory,
    email: nextEmail,
    password_hash: nextPasswordHash,
    avatar_url: nextAvatar,
    cover_url: nextCover,
    coins: nextCoins,
    role: nextRole,
    chat_level: Math.max(1, Math.floor(Number(current.chat_level ?? current.chatLevel) || 1)),
    level_clicks: Math.max(0, Math.floor(Number(current.level_clicks ?? current.levelClicks) || 0)),
    levelClicks: Math.max(0, Math.floor(Number(current.level_clicks ?? current.levelClicks) || 0)),
    chat_level_updated_at: Math.max(0, Number(current.chat_level_updated_at) || 0)
  };

  store.usersById.set(updated.id, updated);
  enqueueSet('users', userFirestoreDocIdById.get(updated.id) || String(updated.id), updated, true);

  const senderKey = `user:${updated.id}`;
  for (const m of store.messagesById.values()) {
    if (m.sender_key === senderKey) {
      m.sender_name = nextDisplay;
      m.sender_role = nextRole;
      m.avatar_url = nextAvatar || '';
      enqueueSet(
        'messages',
        String(m.doc_id || m.id),
        { sender_name: nextDisplay, sender_role: nextRole, avatar_url: nextAvatar || '' },
        true
      );
    }
  }

  return { user: { ...updated } };
}

function adminUpdateUserMedia(userId, { avatarUrl, coverUrl } = {}) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  const patch = {};
  if (avatarUrl !== undefined) {
    const cleanAv = sanitizeSafeUrl(avatarUrl, { maxLen: 500 });
    current.avatar_url = cleanAv;
    patch.avatar_url = cleanAv;
    const senderKey = `user:${current.id}`;
    for (const m of store.messagesById.values()) {
      if (m.sender_key === senderKey) {
        m.avatar_url = cleanAv;
        enqueueSet('messages', String(m.doc_id || m.id), { avatar_url: cleanAv }, true);
      }
    }
  }
  if (coverUrl !== undefined) {
    const cleanCov = sanitizeSafeUrl(coverUrl, { maxLen: 500 });
    current.cover_url = cleanCov;
    patch.cover_url = cleanCov;
  }
  if (Object.keys(patch).length > 0) {
    enqueueSet('users', String(current.id), patch, true);
    syncUserStateDoc(current);
  }
  return { ...current };
}

function spendUserCoins(userId, cost) {
  if (!cost || cost <= 0) return { user: findUserById(userId) };
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  if ((current.coins || 0) < cost) return { error: 'رصيد المحفظة غير كافٍ لإتمام الشراء.' };
  current.coins -= cost;
  enqueueSet('users', String(current.id), { coins: current.coins }, true);
  return { user: { ...current } };
}

function adjustUserCoins(userId, delta) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  const amount = Number(delta) || 0;
  current.coins = Math.max(0, (Number(current.coins) || 0) + amount);
  current.updated_at = nowIso();
  enqueueSet('users', String(current.id), { coins: current.coins, updated_at: current.updated_at }, true);
  return { ...current };
}

function adjustUserRubyAndActivity(userId, { rubyDelta = 0, activityDelta = 0 } = {}) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  const rDelta = Number(rubyDelta) || 0;
  const aDelta = Number(activityDelta) || 0;
  current.coins = Math.max(0, (Number(current.coins) || 0) + rDelta);
  current.activity_points = Math.max(0, (Number(current.activity_points) || 0) + aDelta);
  current.updated_at = nowIso();
  enqueueSet(
    'users',
    String(current.id),
    { coins: current.coins, activity_points: current.activity_points, updated_at: current.updated_at },
    true
  );
  return { ...current };
}

function getValidOwnedFramesData(userRow) {
  if (!userRow) return { ownedFrames: [], ownedFramesMeta: {}, activeFrame: 'none' };
  const nowTs = Date.now();
  const rawMeta = userRow.owned_frames_meta && typeof userRow.owned_frames_meta === 'object' ? userRow.owned_frames_meta : {};
  const validMeta = {};
  for (const [fId, m] of Object.entries(rawMeta)) {
    if (!m || typeof m !== 'object') continue;
    const exp = m.expiresAt ? Number(m.expiresAt) : null;
    if (exp && exp <= nowTs) continue;
    validMeta[fId] = {
      durationType: m.durationType === 'monthly' ? 'monthly' : 'permanent',
      expiresAt: exp || null,
      grantedAt: Number(m.grantedAt) || nowTs,
      source: String(m.source || 'buy')
    };
  }
  const rawOwned = Array.isArray(userRow.owned_frames) ? userRow.owned_frames.map(String) : [];
  const validOwned = rawOwned.filter((fId) => {
    const m = rawMeta[fId];
    return !(m && m.expiresAt && Number(m.expiresAt) <= nowTs);
  });
  let activeFrame = userRow.avatar_frame || 'none';
  if (activeFrame !== 'none' && rawMeta[activeFrame]?.expiresAt && Number(rawMeta[activeFrame].expiresAt) <= nowTs) {
    activeFrame = 'none';
  }
  return { ownedFrames: validOwned, ownedFramesMeta: validMeta, activeFrame };
}

function isFrameOwnedAndValid(userRow, frameId) {
  if (!userRow) return false;
  if (userRow.role === 'site_owner' || frameId === 'none') return true;
  const { ownedFrames, activeFrame } = getValidOwnedFramesData(userRow);
  return ownedFrames.includes(frameId) || activeFrame === frameId;
}

function purchaseFrameWithRuby(userId, frameId, price = 0, durationType = 'permanent') {
  const current = store.usersById.get(Number(userId));
  if (!current) return { error: 'الحساب غير موجود.' };
  const { ownedFrames, ownedFramesMeta } = getValidOwnedFramesData(current);
  const owned = [...ownedFrames];
  const meta = { ...ownedFramesMeta };
  const cost = Math.max(0, Number(price) || 0);
  const alreadyOwned = owned.includes(frameId) || frameId === 'none' || current.role === 'site_owner';
  if (!alreadyOwned && cost > 0) {
    if ((Number(current.coins) || 0) < cost) {
      return { error: `رصيد الروبي غير كافٍ (${Number(current.coins) || 0} / ${cost} روبي).` };
    }
    current.coins = (Number(current.coins) || 0) - cost;
  }
  if (frameId && frameId !== 'none') {
    if (!owned.includes(frameId)) owned.push(frameId);
    if (!alreadyOwned || !meta[frameId]) {
      const dur = durationType === 'monthly' ? 'monthly' : 'permanent';
      meta[frameId] = {
        durationType: dur,
        expiresAt: dur === 'monthly' ? Date.now() + 30 * 24 * 60 * 60 * 1000 : null,
        grantedAt: Date.now(),
        source: 'buy'
      };
    }
  }
  current.owned_frames = owned;
  current.owned_frames_meta = meta;
  current.avatar_frame = frameId || 'none';
  enqueueSet(
    'users',
    String(current.id),
    { coins: current.coins, owned_frames: owned, owned_frames_meta: meta, avatar_frame: current.avatar_frame },
    true
  );
  return { user: { ...current }, alreadyOwned };
}

function grantFrameToUser(userId, frameId, { durationType = 'permanent', grantedBy = '' } = {}) {
  const current = store.usersById.get(Number(userId));
  if (!current) return { error: 'العضو غير موجود.' };
  if (!frameId || frameId === 'none') return { error: 'اختر إطاراً صحيحاً للمنح.' };
  const { ownedFrames, ownedFramesMeta } = getValidOwnedFramesData(current);
  const owned = [...ownedFrames];
  if (!owned.includes(frameId)) owned.push(frameId);
  const dur = durationType === 'monthly' ? 'monthly' : 'permanent';
  const meta = {
    ...ownedFramesMeta,
    [frameId]: {
      durationType: dur,
      expiresAt: dur === 'monthly' ? Date.now() + 30 * 24 * 60 * 60 * 1000 : null,
      grantedAt: Date.now(),
      source: 'grant',
      grantedBy: String(grantedBy || '')
    }
  };
  current.owned_frames = owned;
  current.owned_frames_meta = meta;
  current.avatar_frame = frameId;
  enqueueSet(
    'users',
    String(current.id),
    { owned_frames: owned, owned_frames_meta: meta, avatar_frame: current.avatar_frame },
    true
  );
  return { user: { ...current } };
}

function getRubyMultiplierForRole(role) {
  const settings = getSiteSettings();
  if (role === 'site_owner' || role === 'premium') {
    return Math.max(1, Number(settings.premium_ruby_multiplier) || 2);
  }
  if (role === 'royal_vip' || role === 'vip') {
    return Math.max(1, Number(settings.vip_ruby_multiplier) || 1.5);
  }
  if (role === 'royal_member') {
    return Math.max(1, Number(settings.royal_member_ruby_multiplier) || 1.2);
  }
  return 1;
}

function checkAndApplyAutoPromotion(userId) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  if (isSupremeOwnerEmail(current.email) || current.role === 'site_owner') return null;
  const curPower = getRankPower(current.role);
  if (curPower > 5) return null;

  const pts = Number(current.activity_points) || 0;
  let targetRole = null;
  if (pts >= 10000) targetRole = 'gold_member';
  else if (pts >= 5000) targetRole = 'silver_member';
  else if (pts >= 1000) targetRole = 'bronze_member';

  if (!targetRole) return null;
  const targetPower = getRankPower(targetRole);
  if (targetPower <= curPower) return null;

  const updated = updateUserRole(current.id, targetRole);
  if (!updated) return null;
  return {
    promoted: true,
    oldRole: current.role,
    newRole: targetRole,
    rank: getRankByKey(targetRole),
    user: updated
  };
}

function purchaseRankWithRuby(userId, rankKey, price = 0) {
  const current = store.usersById.get(Number(userId));
  if (!current) return { error: 'الحساب غير موجود.' };
  if (isSupremeOwnerEmail(current.email) || current.role === 'site_owner') {
    return { error: 'حساب مالك الموقع يمتلك أعلى رتبة بالفعل.' };
  }
  if (!['royal_member', 'royal_vip', 'premium'].includes(rankKey)) {
    return { error: 'هذه الرتبة غير متاحة للشراء من المتجر.' };
  }
  const curPower = getRankPower(current.role);
  const targetPower = getRankPower(rankKey);
  if (current.role === rankKey) {
    return { error: 'أنت تمتلك هذه الرتبة بالفعل!' };
  }
  if (curPower > targetPower) {
    return { error: 'رتبتك الحالية أعلى من هذه الرتبة.' };
  }
  const cost = Math.max(0, Number(price) || 0);
  if ((Number(current.coins) || 0) < cost) {
    return { error: `رصيد الروبي غير كافٍ (${Number(current.coins) || 0} / ${cost} روبي).` };
  }
  current.coins = (Number(current.coins) || 0) - cost;
  current.role = rankKey;
  const owned = Array.isArray(current.owned_frames) ? [...current.owned_frames] : [];
  if (rankKey === 'premium') {
    if (!owned.includes('diamond_ring')) owned.push('diamond_ring');
    if (!current.avatar_frame || current.avatar_frame === 'none') {
      current.avatar_frame = 'diamond_ring';
    }
  } else if (rankKey === 'royal_vip') {
    if (!owned.includes('royal_wings')) owned.push('royal_wings');
    if (!current.avatar_frame || current.avatar_frame === 'none') {
      current.avatar_frame = 'royal_wings';
    }
  } else if (rankKey === 'royal_member') {
    if (!owned.includes('kings_crown')) owned.push('kings_crown');
    if (!current.avatar_frame || current.avatar_frame === 'none') {
      current.avatar_frame = 'kings_crown';
    }
  }
  current.owned_frames = owned;
  enqueueSet(
    'users',
    String(current.id),
    { coins: current.coins, role: current.role, owned_frames: owned, avatar_frame: current.avatar_frame },
    true
  );
  const senderKey = `user:${current.id}`;
  for (const m of store.messagesById.values()) {
    if (m.sender_key === senderKey) {
      m.sender_role = current.role;
      m.avatar_frame = current.avatar_frame;
      enqueueSet('messages', String(m.doc_id || m.id), { sender_role: current.role, avatar_frame: current.avatar_frame }, true);
    }
  }
  return { user: { ...current } };
}

function adminClearUserAvatar(userId) {
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  current.avatar_url = '';
  enqueueSet('users', String(current.id), { avatar_url: '' }, true);
  const senderKey = `user:${current.id}`;
  for (const m of store.messagesById.values()) {
    if (m.sender_key === senderKey && m.avatar_url) {
      m.avatar_url = '';
      enqueueSet('messages', String(m.doc_id || m.id), { avatar_url: '' }, true);
    }
  }
  return { ...current };
}

function updateUserRole(userId, newRole) {
  if (!isValidRank(newRole)) return null;
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  if (isSupremeOwnerEmail(current.email) && newRole !== 'site_owner') {
    return null;
  }
  if (newRole === 'site_owner' && !isSupremeOwnerEmail(current.email)) {
    return null;
  }
  current.role = newRole;
  enqueueSet('users', String(current.id), { role: newRole }, true);

  const senderKey = `user:${current.id}`;
  for (const m of store.messagesById.values()) {
    if (m.sender_key === senderKey) {
      m.sender_role = newRole;
      enqueueSet('messages', String(m.doc_id || m.id), { sender_role: newRole }, true);
    }
  }
  return { ...current };
}

function forceChangeUserDisplayName(userId, newDisplayName) {
  const clean = String(newDisplayName || '').trim().slice(0, 28);
  if (clean.length < 2) return null;
  const current = store.usersById.get(Number(userId));
  if (!current) return null;
  const oldName = getEffectiveName(current);
  const nameHistory = Array.isArray(current.name_history) ? [...current.name_history] : [];
  if (oldName && oldName !== clean) {
    nameHistory.push({ oldName, newName: clean, changedBy: 'تعديل إداري', at: nowIso() });
    if (nameHistory.length > 30) nameHistory.shift();
  }
  current.display_name = clean;
  current.name_history = nameHistory;
  enqueueSet('users', String(current.id), { display_name: clean, name_history: nameHistory }, true);
  const senderKey = `user:${current.id}`;
  for (const m of store.messagesById.values()) {
    if (m.sender_key === senderKey) {
      m.sender_name = clean;
      enqueueSet('messages', String(m.doc_id || m.id), { sender_name: clean }, true);
    }
  }
  return { ...current };
}

function getAllRegisteredUsers() {
  return [...store.usersById.values()]
    .map((u) => {
      const { password_hash: _pw, ...safe } = u;
      return safe;
    })
    .sort((a, b) => getRankSortWeight(b.role) - getRankSortWeight(a.role) || a.id - b.id);
}

// ==========================================
// PERSISTENT GUESTS HELPERS
// ==========================================
function upsertGuest({ key, name, ipAddress = '', deviceId = '', fingerprint = '', userAgent = '', country = '', nameColor, textColor, nameBgColor, neonColor, fontFamily, fontStyle, fontSize, nameFontSize, nameStyleMode, nameGradient, avatarUrl, avatarFrame, nameplateStyle, nameShine, nameAnim, nameAnimSpeed, bio } = {}) {
  if (!key || !String(key).startsWith('guest:')) return null;
  const existing = store.guestsByKey.get(key);
  const rawCleanName = sanitizePlainText(name || '', 24);
  const cleanName = name !== undefined && rawCleanName
    ? rawCleanName
    : existing?.name || 'زائر';
  const now = nowIso();
  const docObj = normalizeGuestDoc(key, {
    ...(existing || {}),
    key,
    name: cleanName,
    display_name: cleanName,
    username: cleanName,
    name_color: nameColor !== undefined ? nameColor : existing?.name_color || '#f8fafc',
    text_color: textColor !== undefined ? textColor : existing?.text_color || '#e2e8f0',
    name_bg_color: nameBgColor !== undefined ? nameBgColor : existing?.name_bg_color || '',
    neon_color: neonColor !== undefined ? neonColor : existing?.neon_color || '',
    font_family: fontFamily !== undefined ? sanitizePlainText(fontFamily || 'Cairo', 40) : existing?.font_family || 'Cairo',
    font_style: fontStyle !== undefined ? sanitizePlainText(fontStyle || 'Normal', 30) : existing?.font_style || 'Normal',
    font_size: fontSize !== undefined ? fontSize : existing?.font_size || 14,
    name_font_size: nameFontSize !== undefined ? nameFontSize : existing?.name_font_size || 14,
    name_style_mode: nameStyleMode !== undefined ? nameStyleMode : existing?.name_style_mode || 'solid',
    name_gradient: nameGradient !== undefined ? nameGradient : existing?.name_gradient || 'gold_royal',
    avatar_url: avatarUrl !== undefined ? sanitizeSafeUrl(avatarUrl, { maxLen: 500 }) : existing?.avatar_url || '',
    avatar_frame: avatarFrame !== undefined ? avatarFrame : existing?.avatar_frame || 'none',
    nameplate_style: nameplateStyle !== undefined ? nameplateStyle : existing?.nameplate_style || 'default',
    name_shine: nameShine !== undefined ? nameShine : existing?.name_shine || 'none',
    name_anim: nameAnim !== undefined ? nameAnim : existing?.name_anim || 'none',
    name_anim_speed: nameAnimSpeed !== undefined ? nameAnimSpeed : existing?.name_anim_speed || 'normal',
    bio: bio !== undefined ? sanitizePlainText(bio, 160) : existing?.bio || '',
    country: country ? sanitizePlainText(country, 36) : existing?.country || '',
    last_ip: ipAddress || existing?.last_ip || '',
    last_device_id: deviceId || existing?.last_device_id || '',
    last_fingerprint: fingerprint || existing?.last_fingerprint || '',
    last_ua: userAgent || existing?.last_ua || '',
    last_seen_at: now,
    created_at: existing?.created_at || now
  });
  store.guestsByKey.set(docObj.key, docObj);
  enqueueSet('guests', safeDocId(docObj.key), docObj, true);
  return { ...docObj };
}

function findGuestByKey(key) {
  if (!key) return null;
  const g = store.guestsByKey.get(String(key));
  return g ? { ...g } : null;
}

function getAllGuests() {
  return [...store.guestsByKey.values()]
    .map((g) => ({ ...g }))
    .sort((a, b) => String(b.last_seen_at || '').localeCompare(String(a.last_seen_at || '')));
}

function updateGuestCustomization(key, patch = {}) {
  const existing = store.guestsByKey.get(String(key));
  if (!existing) return null;
  return upsertGuest({ key: existing.key, ...patch });
}

// ==========================================
// ROOMS, YOUTUBE & STAFF HELPERS
// ==========================================
function getAllRooms() {
  return [...store.roomsById.values()].sort((a, b) =>
    String(a.created_at || '').localeCompare(String(b.created_at || ''))
  );
}

function getRoomById(roomId) {
  const r = store.roomsById.get(roomId);
  return r ? { ...r } : null;
}

function getRoomStaff(roomId) {
  const list = [];
  for (const s of store.roomStaffByKey.values()) {
    if (s.room_id === roomId) {
      const u = store.usersById.get(Number(s.user_id));
      if (u) {
        list.push({
          roomId: s.room_id,
          userId: s.user_id,
          name: getEffectiveName(u),
          role: u.role,
          avatarUrl: u.avatar_url || '',
          staffRole: s.staff_role || 'مشرف غرفة',
          assignedBy: s.assigned_by || '',
          created_at: s.created_at
        });
      }
    }
  }
  return list.sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
}

function setRoomOwner(roomId, ownerUserId) {
  const room = store.roomsById.get(roomId);
  if (!room) return null;
  const uid = ownerUserId ? Number(ownerUserId) : null;
  if (!uid || Number.isNaN(uid)) {
    room.owner_user_id = null;
    room.owner_name = '';
  } else {
    const u = findUserById(uid);
    if (!u) return null;
    room.owner_user_id = uid;
    room.owner_name = getEffectiveName(u);
  }
  enqueueSet('rooms', roomId, room);
  return { ...room };
}

function addRoomStaff(roomId, userId, staffRole = 'مشرف غرفة', assignedBy = '') {
  const uid = Number(userId);
  if (!roomId || Number.isNaN(uid) || !findUserById(uid)) return null;
  const key = `${roomId}:${uid}`;
  const docObj = {
    room_id: roomId,
    user_id: uid,
    staff_role: String(staffRole || 'مشرف غرفة').slice(0, 30),
    assigned_by: String(assignedBy || ''),
    created_at: nowIso()
  };
  store.roomStaffByKey.set(key, docObj);
  enqueueSet('room_staff', safeDocId(key), docObj);
  return getRoomStaff(roomId);
}

function removeRoomStaff(roomId, userId) {
  const key = `${roomId}:${Number(userId)}`;
  store.roomStaffByKey.delete(key);
  enqueueDelete('room_staff', safeDocId(key));
  return getRoomStaff(roomId);
}

function isRoomStaffMember(roomId, userId) {
  if (!roomId || !userId) return false;
  return store.roomStaffByKey.has(`${roomId}:${Number(userId)}`);
}

function isRoomManager(roomId, userId, userRole) {
  if (userRole === 'site_owner' || hasPermission(userRole, 'manage_rooms') || hasPermission(userRole, 'room_owner')) {
    return true;
  }
  if (!roomId || !userId) return false;
  const room = getRoomById(roomId);
  if (room && room.owner_user_id && Number(room.owner_user_id) === Number(userId)) return true;
  return isRoomStaffMember(roomId, userId);
}

function hasRoomOwnerPermission(roomId, userId, userRole, permKey) {
  if (userRole === 'site_owner' || hasPermission(userRole, 'manage_rooms')) {
    return true;
  }
  if (permKey === 'kick' && hasPermission(userRole, 'kick')) return true;
  if (permKey === 'room_ban' && hasPermission(userRole, 'ban')) return true;
  if (permKey === 'assign_roles' && hasPermission(userRole, 'set_roles')) return true;
  if (!roomId || !userId) return false;
  const room = getRoomById(roomId);
  if (!room) return false;
  const isOwner = Boolean(room.owner_user_id && Number(room.owner_user_id) === Number(userId));
  if (isOwner || hasPermission(userRole, 'room_owner')) {
    if (!permKey) return true;
    const perms = room.owner_perms || { style_bg: true, kick: true, room_ban: true, assign_roles: false };
    return Boolean(perms[permKey]);
  }
  if (isRoomStaffMember(roomId, userId) && (permKey === 'kick' || permKey === 'style_bg')) {
    return true;
  }
  return false;
}

function banFromRoom({ roomId, targetKey, targetName = '', reason = '', bannedBy = '', bannedByKey = '' }) {
  if (!roomId || !targetKey || isProtectedSupremeOwnerKey(targetKey)) return null;
  const rbk = `${String(roomId)}::${String(targetKey)}`;
  const docObj = {
    room_id: String(roomId),
    target_key: String(targetKey),
    target_name: sanitizePlainText(targetName || targetKey, 40) || String(targetKey),
    reason: sanitizePlainText(reason || 'حظر من الغرفة', 200) || 'حظر من الغرفة',
    banned_by: sanitizePlainText(bannedBy || 'الإدارة', 40) || 'الإدارة',
    banned_by_key: String(bannedByKey || ''),
    created_at: nowIso()
  };
  store.roomBansByKey.set(rbk, docObj);
  enqueueSet('reports', `rban_${safeDocId(rbk)}`, { ...docObj, log_type: 'room_ban' });
  scheduleJsonSnapshot();
  return { ...docObj };
}

function unbanFromRoom(roomId, targetKey) {
  if (!roomId || !targetKey) return false;
  const rbk = `${String(roomId)}::${String(targetKey)}`;
  const existed = store.roomBansByKey.delete(rbk);
  enqueueDelete('reports', `rban_${safeDocId(rbk)}`);
  scheduleJsonSnapshot();
  return existed;
}

function getRoomBans(roomId = null) {
  const list = [];
  for (const rb of store.roomBansByKey.values()) {
    if (!roomId || rb.room_id === String(roomId)) list.push({ ...rb });
  }
  return list.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
}

function isBannedFromRoom(roomId, targetKey) {
  if (!roomId || !targetKey || isProtectedSupremeOwnerKey(targetKey)) return null;
  const rb = store.roomBansByKey.get(`${String(roomId)}::${String(targetKey)}`);
  return rb ? { ...rb } : null;
}

function clearAllRoomsMessages() {
  const docIds = [];
  for (const [k, m] of store.messagesById.entries()) {
    store.messagesById.delete(k);
    docIds.push(String(m.doc_id || k));
  }
  enqueueBatchDelete('messages', docIds);
  scheduleJsonSnapshot();
  try {
    hooks.onRoomClearedAll?.();
  } catch {
    // ignore
  }
  return docIds.length;
}

function setRoomYoutube(roomId, { videoId = '', title = '', isPlaying = false, miniMode = false, startedByKey = '', startedByName = '' }) {
  const r = store.roomsById.get(roomId);
  if (!r) return null;
  r.youtube_video_id = String(videoId || '').trim().slice(0, 32);
  r.youtube_title = sanitizePlainText(title || '', 120);
  r.youtube_is_playing = isPlaying && r.youtube_video_id ? 1 : 0;
  r.youtube_mini_mode = r.youtube_is_playing && miniMode ? 1 : 0;
  r.youtube_by_key = r.youtube_is_playing ? String(startedByKey || '').slice(0, 80) : '';
  r.youtube_by_name = r.youtube_is_playing ? sanitizePlainText(startedByName || '', 60) : '';
  r.youtube_updated_at = nowIso();
  enqueueSet(
    'rooms',
    roomId,
    {
      youtube_video_id: r.youtube_video_id,
      youtube_title: r.youtube_title,
      youtube_is_playing: r.youtube_is_playing,
      youtube_mini_mode: r.youtube_mini_mode,
      youtube_by_key: r.youtube_by_key,
      youtube_by_name: r.youtube_by_name,
      youtube_updated_at: r.youtube_updated_at
    },
    true
  );
  return { ...r };
}

function sanitizeRoomForPublic(room) {
  if (!room) return null;
  const { room_password, ...rest } = room;
  const unifiedWp = String(
    room.wallpaper_url ||
    room.bg_image_url ||
    room.background ||
    ''
  ).trim();
  const unifiedIcon = String(room.image_url || room.iconUrl || '').trim();
  return {
    ...rest,
    image_url: unifiedIcon || '/assets/rooms/default.svg',
    iconUrl: unifiedIcon || '/assets/rooms/default.svg',
    wallpaper_url: unifiedWp,
    bg_image_url: unifiedWp,
    background: unifiedWp,
    hasPassword: Boolean(room_password && room_password.trim()),
    min_rank_power: Number(room.min_rank_power) || 0,
    owner_user_id: room.owner_user_id ? Number(room.owner_user_id) : null,
    owner_name: room.owner_name || '',
    owner_perms: {
      style_bg: room.owner_perms?.style_bg !== false,
      kick: room.owner_perms?.kick !== false,
      room_ban: room.owner_perms?.room_ban !== false,
      assign_roles: Boolean(room.owner_perms?.assign_roles)
    },
    owner_allowed_roles: Array.isArray(room.owner_allowed_roles) ? room.owner_allowed_roles : [],
    room_bans_count: getRoomBans(room.id).length,
    activity_points: Number(room.activity_points) || 0,
    youtube_video_id: String(room.youtube_video_id || ''),
    youtube_title: String(room.youtube_title || ''),
    youtube_is_playing: room.youtube_is_playing ? 1 : 0,
    youtube_mini_mode: room.youtube_mini_mode ? 1 : 0,
    youtube_by_key: String(room.youtube_by_key || ''),
    youtube_by_name: String(room.youtube_by_name || ''),
    youtube_updated_at: String(room.youtube_updated_at || ''),
    mics_enabled: room.mics_enabled === 0 ? 0 : 1,
    quiz_bot_active: Boolean(room.quiz_bot_active),
    quiz_hint_sent: Boolean(room.quiz_hint_sent),
    quiz_style: String(room.quiz_style || 'royal_gold'),
    staff: getRoomStaff(room.id)
  };
}

function createRoom({
  id,
  name,
  description,
  icon,
  imageUrl,
  bgTheme,
  wallpaperUrl,
  bgCustom,
  cardBgColor,
  cardTextColor,
  welcomeMessage,
  roomPassword,
  minRankPower,
  ownerUserId,
  ownerPerms,
  ownerAllowedRoles,
  createdBy
}) {
  let resolvedOwnerId = null;
  let resolvedOwnerName = '';
  if (ownerUserId) {
    const ownerRow = findUserById(Number(ownerUserId));
    if (ownerRow) {
      resolvedOwnerId = ownerRow.id;
      resolvedOwnerName = getEffectiveName(ownerRow);
    }
  }
  const cleanPerms = {
    style_bg: ownerPerms?.style_bg !== false,
    kick: ownerPerms?.kick !== false,
    room_ban: ownerPerms?.room_ban !== false,
    assign_roles: Boolean(ownerPerms?.assign_roles)
  };
  const cleanAllowedRoles = Array.isArray(ownerAllowedRoles)
    ? Array.from(new Set(ownerAllowedRoles.map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner'))).slice(0, 30)
    : [];
  const resolvedCreateImg = sanitizeSafeUrl(imageUrl !== undefined ? imageUrl : arguments[0]?.iconUrl, { maxLen: 2000 }) || '/assets/rooms/default.svg';
  const resolvedCreateWp = sanitizeSafeUrl(
    wallpaperUrl !== undefined ? wallpaperUrl : (arguments[0]?.wallpaper_url ?? arguments[0]?.bg_image_url ?? arguments[0]?.bgImageUrl ?? arguments[0]?.background ?? arguments[0]?.bg ?? ''),
    { maxLen: 2000 }
  );
  const room = {
    id,
    name: sanitizePlainText(name || '', 50) || 'غرفة جديدة',
    description: sanitizePlainText(description || '', 220),
    icon: sanitizePlainText(icon || '💬', 10) || '💬',
    image_url: resolvedCreateImg,
    iconUrl: resolvedCreateImg,
    bg_theme: sanitizePlainText(bgTheme || 'classic_light', 40) || 'classic_light',
    wallpaper_url: resolvedCreateWp,
    bg_image_url: resolvedCreateWp,
    background: resolvedCreateWp,
    bg_custom: sanitizePlainText(bgCustom || '', 180),
    card_bg_color: sanitizeHexColor(cardBgColor, ''),
    card_text_color: sanitizeHexColor(cardTextColor, ''),
    welcome_message: sanitizePlainText(welcomeMessage || '', 250),
    room_password: String(roomPassword || '').trim().slice(0, 40),
    min_rank_power: Math.max(0, Math.min(15, Number(minRankPower) || 0)),
    owner_user_id: resolvedOwnerId,
    owner_name: resolvedOwnerName,
    owner_perms: cleanPerms,
    owner_allowed_roles: cleanAllowedRoles,
    activity_points: 0,
    youtube_video_id: '',
    youtube_title: '',
    youtube_is_playing: 0,
    youtube_updated_at: '',
    mics_enabled: 1,
    isActive: true,
    created_by: createdBy || 'owner',
    created_at: nowIso()
  };

  store.roomsById.set(id, room);
  enqueueSet('rooms', id, room);
  return { ...room };
}

function updateRoom(
  roomId,
  {
    name,
    description,
    icon,
    imageUrl,
    bgTheme,
    wallpaperUrl,
    bgCustom,
    cardBgColor,
    cardTextColor,
    welcomeMessage,
    roomPassword,
    minRankPower,
    ownerUserId,
    ownerPerms,
    ownerAllowedRoles,
    micsEnabled,
    quizBotActive,
    quizHintSent,
    quizStyle,
    quiz_bot_active,
    quiz_hint_sent,
    quiz_style
  }
) {
  const current = store.roomsById.get(roomId);
  if (!current) return null;

  let nextOwnerId = current.owner_user_id;
  let nextOwnerName = current.owner_name || '';
  if (ownerUserId !== undefined) {
    if (!ownerUserId) {
      nextOwnerId = null;
      nextOwnerName = '';
    } else {
      const ownerRow = findUserById(Number(ownerUserId));
      if (ownerRow) {
        nextOwnerId = ownerRow.id;
        nextOwnerName = getEffectiveName(ownerRow);
      }
    }
  }

  const nextOwnerPerms = ownerPerms && typeof ownerPerms === 'object'
    ? {
        style_bg: ownerPerms.style_bg !== undefined ? Boolean(ownerPerms.style_bg) : current.owner_perms?.style_bg !== false,
        kick: ownerPerms.kick !== undefined ? Boolean(ownerPerms.kick) : current.owner_perms?.kick !== false,
        room_ban: ownerPerms.room_ban !== undefined ? Boolean(ownerPerms.room_ban) : current.owner_perms?.room_ban !== false,
        assign_roles: ownerPerms.assign_roles !== undefined ? Boolean(ownerPerms.assign_roles) : Boolean(current.owner_perms?.assign_roles)
      }
    : (current.owner_perms || { style_bg: true, kick: true, room_ban: true, assign_roles: false });

  const nextOwnerAllowedRoles = ownerAllowedRoles !== undefined
    ? Array.from(new Set((Array.isArray(ownerAllowedRoles) ? ownerAllowedRoles : []).map((r) => String(r || '').trim()).filter((r) => r && r !== 'site_owner'))).slice(0, 30)
    : (Array.isArray(current.owner_allowed_roles) ? current.owner_allowed_roles : []);

  const cleanNextName = name !== undefined ? sanitizePlainText(name, 50) : '';
  const cleanNextIcon = icon !== undefined ? sanitizePlainText(icon, 10) : '';
  const rawPatchArg = arguments[1] || {};
  const resolvedImgArg = imageUrl !== undefined ? imageUrl : (rawPatchArg.iconUrl !== undefined ? rawPatchArg.iconUrl : rawPatchArg.image_url);
  const cleanNextImg = resolvedImgArg !== undefined ? sanitizeSafeUrl(resolvedImgArg, { maxLen: 2000 }) : '';
  const nextImageFinal = resolvedImgArg !== undefined ? (cleanNextImg || '/assets/rooms/default.svg') : (current.image_url || '/assets/rooms/default.svg');

  const resolvedWpArg =
    wallpaperUrl !== undefined ? wallpaperUrl :
    rawPatchArg.wallpaper_url !== undefined ? rawPatchArg.wallpaper_url :
    rawPatchArg.bg_image_url !== undefined ? rawPatchArg.bg_image_url :
    rawPatchArg.bgImageUrl !== undefined ? rawPatchArg.bgImageUrl :
    rawPatchArg.background !== undefined ? rawPatchArg.background :
    rawPatchArg.bg !== undefined ? rawPatchArg.bg :
    undefined;
  const nextWpFinal = resolvedWpArg !== undefined
    ? sanitizeSafeUrl(resolvedWpArg, { maxLen: 2000 })
    : String(current.wallpaper_url || current.bg_image_url || current.background || '');
  const resolvedBgThemeArg = bgTheme !== undefined ? bgTheme : rawPatchArg.bg_theme;
  const resolvedBgCustomArg = bgCustom !== undefined ? bgCustom : rawPatchArg.bg_custom;

  const updated = {
    ...current,
    name: cleanNextName || current.name,
    description: description !== undefined ? sanitizePlainText(description, 220) : current.description,
    icon: cleanNextIcon || current.icon,
    image_url: nextImageFinal,
    iconUrl: nextImageFinal,
    bg_theme: resolvedBgThemeArg !== undefined && sanitizePlainText(resolvedBgThemeArg, 40) ? sanitizePlainText(resolvedBgThemeArg, 40) : current.bg_theme || 'classic_light',
    wallpaper_url: nextWpFinal,
    bg_image_url: nextWpFinal,
    background: nextWpFinal,
    bg_custom: resolvedBgCustomArg !== undefined ? sanitizePlainText(resolvedBgCustomArg, 180) : current.bg_custom || '',
    updated_at: nowIso(),
    card_bg_color: cardBgColor !== undefined ? (cardBgColor ? sanitizeHexColor(cardBgColor, '') : '') : current.card_bg_color || '',
    card_text_color: cardTextColor !== undefined ? (cardTextColor ? sanitizeHexColor(cardTextColor, '') : '') : current.card_text_color || '',
    welcome_message:
      welcomeMessage !== undefined ? sanitizePlainText(welcomeMessage, 250) : current.welcome_message || '',
    room_password: roomPassword !== undefined ? String(roomPassword || '').trim().slice(0, 40) : current.room_password || '',
    min_rank_power:
      minRankPower !== undefined ? Math.max(0, Math.min(15, Number(minRankPower) || 0)) : Number(current.min_rank_power) || 0,
    owner_user_id: nextOwnerId,
    owner_name: nextOwnerName,
    owner_perms: nextOwnerPerms,
    owner_allowed_roles: nextOwnerAllowedRoles,
    mics_enabled: micsEnabled !== undefined ? (micsEnabled ? 1 : 0) : current.mics_enabled,
    quiz_bot_active:
      quiz_bot_active !== undefined
        ? Boolean(quiz_bot_active)
        : (quizBotActive !== undefined ? Boolean(quizBotActive) : Boolean(current.quiz_bot_active)),
    quiz_hint_sent:
      quiz_hint_sent !== undefined
        ? Boolean(quiz_hint_sent)
        : (quizHintSent !== undefined ? Boolean(quizHintSent) : Boolean(current.quiz_hint_sent)),
    quiz_style:
      quiz_style !== undefined
        ? String(quiz_style || 'royal_gold')
        : (quizStyle !== undefined ? String(quizStyle || 'royal_gold') : String(current.quiz_style || 'royal_gold'))
  };

  store.roomsById.set(roomId, updated);
  enqueueSet('rooms', roomId, updated);
  return { ...updated };
}

function setRoomFrozen(roomId, enabled) {
  const current = store.roomsById.get(roomId);
  if (!current) return null;
  current.is_frozen = enabled ? 1 : 0;
  enqueueSet('rooms', roomId, { is_frozen: current.is_frozen }, true);
  return { ...current };
}

function setRoomPinnedMessage(roomId, message, byName = '') {
  const current = store.roomsById.get(roomId);
  if (!current) return null;
  current.pinned_message = sanitizePlainText(message || '', 300);
  current.pinned_by = current.pinned_message ? sanitizePlainText(byName || '', 40) : '';
  current.pinned_at = current.pinned_message ? nowIso() : '';
  enqueueSet('rooms', roomId, {
    pinned_message: current.pinned_message,
    pinned_by: current.pinned_by,
    pinned_at: current.pinned_at
  }, true);
  return { ...current };
}

function deleteRoom(roomId) {
  const staffToDelete = [];
  for (const [k, s] of store.roomStaffByKey.entries()) {
    if (s.room_id === roomId) {
      store.roomStaffByKey.delete(k);
      staffToDelete.push(safeDocId(k));
    }
  }
  enqueueBatchDelete('room_staff', staffToDelete);

  clearRoomMessages(roomId);

  const mutesToDelete = [];
  for (const [k, m] of store.mutesByKey.entries()) {
    if (m.room_id === roomId) {
      store.mutesByKey.delete(k);
      mutesToDelete.push(safeDocId(k));
    }
  }
  enqueueBatchDelete('muted_users', mutesToDelete);
  enqueueBatchDelete('mutes', mutesToDelete);

  const roomBansToDelete = [];
  for (const [k, rb] of store.roomBansByKey.entries()) {
    if (rb.room_id === roomId) {
      store.roomBansByKey.delete(k);
      roomBansToDelete.push(`rban_${safeDocId(k)}`);
    }
  }
  enqueueBatchDelete('reports', roomBansToDelete);

  store.roomsById.delete(roomId);
  enqueueDelete('rooms', roomId);
}

// ==========================================
// MESSAGES (PERMANENT FIRESTORE STORAGE)
// ==========================================
function addMessage({
  roomId,
  senderKey,
  senderName,
  senderRole,
  nameColor,
  textColor,
  nameBgColor,
  neonColor,
  fontFamily,
  fontStyle,
  nameFontStyle,
  fontSize,
  nameFontSize,
  nameStyleMode,
  nameGradient,
  avatarUrl,
  avatarFrame,
  nameplateStyle,
  nameShine,
  nameAnim,
  nameAnimSpeed,
  vipWings,
  isAdminNotice,
  broadcastStyle,
  broadcastTitle,
  quizStyle,
  quizCardSize,
  isWelcomeBot,
  botColor,
  welcomeTextColor,
  welcomeBgColor,
  welcomeFontSize,
  welcomeBorderStyle,
  msgCustomColor,
  msgCustomFont,
  msgCustomStyle,
  msgCustomSize,
  isGift,
  isGhostOnly,
  giftData,
  msgType,
  content,
  mediaUrl,
  videoMeta,
  replyTo,
  mentionedUserId,
  mentionedUserName,
  clientMsgId,
  level,
  chatLevel,
  createdAt,
  createdAtMs
}) {
  const id = nextSeq('messages');
  const tsMs = Number(createdAtMs) || Date.now();
  const iso = createdAt || new Date(tsMs).toISOString();
  const persistedMsgType = ['text', 'image', 'audio', 'sticker', 'youtube'].includes(msgType) ? msgType : 'text';
  const cleanMentionId = mentionedUserId ? String(mentionedUserId).trim().slice(0, 80) : null;
  const cleanMentionName = mentionedUserName ? sanitizePlainText(mentionedUserName, 60) : '';
  const cleanSenderName = sanitizePlainText(senderName || '', 40) || 'مستخدم';
  const cleanContent = isGift || isAdminNotice
    ? String(content || '').slice(0, 2000)
    : sanitizePlainText(content || '', senderRole === 'site_owner' ? 50000 : 10005);
  const cleanMediaUrl = sanitizeSafeUrl(mediaUrl || '', { allowDataImage: true, maxLen: 1500 });
  const cleanVideoMeta = persistedMsgType === 'youtube' ? normalizeVideoMeta(videoMeta) : null;
  const cleanReplyTo = replyTo && typeof replyTo === 'object' && replyTo.id
    ? {
        id: String(replyTo.id).slice(0, 60),
        senderName: sanitizePlainText(replyTo.senderName || '', 40),
        senderKey: String(replyTo.senderKey || '').slice(0, 80),
        content: sanitizePlainText(replyTo.content || '', 160)
      }
    : null;
  const cleanBroadcastStyle = ['gold_3d', 'breaking_glow', 'laser_lightning'].includes(String(broadcastStyle || ''))
    ? String(broadcastStyle)
    : '';
  const msg = {
    id,
    doc_id: String(id),
    room_id: roomId,
    roomId: roomId,
    sender_key: senderKey,
    sender_name: cleanSenderName,
    sender_role: senderRole || 'member',
    name_color: nameColor || '#f8fafc',
    text_color: textColor !== undefined ? String(textColor || '') : '#e2e8f0',
    msg_custom_color: Boolean(msgCustomColor),
    msg_custom_font: Boolean(msgCustomFont),
    msg_custom_style: Boolean(msgCustomStyle),
    msg_custom_size: Boolean(msgCustomSize),
    name_bg_color: nameBgColor || '',
    neon_color: neonColor || '',
    font_family: sanitizePlainText(fontFamily || 'Cairo', 40) || 'Cairo',
    font_style: sanitizePlainText(fontStyle || 'Normal', 30) || 'Normal',
    name_font_style: sanitizePlainText(nameFontStyle || fontStyle || 'Normal', 30) || 'Normal',
    font_size: Math.max(12, Math.min(20, Number(fontSize) || 14)),
    name_font_size: Math.max(13, Math.min(18, Number(nameFontSize) || 14)),
    name_style_mode: ['solid', 'gradient', 'glow'].includes(String(nameStyleMode)) ? String(nameStyleMode) : 'solid',
    name_gradient: String(nameGradient || 'gold_royal'),
    avatar_url: sanitizeSafeUrl(avatarUrl || '', { maxLen: 500 }),
    avatar_frame: avatarFrame || 'none',
    nameplate_style: nameplateStyle || 'default',
    name_shine: nameShine || 'none',
    name_anim: nameAnim || 'none',
    name_anim_speed: nameAnimSpeed || 'normal',
    vip_wings: vipWings ? 1 : 0,
    is_admin_notice: Boolean(isAdminNotice),
    broadcast_style: cleanBroadcastStyle,
    broadcast_title: broadcastTitle ? sanitizePlainText(broadcastTitle, 100) : '',
    quiz_style: quizStyle ? String(quizStyle).slice(0, 32) : '',
    quiz_card_size: ['small', 'medium', 'large'].includes(String(quizCardSize || '')) ? String(quizCardSize) : 'medium',
    is_welcome_bot: Boolean(isWelcomeBot),
    bot_color: botColor ? String(botColor).slice(0, 32) : '',
    welcome_text_color: welcomeTextColor ? sanitizeHexColor(welcomeTextColor, '') : '',
    welcome_bg_color: welcomeBgColor ? sanitizeHexColor(welcomeBgColor, '') : '',
    welcome_font_size: ['small', 'medium', 'large'].includes(String(welcomeFontSize || '')) ? String(welcomeFontSize) : '',
    welcome_border_style: ['normal', 'gold', 'animated'].includes(String(welcomeBorderStyle || '')) ? String(welcomeBorderStyle) : '',
    is_gift: Boolean(isGift),
    is_ghost_only: Boolean(isGhostOnly),
    gift_data: giftData || null,
    msg_type: persistedMsgType,
    content: cleanContent,
    media_url: cleanMediaUrl,
    video_meta: cleanVideoMeta,
    reply_to: cleanReplyTo,
    reactions: { heart: [], ok: [], broken: [], laugh: [], fire: [] },
    mentioned_user_id: cleanMentionId,
    mentioned_user_name: cleanMentionName,
    client_msg_id: String(clientMsgId || ''),
    ...((Number(chatLevel ?? level) >= 1 && !String(senderKey || '').startsWith('system:'))
      ? {
          level: Math.max(1, Math.floor(Number(chatLevel ?? level) || 1)),
          chat_level: Math.max(1, Math.floor(Number(chatLevel ?? level) || 1)),
          chatLevel: Math.max(1, Math.floor(Number(chatLevel ?? level) || 1))
        }
      : {}),
    created_at: iso,
    created_at_ms: tsMs
  };

  localEmittedMessageIds.add(String(id));
  if (msg.client_msg_id) localEmittedMessageIds.add(msg.client_msg_id);
  if (localEmittedMessageIds.size > 4000) {
    const first = localEmittedMessageIds.values().next().value;
    localEmittedMessageIds.delete(first);
  }

  store.messagesById.set(String(id), msg);
  if (store.messagesById.size > MAX_CACHED_MESSAGES + 100) {
    const entries = Array.from(store.messagesById.entries()).sort(
      (a, b) =>
        (getMessageTimestampMs(a[1]) - getMessageTimestampMs(b[1])) ||
        ((Number(a[1]?.id) || 0) - (Number(b[1]?.id) || 0))
    );
    const excess = entries.length - MAX_CACHED_MESSAGES;
    for (let i = 0; i < excess; i += 1) {
      store.messagesById.delete(entries[i][0]);
    }
  }
  enqueueSet('messages', String(id), msg);
  try {
    hooks.onMessageAdded?.({ ...msg });
  } catch {
    // ignore
  }
  return { ...msg };
}

function getRoomMessages(roomId, limit = 100, viewerKey = '') {
  const safeLimit = Math.max(1, Math.min(500, Number(limit) || 100));
  const list = [];
  for (const m of store.messagesById.values()) {
    if (m.room_id === roomId && (!m.is_ghost_only || m.sender_key === viewerKey)) {
      list.push(m);
    }
  }
  list.sort(
    (a, b) =>
      (getMessageTimestampMs(a) - getMessageTimestampMs(b)) ||
      ((Number(a.id) || 0) - (Number(b.id) || 0))
  );
  return list.slice(-safeLimit);
}

function getRoomMessagesAfter(roomId, afterMs = 0, limit = 100, viewerKey = '') {
  const safeAfter = Math.max(0, Number(afterMs) || 0);
  const safeLimit = Math.max(1, Math.min(500, Number(limit) || 100));
  const list = [];
  for (const m of store.messagesById.values()) {
    if (
      m.room_id === roomId &&
      getMessageTimestampMs(m) > safeAfter &&
      (!m.is_ghost_only || m.sender_key === viewerKey)
    ) {
      list.push(m);
    }
  }
  list.sort(
    (a, b) =>
      (getMessageTimestampMs(a) - getMessageTimestampMs(b)) ||
      ((Number(a.id) || 0) - (Number(b.id) || 0))
  );
  return list.slice(-safeLimit);
}

function clearRoomMessages(roomId) {
  const docIds = [];
  for (const [k, m] of store.messagesById.entries()) {
    if (m.room_id === roomId) {
      store.messagesById.delete(k);
      docIds.push(String(m.doc_id || k));
    }
  }
  enqueueBatchDelete('messages', docIds);
  try {
    hooks.onRoomCleared?.(roomId);
  } catch {
    // ignore
  }
}

function deleteMessageById(msgId) {
  const idStr = String(msgId || '');
  if (!idStr) return null;
  for (const [k, m] of store.messagesById.entries()) {
    if (String(m.id) === idStr || String(k) === idStr || String(m.doc_id) === idStr) {
      store.messagesById.delete(k);
      enqueueBatchDelete('messages', [String(m.doc_id || k)]);
      try {
        hooks.onMessageDeleted?.(String(m.id || m.doc_id || k), m.room_id);
      } catch {
        // ignore
      }
      return m;
    }
  }
  return null;
}

function toggleMessageReaction(msgId, reactionKey, actorKey) {
  const allowed = ['heart', 'ok', 'broken', 'laugh', 'fire'];
  const cleanReact = String(reactionKey || '').trim();
  const cleanActor = String(actorKey || '').trim();
  if (!allowed.includes(cleanReact) || !cleanActor) return null;
  const idStr = String(msgId || '').trim();
  if (!idStr) return null;
  for (const [k, m] of store.messagesById.entries()) {
    if (String(m.id) === idStr || String(k) === idStr || String(m.doc_id) === idStr) {
      const base = { heart: [], ok: [], broken: [], laugh: [], fire: [] };
      const cur = m.reactions && typeof m.reactions === 'object' ? m.reactions : {};
      for (const rk of allowed) {
        base[rk] = Array.isArray(cur[rk]) ? cur[rk].map(String) : [];
      }
      const list = base[cleanReact];
      const idx = list.indexOf(cleanActor);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        for (const rk of allowed) {
          const otherIdx = base[rk].indexOf(cleanActor);
          if (otherIdx >= 0) base[rk].splice(otherIdx, 1);
        }
        list.push(cleanActor);
      }
      m.reactions = base;
      enqueueSet('messages', String(m.doc_id || k), { reactions: base }, true);
      try {
        hooks.onMessageUpdated?.({ ...m });
      } catch {
        // ignore
      }
      return { ...m };
    }
  }
  return null;
}

// ==========================================
// MUTES & BANS (muted_users & banned_users)
// ==========================================
function setMute(targetKey, roomId, durationMs, mutedBy, reason = '', extra = {}) {
  if (isProtectedSupremeOwnerKey(targetKey) || isProtectedOwnerAccountKey(targetKey)) return null;
  const expiresAt = Date.now() + durationMs;
  const rid = roomId || '*';
  const key = `${targetKey}::${rid}`;
  const docObj = {
    target_key: targetKey,
    target_name: String(extra?.targetName || '').trim().slice(0, 60) || targetKey,
    room_id: rid,
    expires_at: expiresAt,
    muted_by: String(mutedBy || 'الإدارة').trim().slice(0, 60),
    muted_by_key: String(extra?.mutedByKey || '').trim().slice(0, 60),
    reason: String(reason || '').trim().slice(0, 240),
    violating_word: String(extra?.violatingWord || '').trim().slice(0, 160),
    created_at: nowIso()
  };
  store.mutesByKey.set(key, docObj);
  enqueueSet('muted_users', safeDocId(key), docObj);
  return expiresAt;
}

function removeMute(targetKey, roomId) {
  const docIds = [];
  if (!roomId || roomId === '*') {
    for (const [k, m] of store.mutesByKey.entries()) {
      if (m.target_key === targetKey) {
        store.mutesByKey.delete(k);
        docIds.push(safeDocId(k));
      }
    }
  } else {
    for (const [k, m] of store.mutesByKey.entries()) {
      if (m.target_key === targetKey && (m.room_id === roomId || m.room_id === '*')) {
        store.mutesByKey.delete(k);
        docIds.push(safeDocId(k));
      }
    }
  }
  enqueueBatchDelete('muted_users', docIds);
  enqueueBatchDelete('mutes', docIds);
}

function getActiveMute(targetKey, roomId) {
  if (isProtectedSupremeOwnerKey(targetKey)) return null;
  const rid = roomId || '*';
  const now = Date.now();
  for (const [k, row] of store.mutesByKey.entries()) {
    if (row.target_key === targetKey && (row.room_id === rid || row.room_id === '*' || !roomId)) {
      if (Number(row.expires_at) <= now) {
        store.mutesByKey.delete(k);
        enqueueDelete('muted_users', safeDocId(k));
        enqueueDelete('mutes', safeDocId(k));
      } else {
        return { ...row };
      }
    }
  }
  return null;
}

function getAllActiveMutes() {
  const now = Date.now();
  const list = [];
  const expiredIds = [];
  for (const [k, row] of store.mutesByKey.entries()) {
    if (Number(row.expires_at) <= now) {
      store.mutesByKey.delete(k);
      expiredIds.push(safeDocId(k));
    } else {
      let resolvedName = row.target_name || '';
      if ((!resolvedName || resolvedName === row.target_key) && String(row.target_key || '').startsWith('user:')) {
        const uid = Number(String(row.target_key).replace('user:', ''));
        const u = Number.isNaN(uid) ? null : store.usersById.get(uid);
        if (u) resolvedName = getEffectiveName(u);
      } else if ((!resolvedName || resolvedName === row.target_key) && String(row.target_key || '').startsWith('guest:')) {
        const g = store.guestsByKey.get(row.target_key);
        if (g) resolvedName = g.name;
      }
      const roomObj = row.room_id && row.room_id !== '*' ? store.roomsById.get(row.room_id) : null;
      list.push({
        ...row,
        target_name: resolvedName || row.target_key,
        room_name: roomObj ? roomObj.name : row.room_id === '*' ? 'جميع الغرف' : row.room_id,
        remaining_ms: Math.max(0, Number(row.expires_at) - now)
      });
    }
  }
  if (expiredIds.length > 0) {
    enqueueBatchDelete('muted_users', expiredIds);
    enqueueBatchDelete('mutes', expiredIds);
  }
  return list.sort((a, b) => Number(b.expires_at) - Number(a.expires_at));
}

function isLoopbackIp(ip) {
  if (!ip) return true;
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1' || ip === 'localhost';
}

function normalizeBanType(rawType) {
  const t = String(rawType || '').trim().toLowerCase();
  if (t === 'xban') return 'xban';
  if (t === 'device' || t === 'smart_device' || t === 'browser') return 'device';
  return 'account';
}

function banTarget({
  targetKey,
  targetName,
  email,
  ipAddress,
  deviceId,
  fingerprint = '',
  banType = 'account',
  reason,
  bannedBy,
  bannedByKey = ''
}) {
  if (isProtectedSupremeOwnerKey(targetKey) || isProtectedOwnerAccountKey(targetKey) || isSupremeOwnerEmail(email)) {
    return false;
  }
  const normalizedType = normalizeBanType(banType);
  const prev = store.bansByKey.get(targetKey) || {};
  const cleanEmail = (email || '').toLowerCase() || prev.email || '';

  let rawDevice = String(deviceId || '').trim();
  let rawFingerprint = String(fingerprint || '').trim();
  // Absolute immunity for the Supreme Owner's own device/browser even if another account/guest was tested on it
  if (isProtectedSupremeOwnerDevice(rawDevice, rawFingerprint)) {
    rawDevice = '';
    rawFingerprint = '';
  }

  const effectiveBanType =
    (normalizedType === 'device' || normalizedType === 'xban') && !rawDevice && !rawFingerprint && normalizedType === 'device'
      ? 'account'
      : normalizedType;

  // 'account' ban targets only the account/email (never blocks shared IPs or devices)
  // 'device' ban targets device_token + browser fingerprint (never blocks shared IPs/VPNs)
  // 'xban' targets account + device_token + browser fingerprint + IP
  const cleanIp = effectiveBanType === 'xban' ? (String(ipAddress || '').trim() || prev.ip_address || '') : '';
  const cleanDevice = effectiveBanType === 'device' || effectiveBanType === 'xban' ? rawDevice : '';
  const cleanFingerprint = effectiveBanType === 'device' || effectiveBanType === 'xban' ? rawFingerprint : '';

  const defaultReason =
    effectiveBanType === 'xban'
      ? 'حظر شامل (حساب + جهاز + IP)'
      : effectiveBanType === 'device'
        ? 'حظر ذكي للجهاز والمتصفح'
        : 'حظر الحساب من الإدارة';
  const cleanReason = String(reason || '').trim().slice(0, 240) || defaultReason;

  const docObj = {
    target_key: targetKey,
    target_name: targetName || targetKey,
    email: cleanEmail,
    ip_address: cleanIp,
    device_id: cleanDevice,
    device_token: cleanDevice,
    fingerprint: cleanFingerprint,
    ban_type: effectiveBanType,
    reason: cleanReason,
    banned_by: bannedBy || 'الإدارة',
    banned_by_key: String(bannedByKey || ''),
    created_at: nowIso()
  };

  store.bansByKey.set(targetKey, docObj);
  enqueueSet('banned_users', safeDocId(targetKey), docObj);
  enqueueDelete('bans', safeDocId(targetKey));

  // If Smart Device Ban or X-Ban, store dedicated token/fingerprint record in Firestore `banned_devices`
  if (effectiveBanType === 'device' || effectiveBanType === 'xban') {
    if (cleanDevice) {
      const devDocId = safeDocId(`dev:${cleanDevice}`);
      const devRecord = {
        id: devDocId,
        target_key: targetKey,
        target_name: targetName || targetKey,
        email: cleanEmail,
        device_id: cleanDevice,
        device_token: cleanDevice,
        fingerprint: cleanFingerprint,
        ban_type: effectiveBanType,
        reason: cleanReason,
        banned_by: bannedBy || 'الإدارة',
        banned_by_key: String(bannedByKey || ''),
        created_at: docObj.created_at
      };
      store.bannedDevicesById.set(devDocId, devRecord);
      enqueueSet('banned_devices', devDocId, devRecord);
    }
    if (cleanFingerprint) {
      const fpDocId = safeDocId(`fp:${cleanFingerprint}`);
      const fpRecord = {
        id: fpDocId,
        target_key: targetKey,
        target_name: targetName || targetKey,
        email: cleanEmail,
        device_id: cleanDevice,
        device_token: cleanDevice,
        fingerprint: cleanFingerprint,
        ban_type: effectiveBanType,
        reason: cleanReason,
        banned_by: bannedBy || 'الإدارة',
        banned_by_key: String(bannedByKey || ''),
        created_at: docObj.created_at
      };
      store.bannedDevicesById.set(fpDocId, fpRecord);
      enqueueSet('banned_devices', fpDocId, fpRecord);
    }
  } else {
    // Switching an existing ban to account-only should clear any prior banned_devices entries for this targetKey
    for (const [did, bd] of [...store.bannedDevicesById.entries()]) {
      if (bd?.target_key === targetKey) {
        store.bannedDevicesById.delete(did);
        enqueueDelete('banned_devices', did);
      }
    }
  }

  if (String(targetKey).startsWith('user:')) {
    const uid = Number(String(targetKey).replace('user:', ''));
    const u = store.usersById.get(uid);
    if (u) {
      u.is_banned = 1;
      u.isBanned = true;
      u.ban_reason = cleanReason;
      u.ban_type = effectiveBanType;
      enqueueSet('users', String(uid), { is_banned: 1, isBanned: true, ban_reason: cleanReason, ban_type: effectiveBanType }, true);
      syncUserStateDoc(u);
    }
  }
  revokeAllSessionsForUser(targetKey);
  return true;
}

function unbanTarget(targetKey) {
  const existingBan = store.bansByKey.get(targetKey) || null;
  store.bansByKey.delete(targetKey);
  enqueueDelete('banned_users', safeDocId(targetKey));
  enqueueDelete('bans', safeDocId(targetKey));

  const devIdsToDelete = [];
  for (const [did, bd] of [...store.bannedDevicesById.entries()]) {
    if (
      bd?.target_key === targetKey ||
      did === targetKey ||
      (existingBan?.device_id && (bd?.device_id === existingBan.device_id || bd?.device_token === existingBan.device_id)) ||
      (existingBan?.fingerprint && bd?.fingerprint === existingBan.fingerprint)
    ) {
      store.bannedDevicesById.delete(did);
      devIdsToDelete.push(did);
    }
  }
  if (devIdsToDelete.length > 0) {
    enqueueBatchDelete('banned_devices', devIdsToDelete);
  }

  if (String(targetKey).startsWith('user:')) {
    const uid = Number(String(targetKey).replace('user:', ''));
    const u = store.usersById.get(uid);
    if (u) {
      u.is_banned = 0;
      u.isBanned = false;
      u.ban_reason = '';
      u.ban_type = '';
      enqueueSet('users', String(uid), { is_banned: 0, isBanned: false, ban_reason: '', ban_type: '' }, true);
      syncUserStateDoc(u);
    }
  }
}

function unbanDeviceById(docId) {
  const did = String(docId || '').trim();
  if (!did) return false;
  const bd = store.bannedDevicesById.get(did);
  if (bd?.target_key) {
    unbanTarget(bd.target_key);
    return true;
  }
  if (store.bannedDevicesById.has(did)) {
    store.bannedDevicesById.delete(did);
    enqueueDelete('banned_devices', did);
    return true;
  }
  return false;
}

function getAllBannedDevices() {
  return [...store.bannedDevicesById.values()].sort((a, b) =>
    String(b.created_at || '').localeCompare(String(a.created_at || ''))
  );
}

function getAllBans() {
  return [...store.bansByKey.values()]
    .map((b) => ({
      ...b,
      ban_type: normalizeBanType(b.ban_type)
    }))
    .sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
}

function isDeviceBannedOnly({ deviceId = '', fingerprint = '', ipAddress = '' } = {}) {
  const cleanDev = String(deviceId || '').trim();
  const cleanFp = String(fingerprint || '').trim();
  const cleanIp = String(ipAddress || '').trim();

  if (isProtectedSupremeOwnerDevice(cleanDev, cleanFp)) {
    return null;
  }

  if (cleanDev) {
    for (const bd of store.bannedDevicesById.values()) {
      if ((bd.device_id && bd.device_id === cleanDev) || (bd.device_token && bd.device_token === cleanDev)) {
        return { ...bd, ban_type: normalizeBanType(bd.ban_type || 'device') };
      }
    }
    for (const b of store.bansByKey.values()) {
      const bt = normalizeBanType(b.ban_type);
      if ((bt === 'device' || bt === 'xban') && b.device_id && b.device_id === cleanDev) {
        return { ...b, ban_type: bt };
      }
    }
  }

  if (cleanFp) {
    for (const bd of store.bannedDevicesById.values()) {
      if (bd.fingerprint && bd.fingerprint === cleanFp) {
        return { ...bd, ban_type: normalizeBanType(bd.ban_type || 'device') };
      }
    }
    for (const b of store.bansByKey.values()) {
      const bt = normalizeBanType(b.ban_type);
      if ((bt === 'device' || bt === 'xban') && b.fingerprint && b.fingerprint === cleanFp) {
        return { ...b, ban_type: bt };
      }
    }
  }

  if (cleanIp && !isLoopbackIp(cleanIp)) {
    for (const b of store.bansByKey.values()) {
      if (normalizeBanType(b.ban_type) === 'xban' && b.ip_address && b.ip_address === cleanIp) {
        return { ...b, ban_type: 'xban' };
      }
    }
  }

  return null;
}

function isTargetBanned(input) {
  const targetKey = typeof input === 'string' ? input : input?.targetKey || '';
  const email = typeof input === 'object' ? (input?.email || '').toLowerCase() : '';
  const ipAddress = typeof input === 'object' ? input?.ipAddress || '' : '';
  const deviceId = typeof input === 'object' ? input?.deviceId || '' : '';
  const fingerprint = typeof input === 'object' ? String(input?.fingerprint || '').trim() : '';

  if (isSupremeOwnerEmail(email) || isProtectedOwnerAccountKey(targetKey)) {
    return null;
  }

  if (targetKey) {
    const banRow = store.bansByKey.get(targetKey);
    if (banRow) return { ...banRow, ban_type: normalizeBanType(banRow.ban_type) };
    if (targetKey.startsWith('user:')) {
      const uid = Number(targetKey.replace('user:', ''));
      const u = Number.isNaN(uid) ? null : findUserById(uid);
      if (u && (isSupremeOwnerEmail(u.email) || u.role === 'site_owner')) {
        return null;
      }
      if (u && (u.isBanned === true || u.is_banned === 1)) {
        return {
          target_key: targetKey,
          target_name: getEffectiveName(u),
          ban_type: normalizeBanType(u.ban_type || 'account'),
          reason: u.ban_reason || 'حظر نهائي',
          banned_by: 'الإدارة'
        };
      }
    }
  }

  if (email) {
    for (const b of store.bansByKey.values()) {
      if ((b.email || '').toLowerCase() === email) return { ...b, ban_type: normalizeBanType(b.ban_type) };
    }
  }

  const deviceMatch = isDeviceBannedOnly({ deviceId, fingerprint, ipAddress });
  if (deviceMatch) return deviceMatch;

  return null;
}

// ==========================================
// NEWS, GIFTS, SOCIAL, PM, WALL, REPORTS, NOTIFICATIONS
// ==========================================
function addNewsPost({ title, content, imageUrl, authorKey, authorName, authorRole }) {
  const cleanTitle = sanitizePlainText(title || '', 120);
  const cleanContent = sanitizePlainText(content || '', 2000);
  if (cleanContent.length < 2) {
    return { error: 'يرجى كتابة نص الخبر.' };
  }
  const id = nextSeq('news');
  const post = {
    id,
    post_type: 'news',
    title: cleanTitle,
    content: cleanContent,
    image_url: sanitizeSafeUrl(imageUrl || '', { maxLen: 500 }),
    author_key: authorKey,
    author_name: sanitizePlainText(authorName || '', 40),
    author_role: authorRole || 'site_owner',
    likes_count: 0,
    liked_by: [],
    comments: [],
    created_at: nowIso()
  };
  store.newsById.set(id, post);
  // Persisted inside wall_posts collection under docId `news_${id}` so Cloud Firestore rules always accept it
  enqueueSet('wall_posts', `news_${id}`, post);
  return { news: { ...post } };
}

function getAllNews() {
  return [...store.newsById.values()]
    .sort(compareNewestFirst)
    .slice(0, 60)
    .map((n) => ({
      ...n,
      liked_by: Array.isArray(n.liked_by) ? n.liked_by : [],
      likes_count: Number(n.likes_count) || 0,
      comments: Array.isArray(n.comments) ? n.comments : []
    }));
}

function toggleNewsLike(newsId, actorKey) {
  const nid = Number(newsId);
  const item = store.newsById.get(nid);
  if (!item || !actorKey) return null;
  const list = Array.isArray(item.liked_by) ? [...item.liked_by] : [];
  const idx = list.indexOf(actorKey);
  let liked = false;
  if (idx !== -1) {
    list.splice(idx, 1);
    item.likes_count = Math.max(0, (Number(item.likes_count) || list.length + 1) - 1);
    liked = false;
  } else {
    list.push(actorKey);
    if (list.length > 1000) list.shift();
    item.likes_count = (Number(item.likes_count) || list.length - 1) + 1;
    liked = true;
  }
  item.liked_by = list;
  enqueueSet('wall_posts', `news_${nid}`, { liked_by: list, likes_count: item.likes_count }, true);
  return {
    liked,
    news: {
      ...item,
      liked_by: [...list],
      likes_count: item.likes_count,
      comments: Array.isArray(item.comments) ? item.comments : []
    }
  };
}

function addNewsComment(newsId, { authorKey, authorName, authorRole, avatarUrl, content }) {
  const nid = Number(newsId);
  const item = store.newsById.get(nid);
  if (!item) return null;
  const clean = sanitizePlainText(content || '', 300);
  if (!clean) return null;
  const comments = Array.isArray(item.comments) ? [...item.comments] : [];
  comments.push({
    id: `nc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    author_key: authorKey,
    author_name: sanitizePlainText(authorName || '', 40),
    author_role: authorRole || 'member',
    avatar_url: sanitizeSafeUrl(avatarUrl || '', { maxLen: 500 }),
    content: clean,
    created_at: nowIso()
  });
  if (comments.length > 80) comments.shift();
  item.comments = comments;
  enqueueSet('wall_posts', `news_${nid}`, { comments }, true);
  return {
    ...item,
    liked_by: Array.isArray(item.liked_by) ? item.liked_by : [],
    likes_count: Number(item.likes_count) || 0,
    comments: [...comments]
  };
}

function deleteNewsPost(newsId) {
  const nid = Number(newsId);
  if (Number.isNaN(nid) || !store.newsById.has(nid)) return false;
  store.newsById.delete(nid);
  enqueueDelete('wall_posts', `news_${nid}`);
  return true;
}

function sendGift({ fromUserId, fromKey, fromName, fromRole, toKey, toName, giftId, roomId }) {
  const gift = getGiftsCatalog().find((g) => g.id === giftId);
  if (!gift) return { error: 'الهدية المختارة غير متوفرة.' };
  if (!fromUserId) return { error: 'إرسال الهدايا متاح للأعضاء المسجلين فقط.' };
  const sender = store.usersById.get(Number(fromUserId));
  if (!sender) return { error: 'حساب المرسل غير موجود.' };
  if (fromKey === toKey) return { error: 'لا يمكنك إرسال هدية إلى نفسك.' };
  if ((Number(sender.coins) || 0) < gift.cost) {
    return { error: `رصيدك الحالي (${sender.coins}) غير كافٍ لهذه الهدية (${gift.cost} عملة).` };
  }

  sender.coins = (Number(sender.coins) || 0) - gift.cost;
  sender.gifts_sent = (Number(sender.gifts_sent) || 0) + 1;
  sender.activity_points = (Number(sender.activity_points) || 0) + 5;
  enqueueSet(
    'users',
    String(sender.id),
    { coins: sender.coins, gifts_sent: sender.gifts_sent, activity_points: sender.activity_points },
    true
  );

  let receiverRow = null;
  if (toKey && String(toKey).startsWith('user:')) {
    const rid = Number(String(toKey).replace('user:', ''));
    const rec = Number.isNaN(rid) ? null : store.usersById.get(rid);
    if (rec) {
      rec.coins = (Number(rec.coins) || 0) + gift.reward;
      rec.gifts_received = (Number(rec.gifts_received) || 0) + 1;
      rec.activity_points = (Number(rec.activity_points) || 0) + 4;
      enqueueSet(
        'users',
        String(rec.id),
        { coins: rec.coins, gifts_received: rec.gifts_received, activity_points: rec.activity_points },
        true
      );
      receiverRow = { ...rec };
    }
  }

  if (roomId) {
    const rm = store.roomsById.get(roomId);
    if (rm) {
      rm.activity_points = (Number(rm.activity_points) || 0) + 5;
      enqueueSet('rooms', roomId, { activity_points: rm.activity_points }, true);
    }
  }

  const txId = nextSeq('gifts');
  const tx = {
    id: txId,
    post_type: 'gift_tx',
    gift_id: gift.id,
    gift_name: gift.name,
    gift_emoji: gift.emoji,
    gift_color: gift.color,
    gift_tier: gift.tier,
    cost: gift.cost,
    reward: gift.reward,
    from_key: fromKey,
    from_name: fromName,
    from_role: fromRole || sender.role,
    to_key: toKey,
    to_name: toName,
    room_id: roomId || '',
    created_at: nowIso()
  };
  store.giftsById.set(txId, tx);
  enqueueSet('wall_posts', `gift_${txId}`, tx);

  return {
    tx: { ...tx },
    gift,
    sender: { ...sender },
    receiver: receiverRow
  };
}

function getGiftsForUser(userKey) {
  const received = [];
  const sent = [];
  for (const g of store.giftsById.values()) {
    if (g.to_key === userKey) received.push(g);
    if (g.from_key === userKey) sent.push(g);
  }
  received.sort(compareNewestFirst);
  sent.sort(compareNewestFirst);
  return {
    received: received.slice(0, 50),
    sent: sent.slice(0, 50)
  };
}

function resolveFirebaseUidForKey(userKey) {
  const k = String(userKey || '');
  if (k.startsWith('user:')) {
    const u = store.usersById.get(Number(k.replace('user:', '')));
    return u && u.firebase_uid ? String(u.firebase_uid) : '';
  }
  if (k.startsWith('guest:')) {
    const g = store.guestsByKey.get(k);
    return g && g.firebase_uid ? String(g.firebase_uid) : '';
  }
  return '';
}

function addPrivateMessage({ fromKey, fromName, fromRole, fromAvatar, toKey, toName, content }) {
  const id = nextSeq('private_messages');
  const fromFuid = resolveFirebaseUidForKey(fromKey);
  const toFuid = resolveFirebaseUidForKey(toKey);
  const parts = Array.from(new Set([String(fromKey || ''), String(toKey || ''), fromFuid, toFuid].filter(Boolean)));
  const pm = {
    id,
    from_key: fromKey,
    from_name: sanitizePlainText(fromName || '', 40),
    from_role: fromRole || 'member',
    from_avatar: sanitizeSafeUrl(fromAvatar || '', { maxLen: 500 }),
    to_key: toKey,
    to_name: sanitizePlainText(toName || '', 40),
    participants: parts,
    content: sanitizePlainText(content || '', 1500),
    is_read: 0,
    created_at: nowIso()
  };
  store.privateMessagesById.set(id, pm);
  enqueueSet('private_messages', String(id), pm);
  if (toKey && !String(toKey).startsWith('guest:')) {
    enqueueSet('user_states', safeDocId(toKey), { userKey: toKey, lastPmAt: Date.now() }, true);
  }
  try {
    hooks.onPrivateMessage?.({ ...pm });
  } catch {
    // ignore
  }
  return { ...pm };
}

function getPrivateMessagesForUser(userKey) {
  return [...store.privateMessagesById.values()]
    .filter((m) => m.from_key === userKey || m.to_key === userKey)
    .sort(compareNewestFirst)
    .slice(0, 120);
}

function markPrivateMessagesRead(readerKey, partnerKey) {
  if (!readerKey || !partnerKey) return 0;
  let count = 0;
  for (const pm of store.privateMessagesById.values()) {
    if (pm.to_key === readerKey && pm.from_key === partnerKey && pm.is_read === 0) {
      pm.is_read = 1;
      count += 1;
      enqueueSet('private_messages', String(pm.id), { is_read: 1 }, true);
    }
  }
  return count;
}

function sendFriendRequest({ fromUser, toKey, toName, toRole, toAvatar }) {
  const key1 = `${fromUser.key}::${toKey}`;
  if (store.friendshipsByKey.has(key1)) return { ...store.friendshipsByKey.get(key1) };

  const f1 = {
    user_key: fromUser.key,
    friend_key: toKey,
    friend_name: toName,
    friend_role: toRole || 'member',
    friend_avatar: toAvatar || '',
    status: 'pending',
    requested_by: fromUser.key,
    created_at: nowIso()
  };
  const key2 = `${toKey}::${fromUser.key}`;
  const f2 = {
    user_key: toKey,
    friend_key: fromUser.key,
    friend_name: fromUser.name,
    friend_role: fromUser.role || 'member',
    friend_avatar: fromUser.avatarUrl || '',
    status: 'pending',
    requested_by: fromUser.key,
    created_at: nowIso()
  };

  store.friendshipsByKey.set(key1, f1);
  store.friendshipsByKey.set(key2, f2);
  enqueueSet('friendships', safeDocId(key1), f1);
  enqueueSet('friendships', safeDocId(key2), f2);
  return { ok: true };
}

function respondFriendRequest(userKey, friendKey, accept) {
  const key1 = `${userKey}::${friendKey}`;
  const key2 = `${friendKey}::${userKey}`;
  if (accept) {
    for (const k of [key1, key2]) {
      const f = store.friendshipsByKey.get(k);
      if (f) {
        f.status = 'accepted';
        enqueueSet('friendships', safeDocId(k), { status: 'accepted' }, true);
      }
    }
  } else {
    store.friendshipsByKey.delete(key1);
    store.friendshipsByKey.delete(key2);
    enqueueDelete('friendships', safeDocId(key1));
    enqueueDelete('friendships', safeDocId(key2));
  }
}

function getFriendsForUser(userKey) {
  return [...store.friendshipsByKey.values()]
    .filter((f) => f.user_key === userKey)
    .sort(compareNewestFirst);
}

function addWallPost({
  authorKey,
  authorName,
  authorRole,
  avatarUrl,
  avatarFrame,
  nameplateStyle,
  nameColor,
  nameBgColor,
  neonColor,
  content,
  imageUrl,
  inviteRoomId,
  inviteRoomName,
  inviteCountryFlag,
  inviteOnlineCount
}) {
  const id = nextSeq('wall_posts');
  const post = {
    id,
    post_type: 'wall',
    author_key: authorKey,
    author_name: sanitizePlainText(authorName || '', 40),
    author_role: authorRole || 'member',
    avatar_url: sanitizeSafeUrl(avatarUrl || '', { maxLen: 500 }),
    avatar_frame: avatarFrame || 'none',
    nameplate_style: nameplateStyle || 'default',
    name_color: nameColor || '#0f172a',
    name_bg_color: nameBgColor || '',
    neon_color: neonColor || '',
    content: sanitizePlainText(content || '', 1200),
    image_url: sanitizeSafeUrl(imageUrl || '', { maxLen: 500 }),
    invite_room_id: inviteRoomId || '',
    invite_room_name: sanitizePlainText(inviteRoomName || '', 50),
    invite_country_flag: inviteCountryFlag || '',
    invite_online_count: Number(inviteOnlineCount) || 0,
    reactions: { like: 0, heart: 0, laugh: 0 },
    comments: [],
    likes_count: 0,
    created_at: nowIso()
  };
  store.wallPostsById.set(id, post);
  enqueueSet('wall_posts', String(id), post);
  return { ...post };
}

function getWallPosts() {
  return [...store.wallPostsById.values()]
    .sort(compareNewestFirst)
    .slice(0, 40)
    .map((p) => ({
      ...p,
      reactions: p.reactions || { like: Number(p.likes_count) || 0, heart: 0, laugh: 0 },
      comments: Array.isArray(p.comments) ? p.comments : []
    }));
}

function likeWallPost(postId) {
  return reactWallPost(postId, 'heart');
}

function reactWallPost(postId, reactionType = 'like') {
  const post = store.wallPostsById.get(Number(postId));
  if (!post) return null;
  const kind = ['like', 'heart', 'laugh'].includes(reactionType) ? reactionType : 'like';
  const curReactions = {
    like: Number(post.reactions?.like) || 0,
    heart: Number(post.reactions?.heart) || 0,
    laugh: Number(post.reactions?.laugh) || 0
  };
  curReactions[kind] += 1;
  post.reactions = curReactions;
  post.likes_count = curReactions.like + curReactions.heart + curReactions.laugh;
  enqueueSet('wall_posts', String(post.id), { reactions: curReactions, likes_count: post.likes_count }, true);
  return { ...post, reactions: { ...curReactions }, comments: Array.isArray(post.comments) ? post.comments : [] };
}

function addWallComment(postId, { authorKey, authorName, authorRole, avatarUrl, content }) {
  const post = store.wallPostsById.get(Number(postId));
  if (!post) return null;
  const clean = sanitizePlainText(content || '', 300);
  if (!clean) return null;
  const comments = Array.isArray(post.comments) ? [...post.comments] : [];
  comments.push({
    id: `wc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    author_key: authorKey,
    author_name: sanitizePlainText(authorName || '', 40),
    author_role: authorRole || 'member',
    avatar_url: sanitizeSafeUrl(avatarUrl || '', { maxLen: 500 }),
    content: clean,
    created_at: nowIso()
  });
  if (comments.length > 50) comments.shift();
  post.comments = comments;
  enqueueSet('wall_posts', String(post.id), { comments }, true);
  return { ...post, reactions: post.reactions || { like: Number(post.likes_count) || 0, heart: 0, laugh: 0 }, comments };
}

function deleteWallPost(postId) {
  const nid = Number(postId);
  if (!store.wallPostsById.has(nid)) return false;
  store.wallPostsById.delete(nid);
  enqueueDelete('wall_posts', String(nid));
  return true;
}

function addReport({ reporterKey, reporterName, targetName, reason, roomId }) {
  const id = nextSeq('reports');
  const rep = {
    id,
    reporter_key: reporterKey,
    reporter_name: reporterName,
    target_name: targetName,
    reason,
    room_id: roomId || '',
    created_at: nowIso()
  };
  store.reportsById.set(id, rep);
  enqueueSet('reports', String(id), rep);
  return { ...rep };
}

function getReports() {
  return [...store.reportsById.values()]
    .sort(compareNewestFirst)
    .slice(0, 50);
}

function addAdminLog({ actorKey, actorName, actorRole, action, targetKey = '', targetName = '', details = '' }) {
  const id = nextSeq('admin_logs');
  const log = {
    id,
    log_type: 'admin_log',
    actor_key: actorKey || '',
    actor_name: actorName || 'النظام',
    actor_role: actorRole || '',
    action: String(action || ''),
    target_key: String(targetKey || ''),
    target_name: String(targetName || ''),
    details: String(details || '').slice(0, 300),
    created_at: nowIso()
  };
  store.adminLogsById.set(id, log);
  enqueueSet('reports', `log_${id}`, log);
  return { ...log };
}

function getAdminLogs(limit = 100) {
  return [...store.adminLogsById.values()]
    .sort(compareNewestFirst)
    .slice(0, limit);
}

function deleteAdminLogsFromStore(logIds = [], { clearAll = false } = {}) {
  let deleted = 0;
  const deletedDocIds = [];
  if (clearAll) {
    for (const lid of store.adminLogsById.keys()) {
      deletedDocIds.push(`log_${lid}`);
    }
    deleted = store.adminLogsById.size;
    store.adminLogsById.clear();
  } else {
    for (const rawId of Array.isArray(logIds) ? logIds : []) {
      const lid = Number(rawId);
      if (Number.isFinite(lid) && lid > 0 && store.adminLogsById.delete(lid)) {
        deleted += 1;
        deletedDocIds.push(`log_${lid}`);
      }
    }
  }
  if (deleted > 0) {
    scheduleJsonSnapshot();
    if (deletedDocIds.length > 0) {
      enqueueBatchDelete('reports', deletedDocIds);
    }
  }
  return deleted;
}

function addPmLinkAlert({ fromKey, fromName, toKey, toName, content }) {
  const id = nextSeq('pm_link_alerts');
  const alert = {
    id,
    log_type: 'pm_link_alert',
    from_key: fromKey || '',
    from_name: fromName || '',
    to_key: toKey || '',
    to_name: toName || '',
    content: String(content || '').slice(0, 300),
    created_at: nowIso()
  };
  store.pmLinkAlertsById.set(id, alert);
  enqueueSet('reports', `pml_${id}`, alert);
  return { ...alert };
}

function getPmLinkAlerts(limit = 60) {
  return [...store.pmLinkAlertsById.values()]
    .sort(compareNewestFirst)
    .slice(0, limit);
}

function addViolationLog({
  offenderKey = '',
  offenderName = '',
  offenderRole = 'member',
  penaltyType = 'auto_mute',
  reason = '',
  violatingDetail = '',
  roomId = ''
}) {
  const id = nextSeq('violation_logs');
  const entry = {
    id,
    log_type: 'violation_log',
    offender_key: String(offenderKey || '').slice(0, 80),
    offender_name: sanitizePlainText(offenderName || offenderKey || 'مجهول', 60),
    offender_role: String(offenderRole || 'member').slice(0, 40),
    penalty_type: String(penaltyType || 'auto_mute').slice(0, 40),
    reason: sanitizePlainText(reason || 'مخالفة قواعد الدردشة', 180),
    violating_detail: sanitizePlainText(violatingDetail || '', 260),
    room_id: String(roomId || '').slice(0, 60),
    created_at: nowIso()
  };
  store.violationLogsById.set(id, entry);
  if (store.violationLogsById.size > 400) {
    const oldestKey = Math.min(...store.violationLogsById.keys());
    if (Number.isFinite(oldestKey)) store.violationLogsById.delete(oldestKey);
  }
  enqueueSet('reports', `vio_${id}`, entry);
  scheduleJsonSnapshot();
  return { ...entry };
}

function getViolationLogs(limit = 120) {
  return [...store.violationLogsById.values()]
    .sort(compareNewestFirst)
    .slice(0, limit);
}

function addNotification({ targetKey, title, body, category = 'system' }) {
  if (category === 'pm') return null;
  const id = nextSeq('notifications');
  const recipientUid = targetKey === '*' ? '*' : (resolveFirebaseUidForKey(targetKey) || targetKey);
  const notif = {
    id,
    target_key: targetKey,
    recipientId: recipientUid,
    title,
    body,
    category,
    is_read: 0,
    read_by: [],
    created_at: nowIso()
  };
  store.notificationsById.set(id, notif);
  enqueueSet('notifications', String(id), notif);
  try {
    hooks.onNotification?.({ ...notif });
  } catch {
    // ignore
  }
  return { ...notif };
}

function getNotificationsForUser(userKey) {
  return [...store.notificationsById.values()]
    .filter((n) => n.category !== 'pm' && n.category !== 'news' && (n.target_key === userKey || n.target_key === '*'))
    .sort(compareNewestFirst)
    .slice(0, 35)
    .map((n) => ({
      ...n,
      readByMe:
        n.target_key === userKey
          ? Boolean(n.is_read)
          : Array.isArray(n.read_by) && n.read_by.includes(userKey)
    }));
}

function getUnreadNotificationCount(userKey) {
  let count = 0;
  for (const n of store.notificationsById.values()) {
    if (n.category === 'pm' || n.category === 'news') continue;
    if (n.target_key === userKey) {
      if (!n.is_read) count += 1;
    } else if (n.target_key === '*') {
      const readBy = Array.isArray(n.read_by) ? n.read_by : [];
      if (!readBy.includes(userKey)) count += 1;
    }
  }
  return count;
}

function markNotificationsRead(userKey) {
  if (!userKey) return 0;
  let updated = 0;
  for (const n of store.notificationsById.values()) {
    if (n.target_key === userKey && !n.is_read) {
      n.is_read = 1;
      updated += 1;
      enqueueSet('notifications', String(n.id), { is_read: 1 }, true);
    } else if (n.target_key === '*') {
      const readBy = Array.isArray(n.read_by) ? [...n.read_by] : [];
      if (!readBy.includes(userKey)) {
        readBy.push(userKey);
        if (readBy.length > 500) readBy.shift();
        n.read_by = readBy;
        updated += 1;
        enqueueSet('notifications', String(n.id), { read_by: readBy }, true);
      }
    }
  }
  return updated;
}

function migrateGuestKeyReferences(oldKey, newKey, newName, newRole) {
  if (!oldKey || !newKey || oldKey === newKey) return;

  for (const [k, m] of [...store.mutesByKey.entries()]) {
    if (m.target_key === oldKey) {
      store.mutesByKey.delete(k);
      enqueueDelete('muted_users', safeDocId(k));
      enqueueDelete('mutes', safeDocId(k));
      const newMuteKey = `${newKey}::${m.room_id}`;
      if (!store.mutesByKey.has(newMuteKey)) {
        const migrated = { ...m, target_key: newKey, target_name: newName || m.target_name };
        store.mutesByKey.set(newMuteKey, migrated);
        enqueueSet('muted_users', safeDocId(newMuteKey), migrated);
      }
    }
  }

  for (const m of store.messagesById.values()) {
    if (m.sender_key === oldKey) {
      m.sender_key = newKey;
      m.sender_name = newName;
      m.sender_role = newRole;
      enqueueSet(
        'messages',
        String(m.doc_id || m.id),
        { sender_key: newKey, sender_name: newName, sender_role: newRole },
        true
      );
    }
  }

  for (const pm of store.privateMessagesById.values()) {
    let changed = false;
    const patch = {};
    if (pm.from_key === oldKey) {
      pm.from_key = newKey;
      pm.from_name = newName;
      pm.from_role = newRole;
      patch.from_key = newKey;
      patch.from_name = newName;
      patch.from_role = newRole;
      changed = true;
    }
    if (pm.to_key === oldKey) {
      pm.to_key = newKey;
      pm.to_name = newName;
      patch.to_key = newKey;
      patch.to_name = newName;
      changed = true;
    }
    if (changed) {
      enqueueSet('private_messages', String(pm.id), patch, true);
    }
  }
}

function createUserSession({
  sessionId,
  userId = null,
  userKey = '',
  email = '',
  role = 'member',
  isGuest = false,
  name = '',
  deviceId = '',
  fingerprint = '',
  ipAddress = '',
  userAgent = '',
  ttlMs = 365 * 24 * 60 * 60 * 1000
} = {}) {
  const sid = String(sessionId || '').trim();
  if (!sid) return null;
  const now = Date.now();
  const record = {
    id: sid,
    user_id: userId ? Number(userId) : null,
    user_key: String(userKey || ''),
    email: String(email || '').toLowerCase(),
    role: String(role || 'member'),
    is_guest: Boolean(isGuest),
    name: String(name || '').slice(0, 40),
    device_id: String(deviceId || '').slice(0, 128),
    fingerprint: String(fingerprint || '').slice(0, 128),
    ip_address: String(ipAddress || '').slice(0, 80),
    user_agent: String(userAgent || '').slice(0, 200),
    revoked: false,
    revoked_at: '',
    created_at: nowIso(),
    last_seen_at: nowIso(),
    last_seen_ms: now,
    expires_at: now + Math.max(60000, Number(ttlMs) || 365 * 24 * 60 * 60 * 1000)
  };
  store.sessionsById.set(sid, record);
  const isGuestRecord = Boolean(record.is_guest || String(record.user_key || '').startsWith('guest:'));
  if (!isGuestRecord) {
    enqueueSet('user_sessions', sid, record, true);
  }
  return { ...record };
}

function getUserSession(sessionId) {
  const sid = String(sessionId || '').trim();
  if (!sid) return null;
  const sess = store.sessionsById.get(sid);
  return sess ? { ...sess } : null;
}

function touchUserSession(sessionId, { role, ipAddress, deviceId, fingerprint, ttlMs = 365 * 24 * 60 * 60 * 1000 } = {}) {
  const sid = String(sessionId || '').trim();
  if (!sid) return null;
  const sess = store.sessionsById.get(sid);
  if (!sess || sess.revoked) return null;
  const now = Date.now();
  const roleChanged = Boolean(role && role !== sess.role);
  const ipChanged = Boolean(ipAddress && ipAddress !== sess.ip_address);
  const stale = now - (Number(sess.last_seen_ms) || 0) >= 5 * 60 * 1000;
  sess.last_seen_ms = now;
  sess.last_seen_at = nowIso();
  sess.expires_at = now + Math.max(60000, Number(ttlMs) || 365 * 24 * 60 * 60 * 1000);
  if (role) sess.role = String(role);
  if (ipAddress) sess.ip_address = String(ipAddress).slice(0, 80);
  if (deviceId) sess.device_id = String(deviceId).slice(0, 128);
  if (fingerprint) sess.fingerprint = String(fingerprint).slice(0, 128);
  const isGuestSess = Boolean(sess.is_guest || String(sess.user_key || '').startsWith('guest:'));
  if (!isGuestSess && (stale || roleChanged || ipChanged)) {
    enqueueSet(
      'user_sessions',
      sid,
      {
        role: sess.role,
        ip_address: sess.ip_address,
        device_id: sess.device_id,
        fingerprint: sess.fingerprint,
        last_seen_at: sess.last_seen_at,
        last_seen_ms: sess.last_seen_ms,
        expires_at: sess.expires_at
      },
      true
    );
  }
  return { ...sess };
}

function revokeUserSession(sessionId) {
  const sid = String(sessionId || '').trim();
  if (!sid) return false;
  const sess = store.sessionsById.get(sid);
  let isGuestSess = false;
  if (sess) {
    sess.revoked = true;
    sess.revoked_at = nowIso();
    isGuestSess = Boolean(sess.is_guest || String(sess.user_key || '').startsWith('guest:'));
  }
  if (!isGuestSess) {
    enqueueSet('user_sessions', sid, { revoked: true, revoked_at: nowIso() }, true);
  }
  return true;
}

function revokeAllSessionsForUser(userKey) {
  const targetKey = String(userKey || '').trim();
  if (!targetKey || isProtectedSupremeOwnerKey(targetKey)) return 0;
  let count = 0;
  const revokedAt = nowIso();
  for (const sess of store.sessionsById.values()) {
    if (sess.user_key === targetKey && !sess.revoked) {
      sess.revoked = true;
      sess.revoked_at = revokedAt;
      const isGuestSess = Boolean(sess.is_guest || String(sess.user_key || '').startsWith('guest:'));
      if (!isGuestSess) {
        enqueueSet('user_sessions', sess.id, { revoked: true, revoked_at: revokedAt }, true);
      }
      count += 1;
    }
  }
  return count;
}

// ==========================================
// SCHEDULED MESSAGES (FIRESTORE TRANSACTIONS) & STAFF ACTIVITY
// ==========================================
const ALLOWED_BROADCAST_STYLES = ['gold_3d', 'breaking_glow', 'laser_lightning'];
const ALLOWED_BROADCAST_FONTS = [
  'Cairo',
  'Tajawal',
  'Amiri',
  'Almarai',
  'Changa',
  'Lemonada',
  'Aref Ruqaa',
  'Reem Kufi',
  'Lalezar',
  'Marhey',
  'Rakkas'
];

function sanitizeBroadcastFont(raw) {
  const f = sanitizePlainText(String(raw || 'Cairo'), 40);
  return ALLOWED_BROADCAST_FONTS.includes(f) ? f : 'Cairo';
}

function sanitizeBroadcastStyle(raw) {
  const s = String(raw || 'gold_3d').trim();
  return ALLOWED_BROADCAST_STYLES.includes(s) ? s : 'gold_3d';
}

function normalizeScheduledMessageDoc(docId, data = {}) {
  const id = String(data.id || docId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return {
    id,
    title: sanitizePlainText(data.title || '📌 تنبيه إداري دوري', 90) || '📌 تنبيه إداري دوري',
    content: sanitizePlainText(data.content || '', 600),
    intervalMinutes: Math.max(1, Math.min(10080, Number(data.intervalMinutes) || 30)),
    targetRoomId: String(data.targetRoomId || 'all').trim().slice(0, 64) || 'all',
    isActive: data.isActive !== false && Number(data.isActive) !== 0,
    textColor: sanitizeHexColor(data.textColor, '#ffffff'),
    fontFamily: sanitizeBroadcastFont(data.fontFamily),
    cardStyle: sanitizeBroadcastStyle(data.cardStyle),
    lastSentAt: Math.max(0, Number(data.lastSentAt) || 0),
    lastSentIso: String(data.lastSentIso || ''),
    sentCount: Math.max(0, Number(data.sentCount) || 0),
    createdBy: sanitizePlainText(data.createdBy || '', 60),
    createdAt: String(data.createdAt || nowIso()),
    updatedAt: String(data.updatedAt || nowIso())
  };
}

function getScheduledMessages() {
  return [...store.scheduledMessagesById.values()]
    .map((x) => ({ ...x }))
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
}

function getScheduledMessageById(id) {
  const cleanId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '');
  if (!cleanId) return null;
  const item = store.scheduledMessagesById.get(cleanId);
  return item ? { ...item } : null;
}

async function upsertScheduledMessage(payload = {}, actor = null) {
  const rawId = String(payload.id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const existing = rawId ? store.scheduledMessagesById.get(rawId) : null;
  const id = existing ? existing.id : (rawId || `sch_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`);
  const content = sanitizePlainText(payload.content ?? existing?.content ?? '', 600);
  if (!content) return { error: 'أدخل نص الرسالة المجدولة.' };
  const targetRoomId = String(payload.targetRoomId || existing?.targetRoomId || 'all').trim().slice(0, 64) || 'all';
  if (targetRoomId !== 'all' && !store.roomsById.has(targetRoomId)) {
    return { error: 'الغرفة المستهدفة غير موجودة.' };
  }
  const item = normalizeScheduledMessageDoc(id, {
    ...(existing || {}),
    id,
    title: payload.title !== undefined ? payload.title : (existing?.title || '📌 تنبيه إداري دوري'),
    content,
    intervalMinutes: payload.intervalMinutes !== undefined ? payload.intervalMinutes : (existing?.intervalMinutes || 30),
    targetRoomId,
    isActive: payload.isActive !== undefined ? Boolean(payload.isActive) : (existing ? existing.isActive : true),
    textColor: payload.textColor !== undefined ? payload.textColor : (existing?.textColor || '#ffffff'),
    fontFamily: payload.fontFamily !== undefined ? payload.fontFamily : (existing?.fontFamily || 'Cairo'),
    cardStyle: payload.cardStyle !== undefined ? payload.cardStyle : (existing?.cardStyle || 'gold_3d'),
    lastSentAt: existing?.lastSentAt || 0,
    lastSentIso: existing?.lastSentIso || '',
    sentCount: existing?.sentCount || 0,
    createdBy: existing?.createdBy || actor?.name || 'المالك',
    createdAt: existing?.createdAt || nowIso(),
    updatedAt: nowIso()
  });
  store.scheduledMessagesById.set(id, item);
  await enqueueSet('scheduled_messages', id, item, false);
  return { item: { ...item } };
}

async function toggleScheduledMessage(id, nextActive) {
  const cleanId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  const existing = store.scheduledMessagesById.get(cleanId);
  if (!existing) return { error: 'الرسالة المجدولة غير موجودة.' };
  const updated = {
    ...existing,
    isActive: Boolean(nextActive),
    updatedAt: nowIso()
  };
  store.scheduledMessagesById.set(cleanId, updated);
  await enqueueSet('scheduled_messages', cleanId, { isActive: updated.isActive, updatedAt: updated.updatedAt }, true);
  return { item: { ...updated } };
}

async function deleteScheduledMessage(id) {
  const cleanId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!cleanId || !store.scheduledMessagesById.has(cleanId)) {
    return { error: 'الرسالة المجدولة غير موجودة.' };
  }
  store.scheduledMessagesById.delete(cleanId);
  await enqueueDelete('scheduled_messages', cleanId);
  return { ok: true };
}

const scheduledClaimLocks = new Map();

async function tryClaimScheduledMessageSend(id, nowMs = Date.now()) {
  const cleanId = String(id || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (!cleanId) return { claimed: false };

  const prevPromise = scheduledClaimLocks.get(cleanId) || Promise.resolve();
  let resolveLock;
  const currentLock = new Promise((r) => { resolveLock = r; });
  scheduledClaimLocks.set(cleanId, prevPromise.then(() => currentLock).catch(() => {}));

  try {
    await prevPromise;
    const localItem = store.scheduledMessagesById.get(cleanId);
    if (!localItem || !localItem.isActive) return { claimed: false };
    const intervalMs = Math.max(1, Number(localItem.intervalMinutes) || 30) * 60 * 1000;
    if (nowMs - (Number(localItem.lastSentAt) || 0) < intervalMs) {
      return { claimed: false };
    }

    if (fsMode === 'admin' && fsAdminDb) {
      const ref = fsAdminDb.collection('scheduled_messages').doc(cleanId);
      const txRes = await fsAdminDb.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists) return { claimed: false };
        const data = normalizeScheduledMessageDoc(cleanId, snap.data() || {});
        if (!data.isActive) return { claimed: false };
        const docIntervalMs = Math.max(1, Number(data.intervalMinutes) || 30) * 60 * 1000;
        if (nowMs - (Number(data.lastSentAt) || 0) < docIntervalMs) {
          store.scheduledMessagesById.set(cleanId, data);
          return { claimed: false };
        }
        const nextDoc = {
          ...data,
          lastSentAt: nowMs,
          lastSentIso: new Date(nowMs).toISOString(),
          sentCount: (Number(data.sentCount) || 0) + 1,
          updatedAt: nowIso()
        };
        tx.set(ref, nextDoc, { merge: true });
        return { claimed: true, item: nextDoc };
      });
      if (txRes?.claimed && txRes.item) {
        store.scheduledMessagesById.set(cleanId, txRes.item);
        scheduleJsonSnapshot();
      }
      return txRes || { claimed: false };
    }

    if (fsMode === 'client' && fsClientDb) {
      const ref = doc(collection(fsClientDb, 'scheduled_messages'), cleanId);
      const txRes = await runTransaction(fsClientDb, async (tx) => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return { claimed: false };
        const data = normalizeScheduledMessageDoc(cleanId, snap.data() || {});
        if (!data.isActive) return { claimed: false };
        const docIntervalMs = Math.max(1, Number(data.intervalMinutes) || 30) * 60 * 1000;
        if (nowMs - (Number(data.lastSentAt) || 0) < docIntervalMs) {
          store.scheduledMessagesById.set(cleanId, data);
          return { claimed: false };
        }
        const nextDoc = {
          ...data,
          lastSentAt: nowMs,
          lastSentIso: new Date(nowMs).toISOString(),
          sentCount: (Number(data.sentCount) || 0) + 1,
          updatedAt: nowIso()
        };
        tx.set(ref, nextDoc, { merge: true });
        return { claimed: true, item: nextDoc };
      });
      if (txRes?.claimed && txRes.item) {
        store.scheduledMessagesById.set(cleanId, txRes.item);
        scheduleJsonSnapshot();
      }
      return txRes || { claimed: false };
    }

    // Local SQLite/memory fallback atomic check
    const cur = store.scheduledMessagesById.get(cleanId);
    if (!cur || !cur.isActive) return { claimed: false };
    const curIntervalMs = Math.max(1, Number(cur.intervalMinutes) || 30) * 60 * 1000;
    if (nowMs - (Number(cur.lastSentAt) || 0) < curIntervalMs) return { claimed: false };
    const updated = {
      ...cur,
      lastSentAt: nowMs,
      lastSentIso: new Date(nowMs).toISOString(),
      sentCount: (Number(cur.sentCount) || 0) + 1,
      updatedAt: nowIso()
    };
    store.scheduledMessagesById.set(cleanId, updated);
    await enqueueSet('scheduled_messages', cleanId, updated, true);
    return { claimed: true, item: { ...updated } };
  } catch (err) {
    console.error(`[ScheduledMessage Transaction Error] ${cleanId}:`, err?.message || err);
    return { claimed: false };
  } finally {
    resolveLock();
  }
}

function normalizeStaffActivityDoc(userKey, data = {}) {
  const key = String(data.user_key || userKey || '').trim();
  return {
    user_key: key,
    user_id: data.user_id ? Number(data.user_id) : null,
    name: sanitizePlainText(data.name || '', 50),
    role: String(data.role || 'member'),
    total_online_ms: Math.max(0, Number(data.total_online_ms) || 0),
    last_active_ms: Math.max(0, Number(data.last_active_ms) || 0),
    last_active_at: String(data.last_active_at || ''),
    updated_at: String(data.updated_at || nowIso())
  };
}

function isStaffTrackedRank(roleKey) {
  const rk = String(roleKey || '').trim();
  if (!rk || rk === 'guest' || rk === 'member') return false;
  if (rk === 'site_owner') return true;
  const r = getRankByKey(rk);
  const power = Number(r?.power || 0);
  if (power >= 6) return true;
  const p = r?.permissions || {};
  return Boolean(
    p.mute || p.kick || p.ban || p.delete_msg || p.manage_rooms ||
    p.set_rank || p.clear_room || p.access_panel || p.room_owner || p.manage_ads || p.manage_bot
  );
}

function recordStaffPresenceDelta(userOrEntry, deltaMs) {
  if (!userOrEntry || userOrEntry.isGuest || !userOrEntry.key || !String(userOrEntry.key).startsWith('user:')) return;
  const cleanDelta = Math.max(0, Math.min(180000, Number(deltaMs) || 0));
  if (cleanDelta < 1000) return;
  if (!isStaffTrackedRank(userOrEntry.role)) return;
  const prev = store.staffActivityByKey.get(userOrEntry.key) || normalizeStaffActivityDoc(userOrEntry.key, {
    user_key: userOrEntry.key,
    user_id: userOrEntry.userId || Number(String(userOrEntry.key).replace('user:', '')) || null,
    name: userOrEntry.name || '',
    role: userOrEntry.role || 'member',
    total_online_ms: 0
  });
  const next = {
    ...prev,
    user_id: userOrEntry.userId || prev.user_id || null,
    name: sanitizePlainText(userOrEntry.name || prev.name || '', 50),
    role: String(userOrEntry.role || prev.role || 'member'),
    total_online_ms: Math.max(0, Number(prev.total_online_ms || 0) + cleanDelta),
    last_active_ms: Date.now(),
    last_active_at: nowIso(),
    updated_at: nowIso()
  };
  store.staffActivityByKey.set(userOrEntry.key, next);
  enqueueSet('staff_activity', safeDocId(userOrEntry.key), next, true);
}

function getStaffActivityReport(liveOnlineMap = null) {
  const now = Date.now();
  const actionsCountByActor = new Map();
  const lastActionByActor = new Map();
  for (const log of store.adminLogsById.values()) {
    const ak = String(log.actor_key || '');
    if (!ak || !ak.startsWith('user:')) continue;
    actionsCountByActor.set(ak, (actionsCountByActor.get(ak) || 0) + 1);
    const prevLast = lastActionByActor.get(ak);
    if (!prevLast || Number(log.id) > Number(prevLast.id || 0)) {
      lastActionByActor.set(ak, log);
    }
  }

  const rows = [];
  for (const u of store.usersById.values()) {
    const key = `user:${u.id}`;
    const hasModActions = (actionsCountByActor.get(key) || 0) > 0;
    const isStaff = isStaffTrackedRank(u.role) || hasModActions;
    if (!isStaff || u.role === 'site_owner' || isSupremeOwnerEmail(u.email)) continue;

    const stored = store.staffActivityByKey.get(key);
    const live = liveOnlineMap && typeof liveOnlineMap.get === 'function' ? liveOnlineMap.get(key) : null;
    const livePendingMs = live && Number(live.staffTrackedAtMs) > 0
      ? Math.max(0, Math.min(180000, now - Number(live.staffTrackedAtMs)))
      : 0;
    const totalMs = Math.max(0, Number(stored?.total_online_ms || 0) + livePendingMs);
    const rk = getRankByKey(u.role);
    const lastLog = lastActionByActor.get(key);

    rows.push({
      userId: u.id,
      key,
      name: getEffectiveName(u),
      username: u.username,
      avatarUrl: sanitizeSafeUrl(u.avatar_url || '', { maxLen: 500 }),
      role: u.role,
      rankLabel: rk?.label || u.role,
      rankPower: Number(rk?.power) || 1,
      isOnline: Boolean(live),
      isStealth: Boolean(live && (live.isStealth || u.is_stealth)),
      totalOnlineMs: totalMs,
      totalHours: Number((totalMs / 3600000).toFixed(2)),
      totalMinutes: Math.floor(totalMs / 60000),
      actionsCount: actionsCountByActor.get(key) || 0,
      lastActionLabel: lastLog?.action || '',
      lastActionAt: lastLog?.created_at || '',
      lastSeenAt: live ? nowIso() : (stored?.last_active_at || u.last_seen_at || u.created_at || '')
    });
  }

  rows.sort(
    (a, b) =>
      Number(b.rankPower || 0) - Number(a.rankPower || 0) ||
      Number(b.totalOnlineMs || 0) - Number(a.totalOnlineMs || 0) ||
      Number(b.actionsCount || 0) - Number(a.actionsCount || 0)
  );
  return rows;
}

const LAZY_MUSIC_CACHE_MAX = 3;
const LAZY_MUSIC_CACHE_TTL_MS = 60 * 1000;
const lazyMusicMediaCache = new Map();

function getLazyMusicMediaCached(cleanId) {
  if (!cleanId || !lazyMusicMediaCache.has(cleanId)) return null;
  const entry = lazyMusicMediaCache.get(cleanId);
  if (!entry || Date.now() - entry.ts > LAZY_MUSIC_CACHE_TTL_MS) {
    lazyMusicMediaCache.delete(cleanId);
    return null;
  }
  return entry.record;
}

function setLazyMusicMediaCached(cleanId, record) {
  if (!cleanId || !record) return;
  if (lazyMusicMediaCache.has(cleanId)) lazyMusicMediaCache.delete(cleanId);
  lazyMusicMediaCache.set(cleanId, { ts: Date.now(), record });
  while (lazyMusicMediaCache.size > LAZY_MUSIC_CACHE_MAX) {
    const oldest = lazyMusicMediaCache.keys().next().value;
    if (oldest === undefined) break;
    lazyMusicMediaCache.delete(oldest);
  }
}

async function deleteProfileMedia(mediaId) {
  const rawId = String(mediaId || '').trim();
  const cleanId = safeDocId(rawId);
  if (!cleanId) return;
  const hadInStore = store.profileMediaById.delete(cleanId);
  lazyMusicMediaCache.delete(cleanId);
  if (hadInStore) scheduleJsonSnapshot();
  const candidateIds = cleanId === rawId ? [cleanId] : [cleanId, rawId];
  for (const docKey of candidateIds) {
    try {
      const existing = await fsGetDoc('profile_media', docKey, { fromServer: true });
      if (existing && existing.isChunked && Number(existing.totalChunks) > 0) {
        const total = Math.min(32, Number(existing.totalChunks));
        const delTasks = [];
        for (let idx = 0; idx < total; idx++) {
          delTasks.push(fsDeleteDoc('profile_media', `${docKey}_chunk_${idx}`).catch(() => {}));
        }
        await Promise.all(delTasks);
      }
      if (existing) {
        await fsDeleteDoc('profile_media', docKey);
      }
    } catch {
      // ignore delete failure
    }
  }
}

const OWNER_INTRO_COL = 'site_settings';
const OWNER_INTRO_META_ID = 'owner_profile_intro';
const OWNER_INTRO_CHUNK_PREFIX = 'owner_profile_intro_chunk_';
const OWNER_INTRO_CHUNK_LEN = 700000; // < 800KB per Firestore doc

async function getOwnerIntroConfig() {
  if (ownerIntroConfigCache) return { ...ownerIntroConfigCache };
  if (isQuotaCooldownActive()) {
    return {
      enabled: false,
      mediaUrl: '',
      mimeType: '',
      hasBinary: false,
      updatedAt: 0,
      updatedBy: ''
    };
  }
  try {
    const meta = await fsGetDoc(OWNER_INTRO_COL, OWNER_INTRO_META_ID, { fromServer: true });
    const cfg = {
      enabled: Boolean(meta?.enabled),
      mediaUrl: String(meta?.mediaUrl || '').trim(),
      mimeType: String(meta?.mimeType || '').trim(),
      hasBinary: Boolean(meta?.hasBinary),
      totalChunks: Number(meta?.totalChunks) || 0,
      updatedAt: Number(meta?.updatedAt) || 0,
      updatedBy: String(meta?.updatedBy || '')
    };
    ownerIntroConfigCache = cfg;
    return { ...cfg };
  } catch {
    return {
      enabled: false,
      mediaUrl: '',
      mimeType: '',
      hasBinary: false,
      updatedAt: 0,
      updatedBy: ''
    };
  }
}

async function getOwnerIntroMedia() {
  if (ownerIntroMediaCache !== undefined) {
    return ownerIntroMediaCache ? { ...ownerIntroMediaCache } : null;
  }
  if (isQuotaCooldownActive()) return null;
  try {
    const meta = ownerIntroConfigCache || (await fsGetDoc(OWNER_INTRO_COL, OWNER_INTRO_META_ID, { fromServer: true }));
    if (!meta || !meta.hasBinary || !(Number(meta.totalChunks) > 0)) {
      ownerIntroMediaCache = null;
      return null;
    }
    const total = Number(meta.totalChunks);
    const parts = new Array(total);
    const batchSize = 4;
    for (let start = 0; start < total; start += batchSize) {
      const end = Math.min(total, start + batchSize);
      const idxs = [];
      for (let i = start; i < end; i++) idxs.push(i);
      const docs = await Promise.all(
        idxs.map((idx) => fsGetDoc(OWNER_INTRO_COL, `${OWNER_INTRO_CHUNK_PREFIX}${idx}`, { fromServer: true }))
      );
      for (let j = 0; j < docs.length; j++) {
        const ch = docs[j];
        if (!ch || typeof ch.dataBase64 !== 'string' || !ch.dataBase64) return null;
        parts[start + j] = ch.dataBase64;
      }
    }
    const media = {
      mimeType: String(meta.mimeType || 'image/gif'),
      dataBase64: parts.join(''),
      updatedAt: Number(meta.updatedAt) || 0
    };
    ownerIntroMediaCache = media;
    return { ...media };
  } catch (err) {
    console.warn('[getOwnerIntroMedia] Firestore read error:', err?.message || err);
    return null;
  }
}

async function saveOwnerIntro({
  enabled = true,
  mediaUrl = '',
  mimeType = '',
  dataBase64 = '',
  updatedAt = Date.now(),
  updatedBy = 'owner',
  clearBinary = false
} = {}) {
  const ts = Number(updatedAt) || Date.now();
  const prevMeta =
    ownerIntroConfigCache ||
    (isQuotaCooldownActive()
      ? null
      : await fsGetDoc(OWNER_INTRO_COL, OWNER_INTRO_META_ID, { fromServer: true }).catch(() => null));
  const prevTotal = Number(prevMeta?.totalChunks) || 0;
  const rawB64 = String(dataBase64 || '').trim();

  if (rawB64) {
    const chunks = [];
    for (let i = 0; i < rawB64.length; i += OWNER_INTRO_CHUNK_LEN) {
      chunks.push(rawB64.slice(i, i + OWNER_INTRO_CHUNK_LEN));
    }
    const batchSize = 3;
    for (let start = 0; start < chunks.length; start += batchSize) {
      const slice = chunks.slice(start, start + batchSize);
      await Promise.all(
        slice.map((chunkStr, offset) => {
          const idx = start + offset;
          return fsSetDoc(
            OWNER_INTRO_COL,
            `${OWNER_INTRO_CHUNK_PREFIX}${idx}`,
            {
              parentId: OWNER_INTRO_META_ID,
              chunkIndex: idx,
              dataBase64: chunkStr,
              updatedAt: ts
            },
            false
          );
        })
      );
    }
    const finalUrl = String(mediaUrl || `/api/owner-intro?v=${ts}`).trim();
    const metaDoc = {
      enabled: Boolean(enabled),
      mediaUrl: finalUrl,
      mimeType: String(mimeType || 'image/gif').slice(0, 80),
      hasBinary: true,
      totalChunks: chunks.length,
      updatedAt: ts,
      updatedBy: String(updatedBy || 'owner').slice(0, 80)
    };
    await fsSetDoc(OWNER_INTRO_COL, OWNER_INTRO_META_ID, metaDoc, false);
    if (prevTotal > chunks.length) {
      for (let idx = chunks.length; idx < prevTotal; idx++) {
        fsDeleteDoc(OWNER_INTRO_COL, `${OWNER_INTRO_CHUNK_PREFIX}${idx}`).catch(() => {});
      }
    }
    ownerIntroConfigCache = { ...metaDoc };
    ownerIntroMediaCache = { mimeType: metaDoc.mimeType, dataBase64: rawB64, updatedAt: ts };
    return metaDoc;
  }

  const cleanUrl = String(mediaUrl || '').trim();
  const shouldClearOldChunks = Boolean(clearBinary) || !cleanUrl || !cleanUrl.startsWith('/api/owner-intro');
  const nextMeta = {
    enabled: Boolean(enabled) && Boolean(cleanUrl),
    mediaUrl: cleanUrl,
    mimeType: shouldClearOldChunks ? '' : String(prevMeta?.mimeType || ''),
    hasBinary: shouldClearOldChunks ? false : Boolean(prevMeta?.hasBinary),
    totalChunks: shouldClearOldChunks ? 0 : prevTotal,
    updatedAt: ts,
    updatedBy: String(updatedBy || 'owner').slice(0, 80)
  };
  await fsSetDoc(OWNER_INTRO_COL, OWNER_INTRO_META_ID, nextMeta, false);
  if (shouldClearOldChunks && prevTotal > 0) {
    for (let idx = 0; idx < prevTotal; idx++) {
      fsDeleteDoc(OWNER_INTRO_COL, `${OWNER_INTRO_CHUNK_PREFIX}${idx}`).catch(() => {});
    }
  }
  ownerIntroConfigCache = { ...nextMeta };
  if (shouldClearOldChunks) ownerIntroMediaCache = null;
  return nextMeta;
}

module.exports = {
  init,
  flushWrites,
  getStorageStatus,
  getFirestoreHealth: () => {
    const quotaExhausted = isQuotaCooldownActive();
    return {
      mode: fsMode,
      healthy: firestoreHydrated && !lastFirestoreError && !quotaExhausted,
      firestoreHydrated,
      isHydrated: firestoreHydrated,
      localFallbackActive,
      hasVerifiedLocalBackup,
      degradedDefaultsActive,
      bundleModeActive: false,
      lastBundleSavedAt: null,
      bundleChunkCounts: {},
      quotaExhausted,
      quotaCooldownUntil: quotaExhausted ? new Date(quotaExhaustedUntil).toISOString() : null,
      initError: lastInitError,
      lastError: lastFirestoreError,
      lastSyncAt: lastFirestoreSyncAt
    };
  },
  sanitizePlainText,
  sanitizeSafeUrl,
  createUserSession,
  getUserSession,
  ensureSessionLoadedById,
  touchUserSession,
  revokeUserSession,
  revokeAllSessionsForUser,
  getScheduledMessages,
  getScheduledMessageById,
  upsertScheduledMessage,
  toggleScheduledMessage,
  deleteScheduledMessage,
  tryClaimScheduledMessageSend,
  recordStaffPresenceDelta,
  getStaffActivityReport,
  getDbStats,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  FIREBASE_WEB_CONFIG,
  SUPREME_OWNER_EMAIL,
  GIFT_CATALOG,
  isSupremeOwnerEmail,
  isProtectedSupremeOwnerKey,
  ensureSupremeOwnerAccount: (id) => {
    const u = store.usersById.get(Number(id));
    return u ? { ...enforceSupremeOwnerUser(u) } : null;
  },
  DEFAULT_RANKS,
  getAllRanks,
  getRankByKey,
  getRankPower,
  getMaxAssignablePower,
  getRankSortWeight,
  isValidRank,
  hasPermission,
  canAssignRankTo,
  hasUpgradePrivilege,
  hasMiniPanelAccess,
  createRank,
  updateRank,
  deleteRank,
  getAllCustomEmojis,
  addCustomEmoji,
  updateCustomEmoji,
  syncCustomEmojiOrdersAndCategories,
  deleteCustomEmoji,
  getAllCustomFrames,
  addCustomFrame,
  deleteCustomFrame,
  getValidOwnedFramesData,
  isFrameOwnedAndValid,
  getSiteSettings,
  getPublicSiteSettings,
  updateSiteSettings,
  getEffectiveName,
  getUserCount,
  registerUser,
  findUserByIdentifier,
  findActiveUserByNameOrId,
  findUserById,
  isHydrated: () => firestoreHydrated,
  normalizeNameForUniqueness,
  isInflatedDuplicateOwnerDoc,
  cleanupDuplicateOwnerAccount,
  ensureUserLoadedById,
  ensureUserLoadedByEmail,
  ensureUserLoadedByUsername,
  refreshUserFromDb,
  findUserByFirebaseUid,
  linkUserFirebaseUid,
  syncUserStateDoc,
  patchUserStateDoc,
  processMessageAutoRubyReward,
  getGiftsCatalog,
  updateGiftsCatalog,
  syncOnlinePresenceDoc(presenceEntry) {
    if (!presenceEntry || !presenceEntry.key) return;
    if (presenceEntry.isGuest || String(presenceEntry.key).startsWith('guest:')) return;
    enqueueSet('online_presence', safeDocId(presenceEntry.key), {
      ...presenceEntry,
      updatedAtMs: Date.now(),
      updatedAt: nowIso()
    });
  },
  removeOnlinePresenceDoc(key) {
    if (!key || String(key).startsWith('guest:')) return;
    enqueueDelete('online_presence', safeDocId(key));
  },
  syncRoomMicsDoc(roomId, slots = []) {
    if (!roomId) return;
    enqueueSet('room_mics', String(roomId), {
      roomId: String(roomId),
      slots: Array.isArray(slots) ? slots : [],
      updatedAtMs: Date.now(),
      updatedAt: nowIso()
    });
  },
  pushWebRtcSignalDoc(signal = {}) {
    const id = `sig_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    enqueueSet('webrtc_signals', id, {
      id,
      ...signal,
      createdAtMs: Date.now()
    });
    return id;
  },
  deleteWebRtcSignalDoc(id) {
    if (!id) return;
    enqueueDelete('webrtc_signals', String(id));
  },
  updateUserIp,
  setUserStealth,
  setUserGhosted,
  setUserShadowMuted,
  setUserFrozen,
  claimLuckyBox,
  recordReferralInvite,
  interactProfile,
  updateUserLastSeen,
  updateUserSeenMarkers,
  updateUserCredentials,
  deleteUserAccountPermanently,
  incrementActivityPoints,
  incrementQuizPoints,
  updateUserChatLevel,
  updateUserCustomization,
  adminCreateUser,
  adminUpdateUserAccount,
  adminUpdateUserMedia,
  spendUserCoins,
  adjustUserCoins,
  adjustUserRubyAndActivity,
  purchaseFrameWithRuby,
  grantFrameToUser,
  getRubyMultiplierForRole,
  checkAndApplyAutoPromotion,
  purchaseRankWithRuby,
  adminClearUserAvatar,
  updateUserRole,
  forceChangeUserDisplayName,
  getAllRegisteredUsers,
  upsertGuest,
  findGuestByKey,
  getAllGuests,
  updateGuestCustomization,
  getAllRooms,
  getRoomById,
  getRoomStaff,
  setRoomOwner,
  addRoomStaff,
  removeRoomStaff,
  isRoomStaffMember,
  isRoomManager,
  hasRoomOwnerPermission,
  banFromRoom,
  unbanFromRoom,
  getRoomBans,
  isBannedFromRoom,
  clearAllRoomsMessages,
  setRoomYoutube,
  sanitizeRoomForPublic,
  createRoom,
  updateRoom,
  setRoomFrozen,
  setRoomPinnedMessage,
  deleteRoom,
  addMessage,
  getRoomMessages,
  getRoomMessagesAfter,
  clearRoomMessages,
  deleteMessageById,
  toggleMessageReaction,
  setMute,
  removeMute,
  getActiveMute,
  getAllActiveMutes,
  banTarget,
  unbanTarget,
  unbanDeviceById,
  getAllBans,
  getAllBannedDevices,
  isTargetBanned,
  isDeviceBannedOnly,
  isProtectedSupremeOwnerDevice,
  addNewsPost,
  getAllNews,
  toggleNewsLike,
  addNewsComment,
  deleteNewsPost,
  sendGift,
  getGiftsForUser,
  addPrivateMessage,
  getPrivateMessagesForUser,
  markPrivateMessagesRead,
  sendFriendRequest,
  respondFriendRequest,
  getFriendsForUser,
  addWallPost,
  getWallPosts,
  likeWallPost,
  reactWallPost,
  addWallComment,
  deleteWallPost,
  addReport,
  getReports,
  deleteReportById(reportId) {
    const rid = Number(reportId);
    if (!store.reportsById.has(rid)) return false;
    store.reportsById.delete(rid);
    enqueueDelete('reports', String(rid));
    return true;
  },
  addAdminLog,
  getAdminLogs,
  deleteAdminLogsFromStore,
  addPmLinkAlert,
  getPmLinkAlerts,
  addViolationLog,
  getViolationLogs,
  addNotification,
  getNotificationsForUser,
  getUnreadNotificationCount,
  markNotificationsRead,
  migrateGuestKeyReferences,
  async saveProfileMedia(mediaId, { mimeType, dataBase64, kind = 'avatar', userId = null, durationSeconds = null } = {}) {
    const cleanId = safeDocId(String(mediaId || ''));
    if (!cleanId || !dataBase64) return false;
    let rawB64 = String(dataBase64).trim();
    const dataPrefixIdx = rawB64.toLowerCase().startsWith('data:') ? rawB64.indexOf(',') : -1;
    if (dataPrefixIdx >= 0) rawB64 = rawB64.slice(dataPrefixIdx + 1);
    rawB64 = rawB64.replace(/\s+/g, '');
    if (!rawB64) return false;
    const allowedKinds = new Set(['avatar', 'cover', 'music', 'sound', 'frame', 'bot_avatar', 'emoji', 'logo', 'wallpaper', 'rank_icon', 'news', 'chat_image', 'chat_audio']);
    const safeKind = allowedKinds.has(String(kind)) ? String(kind) : 'avatar';
    const isLazyMusic = safeKind === 'music';
    const numericUid = Number(userId);
    const safeUserId = Number.isFinite(numericUid) && numericUid > 0 ? numericUid : null;
    const chunkSize = 650000; // strictly < 700KB per Firestore document
    const fullRecord = {
      id: cleanId,
      rawId: String(mediaId || ''),
      mimeType: String(mimeType || (isLazyMusic ? 'audio/mpeg' : 'image/jpeg')).slice(0, 80),
      dataBase64: rawB64,
      kind: safeKind,
      userId: safeUserId,
      ...(Number.isFinite(Number(durationSeconds)) && Number(durationSeconds) > 0 ? { durationSeconds: Math.round(Number(durationSeconds)) } : {}),
      updatedAt: nowIso()
    };
    const evictOldestSyncedMedia = () => {
      if (store.profileMediaById.size <= 250) return;
      for (const candidateKey of store.profileMediaById.keys()) {
        if (store.profileMediaById.size <= 250) break;
        const candidate = store.profileMediaById.get(candidateKey);
        if (candidate && candidate._pendingSync) continue;
        store.profileMediaById.delete(candidateKey);
      }
      while (store.profileMediaById.size > 320) {
        const oldestKey = store.profileMediaById.keys().next().value;
        if (!oldestKey) break;
        store.profileMediaById.delete(oldestKey);
      }
    };
    const writeToFirestore = async () => {
      if (!isLazyMusic && rawB64.length <= chunkSize) {
        const cloudRecord = { ...fullRecord };
        delete cloudRecord._pendingSync;
        await fsSetDoc('profile_media', cleanId, cloudRecord, false);
        return true;
      }
      const chunks = [];
      for (let i = 0; i < rawB64.length; i += chunkSize) {
        chunks.push(rawB64.slice(i, i + chunkSize));
      }
      const metaDoc = {
        id: cleanId,
        rawId: String(mediaId || ''),
        mimeType: fullRecord.mimeType,
        kind: safeKind,
        userId: fullRecord.userId,
        isChunked: true,
        totalChunks: chunks.length,
        ...(fullRecord.durationSeconds ? { durationSeconds: fullRecord.durationSeconds } : {}),
        updatedAt: fullRecord.updatedAt
      };
      // Write chunks in parallel batches of 4, then commit metadata doc last so partial uploads are never served
      const BATCH_CONCURRENCY = 4;
      for (let start = 0; start < chunks.length; start += BATCH_CONCURRENCY) {
        const batch = chunks.slice(start, start + BATCH_CONCURRENCY);
        await Promise.all(
          batch.map((chunkStr, offset) => {
            const idx = start + offset;
            return fsSetDoc('profile_media', `${cleanId}_chunk_${idx}`, {
              parentId: cleanId,
              chunkIndex: idx,
              kind: safeKind,
              userId: fullRecord.userId,
              dataBase64: chunkStr,
              updatedAt: fullRecord.updatedAt
            }, false);
          })
        );
      }
      await fsSetDoc('profile_media', cleanId, metaDoc, false);
      return true;
    };
    const scheduleBackgroundMediaRetry = (attempt = 1) => {
      if (isLazyMusic || attempt > 4 || shouldSkipFirestoreWrite()) return;
      const delayMs = Math.min(30000, attempt * 2500);
      const t = setTimeout(async () => {
        if (!store.profileMediaById.has(cleanId) || shouldSkipFirestoreWrite()) return;
        try {
          await writeToFirestore();
          const cur = store.profileMediaById.get(cleanId);
          if (cur) delete cur._pendingSync;
        } catch {
          scheduleBackgroundMediaRetry(attempt + 1);
        }
      }, delayMs);
      if (typeof t.unref === 'function') t.unref();
    };
    if (!isLazyMusic) {
      fullRecord._pendingSync = true;
      store.profileMediaById.set(cleanId, fullRecord);
      evictOldestSyncedMedia();
      scheduleJsonSnapshot();
    } else {
      store.profileMediaById.delete(cleanId);
    }
    if (shouldSkipFirestoreWrite()) {
      return !isLazyMusic;
    }
    try {
      await writeToFirestore();
      delete fullRecord._pendingSync;
      return true;
    } catch (err) {
      lastFirestoreError = `saveProfileMedia(${cleanId}): ${err?.message || err}`;
      console.error(`[Firestore saveProfileMedia error] ${mediaId}:`, err?.message || err);
      scheduleBackgroundMediaRetry(1);
      return false;
    }
  },
  async getProfileMedia(mediaId) {
    const rawId = String(mediaId || '').trim();
    const cleanId = safeDocId(rawId);
    if (!cleanId) return null;
    if (store.profileMediaById.has(cleanId)) return store.profileMediaById.get(cleanId);
    if (rawId && store.profileMediaById.has(rawId)) return store.profileMediaById.get(rawId);
    const cachedLazyMusic = getLazyMusicMediaCached(cleanId);
    if (cachedLazyMusic) return cachedLazyMusic;
    const candidateIds = cleanId === rawId ? [cleanId] : [cleanId, rawId];
    for (const docKey of candidateIds) {
      try {
        const docData = await fsGetDoc('profile_media', docKey, { fromServer: true });
        if (!docData) continue;
        const isLazyMusic = docData.kind === 'music' || cleanId.startsWith('music_');
        if (docData.isChunked && Number(docData.totalChunks) > 0) {
          const total = Math.min(32, Number(docData.totalChunks));
          const chunkDocs = await Promise.all(
            Array.from({ length: total }, (_, idx) =>
              fsGetDoc('profile_media', `${docKey}_chunk_${idx}`, { fromServer: true })
            )
          );
          if (chunkDocs.some((ch) => !ch || !ch.dataBase64)) continue;
          const reassembled = { ...docData, dataBase64: chunkDocs.map((ch) => String(ch.dataBase64)).join('') };
          if (isLazyMusic) {
            setLazyMusicMediaCached(cleanId, reassembled);
          } else {
            store.profileMediaById.set(cleanId, reassembled);
            if (store.profileMediaById.size > 250) {
              const oldestKey = store.profileMediaById.keys().next().value;
              if (oldestKey) store.profileMediaById.delete(oldestKey);
            }
          }
          return reassembled;
        }
        if (docData.dataBase64) {
          if (isLazyMusic) {
            setLazyMusicMediaCached(cleanId, docData);
          } else {
            store.profileMediaById.set(cleanId, docData);
            if (store.profileMediaById.size > 250) {
              const oldestKey = store.profileMediaById.keys().next().value;
              if (oldestKey) store.profileMediaById.delete(oldestKey);
            }
          }
          return docData;
        }
      } catch (err) {
        console.warn(`[getProfileMedia ${docKey}] Firestore read error:`, err?.message || err);
      }
    }
    return null;
  },
  deleteProfileMedia,
  getOwnerIntroConfig,
  getOwnerIntroMedia,
  saveOwnerIntro,
  async exportFullBackup() {
    try {
      const allMediaDocs = await fsGetAll('profile_media');
      for (const m of allMediaDocs || []) {
        if (m?.data?.id && m?.data?.dataBase64 && !store.profileMediaById.has(m.data.id)) {
          store.profileMediaById.set(m.data.id, m.data);
        }
      }
    } catch {
      // ignore offline media fetch
    }
    return {
      format: 'arabic-chat-backup-v1',
      exportedAt: nowIso(),
      firestoreProjectId: FIREBASE_PROJECT_ID,
      firestoreDatabaseId: FIRESTORE_DATABASE_ID,
      counters: { ...store.counters },
      users: Array.from(store.usersById.values()),
      guests: Array.from(store.guestsByKey.values()),
      ranks: Array.from(store.ranksByKey.values()),
      siteSettings: getSiteSettings(),
      customFrames: Array.from(store.customFramesById.values()),
      giftsCatalog: getGiftsCatalog(),
      rooms: Array.from(store.roomsById.values()),
      roomStaff: Array.from(store.roomStaffByKey.values()),
      messages: Array.from(store.messagesById.values()),
      customEmojis: Array.from(store.customEmojisById.values()),
      bans: Array.from(store.bansByKey.values()),
      bannedDevices: Array.from(store.bannedDevicesById.values()),
      mutes: Array.from(store.mutesByKey.values()),
      privateMessages: Array.from(store.privateMessagesById.values()),
      friendships: Array.from(store.friendshipsByKey.values()),
      wallPosts: Array.from(store.wallPostsById.values()),
      news: Array.from(store.newsById.values()),
      gifts: Array.from(store.giftsById.values()),
      reports: Array.from(store.reportsById.values()),
      adminLogs: Array.from(store.adminLogsById.values()),
      pmLinkAlerts: Array.from(store.pmLinkAlertsById.values()),
      violationLogs: Array.from(store.violationLogsById.values()),
      roomBans: Array.from(store.roomBansByKey.values()),
      notifications: Array.from(store.notificationsById.values()),
      sessions: Array.from(store.sessionsById.values()),
      profileMedia: Array.from(store.profileMediaById.values()),
      scheduledMessages: Array.from(store.scheduledMessagesById.values()),
      staffActivity: Array.from(store.staffActivityByKey.values())
    };
  },
  async restoreFullBackup(rawBackup, { preserveSessionId = '' } = {}) {
    const b = rawBackup && typeof rawBackup === 'object' ? rawBackup : null;
    if (!b || (!Array.isArray(b.users) && !Array.isArray(b.ranks) && !Array.isArray(b.rooms) && !b.siteSettings)) {
      return { error: 'ملف النسخ الاحتياطي غير صالح أو فارغ.' };
    }

    const preservedSess = preserveSessionId ? store.sessionsById.get(String(preserveSessionId)) : null;

    if (b.counters && typeof b.counters === 'object') {
      for (const [k, v] of Object.entries(b.counters)) {
        store.counters[k] = Math.max(store.counters[k] || 0, Number(v) || 0);
      }
    }

    if (Array.isArray(b.ranks) && b.ranks.length > 0) {
      store.ranksByKey.clear();
      for (const raw of b.ranks) {
        if (!raw?.key) continue;
        const rk = normalizeRankDoc(raw.key, raw);
        store.ranksByKey.set(rk.key, rk);
      }
      for (const dr of DEFAULT_RANKS) {
        if (!store.ranksByKey.has(dr.key)) {
          store.ranksByKey.set(dr.key, normalizeRankDoc(dr.key, dr));
        }
      }
    }

    if (Array.isArray(b.users)) {
      store.usersById.clear();
      for (const raw of b.users) {
        const u = normalizeUserDoc(raw.id, raw);
        if (u.id) {
          store.usersById.set(u.id, u);
          store.counters.users = Math.max(store.counters.users, u.id);
        }
      }
      ensureSupremeOwnersInStore();
    }

    if (Array.isArray(b.guests)) {
      store.guestsByKey.clear();
      for (const raw of b.guests) {
        const g = normalizeGuestDoc(raw.key, raw);
        if (g.key) store.guestsByKey.set(g.key, g);
      }
    }

    if (b.siteSettings && typeof b.siteSettings === 'object') {
      store.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...b.siteSettings, id: 1 };
    }

    if (Array.isArray(b.customFrames)) {
      store.customFramesById.clear();
      for (const cf of b.customFrames) {
        const norm = normalizeCustomFrameDoc(cf?.id, cf);
        if (norm) store.customFramesById.set(norm.id, norm);
      }
    }
    if (Array.isArray(b.giftsCatalog) && b.giftsCatalog.length > 0) {
      store.giftsCatalogById.clear();
      b.giftsCatalog.forEach((gf, idx) => {
        const norm = normalizeGiftCatalogDoc(gf?.id, gf, idx);
        if (norm) store.giftsCatalogById.set(norm.id, norm);
      });
    }

    if (Array.isArray(b.rooms) && b.rooms.length > 0) {
      store.roomsById.clear();
      for (const raw of b.rooms) {
        const rm = normalizeRoomDoc(raw.id, raw);
        if (rm.id) store.roomsById.set(rm.id, rm);
      }
    }
    if (Array.isArray(b.roomStaff)) {
      store.roomStaffByKey.clear();
      for (const st of b.roomStaff) {
        if (st?.room_id && st?.user_id) {
          store.roomStaffByKey.set(`${st.room_id}:${st.user_id}`, st);
        }
      }
    }
    if (Array.isArray(b.roomBans)) {
      store.roomBansByKey.clear();
      for (const rb of b.roomBans) {
        if (rb?.room_id && rb?.target_key && !isProtectedSupremeOwnerKey(rb.target_key)) {
          store.roomBansByKey.set(`${rb.room_id}::${rb.target_key}`, rb);
        }
      }
    }

    if (Array.isArray(b.messages)) {
      store.messagesById.clear();
      for (const raw of b.messages) {
        const msg = normalizeMessageDoc(raw.doc_id || raw.id, raw);
        if (msg.id) {
          store.messagesById.set(String(msg.id), msg);
          if (typeof msg.id === 'number') store.counters.messages = Math.max(store.counters.messages, msg.id);
        }
      }
    }

    if (Array.isArray(b.customEmojis)) {
      store.customEmojisById.clear();
      for (const e of b.customEmojis) {
        if (e?.id) {
          store.customEmojisById.set(Number(e.id), e);
          store.counters.custom_emojis = Math.max(store.counters.custom_emojis, Number(e.id));
        }
      }
    }

    if (Array.isArray(b.bans)) {
      store.bansByKey.clear();
      for (const bn of b.bans) {
        if (bn?.target_key && !isSupremeOwnerEmail(bn.email) && !isProtectedOwnerAccountKey(bn.target_key)) {
          store.bansByKey.set(String(bn.target_key), bn);
        }
      }
    }
    if (Array.isArray(b.bannedDevices)) {
      store.bannedDevicesById.clear();
      for (const bd of b.bannedDevices) {
        const did = String(bd?.id || '').trim();
        if (did && !isSupremeOwnerEmail(bd?.email) && !isProtectedOwnerAccountKey(bd?.target_key) && !isProtectedSupremeOwnerDevice(bd?.device_id, bd?.fingerprint)) {
          store.bannedDevicesById.set(did, bd);
        }
      }
    }
    ensureSupremeOwnersInStore();

    if (Array.isArray(b.mutes)) {
      store.mutesByKey.clear();
      const nowTs = Date.now();
      for (const mt of b.mutes) {
        if (mt?.target_key && Number(mt.expires_at) > nowTs) {
          store.mutesByKey.set(`${mt.target_key}::${mt.room_id || '*'}`, mt);
        }
      }
    }

    if (Array.isArray(b.privateMessages)) {
      store.privateMessagesById.clear();
      for (const pm of b.privateMessages) {
        if (pm?.id) {
          store.privateMessagesById.set(Number(pm.id), pm);
          store.counters.private_messages = Math.max(store.counters.private_messages, Number(pm.id));
        }
      }
    }

    if (Array.isArray(b.friendships)) {
      store.friendshipsByKey.clear();
      for (const fr of b.friendships) {
        if (fr?.user_key && fr?.friend_key) {
          store.friendshipsByKey.set(`${fr.user_key}::${fr.friend_key}`, fr);
        }
      }
    }

    if (Array.isArray(b.wallPosts)) {
      store.wallPostsById.clear();
      for (const wp of b.wallPosts) {
        if (wp?.id) {
          store.wallPostsById.set(Number(wp.id), wp);
          store.counters.wall_posts = Math.max(store.counters.wall_posts, Number(wp.id));
        }
      }
    }

    if (Array.isArray(b.news)) {
      store.newsById.clear();
      for (const n of b.news) {
        if (n?.id) {
          store.newsById.set(Number(n.id), n);
          store.counters.news = Math.max(store.counters.news, Number(n.id));
        }
      }
    }

    if (Array.isArray(b.gifts)) {
      store.giftsById.clear();
      for (const g of b.gifts) {
        if (g?.id) {
          store.giftsById.set(Number(g.id), g);
          store.counters.gifts = Math.max(store.counters.gifts, Number(g.id));
        }
      }
    }

    if (Array.isArray(b.reports)) {
      store.reportsById.clear();
      for (const r of b.reports) {
        if (r?.id) {
          store.reportsById.set(Number(r.id), r);
          store.counters.reports = Math.max(store.counters.reports, Number(r.id));
        }
      }
    }

    if (Array.isArray(b.adminLogs)) {
      store.adminLogsById.clear();
      for (const lg of b.adminLogs) {
        if (lg?.id) {
          store.adminLogsById.set(Number(lg.id), lg);
          store.counters.admin_logs = Math.max(store.counters.admin_logs, Number(lg.id));
        }
      }
    }

    if (Array.isArray(b.pmLinkAlerts)) {
      store.pmLinkAlertsById.clear();
      for (const al of b.pmLinkAlerts) {
        if (al?.id) {
          store.pmLinkAlertsById.set(Number(al.id), al);
          store.counters.pm_link_alerts = Math.max(store.counters.pm_link_alerts, Number(al.id));
        }
      }
    }

    if (Array.isArray(b.violationLogs)) {
      store.violationLogsById.clear();
      for (const vl of b.violationLogs) {
        if (vl?.id) {
          store.violationLogsById.set(Number(vl.id), vl);
          store.counters.violation_logs = Math.max(store.counters.violation_logs, Number(vl.id));
        }
      }
    }

    if (Array.isArray(b.notifications)) {
      store.notificationsById.clear();
      for (const nt of b.notifications) {
        if (nt?.id) {
          store.notificationsById.set(Number(nt.id), nt);
          store.counters.notifications = Math.max(store.counters.notifications, Number(nt.id));
        }
      }
    }

    if (Array.isArray(b.sessions)) {
      const nowTs = Date.now();
      for (const raw of b.sessions) {
        const sess = normalizeSessionDoc(raw.id, raw);
        if (sess.id && !sess.revoked && (!sess.expires_at || sess.expires_at > nowTs)) {
          store.sessionsById.set(sess.id, sess);
        }
      }
    }
    if (preservedSess && preservedSess.id) {
      store.sessionsById.set(preservedSess.id, preservedSess);
    }

    if (Array.isArray(b.profileMedia)) {
      for (const m of b.profileMedia) {
        if (m?.id && m?.dataBase64) {
          store.profileMediaById.set(String(m.id), m);
        }
      }
    }

    if (Array.isArray(b.scheduledMessages)) {
      store.scheduledMessagesById.clear();
      for (const raw of b.scheduledMessages) {
        const item = normalizeScheduledMessageDoc(raw?.id, raw);
        if (item.id) store.scheduledMessagesById.set(item.id, item);
      }
    }

    if (Array.isArray(b.staffActivity)) {
      store.staffActivityByKey.clear();
      for (const raw of b.staffActivity) {
        const act = normalizeStaffActivityDoc(raw?.user_key || raw?.key, raw);
        if (act.user_key) store.staffActivityByKey.set(act.user_key, act);
      }
    }

    // Persist everything back to Firebase Firestore & organized JSON files on disk
    try {
      await Promise.all([
        fsBatchSet('ranks', Array.from(store.ranksByKey.values()).map((r) => ({ docId: r.key, data: r, merge: false }))),
        fsBatchSet('users', Array.from(store.usersById.values()).map((u) => ({ docId: String(u.id), data: u, merge: false }))),
        fsBatchSet('rooms', Array.from(store.roomsById.values()).map((rm) => ({ docId: rm.id, data: rm, merge: false }))),
        fsBatchSet('room_staff', Array.from(store.roomStaffByKey.values()).map((st) => ({ docId: safeDocId(`${st.room_id}:${st.user_id}`), data: st, merge: false }))),
        fsBatchSet('messages', Array.from(store.messagesById.values()).map((m) => ({ docId: String(m.doc_id || m.id), data: m, merge: false }))),
        fsBatchSet('custom_emojis', Array.from(store.customEmojisById.values()).map((e) => ({ docId: String(e.id), data: e, merge: false }))),
        fsBatchSet('banned_users', Array.from(store.bansByKey.values()).map((bn) => ({ docId: safeDocId(bn.target_key), data: bn, merge: false }))),
        fsBatchSet('banned_devices', Array.from(store.bannedDevicesById.values()).map((bd) => ({ docId: String(bd.id), data: bd, merge: false }))),
        fsBatchSet('muted_users', Array.from(store.mutesByKey.values()).map((mt) => ({ docId: safeDocId(`${mt.target_key}::${mt.room_id || '*'}`), data: mt, merge: false }))),
        fsBatchSet('private_messages', Array.from(store.privateMessagesById.values()).map((pm) => ({ docId: String(pm.id), data: pm, merge: false }))),
        fsBatchSet('friendships', Array.from(store.friendshipsByKey.values()).map((fr) => ({ docId: safeDocId(`${fr.user_key}::${fr.friend_key}`), data: fr, merge: false }))),
        fsBatchSet('wall_posts', [
          ...Array.from(store.wallPostsById.values()).map((wp) => ({ docId: String(wp.id), data: wp, merge: false })),
          ...Array.from(store.newsById.values()).map((n) => ({ docId: `news_${n.id}`, data: { ...n, post_type: 'news' }, merge: false })),
          ...Array.from(store.giftsById.values()).map((g) => ({ docId: `gift_${g.id}`, data: { ...g, post_type: 'gift_tx' }, merge: false }))
        ]),
        fsBatchSet('reports', [
          ...Array.from(store.reportsById.values()).map((r) => ({ docId: String(r.id), data: r, merge: false })),
          ...Array.from(store.adminLogsById.values()).map((lg) => ({ docId: `log_${lg.id}`, data: { ...lg, log_type: 'admin_log' }, merge: false })),
          ...Array.from(store.pmLinkAlertsById.values()).map((al) => ({ docId: `pml_${al.id}`, data: { ...al, log_type: 'pm_link_alert' }, merge: false })),
          ...Array.from(store.violationLogsById.values()).map((vl) => ({ docId: `vio_${vl.id}`, data: { ...vl, log_type: 'violation_log' }, merge: false })),
          ...Array.from(store.roomBansByKey.values()).map((rb) => ({ docId: `rban_${safeDocId(`${rb.room_id}::${rb.target_key}`)}`, data: { ...rb, log_type: 'room_ban' }, merge: false }))
        ]),
        fsBatchSet('notifications', Array.from(store.notificationsById.values()).map((nt) => ({ docId: String(nt.id), data: nt, merge: false }))),
        fsBatchSet('user_sessions', Array.from(store.sessionsById.values()).map((s) => ({ docId: String(s.id), data: s, merge: false }))),
        fsBatchSet('profile_media', Array.from(store.profileMediaById.values()).map((m) => ({ docId: String(m.id), data: m, merge: false }))),
        fsBatchSet('scheduled_messages', Array.from(store.scheduledMessagesById.values()).map((sm) => ({ docId: String(sm.id), data: sm, merge: false }))),
        fsBatchSet('staff_activity', Array.from(store.staffActivityByKey.values()).map((sa) => ({ docId: safeDocId(sa.user_key), data: sa, merge: false }))),
        fsSetDoc('settings', 'site', getPublicSiteSettingsForFirestore(store.siteSettings), false),
        fsSetDoc('admin_secrets', 'bots', {
          welcome_bot_gemini_key: String(store.siteSettings.welcome_bot_gemini_key || ''),
          updated_at: nowIso()
        }, true),
        fsBatchSet(
          'custom_frames',
          Array.from(store.customFramesById.values()).map((cf) => ({ docId: String(cf.id), data: cf, merge: false }))
        ),
        fsBatchSet(
          'gifts_catalog',
          Array.from(store.giftsCatalogById.values()).map((gf) => ({ docId: String(gf.id), data: gf, merge: false }))
        ),
        fsBatchSet(
          'guests',
          Array.from(store.guestsByKey.values()).map((g) => ({ docId: safeDocId(g.key), data: g, merge: false }))
        ),
        fsSetDoc('counters', 'sequences', store.counters, true)
      ]);
    } catch (syncErr) {
      console.error('Firestore restore sync partial error:', syncErr.message);
    }

    await writeAllOrganizedJsonFiles();
    return { ok: true, counts: getStorageStatus().counts };
  }
};
