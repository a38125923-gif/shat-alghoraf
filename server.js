const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');
const express = require('express');
const bcrypt = require('bcryptjs');
const multer = require('multer');
const { Server: SocketIOServer } = require('socket.io');
let compression = null;
try {
  compression = require('compression');
} catch {
  compression = null;
}
const compressFn = compression?.default || compression;
const db = require('./db');

const rawEnvPort = Number(process.env.PORT);
const nginxEnvPort = Number(process.env.NGINX_PORT || 0);
const PORT =
  Number(process.env.APP_PORT) ||
  (rawEnvPort && rawEnvPort !== nginxEnvPort ? rawEnvPort : Number(process.env.DEFAULT_APP_PORT || 3000));
const TOKEN_SECRET =
  process.env.CHAT_TOKEN_SECRET || 'arabic-chat-super-secret-token-key-2026-v3';

const UPLOAD_ROOT = path.join(__dirname, 'data', 'uploads');
const UPLOAD_SUBDIRS = ['avatars', 'covers', 'images', 'audio', 'wallpapers', 'emojis', 'rank_icons', 'news', 'frames', 'sounds'];
for (const sub of UPLOAD_SUBDIRS) {
  fs.mkdirSync(path.join(UPLOAD_ROOT, sub), { recursive: true });
}

const SHOP_FRAMES = [
  { id: 'owner_sovereign', label: 'إطار الكسوف الملكي للمالك 👑', price: 0, tier: 'owner', ownerOnly: true, preview: '#fbbf24' },
  { id: 'none', label: 'بدون إطار', price: 0, tier: 'free', preview: '#64748b' },
  { id: 'kings_crown', label: 'إطار الملك الذهبي KINGS', price: 50, tier: 'ruby', preview: '#fbbf24' },
  { id: 'fire_gold', label: 'إطار اللهب الناري المتحرك', price: 40, tier: 'ruby', preview: '#f97316' },
  { id: 'neon_rainbow', label: 'إطار النيون المتغير RGB', price: 35, tier: 'ruby', preview: '#ec4899' },
  { id: 'lightning_bolt', label: 'إطار البرق الأزرق', price: 45, tier: 'ruby', preview: '#38bdf8' },
  { id: 'royal_wings', label: 'إطار الأجنحة الذهبية', price: 55, tier: 'ruby', preview: '#eab308' },
  { id: 'hearts_roses', label: 'إطار القلوب المتطايرة', price: 35, tier: 'ruby', preview: '#f43f5e' },
  { id: 'royal_flowers', label: 'إطار الزهور الملكية', price: 40, tier: 'ruby', preview: '#f472b6' },
  { id: 'diamond_ring', label: 'إطار الألماس اللامع', price: 60, tier: 'ruby', preview: '#38bdf8' },
  { id: 'fire_dragon', label: 'إطار التنين الناري', price: 75, tier: 'ruby', preview: '#ef4444' },
  { id: 'celestial_halo', label: 'إطار الهالة السماوية', price: 80, tier: 'ruby', preview: '#a855f7' },
  { id: 'gold_royal', label: 'الإطار الذهبي الملكي', price: 25, tier: 'ruby', preview: '#f59e0b' },
  { id: 'rgb_cyber_neon', label: 'إطار RGB الدوّار المتوهج', price: 30, tier: 'ruby', preview: '#22d3ee' },
  { id: 'emerald_crown', label: 'إطار الزمرد الملكي', price: 30, tier: 'ruby', preview: '#10b981' },
  { id: 'plasma_violet', label: 'إطار البلازما البنفسجي', price: 30, tier: 'ruby', preview: '#a855f7' }
];

const SHOP_NAMEPLATES = [
  { id: 'default', label: 'كلاسيكي نقي', price: 0 },
  { id: 'gold_vip', label: 'شريط VIP الذهبي', price: 0 },
  { id: 'crimson_royal', label: 'الشريط القرمزي الملكي', price: 0 },
  { id: 'sky_prism', label: 'الطيف الأزرق', price: 0 },
  { id: 'emerald_elite', label: 'النخبة الزمردية', price: 0 }
];

const NAME_SHINES = [
  { id: 'none', label: 'بدون لمعة', previewColor: '#ffffff' },
  { id: 'gold_shimmer', label: 'لمعة الذهب المتحركة', previewColor: '#fbbf24' },
  { id: 'rainbow_wave', label: 'طيف قوس قزح', previewColor: '#ec4899' },
  { id: 'diamond_sparkle', label: 'بريق الألماس الأزرق', previewColor: '#38bdf8' },
  { id: 'crimson_pulse', label: 'وهج الياقوت الأحمر', previewColor: '#fb7185' },
  { id: 'emerald_glitter', label: 'بريق الزمرد الأخضر', previewColor: '#34d399' },
  { id: 'royal_aura', label: 'هالة البنفسج الملكية', previewColor: '#c084fc' }
];

const NAME_ANIMATIONS = [
  { id: 'none', label: 'ثابت (بدون حركة)' },
  { id: 'pulse', label: 'نبض ملكي متوهج' },
  { id: 'color_wave', label: 'تموج ألوان الطيف' },
  { id: 'gradient_glow', label: 'بريق التدرج الذهبي' },
  { id: 'gentle_shake', label: 'اهتزاز خفيف جذاب' },
  { id: 'float_bounce', label: 'طفو وانسياب ناعم' },
  { id: 'neon_flicker', label: 'وميض النيون السريع' }
];

const NAME_ANIM_SPEEDS = [
  { id: 'slow', label: 'بطيء' },
  { id: 'normal', label: 'متوسط' },
  { id: 'fast', label: 'سريع' }
];

function normalizeNameAnim(val) {
  const clean = String(val || 'none').trim();
  return NAME_ANIMATIONS.some((a) => a.id === clean) ? clean : 'none';
}

function normalizeNameAnimSpeed(val) {
  const clean = String(val || 'normal').trim();
  return NAME_ANIM_SPEEDS.some((s) => s.id === clean) ? clean : 'normal';
}

const PROFILE_BG_EFFECTS = [
  { id: 'none', label: 'بدون خلفية متحركة', preview: '#1e293b' },
  { id: 'animated_flames', label: 'لهب ذهبي متوهج', preview: '#ea580c' },
  { id: 'falling_stars', label: 'نجوم وشُهب متساقطة', preview: '#38bdf8' },
  { id: 'royal_waves', label: 'أمواج ملكية متدرجة', preview: '#7c3aed' },
  { id: 'aurora_glow', label: 'شفق الألماس الساحر', preview: '#10b981' }
];

const RANK_BADGE_STYLES = [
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
  { id: 'vip_wings', label: 'أجنحة VIP ملكية', iconClass: 'fa-solid fa-feather-pointed' },
  { id: 'silver_wing', label: 'جناح فضي لامع', iconClass: 'fa-solid fa-dove' },
  { id: 'gold_eagle', label: 'نسر ذهبي مجنح', iconClass: 'fa-solid fa-feather-pointed' },
  { id: 'neon_badge', label: 'شارة نيون حديثة', iconClass: 'fa-solid fa-certificate' },
  { id: 'diamond_medal', label: 'وسام ماسي متوهج', iconClass: 'fa-solid fa-gem' }
];

const RADIO_STATIONS = [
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

function getActiveRadioStations() {
  const s = db.getSiteSettings();
  return Array.isArray(s.radio_stations) && s.radio_stations.length ? s.radio_stations : RADIO_STATIONS;
}

const PROFILE_MUSIC_PRESETS = [
  { id: '', label: 'بدون موسيقى' },
  { id: 'preset:calm_lofi', label: 'أنغام هادئة (Lo-Fi)' },
  { id: 'preset:royal_oud', label: 'نغمة شرقية ملكية' },
  { id: 'preset:ambient_stars', label: 'أوتار ليلية ناعمة' }
];

const ALLOWED_PROFILE_FONTS = new Set([
  'Lemonada',
  'Cairo',
  'Amiri',
  'Aref Ruqaa',
  'Reem Kufi',
  'Tajawal',
  'Lalezar',
  'Changa',
  'Marhey',
  'Rakkas',
  'Almarai'
]);

const ALLOWED_FONT_STYLES = new Set(['Normal', 'Bold', 'Italic', 'BoldItalic']);

function normalizeProfileFont(raw) {
  const clean = String(raw || '').trim();
  if (!clean || clean.toLowerCase() === 'normal') return 'Cairo';
  for (const f of ALLOWED_PROFILE_FONTS) {
    if (f.toLowerCase() === clean.toLowerCase()) return f;
  }
  return 'Cairo';
}

function normalizeFontStyle(raw) {
  const clean = String(raw || '').trim();
  for (const s of ALLOWED_FONT_STYLES) {
    if (s.toLowerCase() === clean.toLowerCase()) return s;
  }
  return 'Normal';
}

function parseHexColorRgb(hex) {
  const clean = String(hex || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(clean)) {
    return {
      r: parseInt(clean[0] + clean[0], 16),
      g: parseInt(clean[1] + clean[1], 16),
      b: parseInt(clean[2] + clean[2], 16)
    };
  }
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }
  return null;
}

function getRelativeLuminance(hex) {
  const rgb = parseHexColorRgb(hex);
  if (!rgb) return 1;
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);
}

function isReadableDarkBgColor(hex) {
  if (!hex || typeof hex !== 'string') return true;
  if (!parseHexColorRgb(hex)) return true;
  return getRelativeLuminance(hex) >= 0.02;
}

function ensureDarkReadableColor(hex, fallback = '#0f172a') {
  if (!hex || !parseHexColorRgb(hex)) return fallback;
  return hex;
}

const DANGEROUS_TEXT_PREFIX_RE = /(?:<svg[\s>\/]|<!doctype\b|<html[\s>]|<script[\s>]|<\?php|xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["'])/i;
const FORBIDDEN_UPLOAD_EXT_RE = /\.(svg|svgz|html?|xhtml|xml|js|mjs|cjs|ts|jsx|tsx|php\d*|phtml|exe|dll|bat|cmd|sh|bash|ps1|msi|apk|jar|war|py|rb|pl|cgi|asp|aspx|jsp)$/i;

function isDangerousBinaryHeader(buf) {
  if (!buf || buf.length < 2) return false;
  // PE/MZ executable, ELF, Mach-O, ZIP/APK/JAR, shebang script
  if (buf[0] === 0x4d && buf[1] === 0x5a) return true; // MZ
  if (buf.length >= 4 && buf[0] === 0x7f && buf[1] === 0x45 && buf[2] === 0x4c && buf[3] === 0x46) return true; // ELF
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && (buf[2] === 0x03 || buf[2] === 0x05 || buf[2] === 0x07)) return true; // PK zip/jar/apk
  if (buf.length >= 4) {
    const b0 = buf.readUInt32BE(0);
    if (b0 === 0xfeedface || b0 === 0xfeedfacf || b0 === 0xcefaedfe || b0 === 0xcffaedfe || b0 === 0xcafebabe) return true;
  }
  if (buf[0] === 0x23 && buf[1] === 0x21) return true; // #!
  const textHead = buf.slice(0, 512).toString('utf8').replace(/^\uFEFF/, '').trimStart();
  if (textHead.startsWith('<') && DANGEROUS_TEXT_PREFIX_RE.test(textHead)) return true;
  return false;
}

function isApngMagicBuffer(buf) {
  let offset = 8;
  while (offset + 8 <= buf.length) {
    const chunkLen = buf.readUInt32BE(offset);
    const chunkType = buf.slice(offset + 4, offset + 8).toString('ascii');
    if (chunkType === 'acTL') return true;
    if (chunkType === 'IDAT' || chunkType === 'IEND') return false;
    const nextOffset = offset + 12 + chunkLen;
    if (nextOffset <= offset || nextOffset > buf.length) break;
    offset = nextOffset;
  }
  return false;
}

function isAnimatedWebpMagicBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 21) return false;
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const chunkId = buf.slice(offset, offset + 4).toString('ascii');
    const chunkLen = buf.readUInt32LE(offset + 4);
    if (chunkId === 'VP8X' && offset + 9 <= buf.length && (buf[offset + 8] & 0x02) !== 0) {
      return true;
    }
    if (chunkId === 'ANIM' || chunkId === 'ANMF') {
      return true;
    }
    const padded = chunkLen + (chunkLen & 1);
    const nextOffset = offset + 8 + padded;
    if (nextOffset <= offset + 8 || nextOffset > buf.length) break;
    offset = nextOffset;
  }
  return false;
}

function inspectBinaryMagic(buf, expectedKind = 'image') {
  if (!Buffer.isBuffer(buf) || buf.length < 4) {
    return { ok: false, error: 'الملف فارغ أو غير صالح.' };
  }
  if (isDangerousBinaryHeader(buf)) {
    return { ok: false, error: 'يُمنع رفع الملفات التنفيذية أو الأكواد أو ملفات SVG.' };
  }
  if (expectedKind === 'image') {
    const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
    const isPng =
      buf.length >= 8 &&
      buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 &&
      buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a;
    const headAscii = buf.slice(0, 6).toString('ascii');
    const isGif = headAscii === 'GIF87a' || headAscii === 'GIF89a';
    const isWebp =
      buf.length >= 12 &&
      buf.slice(0, 4).toString('ascii') === 'RIFF' &&
      buf.slice(8, 12).toString('ascii') === 'WEBP';
    if (isGif) return { ok: true, ext: '.gif', mime: 'image/gif', isGif: true, isAnimated: true };
    if (isPng) {
      const isApng = isApngMagicBuffer(buf);
      return { ok: true, ext: '.png', mime: 'image/png', isGif: isApng, isAnimated: isApng };
    }
    if (isJpeg) return { ok: true, ext: '.jpg', mime: 'image/jpeg', isGif: false, isAnimated: false };
    if (isWebp) {
      const isAnimWebp = isAnimatedWebpMagicBuffer(buf);
      return { ok: true, ext: '.webp', mime: 'image/webp', isGif: isAnimWebp, isAnimated: isAnimWebp };
    }
    return { ok: false, error: 'صيغة الصورة غير حقيقية أو غير مدعومة (يُسمح فقط بـ PNG, JPG, GIF, WebP).' };
  }
  if (expectedKind === 'audio') {
    const isId3 = buf.slice(0, 3).toString('ascii') === 'ID3';
    const isAacAdif = buf.slice(0, 4).toString('ascii') === 'ADIF';
    const isAacAdts = buf[0] === 0xff && (buf[1] & 0xf6) === 0xf0;
    const isMp3Sync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0 && (buf[1] & 0x06) !== 0x00;
    const isOgg = buf.slice(0, 4).toString('ascii') === 'OggS';
    const isWav =
      buf.length >= 12 &&
      buf.slice(0, 4).toString('ascii') === 'RIFF' &&
      buf.slice(8, 12).toString('ascii') === 'WAVE';
    const isWebm = buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    const isMp4 = buf.length >= 12 && buf.slice(4, 8).toString('ascii') === 'ftyp';
    const isFlac = buf.slice(0, 4).toString('ascii') === 'fLaC';
    if (isAacAdif || isAacAdts) return { ok: true, ext: '.aac', mime: 'audio/aac' };
    if (isId3 || isMp3Sync) return { ok: true, ext: '.mp3', mime: 'audio/mpeg' };
    if (isOgg) return { ok: true, ext: '.ogg', mime: 'audio/ogg' };
    if (isWav) return { ok: true, ext: '.wav', mime: 'audio/wav' };
    if (isWebm) return { ok: true, ext: '.webm', mime: 'audio/webm' };
    if (isMp4) return { ok: true, ext: '.m4a', mime: 'audio/mp4' };
    if (isFlac) return { ok: true, ext: '.flac', mime: 'audio/flac' };
    // Scan first 4KB for padded MP3 ID3/MPEG frame sync (common on mobile-trimmed MP3s)
    const scanMax = Math.min(buf.length - 2, 4096);
    for (let off = 1; off <= scanMax; off += 1) {
      if (off + 2 < buf.length && buf[off] === 0x49 && buf[off + 1] === 0x44 && buf[off + 2] === 0x33) {
        return { ok: true, ext: '.mp3', mime: 'audio/mpeg' };
      }
      if (buf[off] === 0xff && (buf[off + 1] & 0xe0) === 0xe0 && (buf[off + 1] & 0x06) !== 0x00) {
        return { ok: true, ext: '.mp3', mime: 'audio/mpeg' };
      }
    }
    return { ok: false, error: 'الملف الصوتي غير صالح أو تالف (يُسمح بصيغ MP3, M4A, AAC, WAV, OGG).' };
  }
  return { ok: false, error: 'نوع ملف غير مدعوم.' };
}

function validateHttpsOrLocalUrl(rawUrl, { allowDataImage = false, allowPreset = false } = {}) {
  const s = String(rawUrl || '').trim();
  if (!s) return { ok: true, value: '' };
  if (/[\x00-\x1f<>"'`]/.test(s)) {
    return { ok: false, error: 'الرابط يحتوي على أحرف غير صالحة.' };
  }
  if (allowPreset && /^preset:[a-z0-9_-]{1,40}$/i.test(s)) {
    return { ok: true, value: s };
  }
  if (allowDataImage) {
    const dataMatch = s.match(/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=]+)$/i);
    if (dataMatch) {
      const b64Head = dataMatch[1].slice(0, 4096);
      const padTrim = b64Head.slice(0, b64Head.length - (b64Head.length % 4)) || b64Head;
      const sampleBuf = Buffer.from(padTrim, 'base64');
      const magic = inspectBinaryMagic(sampleBuf, 'image');
      if (!magic.ok) {
        return { ok: false, error: magic.error };
      }
      return { ok: true, value: s };
    }
  }
  if (/^\/(?:uploads|assets|api\/profile-media)\/[A-Za-z0-9._\-\/]+$/i.test(s)) {
    if (s.startsWith('/uploads/') && FORBIDDEN_UPLOAD_EXT_RE.test(s)) {
      return { ok: false, error: 'امتداد الملف غير مسموح.' };
    }
    return { ok: true, value: s };
  }
  if (/^https:\/\//i.test(s)) {
    try {
      const parsed = new URL(s);
      if (parsed.protocol === 'https:') {
        return { ok: true, value: s.slice(0, 500) };
      }
    } catch {
      return { ok: false, error: 'رابط HTTPS غير صالح.' };
    }
  }
  return { ok: false, error: 'يُسمح فقط بروابط HTTPS الآمنة أو الملفات المرفوعة.' };
}

const rateLimitBuckets = new Map();
function pruneRateLimitBuckets(now, windowMs) {
  if (rateLimitBuckets.size <= 3000) return;
  for (const [k, arr] of rateLimitBuckets.entries()) {
    const fresh = arr.filter((t) => now - t <= windowMs);
    if (!fresh.length) rateLimitBuckets.delete(k);
    else rateLimitBuckets.set(k, fresh);
  }
}

function checkRateLimit(bucketKey, maxHits = 20, windowMs = 120000) {
  const now = Date.now();
  pruneRateLimitBuckets(now, windowMs);
  const prev = (rateLimitBuckets.get(bucketKey) || []).filter((t) => now - t <= windowMs);
  if (prev.length >= maxHits) {
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - prev[0])) / 1000));
    rateLimitBuckets.set(bucketKey, prev);
    return { allowed: false, retryAfterSec };
  }
  prev.push(now);
  rateLimitBuckets.set(bucketKey, prev);
  return { allowed: true, retryAfterSec: 0 };
}

function peekRateLimit(bucketKey, maxHits = 5, windowMs = 180000) {
  const now = Date.now();
  const prev = (rateLimitBuckets.get(bucketKey) || []).filter((t) => now - t <= windowMs);
  if (prev.length > 0) rateLimitBuckets.set(bucketKey, prev);
  else rateLimitBuckets.delete(bucketKey);
  if (prev.length >= maxHits) {
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - prev[0])) / 1000));
    return { allowed: false, retryAfterSec, count: prev.length };
  }
  return { allowed: true, retryAfterSec: 0, count: prev.length };
}

function recordRateLimitHit(bucketKey, windowMs = 180000) {
  const now = Date.now();
  pruneRateLimitBuckets(now, windowMs);
  const prev = (rateLimitBuckets.get(bucketKey) || []).filter((t) => now - t <= windowMs);
  prev.push(now);
  rateLimitBuckets.set(bucketKey, prev);
  return prev.length;
}

function clearRateLimitBucket(bucketKey) {
  rateLimitBuckets.delete(bucketKey);
}

const OWNER_INITIAL_MESSAGE_LIMIT = 60;
const OWNER_MAX_MESSAGE_HISTORY = 500;

function isOwnerEntryOrEmail(entry) {
  if (!entry) return false;
  return entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
}

function getMessageHistoryLimitForEntry(entry) {
  if (!entry) return 10;
  if (isOwnerEntryOrEmail(entry)) {
    return OWNER_INITIAL_MESSAGE_LIMIT;
  }
  if (entry.isGuest || entry.role === 'guest') {
    return 10;
  }
  const power = Math.max(1, Math.min(14, Number(db.getRankPower(entry.role)) || 2));
  return power * 10;
}

function textContainsMemberName(text, memberName) {
  const cleanMarks = (val) =>
    String(val || '')
      .replace(/[\u200e\u200f\u200b\u200c\u200d]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  const rawText = cleanMarks(text).toLowerCase();
  const rawName = cleanMarks(memberName).replace(/^@+/, '').trim().toLowerCase();
  if (!rawText || !rawName) return false;
  const escapedRaw = rawName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rawRe = new RegExp(`(?:^|[\\s،,.!?؟؛@:\\-\\(\\)\\[\\]\\"'/])${escapedRaw}(?:$|[\\s،,.!?؟؛:\\-\\(\\)\\[\\]\\"'/])`, 'i');
  if (rawRe.test(rawText)) return true;

  const normText = normalizeArabicText(rawText);
  const normName = normalizeArabicText(rawName);
  if (!normText || !normName) return false;
  const escapedNorm = normName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const normRe = new RegExp(`(?:^|[\\s،,.!?؟؛@:\\-\\(\\)\\[\\]\\"'/])${escapedNorm}(?:$|[\\s،,.!?؟؛:\\-\\(\\)\\[\\]\\"'/])`, 'i');
  return normRe.test(normText);
}

const app = express();
app.set('trust proxy', true);

// Explicit UptimeRobot & SEO Endpoints (/health, /robots.txt, /sitemap.xml) placed before ALL middlewares, static files, and catch-all routes
const CANONICAL_SITE_URL = 'https://shat-alarab-alasil.onrender.com/';

const HEALTH_OK_BUF = Buffer.from('OK', 'utf8');
app.get('/health', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Length', HEALTH_OK_BUF.length);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).end(HEALTH_OK_BUF);
});

const ROBOTS_TXT_CONTENT = [
  'User-agent: *',
  'Allow: /',
  'Allow: /api/app-icon.png',
  'Disallow: /admin',
  'Disallow: /private_admin',
  'Disallow: /api/admin/',
  'Disallow: /api/owner/',
  '',
  'User-agent: Googlebot',
  'Allow: /',
  'Allow: /api/app-icon.png',
  '',
  'User-agent: Googlebot-Image',
  'Allow: /',
  'Allow: /api/app-icon.png',
  '',
  'User-agent: Google-Extended',
  'Allow: /',
  '',
  'User-agent: Bingbot',
  'Allow: /',
  '',
  'Sitemap: https://shat-alarab-alasil.onrender.com/sitemap.xml'
].join('\n') + '\n';

const SITEMAP_XML_CONTENT = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  '  <url>',
  '    <loc>https://shat-alarab-alasil.onrender.com/</loc>',
  '    <lastmod>2026-12-27</lastmod>',
  '    <changefreq>daily</changefreq>',
  '    <priority>1.0</priority>',
  '  </url>',
  '</urlset>'
].join('\n') + '\n';

const ROBOTS_TXT_BUF = Buffer.from(ROBOTS_TXT_CONTENT, 'utf8');
const SITEMAP_XML_BUF = Buffer.from(SITEMAP_XML_CONTENT, 'utf8');

app.get('/robots.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Length', ROBOTS_TXT_BUF.length);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).end(ROBOTS_TXT_BUF);
});

app.get('/sitemap.xml', (req, res) => {
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Content-Length', SITEMAP_XML_BUF.length);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).end(SITEMAP_XML_BUF);
});

if (typeof compressFn === 'function') {
  app.use(compressFn({
    filter: (req, res) => {
      if (
        req.path === '/health' ||
        req.path === '/robots.txt' ||
        req.path === '/sitemap.xml' ||
        req.path.startsWith('/api/app-icon.png') ||
        req.path.startsWith('/api/owner-intro')
      ) {
        return false;
      }
      return typeof compressFn.filter === 'function' ? compressFn.filter(req, res) : true;
    }
  }));
}

function invalidateDynamicAppIconCache() {
  if (typeof dynamicAppIconCache === 'object' && dynamicAppIconCache) {
    dynamicAppIconCache.sourceKey = '';
    dynamicAppIconCache.buf = null;
    dynamicAppIconCache.etag = '';
    dynamicAppIconCache.expiresAt = 0;
  }
}

const STATIC_MANIFEST_PATH = path.join(__dirname, 'public', 'manifest.json');
let baseManifestTemplate = null;
try {
  baseManifestTemplate = JSON.parse(fs.readFileSync(STATIC_MANIFEST_PATH, 'utf8'));
} catch {
  baseManifestTemplate = null;
}

let cachedIconVersion = 5;
let cachedManifestJsonStr = '';
let cachedIndexHtmlBuf = null;
let cachedIndexHtmlGzipBuf = null;
let cachedIndexHtmlEtag = '';

function buildDynamicManifestJsonString(iconVer) {
  const safeVer = (Number.isFinite(Number(iconVer)) && Number(iconVer) > 0) ? Math.floor(Number(iconVer)) : 5;
  const base =
    baseManifestTemplate && typeof baseManifestTemplate === 'object'
      ? { ...baseManifestTemplate }
      : {
          id: '/',
          name: 'شات العرب الاصيل',
          short_name: 'شات العرب الاصيل',
          description: 'شات العرب الاصيل - دردشة عربية كتابية وصوتية مباشرة بجودة عالية.',
          start_url: CANONICAL_SITE_URL,
          scope: CANONICAL_SITE_URL,
          display: 'standalone',
          orientation: 'portrait-primary',
          dir: 'rtl',
          lang: 'ar',
          theme_color: '#0F172A',
          background_color: '#C89216',
          prefer_related_applications: false
        };
  base.id = '/';
  base.name = 'شات العرب الاصيل';
  base.short_name = 'شات العرب الاصيل';
  base.start_url = CANONICAL_SITE_URL;
  base.scope = CANONICAL_SITE_URL;
  // Keep canonical manifest icon URL stable for Google & PWA (sw.js uses Network-First no-cache)
  const stableIconUrl = `${CANONICAL_SITE_URL}api/app-icon.png`;
  base.icons = [
    { src: stableIconUrl, sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: stableIconUrl, sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: stableIconUrl, sizes: '192x192', type: 'image/png', purpose: 'maskable' },
    { src: stableIconUrl, sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ];
  return JSON.stringify(base, null, 2);
}

app.get(['/manifest.json', '/manifest.webmanifest'], (_req, res) => {
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  return res.status(200).send(cachedManifestJsonStr || buildDynamicManifestJsonString(cachedIconVersion));
});

const ASSET_HASH_TARGETS = [
  { url: '/styles.css', file: path.join(__dirname, 'public', 'styles.css') },
  { url: '/media-resizer.js', file: path.join(__dirname, 'public', 'media-resizer.js') },
  { url: '/firebase-client.js', file: path.join(__dirname, 'public', 'firebase-client.js') },
  { url: '/app.js', file: path.join(__dirname, 'public', 'app.js') }
];

function computeFileShortHash(absPath) {
  try {
    const buf = fs.readFileSync(absPath);
    return crypto.createHash('sha1').update(buf).digest('hex').slice(0, 10);
  } catch {
    return String(Date.now().toString(36));
  }
}

const ASSET_HASHES = Object.fromEntries(
  ASSET_HASH_TARGETS.map((item) => [item.url, computeFileShortHash(item.file)])
);
const APP_SCRIPT_CACHE_VERSION = '2027010107';
const ADMIN_PANEL_CACHE_VERSION = '2027010107';
const ADMIN_PANEL_HASH = computeFileShortHash(path.join(__dirname, 'private_admin', 'admin-panel.js'));
const INDEX_HTML_HASH = computeFileShortHash(path.join(__dirname, 'public', 'index.html'));
const ADMIN_HTML_HASH = computeFileShortHash(path.join(__dirname, 'private_admin', 'admin.html'));
const BUILD_ASSET_VERSION = crypto
  .createHash('sha1')
  .update(
    [
      APP_SCRIPT_CACHE_VERSION,
      ADMIN_PANEL_CACHE_VERSION,
      INDEX_HTML_HASH,
      ADMIN_HTML_HASH,
      ADMIN_PANEL_HASH,
      ...Object.values(ASSET_HASHES),
      String(process.env.RENDER_GIT_COMMIT || '')
    ].join(':')
  )
  .digest('hex')
  .slice(0, 12);

function renderVersionedHtmlFile(absPath) {
  let html = fs.readFileSync(absPath, 'utf8');
  for (const item of ASSET_HASH_TARGETS) {
    const escapedUrl = item.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(["'])${escapedUrl}(?:\\?v=[^"']*)?\\1`, 'g');
    const ver = item.url === '/app.js' ? APP_SCRIPT_CACHE_VERSION : ASSET_HASHES[item.url];
    html = html.replace(re, `$1${item.url}?v=${ver}$1`);
  }
  const versionScript = `<script>window.__APP_BUILD_VERSION__=${JSON.stringify(BUILD_ASSET_VERSION)};</script>`;
  if (html.includes('</head>')) {
    html = html.replace('</head>', `    ${versionScript}\n  </head>`);
  } else {
    html = `${versionScript}\n${html}`;
  }
  return Buffer.from(html, 'utf8');
}

const RAW_VERSIONED_INDEX_HTML_STR = renderVersionedHtmlFile(path.join(__dirname, 'public', 'index.html')).toString('utf8');
const CACHED_ADMIN_HTML = Buffer.from(
  renderVersionedHtmlFile(path.join(__dirname, 'private_admin', 'admin.html'))
    .toString('utf8')
    .replace(
      "/admin-panel.js?token=' + encodeURIComponent(token) + '&v=' + encodeURIComponent(window.__APP_BUILD_VERSION__ || '')",
      `/admin-panel.js?token=' + encodeURIComponent(token) + '&v=${ADMIN_PANEL_CACHE_VERSION}`
    ),
  'utf8'
);

function rebuildCachedIconVersionOutputs(iconUpdatedAt) {
  const nextVer = (Number.isFinite(Number(iconUpdatedAt)) && Number(iconUpdatedAt) > 0)
    ? Math.floor(Number(iconUpdatedAt))
    : 5;
  cachedIconVersion = nextVer;
  // Preserve stable URLs in <head> favicons, OG, Twitter, and JSON-LD for Googlebot; only version the in-body auth logo img
  const renderedHtml = RAW_VERSIONED_INDEX_HTML_STR.replace(
    /(id="authSiteLogo"\s+src="\/api\/app-icon\.png)(?:\?v=\d+)?(")/,
    `$1?v=${nextVer}$2`
  );
  cachedIndexHtmlBuf = Buffer.from(renderedHtml, 'utf8');
  try {
    cachedIndexHtmlGzipBuf = zlib.gzipSync(cachedIndexHtmlBuf, { level: 6 });
  } catch {
    cachedIndexHtmlGzipBuf = null;
  }
  cachedIndexHtmlEtag = `"idx-${BUILD_ASSET_VERSION}-i${nextVer}"`;
  cachedManifestJsonStr = buildDynamicManifestJsonString(nextVer);
}

rebuildCachedIconVersionOutputs(5);

function setNoCacheHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

app.use('/api/owner-intro', express.json({ limit: '15mb' }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Canonicalize /index.html -> / via 301 so Googlebot never indexes duplicate homepage URLs
app.get('/index.html', (req, res) => {
  const qIdx = String(req.originalUrl || '').indexOf('?');
  const qs = qIdx >= 0 ? req.originalUrl.slice(qIdx) : '';
  return res.redirect(301, `/${qs}`);
});

app.get('/', (req, res) => {
  const host = String(req.headers.host || '').toLowerCase();
  const proto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim().toLowerCase();
  if (proto === 'http' && host === 'shat-alarab-alasil.onrender.com') {
    return res.redirect(301, `${CANONICAL_SITE_URL.slice(0, -1)}${req.originalUrl || '/'}`);
  }
  res.removeHeader('X-Frame-Options');
  const existingCsp = res.getHeader('Content-Security-Policy');
  if (typeof existingCsp === 'string' && /frame-ancestors/i.test(existingCsp)) {
    const cleanedCsp = existingCsp
      .split(';')
      .map((part) => part.trim())
      .filter((part) => part && !/^frame-ancestors\b/i.test(part))
      .join('; ');
    if (cleanedCsp) res.setHeader('Content-Security-Policy', cleanedCsp);
    else res.removeHeader('Content-Security-Policy');
  }
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('X-Robots-Tag', 'index, follow, max-snippet:-1, max-image-preview:large');
  res.setHeader('Vary', 'Accept-Encoding');
  const wantsGzip =
    Boolean(cachedIndexHtmlGzipBuf) &&
    /\bgzip\b/i.test(String(req.headers['accept-encoding'] || ''));
  const responseEtag = wantsGzip ? `W/${cachedIndexHtmlEtag}` : cachedIndexHtmlEtag;
  res.setHeader('ETag', responseEtag);
  const inm = String(req.headers['if-none-match'] || '').trim();
  if (
    inm &&
    (inm === responseEtag || inm === cachedIndexHtmlEtag || inm === `W/${cachedIndexHtmlEtag}`)
  ) {
    return res.status(304).end();
  }
  if (wantsGzip) {
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', cachedIndexHtmlGzipBuf.length);
    if (req.method === 'HEAD') return res.status(200).end();
    return res.status(200).end(cachedIndexHtmlGzipBuf);
  }
  res.setHeader('Content-Length', cachedIndexHtmlBuf.length);
  if (req.method === 'HEAD') return res.status(200).end();
  return res.status(200).end(cachedIndexHtmlBuf);
});

app.use('/uploads', express.static(UPLOAD_ROOT, { maxAge: '7d' }));
app.use(
  express.static(path.join(__dirname, 'public'), {
    index: false,
    etag: true,
    lastModified: true,
    setHeaders(res, filePath) {
      const normalized = String(filePath || '').replace(/\\/g, '/');
      const base = path.basename(normalized);
      if (base === 'index.html' || base === 'app.js' || base === 'admin-panel.js') {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        return;
      }
      const assetUrl = `/${base}`;
      const expectedHash = ASSET_HASHES[assetUrl];
      const reqVer = String(res.req?.query?.v || '').trim();
      if (expectedHash && reqVer === expectedHash) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return;
      }
      if (/\.(html|js|css|json|webmanifest)$/i.test(base)) {
        setNoCacheHeaders(res);
        return;
      }
      res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
    }
  })
);

// Global async safety wrapper for all Express routes so rejected promises never cause unhandledRejection
for (const method of ['get', 'post', 'put', 'delete', 'patch']) {
  const origMethod = app[method].bind(app);
  app[method] = (pathArg, ...handlers) => {
    if (method === 'get' && handlers.length === 0) return origMethod(pathArg);
    const wrapped = handlers.map((fn) => {
      if (typeof fn !== 'function' || fn.length === 4) return fn;
      return function safeExpressHandler(req, res, next) {
        try {
          const maybePromise = fn.call(this, req, res, next);
          if (maybePromise && typeof maybePromise.catch === 'function') {
            return maybePromise.catch(next);
          }
          return maybePromise;
        } catch (err) {
          return next(err);
        }
      };
    });
    return origMethod(pathArg, ...wrapped);
  };
}

app.get('/healthz', (_req, res) => {
  setNoCacheHeaders(res);
  res.status(200).json({ ok: true, buildVersion: BUILD_ASSET_VERSION });
});
app.get('/api/health', (_req, res) => {
  setNoCacheHeaders(res);
  res.status(200).json({
    ok: true,
    buildVersion: BUILD_ASSET_VERSION,
    ready: dbReady,
    nextInitRetryAt: dbNextInitRetryAt,
    storage: db.getStorageStatus()
  });
});

function isSafeExternalIconUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = String(parsed.hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
    if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return false;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.|::1$|fc|fd|fe80:)/i.test(host)) return false;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function convertImageBufferToPngIfPossible(rawBuf) {
  return new Promise((resolve) => {
    const chk = inspectBinaryMagic(rawBuf, 'image');
    if (!chk.ok) return resolve(null);
    if (chk.mime === 'image/png') {
      return resolve({ buf: rawBuf, mime: 'image/png' });
    }
    try {
      const child = spawn('convert', ['-[0]', '-auto-orient', 'png:-'], { stdio: ['pipe', 'pipe', 'ignore'] });
      const outChunks = [];
      let totalBytes = 0;
      let settled = false;
      const finish = (resObj) => {
        if (settled) return;
        settled = true;
        clearTimeout(killTimer);
        resolve(resObj);
      };
      const killTimer = setTimeout(() => {
        try { child.kill('SIGKILL'); } catch {}
        finish({ buf: rawBuf, mime: chk.mime });
      }, 3000);
      child.stdout.on('data', (chunk) => {
        totalBytes += chunk.length;
        if (totalBytes <= 8 * 1024 * 1024) {
          outChunks.push(chunk);
        } else {
          try { child.kill('SIGKILL'); } catch {}
          finish({ buf: rawBuf, mime: chk.mime });
        }
      });
      child.on('error', () => finish({ buf: rawBuf, mime: chk.mime }));
      child.on('close', (code) => {
        if (code === 0 && outChunks.length > 0) {
          const outBuf = Buffer.concat(outChunks);
          if (
            outBuf.length >= 8 &&
            outBuf[0] === 0x89 && outBuf[1] === 0x50 && outBuf[2] === 0x4e && outBuf[3] === 0x47
          ) {
            return finish({ buf: outBuf, mime: 'image/png' });
          }
        }
        return finish({ buf: rawBuf, mime: chk.mime });
      });
      child.stdin.on('error', () => {});
      child.stdin.end(rawBuf);
    } catch {
      return resolve({ buf: rawBuf, mime: chk.mime });
    }
  });
}

let dynamicAppIconCache = { sourceKey: '', buf: null, mime: 'image/png', etag: '', expiresAt: 0 };
app.get('/api/app-icon.png', async (req, res) => {
  const sendFallbackIcon = async () => {
    try {
      const fallbackPath = path.join(__dirname, 'public', 'icon-192.png');
      const fbBuf = await fs.promises.readFile(fallbackPath);
      const fbEtag = `"fb-${crypto.createHash('sha1').update(fbBuf).digest('hex').slice(0, 12)}"`;
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      res.setHeader('ETag', fbEtag);
      if (req.headers['if-none-match'] === fbEtag) return res.status(304).end();
      return res.status(200).send(fbBuf);
    } catch {
      return res.status(404).end();
    }
  };

  try {
    const rawLogo = String(db.getSiteSettings()?.site_logo || '').trim();
    if (!rawLogo) {
      return await sendFallbackIcon();
    }

    const nowMs = Date.now();
    if (
      dynamicAppIconCache.buf &&
      dynamicAppIconCache.sourceKey === rawLogo &&
      nowMs < dynamicAppIconCache.expiresAt
    ) {
      res.setHeader('Content-Type', dynamicAppIconCache.mime || 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
      res.setHeader('ETag', dynamicAppIconCache.etag);
      if (req.headers['if-none-match'] === dynamicAppIconCache.etag) return res.status(304).end();
      return res.status(200).send(dynamicAppIconCache.buf);
    }

    let rawBuf = null;
    if (rawLogo.startsWith('data:image/')) {
      const m = rawLogo.match(/^data:image\/[a-z0-9.+-]+;base64,([A-Za-z0-9+/=]+)$/i);
      if (m && m[1]) {
        rawBuf = Buffer.from(m[1], 'base64');
      }
    } else if (rawLogo.startsWith('/api/profile-media/')) {
      const mediaId = rawLogo.replace('/api/profile-media/', '').split('?')[0].replace(/[^a-zA-Z0-9_.-]/g, '');
      if (mediaId) {
        const media = await db.getProfileMedia(mediaId);
        if (media && media.dataBase64) {
          rawBuf = Buffer.from(String(media.dataBase64), 'base64');
        }
      }
    } else if (rawLogo.startsWith('/uploads/')) {
      const rel = rawLogo.split('?')[0].slice('/uploads/'.length);
      const abs = path.resolve(UPLOAD_ROOT, rel);
      if (abs.startsWith(UPLOAD_ROOT + path.sep)) {
        rawBuf = await fs.promises.readFile(abs).catch(() => null);
      }
    } else if (rawLogo.startsWith('/')) {
      const publicRoot = path.resolve(__dirname, 'public');
      const rel = rawLogo.split('?')[0].replace(/^\/+/, '');
      const abs = path.resolve(publicRoot, rel);
      if (abs.startsWith(publicRoot + path.sep)) {
        rawBuf = await fs.promises.readFile(abs).catch(() => null);
      }
    } else if (isSafeExternalIconUrl(rawLogo)) {
      const resp = await fetch(rawLogo, {
        signal: AbortSignal.timeout(4500),
        redirect: 'follow',
        headers: { Accept: 'image/*' }
      });
      if (resp.ok) {
        const cLen = Number(resp.headers.get('content-length') || 0);
        if (!cLen || cLen <= 6 * 1024 * 1024) {
          const ab = await resp.arrayBuffer();
          if (ab.byteLength > 0 && ab.byteLength <= 6 * 1024 * 1024) {
            rawBuf = Buffer.from(ab);
          }
        }
      }
    }

    if (!rawBuf || rawBuf.length === 0) {
      return await sendFallbackIcon();
    }

    const converted = await convertImageBufferToPngIfPossible(rawBuf);
    if (!converted || !converted.buf) {
      return await sendFallbackIcon();
    }

    const etag = `"ai-${crypto.createHash('sha1').update(converted.buf).digest('hex').slice(0, 12)}"`;
    const isRemoteHttp = /^https?:\/\//i.test(rawLogo);
    dynamicAppIconCache = {
      sourceKey: rawLogo,
      buf: converted.buf,
      mime: converted.mime || 'image/png',
      etag,
      expiresAt: nowMs + (isRemoteHttp ? 5 * 60 * 1000 : 15 * 60 * 1000)
    };

    res.setHeader('Content-Type', dynamicAppIconCache.mime || 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=300, must-revalidate');
    res.setHeader('ETag', etag);
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    return res.status(200).send(converted.buf);
  } catch {
    return await sendFallbackIcon();
  }
});

// Serve /favicon.ico directly with 200 OK (no 404 when Googlebot/browsers request it automatically)
app.get('/favicon.ico', async (req, res) => {
  try {
    if (dynamicAppIconCache.buf) {
      res.setHeader('Content-Type', dynamicAppIconCache.mime || 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
      res.setHeader('ETag', dynamicAppIconCache.etag);
      if (req.headers['if-none-match'] === dynamicAppIconCache.etag) return res.status(304).end();
      return res.status(200).send(dynamicAppIconCache.buf);
    }
    const fallbackPath = path.join(__dirname, 'public', 'icon-192.png');
    const fbBuf = await fs.promises.readFile(fallbackPath);
    const fbEtag = `"fb-${crypto.createHash('sha1').update(fbBuf).digest('hex').slice(0, 12)}"`;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=86400, must-revalidate');
    res.setHeader('ETag', fbEtag);
    if (req.headers['if-none-match'] === fbEtag) return res.status(304).end();
    return res.status(200).send(fbBuf);
  } catch {
    return res.status(404).end();
  }
});

app.get('/api/version', (_req, res) => {
  setNoCacheHeaders(res);
  res.json({ ok: true, version: BUILD_ASSET_VERSION, assets: ASSET_HASHES });
});

let dbReady = false;
let dbFirestoreHydrated = false;
let dbInitPromise = null;
let dbInitRetryTimer = null;
let dbInitRetryAttempts = 0;
let dbNextInitRetryAt = null;
let backgroundLoopsStarted = false;
async function waitForDbReady(maxWaitMs = 8000) {
  if (dbReady) return true;
  if (!dbInitPromise) return false;
  try {
    await Promise.race([
      dbInitPromise.catch(() => null),
      new Promise((resolve) => {
        const t = setTimeout(resolve, maxWaitMs);
        if (typeof t.unref === 'function') t.unref();
      })
    ]);
  } catch {
    // ignore
  }
  return dbReady;
}

app.use('/api', (req, _res, next) => {
  if (dbReady || req.path === '/health' || req.path === '/version' || req.path === '/app-icon.png') {
    return next();
  }
  const waitMs = (req.path === '/settings/public' || req.path === '/ban-status') ? 1200 : 8000;
  return waitForDbReady(waitMs)
    .then(() => next())
    .catch(() => next());
});

function getClientIp(reqOrSocket) {
  const headers = reqOrSocket.headers || reqOrSocket.handshake?.headers || {};
  const xff = headers['x-forwarded-for'];
  if (xff) return String(xff).split(',')[0].trim();
  const raw =
    reqOrSocket.ip ||
    reqOrSocket.handshake?.address ||
    reqOrSocket.socket?.remoteAddress ||
    '';
  return String(raw).replace(/^::ffff:/, '');
}

function getClientCountry(reqOrSocket) {
  const headers = reqOrSocket.headers || reqOrSocket.handshake?.headers || {};
  const raw =
    headers['cf-ipcountry'] ||
    headers['x-appengine-country'] ||
    headers['x-country-code'] ||
    headers['x-vercel-ip-country'] ||
    '';
  const code = String(raw || '').trim().toUpperCase().slice(0, 8);
  if (!code || code === 'XX' || code === 'T1') return '';
  return code;
}

function getClientTelemetry(reqOrSocket) {
  const headers = reqOrSocket.headers || reqOrSocket.handshake?.headers || {};
  const ip = getClientIp(reqOrSocket);
  const country = getClientCountry(reqOrSocket);
  const userAgent = String(headers['user-agent'] || '').trim().slice(0, 200);
  const deviceId = String(
    headers['x-device-id'] ||
      reqOrSocket.body?.deviceId ||
      reqOrSocket.handshake?.auth?.deviceId ||
      ''
  )
    .trim()
    .slice(0, 128);
  const fingerprint = String(
    headers['x-client-fingerprint'] ||
      reqOrSocket.body?.fingerprint ||
      reqOrSocket.handshake?.auth?.fingerprint ||
      ''
  )
    .trim()
    .slice(0, 128);
  return { ip, deviceId, fingerprint, userAgent, country };
}

// ==========================================
// TOKEN SIGNING & PERSISTENT SESSION HELPERS
// ==========================================
const SESSION_TTL_MS = 365 * 24 * 60 * 60 * 1000;

function signToken(payloadObj) {
  const now = Date.now();
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ ...payloadObj, iat: now, exp: payloadObj.exp || now + SESSION_TTL_MS })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, payload, sig] = parts;
  const expected = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(`${header}.${payload}`)
    .digest('base64url');
  if (sig !== expected) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (parsed && parsed.exp && Number(parsed.exp) <= Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

function issuePersistentSessionToken({ user = null, isGuest = false, guestKey = '', guestName = '', telemetry = {} } = {}) {
  const sid = crypto.randomBytes(16).toString('hex');
  if (isGuest) {
    db.createUserSession({
      sessionId: sid,
      userId: null,
      userKey: guestKey,
      email: '',
      role: 'guest',
      isGuest: true,
      name: guestName || 'زائر',
      deviceId: telemetry.deviceId || '',
      fingerprint: telemetry.fingerprint || '',
      ipAddress: telemetry.ip || '',
      userAgent: telemetry.userAgent || '',
      ttlMs: SESSION_TTL_MS
    });
    return signToken({ sid, key: guestKey, name: guestName || 'زائر', isGuest: true });
  }
  const uid = Number(user?.userId || user?.id);
  const email = String(user?.email || '').trim().toLowerCase();
  db.createUserSession({
    sessionId: sid,
    userId: uid,
    userKey: `user:${uid}`,
    email,
    role: user?.role || 'member',
    isGuest: false,
    name: user?.name || user?.username || '',
    deviceId: telemetry.deviceId || '',
    fingerprint: telemetry.fingerprint || '',
    ipAddress: telemetry.ip || '',
    userAgent: telemetry.userAgent || '',
    ttlMs: SESSION_TTL_MS
  });
  return signToken({ sid, userId: uid, email, isGuest: false });
}

function extractSessionIdFromToken(token) {
  const p = verifyToken(token);
  return p && p.sid ? String(p.sid) : '';
}

function validateAndTouchSession(payload, { role = '', telemetry = {}, userRow = null } = {}) {
  if (!payload) return false;
  if (!payload.sid) return true; // Backward compatibility for pre-existing valid HMAC tokens
  const existing = db.getUserSession(payload.sid);
  if (existing) {
    if (existing.revoked) return false;
    if (existing.expires_at && existing.expires_at <= Date.now()) return false;
    db.touchUserSession(payload.sid, {
      role: role || existing.role,
      ipAddress: telemetry.ip || '',
      deviceId: telemetry.deviceId || '',
      fingerprint: telemetry.fingerprint || '',
      ttlMs: SESSION_TTL_MS
    });
    return true;
  }
  // If HMAC token is valid and user exists, ensure session record is recovered in Firebase
  db.createUserSession({
    sessionId: payload.sid,
    userId: payload.isGuest ? null : Number(payload.userId),
    userKey: payload.isGuest ? payload.key : `user:${payload.userId}`,
    email: userRow?.email || '',
    role: role || userRow?.role || (payload.isGuest ? 'guest' : 'member'),
    isGuest: Boolean(payload.isGuest),
    name: payload.name || userRow?.username || '',
    deviceId: telemetry.deviceId || '',
    fingerprint: telemetry.fingerprint || '',
    ipAddress: telemetry.ip || '',
    userAgent: telemetry.userAgent || '',
    ttlMs: SESSION_TTL_MS
  });
  return true;
}

function canDo(role, permName) {
  return db.hasPermission(role, permName);
}

const rubyFracCarryByUser = new Map();

function canPassSettingThreshold(userOrEntry, settingKey, fallbackRankKey = 'member') {
  if (!userOrEntry) return false;
  if (userOrEntry.role === 'site_owner' || db.isSupremeOwnerEmail(userOrEntry.email)) return true;
  const settings = db.getSiteSettings();
  const minKey = String(settings[settingKey] || fallbackRankKey || 'member');
  if (minKey === 'disabled' || minKey === 'owner_only') return false;
  if (minKey === 'guest') return true;
  if (userOrEntry.isGuest || userOrEntry.role === 'guest') return false;
  const userPower = db.getRankPower(userOrEntry.role);
  const reqPower = db.getRankPower(minKey);
  return userPower >= reqPower;
}

function canUserUploadAnimatedGif(userOrEntry) {
  if (!userOrEntry) return false;
  if (userOrEntry.role === 'site_owner' || db.isSupremeOwnerEmail(userOrEntry.email)) return true;
  if (userOrEntry.isGuest || userOrEntry.role === 'guest') return false;
  const ranks = db.getAllRanks();
  const topNonOwnerRanks = ranks
    .filter((r) => r && r.key !== 'site_owner' && r.key !== 'guest')
    .sort((a, b) => Number(b.power || 0) - Number(a.power || 0))
    .slice(0, 2);
  if (topNonOwnerRanks.some((r) => r.key === userOrEntry.role)) return true;
  const minTopPower = topNonOwnerRanks.length >= 2
    ? Number(topNonOwnerRanks[1].power || 13)
    : 13;
  return db.getRankPower(userOrEntry.role) >= minTopPower;
}

async function isUploadedGifFile(file) {
  if (!file) return false;
  if (String(file.mimetype || '').toLowerCase() === 'image/gif') return true;
  if (/\.gif$/i.test(file.originalname || '') || /\.gif$/i.test(file.filename || '')) return true;
  if (!file.path) return false;
  try {
    const fd = await fs.promises.open(file.path, 'r');
    try {
      const header = Buffer.alloc(6);
      const { bytesRead } = await fd.read(header, 0, 6, 0);
      if (bytesRead === 6) {
        const sig = header.toString('ascii');
        if (sig === 'GIF87a' || sig === 'GIF89a') return true;
      }
    } finally {
      await fd.close();
    }
  } catch {
    // ignore read error
  }
  return false;
}

function computeRubyGainWithMultiplier(userId, role, baseRuby = 1) {
  const mult = db.getRubyMultiplierForRole(role);
  const prevCarry = rubyFracCarryByUser.get(userId) || 0;
  const exact = baseRuby * mult + prevCarry;
  const whole = Math.floor(exact + 1e-6);
  rubyFracCarryByUser.set(userId, Math.max(0, exact - whole));
  return Math.max(0, whole);
}

function getEffectiveFramesCatalog() {
  const overrides = db.getSiteSettings().frame_price_overrides || {};
  const builtIn = SHOP_FRAMES.map((f) => {
    const hasOverride = Object.prototype.hasOwnProperty.call(overrides, f.id);
    const price = f.id === 'none' || f.ownerOnly ? f.price : hasOverride ? Math.max(0, Number(overrides[f.id]) || 0) : f.price;
    return {
      ...f,
      price,
      durationType: 'permanent',
      isCustom: false,
      imageUrl: ''
    };
  });
  const custom = db.getAllCustomFrames().map((cf) => ({
    ...cf,
    isCustom: true,
    tier: 'ruby',
    preview: '#38bdf8'
  }));
  return [...builtIn, ...custom];
}

function getPurchasableRanksCatalog() {
  const s = db.getSiteSettings();
  const royalMemRank = db.getRankByKey('royal_member');
  const vipRank = db.getRankByKey('royal_vip');
  const premRank = db.getRankByKey('premium');
  const royalMemMult = Number(s.royal_member_ruby_multiplier || 1.2);
  const vipMult = Number(s.vip_ruby_multiplier || 1.5);
  const premMult = Number(s.premium_ruby_multiplier || 2);
  return [
    {
      key: 'royal_member',
      label: royalMemRank?.label || 'عضو ملكي',
      icon: royalMemRank?.icon || '💠',
      color: royalMemRank?.bg_color || '#6366f1',
      power: Number(royalMemRank?.power || 6),
      price: Math.max(0, Number(s.rank_price_royal_member ?? 300)),
      multiplier: royalMemMult,
      rubyMultiplier: royalMemMult,
      benefits: `مضاعف ربح الروبي ×${royalMemMult} + إطار تاج الملوك هدية`,
      perks: [
        `مضاعف ربح الروبي ×${royalMemMult}`,
        'إطار تاج الملوك هدية فورية مع الترقية',
        'شارة عضو ملكي المميزة في قائمة الأعضاء والغرف'
      ]
    },
    {
      key: 'royal_vip',
      label: vipRank?.label || 'VIP',
      icon: vipRank?.icon || '🏆',
      color: vipRank?.bg_color || '#eab308',
      power: Number(vipRank?.power || 7),
      price: Math.max(0, Number(s.rank_price_royal_vip ?? 800)),
      multiplier: vipMult,
      rubyMultiplier: vipMult,
      benefits: `مضاعف ربح الروبي ×${vipMult} + بطاقة دخول سينمائية`,
      perks: [
        `مضاعف ربح الروبي ×${vipMult}`,
        'بطاقة دخول سينمائية فاخرة عند دخول الغرف'
      ]
    },
    {
      key: 'premium',
      label: premRank?.label || 'بريميوم',
      icon: premRank?.icon || '💎',
      color: premRank?.bg_color || '#7c3aed',
      power: Number(premRank?.power || 8),
      price: Math.max(0, Number(s.rank_price_premium ?? 1500)),
      multiplier: premMult,
      rubyMultiplier: premMult,
      benefits: `مضاعف ربح الروبي ×${premMult} + حصانة ووسائل خاصة متقدمة + إطار الألماس`,
      perks: [
        `مضاعف ربح الروبي ×${premMult}`,
        'إطار الألماس اللامع هدية مع الترقية',
        'مزايا وصلاحيات بريميوم الفاخرة داخل الغرف'
      ]
    }
  ];
}

function isUserStealth(userOrEntry) {
  if (!userOrEntry) return false;
  const role = userOrEntry.role;
  const email = userOrEntry.email || '';
  if (role !== 'site_owner' && !db.isSupremeOwnerEmail(email) && !canDo(role, 'stealth')) return false;
  return Boolean(userOrEntry.isStealth || userOrEntry.isHidden || userOrEntry.is_stealth);
}

function isViewerSupremeOwner(viewer) {
  if (!viewer) return false;
  return (
    viewer.role === 'site_owner' ||
    Boolean(viewer.isSupremeOwner) ||
    db.isSupremeOwnerEmail(viewer.email)
  );
}

function mapUserRow(u) {
  if (!u) return null;
  const rank = db.getRankByKey(u.role);
  const effectiveName = db.getEffectiveName(u);
  const stealth = isUserStealth(u);
  const ratingCount = Number(u.rating_count) || 0;
  const ratingSum = Number(u.rating_sum) || 0;
  const ratingAvg = ratingCount > 0 ? Number((ratingSum / ratingCount).toFixed(1)) : 5.0;
  const { ownedFrames, ownedFramesMeta, activeFrame } = db.getValidOwnedFramesData(u);
  return {
    key: `user:${u.id}`,
    userId: u.id,
    isGuest: false,
    username: u.username,
    displayName: u.display_name || u.username,
    name: effectiveName,
    email: u.email,
    role: u.role,
    isSupremeOwner: db.isSupremeOwnerEmail(u.email),
    rank,
    level: Number(rank?.power || 2),
    chatLevel: typeof getUserChatLevelValue === 'function' ? (getUserChatLevelValue(`user:${u.id}`) || 1) : Math.max(1, Number(u.chat_level) || 1),
    levelClicks: typeof getUserChatLevelState === 'function' ? (getUserChatLevelState(u.id)?.clicks || 0) : Math.max(0, Number(u.level_clicks) || 0),
    nameColor: u.name_bg_color ? u.name_color || '#0f172a' : ensureDarkReadableColor(u.name_color, '#0f172a'),
    textColor: ensureDarkReadableColor(u.text_color, '#0f172a'),
    hasCustomMsgColor: (() => {
      if (u.custom_msg_text_color !== undefined) return Boolean(u.custom_msg_text_color);
      const rawC = String(u.text_color || '').trim().toLowerCase();
      return Boolean(rawC && !['#e2e8f0', '#0f172a', '#ffffff', '#f8fafc'].includes(rawC));
    })(),
    hasCustomMsgFont: u.custom_msg_font_family !== undefined ? Boolean(u.custom_msg_font_family) : (normalizeProfileFont(u.font_family) !== 'Cairo'),
    hasCustomMsgStyle: u.custom_msg_font_style !== undefined ? Boolean(u.custom_msg_font_style) : (normalizeFontStyle(u.font_style) !== 'Normal'),
    hasCustomMsgSize: u.custom_msg_font_size !== undefined ? Boolean(u.custom_msg_font_size) : (Number(u.font_size || 14) !== 14),
    nameBgColor: u.name_bg_color || '',
    neonColor: u.neon_color || '',
    fontFamily: normalizeProfileFont(u.font_family),
    fontStyle: normalizeFontStyle(u.font_style),
    nameFontStyle: normalizeFontStyle(u.name_font_style || u.font_style),
    fontSize: Math.max(13, Math.min(18, Number(u.font_size) || 14)),
    nameFontSize: Math.max(13, Math.min(18, Number(u.name_font_size) || 14)),
    nameStyleMode: ['solid', 'gradient', 'glow'].includes(String(u.name_style_mode)) ? String(u.name_style_mode) : 'solid',
    nameGradient: u.name_gradient || 'gold_royal',
    avatarUrl: u.avatar_url || '',
    coverUrl: u.cover_url || '',
    avatarFrame: activeFrame || 'none',
    ownedFrames,
    ownedFramesMeta,
    nameplateStyle: u.nameplate_style || 'default',
    nameShine: u.name_shine || 'none',
    nameAnim: normalizeNameAnim(u.name_anim),
    nameAnimSpeed: normalizeNameAnimSpeed(u.name_anim_speed),
    profileBgEffect: u.profile_bg_effect || 'none',
    vipWings: Boolean(u.vip_wings),
    profileMusic: u.profile_music || '',
    bio: u.bio || '',
    statusText: u.status_text || '',
    age: u.age || '',
    gender: u.gender || '',
    country: u.country || '',
    language: u.language || 'العربية',
    allowCalls: u.allow_calls !== 0,
    allowPm: u.allow_pm !== 0,
    visitorsCount: Number(u.visitors_count) || 0,
    likesCount: Number(u.likes_count) || 0,
    likedBy: Array.isArray(u.liked_by) ? u.liked_by : [],
    ratingSum,
    ratingCount,
    ratingAvg,
    coins: Number(u.coins) || 0,
    ruby: Number(u.coins) || 0,
    vipFamily: u.vip_family || '',
    isStealth: stealth,
    isHidden: stealth,
    isGhosted: Boolean(u.is_ghosted),
    isShadowMuted: Boolean(u.is_shadow_muted),
    isFrozen: Boolean(u.is_frozen),
    lastLuckyBoxAt: Number(u.last_lucky_box_at) || 0,
    invitesCount: Number(u.invites_count) || 0,
    activityPoints: Number(u.activity_points) || 0,
    quizPoints: Number(u.quiz_points) || 0,
    giftsReceived: Number(u.gifts_received) || 0,
    giftsSent: Number(u.gifts_sent) || 0,
    customFields: u.custom_fields && typeof u.custom_fields === 'object' ? u.custom_fields : {},
    lastSeenMs: Number(u.last_seen_ms) || 0,
    lastSeenAt: u.last_seen_at || u.created_at || '',
    lastSeenNewsId: Math.max(0, Number(u.last_seen_news_id) || 0),
    lastSeenWallId: Math.max(0, Number(u.last_seen_wall_id) || 0),
    createdAt: u.created_at || ''
  };
}

function mapGuestRow(g, fallbackKey = '', fallbackName = 'زائر') {
  const key = g?.key || fallbackKey;
  const name = g?.name || fallbackName || 'زائر';
  const guestRank = db.getRankByKey('guest');
  return {
    key,
    userId: null,
    isGuest: true,
    name,
    displayName: g?.display_name || name,
    username: g?.username || name,
    role: 'guest',
    rank: guestRank,
    level: Number(guestRank?.power || 1),
    chatLevel: 1,
    levelClicks: 0,
    nameColor: ensureDarkReadableColor(g?.name_color, '#0f172a'),
    textColor: ensureDarkReadableColor(g?.text_color, '#0f172a'),
    hasCustomMsgColor: false,
    hasCustomMsgFont: false,
    hasCustomMsgStyle: false,
    hasCustomMsgSize: false,
    nameBgColor: g?.name_bg_color || '',
    neonColor: g?.neon_color || '',
    fontFamily: normalizeProfileFont(g?.font_family),
    fontStyle: normalizeFontStyle(g?.font_style),
    nameFontStyle: normalizeFontStyle(g?.name_font_style || g?.font_style),
    fontSize: Math.max(13, Math.min(18, Number(g?.font_size) || 14)),
    nameFontSize: Math.max(13, Math.min(18, Number(g?.name_font_size) || 14)),
    nameStyleMode: ['solid', 'gradient', 'glow'].includes(String(g?.name_style_mode)) ? String(g.name_style_mode) : 'solid',
    nameGradient: g?.name_gradient || 'gold_royal',
    avatarUrl: g?.avatar_url || '',
    coverUrl: g?.cover_url || '',
    avatarFrame: g?.avatar_frame || 'none',
    nameplateStyle: g?.nameplate_style || 'default',
    nameShine: g?.name_shine || 'none',
    nameAnim: normalizeNameAnim(g?.name_anim),
    nameAnimSpeed: normalizeNameAnimSpeed(g?.name_anim_speed),
    profileBgEffect: 'none',
    vipWings: Boolean(g?.vip_wings),
    profileMusic: '',
    bio: g?.bio || '',
    country: g?.country || '',
    coins: 0,
    vipFamily: '',
    isStealth: false,
    visitorsCount: 0,
    likesCount: 0,
    activityPoints: 0,
    giftsReceived: 0,
    giftsSent: 0
  };
}

function resolveAuthUserFromToken(token, telemetry = {}, outMeta = null) {
  const cleanToken = String(token || '').trim();
  const payload = verifyToken(cleanToken);
  if (!payload) return null;

  const { ip, deviceId, fingerprint } = telemetry;

  if (payload.isGuest) {
    const ban = db.isTargetBanned({ targetKey: payload.key, ipAddress: ip, deviceId, fingerprint });
    if (ban) {
      return { banned: true };
    }
    if (!validateAndTouchSession(payload, { role: 'guest', telemetry })) return null;
    const saved = db.findGuestByKey(payload.key);
    const guestObj = saved || db.upsertGuest({ key: payload.key, name: payload.name || 'زائر' });
    if (outMeta) {
      outMeta.payload = payload;
      outMeta.rawToken = cleanToken;
    }
    return mapGuestRow(guestObj, payload.key, payload.name || 'زائر');
  }

  if (payload.userId) {
    const row = db.findUserById(payload.userId);
    if (!row) return null;
    if (db.isSupremeOwnerEmail(row.email)) {
      db.ensureSupremeOwnerAccount(row.id);
    }
    const freshRow = db.findUserById(row.id);
    if (!freshRow) return null;
    if (!db.isSupremeOwnerEmail(freshRow.email) && freshRow.role !== 'site_owner') {
      const ban = db.isTargetBanned({
        targetKey: `user:${freshRow.id}`,
        email: freshRow.email,
        ipAddress: ip,
        deviceId,
        fingerprint
      });
      if (ban || freshRow.isBanned === true || freshRow.is_banned === 1) {
        return { banned: true };
      }
    }
    if (!validateAndTouchSession(payload, { role: freshRow.role, telemetry, userRow: freshRow })) {
      return null;
    }
    if (outMeta) {
      outMeta.payload = payload;
      outMeta.rawToken = cleanToken;
    }
    return mapUserRow(freshRow);
  }
  return null;
}

function resolveAuthFromRequest(req, tokenOverride = '') {
  const auth = String(req.headers.authorization || '');
  const token = tokenOverride || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : '');
  const telemetry = getClientTelemetry(req);
  const meta = {};
  const user = resolveAuthUserFromToken(token, telemetry, meta);
  if (user && !user.banned && meta.payload) {
    req._authTokenPayload = meta.payload;
    req._authRawToken = meta.rawToken;
  }
  return user;
}

async function resolveAuthUserFromTokenAsync(token, telemetry = {}, outMeta = null, { forceFreshDb = false } = {}) {
  const cleanToken = String(token || '').trim();
  const payload = verifyToken(cleanToken);
  if (!payload) return null;
  if (payload.sid) {
    await db.ensureSessionLoadedById(payload.sid);
  }
  if (!payload.isGuest && payload.userId) {
    let row = forceFreshDb
      ? await db.refreshUserFromDb(payload.userId)
      : await db.ensureUserLoadedById(payload.userId);
    if (!row && payload.email) {
      row = await db.ensureUserLoadedByEmail(payload.email);
    }
    if (!row) return null;
  }
  return resolveAuthUserFromToken(cleanToken, telemetry, outMeta);
}

async function resolveAuthFromRequestAsync(req, tokenOverride = '', { forceFreshDb = false } = {}) {
  if (!forceFreshDb) {
    const syncUser = resolveAuthFromRequest(req, tokenOverride);
    if (syncUser) return syncUser;
  }

  const auth = String(req.headers.authorization || '');
  const token = tokenOverride || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : '');
  const payload = verifyToken(token);
  if (!payload) return null;

  const telemetry = getClientTelemetry(req);
  const meta = {};
  const recovered = await resolveAuthUserFromTokenAsync(token, telemetry, meta, { forceFreshDb });
  if (recovered && !recovered.banned) {
    req._authTokenPayload = meta.payload || payload;
    req._authRawToken = meta.rawToken || token;
  }
  return recovered;
}

async function refreshReqAuthUserFromDb(req) {
  const fresh = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: true });
  if (fresh && !fresh.banned) {
    req.authUser = fresh;
  }
  return fresh;
}

async function requireAuth(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req);
    if (!u) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
    if (u.banned) {
      return res.status(403).json({
        error: 'تم حظرك من الشات',
        banned: true
      });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireRegistered(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req);
    if (!u) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
    if (u.banned) {
      return res.status(403).json({
        error: 'تم حظرك من الشات',
        banned: true
      });
    }
    if (u.isGuest) return res.status(401).json({ error: 'هذه الميزة متاحة للأعضاء المسجلين فقط.' });
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

function hasSiteOwnerAccess(u) {
  return Boolean(
    u &&
      !u.isGuest &&
      !u.banned &&
      (u.role === 'site_owner' || db.isSupremeOwnerEmail(u.email))
  );
}

async function requirePanelAccess(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).json({ error: 'لوحة التحكم الشاملة مخصصة لصاحب الموقع (المستوى 15) فقط.' });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requirePanelAccessForScript(req, res, next) {
  try {
    const qToken = typeof req.query?.token === 'string' ? req.query.token.trim() : '';
    const u = await resolveAuthFromRequestAsync(req, qToken, { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).type('application/javascript; charset=utf-8').send('/* 403 Forbidden: Site Owner Access Required */\n');
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireAdsAccess(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).json({ error: 'إدارة الإعلانات مخصصة لصاحب الموقع فقط.' });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireBotAccess(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).json({ error: 'إدارة البوت مخصصة لصاحب الموقع فقط.' });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

app.use('/private_admin', (_req, res) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return res.status(403).type('text/plain; charset=utf-8').send('Forbidden');
});

app.get('/admin', (_req, res) => {
  setNoCacheHeaders(res);
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.status(200).send(CACHED_ADMIN_HTML);
});

app.get('/admin-panel.js', requirePanelAccessForScript, (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  return res.sendFile(path.join(__dirname, 'private_admin', 'admin-panel.js'));
});

async function requireOwner(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).json({ error: 'هذه الصلاحية مخصصة لصاحب الموقع فقط.' });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

async function requireBankAccess(req, res, next) {
  try {
    const u = await resolveAuthFromRequestAsync(req, '', { forceFreshDb: false });
    if (!hasSiteOwnerAccess(u)) {
      return res.status(403).json({ error: 'بنك المالك مخصص لصاحب الموقع فقط.' });
    }
    req.authUser = u;
    return next();
  } catch (err) {
    return next(err);
  }
}

// ==========================================
// MULTER UPLOADS (STRICT MIME + MAGIC-BYTE VALIDATION)
// ==========================================
const MIME_TO_EXT = {
  'image/gif': '.gif',
  'image/webp': '.webp',
  'image/png': '.png',
  'image/apng': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'audio/webm': '.webm',
  'audio/ogg': '.ogg',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/mp4': '.m4a',
  'audio/m4a': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/mp4a-latm': '.m4a',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/wave': '.wav',
  'audio/vnd.wave': '.wav',
  'audio/aac': '.aac',
  'audio/x-aac': '.aac',
  'audio/flac': '.flac',
  'audio/x-flac': '.flac'
};

const ALLOWED_IMAGE_MIMES = new Set(['image/gif', 'image/webp', 'image/png', 'image/x-png', 'image/apng', 'image/jpeg', 'image/jpg', 'image/pjpeg']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/mp4a-latm',
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/vnd.wave',
  'audio/aac',
  'audio/mpeg3',
  'audio/x-mpeg-3',
  'audio/opus',
  'audio/x-aac',
  'audio/flac',
  'audio/x-flac'
]);

async function validateUploadedFileBinary(file, expectedKind = 'image') {
  if (!file || !file.path) return { ok: false, error: 'لم يتم استلام الملف.' };
  try {
    const stat = await fs.promises.stat(file.path);
    if (!stat || stat.size <= 0) {
      fs.promises.unlink(file.path).catch(() => {});
      return { ok: false, error: 'الملف المرفوع فارغ.' };
    }
    const readLen = Math.min(stat.size, 524288);
    const fd = await fs.promises.open(file.path, 'r');
    const buf = Buffer.alloc(readLen);
    try {
      await fd.read(buf, 0, readLen, 0);
    } finally {
      await fd.close();
    }
    const check = inspectBinaryMagic(buf, expectedKind);
    if (!check.ok) {
      fs.promises.unlink(file.path).catch(() => {});
      return { ok: false, error: check.error };
    }
    return check;
  } catch {
    if (file.path) fs.promises.unlink(file.path).catch(() => {});
    return { ok: false, error: 'تعذر فحص الملف المرفوع.' };
  }
}

function makeUploader(subdir, allowedPrefix, maxBytes = 15 * 1024 * 1024) {
  const allowedSet = allowedPrefix === 'audio/' ? ALLOWED_AUDIO_MIMES : ALLOWED_IMAGE_MIMES;
  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
      const targetDir = path.join(UPLOAD_ROOT, subdir);
      try {
        fs.mkdirSync(targetDir, { recursive: true });
        cb(null, targetDir);
      } catch (err) {
        cb(err);
      }
    },
    filename: (_req, file, cb) => {
      const mime = String(file.mimetype || '').toLowerCase().split(';')[0].trim();
      const ext = MIME_TO_EXT[mime] || (allowedPrefix === 'audio/' ? '.mp3' : '.jpg');
      cb(null, `${Date.now()}_${crypto.randomBytes(6).toString('hex')}${ext}`);
    }
  });
  return multer({
    storage,
    limits: { fileSize: maxBytes },
    fileFilter: (_req, file, cb) => {
      const mime = String(file.mimetype || '').toLowerCase().split(';')[0].trim();
      const origName = String(file.originalname || '').trim();
      if (FORBIDDEN_UPLOAD_EXT_RE.test(origName)) {
        return cb(new Error('امتداد الملف غير مسموح أو محظور أمنياً.'));
      }
      if (
        allowedSet.has(mime) ||
        mime === '' ||
        mime === 'application/octet-stream' ||
        (allowedPrefix === 'audio/' && mime === 'video/mp4' && /\.(m4a|mp4|aac)$/i.test(origName))
      ) {
        return cb(null, true);
      }
      return cb(new Error(allowedPrefix === 'audio/' ? 'يُسمح فقط برفع ملفات صوتية (MP3 / M4A / AAC / WAV / OGG) صالحة.' : 'يُسمح فقط برفع صور صالحة (PNG / JPG / GIF / WebP).'));
    }
  });
}

const MAX_SOUND_UPLOAD_BYTES = 1024 * 1024; // 1MB safe cap for Firebase Base64 sound storage
const uploadAvatar = makeUploader('avatars', 'image/', 5 * 1024 * 1024);
const uploadCover = makeUploader('covers', 'image/', 5 * 1024 * 1024);
const uploadImage = makeUploader('images', 'image/', 5 * 1024 * 1024);
const uploadAudio = makeUploader('audio', 'audio/', 15 * 1024 * 1024);
const uploadWallpaper = makeUploader('wallpapers', 'image/', 5 * 1024 * 1024);
const uploadEmoji = makeUploader('emojis', 'image/', 5 * 1024 * 1024);
const uploadRankIcon = makeUploader('rank_icons', 'image/', 5 * 1024 * 1024);
const uploadNewsImg = makeUploader('news', 'image/', 5 * 1024 * 1024);
const uploadFrame = makeUploader('frames', 'image/', 5 * 1024 * 1024);
const MAX_PROFILE_MUSIC_BYTES = 4 * 1024 * 1024; // 4MB max for Firestore chunked profile song
const MAX_PROFILE_MUSIC_SECONDS = 60; // 60 seconds (1 minute) max duration
const uploadProfileMusic = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PROFILE_MUSIC_BYTES },
  fileFilter: (_req, file, cb) => {
    const mime = String(file.mimetype || '').toLowerCase().split(';')[0].trim();
    const origName = String(file.originalname || '').trim();
    if (FORBIDDEN_UPLOAD_EXT_RE.test(origName)) {
      return cb(new Error('امتداد الملف غير مسموح أو محظور أمنياً.'));
    }
    if (
      ALLOWED_AUDIO_MIMES.has(mime) ||
      mime === '' ||
      mime === 'application/octet-stream' ||
      (mime === 'video/mp4' && /\.(m4a|mp4|aac)$/i.test(origName)) ||
      /\.(mp3|m4a|aac|ogg|wav|webm|opus)$/i.test(origName)
    ) {
      return cb(null, true);
    }
    return cb(new Error('يُسمح فقط برفع ملفات صوتية صالحة (MP3 / M4A / OGG / WAV / AAC).'));
  }
});
const uploadSound = makeUploader('sounds', 'audio/', MAX_SOUND_UPLOAD_BYTES);
const uploadOwnerIntroMemory = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mime = String(file.mimetype || '').toLowerCase().split(';')[0].trim();
    const origName = String(file.originalname || '').trim();
    if (FORBIDDEN_UPLOAD_EXT_RE.test(origName)) {
      return cb(new Error('امتداد الملف غير مسموح أو محظور أمنياً.'));
    }
    if (mime === 'image/gif' || mime === 'image/webp' || mime === '' || mime === 'application/octet-stream') {
      return cb(null, true);
    }
    return cb(new Error('يُسمح برفع صور متحركة بصيغة GIF أو WebP فقط.'));
  }
});

// ==========================================
// REAL-TIME PRESENCE, SOCKET.IO & ROOM STATE MAPS
// ==========================================
let io = null;
const userSocketsMap = new Map(); // userKey -> Set<Socket>
const socketGraceTimers = new Map(); // userKey -> timeout
const onlinePresenceMap = new Map(); // userKey -> presence entry
const PRESENCE_GRACE_MS = 10 * 60 * 1000; // 10 minutes (600s) background session grace period
function emitToUserKey(targetKey, event, payload) {
  if (!io || !targetKey || !event) return;
  const set = userSocketsMap.get(String(targetKey));
  if (!set || !set.size) return;
  for (const sock of set) {
    try {
      sock.emit(event, payload);
    } catch {
      // ignore closed socket
    }
  }
}
function emitAdminSyncEvent(kind = 'general', detail = {}) {
  if (!io) return;
  const payload = { kind, at: Date.now(), ...detail };
  for (const entry of onlinePresenceMap.values()) {
    if (entry && entry.role === 'site_owner' && entry.key) {
      emitToUserKey(entry.key, 'admin_sync', payload);
    }
  }
}
const recentDeletedMsgLog = new Map(); // msgId -> deletedAtMs
const recentUpdatedMsgLog = new Map(); // msgId -> updatedAtMs
function recordDeletedMessage(msgId) {
  const id = String(msgId || '').trim();
  if (!id) return;
  const now = Date.now();
  recentDeletedMsgLog.set(id, now);
  for (const [k, ts] of recentDeletedMsgLog.entries()) {
    if (now - ts > 65000) recentDeletedMsgLog.delete(k);
  }
}
function recordUpdatedMessage(msgId) {
  const id = String(msgId || '').trim();
  if (!id) return;
  const now = Date.now();
  recentUpdatedMsgLog.set(id, now);
  for (const [k, ts] of recentUpdatedMsgLog.entries()) {
    if (now - ts > 65000) recentUpdatedMsgLog.delete(k);
  }
}
const roomMics = new Map(); // roomId -> [slot1..slot5]
const pendingGrace = new Map(); // key -> { timeout, lastRoomId }
const recentRoomPresence = new Map(); // key -> { roomId, at }
const roomActivitySpam = new Map(); // key -> { count, resetAt }
const floodTimestampsByKey = new Map(); // key -> [timestamps]
const lastAcceptedMsgTimeByKey = new Map(); // key -> last accepted message timestamp ms
const FAST_MSG_COOLDOWN_MS = 3000;
const lastDisconnectTimeByKey = new Map(); // registered user key -> last disconnect timestamp ms
const WELCOME_BACK_MIN_ABSENCE_MS = 3600000; // 1 hour (3,600,000 ms)
const lastMessageRewardByUser = new Map(); // userId/key -> { text, at }
const guestShadowMutedKeys = new Set();
const guestFrozenKeys = new Set();
const roomQuizBots = new Map();

const QUIZ_BANK = [
  // عواصم
  { category: 'عواصم', q: 'ما هي عاصمة المملكة العربية السعودية؟', displayAnswer: 'الرياض', a: ['الرياض', 'رياض'] },
  { category: 'عواصم', q: 'ما هي عاصمة مصر؟', displayAnswer: 'القاهرة', a: ['القاهرة', 'القاهره', 'قاهرة'] },
  { category: 'عواصم', q: 'ما هي عاصمة الإمارات العربية المتحدة؟', displayAnswer: 'أبوظبي', a: ['أبوظبي', 'ابوظبي', 'أبو ظبي', 'ابو ظبي'] },
  { category: 'عواصم', q: 'ما هي عاصمة الأردن؟', displayAnswer: 'عمان', a: ['عمان'] },
  { category: 'عواصم', q: 'ما هي عاصمة المغرب؟', displayAnswer: 'الرباط', a: ['الرباط', 'رباط'] },
  { category: 'عواصم', q: 'ما هي عاصمة العراق؟', displayAnswer: 'بغداد', a: ['بغداد'] },
  { category: 'عواصم', q: 'ما هي عاصمة لبنان؟', displayAnswer: 'بيروت', a: ['بيروت'] },
  { category: 'عواصم', q: 'ما هي عاصمة اليابان؟', displayAnswer: 'طوكيو', a: ['طوكيو'] },
  { category: 'عواصم', q: 'ما هي عاصمة إيطاليا؟', displayAnswer: 'روما', a: ['روما'] },
  { category: 'عواصم', q: 'ما هي عاصمة إسبانيا؟', displayAnswer: 'مدريد', a: ['مدريد'] },
  // دينية
  { category: 'دينية', q: 'كم عدد أركان الإسلام؟', displayAnswer: 'خمسة', a: ['5', '٥', 'خمسة', 'خمس'] },
  { category: 'دينية', q: 'كم عدد سور القرآن الكريم؟', displayAnswer: '114', a: ['114', '١١٤', 'مائة وأربعة عشر'] },
  { category: 'دينية', q: 'ما هي أطول سورة في القرآن الكريم؟', displayAnswer: 'البقرة', a: ['البقرة', 'سورة البقرة', 'البقره'] },
  { category: 'دينية', q: 'ما هي السورة التي تسمى قلب القرآن؟', displayAnswer: 'يس', a: ['يس', 'سورة يس', 'ياسين'] },
  { category: 'دينية', q: 'من هو النبي الملقب بخليل الله؟', displayAnswer: 'إبراهيم', a: ['إبراهيم', 'ابراهيم', 'سيدنا إبراهيم'] },
  { category: 'دينية', q: 'في أي شهر أُنزل القرآن الكريم؟', displayAnswer: 'رمضان', a: ['رمضان', 'شهر رمضان'] },
  { category: 'دينية', q: 'ما هي أول قبلة للمسلمين؟', displayAnswer: 'المسجد الأقصى', a: ['المسجد الاقصى', 'الأقصى', 'الاقصى', 'القدس', 'بيت المقدس'] },
  { category: 'دينية', q: 'كم عدد الصلوات المفروضة في اليوم والليلة؟', displayAnswer: 'خمس', a: ['5', '٥', 'خمس', 'خمسة'] },
  { category: 'دينية', q: 'ما اسم الغار الذي تعبّد فيه النبي محمد ﷺ؟', displayAnswer: 'حراء', a: ['حراء', 'غار حراء'] },
  { category: 'دينية', q: 'من هو أول الخلفاء الراشدين؟', displayAnswer: 'أبو بكر الصديق', a: ['ابو بكر', 'أبو بكر', 'ابو بكر الصديق', 'أبو بكر الصديق'] },
  // ثقافية وعلمية
  { category: 'ثقافية', q: 'ما هي أكبر قارة في العالم من حيث المساحة؟', displayAnswer: 'آسيا', a: ['آسيا', 'اسيا', 'asia'] },
  { category: 'ثقافية', q: 'ما هو أطول نهر في العالم؟', displayAnswer: 'النيل', a: ['النيل', 'نهر النيل', 'الامازون', 'الأمازون'] },
  { category: 'ثقافية', q: 'ما هو الكوكب الملقب بالكوكب الأحمر؟', displayAnswer: 'المريخ', a: ['المريخ', 'مريخ'] },
  { category: 'ثقافية', q: 'كم عدد أيام السنة الكبيسة؟', displayAnswer: '366', a: ['366', '٣٦٦'] },
  { category: 'ثقافية', q: 'ما هي لغة البرازيل الرسمية؟', displayAnswer: 'البرتغالية', a: ['البرتغالية', 'البرتغاليه', 'برتغالية'] },
  { category: 'ثقافية', q: 'ما هو العنصر الكيميائي الذي رمزه Au؟', displayAnswer: 'الذهب', a: ['الذهب', 'ذهب'] },
  { category: 'ثقافية', q: 'كم عدد قلوب الأخطبوط؟', displayAnswer: 'ثلاثة', a: ['3', '٣', 'ثلاثة', 'ثلاث'] },
  { category: 'ثقافية', q: 'ما هو أسرع حيوان بري في العالم؟', displayAnswer: 'الفهد', a: ['الفهد', 'فهد', 'الشيتا'] },
  { category: 'ثقافية', q: 'في أي دولة يقع برج إيفل؟', displayAnswer: 'فرنسا', a: ['فرنسا'] },
  { category: 'ثقافية', q: 'ما هو أقرب كوكب إلى الشمس؟', displayAnswer: 'عطارد', a: ['عطارد'] },
  { category: 'ثقافية', q: 'كم عدد حروف اللغة العربية؟', displayAnswer: '28', a: ['28', '٢٨', 'ثمانية وعشرون'] },
  { category: 'ثقافية', q: 'ما هو أكبر محيط على وجه الأرض؟', displayAnswer: 'الهادي', a: ['الهادي', 'المحيط الهادي', 'الهادئ'] },
  { category: 'ثقافية', q: 'ما اسم صوت الأسد؟', displayAnswer: 'زئير', a: ['زئير', 'الزئير'] },
  { category: 'ثقافية', q: 'كم ساعة في اليوم الواحد؟', displayAnswer: '24', a: ['24', '٢٤', 'أربع وعشرون'] },
  // ألغاز
  { category: 'ألغاز', q: 'ما هو الشيء الذي يمشي بلا أرجل ويبكي بلا عيون؟', displayAnswer: 'السحاب', a: ['السحاب', 'الغيم', 'السحابة', 'الغيمة'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي كلما أخذت منه كبر؟', displayAnswer: 'الحفرة', a: ['الحفرة', 'الحفره', 'حفرة'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي يكتب ولا يقرأ؟', displayAnswer: 'القلم', a: ['القلم', 'قلم'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي له أسنان ولا يعض؟', displayAnswer: 'المشط', a: ['المشط', 'مشط'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي يدخل الماء ولا يبتل؟', displayAnswer: 'الضوء', a: ['الضوء', 'ضوء', 'الشعاع', 'الظل'] },
  { category: 'ألغاز', q: 'ما هو الباب الذي لا يمكن فتحه؟', displayAnswer: 'الباب المفتوح', a: ['الباب المفتوح', 'المفتوح'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي تذبحه وتبكي عليه؟', displayAnswer: 'البصل', a: ['البصل', 'بصل', 'البصلة'] },
  { category: 'ألغاز', q: 'ما هو الشيء الذي له عين واحدة ولا يرى؟', displayAnswer: 'الإبرة', a: ['الإبرة', 'الابرة', 'الابره', 'إبرة'] }
];

function isVpnOrProxyRequest(reqOrSocket) {
  const headers = reqOrSocket.headers || reqOrSocket.handshake?.headers || {};
  const via = String(headers['via'] || '').trim();
  const proxyConn = String(headers['proxy-connection'] || '').trim();
  const xVpn = String(headers['x-vpn'] || headers['x-tor'] || headers['x-proxy-id'] || '').trim();
  const cfCountry = String(headers['cf-ipcountry'] || '').trim().toUpperCase();
  const xff = String(headers['x-forwarded-for'] || '').trim();
  const hops = xff ? xff.split(',').map((s) => s.trim()).filter(Boolean) : [];
  if (xVpn || proxyConn || cfCountry === 'T1') return true;
  if (via && /proxy|squid|tor|vpn/i.test(via)) return true;
  if (hops.length >= 4) return true;
  return false;
}

function normalizeArabicText(s) {
  return String(s || '')
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\u064B-\u065F]/g, '');
}

const DUPLICATE_NAME_ERROR = 'هذا الاسم مستخدم حالياً أو مسجل لعضو آخر، يرجى اختيار اسم مختلف';

function normalizeNameForUniqueness(raw) {
  if (typeof db.normalizeNameForUniqueness === 'function') {
    return db.normalizeNameForUniqueness(raw);
  }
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

function findConflictingNameOwner(rawName, { excludeUserId = null, excludeKey = '' } = {}) {
  const targetNorm = normalizeNameForUniqueness(rawName);
  if (!targetNorm) return null;

  const hasExcludeUid = excludeUserId !== null && excludeUserId !== undefined && Number.isFinite(Number(excludeUserId));
  const excludeUidNum = hasExcludeUid ? Number(excludeUserId) : NaN;
  const excludeKeyStr = String(excludeKey || '').trim();

  const users = db.getAllRegisteredUsers?.() || [];
  for (const u of users) {
    if (!u) continue;
    if (hasExcludeUid && Number(u.id) === excludeUidNum) continue;
    if (excludeKeyStr && `user:${u.id}` === excludeKeyStr) continue;
    const uNorm = normalizeNameForUniqueness(u.username || '');
    const dNorm = normalizeNameForUniqueness(u.display_name || u.displayName || '');
    if ((uNorm && uNorm === targetNorm) || (dNorm && dNorm === targetNorm)) {
      return { source: 'registered', id: u.id, key: `user:${u.id}` };
    }
  }

  for (const entry of onlinePresenceMap.values()) {
    if (!entry) continue;
    if (excludeKeyStr && String(entry.key || '') === excludeKeyStr) continue;
    if (hasExcludeUid && entry.userId !== null && entry.userId !== undefined && Number(entry.userId) === excludeUidNum) {
      continue;
    }
    const eNameNorm = normalizeNameForUniqueness(entry.name || entry.displayName || '');
    const eUserNorm = normalizeNameForUniqueness(entry.username || '');
    if ((eNameNorm && eNameNorm === targetNorm) || (eUserNorm && eUserNorm === targetNorm)) {
      return { source: 'online', key: String(entry.key || '') };
    }
  }

  return null;
}

function escapeRegexChars(s) {
  return String(s || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildArabicFlexibleRegex(word) {
  const chars = Array.from(String(word || '').trim());
  if (!chars.length) return null;
  const pattern = chars
    .map((ch) => {
      if ('أإآا'.includes(ch)) return '[أإآا][\\u064B-\\u065F]*';
      if ('ةه'.includes(ch)) return '[ةه][\\u064B-\\u065F]*';
      if ('ىي'.includes(ch)) return '[ىي][\\u064B-\\u065F]*';
      return `${escapeRegexChars(ch)}[\\u064B-\\u065F]*`;
    })
    .join('');
  try {
    return new RegExp(pattern, 'gi');
  } catch {
    return null;
  }
}

const ANTI_BYPASS_STRIP_RE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\u0640]/;
const ANTI_BYPASS_SEP_RE = /[.\-_*\/\\,،;؛:!?~+|•·'"`«»()\[\]{}<>@#$%^&=`\u060C\u061B\u061F\u066A-\u066D]/;
const ANTI_BYPASS_LETTER_OR_DIGIT_RE = /[\p{L}\p{N}]/u;

function normalizeAntiBypassChar(ch) {
  if (!ch) return '';
  if (ch === 'أ' || ch === 'إ' || ch === 'آ' || ch === 'ٱ') return 'ا';
  if (ch === 'ة') return 'ه';
  if (ch === 'ى') return 'ي';
  return ch.toLowerCase();
}

function buildAntiBypassIndexMap(rawInput) {
  const raw = String(rawInput || '');
  const tokens = [];
  let curToken = [];
  for (let i = 0; i < raw.length; ) {
    const cp = raw.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const step = ch.length;
    if (/\s/.test(ch)) {
      if (curToken.length) {
        tokens.push(curToken);
        curToken = [];
      }
    } else if (ANTI_BYPASS_STRIP_RE.test(ch) || ANTI_BYPASS_SEP_RE.test(ch)) {
      // Transparent noise inside tokens (diacritics, tatweel, dots, dashes, symbols)
    } else {
      const normCh = normalizeAntiBypassChar(ch);
      if (normCh) {
        curToken.push({ ch: normCh, start: i, end: i + step });
      }
    }
    i += step;
  }
  if (curToken.length) tokens.push(curToken);

  // Merge space-separated single-letter sequences ONLY when 3 or more consecutive single letters appear
  // (e.g. "ش ا ت" -> "شات"), NEVER a single letter before a full word (e.g. "و انت" stays "و انت").
  const mergedTokens = [];
  for (let i = 0; i < tokens.length; ) {
    const isSingleCharToken = (tok) => tok.length === 1 && ANTI_BYPASS_LETTER_OR_DIGIT_RE.test(tok[0].ch);
    if (isSingleCharToken(tokens[i])) {
      let j = i;
      while (j < tokens.length && isSingleCharToken(tokens[j])) j += 1;
      const runLen = j - i;
      if (runLen >= 3) {
        const combined = [];
        for (let k = i; k < j; k += 1) combined.push(tokens[k][0]);
        mergedTokens.push(combined);
      } else {
        for (let k = i; k < j; k += 1) mergedTokens.push(tokens[k]);
      }
      i = j;
    } else {
      mergedTokens.push(tokens[i]);
      i += 1;
    }
  }

  // Flatten tokens with single space delimiters and collapse repeated consecutive characters (e.g. "شااااات" -> "شات")
  const mapped = [];
  for (let tIdx = 0; tIdx < mergedTokens.length; tIdx += 1) {
    if (tIdx > 0 && mapped.length) {
      mapped.push({ ch: ' ', start: -1, end: -1 });
    }
    const tok = mergedTokens[tIdx];
    for (const item of tok) {
      const prev = mapped.length ? mapped[mapped.length - 1] : null;
      if (prev && prev.ch !== ' ' && prev.ch === item.ch) {
        prev.end = item.end;
      } else {
        mapped.push({ ch: item.ch, start: item.start, end: item.end });
      }
    }
  }

  const normalized = mapped.map((m) => m.ch).join('');
  return { raw, mapped, normalized };
}

function normalizeAntiBypassText(text) {
  if (!text) return '';
  return buildAntiBypassIndexMap(text).normalized;
}

const EXEMPT_BANNED_PHRASES_NORM = Array.from(
  new Set(
    ['شات العرب الاصيل', 'شات العرب الأصيل']
      .map((p) => normalizeAntiBypassText(p))
      .filter(Boolean)
  )
);

function findExemptNormalizedRanges(normalized) {
  const ranges = [];
  if (!normalized) return ranges;
  for (const phrase of EXEMPT_BANNED_PHRASES_NORM) {
    if (!phrase) continue;
    let pos = 0;
    while (pos <= normalized.length - phrase.length) {
      const idx = normalized.indexOf(phrase, pos);
      if (idx === -1) break;
      ranges.push([idx, idx + phrase.length]);
      pos = idx + phrase.length;
    }
  }
  return ranges;
}

function isRangeInsideExempt(startIdx, endIdx, exemptRanges) {
  for (const [exStart, exEnd] of exemptRanges) {
    if (startIdx >= exStart && endIdx <= exEnd) return true;
    if (startIdx < exEnd && endIdx > exStart) return true;
  }
  return false;
}

function expandSpanTrailingMarks(raw, endIdx) {
  let idx = endIdx;
  while (idx < raw.length) {
    const cp = raw.codePointAt(idx);
    const ch = String.fromCodePoint(cp);
    if (ANTI_BYPASS_STRIP_RE.test(ch)) {
      idx += ch.length;
    } else {
      break;
    }
  }
  return idx;
}

function containsBannedWord(text) {
  const res = maskBannedWords(text);
  return res.matchedWord || null;
}

let _cachedBannedWordsSig = '';
let _cachedBannedWordsCompiled = [];

function getCompiledBannedWordsList() {
  const rawWords = db.getSiteSettings().banned_words || [];
  const words = Array.isArray(rawWords)
    ? rawWords
    : typeof rawWords === 'string'
      ? rawWords.split(/[\r\n,،]+/)
      : [];
  if (!words.length) {
    _cachedBannedWordsSig = '';
    _cachedBannedWordsCompiled = [];
    return _cachedBannedWordsCompiled;
  }
  const sig = `${words.length}:${words.join('\u0001')}`;
  if (sig === _cachedBannedWordsSig) return _cachedBannedWordsCompiled;
  const compiled = [];
  for (const w of words) {
    const rawW = String(w || '').trim();
    if (!rawW) continue;
    const normW = normalizeAntiBypassText(rawW);
    if (!normW) continue;
    compiled.push({ rawW, normW });
  }
  _cachedBannedWordsSig = sig;
  _cachedBannedWordsCompiled = compiled;
  return compiled;
}

function maskBannedWords(text) {
  const compiledWords = getCompiledBannedWordsList();
  const raw = String(text || '');
  if (!compiledWords.length || !raw) {
    return { maskedText: raw, matchedWord: null, ruleWord: null };
  }

  const { mapped, normalized } = buildAntiBypassIndexMap(raw);
  if (!normalized) {
    return { maskedText: raw, matchedWord: null, ruleWord: null };
  }

  const exemptRanges = findExemptNormalizedRanges(normalized);
  const intervals = [];
  let firstWrittenMatch = null;
  let firstRuleWord = null;

  for (const { rawW, normW } of compiledWords) {
    let searchPos = 0;
    while (searchPos <= normalized.length - normW.length) {
      const idx = normalized.indexOf(normW, searchPos);
      if (idx === -1) break;
      const endNormIdx = idx + normW.length;
      if (!isRangeInsideExempt(idx, endNormIdx, exemptRanges)) {
        let origStart = -1;
        let origEnd = -1;
        for (let k = idx; k < endNormIdx; k += 1) {
          if (mapped[k] && mapped[k].start >= 0) {
            if (origStart === -1) origStart = mapped[k].start;
            origEnd = Math.max(origEnd, mapped[k].end);
          }
        }
        if (origStart >= 0 && origEnd > origStart) {
          origEnd = expandSpanTrailingMarks(raw, origEnd);
          intervals.push([origStart, origEnd]);
          if (!firstWrittenMatch) {
            firstWrittenMatch = raw.slice(origStart, origEnd).trim() || rawW;
            firstRuleWord = rawW;
          }
        }
      }
      searchPos = endNormIdx;
    }
  }

  if (!intervals.length) {
    return { maskedText: raw, matchedWord: null, ruleWord: null };
  }

  intervals.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const merged = [];
  for (const iv of intervals) {
    if (!merged.length || iv[0] > merged[merged.length - 1][1]) {
      merged.push([iv[0], iv[1]]);
    } else if (iv[1] > merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = iv[1];
    }
  }

  let masked = '';
  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) masked += raw.slice(cursor, s);
    masked += '***';
    cursor = e;
  }
  if (cursor < raw.length) masked += raw.slice(cursor);

  return {
    maskedText: masked,
    matchedWord: firstWrittenMatch,
    ruleWord: firstRuleWord
  };
}

function containsUrl(text) {
  const s = String(text || '');
  return /(?:https?:\/\/|www\.|t\.me\/|wa\.me\/|\b[a-z0-9-]{2,}\.(?:com|net|org|io|me|tv|gg|ly|tk|xyz|app|sa|ae|eg)\b)/i.test(s);
}

function extractFirstUrl(text) {
  const s = String(text || '');
  const m = s.match(/(?:https?:\/\/[^\s]+|www\.[^\s]+|t\.me\/[^\s]+|wa\.me\/[^\s]+|\b[a-z0-9-]{2,}\.(?:com|net|org|io|me|tv|gg|ly|tk|xyz|app|sa|ae|eg)(?:\/[^\s]*)?)/i);
  return m ? String(m[0]).trim().slice(0, 160) : s.trim().slice(0, 160);
}

function ensureRoomMicSlots(roomId) {
  if (!roomMics.has(roomId)) {
    roomMics.set(
      roomId,
      [1, 2, 3, 4, 5].map((slot) => ({
        slot,
        holderKey: null,
        holderSocketId: null,
        holderName: null,
        holderRole: null,
        holderAvatar: null,
        isSelfMuted: false,
        isAdminMuted: false,
        isSpeaking: false,
        speakingLevel: 0
      }))
    );
  }
  return roomMics.get(roomId);
}

// ==========================================
// LIGHTWEIGHT MEDIA URL PROXIES (ZERO BASE64 OVER SOCKET.IO)
// ==========================================
const LIGHT_MEDIA_VERSION_CACHE_MAX = 3000;
const LIGHT_MEDIA_BUFFER_CACHE_MAX = 1200;
const LIGHT_MSG_RAW_REF_MAX = 1500;
const LIGHT_MEDIA_NEGATIVE_TTL_MS = 2 * 60 * 1000;
const lightMediaVersionCache = new Map();
const lightMediaBufferCache = new Map();
const lightMsgRawRefMap = new Map();
const TRANSPARENT_1X1_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

const ALLOWED_MEDIA_TYPES = new Set([
  'user',
  'guest',
  'virtual',
  'room',
  'rank',
  'frame',
  'emoji',
  'gift',
  'msg',
  'settings'
]);
const ALLOWED_MEDIA_FIELDS = new Set([
  'avatar',
  'cover',
  'frame',
  'icon',
  'background',
  'image',
  'media',
  'site_logo',
  'welcome_bot_avatar'
]);

function isDataImageUrl(val) {
  return typeof val === 'string' && /^data:image\//i.test(val.trim());
}

function getShortMediaVersion(dataUrl, cacheKey = '') {
  const raw = String(dataUrl || '').trim();
  const len = raw.length;
  const sigKey = `${cacheKey}|${len}|${raw.slice(0, 64)}|${raw.slice(-64)}`;
  const cached = lightMediaVersionCache.get(sigKey);
  if (cached) return cached;
  const hash = crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12);
  if (lightMediaVersionCache.size >= LIGHT_MEDIA_VERSION_CACHE_MAX) {
    const oldest = lightMediaVersionCache.keys().next().value;
    if (oldest) lightMediaVersionCache.delete(oldest);
  }
  lightMediaVersionCache.set(sigKey, hash);
  return hash;
}

function decodeDataImageUrl(dataUrl) {
  const raw = String(dataUrl || '').trim();
  const match = raw.match(/^data:(image\/(?:png|jpe?g|gif|webp|avif|bmp|x-icon|svg\+xml))(?:;[^,]+)?,(.*)$/is);
  if (!match) return null;
  let mimeType = match[1].toLowerCase();
  if (mimeType === 'image/jpg') mimeType = 'image/jpeg';
  const isBase64 = /^data:[^,]+;base64,/i.test(raw);
  const payload = match[2] || '';
  const buffer = isBase64
    ? Buffer.from(payload.replace(/\s+/g, ''), 'base64')
    : Buffer.from(decodeURIComponent(payload), 'utf8');
  if (!buffer || !buffer.length) return null;
  return { mimeType, buffer };
}

function setLightMediaBufferCache(key, entry) {
  if (!key) return;
  if (lightMediaBufferCache.has(key)) lightMediaBufferCache.delete(key);
  if (lightMediaBufferCache.size >= LIGHT_MEDIA_BUFFER_CACHE_MAX) {
    const oldest = lightMediaBufferCache.keys().next().value;
    if (oldest) lightMediaBufferCache.delete(oldest);
  }
  lightMediaBufferCache.set(key, entry);
}

function cacheInlineDataImage(cacheKey, dataUrl, version) {
  if (!cacheKey || !isDataImageUrl(dataUrl)) return null;
  const existing = lightMediaBufferCache.get(cacheKey);
  if (existing && !existing.notFound && existing.version === version) {
    return existing;
  }
  const decoded = decodeDataImageUrl(dataUrl);
  if (!decoded) return null;
  const entry = {
    mimeType: decoded.mimeType,
    buffer: decoded.buffer,
    version,
    ts: Date.now()
  };
  setLightMediaBufferCache(cacheKey, entry);
  return entry;
}

function setLightMsgRawRef(key, dataUrl) {
  if (!key || !isDataImageUrl(dataUrl)) return;
  if (lightMsgRawRefMap.has(key)) lightMsgRawRefMap.delete(key);
  if (lightMsgRawRefMap.size >= LIGHT_MSG_RAW_REF_MAX) {
    const oldest = lightMsgRawRefMap.keys().next().value;
    if (oldest) lightMsgRawRefMap.delete(oldest);
  }
  lightMsgRawRefMap.set(key, dataUrl);
}

function toLightMediaUrl(rawValue, routePath, cacheKey = '') {
  if (!isDataImageUrl(rawValue)) return rawValue;
  const ver = getShortMediaVersion(rawValue, cacheKey || routePath);
  if (cacheKey && cacheKey.startsWith('msg:')) {
    // Store lightweight string pointer for O(1) lazy decode on GET instead of decoding Buffers on bootstrap
    setLightMsgRawRef(cacheKey, rawValue);
  }
  return `${routePath}?v=${ver}`;
}

function resolveUserMediaRouteBase(u) {
  if (!u || typeof u !== 'object') return null;
  const uid = u.userId ?? (typeof u.id === 'number' || /^\d+$/.test(String(u.id || '')) ? u.id : null);
  const key = String(u.key || u.sender_key || u.holderKey || u.from_key || '').trim();
  if (key.startsWith('system:')) return null;
  if (uid !== null && uid !== undefined && String(uid).trim() && !u.isGuest) {
    return { type: 'user', id: String(uid).trim() };
  }
  if (key.startsWith('user:')) {
    const numPart = key.slice(5).trim();
    if (numPart) return { type: 'user', id: numPart };
  }
  if (u.isVirtual || key.startsWith('virtual:') || u.virtualId) {
    const vid = String(u.virtualId || key).trim();
    if (vid) return { type: 'virtual', id: vid };
  }
  if (u.isGuest || key.startsWith('guest:')) {
    if (key) return { type: 'guest', id: key };
  }
  if (key) return { type: 'user', id: key };
  return null;
}

function toLightUserCopy(u) {
  if (!u || typeof u !== 'object') return u;
  const base = resolveUserMediaRouteBase(u);
  if (!base) return u;
  const encId = encodeURIComponent(base.id);
  const prefix = `/api/media/${base.type}/${encId}`;
  const keyPrefix = `${base.type}:${base.id}`;
  let out = null;
  const replaceField = (prop, field) => {
    const val = u[prop];
    if (isDataImageUrl(val)) {
      if (!out) out = { ...u };
      out[prop] = toLightMediaUrl(val, `${prefix}/${field}`, `${keyPrefix}:${field}`);
    }
  };
  replaceField('avatarUrl', 'avatar');
  replaceField('avatar_url', 'avatar');
  replaceField('friend_avatar', 'avatar');
  replaceField('holderAvatar', 'avatar');
  replaceField('coverUrl', 'cover');
  replaceField('cover_url', 'cover');
  replaceField('avatarFrame', 'frame');
  replaceField('avatar_frame', 'frame');
  return out || u;
}

function toLightRoomCopy(room) {
  if (!room || typeof room !== 'object') return room;
  const rid = String(room.id || '').trim();
  if (!rid) return room;
  const prefix = `/api/media/room/${encodeURIComponent(rid)}`;
  const keyPrefix = `room:${rid}`;
  let out = null;
  const replaceField = (prop, field) => {
    const val = room[prop];
    if (isDataImageUrl(val)) {
      if (!out) out = { ...room };
      out[prop] = toLightMediaUrl(val, `${prefix}/${field}`, `${keyPrefix}:${field}`);
    }
  };
  replaceField('image_url', 'icon');
  replaceField('iconUrl', 'icon');
  replaceField('icon', 'icon');
  replaceField('wallpaper_url', 'background');
  replaceField('bg_image_url', 'background');
  replaceField('background', 'background');
  replaceField('bg_custom', 'background');
  return out || room;
}

function toLightRankCopy(rank) {
  if (!rank || typeof rank !== 'object') return rank;
  const rk = String(rank.key || rank.id || '').trim();
  if (!rk) return rank;
  const route = `/api/media/rank/${encodeURIComponent(rk)}/icon`;
  const key = `rank:${rk}:icon`;
  let out = null;
  for (const prop of ['image_url', 'imageUrl', 'icon']) {
    if (isDataImageUrl(rank[prop])) {
      if (!out) out = { ...rank };
      out[prop] = toLightMediaUrl(rank[prop], route, key);
    }
  }
  return out || rank;
}

function toLightFrameCopy(frame) {
  if (!frame || typeof frame !== 'object') return frame;
  const fid = String(frame.id || '').trim();
  if (!fid) return frame;
  const route = `/api/media/frame/${encodeURIComponent(fid)}/image`;
  const key = `frame:${fid}:image`;
  let out = null;
  for (const prop of ['imageUrl', 'image_url']) {
    if (isDataImageUrl(frame[prop])) {
      if (!out) out = { ...frame };
      out[prop] = toLightMediaUrl(frame[prop], route, key);
    }
  }
  return out || frame;
}

function toLightEmojiCopy(emoji) {
  if (!emoji || typeof emoji !== 'object') return emoji;
  const eid = String(emoji.id || emoji.code || '').trim();
  if (!eid) return emoji;
  const route = `/api/media/emoji/${encodeURIComponent(eid)}/image`;
  const key = `emoji:${eid}:image`;
  let out = null;
  for (const prop of ['image_url', 'imageUrl']) {
    if (isDataImageUrl(emoji[prop])) {
      if (!out) out = { ...emoji };
      out[prop] = toLightMediaUrl(emoji[prop], route, key);
    }
  }
  return out || emoji;
}

function toLightGiftCopy(gift) {
  if (!gift || typeof gift !== 'object') return gift;
  const gid = String(gift.id || gift.key || '').trim();
  if (!gid) return gift;
  const route = `/api/media/gift/${encodeURIComponent(gid)}/image`;
  const key = `gift:${gid}:image`;
  let out = null;
  for (const prop of ['image_url', 'imageUrl', 'icon']) {
    if (isDataImageUrl(gift[prop])) {
      if (!out) out = { ...gift };
      out[prop] = toLightMediaUrl(gift[prop], route, key);
    }
  }
  return out || gift;
}

function toLightMessageCopy(msg) {
  if (!msg || typeof msg !== 'object') return msg;
  const mid = String(msg.doc_id || msg.id || '').trim();
  const userBase = resolveUserMediaRouteBase({ key: msg.sender_key || msg.from_key });
  let out = null;
  if (isDataImageUrl(msg.avatar_url) || isDataImageUrl(msg.avatarUrl)) {
    const rawAv = isDataImageUrl(msg.avatar_url) ? msg.avatar_url : msg.avatarUrl;
    const useUserRoute = Boolean(userBase && rawAvMatchesUser(userBase, rawAv));
    const avRoute = useUserRoute
      ? `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/avatar`
      : (mid ? `/api/media/msg/${encodeURIComponent(mid)}/avatar` : null);
    if (avRoute) {
      const avKey = useUserRoute ? `${userBase.type}:${userBase.id}:avatar` : `msg:${mid}:avatar`;
      const avVer = getShortMediaVersion(rawAv, avKey);
      if (!useUserRoute && mid) setLightMsgRawRef(`msg:${mid}:avatar`, rawAv);
      const url = `${avRoute}?v=${avVer}`;
      if (!out) out = { ...msg };
      if (isDataImageUrl(msg.avatar_url)) out.avatar_url = url;
      if (isDataImageUrl(msg.avatarUrl)) out.avatarUrl = url;
    }
  }
  if (isDataImageUrl(msg.media_url) || isDataImageUrl(msg.mediaUrl)) {
    const rawMedia = isDataImageUrl(msg.media_url) ? msg.media_url : msg.mediaUrl;
    if (mid) {
      const mUrl = toLightMediaUrl(rawMedia, `/api/media/msg/${encodeURIComponent(mid)}/media`, `msg:${mid}:media`);
      if (!out) out = { ...msg };
      if (isDataImageUrl(msg.media_url)) out.media_url = mUrl;
      if (isDataImageUrl(msg.mediaUrl)) out.mediaUrl = mUrl;
    }
  }
  if (isDataImageUrl(msg.avatar_frame) || isDataImageUrl(msg.avatarFrame)) {
    const rawFr = isDataImageUrl(msg.avatar_frame) ? msg.avatar_frame : msg.avatarFrame;
    const useUserRoute = Boolean(userBase && rawFrMatchesUser(userBase, rawFr));
    const frRoute = useUserRoute
      ? `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/frame`
      : (mid ? `/api/media/msg/${encodeURIComponent(mid)}/frame` : null);
    if (frRoute) {
      const frKey = useUserRoute ? `${userBase.type}:${userBase.id}:frame` : `msg:${mid}:frame`;
      const frVer = getShortMediaVersion(rawFr, frKey);
      if (!useUserRoute && mid) setLightMsgRawRef(`msg:${mid}:frame`, rawFr);
      const fUrl = `${frRoute}?v=${frVer}`;
      if (!out) out = { ...msg };
      if (isDataImageUrl(msg.avatar_frame)) out.avatar_frame = fUrl;
      if (isDataImageUrl(msg.avatarFrame)) out.avatarFrame = fUrl;
    }
  }
  const senderKeyForLvl = String(msg.sender_key || msg.from_key || '').trim();
  if (senderKeyForLvl && !senderKeyForLvl.startsWith('system:')) {
    const existingMsgLvl = Number((out || msg).level ?? (out || msg).chatLevel ?? (out || msg).chat_level);
    if (Number.isFinite(existingMsgLvl) && existingMsgLvl >= 1 && (out || msg).level === existingMsgLvl && (out || msg).chat_level === existingMsgLvl && (out || msg).chatLevel === existingMsgLvl) {
      return out || msg;
    }
    const resolvedChatLvl = Number.isFinite(existingMsgLvl) && existingMsgLvl >= 1
      ? Math.floor(existingMsgLvl)
      : (typeof getUserChatLevelValue === 'function' ? getUserChatLevelValue(senderKeyForLvl) : 1);
    if (resolvedChatLvl !== null) {
      const targetLvl = Math.max(1, Number(resolvedChatLvl) || 1);
      if ((out || msg).level !== targetLvl || (out || msg).chat_level !== targetLvl || (out || msg).chatLevel !== targetLvl) {
        if (!out) out = { ...msg };
        out.level = targetLvl;
        out.chat_level = targetLvl;
        out.chatLevel = targetLvl;
      }
    }
  }
  return out || msg;
}

function rawAvMatchesUser(userBase, rawAv) {
  if (!userBase) return false;
  const cleanRaw = String(rawAv || '').trim();
  if (!cleanRaw) return false;
  if (userBase.type === 'user') {
    const row = /^\d+$/.test(userBase.id) ? db.findUserById(Number(userBase.id)) : null;
    if (row && String(row.avatar_url || '').trim() === cleanRaw) return true;
    const live = onlinePresenceMap.get(`user:${userBase.id}`) || onlinePresenceMap.get(userBase.id);
    return Boolean(live && String(live.avatarUrl || '').trim() === cleanRaw);
  }
  if (userBase.type === 'guest') {
    const g = db.findGuestByKey(userBase.id);
    if (g && String(g.avatar_url || '').trim() === cleanRaw) return true;
    const live = onlinePresenceMap.get(userBase.id);
    return Boolean(live && String(live.avatarUrl || '').trim() === cleanRaw);
  }
  if (userBase.type === 'virtual') {
    const vm = getActiveVirtualMembersForRooms().find(
      (v) => String(v.virtualId || '') === userBase.id || String(v.key || '') === userBase.id
    );
    return Boolean(vm && String(vm.avatarUrl || '').trim() === cleanRaw);
  }
  return false;
}

function rawFrMatchesUser(userBase, rawFr) {
  if (!userBase) return false;
  const cleanRaw = String(rawFr || '').trim();
  if (!cleanRaw) return false;
  if (userBase.type === 'user') {
    const row = /^\d+$/.test(userBase.id) ? db.findUserById(Number(userBase.id)) : null;
    if (row && String(row.avatar_frame || '').trim() === cleanRaw) return true;
    const live = onlinePresenceMap.get(`user:${userBase.id}`) || onlinePresenceMap.get(userBase.id);
    return Boolean(live && String(live.avatarFrame || '').trim() === cleanRaw);
  }
  if (userBase.type === 'guest') {
    const g = db.findGuestByKey(userBase.id);
    if (g && String(g.avatar_frame || '').trim() === cleanRaw) return true;
    const live = onlinePresenceMap.get(userBase.id);
    return Boolean(live && String(live.avatarFrame || '').trim() === cleanRaw);
  }
  return false;
}

function toLightPrivateMessageCopy(pm) {
  if (!pm || typeof pm !== 'object') return pm;
  const pid = String(pm.doc_id || pm.id || '').trim();
  let out = null;
  if (isDataImageUrl(pm.from_avatar) || isDataImageUrl(pm.avatar_url)) {
    const userBase = resolveUserMediaRouteBase({ key: pm.from_key });
    const rawAv = isDataImageUrl(pm.from_avatar) ? pm.from_avatar : pm.avatar_url;
    const route = userBase
      ? `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/avatar`
      : (pid ? `/api/media/msg/${encodeURIComponent(pid)}/avatar` : null);
    if (route) {
      const avUrl = toLightMediaUrl(rawAv, route, userBase ? `${userBase.type}:${userBase.id}:avatar` : `msg:${pid}:avatar`);
      if (!out) out = { ...pm };
      if (isDataImageUrl(pm.from_avatar)) out.from_avatar = avUrl;
      if (isDataImageUrl(pm.avatar_url)) out.avatar_url = avUrl;
    }
  }
  if (isDataImageUrl(pm.media_url) && pid) {
    if (!out) out = { ...pm };
    out.media_url = toLightMediaUrl(pm.media_url, `/api/media/msg/${encodeURIComponent(pid)}/media`, `msg:${pid}:media`);
  }
  return out || pm;
}

function toLightSettingsCopy(settings) {
  if (!settings || typeof settings !== 'object') return settings;
  let out = null;
  if (isDataImageUrl(settings.site_logo)) {
    if (!out) out = { ...settings };
    out.site_logo = toLightMediaUrl(settings.site_logo, '/api/media/settings/site_logo', 'settings:site_logo');
  }
  if (isDataImageUrl(settings.welcome_bot_avatar)) {
    if (!out) out = { ...settings };
    out.welcome_bot_avatar = toLightMediaUrl(settings.welcome_bot_avatar, '/api/media/settings/welcome_bot_avatar', 'settings:welcome_bot_avatar');
  }
  return out || settings;
}

function toLightRanksList(list) {
  return Array.isArray(list) ? list.map(toLightRankCopy) : [];
}

function toLightFramesList(list) {
  return Array.isArray(list) ? list.map(toLightFrameCopy) : [];
}

function toLightEmojisList(list) {
  return Array.isArray(list) ? list.map(toLightEmojiCopy) : [];
}

function toLightGiftsList(list) {
  return Array.isArray(list) ? list.map(toLightGiftCopy) : [];
}

function toLightMessagesList(list) {
  return Array.isArray(list) ? list.map(toLightMessageCopy) : [];
}

function lookupRawMediaFromRam(type, id, field) {
  if (type === 'settings') {
    const s = db.getSiteSettings();
    if (field === 'site_logo') return s?.site_logo || '';
    if (field === 'welcome_bot_avatar') return s?.welcome_bot_avatar || '';
    return '';
  }
  if (type === 'user') {
    const live = onlinePresenceMap.get(`user:${id}`) || onlinePresenceMap.get(id);
    const row = /^\d+$/.test(id) ? db.findUserById(Number(id)) : null;
    if (field === 'avatar') return row?.avatar_url || live?.avatarUrl || '';
    if (field === 'cover') return row?.cover_url || live?.coverUrl || '';
    if (field === 'frame') return row?.avatar_frame || live?.avatarFrame || '';
    return '';
  }
  if (type === 'guest') {
    const live = onlinePresenceMap.get(id);
    const g = db.findGuestByKey(id);
    if (field === 'avatar') return g?.avatar_url || live?.avatarUrl || '';
    if (field === 'cover') return g?.cover_url || live?.coverUrl || '';
    if (field === 'frame') return g?.avatar_frame || live?.avatarFrame || '';
    return '';
  }
  if (type === 'virtual') {
    const vms = getActiveVirtualMembersForRooms();
    const vm = vms.find((v) => String(v.virtualId || '') === id || String(v.key || '') === id);
    if (!vm) return '';
    if (field === 'avatar') return vm.avatarUrl || '';
    if (field === 'cover') return vm.coverUrl || '';
    if (field === 'frame') return vm.avatarFrame || '';
    return '';
  }
  if (type === 'room') {
    const rm = db.getRoomById(id);
    if (!rm) return '';
    if (field === 'icon') {
      if (isDataImageUrl(rm.image_url)) return rm.image_url;
      if (isDataImageUrl(rm.iconUrl)) return rm.iconUrl;
      if (isDataImageUrl(rm.icon)) return rm.icon;
      return rm.image_url || rm.iconUrl || '';
    }
    if (field === 'background') {
      if (isDataImageUrl(rm.wallpaper_url)) return rm.wallpaper_url;
      if (isDataImageUrl(rm.bg_image_url)) return rm.bg_image_url;
      if (isDataImageUrl(rm.background)) return rm.background;
      if (isDataImageUrl(rm.bg_custom)) return rm.bg_custom;
      return rm.wallpaper_url || rm.bg_image_url || rm.background || '';
    }
    return '';
  }
  if (type === 'rank') {
    const rk = db.getRankByKey(id);
    if (!rk) return '';
    if (isDataImageUrl(rk.image_url)) return rk.image_url;
    if (isDataImageUrl(rk.imageUrl)) return rk.imageUrl;
    if (isDataImageUrl(rk.icon)) return rk.icon;
    return rk.image_url || rk.imageUrl || '';
  }
  if (type === 'frame') {
    const fr = getEffectiveFramesCatalog().find((f) => String(f.id || '') === id);
    if (!fr) return '';
    return fr.imageUrl || fr.image_url || '';
  }
  if (type === 'emoji') {
    const em = db.getAllCustomEmojis().find((e) => String(e.id || '') === id || String(e.code || '') === id);
    if (!em) return '';
    return em.image_url || em.imageUrl || '';
  }
  if (type === 'gift') {
    const g = db.getGiftsCatalog().find((x) => String(x.id || '') === id || String(x.key || '') === id);
    if (!g) return '';
    if (isDataImageUrl(g.image_url)) return g.image_url;
    if (isDataImageUrl(g.imageUrl)) return g.imageUrl;
    if (isDataImageUrl(g.icon)) return g.icon;
    return g.image_url || g.imageUrl || '';
  }
  if (type === 'msg') {
    const rawRef = lightMsgRawRefMap.get(`msg:${id}:${field}`);
    if (rawRef) return rawRef;
    const rooms = db.getAllRooms();
    for (const r of rooms) {
      const msgs = db.getRoomMessages(r.id, 150);
      const found = msgs.find((m) => String(m.doc_id || '') === id || String(m.id || '') === id);
      if (found) {
        const hit = field === 'media'
          ? (found.media_url || found.mediaUrl || '')
          : field === 'avatar'
            ? (found.avatar_url || found.avatarUrl || '')
            : (found.avatar_frame || found.avatarFrame || '');
        if (isDataImageUrl(hit)) setLightMsgRawRef(`msg:${id}:${field}`, hit);
        return hit;
      }
    }
    return '';
  }
  return '';
}

function getPublicMicSlots(roomId) {
  return ensureRoomMicSlots(roomId).map((s) => toLightUserCopy({ ...s }));
}

function syncRoomMicsToFirestore(roomId) {
  if (!roomId) return;
  const slots = getPublicMicSlots(roomId);
  db.syncRoomMicsDoc(roomId, slots);
  if (io) {
    io.to(roomId).emit('room_mics', { roomId, slots });
  }
}

function isStealthEntry(entry) {
  return Boolean(
    entry &&
      (entry.isStealth || entry.isHidden) &&
      (entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email) || canDo(entry.role, 'stealth'))
  );
}

function computeRoomKingKey(roomId) {
  let topKey = null;
  let topPoints = 0;
  for (const entry of onlinePresenceMap.values()) {
    if (entry.roomId !== roomId || isStealthEntry(entry) || entry.isGuest) continue;
    const pts = Number(entry.activityPoints) || 0;
    if (pts > topPoints) {
      topPoints = pts;
      topKey = entry.key;
    }
  }
  return topKey;
}

let presenceSeq = 1;
let roomsListSeq = 1;
const roomUsersSeqMap = new Map();

function bumpRoomUsersSeq(roomId) {
  if (!roomId) return;
  roomUsersSeqMap.set(roomId, (roomUsersSeqMap.get(roomId) || 1) + 1);
}

function getRoomUsersSeq(roomId) {
  return roomUsersSeqMap.get(roomId) || 1;
}

function hasConnectedOwnerSocket() {
  for (const [key, sockSet] of userSocketsMap.entries()) {
    if (!sockSet || sockSet.size === 0) continue;
    const entry = onlinePresenceMap.get(key);
    if (entry && isViewerSupremeOwner(entry)) return true;
  }
  return false;
}

function getRoomUsersList(roomId, viewerIsOwner = false) {
  const byKey = new Map();
  for (const entry of onlinePresenceMap.values()) {
    const entryStealth = isStealthEntry(entry);
    if (entry.roomId === roomId && (viewerIsOwner || !entryStealth)) {
      const rankObj = db.getRankByKey(entry.role);
      byKey.set(entry.key, {
        key: entry.key,
        userId: entry.userId,
        isGuest: entry.isGuest,
        name: entry.name,
        role: entry.role,
        isSupremeOwner: Boolean(entry.isSupremeOwner),
        level: Number(rankObj?.power || (entry.isGuest ? 1 : 2)),
        nameColor: entry.nameColor,
        nameBgColor: entry.nameBgColor,
        neonColor: entry.neonColor,
        fontFamily: normalizeProfileFont(entry.fontFamily),
        nameFontStyle: normalizeFontStyle(entry.nameFontStyle || entry.fontStyle),
        nameFontSize: Math.max(13, Math.min(18, Number(entry.nameFontSize) || 14)),
        nameStyleMode: entry.nameStyleMode || 'solid',
        nameGradient: entry.nameGradient || 'gold_royal',
        avatarUrl: entry.avatarUrl,
        avatarFrame: entry.avatarFrame,
        nameplateStyle: entry.nameplateStyle,
        nameShine: entry.nameShine || 'none',
        nameAnim: entry.nameAnim || 'none',
        nameAnimSpeed: entry.nameAnimSpeed || 'normal',
        vipWings: Boolean(entry.vipWings),
        isStealth: entryStealth,
        isHidden: entryStealth,
        isGhosted: Boolean(entry.isGhosted),
        isShadowMuted: Boolean(entry.isShadowMuted || guestShadowMutedKeys.has(entry.key)),
        isFrozen: Boolean(entry.isFrozen || guestFrozenKeys.has(entry.key)),
        activityPoints: Number(entry.activityPoints) || 0,
        roomId: entry.roomId || roomId
      });
    }
  }
  const virtualUsers = getActiveVirtualMembersForRooms();
  for (const vu of virtualUsers) {
    if (vu.roomId === roomId) {
      byKey.set(vu.key, {
        key: vu.key,
        virtualId: vu.virtualId,
        userId: null,
        isGuest: false,
        isVirtual: true,
        name: vu.name,
        role: vu.role,
        level: Number(vu.level || 4),
        nameColor: vu.nameColor,
        nameBgColor: vu.nameBgColor || '',
        neonColor: vu.neonColor || '',
        fontFamily: vu.fontFamily || 'Cairo',
        nameFontStyle: vu.fontStyle || 'Normal',
        nameFontSize: Number(vu.nameFontSize) || 14,
        nameStyleMode: vu.nameStyleMode || 'solid',
        nameGradient: vu.nameGradient || 'gold_royal',
        avatarUrl: vu.avatarUrl || '',
        avatarFrame: vu.avatarFrame || 'none',
        nameplateStyle: vu.nameplateStyle || 'default',
        nameShine: vu.nameShine || 'none',
        nameAnim: vu.nameAnim || 'none',
        nameAnimSpeed: vu.nameAnimSpeed || 'normal',
        vipWings: Boolean(vu.vipWings),
        isStealth: false,
        isHidden: false,
        activityPoints: Number(vu.activityPoints) || 0,
        roomId: vu.roomId
      });
    }
  }
  return [...byKey.values()].map(toLightUserCopy).sort(
    (a, b) =>
      (b.role === 'site_owner' ? 1 : 0) - (a.role === 'site_owner' ? 1 : 0) ||
      db.getRankSortWeight(b.role) - db.getRankSortWeight(a.role) ||
      a.name.localeCompare(b.name, 'ar')
  );
}

function buildGlobalOnlineUsers(viewerIsOwner = false) {
  const byKey = new Map();
  for (const entry of onlinePresenceMap.values()) {
    const entryStealth = isStealthEntry(entry);
    if (!viewerIsOwner && entryStealth) continue;
    const rm = entry.roomId ? db.getRoomById(entry.roomId) : null;
    byKey.set(entry.key, {
      isStealth: entryStealth,
      isHidden: entryStealth,
      key: entry.key,
      userId: entry.userId,
      isGuest: entry.isGuest,
      name: entry.name,
      role: entry.role,
      isSupremeOwner: Boolean(entry.isSupremeOwner),
      nameColor: entry.nameColor,
      nameBgColor: entry.nameBgColor || '',
      neonColor: entry.neonColor || '',
      fontFamily: normalizeProfileFont(entry.fontFamily),
      nameFontStyle: normalizeFontStyle(entry.nameFontStyle || entry.fontStyle),
      nameFontSize: Math.max(13, Math.min(18, Number(entry.nameFontSize) || 14)),
      nameStyleMode: entry.nameStyleMode || 'solid',
      nameGradient: entry.nameGradient || 'gold_royal',
      avatarUrl: entry.avatarUrl,
      avatarFrame: entry.avatarFrame,
      nameplateStyle: entry.nameplateStyle,
      nameShine: entry.nameShine || 'none',
      nameAnim: entry.nameAnim || 'none',
      nameAnimSpeed: entry.nameAnimSpeed || 'normal',
      vipWings: Boolean(entry.vipWings),
      isGhosted: Boolean(entry.isGhosted),
      isShadowMuted: Boolean(entry.isShadowMuted || guestShadowMutedKeys.has(entry.key)),
      isFrozen: Boolean(entry.isFrozen || guestFrozenKeys.has(entry.key)),
      activityPoints: Number(entry.activityPoints) || 0,
      roomId: entry.roomId || null,
      roomName: rm ? rm.name : ''
    });
  }
  const virtualUsers = getActiveVirtualMembersForRooms();
  for (const vu of virtualUsers) {
    byKey.set(vu.key, {
      key: vu.key,
      virtualId: vu.virtualId,
      userId: null,
      isGuest: false,
      isVirtual: true,
      name: vu.name,
      role: vu.role,
      nameColor: vu.nameColor,
      avatarUrl: vu.avatarUrl || '',
      avatarFrame: vu.avatarFrame || 'none',
      nameplateStyle: vu.nameplateStyle || 'default',
      nameShine: vu.nameShine || 'none',
      nameAnim: vu.nameAnim || 'none',
      nameAnimSpeed: vu.nameAnimSpeed || 'normal',
      vipWings: Boolean(vu.vipWings),
      isStealth: false,
      isHidden: false,
      activityPoints: Number(vu.activityPoints) || 0,
      roomId: vu.roomId || null,
      roomName: vu.roomName || ''
    });
  }
  return [...byKey.values()].map(toLightUserCopy).sort(
    (a, b) =>
      (b.role === 'site_owner' ? 1 : 0) - (a.role === 'site_owner' ? 1 : 0) ||
      db.getRankSortWeight(b.role) - db.getRankSortWeight(a.role) ||
      a.name.localeCompare(b.name, 'ar')
  );
}

function buildPersistentMembersList(viewerIsOwner = false) {
  const onlineByKey = new Map();
  for (const entry of onlinePresenceMap.values()) {
    if (viewerIsOwner || !isStealthEntry(entry)) onlineByKey.set(entry.key, entry);
  }
  const registered = db.getAllRegisteredUsers().map((u) => {
    const key = `user:${u.id}`;
    const isStealth = isUserStealth(u);
    const live = onlineByKey.get(key);
    return {
      key,
      userId: u.id,
      isGuest: false,
      name: db.getEffectiveName(u),
      role: u.role,
      isSupremeOwner: db.isSupremeOwnerEmail(u.email),
      avatarUrl: u.avatar_url || '',
      avatarFrame: u.avatar_frame || 'none',
      nameplateStyle: u.nameplate_style || 'default',
      nameShine: u.name_shine || 'none',
      nameAnim: normalizeNameAnim(u.name_anim),
      nameAnimSpeed: normalizeNameAnimSpeed(u.name_anim_speed),
      vipWings: Boolean(u.vip_wings),
      isGhosted: Boolean(u.is_ghosted),
      isStealth,
      isHidden: isStealth,
      level: Number(db.getRankPower(u.role) || 2),
      nameColor: u.name_bg_color ? u.name_color || '#0f172a' : ensureDarkReadableColor(u.name_color, '#0f172a'),
      nameBgColor: u.name_bg_color || '',
      neonColor: u.neon_color || '',
      fontFamily: normalizeProfileFont(u.font_family),
      nameFontStyle: normalizeFontStyle(u.name_font_style || u.font_style),
      nameFontSize: Math.max(13, Math.min(18, Number(u.name_font_size) || 14)),
      nameStyleMode: ['solid', 'gradient', 'glow'].includes(String(u.name_style_mode)) ? String(u.name_style_mode) : 'solid',
      nameGradient: u.name_gradient || 'gold_royal',
      coins: Number(u.coins) || 0,
      activityPoints: Number(u.activity_points) || 0,
      roomId: live?.roomId || null,
      online: (viewerIsOwner || !isStealth) && Boolean(live)
    };
  });

  const guestRank = db.getRankByKey('guest');
  const registeredKeys = new Set(registered.map((m) => m.key));
  const guests = db.getAllGuests()
    .filter((g) => g && g.key && !registeredKeys.has(g.key))
    .slice(0, 120)
    .map((g) => {
      const live = onlineByKey.get(g.key);
      return {
        key: g.key,
        userId: null,
        isGuest: true,
        name: g.name || 'زائر',
        role: 'guest',
        avatarUrl: g.avatar_url || '',
        avatarFrame: g.avatar_frame || 'none',
        nameplateStyle: g.nameplate_style || 'default',
        nameShine: g.name_shine || 'none',
        nameAnim: normalizeNameAnim(g.name_anim),
        nameAnimSpeed: normalizeNameAnimSpeed(g.name_anim_speed),
        vipWings: false,
        isGhosted: false,
        isStealth: false,
        isHidden: false,
        level: Number(guestRank?.power || 1),
        nameColor: g.name_bg_color ? g.name_color || '#0f172a' : ensureDarkReadableColor(g.name_color, '#0f172a'),
        nameBgColor: g.name_bg_color || '',
        neonColor: g.neon_color || '',
        fontFamily: normalizeProfileFont(g.font_family),
        nameFontStyle: normalizeFontStyle(g.font_style),
        nameFontSize: Math.max(13, Math.min(18, Number(g.name_font_size) || 14)),
        nameStyleMode: ['solid', 'gradient', 'glow'].includes(String(g.name_style_mode)) ? String(g.name_style_mode) : 'solid',
        nameGradient: g.name_gradient || 'gold_royal',
        coins: 0,
        activityPoints: 0,
        roomId: live?.roomId || null,
        online: Boolean(live)
      };
    });

  return [...registered, ...guests]
    .filter((m) => viewerIsOwner || !m.isStealth)
    .map(toLightUserCopy)
    .sort(
      (a, b) =>
        (b.online ? 1 : 0) - (a.online ? 1 : 0) ||
        (b.role === 'site_owner' ? 1 : 0) - (a.role === 'site_owner' ? 1 : 0) ||
        db.getRankSortWeight(b.role) - db.getRankSortWeight(a.role) ||
        String(a.name || '').localeCompare(String(b.name || ''), 'ar')
    );
}

function computeRoomOnlineCountMap(viewerIsOwner = false) {
  const virtualUsers = getActiveVirtualMembersForRooms();
  const roomKeyMap = new Map();
  for (const e of onlinePresenceMap.values()) {
    if (!e || !e.roomId) continue;
    if (!viewerIsOwner && isStealthEntry(e)) continue;
    let set = roomKeyMap.get(e.roomId);
    if (!set) {
      set = new Set();
      roomKeyMap.set(e.roomId, set);
    }
    set.add(e.key);
  }
  for (const vu of virtualUsers) {
    if (!vu || !vu.roomId) continue;
    let set = roomKeyMap.get(vu.roomId);
    if (!set) {
      set = new Set();
      roomKeyMap.set(vu.roomId, set);
    }
    set.add(vu.key);
  }
  return roomKeyMap;
}

function buildRoomsPayload(viewerIsOwner = false) {
  const boost = Math.max(0, Number(db.getSiteSettings().online_boost) || 0);
  const roomKeyMap = computeRoomOnlineCountMap(viewerIsOwner);
  return db.getAllRooms().map((r) => {
    const pub = toLightRoomCopy(db.sanitizeRoomForPublic(r));
    const activeCount = roomKeyMap.get(r.id)?.size || 0;
    return {
      ...pub,
      realOnlineCount: activeCount,
      onlineCount: activeCount + boost
    };
  });
}

function buildPublicPresenceDoc(entry) {
  if (!entry) return null;
  const rm = entry.roomId ? db.getRoomById(entry.roomId) : null;
  const rankObj = db.getRankByKey(entry.role);
  return {
    key: entry.key,
    userId: entry.userId || null,
    firebaseUid: entry.firebaseUid || '',
    isGuest: Boolean(entry.isGuest),
    isVirtual: Boolean(entry.isVirtual),
    name: entry.name,
    displayName: entry.displayName || entry.name,
    username: entry.username || entry.name,
    role: entry.role || (entry.isGuest ? 'guest' : 'member'),
    rank: rankObj,
    level: Number(rankObj?.power || (entry.isGuest ? 1 : 2)),
    chatLevel: entry.isGuest ? 1 : (typeof getUserChatLevelValue === 'function' ? (getUserChatLevelValue(entry.key) || 1) : 1),
    nameColor: entry.nameColor || '#0f172a',
    textColor: entry.textColor || '#0f172a',
    nameBgColor: entry.nameBgColor || '',
    neonColor: entry.neonColor || '',
    fontFamily: normalizeProfileFont(entry.fontFamily),
    fontStyle: normalizeFontStyle(entry.fontStyle),
    nameFontStyle: normalizeFontStyle(entry.nameFontStyle || entry.fontStyle),
    fontSize: Math.max(13, Math.min(17, Number(entry.fontSize) || 14)),
    nameFontSize: Math.max(13, Math.min(18, Number(entry.nameFontSize) || 14)),
    nameStyleMode: entry.nameStyleMode || 'solid',
    nameGradient: entry.nameGradient || 'gold_royal',
    avatarUrl: entry.avatarUrl || '',
    coverUrl: entry.coverUrl || '',
    avatarFrame: entry.avatarFrame || 'none',
    nameplateStyle: entry.nameplateStyle || 'default',
    nameShine: entry.nameShine || 'none',
    nameAnim: entry.nameAnim || 'none',
    nameAnimSpeed: entry.nameAnimSpeed || 'normal',
    profileBgEffect: entry.profileBgEffect || 'none',
    vipWings: Boolean(entry.vipWings),
    profileMusic: entry.profileMusic || '',
    bio: entry.bio || '',
    statusText: entry.statusText || '',
    age: entry.age || '',
    gender: entry.gender || '',
    country: entry.country || '',
    allowCalls: entry.allowCalls !== false,
    allowPm: entry.allowPm !== false,
    likesCount: Number(entry.likesCount) || 0,
    ratingAvg: Number(entry.ratingAvg) || 5.0,
    ratingCount: Number(entry.ratingCount) || 0,
    isStealth: isStealthEntry(entry),
    isHidden: isStealthEntry(entry),
    isGhosted: Boolean(entry.isGhosted),
    isShadowMuted: Boolean(entry.isShadowMuted || guestShadowMutedKeys.has(entry.key)),
    isFrozen: Boolean(entry.isFrozen || guestFrozenKeys.has(entry.key)),
    coins: Number(entry.coins) || 0,
    vipFamily: entry.vipFamily || '',
    activityPoints: Number(entry.activityPoints) || 0,
    giftsReceived: Number(entry.giftsReceived) || 0,
    giftsSent: Number(entry.giftsSent) || 0,
    roomId: entry.roomId || null,
    roomName: rm ? rm.name : '',
    typingInRoom: entry.typingInRoom || '',
    typingAt: Number(entry.typingAt) || 0,
    lastSeenMs: Number(entry.lastSeenMs) || Date.now()
  };
}

function flushEntryStaffPresence(entry, nowMs = Date.now()) {
  if (!entry || entry.isGuest) return;
  const prevMs = Number(entry.staffTrackedAtMs) || nowMs;
  const delta = nowMs - prevMs;
  if (!entry.staffTrackedAtMs) {
    entry.staffTrackedAtMs = nowMs;
    return;
  }
  if (delta >= 5000) {
    entry.staffTrackedAtMs = nowMs;
    db.recordStaffPresenceDelta(entry, Math.min(delta, 180000));
  }
}

function isStaffPmExempt(entry) {
  if (!entry) return false;
  if (entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email)) return true;
  if (entry.isGuest) return false;
  return (
    canDo(entry.role, 'access_panel') ||
    canDo(entry.role, 'mute') ||
    canDo(entry.role, 'kick') ||
    canDo(entry.role, 'ban') ||
    canDo(entry.role, 'manage_rooms') ||
    canDo(entry.role, 'set_rank')
  );
}

const MULTI_ACCOUNT_ALERT_MAX = 100;
const MULTI_ACCOUNT_ALERT_TTL_MS = 30 * 60 * 1000;
const multiAccountAlertCache = new Map();

function pruneMultiAccountAlertCache(now = Date.now()) {
  for (const [k, ts] of multiAccountAlertCache.entries()) {
    if (!ts || now - Number(ts) > MULTI_ACCOUNT_ALERT_TTL_MS) {
      multiAccountAlertCache.delete(k);
    }
  }
  while (multiAccountAlertCache.size > MULTI_ACCOUNT_ALERT_MAX) {
    const oldestKey = multiAccountAlertCache.keys().next().value;
    if (oldestKey === undefined) break;
    multiAccountAlertCache.delete(oldestKey);
  }
}

function normalizeMultiAccountIp(rawIp) {
  let ip = String(rawIp || '').trim().toLowerCase();
  if (!ip) return '';
  if (ip.startsWith('::ffff:')) ip = ip.slice(7);
  if (ip === 'unknown' || ip === 'null' || ip === 'undefined') return '';
  return ip;
}

function normalizeMultiAccountToken(rawVal) {
  const v = String(rawVal || '').trim();
  if (v.length < 6) return '';
  const low = v.toLowerCase();
  if (low === 'unknown' || low === 'null' || low === 'undefined') return '';
  return v;
}

function checkAndNotifyOwnerMultiAccount(entry) {
  if (!entry || !entry.key || entry.isVirtual) return;
  const entryDevice = normalizeMultiAccountToken(entry.deviceId);
  const entryFp = normalizeMultiAccountToken(entry.fingerprint);
  const entryIp = normalizeMultiAccountIp(entry.ipAddress);
  if (!entryDevice && !entryFp && !entryIp) return;

  const newName = String(entry.name || '').trim();
  const newNameNorm = newName.toLowerCase();
  if (!newNameNorm) return;

  const now = Date.now();
  const matches = [];
  for (const other of onlinePresenceMap.values()) {
    if (!other || !other.key || other.isVirtual || other.key === entry.key) continue;
    const sockSet = userSocketsMap.get(other.key);
    const hasLiveSocket = Boolean(sockSet && sockSet.size > 0);
    const otherSeen = Math.max(Number(other.lastHeartbeat || 0), Number(other.lastSeenMs || 0));
    const isActiveOnline = hasLiveSocket || (otherSeen > 0 && now - otherSeen <= PRESENCE_GRACE_MS);
    if (!isActiveOnline) continue;

    const prevName = String(other.name || '').trim();
    const prevNameNorm = prevName.toLowerCase();
    if (!prevNameNorm || prevNameNorm === newNameNorm) continue;

    const otherDevice = normalizeMultiAccountToken(other.deviceId);
    const otherFp = normalizeMultiAccountToken(other.fingerprint);
    const otherIp = normalizeMultiAccountIp(other.ipAddress);
    const matchedDevice = Boolean(entryDevice && otherDevice && entryDevice === otherDevice);
    const matchedFp = Boolean(entryFp && otherFp && entryFp === otherFp);
    const matchedIp = Boolean(entryIp && otherIp && entryIp === otherIp);
    if (!matchedDevice && !matchedFp && !matchedIp) continue;

    const identitySignal = matchedDevice
      ? `dev:${entryDevice}`
      : matchedFp
        ? `fp:${entryFp}`
        : `ip:${entryIp}`;
    const priority = matchedDevice ? 3 : matchedFp ? 2 : 1;
    const pairKey = `${identitySignal}::${[String(entry.key), String(other.key)].sort().join('|')}`;
    matches.push({
      other,
      prevName,
      pairKey,
      priority,
      joinedAt: Number(other.staffTrackedAtMs || other.lastSeenMs || other.lastHeartbeat || now)
    });
  }

  if (!matches.length) return;
  pruneMultiAccountAlertCache(now);

  for (const m of matches) {
    if (multiAccountAlertCache.has(m.pairKey)) {
      multiAccountAlertCache.delete(m.pairKey);
      multiAccountAlertCache.set(m.pairKey, now);
      return;
    }
  }

  matches.sort((a, b) => (b.priority - a.priority) || (a.joinedAt - b.joinedAt));
  const best = matches[0];

  for (const m of matches) {
    while (multiAccountAlertCache.size >= MULTI_ACCOUNT_ALERT_MAX) {
      const oldestKey = multiAccountAlertCache.keys().next().value;
      if (oldestKey === undefined) break;
      multiAccountAlertCache.delete(oldestKey);
    }
    multiAccountAlertCache.set(m.pairKey, now);
  }

  const title = '⚠️ تنبيه أمني: دخول متعدد من نفس الجهاز';
  const body = `⚠️ تنبيه أمني: الحساب ${newName} دخل من نفس جهاز العضو ${best.prevName}`;
  const ownerUsers = db
    .getAllRegisteredUsers()
    .filter((u) => u && (u.role === 'site_owner' || db.isSupremeOwnerEmail(u.email)));
  for (const owner of ownerUsers) {
    const ownerKey = `user:${owner.id}`;
    const notif = db.addNotification({
      targetKey: ownerKey,
      title,
      body,
      category: 'security_multi_account'
    });
    emitNotificationToUser(null, ownerKey, notif);
  }
  if (ownerUsers.length) {
    db.flushWrites().catch(() => {});
  }
}

function upsertOnlinePresence(authUser, telemetry = {}, roomId = null, extra = {}) {
  if (!authUser || !authUser.key) return null;
  const existing = onlinePresenceMap.get(authUser.key) || {};
  const nextRoomId = roomId !== undefined && roomId !== null ? roomId : (existing.roomId || 'general');
  const resolvedFuid = String(
    extra.firebaseUid ||
    authUser.firebaseUid ||
    existing.firebaseUid ||
    (authUser.userId ? db.findUserById(authUser.userId)?.firebase_uid || '' : '')
  ).trim();
  const entry = {
    ...existing,
    ...authUser,
    firebaseUid: resolvedFuid,
    roomId: nextRoomId,
    ipAddress: telemetry.ip || existing.ipAddress || '',
    deviceId: telemetry.deviceId || existing.deviceId || '',
    fingerprint: telemetry.fingerprint || existing.fingerprint || '',
    userAgent: telemetry.userAgent || existing.userAgent || '',
    country: telemetry.country || authUser.country || existing.country || '',
    isShadowMuted: authUser.isGuest ? guestShadowMutedKeys.has(authUser.key) : Boolean(authUser.isShadowMuted),
    isFrozen: authUser.isGuest ? guestFrozenKeys.has(authUser.key) : Boolean(authUser.isFrozen),
    lastSeenMs: Date.now(),
    lastHeartbeat: Date.now(),
    staffTrackedAtMs: existing.staffTrackedAtMs || Date.now(),
    ...extra
  };
  onlinePresenceMap.set(authUser.key, entry);
  try {
    checkAndNotifyOwnerMultiAccount(entry);
  } catch {
    // ignore multi-account check errors so entry never slows down
  }
  db.syncOnlinePresenceDoc(buildPublicPresenceDoc(entry));
  if (!entry.isGuest && entry.userId) {
    const row = db.findUserById(entry.userId);
    if (row) db.syncUserStateDoc(row);
  }
  if (entry.roomId) broadcastRoomUsers(entry.roomId);
  broadcastGlobalOnlineUsers();
  broadcastRoomsList();
  scheduleBroadcastPersistentMembers();
  return entry;
}

function removeOnlinePresence(targetKey) {
  const key = String(targetKey || '').trim();
  if (!key) return;
  const existing = onlinePresenceMap.get(key);
  if (existing) flushEntryStaffPresence(existing, Date.now());
  if (key.startsWith('user:')) {
    const uid = Number(key.slice(5));
    if (uid) db.updateUserLastSeen(uid, Date.now());
  }
  onlinePresenceMap.delete(key);
  recentRoomPresence.delete(key);
  for (const wKey of [...welcomeBotLastRoomWelcome.keys()]) {
    if (wKey.startsWith(`${key}:`)) welcomeBotLastRoomWelcome.delete(wKey);
  }
  db.removeOnlinePresenceDoc(key);
  if (typeof releaseAllUserMicsAndYoutube === 'function') {
    releaseAllUserMicsAndYoutube(key);
  }
  if (typeof endConfessionChairIfGuestLeft === 'function') {
    endConfessionChairIfGuestLeft(key, null, 'disconnected');
  }
  if (existing?.roomId) {
    pauseQuizBotIfRoomEmpty(existing.roomId);
    broadcastRoomUsers(existing.roomId);
  }
  broadcastGlobalOnlineUsers();
  broadcastRoomsList();
  scheduleBroadcastPersistentMembers();
}

// ==========================================
// CONFESSION CHAIR (كرسي الاعتراف) — RAM-ONLY ENGINE
// ==========================================
const CONFESSION_SETTINGS_FILE = path.join(__dirname, 'data', 'confession_chair_settings.json');
const CONFESSION_MAX_QUEUE = 20;
const CONFESSION_QA_MARKER = '[[CONFESSION_QA]]';
const confessionChairsByRoom = new Map(); // roomId -> session object

let confessionChairConfig = {
  rewardRuby: 50,
  targetQuestions: 5
};

try {
  if (fs.existsSync(CONFESSION_SETTINGS_FILE)) {
    const parsedCfg = JSON.parse(fs.readFileSync(CONFESSION_SETTINGS_FILE, 'utf8'));
    if (parsedCfg && typeof parsedCfg === 'object') {
      confessionChairConfig = {
        rewardRuby: Math.max(0, Math.min(100000, Math.floor(Number.isFinite(Number(parsedCfg.rewardRuby)) ? Number(parsedCfg.rewardRuby) : 50))),
        targetQuestions: Math.max(1, Math.min(50, Math.floor(Number(parsedCfg.targetQuestions) || 5)))
      };
    }
  }
} catch {
  // fallback to defaults
}

function saveConfessionChairConfigLocal() {
  try {
    fs.mkdirSync(path.dirname(CONFESSION_SETTINGS_FILE), { recursive: true });
    fs.writeFileSync(CONFESSION_SETTINGS_FILE, JSON.stringify(confessionChairConfig, null, 2), 'utf8');
  } catch (err) {
    console.error('[ConfessionChair] Failed to save config file:', err?.message || err);
  }
}

function toLightConfessionChairState(session) {
  if (!session || !session.active) return null;
  const liveGuest = onlinePresenceMap.get(session.guestKey);
  const rankObj = db.getRankByKey(liveGuest?.role || session.guestRole || 'member');
  const rawAvatar = liveGuest?.avatarUrl || session.guestAvatar || '';
  const userBase = resolveUserMediaRouteBase({ key: session.guestKey, avatarUrl: rawAvatar });
  let lightAvatar = rawAvatar;
  if (isDataImageUrl(rawAvatar)) {
    lightAvatar = userBase
      ? toLightMediaUrl(rawAvatar, `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/avatar`, `${userBase.type}:${userBase.id}:avatar`)
      : '';
  }
  return {
    active: true,
    sessionId: session.sessionId,
    roomId: session.roomId,
    guestKey: session.guestKey,
    guestUserId: session.guestUserId || null,
    guestIsGuest: Boolean(session.guestIsGuest),
    guestName: liveGuest?.name || session.guestName || 'ضيف',
    guestRole: liveGuest?.role || session.guestRole || 'member',
    guestRankLabel: rankObj?.label || '',
    guestRankColor: rankObj?.color || '#fbbf24',
    guestAvatar: lightAvatar || '',
    guestFrame: (liveGuest?.avatarFrame && !isDataImageUrl(liveGuest.avatarFrame)) ? liveGuest.avatarFrame : (session.guestFrame || 'none'),
    answeredCount: Number(session.answeredCount) || 0,
    targetQuestions: Number(session.targetQuestions) || 5,
    rewardRuby: Number(session.rewardRuby) || 0,
    rewardClaimed: Boolean(session.rewardClaimed),
    queueCount: Array.isArray(session.questions) ? session.questions.length : 0,
    maxQueue: CONFESSION_MAX_QUEUE,
    startedAt: session.startedAt || Date.now()
  };
}

function getPublicConfessionChairState(roomId) {
  const rid = String(roomId || '').trim();
  if (!rid) return null;
  const sess = confessionChairsByRoom.get(rid);
  if (!sess || !sess.active) return null;
  return toLightConfessionChairState(sess);
}

function getConfessionChairQuestionsSnapshot(session) {
  if (!session || !Array.isArray(session.questions)) return [];
  return session.questions.map((q) => ({
    id: q.id,
    askerKey: q.askerKey,
    askerName: q.askerName,
    askerRole: q.askerRole || 'member',
    text: q.text,
    createdAt: q.createdAt
  }));
}

function broadcastConfessionChairToRoom(roomId) {
  if (!io || !roomId) return;
  const chair = getPublicConfessionChairState(roomId);
  io.to(roomId).emit('admin_sync', {
    kind: 'confession_chair',
    roomId,
    chair
  });
}

function broadcastConfessionChairQuestions(session) {
  if (!session || !session.roomId) return;
  const questions = getConfessionChairQuestionsSnapshot(session);
  if (session.guestKey) {
    emitToUserKey(session.guestKey, 'admin_sync', {
      kind: 'confession_questions',
      roomId: session.roomId,
      sessionId: session.sessionId,
      questions
    });
  }
  emitAdminSyncEvent('confession_chair_admin', {
    roomId: session.roomId,
    sessionId: session.sessionId,
    queueCount: questions.length,
    answeredCount: Number(session.answeredCount) || 0
  });
}

function endConfessionChairSession(roomId, reason = 'admin') {
  const rid = String(roomId || '').trim();
  if (!rid) return null;
  const sess = confessionChairsByRoom.get(rid);
  if (!sess) return null;
  sess.active = false;
  confessionChairsByRoom.delete(rid);
  if (sess.guestKey) {
    emitToUserKey(sess.guestKey, 'admin_sync', {
      kind: 'confession_questions',
      roomId: rid,
      sessionId: sess.sessionId,
      questions: []
    });
  }
  broadcastConfessionChairToRoom(rid);
  emitAdminSyncEvent('confession_chair_admin', { roomId: rid, ended: true, reason });

  let noticeText = `🪑 انتهت جلسة كرسي الاعتراف للضيف "${sess.guestName}".`;
  if (reason === 'left_room') {
    noticeText = `🪑 انتهت جلسة كرسي الاعتراف تلقائياً لمغادرة الضيف "${sess.guestName}" الغرفة.`;
  } else if (reason === 'disconnected') {
    noticeText = `🪑 انتهت جلسة كرسي الاعتراف تلقائياً لانقطاع اتصال الضيف "${sess.guestName}".`;
  }
  emitRoomNoticeMessage(rid, noticeText, {
    senderKey: 'system:notice',
    senderName: 'كرسي الاعتراف',
    clientMsgId: `conf_end:${sess.sessionId}:${Date.now()}`
  });
  return sess;
}

function endConfessionChairIfGuestLeft(guestKey, leavingRoomId = null, reason = 'left_room') {
  const key = String(guestKey || '').trim();
  if (!key || confessionChairsByRoom.size === 0) return;
  for (const [rid, sess] of [...confessionChairsByRoom.entries()]) {
    if (!sess || !sess.active || sess.guestKey !== key) continue;
    if (leavingRoomId && rid !== leavingRoomId) continue;
    endConfessionChairSession(rid, reason);
  }
}

function getAllActiveConfessionChairsForAdmin() {
  const list = [];
  for (const [rid, sess] of confessionChairsByRoom.entries()) {
    if (!sess || !sess.active) continue;
    const rm = db.getRoomById(rid);
    list.push({
      ...toLightConfessionChairState(sess),
      roomName: rm?.name || rid,
      questions: getConfessionChairQuestionsSnapshot(sess)
    });
  }
  return list;
}

function canManageConfessionChair(user) {
  if (!user) return false;
  if (user.role === 'site_owner' || db.isSupremeOwnerEmail(user.email)) return true;
  return Boolean(canDo(user.role, 'manage_rooms'));
}

app.get('/api/confession-chair/state', requireAuth, (req, res) => {
  const roomId = String(req.query?.roomId || req.authUser?.roomId || '').trim();
  if (!roomId) return res.json({ config: confessionChairConfig, chair: null, myQuestions: [] });
  const chair = getPublicConfessionChairState(roomId);
  const sess = confessionChairsByRoom.get(roomId);
  const canViewQueue = Boolean(
    sess &&
    sess.active &&
    (sess.guestKey === req.authUser.key || canManageConfessionChair(req.authUser))
  );
  return res.json({
    config: confessionChairConfig,
    chair,
    myQuestions: canViewQueue ? getConfessionChairQuestionsSnapshot(sess) : []
  });
});

app.post('/api/confession-chair/ask', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  const sess = confessionChairsByRoom.get(roomId);
  if (!sess || !sess.active) {
    return res.status(404).json({ error: 'لا توجد جلسة كرسي اعتراف نشطة حالياً في هذه الغرفة.' });
  }
  if (entry.roomId !== roomId) {
    return res.status(403).json({ error: 'يجب أن تكون متواجداً داخل نفس الغرفة لطرح سؤال.' });
  }
  if (entry.key === sess.guestKey) {
    return res.status(400).json({ error: 'لا يمكنك توجيه سؤال لنفسك أثناء جلوسك على الكرسي.' });
  }
  const activeMute = db.getActiveMute(entry.key, roomId);
  if (activeMute) {
    return res.status(403).json({ error: 'لا يمكنك إرسال أسئلة أثناء الكتم.' });
  }
  if (sess.questions.length >= CONFESSION_MAX_QUEUE) {
    return res.status(429).json({ error: `قائمة الأسئلة ممتلئة حالياً (الحد الأقصى ${CONFESSION_MAX_QUEUE} سؤالاً)، يرجى الانتظار حتى يجيب الضيف.` });
  }
  const rl = checkRateLimit(`conf_ask:${entry.key}`, 4, 15000);
  if (!rl.allowed) {
    return res.status(429).json({ error: `انتظر ${rl.retryAfterSec} ثانية قبل إرسال سؤال جديد.` });
  }
  const questionText = db.sanitizePlainText(String(req.body?.question || ''), 280);
  if (questionText.length < 2) {
    return res.status(400).json({ error: 'يرجى كتابة سؤال واضح (حرفين على الأقل).' });
  }
  const qItem = {
    id: `cq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    askerKey: entry.key,
    askerName: db.sanitizePlainText(entry.name || entry.displayName || 'عضو', 32) || 'عضو',
    askerRole: entry.role || 'member',
    text: questionText,
    createdAt: Date.now()
  };
  sess.questions.push(qItem);
  broadcastConfessionChairToRoom(roomId);
  broadcastConfessionChairQuestions(sess);
  return res.json({
    ok: true,
    queueCount: sess.questions.length,
    maxQueue: CONFESSION_MAX_QUEUE
  });
});

app.post('/api/confession-chair/answer', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  const questionId = String(req.body?.questionId || '').trim();
  const sess = confessionChairsByRoom.get(roomId);
  if (!sess || !sess.active) {
    return res.status(404).json({ error: 'لا توجد جلسة كرسي اعتراف نشطة حالياً.' });
  }
  if (entry.key !== sess.guestKey) {
    return res.status(403).json({ error: 'الإجابة متاحة للضيف الجالس على الكرسي فقط.' });
  }
  const qIdx = sess.questions.findIndex((q) => q.id === questionId);
  if (qIdx === -1) {
    return res.status(404).json({ error: 'هذا السؤال لم يعد موجوداً أو تم تخطيه.' });
  }
  const answerText = db.sanitizePlainText(String(req.body?.answer || ''), 500);
  if (!answerText) {
    return res.status(400).json({ error: 'يرجى كتابة إجابتك قبل الإرسال.' });
  }
  const [questionObj] = sess.questions.splice(qIdx, 1);
  sess.answeredCount = (Number(sess.answeredCount) || 0) + 1;

  const qaPayload = {
    askerName: questionObj.askerName,
    askerRole: questionObj.askerRole || 'member',
    question: questionObj.text,
    answer: answerText,
    guestName: entry.name || sess.guestName,
    answeredCount: sess.answeredCount,
    targetQuestions: sess.targetQuestions
  };
  const encodedContent = `${CONFESSION_QA_MARKER}${JSON.stringify(qaPayload)}`;
  db.addMessage({
    roomId,
    senderKey: entry.key,
    senderName: entry.name || sess.guestName,
    senderRole: entry.role || sess.guestRole || 'member',
    nameColor: entry.nameColor || '#fbbf24',
    textColor: '#f8fafc',
    avatarUrl: entry.avatarUrl || '',
    avatarFrame: (entry.avatarFrame && !isDataImageUrl(entry.avatarFrame)) ? entry.avatarFrame : 'none',
    nameplateStyle: entry.nameplateStyle || 'default',
    nameShine: entry.nameShine || 'none',
    msgType: 'text',
    clientMsgId: `conf_qa:${questionObj.id}`,
    content: encodedContent
  });

  let rewardGranted = false;
  let grantedAmount = 0;
  if (
    !sess.rewardClaimed &&
    sess.answeredCount >= sess.targetQuestions &&
    !sess.guestIsGuest &&
    Number(sess.guestUserId) > 0 &&
    Number(sess.rewardRuby) > 0
  ) {
    sess.rewardClaimed = true;
    grantedAmount = Number(sess.rewardRuby);
    const updatedUser = db.adjustUserCoins(sess.guestUserId, grantedAmount);
    if (updatedUser) {
      rewardGranted = true;
      syncUserPresence(sess.guestUserId);
      flushWritesNonBlocking(600);
      emitRoomNoticeMessage(
        roomId,
        `🎉 مبروك! أتمّ الضيف "${sess.guestName}" الإجابة على (${sess.targetQuestions}) أسئلة على كرسي الاعتراف وحصل على مكافأة (+${grantedAmount} روبي) 💎`,
        {
          senderKey: 'system:notice',
          senderName: 'كرسي الاعتراف',
          clientMsgId: `conf_reward:${sess.sessionId}`
        }
      );
      emitAdminSyncEvent('coins_updated', { userId: sess.guestUserId, coins: Number(updatedUser.coins) || 0 });
    }
  }

  broadcastConfessionChairToRoom(roomId);
  broadcastConfessionChairQuestions(sess);

  return res.json({
    ok: true,
    chair: toLightConfessionChairState(sess),
    questions: getConfessionChairQuestionsSnapshot(sess),
    rewardGranted,
    grantedAmount
  });
});

app.post('/api/confession-chair/skip', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  const questionId = String(req.body?.questionId || '').trim();
  const sess = confessionChairsByRoom.get(roomId);
  if (!sess || !sess.active) {
    return res.status(404).json({ error: 'لا توجد جلسة كرسي اعتراف نشطة حالياً.' });
  }
  const isAllowed = entry.key === sess.guestKey || canManageConfessionChair(entry);
  if (!isAllowed) {
    return res.status(403).json({ error: 'تخطي أو حذف السؤال متاح للضيف أو الإدارة فقط.' });
  }
  const qIdx = sess.questions.findIndex((q) => q.id === questionId);
  if (qIdx === -1) {
    return res.status(404).json({ error: 'السؤال غير موجود.' });
  }
  sess.questions.splice(qIdx, 1);
  broadcastConfessionChairToRoom(roomId);
  broadcastConfessionChairQuestions(sess);
  return res.json({
    ok: true,
    queueCount: sess.questions.length,
    questions: getConfessionChairQuestionsSnapshot(sess)
  });
});

app.get('/api/admin/confession-chair', requirePanelAccess, (req, res) => {
  if (!canManageConfessionChair(req.authUser)) {
    return res.status(403).json({ error: 'ليس لديك صلاحية إدارة كرسي الاعتراف.' });
  }
  const rooms = db.getAllRooms().map((r) => ({ id: r.id, name: r.name }));
  const onlineByRoom = {};
  for (const e of onlinePresenceMap.values()) {
    if (!e || !e.roomId || e.isVirtual) continue;
    const keyStr = String(e.key || '');
    if (!keyStr || keyStr.startsWith('virtual:') || keyStr.startsWith('system:')) continue;
    if (!onlineByRoom[e.roomId]) onlineByRoom[e.roomId] = [];
    onlineByRoom[e.roomId].push({
      key: keyStr,
      userId: e.userId || null,
      isGuest: Boolean(e.isGuest),
      name: e.name || e.displayName || 'عضو',
      role: e.role || 'member',
      rankLabel: db.getRankByKey(e.role || 'member')?.label || ''
    });
  }
  return res.json({
    config: confessionChairConfig,
    rooms,
    activeChairs: getAllActiveConfessionChairsForAdmin(),
    onlineByRoom
  });
});

app.post('/api/admin/confession-chair/settings', requirePanelAccess, (req, res) => {
  if (!canManageConfessionChair(req.authUser)) {
    return res.status(403).json({ error: 'ليس لديك صلاحية تعديل إعدادات كرسي الاعتراف.' });
  }
  const rewardRuby = Math.max(0, Math.min(100000, Math.floor(Number(req.body?.rewardRuby) || 0)));
  const targetQuestions = Math.max(1, Math.min(50, Math.floor(Number(req.body?.targetQuestions) || 5)));
  confessionChairConfig = { rewardRuby, targetQuestions };
  saveConfessionChairConfigLocal();
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تحديث إعدادات كرسي الاعتراف',
    targetKey: 'confession_chair',
    details: `المكافأة: ${rewardRuby} روبي • الأسئلة المطلوبة: ${targetQuestions}`
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: 'إعدادات كرسي الاعتراف',
    roomName: 'الكل'
  });
  emitAdminSyncEvent('confession_chair_admin', { settingsUpdated: true });
  return res.json({ ok: true, config: confessionChairConfig });
});

app.post('/api/admin/confession-chair/seat', requirePanelAccess, (req, res) => {
  if (!canManageConfessionChair(req.authUser)) {
    return res.status(403).json({ error: 'ليس لديك صلاحية تعيين ضيف على كرسي الاعتراف.' });
  }
  const roomId = String(req.body?.roomId || '').trim();
  const targetKey = String(req.body?.targetKey || '').trim();
  const rm = db.getRoomById(roomId);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const targetEntry = onlinePresenceMap.get(targetKey);
  if (!targetEntry || targetEntry.isVirtual) {
    return res.status(404).json({ error: 'هذا العضو غير متصل حالياً.' });
  }
  if (targetEntry.roomId !== roomId) {
    return res.status(400).json({ error: 'العضو المحدد ليس متواجداً حالياً في هذه الغرفة.' });
  }

  // End any previous session for this room or this user
  if (confessionChairsByRoom.has(roomId)) {
    endConfessionChairSession(roomId, 'admin');
  }
  endConfessionChairIfGuestLeft(targetEntry.key, null, 'admin');

  const rawAv = targetEntry.avatarUrl || '';
  const userBase = resolveUserMediaRouteBase(targetEntry);
  const lightAv = isDataImageUrl(rawAv) && userBase
    ? toLightMediaUrl(rawAv, `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/avatar`, `${userBase.type}:${userBase.id}:avatar`)
    : (isDataImageUrl(rawAv) ? '' : rawAv);

  const session = {
    sessionId: `cc_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    roomId,
    active: true,
    guestKey: targetEntry.key,
    guestUserId: targetEntry.userId || null,
    guestIsGuest: Boolean(targetEntry.isGuest),
    guestName: targetEntry.name || targetEntry.displayName || 'ضيف',
    guestRole: targetEntry.role || 'member',
    guestAvatar: lightAv || '',
    guestFrame: (targetEntry.avatarFrame && !isDataImageUrl(targetEntry.avatarFrame)) ? targetEntry.avatarFrame : 'none',
    targetQuestions: confessionChairConfig.targetQuestions,
    rewardRuby: confessionChairConfig.rewardRuby,
    answeredCount: 0,
    rewardClaimed: false,
    questions: [],
    startedAt: Date.now(),
    startedBy: req.authUser.name
  };
  confessionChairsByRoom.set(roomId, session);

  broadcastConfessionChairToRoom(roomId);
  broadcastConfessionChairQuestions(session);
  emitRoomNoticeMessage(
    roomId,
    `🪑 بدأت جلسة كرسي الاعتراف! الضيف هو "${session.guestName}" — اسألوه الآن! (مكافأة إتمام ${session.targetQuestions} إجابات: ${session.rewardRuby} روبي)`,
    {
      senderKey: 'system:notice',
      senderName: 'كرسي الاعتراف',
      clientMsgId: `conf_start:${session.sessionId}`
    }
  );
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تعيين ضيف كرسي الاعتراف',
    targetKey: session.guestKey,
    targetName: session.guestName,
    details: `غرفة: ${rm.name} • مكافأة: ${session.rewardRuby} روبي • أسئلة: ${session.targetQuestions}`
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: `تعيين الضيف ${session.guestName} على كرسي الاعتراف`,
    roomName: rm.name
  });
  return res.json({
    ok: true,
    chair: toLightConfessionChairState(session),
    activeChairs: getAllActiveConfessionChairsForAdmin()
  });
});

app.post('/api/admin/confession-chair/end', requirePanelAccess, (req, res) => {
  if (!canManageConfessionChair(req.authUser)) {
    return res.status(403).json({ error: 'ليس لديك صلاحية إنهاء جلسة كرسي الاعتراف.' });
  }
  const roomId = String(req.body?.roomId || '').trim();
  const ended = endConfessionChairSession(roomId, 'admin');
  if (!ended) {
    return res.status(404).json({ error: 'لا توجد جلسة نشطة في هذه الغرفة.' });
  }
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'إنهاء جلسة كرسي الاعتراف',
    targetKey: ended.guestKey,
    targetName: ended.guestName,
    details: `غرفة: ${roomId}`
  });
  const endRoomObj = db.getRoomById(roomId);
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: `إنهاء جلسة كرسي الاعتراف للضيف ${ended.guestName}`,
    roomName: endRoomObj?.name || roomId
  });
  return res.json({ ok: true, activeChairs: getAllActiveConfessionChairsForAdmin() });
});

const roomUsersBroadcastTimers = new Map();
function flushBroadcastRoomUsers(roomId) {
  if (!io || !roomId) return;
  const kingKey = computeRoomKingKey(roomId);
  const publicPayload = {
    roomId,
    users: getRoomUsersList(roomId, false),
    roomKingKey: kingKey
  };
  let ownerPayload = null;
  for (const [key, sockSet] of userSocketsMap.entries()) {
    if (!sockSet || sockSet.size === 0) continue;
    const entry = onlinePresenceMap.get(key);
    if (!entry || entry.roomId !== roomId) continue;
    const isSup = isViewerSupremeOwner(entry);
    if (isSup && !ownerPayload) {
      ownerPayload = {
        roomId,
        users: getRoomUsersList(roomId, true),
        roomKingKey: kingKey
      };
    }
    const payload = isSup ? ownerPayload : publicPayload;
    for (const sock of sockSet) {
      try {
        sock.emit('room_users', payload);
      } catch {
        // ignore
      }
    }
  }
}

function broadcastRoomUsers(roomId) {
  if (!io || !roomId) return;
  bumpRoomUsersSeq(roomId);
  if (roomUsersBroadcastTimers.has(roomId)) return;
  const t = setTimeout(() => {
    roomUsersBroadcastTimers.delete(roomId);
    flushBroadcastRoomUsers(roomId);
  }, 160);
  if (typeof t.unref === 'function') t.unref();
  roomUsersBroadcastTimers.set(roomId, t);
}

let globalOnlineBroadcastTimer = null;
function flushBroadcastGlobalOnlineUsers() {
  if (!io) return;
  const publicList = buildGlobalOnlineUsers(false);
  const ownerList = hasConnectedOwnerSocket() ? buildGlobalOnlineUsers(true) : null;
  for (const [key, sockSet] of userSocketsMap.entries()) {
    if (!sockSet || sockSet.size === 0) continue;
    const entry = onlinePresenceMap.get(key);
    const list = (ownerList && isViewerSupremeOwner(entry)) ? ownerList : publicList;
    for (const sock of sockSet) {
      try {
        sock.emit('online_users', list);
      } catch {
        // ignore
      }
    }
  }
}

function broadcastGlobalOnlineUsers() {
  presenceSeq += 1;
  if (!io || globalOnlineBroadcastTimer) return;
  globalOnlineBroadcastTimer = setTimeout(() => {
    globalOnlineBroadcastTimer = null;
    flushBroadcastGlobalOnlineUsers();
  }, 400);
  if (typeof globalOnlineBroadcastTimer.unref === 'function') globalOnlineBroadcastTimer.unref();
}

let persistentMembersBroadcastTimer = null;
function broadcastPersistentMembers() {
  if (!io) return;
  const publicList = buildPersistentMembersList(false);
  const ownerList = hasConnectedOwnerSocket() ? buildPersistentMembersList(true) : null;
  for (const [key, sockSet] of userSocketsMap.entries()) {
    if (!sockSet || sockSet.size === 0) continue;
    const entry = onlinePresenceMap.get(key);
    const list = (ownerList && isViewerSupremeOwner(entry)) ? ownerList : publicList;
    for (const sock of sockSet) {
      try {
        sock.emit('persistent_members', list);
      } catch {
        // ignore
      }
    }
  }
}

function scheduleBroadcastPersistentMembers() {
  if (!io || persistentMembersBroadcastTimer) return;
  persistentMembersBroadcastTimer = setTimeout(() => {
    persistentMembersBroadcastTimer = null;
    broadcastPersistentMembers();
  }, 800);
  if (typeof persistentMembersBroadcastTimer.unref === 'function') persistentMembersBroadcastTimer.unref();
}

let roomsListBroadcastTimer = null;
function flushBroadcastRoomsList() {
  if (!io) return;
  const publicRooms = buildRoomsPayload(false);
  const ownerRooms = hasConnectedOwnerSocket() ? buildRoomsPayload(true) : null;
  for (const [key, sockSet] of userSocketsMap.entries()) {
    if (!sockSet || sockSet.size === 0) continue;
    const entry = onlinePresenceMap.get(key);
    const payload = (ownerRooms && isViewerSupremeOwner(entry)) ? ownerRooms : publicRooms;
    for (const sock of sockSet) {
      try {
        sock.emit('rooms', payload);
      } catch {
        // ignore
      }
    }
  }
}

function broadcastRoomsList() {
  roomsListSeq += 1;
  if (!io || roomsListBroadcastTimer) return;
  roomsListBroadcastTimer = setTimeout(() => {
    roomsListBroadcastTimer = null;
    flushBroadcastRoomsList();
  }, 350);
  if (typeof roomsListBroadcastTimer.unref === 'function') roomsListBroadcastTimer.unref();
}

function broadcastTypingUsers(roomId) {
  if (!io || !roomId) return;
  const now = Date.now();
  const users = [];
  for (const e of onlinePresenceMap.values()) {
    if (e.roomId === roomId && !isStealthEntry(e) && e.typingInRoom === roomId && now - (Number(e.typingAt) || 0) < 5000) {
      users.push(toLightUserCopy({
        key: e.key,
        name: e.name,
        avatarUrl: e.avatarUrl || '',
        role: e.role || 'member'
      }));
    }
  }
  io.to(roomId).emit('typing_users', { roomId, users });
}

function syncUserPresence(userId) {
  const row = db.findUserById(userId);
  if (!row) return;
  db.syncUserStateDoc(row);
  const mapped = mapUserRow(row);
  const existing = onlinePresenceMap.get(mapped.key);
  if (existing) {
    Object.assign(existing, mapped, { firebaseUid: row.firebase_uid || existing.firebaseUid || '' });
    db.syncOnlinePresenceDoc(buildPublicPresenceDoc(existing));
    if (existing.roomId) {
      const slots = roomMics.get(existing.roomId);
      if (Array.isArray(slots)) {
        let micChanged = false;
        for (const s of slots) {
          if (s && s.holderKey === mapped.key) {
            s.holderName = mapped.name;
            s.holderRole = mapped.role;
            s.holderAvatar = mapped.avatarUrl || '';
            micChanged = true;
          }
        }
        if (micChanged) syncRoomMicsToFirestore(existing.roomId);
      }
      broadcastRoomUsers(existing.roomId);
    }
  }
  emitToUserKey(mapped.key, 'session_patch', mapped);
  broadcastGlobalOnlineUsers();
  broadcastRoomsList();
  scheduleBroadcastPersistentMembers();
}

function syncUserAcrossSockets(_ioUnused, userId) {
  syncUserPresence(userId);
}

function emitNotificationToUser(_ioUnused, targetKey, notifObj) {
  if (!targetKey || !notifObj) return;
  if (targetKey === '*') {
    if (io) io.emit('notification', notifObj);
    return;
  }
  db.patchUserStateDoc(targetKey, {
    lastNotifAt: Date.now(),
    unreadNotifCount: db.getUnreadNotificationCount(targetKey)
  });
  emitToUserKey(targetKey, 'notification', notifObj);
}

// ==========================================
// SILENT PROFILE-LIKE DEDUP & OWNER FIRST-ENTRY NOTIFICATIONS (RAM)
// ==========================================
const sentProfileLikeNotifRamSet = new Set();
const PROFILE_LIKE_DEDUP_MAX = 5000;
const FIRST_ENTRY_SEEN_MAX = 500;
const FIRST_ENTRY_NOTIFS_MAX = 30;
const ADMIN_AUDIT_NOTIFS_MAX = 50;
const firstEntrySeenSet = new Set();
const ownerFirstEntryNotifs = [];
const ownerAdminAuditNotifs = [];

function recordFirstEntrySeenKey(seenKey) {
  const clean = String(seenKey || '').trim().slice(0, 180);
  if (!clean) return false;
  if (firstEntrySeenSet.has(clean)) return false;
  if (firstEntrySeenSet.size >= FIRST_ENTRY_SEEN_MAX) {
    const oldest = firstEntrySeenSet.values().next().value;
    if (oldest !== undefined) firstEntrySeenSet.delete(oldest);
  }
  firstEntrySeenSet.add(clean);
  return true;
}

function getSupremeOwnerUserKeys() {
  const keys = new Set();
  for (const u of db.getAllRegisteredUsers() || []) {
    if (u && u.id && (u.role === 'site_owner' || db.isSupremeOwnerEmail(u.email))) {
      keys.add(`user:${u.id}`);
    }
  }
  return Array.from(keys);
}

function notifyOwnerFirstEntry({ seenKey, name, entryType = 'guest' } = {}) {
  if (!recordFirstEntrySeenKey(seenKey)) return null;
  const cleanName = db.sanitizePlainText(String(name || (entryType === 'member' ? 'عضو جديد' : 'زائر جديد')), 40) || (entryType === 'member' ? 'عضو جديد' : 'زائر جديد');
  const nowMs = Date.now();
  const isMember = entryType === 'member';
  const notifId = `fe_${nowMs}_${crypto.randomBytes(2).toString('hex')}`;
  const notifObj = {
    id: notifId,
    target_key: 'owner',
    title: isMember ? '⭐ عضو جديد انضم للشات' : '👤 زائر جديد دخل الشات',
    body: isMember ? `⭐ انضم عضو جديد للشات: ${cleanName}` : `👤 انضم زائر جديد للشات: ${cleanName}`,
    entry_type: isMember ? 'member' : 'guest',
    entry_name: cleanName,
    category: 'owner_first_entry',
    silent: true,
    is_read: 0,
    timestamp: nowMs,
    created_at_ms: nowMs,
    created_at: new Date(nowMs).toISOString()
  };
  ownerFirstEntryNotifs.unshift(notifObj);
  if (ownerFirstEntryNotifs.length > FIRST_ENTRY_NOTIFS_MAX) {
    ownerFirstEntryNotifs.length = FIRST_ENTRY_NOTIFS_MAX;
  }
  const ownerKeys = getSupremeOwnerUserKeys();
  for (const ok of ownerKeys) {
    emitToUserKey(ok, 'notification', { ...notifObj, target_key: ok });
  }
  return notifObj;
}

function describeRoomPatchAuditAction(prevRoom, updatedRoom, patch = {}) {
  const parts = [];
  if (patch.name !== undefined && prevRoom && String(prevRoom.name || '') !== String(updatedRoom?.name || '')) {
    parts.push(`تغيير اسم الغرفة إلى ${String(updatedRoom?.name || '').trim()}`);
  }
  if (patch.imageUrl !== undefined || patch.iconUrl !== undefined || patch.image_url !== undefined || patch.icon !== undefined) {
    parts.push('تغيير أيقونة الغرفة');
  }
  if (
    patch.wallpaperUrl !== undefined ||
    patch.wallpaper_url !== undefined ||
    patch.bg_image_url !== undefined ||
    patch.bgImageUrl !== undefined ||
    patch.background !== undefined ||
    patch.bg !== undefined ||
    patch.bgTheme !== undefined ||
    patch.bgCustom !== undefined
  ) {
    parts.push('تغيير خلفية الغرفة');
  }
  if (patch.roomPassword !== undefined || patch.password !== undefined || patch.isLocked !== undefined || patch.is_locked !== undefined) {
    const lockedNow = Boolean(updatedRoom?.room_password || updatedRoom?.has_password || updatedRoom?.is_locked || patch.isLocked || patch.is_locked);
    parts.push(lockedNow ? 'قفل الغرفة' : 'فتح الغرفة');
  }
  if (patch.micsEnabled !== undefined || patch.mics_enabled !== undefined) {
    const micsOff = Number(updatedRoom?.mics_enabled ?? patch.micsEnabled ?? patch.mics_enabled) === 0;
    parts.push(micsOff ? 'قفل المايكات' : 'فتح المايكات');
  }
  if (patch.welcomeMessage !== undefined || patch.welcome_message !== undefined) {
    parts.push('تعديل رسالة الترحيب');
  }
  if (patch.description !== undefined) {
    parts.push('تعديل وصف الغرفة');
  }
  return parts.length ? parts.join('، ') : 'تعديل إعدادات الغرفة';
}

function resolveAuditActorLabel(actor, fallbackName = '') {
  const raw = fallbackName || actor?.name || actor?.displayName || actor?.username || 'إداري';
  return db.sanitizePlainText(String(raw), 48) || 'إداري';
}

function resolveAuditTargetLabel(targetKey, fallbackName = '') {
  if (fallbackName) {
    const cleaned = db.sanitizePlainText(String(fallbackName), 48);
    if (cleaned) return cleaned;
  }
  const tk = String(targetKey || '').trim();
  if (tk.startsWith('user:')) {
    const u = db.findUserById(Number(tk.replace('user:', '')));
    if (u) return db.sanitizePlainText(db.getEffectiveName(u), 48) || tk;
  } else if (tk.startsWith('guest:')) {
    const g = onlinePresenceMap.get(tk) || db.findGuestByKey(tk);
    if (g?.name) return db.sanitizePlainText(String(g.name), 48) || tk;
  }
  return db.sanitizePlainText(tk || 'عضو', 48) || 'عضو';
}

function notifyOwnerAdminAction({
  actor,
  actorName = '',
  actorRole = '',
  actorEmail = '',
  kind = 'penalty',
  actionLabel = 'إجراء إداري',
  targetName = '',
  targetKey = '',
  roomName = '',
  roomId = ''
} = {}) {
  try {
    const resolvedRole = String(actorRole || actor?.role || '').trim();
    const resolvedEmail = String(actorEmail || actor?.email || '').trim();
    // Exempt ONLY the primary supreme owner account (site_owner / supreme email).
    // All other ranks (including co_owner, super_owner, owner, manager, etc.) are audited.
    if (resolvedRole === 'site_owner' || db.isSupremeOwnerEmail(resolvedEmail) || isOwnerEntryOrEmail(actor)) {
      return null;
    }
    const cleanActorName = resolveAuditActorLabel(actor, actorName);
    const cleanAction = db.sanitizePlainText(String(actionLabel || 'إجراء إداري'), 140) || 'إجراء إداري';
    const cleanKind = kind === 'rank' ? 'rank' : kind === 'room' ? 'room' : 'penalty';
    const nowMs = Date.now();
    const notifId = `audit_${nowMs}_${crypto.randomBytes(2).toString('hex')}`;
    let title = '🛡️ إشعار رقابي: عقوبة إدارية';
    let body = '';
    if (cleanKind === 'rank') {
      const cleanTarget = resolveAuditTargetLabel(targetKey, targetName);
      title = '🎖️ إشعار رقابي: تعديل رتبة/حساب';
      body = `🎖️ قام الإداري ${cleanActorName} بـ (${cleanAction}) للعضو ${cleanTarget}`;
    } else if (cleanKind === 'room') {
      const resolvedRoomObj = roomId ? db.getRoomById(roomId) : null;
      const cleanRoom = db.sanitizePlainText(String(roomName || resolvedRoomObj?.name || roomId || 'العامة'), 60) || 'العامة';
      title = '⚙️ إشعار رقابي: تعديل غرفة';
      body = `⚙️ قام الإداري ${cleanActorName} بتعديل (${cleanAction}) في غرفة ${cleanRoom}`;
    } else {
      const cleanTarget = resolveAuditTargetLabel(targetKey, targetName);
      title = '🛡️ إشعار رقابي: عقوبة إدارية';
      body = `🛡️ قام الإداري ${cleanActorName} بـ (${cleanAction}) للعضو/الزائر ${cleanTarget}`;
    }
    const notifObj = {
      id: notifId,
      target_key: 'owner',
      title,
      body,
      category: 'owner_admin_audit',
      audit_kind: cleanKind,
      actor_name: cleanActorName,
      actor_role: resolvedRole,
      action_label: cleanAction,
      silent: true,
      is_read: 0,
      timestamp: nowMs,
      created_at_ms: nowMs,
      created_at: new Date(nowMs).toISOString()
    };
    ownerAdminAuditNotifs.unshift(notifObj);
    if (ownerAdminAuditNotifs.length > ADMIN_AUDIT_NOTIFS_MAX) {
      ownerAdminAuditNotifs.length = ADMIN_AUDIT_NOTIFS_MAX;
    }
    const ownerKeys = getSupremeOwnerUserKeys();
    for (const ok of ownerKeys) {
      emitToUserKey(ok, 'notification', { ...notifObj, target_key: ok });
    }
    return notifObj;
  } catch (err) {
    console.warn('[notifyOwnerAdminAction]', err?.message || err);
    return null;
  }
}

function resolveProfileLikeUnreadAdd(key) {
  const feUnread = ownerFirstEntryNotifs.filter((n) => n && Number(n.is_read) === 0).length;
  const auditUnread = ownerAdminAuditNotifs.filter((n) => n && Number(n.is_read) === 0).length;
  return feUnread + auditUnread;
}

// ==========================================
// UNIFIED INFINITE PROGRESSIVE LEVELING ENGINE (RAM < 1ms)
// ==========================================
const LEVEL_COOLDOWN_MS = 2000;
const userLevelStateRamMap = new Map();
const levelBoostState = {
  active: false,
  multiplier: 1,
  expiresAt: 0,
  durationMins: 0,
  startedBy: '',
  timer: null
};

function getRequiredClicksForLevel(lvl) {
  const L = Math.max(1, Math.floor(Number(lvl) || 1));
  return L < 30 ? 1 : (Math.floor(L / 10) - 1) * 10;
}

function getUserChatLevelState(userId) {
  const uidStr = String(userId || '').trim();
  if (!uidStr) return null;
  let st = userLevelStateRamMap.get(uidStr);
  if (!st) {
    const row = /^\d+$/.test(uidStr) ? db.findUserById(Number(uidStr)) : null;
    st = {
      level: Math.max(1, Math.floor(Number(row?.chat_level) || 1)),
      clicks: Math.max(0, Math.floor(Number(row?.level_clicks) || 0)),
      lastMsgAt: 0,
      dirtyClicks: false,
      dirtyLevel: false
    };
    userLevelStateRamMap.set(uidStr, st);
  }
  return st;
}

function getUserChatLevelValue(senderKey) {
  const k = String(senderKey || '').trim();
  if (!k || k.startsWith('system:')) return null;
  if (k.startsWith('guest:')) return 1;
  if (k.startsWith('user:')) {
    const uidStr = k.slice(5);
    const st = getUserChatLevelState(uidStr);
    return st ? st.level : 1;
  }
  return 1;
}

function getActiveLevelMultiplier() {
  if (!levelBoostState.active) return 1;
  if (Date.now() >= levelBoostState.expiresAt) {
    stopLevelBoostEvent({ announce: true, reason: 'expired' });
    return 1;
  }
  return Math.max(1, Math.floor(Number(levelBoostState.multiplier) || 1));
}

function getLevelBoostPublicState() {
  const active = Boolean(levelBoostState.active && Date.now() < levelBoostState.expiresAt);
  return {
    active,
    multiplier: active ? Math.max(1, Math.floor(Number(levelBoostState.multiplier) || 1)) : 1,
    expiresAt: active ? levelBoostState.expiresAt : 0,
    remainingMs: active ? Math.max(0, levelBoostState.expiresAt - Date.now()) : 0,
    durationMins: active ? levelBoostState.durationMins : 0,
    startedBy: active ? levelBoostState.startedBy : ''
  };
}

function announceLevelEventAcrossRooms(text) {
  const rooms = db.getAllRooms() || [];
  const activeRoomIds = new Set();
  for (const e of onlinePresenceMap.values()) {
    if (e && e.roomId && !e.isVirtual) activeRoomIds.add(e.roomId);
  }
  if (activeRoomIds.size === 0 && rooms.length > 0) {
    activeRoomIds.add(rooms[0].id);
  }
  for (const rid of activeRoomIds) {
    emitRoomNoticeMessage(rid, text, {
      senderKey: 'system:notice',
      senderName: '⭐ نظام المستويات',
      clientMsgId: `lvl_evt:${rid}:${Date.now()}`
    });
  }
}

function stopLevelBoostEvent({ announce = false, reason = 'manual' } = {}) {
  if (levelBoostState.timer) {
    clearTimeout(levelBoostState.timer);
    levelBoostState.timer = null;
  }
  const wasActive = Boolean(levelBoostState.active);
  levelBoostState.active = false;
  levelBoostState.multiplier = 1;
  levelBoostState.expiresAt = 0;
  levelBoostState.durationMins = 0;
  levelBoostState.startedBy = '';
  if (wasActive && announce) {
    const msg = reason === 'expired'
      ? '⏹️ انتهت فعالية مضاعفة سرعة المستويات، وعاد النظام للوضع الطبيعي (1 نقرة لكل رسالة).'
      : '⏹️ تم إيقاف فعالية مضاعفة سرعة المستويات، وعاد النظام للوضع الطبيعي (1 نقرة لكل رسالة).';
    announceLevelEventAcrossRooms(msg);
  }
  if (wasActive) {
    emitAdminSyncEvent('levels_boost_updated', { boost: getLevelBoostPublicState() });
  }
}

function startLevelBoostEvent(multiplier, durationMins, actorName = 'المالك') {
  const safeMult = Math.max(2, Math.min(100, Math.floor(Number(multiplier) || 2)));
  const safeMins = Math.max(1, Math.min(1440, Math.floor(Number(durationMins) || 10)));
  if (levelBoostState.timer) {
    clearTimeout(levelBoostState.timer);
    levelBoostState.timer = null;
  }
  levelBoostState.active = true;
  levelBoostState.multiplier = safeMult;
  levelBoostState.durationMins = safeMins;
  levelBoostState.startedBy = String(actorName || 'المالك').trim() || 'المالك';
  levelBoostState.expiresAt = Date.now() + safeMins * 60 * 1000;
  levelBoostState.timer = setTimeout(() => {
    stopLevelBoostEvent({ announce: true, reason: 'expired' });
  }, safeMins * 60 * 1000);
  if (typeof levelBoostState.timer.unref === 'function') levelBoostState.timer.unref();
  announceLevelEventAcrossRooms(
    `🚀 بدأت فعالية مضاعفة سرعة المستويات ×${safeMult} لمدة ${safeMins} دقيقة بأمر ${levelBoostState.startedBy}! شاركوا الآن وارفعوا مستوياتكم!`
  );
  const pub = getLevelBoostPublicState();
  emitAdminSyncEvent('levels_boost_updated', { boost: pub });
  return pub;
}

async function persistUserChatLevelToFirestore(uid, level, clicks) {
  const uidStr = String(uid || '').trim();
  if (!uidStr || !/^\d+$/.test(uidStr)) return false;
  const safeLevel = Math.max(1, Math.floor(Number(level) || 1));
  const safeClicks = Math.max(0, Math.floor(Number(clicks) || 0));
  if (typeof db.updateUserChatLevel === 'function') {
    const updRes = db.updateUserChatLevel(Number(uidStr), safeLevel, safeClicks);
    try {
      await Promise.resolve(updRes?.writePromise);
      return true;
    } catch (err) {
      console.warn('[ChatLevel Persist db.updateUserChatLevel]', err?.message || err);
    }
  }
  const row = db.findUserById(Number(uidStr));
  if (row) {
    row.chat_level = safeLevel;
    row.level_clicks = safeClicks;
    row.levelClicks = safeClicks;
  }
  const health = typeof db.getFirestoreHealth === 'function' ? db.getFirestoreHealth() : { mode: 'client' };
  if (health?.quotaExhausted) return false;
  const payload = {
    chat_level: safeLevel,
    level_clicks: safeClicks,
    level: safeLevel,
    levelClicks: safeClicks,
    chat_level_updated_at: Date.now()
  };
  try {
    if (String(health?.mode || 'client') === 'admin') {
      const adminApp = require('firebase-admin/app');
      const adminFs = require('firebase-admin/firestore');
      if (adminApp.getApps().length === 0) return false;
      const fsDb = adminFs.getFirestore(adminApp.getApps()[0], db.FIRESTORE_DATABASE_ID);
      await fsDb.collection('users').doc(uidStr).set(payload, { merge: true });
      return true;
    } else {
      const { getApps } = require('firebase/app');
      const { getFirestore, doc, setDoc } = require('firebase/firestore');
      if (getApps().length === 0) return false;
      const fsDb = getFirestore(getApps()[0], db.FIRESTORE_DATABASE_ID);
      await setDoc(doc(fsDb, 'users', uidStr), payload, { merge: true });
      return true;
    }
  } catch (err) {
    console.warn('[ChatLevel Persist]', err?.message || err);
    return false;
  }
}

async function flushDirtyChatLevelsToFirestore({ maxWaitMs = 2500 } = {}) {
  const dirtyEntries = [];
  for (const [uidStr, st] of userLevelStateRamMap.entries()) {
    if (!st || (!st.dirtyClicks && !st.dirtyLevel)) continue;
    dirtyEntries.push({ uidStr, level: st.level, clicks: st.clicks, st });
  }
  if (!dirtyEntries.length) return 0;
  const work = Promise.allSettled(
    dirtyEntries.map(async (item) => {
      const ok = await persistUserChatLevelToFirestore(item.uidStr, item.level, item.clicks);
      if (ok) {
        item.st.dirtyClicks = false;
        item.st.dirtyLevel = false;
      }
    })
  );
  await Promise.race([
    work,
    new Promise((resolve) => setTimeout(resolve, maxWaitMs))
  ]);
  return dirtyEntries.length;
}

function processUserChatLevelOnMessage(entry, roomId) {
  if (!entry || entry.isGuest || !entry.userId) return null;
  const keyStr = String(entry.key || '');
  if (!keyStr.startsWith('user:') || entry.isVirtual) return null;
  const st = getUserChatLevelState(entry.userId);
  if (!st) return null;
  const nowTs = Date.now();
  if (st.lastMsgAt && nowTs - st.lastMsgAt < LEVEL_COOLDOWN_MS) {
    return null;
  }
  st.lastMsgAt = nowTs;
  const gain = getActiveLevelMultiplier();
  st.clicks += gain;
  st.dirtyClicks = true;

  let leveledUp = false;
  const prevLevel = st.level;
  const reachedMilestones = [];
  // Fast unified infinite while loop
  while (st.clicks >= getRequiredClicksForLevel(st.level)) {
    st.clicks -= getRequiredClicksForLevel(st.level);
    st.level += 1;
    leveledUp = true;
    if (st.level % 10 === 0) reachedMilestones.push(st.level);
  }

  if (leveledUp) {
    st.dirtyLevel = true;
    entry.chatLevel = st.level;
    const row = db.findUserById(Number(entry.userId));
    if (row) {
      row.chat_level = st.level;
      row.level_clicks = st.clicks;
      row.levelClicks = st.clicks;
    }
    // Persist immediately in background upon full level-up (merge: true in Firebase, non-blocking)
    persistUserChatLevelToFirestore(entry.userId, st.level, st.clicks).then((ok) => {
      if (ok) {
        st.dirtyLevel = false;
        st.dirtyClicks = false;
      }
    }).catch(() => {});
    const levelEvtPayload = {
      kind: 'user_level_updated',
      at: Date.now(),
      userKey: entry.key,
      userId: Number(entry.userId),
      chatLevel: st.level,
      levelClicks: st.clicks
    };
    // Notify ONLY the user themselves (no full users list or Top broadcast!)
    if (entry.role !== 'site_owner') {
      emitToUserKey(entry.key, 'admin_sync', levelEvtPayload);
    }
    // Sync owner admin panel silently
    emitAdminSyncEvent('user_level_updated', {
      userKey: entry.key,
      userId: Number(entry.userId),
      chatLevel: st.level,
      levelClicks: st.clicks
    });
    if (reachedMilestones.length > 0 && roomId) {
      const milestone = reachedMilestones[reachedMilestones.length - 1];
      emitRoomNoticeMessage(
        roomId,
        `🎉 مبروك! وصل "${entry.name}" إلى المستوى (${milestone})! استمر في التألق والتفاعل ⭐`,
        {
          senderKey: 'system:notice',
          senderName: '⭐ نظام المستويات',
          clientMsgId: `lvl_up:${entry.userId}:${milestone}:${nowTs}`
        }
      );
    }
  }
  return { leveledUp, prevLevel, chatLevel: st.level, levelClicks: st.clicks };
}

function formatMuteDurationArabic(mins) {
  const m = Math.max(1, Math.round(Number(mins) || 1));
  if (m === 1) return 'دقيقة واحدة';
  if (m === 2) return 'دقيقتين';
  if (m >= 3 && m <= 10) return `${m} دقائق`;
  return `${m} دقيقة`;
}

function buildSanitizedMutePayload(active, fallbackRoomId = '*') {
  if (!active) {
    return {
      muted: false,
      roomId: fallbackRoomId || '*',
      expiresAt: 0,
      expiresAtMs: 0
    };
  }
  const exp = Number(active.expires_at) || 0;
  return {
    muted: true,
    roomId: active.room_id || fallbackRoomId || '*',
    expiresAt: exp,
    expiresAtMs: exp
  };
}

function notifyUserMutedNotification(targetKey, mins) {
  if (!targetKey) return;
  const durLabel = formatMuteDurationArabic(mins);
  const notif = db.addNotification({
    targetKey,
    title: '🔇 تنبيه كتم مؤقت',
    body: `تم كتمك مؤقتاً لمدة: ${durLabel}`,
    category: 'system'
  });
  emitNotificationToUser(null, targetKey, notif);
}

function emitMuteStateToUser(targetKey, roomId) {
  const live = onlinePresenceMap.get(String(targetKey || '').trim());
  const effectiveRoom = (roomId && roomId !== '*') ? roomId : (live?.roomId || '*');
  const active = db.getActiveMute(targetKey, effectiveRoom);
  const payload = buildSanitizedMutePayload(active, effectiveRoom);
  const patch = { activeMute: payload };
  if (payload && payload.muted) {
    patch.lastSanctionAt = Date.now();
    patch.lastSanctionKind = 'mute';
  }
  db.patchUserStateDoc(targetKey, patch);
  emitToUserKey(targetKey, 'mute_state', payload);
  if (payload && payload.muted) {
    emitToUserKey(targetKey, 'sanction_alert', { kind: 'mute', roomId: effectiveRoom, at: Date.now() });
  }
}

function kickTargetFromPresence(targetKey, { reason = 'تم طردك من الغرفة', banned = false } = {}) {
  if (!targetKey) return;
  const cleanReason = banned ? 'تم حظرك من الشات' : String(reason || 'تم طردك من الغرفة');
  db.patchUserStateDoc(targetKey, {
    kickedAt: Date.now(),
    kickedReason: cleanReason,
    isBanned: Boolean(banned)
  });
  for (const rm of db.getAllRooms()) {
    releaseUserMicsInRoom(targetKey, rm.id);
  }
  emitToUserKey(targetKey, banned ? 'banned' : 'kicked', {
    reason: cleanReason,
    banned: Boolean(banned)
  });
  const sockSet = userSocketsMap.get(String(targetKey));
  if (sockSet && sockSet.size) {
    const socksCopy = [...sockSet];
    userSocketsMap.delete(String(targetKey));
    setTimeout(() => {
      for (const s of socksCopy) {
        try {
          s.disconnect(true);
        } catch {
          // ignore
        }
      }
    }, 120);
  }
  removeOnlinePresence(targetKey);
}

const activeMutedKeysTracker = new Set();
let muteExpiryTimer = null;

function startMuteExpiryMonitor() {
  if (muteExpiryTimer) clearInterval(muteExpiryTimer);
  muteExpiryTimer = setInterval(() => {
    try {
      const activeRows = db.getAllActiveMutes();
      const stillMuted = new Set(activeRows.map((m) => m.target_key));
      for (const prevKey of [...activeMutedKeysTracker]) {
        if (!stillMuted.has(prevKey)) {
          activeMutedKeysTracker.delete(prevKey);
          emitMuteStateToUser(prevKey, '*');
        }
      }
      for (const k of stillMuted) activeMutedKeysTracker.add(k);
    } catch (err) {
      console.error('[MuteExpiryMonitor Error]', err?.message || err);
    }
  }, 8000);
  if (typeof muteExpiryTimer.unref === 'function') muteExpiryTimer.unref();
}

function notifyOwnersModerationEvent({
  actorName,
  actorKey = '',
  targetName,
  targetKey,
  actionType,
  reason = '',
  durationMins = 0,
  roomId = '',
  violatingWord = ''
}) {
  const roomObj = roomId ? db.getRoomById(roomId) : null;
  const roomName = roomObj ? roomObj.name : roomId || 'الشات';
  const cleanReason = String(reason || '').trim() || 'بدون سبب محدد';
  let title = '🛡️ تنبيه رقابي فوري للمالك';
  let body = '';
  if (actionType === 'banned_word_mute') {
    title = '⚠️ تنبيه أمني: كتم تلقائي بكلمة محظورة';
    body = `⚠️ تم كتم ${targetName} تلقائياً — الكلمة المحظورة: ${violatingWord}`;
  } else if (actionType === 'blocked_link_mute') {
    title = `🔗 كتم تلقائي: رابط غير مسموح من "${targetName}"`;
    body = `تم كتم "${targetName}" تلقائياً في (${roomName}) لمدة ${durationMins} د — السبب: ${cleanReason} • الرابط: "${violatingWord}" • المنفّذ: ${actorName}`;
  } else if (actionType === 'antiflood_mute') {
    title = `⚡ كتم تلقائي (Anti-Flood): "${targetName}"`;
    body = `تم كتم "${targetName}" تلقائياً في (${roomName}) لمدة ${durationMins} د — السبب: ${cleanReason} • المنفّذ: ${actorName}`;
  } else if (actionType === 'kick') {
    title = `🚪 إشعار طرد من (${actorName})`;
    body = `قام "${actorName}" بطرد "${targetName}" من (${roomName}) — السبب: ${cleanReason}`;
  } else if (actionType === 'ban' || actionType === 'xban') {
    title = `🚫 إشعار حظر${actionType === 'xban' ? ' X-Ban' : ''} من (${actorName})`;
    body = `قام "${actorName}" بحظر "${targetName}" نهائياً — السبب: ${cleanReason}`;
  } else {
    title = `🔇 إشعار كتم من (${actorName})`;
    body = `قام "${actorName}" بكتم "${targetName}" لمدة ${durationMins || '؟'} د في (${roomName}) — السبب: ${cleanReason}${violatingWord ? ` • المخالفة: "${violatingWord}"` : ''}`;
  }

  const ownerUsers = db
    .getAllRegisteredUsers()
    .filter((u) => u.role === 'site_owner' || db.isSupremeOwnerEmail(u.email));
  for (const owner of ownerUsers) {
    const ownerKey = `user:${owner.id}`;
    const notif = db.addNotification({
      targetKey: ownerKey,
      title,
      body,
      category: 'security_alert'
    });
    emitNotificationToUser(null, ownerKey, notif);
    db.patchUserStateDoc(ownerKey, {
      lastModAlertAt: Date.now(),
      lastModAlertTitle: title,
      lastModAlertBody: body
    });
  }
}

function extractYouTubeId(rawInput) {
  const s = String(rawInput || '').trim();
  if (!s) return '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s.startsWith('http') ? s : `https://${s}`);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    const v = u.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
    const parts = u.pathname.split('/').filter(Boolean);
    const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live' || p === 'v');
    if (idx !== -1 && parts[idx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[idx + 1])) {
      return parts[idx + 1];
    }
  } catch {
    // fallback regex
  }
  const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([a-zA-Z0-9_-]{11})/);
  return m ? m[1] : '';
}

// ==========================================
// AUTH ROUTES (LOCAL + FIREBASE AUTH GOOGLE/EMAIL SYNC)
// ==========================================
function decodeJwtPayloadUnsafe(jwt) {
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length < 2) return null;
    return JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

app.post('/api/auth/firebase', async (req, res) => {
  try {
    const { idToken, firebaseUid, email, displayName, avatarUrl, invitedBy } = req.body || {};
    const tokenClaims = idToken ? decodeJwtPayloadUnsafe(idToken) : null;
    const fuid = String(tokenClaims?.user_id || tokenClaims?.sub || firebaseUid || '').trim().slice(0, 128);
    const cleanEmail = String(tokenClaims?.email || email || '').trim().toLowerCase();
    const rawName = db.sanitizePlainText(String(tokenClaims?.name || displayName || cleanEmail.split('@')[0] || 'عضو'), 24);
    const rawPic = String(tokenClaims?.picture || avatarUrl || '').trim().slice(0, 500);
    const pic = db.sanitizeSafeUrl(rawPic, { allowDataImage: false, maxLen: 500 });

    if (!fuid && !cleanEmail) {
      return res.status(400).json({ error: 'بيانات مصادقة Firebase غير مكتملة.' });
    }

    const { ip, deviceId, fingerprint, userAgent, country } = getClientTelemetry(req);
    const isSup = db.isSupremeOwnerEmail(cleanEmail);
    const rl = checkRateLimit(`auth_fb:${ip}:${deviceId || 'nodev'}`, 20, 120000);
    if (!rl.allowed) {
      return res.status(429).json({ error: `محاولات دخول متكررة. حاول بعد ${rl.retryAfterSec} ثانية.` });
    }

    let row = (fuid && db.findUserByFirebaseUid(fuid)) || (cleanEmail ? db.findUserByIdentifier(cleanEmail) : null);
    if (!row && cleanEmail && !db.isHydrated?.()) {
      row = await db.ensureUserLoadedByEmail(cleanEmail);
    }
    if (!row && !db.isHydrated?.()) {
      return res.status(503).json({ error: 'جارٍ مزامنة بيانات الخادم، يرجى المحاولة بعد لحظات.' });
    }

    if (!isSup) {
      const settings = db.getSiteSettings();
      if (Number(settings.block_vpn) === 1 && isVpnOrProxyRequest(req)) {
        return res.status(403).json({ error: 'الدخول عبر VPN أو Proxy محظور حالياً.' });
      }
      const ban = db.isTargetBanned({
        targetKey: row ? `user:${row.id}` : '',
        email: cleanEmail || row?.email || '',
        ipAddress: ip,
        deviceId,
        fingerprint
      });
      if (ban || (row && (row.isBanned === true || row.is_banned === 1))) {
        return res.status(403).json({ error: 'تم حظرك من الشات', banned: true });
      }
      if (!row && Number(settings.allow_register ?? 1) === 0) {
        return res.status(403).json({ error: 'التسجيل الجديد مقفل حالياً من قبل صاحب الموقع.', locked: true });
      }
    }

    if (!row) {
      if (!cleanEmail) {
        return res.status(400).json({ error: 'البريد الإلكتروني مطلوب لإنشاء الحساب عبر Firebase.' });
      }
      const baseUsername = rawName.length >= 2 ? rawName : `عضو_${Math.floor(100 + Math.random() * 900)}`;
      let candidateName = baseUsername;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        if (!db.findUserByIdentifier(candidateName) && !findConflictingNameOwner(candidateName)) break;
        candidateName = `${baseUsername.slice(0, 18)}_${Math.floor(100 + Math.random() * 900)}`;
      }
      const randomPassHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      const regRes = db.registerUser({
        username: candidateName,
        email: cleanEmail,
        passwordHash: randomPassHash,
        ipAddress: ip,
        deviceId,
        fingerprint,
        userAgent,
        country,
        firebaseUid: fuid
      });
      if (regRes.error) return res.status(409).json({ error: regRes.error });
      row = regRes.user;
      if (pic && row?.id) {
        db.updateUserCustomization(row.id, { avatarUrl: pic });
      }
      notifyOwnerFirstEntry({
        seenKey: `member:${row.id}`,
        name: candidateName,
        entryType: 'member'
      });
      if (invitedBy) {
        const refRes = db.recordReferralInvite(invitedBy, row.id);
        if (refRes) {
          db.addNotification({
            targetKey: `user:${refRes.inviter.id}`,
            title: '🤝 مكافأة دعوة صديق!',
            body: `انضم "${candidateName}" عبر رابط دعوتك وحصلت على +${refRes.bonus} روبي!`,
            category: 'system'
          });
          syncUserPresence(refRes.inviter.id);
        }
      }
    } else {
      if (fuid) db.linkUserFirebaseUid(row.id, fuid);
      if (db.isSupremeOwnerEmail(row.email)) db.ensureSupremeOwnerAccount(row.id);
      db.updateUserIp(row.id, ip, deviceId, { fingerprint, userAgent, country });
    }

    const freshRow = db.findUserById(row.id);
    db.syncUserStateDoc(freshRow);
    const mapped = mapUserRow(freshRow);
    const token = issuePersistentSessionToken({
      user: mapped,
      isGuest: false,
      telemetry: { ip, deviceId, fingerprint, userAgent }
    });
    flushWritesNonBlocking(1200);
    scheduleBroadcastPersistentMembers();
    return res.json({
      token,
      sessionId: extractSessionIdFromToken(token),
      user: mapped
    });
  } catch (err) {
    console.error('Firebase Auth error:', err);
    return res.status(500).json({ error: 'تعذر إتمام المصادقة عبر Firebase.' });
  }
});

app.post('/api/register', async (req, res) => {
  try {
    const { username, email, password, invitedBy, firebaseUid } = req.body || {};
    const cleanUser = db.sanitizePlainText(String(username || ''), 24);
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(password || '');
    const cleanFuid = String(firebaseUid || req.headers['x-firebase-uid'] || '').trim().slice(0, 128);

    const { ip, deviceId, fingerprint, userAgent, country } = getClientTelemetry(req);
    const isSup = db.isSupremeOwnerEmail(cleanEmail);
    if (!db.isHydrated?.()) {
      return res.status(503).json({ error: 'جارٍ مزامنة بيانات الخادم، يرجى المحاولة بعد لحظات.' });
    }
    const settings = db.getSiteSettings();
    if (!isSup && Number(settings.allow_register ?? 1) === 0) {
      return res.status(403).json({ error: 'التسجيل الجديد مقفل حالياً من قبل صاحب الموقع.', locked: true });
    }
    if (!isSup) {
      const rl = checkRateLimit(`register:${ip}:${deviceId || 'nodev'}`, 6, 180000);
      if (!rl.allowed) {
        return res.status(429).json({ error: `تم تجاوز الحد المسموح لإنشاء الحسابات. حاول بعد ${rl.retryAfterSec} ثانية.` });
      }
    }

    if (cleanUser.length < 2 || cleanUser.length > 24) {
      return res.status(400).json({ error: 'اسم المستخدم يجب أن يكون بين 2 و 24 حرفاً.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({ error: 'البريد الإلكتروني غير صالح.' });
    }
    if (cleanPass.length < 5) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 5 أحرف على الأقل.' });
    }

    if (!isSup) {
      if (Number(settings.block_vpn) === 1 && isVpnOrProxyRequest(req)) {
        return res.status(403).json({ error: 'التسجيل عبر VPN أو Proxy محظور حالياً.' });
      }
      const ipBan = db.isTargetBanned({ email: cleanEmail, ipAddress: ip, deviceId, fingerprint });
      if (ipBan) {
        return res.status(403).json({
          error: 'تم حظرك من الشات',
          banned: true
        });
      }
    }

    if (findConflictingNameOwner(cleanUser)) {
      return res.status(409).json({ error: DUPLICATE_NAME_ERROR });
    }

    const passwordHash = await bcrypt.hash(cleanPass, 10);
    const result = db.registerUser({
      username: cleanUser,
      email: cleanEmail,
      passwordHash,
      ipAddress: ip,
      deviceId,
      fingerprint,
      userAgent,
      country,
      firebaseUid: cleanFuid
    });
    if (result.error) return res.status(409).json({ error: result.error });

    notifyOwnerFirstEntry({
      seenKey: `member:${result.user.id}`,
      name: cleanUser,
      entryType: 'member'
    });

    if (invitedBy) {
      const refRes = db.recordReferralInvite(invitedBy, result.user.id);
      if (refRes) {
        const notif = db.addNotification({
          targetKey: `user:${refRes.inviter.id}`,
          title: '🤝 مكافأة دعوة صديق!',
          body: `انضم "${cleanUser}" عبر رابط دعوتك وحصلت على +${refRes.bonus} عملة!`,
          category: 'system'
        });
        emitNotificationToUser(null, `user:${refRes.inviter.id}`, notif);
        syncUserPresence(refRes.inviter.id);
      }
    }

    const finalUser = db.findUserById(result.user.id);
    db.syncUserStateDoc(finalUser);
    const mapped = mapUserRow(finalUser);
    const token = issuePersistentSessionToken({
      user: mapped,
      isGuest: false,
      telemetry: { ip, deviceId, fingerprint, userAgent }
    });
    flushWritesNonBlocking(1200);
    scheduleBroadcastPersistentMembers();
    return res.json({
      token,
      sessionId: extractSessionIdFromToken(token),
      user: mapped
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'تعذر إنشاء الحساب حالياً.' });
  }
});

app.post('/api/login', async (req, res) => {
  try {
    const { identifier, password, firebaseUid } = req.body || {};
    const cleanId = String(identifier || '').trim();
    const cleanPass = String(password || '');
    const cleanFuid = String(firebaseUid || req.headers['x-firebase-uid'] || '').trim().slice(0, 128);
    if (!cleanId || !cleanPass) {
      return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني وكلمة المرور.' });
    }

    const isSupAttempt = db.isSupremeOwnerEmail(cleanId);
    const { ip, deviceId, fingerprint, userAgent, country } = getClientTelemetry(req);
    const failIpKey = `login_fail_ip:${ip}:${deviceId || 'nodev'}`;
    const failIdKey = `login_fail_id:${cleanId.toLowerCase()}`;
    const ipFailCheck = isSupAttempt ? { allowed: true } : peekRateLimit(failIpKey, 12, 180000);
    const idFailCheck = peekRateLimit(failIdKey, isSupAttempt ? 15 : 8, 120000);
    if (!ipFailCheck.allowed || !idFailCheck.allowed) {
      const waitSec = Math.max(ipFailCheck.retryAfterSec || 0, idFailCheck.retryAfterSec || 0, 1);
      return res.status(429).json({
        error: `تم تجاوز الحد الأقصى لمحاولات الدخول الفاشلة. يرجى الانتظار ${waitSec} ثانية قبل المحاولة مجدداً.`
      });
    }

    let row = db.findUserByIdentifier(cleanId);
    if (!row && !db.isHydrated?.()) {
      row = cleanId.includes('@')
        ? await db.ensureUserLoadedByEmail(cleanId)
        : await db.ensureUserLoadedByUsername?.(cleanId);
    }
    if (!row) {
      if (!isSupAttempt) recordRateLimitHit(failIpKey, 180000);
      recordRateLimitHit(failIdKey, 120000);
      return res.status(401).json({ error: 'بيانات الدخول غير صحيحة.' });
    }

    const ok = await bcrypt.compare(cleanPass, row.password_hash);
    if (!ok) {
      if (!isSupAttempt) recordRateLimitHit(failIpKey, 180000);
      recordRateLimitHit(failIdKey, 120000);
      return res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
    }

    clearRateLimitBucket(failIpKey);
    clearRateLimitBucket(failIdKey);

    if (db.isSupremeOwnerEmail(row.email)) {
      db.ensureSupremeOwnerAccount(row.id);
    } else {
      const ban = db.isTargetBanned({
        targetKey: `user:${row.id}`,
        email: row.email,
        ipAddress: ip,
        deviceId,
        fingerprint
      });
      if (ban || row.isBanned === true || row.is_banned === 1) {
        return res.status(403).json({
          error: 'تم حظرك من الشات',
          banned: true
        });
      }
    }

    if (cleanFuid) db.linkUserFirebaseUid(row.id, cleanFuid);
    db.updateUserIp(row.id, ip, deviceId, { fingerprint, userAgent, country });
    const freshRow = db.findUserById(row.id);
    db.syncUserStateDoc(freshRow);
    const mapped = mapUserRow(freshRow);
    recentRoomPresence.delete(mapped.key);
    const prevGrace = pendingGrace.get(mapped.key);
    if (prevGrace) {
      clearTimeout(prevGrace.timeout);
      pendingGrace.delete(mapped.key);
    }
    const token = issuePersistentSessionToken({
      user: mapped,
      isGuest: false,
      telemetry: { ip, deviceId, fingerprint, userAgent }
    });
    return res.json({
      token,
      sessionId: extractSessionIdFromToken(token),
      user: mapped
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول.' });
  }
});

app.post('/api/guest', async (req, res) => {
  try {
    const settings = db.getSiteSettings();
    if (Number(settings.allow_guests ?? 1) === 0) {
      return res.status(403).json({ error: 'دخول الزوار مقفل حالياً من قبل صاحب الموقع.', locked: true });
    }
    const { ip, deviceId, fingerprint, userAgent, country } = getClientTelemetry(req);
    const devToken = String(deviceId || fingerprint || '').trim();
    const rl = devToken
      ? checkRateLimit(`guest_dev:${devToken}`, 40, 60000)
      : checkRateLimit(`guest_ip:${ip}`, 150, 60000);
    const ipCeiling = checkRateLimit(`guest_ip_ceil:${ip}`, 180, 60000);
    if (!rl.allowed || !ipCeiling.allowed) {
      const waitSec = Math.max(rl.retryAfterSec || 0, ipCeiling.retryAfterSec || 0, 1);
      return res.status(429).json({ error: `تم تجاوز الحد المسموح لدخول الزوار. حاول بعد ${waitSec} ثانية.` });
    }
    const rawName = db.sanitizePlainText(String(req.body?.name || ''), 22);
    const requestedGuestKey = String(req.body?.guestKey || '').trim();
    const cleanFuid = String(req.body?.firebaseUid || req.headers['x-firebase-uid'] || '').trim().slice(0, 128);
    const isValidExistingGuestKey = /^guest:[a-f0-9]{8,32}$/i.test(requestedGuestKey);
    const key = isValidExistingGuestKey ? requestedGuestKey : `guest:${crypto.randomBytes(6).toString('hex')}`;
    const ban = db.isTargetBanned({ targetKey: key, ipAddress: ip, deviceId, fingerprint });
    if (ban) {
      return res.status(403).json({
        error: 'تم حظرك من الشات',
        banned: true
      });
    }

    let name = '';
    if (rawName.length >= 2) {
      if (findConflictingNameOwner(rawName, { excludeKey: key })) {
        return res.status(409).json({ error: DUPLICATE_NAME_ERROR });
      }
      name = rawName;
    } else {
      name = `زائر_${Math.floor(100 + Math.random() * 900)}`;
      for (let attempt = 0; attempt < 12; attempt += 1) {
        if (!findConflictingNameOwner(name, { excludeKey: key })) break;
        name = `زائر_${Math.floor(100 + Math.random() * 8999)}`;
      }
    }

    const guestRow = db.upsertGuest({ key, name, ipAddress: ip, deviceId, fingerprint, userAgent, country, firebaseUid: cleanFuid });
    const user = mapGuestRow(guestRow, key, name);
    const guestFp = String(fingerprint || deviceId || ip || key).trim().slice(0, 96);
    notifyOwnerFirstEntry({
      seenKey: `guest:${guestFp}:${String(user.name || name).trim().toLowerCase()}`,
      name: user.name || name,
      entryType: 'guest'
    });
    recentRoomPresence.delete(key);
    const prevGuestGrace = pendingGrace.get(key);
    if (prevGuestGrace) {
      clearTimeout(prevGuestGrace.timeout);
      pendingGrace.delete(key);
    }
    const token = issuePersistentSessionToken({
      isGuest: true,
      guestKey: key,
      guestName: user.name,
      telemetry: { ip, deviceId, fingerprint, userAgent }
    });
    return res.json({
      token,
      sessionId: extractSessionIdFromToken(token),
      user
    });
  } catch (err) {
    console.error('Guest login error:', err);
    return res.status(500).json({ error: 'تعذر دخول الزائر حالياً.' });
  }
});

app.get('/api/me', async (req, res) => {
  try {
    const u = await resolveAuthFromRequestAsync(req);
    if (!u) return res.status(401).json({ error: 'جلسة غير صالحة.' });
    if (u.banned) {
      return res.status(403).json({
        error: 'تم حظرك من الشات',
        banned: true
      });
    }
    const cleanFuid = String(req.headers['x-firebase-uid'] || req.query?.firebaseUid || '').trim().slice(0, 128);
    if (cleanFuid && !u.isGuest && u.userId) {
      db.linkUserFirebaseUid(u.userId, cleanFuid);
    }
    let nextToken = req._authRawToken || '';
    const payload = req._authTokenPayload;
    const shouldRefreshToken =
      !payload ||
      !payload.sid ||
      !payload.exp ||
      Date.now() - Number(payload.iat || 0) > 7 * 24 * 60 * 60 * 1000;
    if (shouldRefreshToken) {
      const telemetry = getClientTelemetry(req);
      if (u.isGuest) {
        nextToken = issuePersistentSessionToken({
          isGuest: true,
          guestKey: u.key,
          guestName: u.name,
          telemetry
        });
      } else {
        nextToken = issuePersistentSessionToken({
          user: u,
          isGuest: false,
          telemetry
        });
      }
    }
    return res.json({
      user: u,
      token: nextToken || undefined,
      sessionId: extractSessionIdFromToken(nextToken || req._authRawToken || '') || payload?.sid || ''
    });
  } catch (err) {
    console.error('GET /api/me error:', err);
    return res.status(500).json({ error: 'تعذر التحقق من الجلسة.' });
  }
});

app.post('/api/logout', async (req, res) => {
  try {
    const auth = String(req.headers.authorization || '');
    const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
    const payload = verifyToken(token);
    if (payload?.sid) {
      db.revokeUserSession(payload.sid);
    }
    const uKey = payload?.isGuest ? payload?.key : (payload?.userId ? `user:${payload.userId}` : '');
    if (uKey) {
      removeOnlinePresence(uKey);
    }
    return res.json({ ok: true });
  } catch {
    return res.json({ ok: true });
  }
});

// ==========================================
// PUBLIC CONFIG, RANKS, EMOJIS, NEWS, GIFTS
// ==========================================
app.get('/api/ranks', (_req, res) => {
  res.json({ ranks: toLightRanksList(db.getAllRanks()) });
});

app.get('/api/emojis', (_req, res) => {
  res.json({ emojis: toLightEmojisList(db.getAllCustomEmojis()) });
});

app.get('/api/settings/public', (req, res) => {
  const { ip, deviceId, fingerprint } = getClientTelemetry(req);
  const deviceBan = db.isDeviceBannedOnly({ deviceId, fingerprint, ipAddress: ip });
  const webApiKey = String(
    process.env.FIREBASE_WEB_API_KEY ||
      process.env.FIREBASE_API_KEY ||
      db.FIREBASE_WEB_CONFIG?.apiKey ||
      ''
  ).trim();
  const firebaseWebConfig = webApiKey
    ? {
        apiKey: webApiKey,
        authDomain: String(process.env.FIREBASE_AUTH_DOMAIN || `${db.FIREBASE_PROJECT_ID}.firebaseapp.com`),
        projectId: db.FIREBASE_PROJECT_ID,
        firestoreDatabaseId: db.FIRESTORE_DATABASE_ID,
        appId: String(process.env.FIREBASE_WEB_APP_ID || db.FIREBASE_WEB_CONFIG?.appId || '')
      }
    : {
        projectId: db.FIREBASE_PROJECT_ID,
        firestoreDatabaseId: db.FIRESTORE_DATABASE_ID
      };
  setNoCacheHeaders(res);
  res.json({
    buildVersion: BUILD_ASSET_VERSION,
    settings: toLightSettingsCopy(db.getPublicSiteSettings()),
    firebaseWebConfig,
    deviceBan: deviceBan
      ? {
          banned: true,
          banType: deviceBan.ban_type || 'device',
          reason: deviceBan.reason || 'تم حظر هذا الجهاز من دخول الشات.'
        }
      : null
  });
});

app.get('/api/ban-status', (req, res) => {
  const { ip, deviceId, fingerprint } = getClientTelemetry(req);
  const ban = db.isDeviceBannedOnly({ deviceId, fingerprint, ipAddress: ip });
  if (!ban) return res.json({ banned: false });
  return res.json({
    banned: true,
    banType: ban.ban_type || 'device',
    reason: ban.reason || 'تم حظر هذا الجهاز من دخول الشات.'
  });
});

// ==========================================
// UPLOAD ENDPOINTS
// ==========================================
app.get('/api/profile-media/:id', async (req, res) => {
  const cleanId = String(req.params.id || '').replace(/[^a-zA-Z0-9_.-]/g, '').replace(/\.{2,}/g, '');
  if (!cleanId) return res.status(404).end();
  const media = await db.getProfileMedia(cleanId);
  if (!media || !media.dataBase64) return res.status(404).end();
  let rawB64 = String(media.dataBase64 || '').trim();
  const dataPrefixIdx = rawB64.toLowerCase().startsWith('data:') ? rawB64.indexOf(',') : -1;
  if (dataPrefixIdx >= 0) rawB64 = rawB64.slice(dataPrefixIdx + 1);
  const buf = Buffer.from(rawB64.replace(/\s+/g, ''), 'base64');
  if (!buf.length) return res.status(404).end();
  const mimeType = media.mimeType || (cleanId.startsWith('music_') ? 'audio/mpeg' : 'image/jpeg');
  res.setHeader('Content-Type', mimeType);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('Accept-Ranges', 'bytes');
  const rangeHeader = String(req.headers.range || '').trim();
  if (rangeHeader && /^bytes=/i.test(rangeHeader) && buf.length > 0) {
    const match = rangeHeader.match(/^bytes=(\d*)-(\d*)$/i);
    if (match) {
      const start = match[1] !== '' ? Number(match[1]) : 0;
      const end = match[2] !== '' ? Math.min(buf.length - 1, Number(match[2])) : buf.length - 1;
      if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start <= end && start < buf.length) {
        const slice = buf.subarray(start, end + 1);
        res.status(206);
        res.setHeader('Content-Range', `bytes ${start}-${end}/${buf.length}`);
        res.setHeader('Content-Length', String(slice.length));
        return res.send(slice);
      }
      res.setHeader('Content-Range', `bytes */${buf.length}`);
      return res.status(416).end();
    }
  }
  res.setHeader('Content-Length', String(buf.length));
  return res.send(buf);
});

async function serveLightMediaRequest(req, res, type, rawId, field) {
  const cleanType = String(type || '').trim().toLowerCase();
  const cleanField = String(field || '').trim().toLowerCase();
  const cleanId = String(rawId || '').trim().replace(/[\x00-\x1f\x7f\\/]/g, '').replace(/\.{2,}/g, '');
  const sendFallback = () => {
    res.setHeader('Content-Type', 'image/gif');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Media-Fallback', '1');
    res.setHeader('Cache-Control', 'public, max-age=15');
    res.setHeader('Content-Length', String(TRANSPARENT_1X1_GIF.length));
    return res.status(200).send(TRANSPARENT_1X1_GIF);
  };
  const sendBuffer = (entry) => {
    const etag = `"${entry.version}"`;
    if (req.headers['if-none-match'] === etag) {
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.setHeader('ETag', etag);
      return res.status(304).end();
    }
    res.setHeader('Content-Type', entry.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.setHeader('ETag', etag);
    res.setHeader('Content-Length', String(entry.buffer.length));
    return res.status(200).send(entry.buffer);
  };

  if (!ALLOWED_MEDIA_TYPES.has(cleanType) || !ALLOWED_MEDIA_FIELDS.has(cleanField)) {
    return sendFallback();
  }
  if (cleanType !== 'settings' && !cleanId) {
    return sendFallback();
  }

  const cacheKey = cleanType === 'settings' ? `settings:${cleanField}` : `${cleanType}:${cleanId}:${cleanField}`;

  // 1) Fast path: live RAM lookup first so updates reflect immediately with zero DB reads
  let rawValue = lookupRawMediaFromRam(cleanType, cleanId, cleanField);
  if (isDataImageUrl(rawValue)) {
    const ver = getShortMediaVersion(rawValue, cacheKey);
    const cached = lightMediaBufferCache.get(cacheKey);
    if (cached && !cached.notFound && cached.version === ver) {
      return sendBuffer(cached);
    }
    const decodedEntry = cacheInlineDataImage(cacheKey, rawValue, ver);
    if (decodedEntry) return sendBuffer(decodedEntry);
    return sendFallback();
  }
  if (rawValue && (rawValue.startsWith('/') || /^https?:\/\//i.test(rawValue))) {
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.redirect(302, rawValue);
  }

  // 2) Cached fallback (including negative cache so missing lookups are never repeated)
  const cachedEntry = lightMediaBufferCache.get(cacheKey);
  if (cachedEntry) {
    if (cachedEntry.notFound) {
      if (Date.now() - cachedEntry.ts < LIGHT_MEDIA_NEGATIVE_TTL_MS) {
        return sendFallback();
      }
      lightMediaBufferCache.delete(cacheKey);
    } else {
      return sendBuffer(cachedEntry);
    }
  }

  // 3) Database fallback when RAM doesn't have the item yet (e.g. right after server restart)
  try {
    if (cleanType === 'user' && /^\d+$/.test(cleanId)) {
      const loaded = await db.ensureUserLoadedById(Number(cleanId));
      if (loaded) {
        rawValue = cleanField === 'avatar'
          ? (loaded.avatar_url || '')
          : cleanField === 'cover'
            ? (loaded.cover_url || '')
            : (loaded.avatar_frame || '');
        if (isDataImageUrl(rawValue)) {
          const ver = getShortMediaVersion(rawValue, cacheKey);
          const decodedEntry = cacheInlineDataImage(cacheKey, rawValue, ver);
          if (decodedEntry) return sendBuffer(decodedEntry);
        } else if (rawValue && (rawValue.startsWith('/') || /^https?:\/\//i.test(rawValue))) {
          res.setHeader('Cache-Control', 'public, max-age=300');
          return res.redirect(302, rawValue);
        }
      }
    } else if (cleanId && /^[a-zA-Z0-9_.-]+$/.test(cleanId) && typeof db.getProfileMedia === 'function' && (cleanId.startsWith('avatar_') || cleanId.startsWith('cover_') || cleanId.startsWith('frame_') || cleanId.startsWith('wallpaper_') || cleanId.startsWith('room_') || cleanId.startsWith('logo_') || cleanId.startsWith('emoji_'))) {
      const media = await db.getProfileMedia(cleanId);
      if (media && media.dataBase64) {
        let rawB64 = String(media.dataBase64 || '').trim();
        const commaIdx = rawB64.toLowerCase().startsWith('data:') ? rawB64.indexOf(',') : -1;
        if (commaIdx >= 0) rawB64 = rawB64.slice(commaIdx + 1);
        const buf = Buffer.from(rawB64.replace(/\s+/g, ''), 'base64');
        if (buf.length > 0) {
          const entry = {
            mimeType: media.mimeType || 'image/jpeg',
            buffer: buf,
            version: getShortMediaVersion(rawB64, cacheKey),
            ts: Date.now()
          };
          setLightMediaBufferCache(cacheKey, entry);
          return sendBuffer(entry);
        }
      }
    }
  } catch (err) {
    console.warn('[api/media fallback] error:', err?.message || err);
  }

  // Cache negative result so repeated requests never re-query Firestore
  setLightMediaBufferCache(cacheKey, { notFound: true, ts: Date.now() });
  return sendFallback();
}

app.get('/api/media/settings/:field', (req, res) => {
  return serveLightMediaRequest(req, res, 'settings', 'settings', req.params.field);
});

app.get('/api/media/:type/:id/:field', (req, res) => {
  return serveLightMediaRequest(req, res, req.params.type, req.params.id, req.params.field);
});

async function saveMediaFastToRamAndFirebase(mediaId, record, maxWaitMs = 700) {
  let savePromise = null;
  try {
    // db.saveProfileMedia writes to RAM (store.profileMediaById) and schedules JSON snapshot synchronously before its first await
    savePromise = Promise.resolve(db.saveProfileMedia(mediaId, record));
  } catch (err) {
    console.warn('[saveMediaFast] sync throw:', err?.message || err);
    return { savedInFirebase: false, persistedInBackground: false };
  }
  const safePromise = savePromise
    .then((res) => ({ __done: true, ok: Boolean(res) }))
    .catch((err) => {
      console.warn('[saveMediaFast] background Firestore save failed:', err?.message || err);
      return { __done: true, ok: false };
    });

  let timer = null;
  const timeoutPromise = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ __done: false, ok: false }), Math.max(50, Number(maxWaitMs) || 700));
    if (typeof timer.unref === 'function') timer.unref();
  });

  const raced = await Promise.race([safePromise, timeoutPromise]);
  if (timer) clearTimeout(timer);
  if (raced && raced.__done) {
    return { savedInFirebase: Boolean(raced.ok), persistedInBackground: false };
  }
  // Still syncing to Firestore in background; RAM copy is already live so serve /api/profile-media/:id immediately
  return { savedInFirebase: true, persistedInBackground: true };
}

function flushWritesNonBlocking(maxWaitMs = 450) {
  try {
    Promise.resolve(db.flushWrites({ waitJson: false, maxWaitMs })).catch((err) => {
      console.warn('[flushWritesNonBlocking] failed:', err?.message || err);
    });
  } catch (err) {
    console.warn('[flushWritesNonBlocking] sync throw:', err?.message || err);
  }
}

async function persistUploadedProfileImage(req, kind, detectedMime = '') {
  const fallbackUrl = `/uploads/${kind === 'cover' ? 'covers' : 'avatars'}/${req.file.filename}`;
  let finalUrl = fallbackUrl;
  let savedInFirebase = false;
  let persistedInBackground = false;
  try {
    const buf = await fs.promises.readFile(req.file.path);
    if (buf.length > 0) {
      const mediaId = `${kind}_${req.authUser.userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
        mimeType: detectedMime || req.file.mimetype || 'image/jpeg',
        dataBase64: buf.toString('base64'),
        kind,
        userId: req.authUser.userId
      });
      if (saveRes.savedInFirebase) {
        finalUrl = `/api/profile-media/${mediaId}`;
        savedInFirebase = true;
        persistedInBackground = Boolean(saveRes.persistedInBackground);
        fs.promises.unlink(req.file.path).catch(() => {});
      }
    }
  } catch (err) {
    console.warn(`[persistUploadedProfileImage ${kind}] Firestore save failed:`, err?.message || err);
  }
  const prevUrl = String(kind === 'cover' ? req.authUser.coverUrl || '' : req.authUser.avatarUrl || '');
  if (prevUrl.startsWith('/api/profile-media/')) {
    const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
    const newMediaId = finalUrl.startsWith('/api/profile-media/') ? finalUrl.replace('/api/profile-media/', '').split('?')[0] : '';
    if (oldMediaId && oldMediaId !== newMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
  }
  return { url: finalUrl, savedInFirebase, persistedInBackground };
}

function isJsonImageUploadRequest(req) {
  const ct = String(req.headers['content-type'] || '').toLowerCase();
  if (ct.includes('multipart/form-data')) return false;
  if (ct.includes('application/json')) return true;
  if (req.body && typeof req.body === 'object' && (req.body.imageData || req.body.image || req.body.dataUrl)) return true;
  return false;
}

function extractJsonImageUpload(req) {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const rawInput = String(body.imageData ?? body.image ?? body.dataUrl ?? '').trim();
  const fileName = String(body.fileName || body.filename || 'image').trim().slice(0, 120);
  if (!rawInput) return { ok: false, empty: true, status: 400, error: 'لم يتم إرفاق بيانات الصورة (imageData).' };

  let declaredMime = '';
  let b64Part = rawInput;
  if (/^data:/i.test(rawInput)) {
    const commaIdx = rawInput.indexOf(',');
    if (commaIdx < 0) return { ok: false, status: 400, error: 'صيغة بيانات الصورة (dataURL) غير صالحة.' };
    const header = rawInput.slice(5, commaIdx).toLowerCase();
    if (!header.includes(';base64')) {
      return { ok: false, status: 400, error: 'يجب ترميز الصورة بصيغة Base64 صالحة.' };
    }
    declaredMime = header.split(';')[0].trim();
    b64Part = rawInput.slice(commaIdx + 1);
  }
  const cleanB64 = b64Part.replace(/\s+/g, '');
  if (!cleanB64) return { ok: false, status: 400, error: 'بيانات الصورة فارغة.' };
  const maxB64Len = Math.ceil((5 * 1024 * 1024 * 4) / 3) + 128;
  if (cleanB64.length > maxB64Len) {
    return { ok: false, status: 413, error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به على الخادم (5 ميجابايت).' };
  }

  let buf;
  try {
    buf = Buffer.from(cleanB64, 'base64');
  } catch {
    return { ok: false, status: 400, error: 'تعذر فك تشفير بيانات الصورة.' };
  }
  if (!buf || buf.length <= 0) return { ok: false, status: 400, error: 'بيانات الصورة فارغة.' };
  if (buf.length > 5 * 1024 * 1024) {
    return { ok: false, status: 413, error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به على الخادم (5 ميجابايت).' };
  }

  const binChk = inspectBinaryMagic(buf, 'image');
  if (!binChk.ok) {
    return { ok: false, status: 400, error: binChk.error || 'نوع الصورة غير مدعوم أو غير صالح.' };
  }
  const mime = String(binChk.mime || declaredMime || 'image/jpeg').toLowerCase();
  const ext = binChk.ext || MIME_TO_EXT[mime] || '.jpg';
  const isGif = Boolean(binChk.isGif || mime === 'image/gif');
  const isAnimated = Boolean(binChk.isAnimated || isGif || mime === 'image/apng' || /\.(gif|apng)$/i.test(fileName));
  return {
    ok: true,
    buffer: buf,
    base64: buf.toString('base64'),
    mime,
    ext,
    isGif,
    isAnimated,
    fileName
  };
}

async function persistJsonImageBuffer({ buffer, base64, mime, ext = '', kind, prefix, userId = null, previousUrl = '', appendExt = false }) {
  const b64 = base64 || (buffer ? buffer.toString('base64') : '');
  const idExt = appendExt ? String(ext || MIME_TO_EXT[mime] || '.png') : '';
  const uidPart = userId ? `${String(userId).replace(/[^a-zA-Z0-9_-]/g, '')}_` : '';
  const mediaId = `${prefix}_${uidPart}${Date.now()}_${crypto.randomBytes(4).toString('hex')}${idExt}`;
  const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
    mimeType: mime || 'image/jpeg',
    dataBase64: b64,
    kind,
    userId: userId || null
  });
  const url = `/api/profile-media/${mediaId}`;
  const prev = String(previousUrl || '');
  if (prev.startsWith('/api/profile-media/')) {
    const oldMediaId = prev.replace('/api/profile-media/', '').split('?')[0];
    if (oldMediaId && oldMediaId !== mediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
  }
  return {
    url,
    mediaId,
    savedInFirebase: Boolean(saveRes.savedInFirebase),
    persistedInBackground: Boolean(saveRes.persistedInBackground)
  };
}

function runSingleUploadSafe(uploader, fieldName = 'file') {
  return (req, res, next) => {
    try {
      if (isJsonImageUploadRequest(req)) return next();
      uploader.single(fieldName)(req, res, (err) => {
        if (!err) return next();
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({ success: false, ok: false, error: 'حجم الصورة يتجاوز الحد الأقصى المسموح به على الخادم (5 ميجابايت).' });
        }
        const msg = String(err.message || '');
        const isSafeArabic = /^[\u0600-\u06FF\s0-9.,:!؟()/-]+$/.test(msg) && msg.length > 0 && msg.length <= 160;
        console.warn('[Upload Middleware Error]', err?.message || err);
        return res.status(400).json({ success: false, ok: false, error: isSafeArabic ? msg : 'تعذر قراءة الصورة المرفوعة، يرجى اختيار صورة أخرى صالحة.' });
      });
    } catch (err) {
      console.error('[Upload Middleware Crash]', err?.message || err);
      return res.status(500).json({ success: false, ok: false, error: 'تعذر معالجة طلب رفع الصورة حالياً، يرجى المحاولة مرة أخرى.' });
    }
  };
}

app.post('/api/upload/avatar', requireRegistered, (req, res, next) => {
  if (!canPassSettingThreshold(req.authUser, 'min_rank_avatar', 'member')) {
    return res.status(403).json({ success: false, ok: false, error: 'تغيير الصورة الشخصية مقيّد حالياً لرتبة أعلى من رتبتك.' });
  }
  return next();
}, runSingleUploadSafe(uploadAvatar, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          const updatedUrl = db.updateUserCustomization(req.authUser.userId, { avatarUrl: chk.value });
          syncUserPresence(req.authUser.userId);
          flushWritesNonBlocking(450);
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true, user: updatedUrl ? mapUserRow(updatedUrl) : null });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      if ((jsonImg.isGif || jsonImg.isAnimated) && !canUserUploadAnimatedGif(req.authUser)) {
        return res.status(403).json({ success: false, ok: false, error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'avatar',
        prefix: 'avatar',
        userId: req.authUser.userId,
        previousUrl: req.authUser.avatarUrl
      });
      const updated = db.updateUserCustomization(req.authUser.userId, { avatarUrl: url });
      syncUserPresence(req.authUser.userId);
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground, user: updated ? mapUserRow(updated) : null });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    if ((binChk.isGif || binChk.isAnimated || (await isUploadedGifFile(req.file))) && !canUserUploadAnimatedGif(req.authUser)) {
      if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(403).json({ success: false, ok: false, error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
    }
    const { url, savedInFirebase, persistedInBackground } = await persistUploadedProfileImage(req, 'avatar', binChk.mime);
    const updated = db.updateUserCustomization(req.authUser.userId, { avatarUrl: url });
    syncUserPresence(req.authUser.userId);
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground, user: updated ? mapUserRow(updated) : null });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/avatar error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع وحفظ الصورة الشخصية حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/cover', requireRegistered, (req, res, next) => {
  if (!canPassSettingThreshold(req.authUser, 'min_rank_cover', 'member')) {
    return res.status(403).json({ success: false, ok: false, error: 'تغيير صورة الغلاف مقيّد حالياً لرتبة أعلى من رتبتك.' });
  }
  return next();
}, runSingleUploadSafe(uploadCover, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          const updatedUrl = db.updateUserCustomization(req.authUser.userId, { coverUrl: chk.value });
          syncUserPresence(req.authUser.userId);
          flushWritesNonBlocking(450);
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true, user: updatedUrl ? mapUserRow(updatedUrl) : null });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      if ((jsonImg.isGif || jsonImg.isAnimated) && !canUserUploadAnimatedGif(req.authUser)) {
        return res.status(403).json({ success: false, ok: false, error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'cover',
        prefix: 'cover',
        userId: req.authUser.userId,
        previousUrl: req.authUser.coverUrl
      });
      const updated = db.updateUserCustomization(req.authUser.userId, { coverUrl: url });
      syncUserPresence(req.authUser.userId);
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground, user: updated ? mapUserRow(updated) : null });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة الغلاف.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    if ((binChk.isGif || binChk.isAnimated || (await isUploadedGifFile(req.file))) && !canUserUploadAnimatedGif(req.authUser)) {
      if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(403).json({ success: false, ok: false, error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
    }
    const { url, savedInFirebase, persistedInBackground } = await persistUploadedProfileImage(req, 'cover', binChk.mime);
    const updated = db.updateUserCustomization(req.authUser.userId, { coverUrl: url });
    syncUserPresence(req.authUser.userId);
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground, user: updated ? mapUserRow(updated) : null });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/cover error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع وحفظ صورة الغلاف حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.delete('/api/profile/avatar', requireRegistered, async (req, res) => {
  const prevUrl = String(req.authUser.avatarUrl || '');
  if (prevUrl.startsWith('/api/profile-media/')) {
    const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
    if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
  }
  const updated = db.updateUserCustomization(req.authUser.userId, { avatarUrl: '' });
  if (!updated) return res.status(404).json({ error: 'الحساب غير موجود.' });
  syncUserPresence(req.authUser.userId);
  await db.flushWrites();
  return res.json({ ok: true, user: mapUserRow(updated) });
});

app.delete('/api/profile/cover', requireRegistered, async (req, res) => {
  const prevUrl = String(req.authUser.coverUrl || '');
  if (prevUrl.startsWith('/api/profile-media/')) {
    const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
    if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
  }
  const updated = db.updateUserCustomization(req.authUser.userId, { coverUrl: '' });
  if (!updated) return res.status(404).json({ error: 'الحساب غير موجود.' });
  syncUserPresence(req.authUser.userId);
  await db.flushWrites();
  return res.json({ ok: true, user: mapUserRow(updated) });
});

app.post('/api/upload/image', requireAuth, (req, res, next) => {
  if (req.authUser.isGuest && Number(db.getSiteSettings().lock_guest_images) === 1) {
    return res.status(403).json({ error: 'إرسال الصور للزوار مقفل حالياً من قبل المالك.' });
  }
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'chat_media')) {
    return res.status(403).json({ error: 'إرسال الصور والملفات غير متاح لرتبتك الحالية.' });
  }
  if (!canPassSettingThreshold(req.authUser, 'min_rank_chat_media', 'member')) {
    return res.status(403).json({ error: 'إرسال الصور والملفات في الدردشة مقيّد حالياً لرتبة أعلى.' });
  }
  return next();
}, runSingleUploadSafe(uploadImage, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'chat_image',
        prefix: 'chatimg',
        userId: req.authUser.userId || 'g'
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    let finalUrl = `/uploads/images/${req.file.filename}`;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `chatimg_${req.authUser.userId || 'g'}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/jpeg',
          dataBase64: buf.toString('base64'),
          kind: 'chat_image',
          userId: req.authUser.userId || null
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/image] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/image error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع الصورة في الغرفة حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

// Owner Exclusive Animated Profile Intro (/api/owner-intro) — Memory-only upload, Firebase chunked (<800KB), Lazy-Load image serving
function sanitizeOwnerIntroExternalUrl(raw) {
  const val = String(raw || '').trim();
  if (!val) return '';
  if (val.length > 1500) return null;
  if (/^\/api\/owner-intro(?:\?v=\d+)?$/i.test(val)) return val;
  if (/^\/(?:api\/profile-media|uploads)\/[A-Za-z0-9._\-\/?=&]+$/i.test(val)) return val;
  try {
    const parsed = new URL(val);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.toString();
  } catch {
    return null;
  }
  return null;
}

app.get('/api/owner-intro/config', async (_req, res) => {
  setNoCacheHeaders(res);
  const cfg = await db.getOwnerIntroConfig();
  return res.json({
    enabled: Boolean(cfg.enabled),
    mediaUrl: String(cfg.mediaUrl || ''),
    updatedAt: Number(cfg.updatedAt) || 0
  });
});

app.get('/api/owner-intro', async (_req, res) => {
  const media = await db.getOwnerIntroMedia();
  if (!media || !media.dataBase64) return res.status(404).end();
  const buf = Buffer.from(String(media.dataBase64), 'base64');
  if (!buf.length) return res.status(404).end();
  const safeMime = media.mimeType === 'image/webp' ? 'image/webp' : 'image/gif';
  res.setHeader('Content-Type', safeMime);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.status(200).send(buf);
});

app.post('/api/owner-intro', requireOwner, (req, res, next) => {
  if (req.is('multipart/form-data')) {
    return uploadOwnerIntroMemory.single('file')(req, res, (err) => {
      if (!err) return next();
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'حجم الصورة المتحركة يجب ألا يتجاوز 5 ميجابايت.' });
      }
      return res.status(400).json({ error: err.message || 'تعذر استلام الصورة المتحركة.' });
    });
  }
  return next();
}, async (req, res) => {
  const MAX_INTRO_BYTES = 5 * 1024 * 1024;
  let imgBuf = null;
  if (req.file && Buffer.isBuffer(req.file.buffer)) {
    imgBuf = req.file.buffer;
  } else if (typeof req.body?.dataBase64 === 'string' && req.body.dataBase64.trim()) {
    const stripped = req.body.dataBase64.trim().replace(/^data:image\/(?:gif|webp);base64,/i, '');
    if (!/^[A-Za-z0-9+/=]+$/.test(stripped)) {
      return res.status(400).json({ error: 'بيانات الصورة المشفرة غير صالحة.' });
    }
    imgBuf = Buffer.from(stripped, 'base64');
  }

  if (imgBuf) {
    if (!imgBuf.length) return res.status(400).json({ error: 'الملف المرفوع فارغ.' });
    if (imgBuf.length > MAX_INTRO_BYTES) {
      return res.status(400).json({ error: 'حجم الصورة المتحركة يجب ألا يتجاوز 5 ميجابايت.' });
    }
    const binChk = inspectBinaryMagic(imgBuf, 'image');
    if (!binChk.ok || (binChk.mime !== 'image/gif' && binChk.mime !== 'image/webp')) {
      return res.status(400).json({ error: 'يُسمح برفع صور متحركة بصيغة GIF أو WebP فقط.' });
    }
    const ts = Date.now();
    const shouldEnable = req.body?.enabled !== false && req.body?.enabled !== 'false' && req.body?.enabled !== '0';
    const saved = await db.saveOwnerIntro({
      enabled: shouldEnable,
      mediaUrl: `/api/owner-intro?v=${ts}`,
      mimeType: binChk.mime,
      dataBase64: imgBuf.toString('base64'),
      updatedAt: ts,
      updatedBy: req.authUser?.key || 'owner'
    });
    return res.json({
      ok: true,
      url: saved.mediaUrl,
      config: {
        enabled: saved.enabled,
        mediaUrl: saved.mediaUrl,
        updatedAt: saved.updatedAt
      }
    });
  }

  const rawUrl = req.body?.mediaUrl ?? '';
  const cleanUrl = sanitizeOwnerIntroExternalUrl(rawUrl);
  if (cleanUrl === null) {
    return res.status(400).json({ error: 'يرجى إدخال رابط صورة صالح يبدأ بـ https:// أو رفع ملف GIF / WebP.' });
  }
  const ts = Date.now();
  const saved = await db.saveOwnerIntro({
    enabled: Boolean(req.body?.enabled),
    mediaUrl: cleanUrl,
    updatedAt: ts,
    updatedBy: req.authUser?.key || 'owner',
    clearBinary: !cleanUrl
  });
  return res.json({
    ok: true,
    url: saved.mediaUrl,
    config: {
      enabled: saved.enabled,
      mediaUrl: saved.mediaUrl,
      updatedAt: saved.updatedAt
    }
  });
});

app.delete('/api/owner-intro', requireOwner, async (req, res) => {
  const saved = await db.saveOwnerIntro({
    enabled: false,
    mediaUrl: '',
    updatedAt: Date.now(),
    updatedBy: req.authUser?.key || 'owner',
    clearBinary: true
  });
  return res.json({
    ok: true,
    url: '',
    config: {
      enabled: saved.enabled,
      mediaUrl: saved.mediaUrl,
      updatedAt: saved.updatedAt
    }
  });
});

app.post('/api/upload/audio', requireAuth, (req, res, next) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'chat_media')) {
    return res.status(403).json({ error: 'إرسال الرسائل الصوتية غير متاح لرتبتك الحالية.' });
  }
  if (!canPassSettingThreshold(req.authUser, 'min_rank_chat_media', 'member')) {
    return res.status(403).json({ error: 'إرسال الملفات الصوتية مقيّد حالياً لرتبة أعلى.' });
  }
  return next();
}, uploadAudio.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'لم يتم إرفاق ملف صوتي.' });
  const binChk = await validateUploadedFileBinary(req.file, 'audio');
  if (!binChk.ok) return res.status(400).json({ error: binChk.error });
  let finalUrl = `/uploads/audio/${req.file.filename}`;
  let savedInFirebase = false;
  try {
    const buf = await fs.promises.readFile(req.file.path);
    if (buf.length > 0) {
      const mediaId = `chataudio_${req.authUser.userId || 'g'}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
      const ok = await db.saveProfileMedia(mediaId, {
        mimeType: binChk.mime || req.file.mimetype || 'audio/webm',
        dataBase64: buf.toString('base64'),
        kind: 'chat_audio',
        userId: req.authUser.userId || null
      });
      if (ok) {
        finalUrl = `/api/profile-media/${mediaId}`;
        savedInFirebase = true;
        fs.promises.unlink(req.file.path).catch(() => {});
      }
    }
  } catch (err) {
    console.warn('[upload/audio] Firestore save failed:', err?.message || err);
  }
  await db.flushWrites();
  return res.json({ url: finalUrl, savedInFirebase });
});

app.post('/api/upload/wallpaper', requireRegistered, async (req, res, next) => {
  try {
    const u = await refreshReqAuthUserFromDb(req);
    if (!u || u.banned || u.isGuest) {
      return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
    }
    const canAny =
      u.role === 'site_owner' ||
      canDo(u.role, 'manage_rooms') ||
      canDo(u.role, 'access_panel') ||
      db.getAllRooms().some((r) => db.isRoomManager(r.id, u.userId, u.role) || db.hasRoomOwnerPermission(r.id, u.userId, u.role, 'style_bg'));
    if (!canAny) {
      return res.status(403).json({ error: 'تغيير خلفية الغرفة متاح للمالك وملاك ومشرفي الغرف المصرح لهم فقط.' });
    }
    return next();
  } catch (err) {
    return next(err);
  }
}, runSingleUploadSafe(uploadWallpaper, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'wallpaper',
        prefix: 'wallpaper',
        userId: req.authUser.userId
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة خلفية.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    let finalUrl = `/uploads/wallpapers/${req.file.filename}`;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `wallpaper_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/jpeg',
          dataBase64: buf.toString('base64'),
          kind: 'wallpaper',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/wallpaper] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/wallpaper error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع صورة الخلفية أو الأيقونة حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/emoji', requirePanelAccess, runSingleUploadSafe(uploadEmoji, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, isAnimated: /\.gif(\?|$)/i.test(chk.value), savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        ext: jsonImg.ext,
        kind: 'emoji',
        prefix: 'emoji',
        userId: req.authUser.userId,
        appendExt: true
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, isAnimated: jsonImg.isAnimated, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة إيموجي.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    const mime = String(binChk.mime || req.file.mimetype || 'image/png').toLowerCase();
    const ext = binChk.ext || MIME_TO_EXT[mime] || '.png';
    const isAnimated = Boolean(
      binChk.isAnimated ||
      binChk.isGif ||
      mime === 'image/gif' ||
      mime === 'image/apng' ||
      /\.(gif|apng)$/i.test(ext) ||
      /\.(gif|webp|apng)$/i.test(String(req.file.originalname || ''))
    );
    const fallbackUrl = `/uploads/emojis/${req.file.filename}`;
    let finalUrl = fallbackUrl;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `emoji_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: mime,
          dataBase64: buf.toString('base64'),
          kind: 'emoji',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/emoji] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, isAnimated, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/emoji error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع الإيموجي حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/frame', requireOwner, runSingleUploadSafe(uploadFrame, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'frame',
        prefix: 'frame',
        userId: req.authUser.userId
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة أو GIF الإطار.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    if ((req.file.size || 0) > 5 * 1024 * 1024) {
      if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({ success: false, ok: false, error: 'حجم الإطار يجب ألا يتجاوز 5 ميجابايت.' });
    }
    const fallbackUrl = `/uploads/frames/${req.file.filename}`;
    let finalUrl = fallbackUrl;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `frame_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/png',
          dataBase64: buf.toString('base64'),
          kind: 'frame',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/frame] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/frame error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع الإطار حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/profile-music', requireRegistered, (req, res, next) => {
  if (Number(db.getSiteSettings().feat_profile_music ?? 1) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'ميزة أغنية البروفايل متوقفة مؤقتاً من قبل المالك.' });
  }
  if (req.authUser.role !== 'site_owner' && (!canDo(req.authUser.role, 'profile_music') || !canPassSettingThreshold(req.authUser, 'min_rank_music', 'member'))) {
    return res.status(403).json({ error: 'رفع أغنية البروفايل غير متاح لرتبتك الحالية.' });
  }
  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (contentType.includes('application/json')) {
    return next();
  }
  return uploadProfileMusic.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'حجم الملف الصوتي يتجاوز الحد الأقصى المسموح (4 ميجابايت).' });
      }
      return res.status(400).json({ error: err.message || 'تعذر قراءة الملف الصوتي المرفوع. تأكد من اختيار صيغة صوت مدعومة (MP3 / M4A / OGG / WAV).' });
    }
    return next();
  });
}, async (req, res) => {
  try {
    let audioBuf = null;
    let rawMime = '';
    let durationSeconds = null;

    if (req.file && Buffer.isBuffer(req.file.buffer) && req.file.buffer.length > 0) {
      audioBuf = req.file.buffer;
      rawMime = String(req.file.mimetype || '').toLowerCase().split(';')[0].trim();
      if (req.body?.durationSeconds !== undefined && req.body?.durationSeconds !== '') {
        durationSeconds = Number(req.body.durationSeconds);
      }
    } else if (req.body && (req.body.dataBase64 || req.body.audioBase64)) {
      let rawB64 = String(req.body.dataBase64 || req.body.audioBase64 || '').trim();
      const dataUrlMatch = rawB64.match(/^data:([^;]+);base64,([\s\S]+)$/i);
      if (dataUrlMatch) {
        rawMime = String(dataUrlMatch[1] || '').toLowerCase().trim();
        rawB64 = dataUrlMatch[2].trim();
      } else {
        rawMime = String(req.body.mimeType || '').toLowerCase().split(';')[0].trim();
      }
      if (!rawB64) {
        return res.status(400).json({ error: 'لم يتم إرفاق بيانات صوتية صالحة.' });
      }
      audioBuf = Buffer.from(rawB64, 'base64');
      if (req.body.durationSeconds !== undefined && req.body.durationSeconds !== '') {
        durationSeconds = Number(req.body.durationSeconds);
      }
    }

    if (!audioBuf || audioBuf.length === 0) {
      return res.status(400).json({ error: 'لم يتم إرفاق ملف صوتي.' });
    }
    if (audioBuf.length > MAX_PROFILE_MUSIC_BYTES) {
      const sizeMb = (audioBuf.length / (1024 * 1024)).toFixed(2);
      return res.status(400).json({ error: `حجم الملف الصوتي (${sizeMb} ميجابايت) يتجاوز الحد الأقصى المسموح (4 ميجابايت).` });
    }
    if (durationSeconds !== null && Number.isFinite(durationSeconds)) {
      if (durationSeconds <= 0) {
        return res.status(400).json({ error: 'الملف الصوتي غير صالح أو فارغ.' });
      }
      if (durationSeconds > MAX_PROFILE_MUSIC_SECONDS + 0.5) {
        return res.status(400).json({ error: `مدة المقطع (${Math.ceil(durationSeconds)} ثانية) تتجاوز الحد الأقصى المسموح (${MAX_PROFILE_MUSIC_SECONDS} ثانية / دقيقة واحدة).` });
      }
    }

    const binChk = inspectBinaryMagic(audioBuf.subarray(0, Math.min(audioBuf.length, 65536)), 'audio');
    if (!binChk.ok) {
      return res.status(400).json({ error: binChk.error || 'صيغة الملف الصوتي غير مدعومة (يُسمح بـ MP3, M4A, OGG, WAV, AAC).' });
    }
    const mime = String(binChk.mime || rawMime || 'audio/mpeg').toLowerCase();
    const mediaId = `music_${req.authUser.userId}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const savedInFirebase = await db.saveProfileMedia(mediaId, {
      mimeType: mime,
      dataBase64: audioBuf.toString('base64'),
      kind: 'music',
      userId: req.authUser.userId,
      durationSeconds: Number.isFinite(durationSeconds) ? durationSeconds : null
    });
    if (!savedInFirebase) {
      return res.status(500).json({ error: 'تعذر حفظ أغنية البروفايل في قاعدة البيانات حالياً، يرجى المحاولة مرة أخرى.' });
    }

    const finalUrl = `/api/profile-media/${mediaId}`;
    const prevUrl = String(req.authUser.profileMusic || '');
    if (prevUrl.startsWith('/api/profile-media/')) {
      const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
      if (oldMediaId && oldMediaId !== mediaId) {
        await db.deleteProfileMedia(oldMediaId).catch(() => {});
      }
    }

    const updated = db.updateUserCustomization(req.authUser.userId, { profileMusic: finalUrl });
    syncUserPresence(req.authUser.userId);
    await db.flushWrites();
    return res.json({ ok: true, url: finalUrl, savedInFirebase: true, user: updated ? mapUserRow(updated) : null });
  } catch (err) {
    console.error('[upload/profile-music error]', err?.message || err);
    return res.status(500).json({ error: 'حدث خطأ أثناء معالجة وحفظ أغنية البروفايل، يرجى المحاولة مرة أخرى.' });
  }
});

app.delete('/api/profile/music', requireRegistered, async (req, res) => {
  const prevUrl = String(req.authUser.profileMusic || '');
  if (prevUrl.startsWith('/api/profile-media/')) {
    const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
    if (oldMediaId) await db.deleteProfileMedia(oldMediaId).catch(() => {});
  }
  const updated = db.updateUserCustomization(req.authUser.userId, { profileMusic: '' });
  if (!updated) return res.status(404).json({ error: 'الحساب غير موجود.' });
  syncUserPresence(req.authUser.userId);
  await db.flushWrites();
  return res.json({ ok: true, user: mapUserRow(updated) });
});

const ALLOWED_SOUND_EVENT_KEYS = new Set([
  'room_msg',
  'mention',
  'pm',
  'admin_notice',
  'sanction',
  'news_wall',
  'notif',
  'quiz_win'
]);

app.post('/api/upload/sound', requireOwner, (req, res, next) => {
  return uploadSound.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'عذراً، حجم النغمة يتجاوز الحد الأقصى المسموح (1 ميجابايت) لضمان الحفظ في قاعدة البيانات وسرعة الشات.' });
      }
      return res.status(400).json({ error: err.message || 'تعذر رفع ملف النغمة الصوتية. تأكد من اختيار صيغة صوت مدعومة.' });
    }
    return next();
  });
}, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'لم يتم إرفاق ملف صوتي.' });
  const soundKey = String(req.body?.soundKey || '').trim();
  if (!ALLOWED_SOUND_EVENT_KEYS.has(soundKey)) {
    if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'مفتاح النغمة غير صالح.' });
  }
  if ((req.file.size || 0) > MAX_SOUND_UPLOAD_BYTES) {
    if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: `عذراً، حجم الملف (${Math.ceil((req.file.size || 0) / 1024)} كيلوبايت) يتجاوز الحد الأقصى المسموح (1 ميجابايت) لضمان الحفظ الآمن في قاعدة البيانات.` });
  }
  const binChk = await validateUploadedFileBinary(req.file, 'audio');
  if (!binChk.ok) return res.status(400).json({ error: binChk.error });
  if (!['.mp3', '.mp4', '.m4a', '.aac', '.ogg', '.wav', '.webm'].includes(String(binChk.ext || '').toLowerCase())) {
    if (req.file.path) fs.promises.unlink(req.file.path).catch(() => {});
    return res.status(400).json({ error: 'يُسمح فقط برفع نغمات بصيغ الجوال المعروفة (MP3 / M4A / AAC / WAV / OGG).' });
  }

  const mime = String(binChk.mime || req.file.mimetype || 'audio/mpeg').toLowerCase();
  const fallbackUrl = `/uploads/sounds/${req.file.filename}`;
  let finalUrl = fallbackUrl;
  let savedInFirebase = false;
  try {
    const buf = await fs.promises.readFile(req.file.path);
    const mediaId = `sound_${soundKey}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const ok = await db.saveProfileMedia(mediaId, {
      mimeType: mime,
      dataBase64: buf.toString('base64'),
      kind: 'sound',
      userId: req.authUser.userId
    });
    if (ok) {
      finalUrl = `/api/profile-media/${mediaId}`;
      savedInFirebase = true;
      fs.promises.unlink(req.file.path).catch(() => {});
    }
  } catch {
    // fallback to disk url
  }

  const curEffects = db.getSiteSettings().sound_effects || {};
  const prevUrl = String(curEffects[soundKey] || '');
  if (prevUrl.startsWith('/api/profile-media/')) {
    const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
    if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
  }

  db.updateSiteSettings({ sound_effects: { ...curEffects, [soundKey]: finalUrl } });
  const pubSettings = toLightSettingsCopy(db.getPublicSiteSettings());
  if (io) io.emit('settings', pubSettings);
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تحديث نغمة صوتية',
    details: `${soundKey} (${Math.round((req.file.size || 0) / 1024)}KB)`
  });
  await db.flushWrites();
  return res.json({ ok: true, soundKey, url: finalUrl, savedInFirebase, settings: pubSettings });
});

app.post('/api/upload/rank-icon', requirePanelAccess, runSingleUploadSafe(uploadRankIcon, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'rank_icon',
        prefix: 'rank',
        userId: req.authUser.userId
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق أيقونة رتبة.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    let finalUrl = `/uploads/rank_icons/${req.file.filename}`;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `rank_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/png',
          dataBase64: buf.toString('base64'),
          kind: 'rank_icon',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/rank-icon] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/rank-icon error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع أيقونة الرتبة حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/site-logo', requirePanelAccess, runSingleUploadSafe(uploadAvatar, 'file'), async (req, res) => {
  try {
    if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'access_panel')) {
      if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(403).json({ success: false, ok: false, error: 'صلاحية تعديل الشعار غير متوفرة.' });
    }
    let finalUrl = '';
    let savedInFirebase = false;
    let persistedInBackground = false;
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          finalUrl = chk.value;
          savedInFirebase = true;
        } else {
          return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
        }
      } else {
        const savedLogo = await persistJsonImageBuffer({
          base64: jsonImg.base64,
          mime: jsonImg.mime,
          kind: 'logo',
          prefix: 'logo',
          userId: req.authUser.userId
        });
        finalUrl = savedLogo.url;
        savedInFirebase = savedLogo.savedInFirebase;
        persistedInBackground = Boolean(savedLogo.persistedInBackground);
      }
    } else {
      if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة الشعار.' });
      const binChk = await validateUploadedFileBinary(req.file, 'image');
      if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
      finalUrl = `/uploads/avatars/${req.file.filename}`;
      try {
        const buf = await fs.promises.readFile(req.file.path);
        if (buf.length > 0) {
          const mediaId = `logo_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
          const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
            mimeType: binChk.mime || req.file.mimetype || 'image/png',
            dataBase64: buf.toString('base64'),
            kind: 'logo',
            userId: req.authUser.userId
          });
          if (saveRes.savedInFirebase) {
            finalUrl = `/api/profile-media/${mediaId}`;
            savedInFirebase = true;
            persistedInBackground = Boolean(saveRes.persistedInBackground);
            fs.promises.unlink(req.file.path).catch(() => {});
          }
        }
      } catch (err) {
        console.warn('[upload/site-logo] Firestore save failed:', err?.message || err);
      }
    }
    const nextIconVer = Date.now();
    const updatedSettings = db.updateSiteSettings({ site_logo: finalUrl, iconUpdatedAt: nextIconVer });
    invalidateDynamicAppIconCache();
    if (typeof rebuildCachedIconVersionOutputs === 'function') {
      rebuildCachedIconVersionOutputs(updatedSettings?.iconUpdatedAt || nextIconVer);
    }
    flushWritesNonBlocking(450);
    if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground, iconVersion: updatedSettings?.iconUpdatedAt || nextIconVer });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/site-logo error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع شعار الموقع حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/news', requireRegistered, async (req, res, next) => {
  try {
    const fresh = await refreshReqAuthUserFromDb(req);
    if (!fresh || fresh.banned || fresh.isGuest) {
      return res.status(403).json({ success: false, ok: false, error: 'جلسة غير صالحة أو محظورة.' });
    }
    if (fresh.role !== 'site_owner' && !canDo(fresh.role, 'publish_news')) {
      return res.status(403).json({ success: false, ok: false, error: 'ليست لديك صلاحية نشر الأخبار.' });
    }
    return next();
  } catch (err) {
    return next(err);
  }
}, runSingleUploadSafe(uploadNewsImg, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'news',
        prefix: 'news',
        userId: req.authUser.userId
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة الخبر.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    let finalUrl = `/uploads/news/${req.file.filename}`;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `news_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/jpeg',
          dataBase64: buf.toString('base64'),
          kind: 'news',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/news] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/news error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع صورة الحائط أو الخبر حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/upload/bot-avatar', requireBotAccess, runSingleUploadSafe(uploadAvatar, 'file'), async (req, res) => {
  try {
    if (isJsonImageUploadRequest(req)) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        if (jsonImg.empty && req.body?.url) {
          const chk = validateHttpsOrLocalUrl(String(req.body.url).trim(), { allowDataImage: true });
          if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
          return res.json({ success: true, ok: true, url: chk.value, savedInFirebase: true });
        }
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const { url, savedInFirebase, persistedInBackground } = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind: 'bot_avatar',
        prefix: 'bot',
        userId: req.authUser.userId
      });
      flushWritesNonBlocking(450);
      return res.json({ success: true, ok: true, url, savedInFirebase, persistedInBackground });
    }
    if (!req.file) return res.status(400).json({ success: false, ok: false, error: 'لم يتم إرفاق صورة.' });
    const binChk = await validateUploadedFileBinary(req.file, 'image');
    if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
    const fallbackUrl = `/uploads/avatars/${req.file.filename}`;
    let finalUrl = fallbackUrl;
    let savedInFirebase = false;
    let persistedInBackground = false;
    try {
      const buf = await fs.promises.readFile(req.file.path);
      if (buf.length > 0) {
        const mediaId = `bot_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
        const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
          mimeType: binChk.mime || req.file.mimetype || 'image/jpeg',
          dataBase64: buf.toString('base64'),
          kind: 'bot_avatar',
          userId: req.authUser.userId
        });
        if (saveRes.savedInFirebase) {
          finalUrl = `/api/profile-media/${mediaId}`;
          savedInFirebase = true;
          persistedInBackground = Boolean(saveRes.persistedInBackground);
          fs.promises.unlink(req.file.path).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[upload/bot-avatar] Firestore save failed:', err?.message || err);
    }
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: finalUrl, savedInFirebase, persistedInBackground });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[upload/bot-avatar error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع صورة البوت حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

// ==========================================
// YOUTUBE SEARCH BY NAME & RADIO STATIONS
// ==========================================
app.get('/api/radio/stations', (_req, res) => {
  res.json({ stations: getActiveRadioStations() });
});

function collectYoutubeVideoRenderers(node, out = [], seen = new Set()) {
  if (!node || typeof node !== 'object' || out.length >= 14) return out;
  if (node.videoRenderer && node.videoRenderer.videoId) {
    const vr = node.videoRenderer;
    if (!seen.has(vr.videoId)) {
      seen.add(vr.videoId);
      const title = (vr.title?.runs || []).map((r) => r.text).join('') || vr.title?.simpleText || '';
      const author = (vr.ownerText?.runs || []).map((r) => r.text).join('') || (vr.longBylineText?.runs || []).map((r) => r.text).join('') || 'YouTube';
      const duration = vr.lengthText?.simpleText || vr.thumbnailOverlays?.find((o) => o?.thumbnailOverlayTimeStatusRenderer)?.thumbnailOverlayTimeStatusRenderer?.text?.simpleText || 'فيديو';
      out.push({
        videoId: vr.videoId,
        title: (title || 'فيديو يوتيوب').slice(0, 120),
        author: author.slice(0, 60),
        duration,
        thumbnail: `https://i.ytimg.com/vi/${vr.videoId}/hqdefault.jpg`
      });
    }
    return out;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      collectYoutubeVideoRenderers(item, out, seen);
      if (out.length >= 14) break;
    }
  } else {
    for (const val of Object.values(node)) {
      if (val && typeof val === 'object') {
        collectYoutubeVideoRenderers(val, out, seen);
        if (out.length >= 14) break;
      }
    }
  }
  return out;
}

const FALLBACK_YOUTUBE_SONGS = [
  { videoId: 'jfKfPfyJRdk', title: 'موسيقى هادئة للدردشة والتركيز - Lofi Radio', author: 'Lofi Girl', duration: 'مباشر' },
  { videoId: '5qap5aO4i9A', title: 'أنغام هادئة واسترخاء ليلي', author: 'ChillHop', duration: 'HD' },
  { videoId: '4xDzrJKXOOY', title: 'موسيقى سهرة واسترخاء سينث', author: 'Synth Radio', duration: 'مباشر' },
  { videoId: 'rUxyKA_-grg', title: 'أجواء مطر وموسيقى هادئة', author: 'Sleep Radio', duration: 'مباشر' },
  { videoId: 'DWcJFNfaw9c', title: 'موسيقى كافيه عربية وهادئة', author: 'Coffee Jazz', duration: 'HD' },
  { videoId: 'n61ULEU7CO0', title: 'تلاوة عطرة ومريحة للقلب', author: 'Quran Recitation', duration: 'HD' }
];

app.get('/api/youtube/search', requireAuth, async (req, res) => {
  if (Number(db.getSiteSettings().feat_youtube) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'ميزة اليوتيوب متوقفة مؤقتاً من قبل المالك.' });
  }
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'youtube')) {
    return res.status(403).json({ error: 'البحث ومشاركة اليوتيوب غير متاحة لرتبتك الحالية.' });
  }
  const q = String(req.query?.q || '').trim().slice(0, 120);
  if (!q) return res.status(400).json({ error: 'أدخل كلمة البحث عن أغنية أو فيديو يوتيوب.' });

  const results = [];
  // 1. Direct YouTube search HTML parse
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5500);
    const ytRes = await fetch(
      `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0 Safari/537.36',
          'Accept-Language': 'ar,en-US;q=0.9,en;q=0.8'
        }
      }
    );
    clearTimeout(timer);
    const html = await ytRes.text();
    const match = html.match(/var ytInitialData\s*=\s*(\{[\s\S]*?\});\s*<\/script>/);
    if (match && match[1]) {
      const parsed = JSON.parse(match[1]);
      collectYoutubeVideoRenderers(parsed, results);
    }
  } catch {
    // ignore primary scrape error and try Piped/Invidious fallback
  }

  // 2. Fallback to Piped public JSON API if YouTube HTML returned nothing
  if (results.length === 0) {
    for (const apiBase of ['https://pipedapi.kavin.rocks', 'https://pipedapi.tokhmi.xyz']) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 3500);
        const pRes = await fetch(`${apiBase}/search?q=${encodeURIComponent(q)}&filter=videos`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' }
        });
        clearTimeout(timer);
        if (!pRes.ok) continue;
        const pData = await pRes.json();
        const items = Array.isArray(pData?.items) ? pData.items : [];
        for (const it of items) {
          const vid = extractYouTubeId(it.url || '');
          if (!vid) continue;
          const durSec = Number(it.duration) || 0;
          const durText = durSec > 0 ? `${Math.floor(durSec / 60)}:${String(durSec % 60).padStart(2, '0')}` : 'فيديو';
          results.push({
            videoId: vid,
            title: String(it.title || q).slice(0, 120),
            author: String(it.uploaderName || 'YouTube').slice(0, 60),
            duration: durText,
            thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`
          });
          if (results.length >= 12) break;
        }
        if (results.length > 0) break;
      } catch {
        // try next mirror
      }
    }
  }

  // 3. Last-resort safe fallback catalog
  if (results.length === 0) {
    return res.json({
      results: FALLBACK_YOUTUBE_SONGS.map((item, idx) => ({
        ...item,
        title: idx === 0 ? `${q} — ${item.title}` : item.title,
        thumbnail: `https://i.ytimg.com/vi/${item.videoId}/hqdefault.jpg`
      }))
    });
  }

  return res.json({ results });
});

// ==========================================
// PROFILE CUSTOMIZER, CREDENTIALS, INTERACT, STEALTH, SHOP & ADDONS
// ==========================================
app.post('/api/profile/stealth', requireRegistered, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !db.isSupremeOwnerEmail(req.authUser.email) && !canDo(req.authUser.role, 'stealth')) {
    return res.status(403).json({ error: 'وضع التخفي غير مفعل لرتبتك الحالية.' });
  }
  const enabled = Boolean(req.body?.enabled);
  const resStealth = db.setUserStealth(req.authUser.userId, enabled);
  if (!resStealth || resStealth.error) {
    return res.status(403).json({ error: resStealth?.error || 'تعذر تحديث وضع التخفي.' });
  }
  syncUserPresence(req.authUser.userId);
  db.patchUserStateDoc(req.authUser.key, { isStealth: enabled, isHidden: enabled });
  await db.flushWrites();
  return res.json({ ok: true, isStealth: enabled, isHidden: enabled, user: mapUserRow(resStealth.user) });
});

app.post('/api/profile/credentials', requireRegistered, async (req, res) => {
  try {
    const { email, currentPassword, newPassword } = req.body || {};
    const existing = db.findUserById(req.authUser.userId);
    if (!existing) return res.status(404).json({ error: 'الحساب غير موجود.' });
    if (newPassword && String(newPassword).length < 5) {
      return res.status(400).json({ error: 'كلمة المرور الجديدة يجب أن تكون 5 أحرف على الأقل.' });
    }
    if (newPassword || (email && email.trim().toLowerCase() !== existing.email.toLowerCase())) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'يرجى إدخال كلمة المرور الحالية للتأكيد.' });
      }
      const passOk = await bcrypt.compare(String(currentPassword), existing.password_hash);
      if (!passOk) {
        return res.status(403).json({ error: 'كلمة المرور الحالية غير صحيحة.' });
      }
    }
    const passwordHash = newPassword ? await bcrypt.hash(String(newPassword), 10) : null;
    const upd = db.updateUserCredentials(req.authUser.userId, { email, passwordHash });
    if (upd.error) return res.status(400).json({ error: upd.error });
    syncUserPresence(req.authUser.userId);
    await db.flushWrites();
    return res.json({ ok: true, user: mapUserRow(upd.user) });
  } catch (err) {
    return res.status(500).json({ error: 'تعذر تحديث بيانات الحساب.' });
  }
});

app.post('/api/profile/interact', requireAuth, async (req, res) => {
  const { targetKey, like, rating, visit } = req.body || {};
  const settings = db.getSiteSettings();
  if (like && (req.authUser.isGuest || !req.authUser.userId)) {
    return res.status(403).json({ error: 'الإعجاب متاح للأعضاء المسجلين فقط.' });
  }
  if (like && Number(settings.feat_profile_likes) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'ميزة الإعجاب بالبروفايل متوقفة حالياً من المالك.' });
  }
  if (rating && Number(settings.feat_profile_rating) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'ميزة تقييم النجوم متوقفة حالياً من المالك.' });
  }
  if (!targetKey || !String(targetKey).startsWith('user:')) {
    return res.status(400).json({ error: 'التفاعل متاح لملفات الأعضاء المسجلين فقط.' });
  }
  if (targetKey === req.authUser.key) {
    return res.status(400).json({ error: 'لا يمكنك تقييم أو الإعجاب بملفك الشخصي.' });
  }
  const uid = Number(String(targetKey).replace('user:', ''));
  const result = db.interactProfile(uid, { actorKey: req.authUser.key, like: Boolean(like), rating, visit: Boolean(visit) });
  if (!result || !result.user) return res.status(404).json({ error: 'العضو غير موجود.' });
  const updated = result.user;

  if (Boolean(visit) && Number(settings.feat_profile_visit_notif ?? 1) !== 0) {
    const actorEntry = onlinePresenceMap.get(req.authUser.key);
    const actorStealth = Boolean(req.authUser.isStealth || actorEntry?.isStealth || isStealthEntry(actorEntry));
    if (!actorStealth) {
      const visitorName = String(req.authUser.name || (req.authUser.isGuest ? 'زائر' : 'عضو')).trim();
      const notif = db.addNotification({
        targetKey: `user:${uid}`,
        title: '👁️ زيارة للملف الشخصي',
        body: `زار ملفك الشخصي: ${visitorName}`,
        category: 'profile_visit',
        fromKey: req.authUser.key
      });
      emitNotificationToUser(null, `user:${uid}`, notif);
    }
  }

  if (Boolean(like) && result.liked === true) {
    const likeDedupeKey = `${req.authUser.key}__user:${uid}`;
    if (!sentProfileLikeNotifRamSet.has(likeDedupeKey)) {
      if (sentProfileLikeNotifRamSet.size >= PROFILE_LIKE_DEDUP_MAX) {
        const oldestLikeKey = sentProfileLikeNotifRamSet.values().next().value;
        if (oldestLikeKey !== undefined) sentProfileLikeNotifRamSet.delete(oldestLikeKey);
      }
      sentProfileLikeNotifRamSet.add(likeDedupeKey);
      const likerName = db.sanitizePlainText(String(req.authUser.name || 'عضو'), 40) || 'عضو';
      const nowMs = Date.now();
      const likeNotif = db.addNotification({
        targetKey: `user:${uid}`,
        title: '👍 إعجاب بالملف الشخصي',
        body: `👍 أعجب ${likerName} بملفك الشخصي`,
        category: 'profile_like',
        fromKey: req.authUser.key
      });
      const enrichedLikeNotif = likeNotif
        ? { ...likeNotif, silent: true, timestamp: nowMs, created_at_ms: nowMs }
        : {
            id: `plike_${nowMs}_${crypto.randomBytes(2).toString('hex')}`,
            target_key: `user:${uid}`,
            title: '👍 إعجاب بالملف الشخصي',
            body: `👍 أعجب ${likerName} بملفك الشخصي`,
            category: 'profile_like',
            from_key: req.authUser.key,
            is_read: 0,
            silent: true,
            timestamp: nowMs,
            created_at_ms: nowMs,
            created_at: new Date(nowMs).toISOString()
          };
      emitNotificationToUser(null, `user:${uid}`, enrichedLikeNotif);
    }
  }

  if (Boolean(like)) {
    emitToUserKey(`user:${uid}`, 'admin_sync', {
      kind: 'profile_likes_updated',
      targetKey: `user:${uid}`,
      likesCount: Number(updated.likes_count) || 0,
      likedBy: Array.isArray(updated.liked_by) ? updated.liked_by : []
    });
  }

  syncUserPresence(uid);
  await db.flushWrites();
  return res.json({ ok: true, liked: result.liked, user: mapUserRow(updated) });
});

app.get('/api/profile/likers', requireAuth, (req, res) => {
  if (req.authUser.isGuest || !req.authUser.userId) {
    return res.json({ likesCount: 0, likers: [] });
  }
  const uRow = db.findUserById(req.authUser.userId);
  if (!uRow) return res.status(404).json({ error: 'الحساب غير موجود.' });
  const rawLikedBy = Array.isArray(uRow.liked_by) ? uRow.liked_by : [];
  const likers = rawLikedBy
    .slice()
    .reverse()
    .map((actorKey) => {
      const k = String(actorKey || '').trim();
      if (!k) return null;
      const uidNum = k.startsWith('user:') ? Number(k.slice(5)) : NaN;
      const row = Number.isFinite(uidNum) && uidNum > 0 ? db.findUserById(uidNum) : null;
      const live = onlinePresenceMap.get(k);
      const name = live?.name || row?.username || row?.display_name || (k.startsWith('guest:') ? 'زائر' : 'عضو');
      const role = live?.role || row?.role || 'member';
      const rankLabel = db.getRankByKey(role)?.label || '';
      const rawAv = live?.avatarUrl || row?.avatar_url || '';
      const userBase = resolveUserMediaRouteBase({ key: k, userId: row?.id || null, avatarUrl: rawAv });
      let lightAvatar = '';
      if (rawAv && !isDataImageUrl(rawAv)) {
        lightAvatar = rawAv;
      } else if (isDataImageUrl(rawAv) && userBase) {
        lightAvatar = toLightMediaUrl(rawAv, `/api/media/${userBase.type}/${encodeURIComponent(userBase.id)}/avatar`, `${userBase.type}:${userBase.id}:avatar`);
      }
      return {
        key: k,
        name: db.sanitizePlainText(String(name || 'عضو'), 40) || 'عضو',
        role,
        rankLabel,
        avatarUrl: lightAvatar
      };
    })
    .filter(Boolean);
  return res.json({
    likesCount: Math.max(Number(uRow.likes_count) || 0, likers.length),
    likers
  });
});

app.get('/api/profile/:key', requireAuth, async (req, res) => {
  const targetKey = String(req.params.key || '').trim();
  if (!targetKey) return res.status(400).json({ error: 'معرف العضو مطلوب.' });
  const entry = await getPresenceOrAuthEntry(targetKey);
  if (!entry) return res.status(404).json({ error: 'العضو غير موجود.' });
  const isViewerOwner = isViewerSupremeOwner(req.authUser);
  const safeUser = { ...entry };
  delete safeUser.password_hash;
  if (!isViewerOwner) {
    delete safeUser.email;
    delete safeUser.ipAddress;
    delete safeUser.deviceId;
    delete safeUser.fingerprint;
    delete safeUser.userAgent;
  }
  if (safeUser.isStealth && !isViewerOwner && safeUser.key !== req.authUser.key) {
    safeUser.online = false;
  }
  const rawFriends = safeUser.isGuest ? [] : db.getFriendsForUser(safeUser.key).filter((f) => f.status === 'accepted');
  const friends = rawFriends.map((f) => {
    const fUid = String(f.friend_key || '').startsWith('user:') ? Number(String(f.friend_key).slice(5)) : null;
    const fRow = fUid ? db.findUserById(fUid) : null;
    const fLive = onlinePresenceMap.get(f.friend_key);
    return {
      friend_key: f.friend_key,
      friend_name: fRow ? db.getEffectiveName(fRow) : f.friend_name,
      friend_role: fRow ? fRow.role : f.friend_role,
      friend_avatar: fRow ? (fRow.avatar_url || f.friend_avatar || '') : (f.friend_avatar || ''),
      avatar_frame: fRow ? (fRow.avatar_frame || 'none') : 'none',
      online: Boolean(fLive && !(fLive.isStealth && !isViewerOwner)),
      status: f.status
    };
  });
  const wallPosts = safeUser.isGuest ? [] : db.getWallPosts().filter((p) => p.author_key === safeUser.key).slice(0, 12);
  return res.json({ ok: true, user: safeUser, friends, wallPosts });
});

app.post('/api/profile/customize', requireRegistered, async (req, res) => {
  const {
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
  } = req.body || {};

  if (textColor !== undefined && textColor !== '' && !parseHexColorRgb(textColor)) {
    return res.status(400).json({ error: 'صيغة لون النص غير صالحة.' });
  }
  if (nameColor !== undefined && nameColor !== '' && !parseHexColorRgb(nameColor)) {
    return res.status(400).json({ error: 'صيغة لون الاسم غير صالحة.' });
  }

  const currentEffectiveName = String(req.authUser.displayName || req.authUser.name || '').trim();
  const nextCleanDisplayName = displayName !== undefined ? db.sanitizePlainText(String(displayName || ''), 28) : currentEffectiveName;
  if (
    displayName !== undefined &&
    nextCleanDisplayName !== currentEffectiveName &&
    req.authUser.role !== 'site_owner' &&
    !canDo(req.authUser.role, 'change_name')
  ) {
    return res.status(403).json({ error: 'تغيير الاسم المستعار غير متاح لرتبتك الحالية.' });
  }
  if (
    displayName !== undefined &&
    nextCleanDisplayName !== currentEffectiveName &&
    nextCleanDisplayName.length >= 2 &&
    findConflictingNameOwner(nextCleanDisplayName, {
      excludeUserId: req.authUser.userId,
      excludeKey: req.authUser.key
    })
  ) {
    return res.status(409).json({ error: DUPLICATE_NAME_ERROR });
  }

  const canUseAddons = req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'use_addons');
  const wantsAddonEquip =
    (nameplateStyle !== undefined && nameplateStyle !== 'default' && nameplateStyle !== req.authUser.nameplateStyle) ||
    (nameShine !== undefined && nameShine !== 'none' && nameShine !== req.authUser.nameShine) ||
    (profileBgEffect !== undefined && profileBgEffect !== 'none' && profileBgEffect !== req.authUser.profileBgEffect) ||
    (vipWings === true && !req.authUser.vipWings);

  if (avatarFrame === 'owner_sovereign' && req.authUser.role !== 'site_owner' && !db.isSupremeOwnerEmail(req.authUser.email)) {
    return res.status(403).json({ error: 'إطار الكسوف الملكي حصري للمالك فقط.' });
  }
  if (avatarFrame !== undefined && avatarFrame !== 'none' && avatarFrame !== req.authUser.avatarFrame && req.authUser.role !== 'site_owner') {
    const foundFrame = getEffectiveFramesCatalog().find((f) => f.id === avatarFrame);
    const curUserRow = db.findUserById(req.authUser.userId);
    const frameAllowed =
      foundFrame &&
      !foundFrame.ownerOnly &&
      (foundFrame.isFree || Number(foundFrame.price || 0) === 0 || db.isFrameOwnedAndValid(curUserRow, foundFrame.id));
    if (!frameAllowed) {
      return res.status(403).json({ error: 'المتجر مقفل: يجب شراء الإطار بالروبي من المتجر أولاً قبل تفعيله.' });
    }
  }
  if (wantsAddonEquip && !canUseAddons) {
    return res.status(403).json({ error: 'استخدام الإضافات (اللمعة والقوالب والخلفيات) غير مفعّل لرتبتك الحالية.' });
  }
  if (profileBgEffect !== undefined && profileBgEffect !== 'none' && profileBgEffect !== req.authUser.profileBgEffect && !canPassSettingThreshold(req.authUser, 'min_rank_bg_effect', 'member')) {
    return res.status(403).json({ error: 'خلفيات الملف المتحركة مقيّدة حالياً لرتبة أعلى من رتبتك.' });
  }
  if (
    profileMusic !== undefined &&
    profileMusic !== '' &&
    profileMusic !== req.authUser.profileMusic &&
    req.authUser.role !== 'site_owner' &&
    (!canDo(req.authUser.role, 'profile_music') || !canPassSettingThreshold(req.authUser, 'min_rank_music', 'member'))
  ) {
    return res.status(403).json({ error: 'إضافة أو تغيير أغنية الملف الشخصي غير متاح لرتبتك الحالية.' });
  }
  const changingNameStyle =
    (nameColor !== undefined && nameColor !== req.authUser.nameColor) ||
    (nameBgColor !== undefined && nameBgColor !== req.authUser.nameBgColor) ||
    (neonColor !== undefined && neonColor !== req.authUser.neonColor) ||
    (nameFontSize !== undefined && Number(nameFontSize) !== Number(req.authUser.nameFontSize || 14)) ||
    (nameFontStyle !== undefined && normalizeFontStyle(nameFontStyle) !== normalizeFontStyle(req.authUser.nameFontStyle || req.authUser.fontStyle)) ||
    (nameStyleMode !== undefined && nameStyleMode !== (req.authUser.nameStyleMode || 'solid')) ||
    (nameGradient !== undefined && nameGradient !== (req.authUser.nameGradient || 'gold_royal'));
  if (changingNameStyle && !canPassSettingThreshold(req.authUser, 'min_rank_name_style', 'member')) {
    return res.status(403).json({ error: 'تخصيص لون وخط الاسم وتوهج النيون مقيّد حالياً لرتبة أعلى.' });
  }
  const changingMsgStyle =
    !resetMsgStyle && (
      (textColor !== undefined && textColor !== req.authUser.textColor) ||
      (fontSize !== undefined && Number(fontSize) !== Number(req.authUser.fontSize || 14)) ||
      (fontFamily !== undefined && normalizeProfileFont(fontFamily) !== normalizeProfileFont(req.authUser.fontFamily)) ||
      (fontStyle !== undefined && normalizeFontStyle(fontStyle) !== normalizeFontStyle(req.authUser.fontStyle))
    );
  if (changingMsgStyle && !canPassSettingThreshold(req.authUser, 'min_rank_msg_style', 'member')) {
    return res.status(403).json({ error: 'تلوين وتكبير خط الرسائل مقيّد حالياً لرتبة أعلى من رتبتك.' });
  }

  let nextAvatarUrl = avatarUrl;
  if (avatarUrl !== undefined && avatarUrl !== (req.authUser.avatarUrl || '')) {
    if (avatarUrl !== '' && !canPassSettingThreshold(req.authUser, 'min_rank_avatar', 'member')) {
      return res.status(403).json({ error: 'تغيير الصورة الشخصية مقيّد حالياً لرتبة أعلى من رتبتك.' });
    }
    const chk = validateHttpsOrLocalUrl(avatarUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `الصورة الشخصية: ${chk.error}` });
    if (/^data:image\/gif;base64,/i.test(chk.value) && !canUserUploadAnimatedGif(req.authUser)) {
      return res.status(403).json({ error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
    }
    if (chk.value.startsWith('data:image/') && chk.value.length > 150000) {
      return res.status(400).json({ error: 'حجم الصورة الشخصية كبير جداً، يرجى اختيار صورة أصغر.' });
    }
    const prevAvatar = String(req.authUser.avatarUrl || '');
    if (prevAvatar.startsWith('/api/profile-media/') && prevAvatar !== chk.value) {
      const oldMediaId = prevAvatar.replace('/api/profile-media/', '').split('?')[0];
      if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
    }
    nextAvatarUrl = chk.value;
  }

  let nextCoverUrl = coverUrl;
  if (coverUrl !== undefined && coverUrl !== (req.authUser.coverUrl || '')) {
    if (coverUrl !== '' && !canPassSettingThreshold(req.authUser, 'min_rank_cover', 'member')) {
      return res.status(403).json({ error: 'تغيير صورة الغلاف مقيّد حالياً لرتبة أعلى من رتبتك.' });
    }
    const chk = validateHttpsOrLocalUrl(coverUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `صورة الغلاف: ${chk.error}` });
    if (/^data:image\/gif;base64,/i.test(chk.value) && !canUserUploadAnimatedGif(req.authUser)) {
      return res.status(403).json({ error: 'رفع صور GIF المتحركة متاح للمالك وأعلى رتبتين فقط.' });
    }
    if (chk.value.startsWith('data:image/') && chk.value.length > 150000) {
      return res.status(400).json({ error: 'حجم صورة الغلاف كبير جداً، يرجى اختيار صورة أصغر.' });
    }
    const prevCover = String(req.authUser.coverUrl || '');
    if (prevCover.startsWith('/api/profile-media/') && prevCover !== chk.value) {
      const oldMediaId = prevCover.replace('/api/profile-media/', '').split('?')[0];
      if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
    }
    nextCoverUrl = chk.value;
  }
  if (profileMusic !== undefined) {
    const chk = validateHttpsOrLocalUrl(profileMusic, { allowPreset: true });
    if (!chk.ok) return res.status(400).json({ error: `موسيقى البروفايل: ${chk.error}` });
    const prevMusic = String(req.authUser.profileMusic || '');
    if (prevMusic.startsWith('/api/profile-media/') && prevMusic !== chk.value) {
      const oldMediaId = prevMusic.replace('/api/profile-media/', '').split('?')[0];
      if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
    }
  }

  const clampedMsgSize = fontSize !== undefined ? Math.max(13, Math.min(18, Number(fontSize) || 14)) : undefined;
  const clampedNameSize = nameFontSize !== undefined ? Math.max(13, Math.min(18, Number(nameFontSize) || 14)) : undefined;

  const updated = db.updateUserCustomization(req.authUser.userId, {
    displayName: displayName !== undefined && !canDo(req.authUser.role, 'change_name') && req.authUser.role !== 'site_owner' ? undefined : displayName,
    nameColor,
    textColor,
    nameBgColor,
    neonColor,
    fontFamily: fontFamily !== undefined ? normalizeProfileFont(fontFamily) : undefined,
    fontStyle: fontStyle !== undefined ? normalizeFontStyle(fontStyle) : undefined,
    nameFontStyle: nameFontStyle !== undefined ? normalizeFontStyle(nameFontStyle) : undefined,
    fontSize: clampedMsgSize,
    nameFontSize: clampedNameSize,
    nameStyleMode,
    nameGradient,
    avatarUrl: nextAvatarUrl,
    coverUrl: nextCoverUrl,
    avatarFrame,
    nameplateStyle,
    nameShine,
    nameAnim: nameAnim !== undefined ? normalizeNameAnim(nameAnim) : undefined,
    nameAnimSpeed: nameAnimSpeed !== undefined ? normalizeNameAnimSpeed(nameAnimSpeed) : undefined,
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
    resetMsgStyle: Boolean(resetMsgStyle)
  });
  if (!updated) return res.status(404).json({ error: 'الحساب غير موجود.' });
  syncUserPresence(req.authUser.userId);
  flushWritesNonBlocking(1200);
  return res.json({ user: mapUserRow(updated) });
});

app.get('/api/shop/items', (_req, res) => {
  const s = db.getSiteSettings();
  res.json({
    storeEnabled: Number(s.feat_store) !== 0,
    frames: toLightFramesList(getEffectiveFramesCatalog()),
    ranks: getPurchasableRanksCatalog(),
    nameplates: SHOP_NAMEPLATES,
    shines: NAME_SHINES,
    nameAnimations: NAME_ANIMATIONS,
    nameAnimSpeeds: NAME_ANIM_SPEEDS,
    profileBackgrounds: PROFILE_BG_EFFECTS,
    rankBadgeStyles: RANK_BADGE_STYLES,
    musicPresets: PROFILE_MUSIC_PRESETS,
    radioStations: getActiveRadioStations(),
    gifts: toLightGiftsList(db.getGiftsCatalog())
  });
});

app.post('/api/shop/buy', requireRegistered, async (req, res) => {
  const { type = 'frame', itemId } = req.body || {};
  const settings = db.getSiteSettings();
  if (Number(settings.feat_store) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'المتجر متوقف مؤقتاً من قبل مالك الموقع.' });
  }

  if (type === 'rank') {
    const catalog = getPurchasableRanksCatalog();
    const targetRank = catalog.find((r) => r.key === itemId);
    if (!targetRank) return res.status(400).json({ error: 'هذه الرتبة غير متوفرة للشراء.' });
    const result = db.purchaseRankWithRuby(req.authUser.userId, targetRank.key, targetRank.price);
    if (result?.error) return res.status(400).json({ error: result.error });
    syncUserPresence(req.authUser.userId);
    await db.flushWrites();
    return res.json({ user: mapUserRow(result.user), purchased: true, rank: targetRank });
  }

  if (type !== 'frame') {
    return res.status(400).json({ error: 'الشراء بالروبي متاح للإطارات والرتب فقط.' });
  }
  const found = getEffectiveFramesCatalog().find((f) => f.id === itemId);
  if (!found) return res.status(400).json({ error: 'الإطار غير موجود.' });
  if (found.ownerOnly && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'هذا الإطار حصري لصاحب الموقع فقط.' });
  }
  const result = db.purchaseFrameWithRuby(
    req.authUser.userId,
    found.id,
    found.price || 0,
    found.durationType || 'permanent'
  );
  if (result?.error) return res.status(400).json({ error: result.error });
  syncUserPresence(req.authUser.userId);
  await db.flushWrites();
  return res.json({ user: mapUserRow(result.user), purchased: !result.alreadyOwned, frame: found });
});

app.post('/api/shop/equip', requireRegistered, async (req, res) => {
  const { type, itemId } = req.body || {};
  const canUseAddons = req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'use_addons');
  const isClearing =
    itemId === 'none' || itemId === 'default' || itemId === '' || itemId === false || itemId === 0;

  if (type === 'frame') {
    const found = getEffectiveFramesCatalog().find((f) => f.id === itemId);
    if (!found) return res.status(400).json({ error: 'الإطار غير موجود.' });
    if (found.ownerOnly && req.authUser.role !== 'site_owner') {
      return res.status(403).json({ error: 'هذا الإطار حصري لصاحب الموقع فقط.' });
    }
    const curUser = db.findUserById(req.authUser.userId);
    const isFreeOrOwned =
      req.authUser.role === 'site_owner' ||
      found.id === 'none' ||
      (!found.ownerOnly && (found.isFree || Number(found.price || 0) === 0)) ||
      db.isFrameOwnedAndValid(curUser, found.id);
    if (!isFreeOrOwned) {
      return res.status(403).json({ error: 'المتجر مقفل: يجب شراء الإطار بالروبي أولاً (أو انتهت مدة صلاحيته).' });
    }
    const updated = db.updateUserCustomization(req.authUser.userId, { avatarFrame: found.id });
    syncUserPresence(req.authUser.userId);
    await db.flushWrites();
    return res.json({ user: mapUserRow(updated) });
  }

  if (!isClearing && type !== 'name_anim' && type !== 'name_anim_speed' && !canUseAddons) {
    return res.status(403).json({ error: 'رتبتك لا تملك صلاحية استخدام الإضافات حالياً.' });
  }
  if (!isClearing && type === 'bg_effect' && !canPassSettingThreshold(req.authUser, 'min_rank_bg_effect', 'member')) {
    return res.status(403).json({ error: 'خلفيات البروفايل المتحركة مقيّدة لرتبة أعلى من رتبتك.' });
  }
  if (!isClearing && type === 'music' && !canPassSettingThreshold(req.authUser, 'min_rank_music', 'member')) {
    return res.status(403).json({ error: 'أغاني الملف الشخصي مقيّدة لرتبة أعلى من رتبتك.' });
  }

  let patch = null;
  if (type === 'nameplate') {
    const exists = SHOP_NAMEPLATES.some((n) => n.id === itemId);
    if (!exists) return res.status(400).json({ error: 'القالب غير موجود.' });
    patch = { nameplateStyle: itemId };
  } else if (type === 'shine') {
    const exists = NAME_SHINES.some((s) => s.id === itemId);
    if (!exists) return res.status(400).json({ error: 'اللمعة غير موجودة.' });
    patch = { nameShine: itemId };
  } else if (type === 'name_anim') {
    patch = { nameAnim: normalizeNameAnim(itemId) };
  } else if (type === 'name_anim_speed') {
    patch = { nameAnimSpeed: normalizeNameAnimSpeed(itemId) };
  } else if (type === 'bg_effect') {
    const exists = PROFILE_BG_EFFECTS.some((b) => b.id === itemId);
    if (!exists) return res.status(400).json({ error: 'الخلفية المتحركة غير موجودة.' });
    patch = { profileBgEffect: itemId };
  } else if (type === 'wings') {
    return res.status(400).json({ error: 'تم إيقاف ميزة الأجنحة بجانب الاسم.' });
  } else if (type === 'music') {
    patch = { profileMusic: String(itemId || '').slice(0, 300) };
  } else {
    return res.status(400).json({ error: 'نوع الإضافة غير صالح.' });
  }

  const updated = db.updateUserCustomization(req.authUser.userId, patch);
  syncUserPresence(req.authUser.userId);
  await db.flushWrites();
  return res.json({ user: mapUserRow(updated) });
});

// ==========================================
// GIFTS SYSTEM
// ==========================================
app.get('/api/gifts/catalog', (_req, res) => {
  res.json({ gifts: db.getGiftsCatalog() });
});

app.get('/api/gifts/user/:key', (req, res) => {
  const targetKey = decodeURIComponent(req.params.key || '');
  res.json(db.getGiftsForUser(targetKey));
});

app.post('/api/gifts/send', requireRegistered, async (req, res) => {
  try {
    if (Number(db.getSiteSettings().feat_gifts) === 0 && req.authUser.role !== 'site_owner') {
      return res.status(403).json({ error: 'ميزة إرسال الهدايا متوقفة مؤقتاً من قبل المالك.' });
    }
    if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'gifts')) {
      return res.status(403).json({ error: 'إرسال الهدايا غير متاح لرتبتك الحالية.' });
    }
    const { toKey, toName, giftId, roomId } = req.body || {};
    if (!toKey || !giftId) {
      return res.status(400).json({ error: 'يرجى تحديد المستلم والهدية.' });
    }
    let resolvedToName = String(toName || '').trim();
    if (String(toKey).startsWith('user:')) {
      const uid = Number(String(toKey).replace('user:', ''));
      const targetRow = Number.isNaN(uid) ? null : db.findUserById(uid);
      if (targetRow) resolvedToName = db.getEffectiveName(targetRow);
    }
    if (!resolvedToName) resolvedToName = 'عضو';

    const result = db.sendGift({
      fromUserId: req.authUser.userId,
      fromKey: req.authUser.key,
      fromName: req.authUser.name,
      fromRole: req.authUser.role,
      toKey,
      toName: resolvedToName,
      giftId,
      roomId: roomId || ''
    });

    if (result.error) {
      return res.status(400).json({ error: result.error });
    }

    syncUserPresence(req.authUser.userId);
    if (result.receiver) {
      syncUserPresence(result.receiver.id);
    }

    if (roomId && db.getRoomById(roomId)) {
      db.addMessage({
        roomId,
        senderKey: req.authUser.key,
        senderName: req.authUser.name,
        senderRole: req.authUser.role,
        nameColor: req.authUser.nameColor,
        textColor: '#fef3c7',
        nameBgColor: req.authUser.nameBgColor,
        neonColor: req.authUser.neonColor,
        fontFamily: req.authUser.fontFamily,
        fontStyle: req.authUser.fontStyle,
        avatarUrl: req.authUser.avatarUrl,
        avatarFrame: req.authUser.avatarFrame,
        nameplateStyle: req.authUser.nameplateStyle,
        nameShine: req.authUser.nameShine,
        vipWings: req.authUser.vipWings,
        isGift: true,
        giftData: result.tx,
        msgType: 'text',
        content: `🎁 تم إرسال هدية (${result.gift.emoji} ${result.gift.name}) من "${req.authUser.name}" إلى "${resolvedToName}"!`
      });
    }

    const notif = db.addNotification({
      targetKey: toKey,
      title: `${result.gift.emoji} هدية جديدة من ${req.authUser.name}`,
      body: `أرسل لك "${req.authUser.name}" هدية (${result.gift.name}) +${result.gift.reward} عملة!`,
      category: 'gift'
    });
    emitNotificationToUser(null, toKey, notif);
    db.patchUserStateDoc(toKey, {
      lastGiftAt: Date.now(),
      lastGiftTx: result.tx,
      lastGiftEmoji: result.gift.emoji,
      lastGiftName: result.gift.name
    });

    await db.flushWrites();
    return res.json({
      ok: true,
      tx: result.tx,
      user: mapUserRow(result.sender)
    });
  } catch (err) {
    console.error('Send gift error:', err);
    return res.status(500).json({ error: 'تعذر إرسال الهدية حالياً.' });
  }
});

// ==========================================
// NEWS SYSTEM
// ==========================================
app.get('/api/news', (_req, res) => {
  res.json({ news: db.getAllNews() });
});

app.post('/api/news', requireRegistered, async (req, res) => {
  const fresh = await refreshReqAuthUserFromDb(req);
  if (!fresh || fresh.banned || fresh.isGuest) {
    return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  if (fresh.role !== 'site_owner' && !canDo(fresh.role, 'publish_news')) {
    return res.status(403).json({ error: 'ليست لديك صلاحية نشر الأخبار.' });
  }
  const { title, content, imageUrl } = req.body || {};
  if (imageUrl) {
    const chk = validateHttpsOrLocalUrl(imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const result = db.addNewsPost({
    title,
    content,
    imageUrl,
    authorKey: fresh.key,
    authorName: fresh.name,
    authorRole: fresh.role
  });
  if (result.error) return res.status(400).json({ error: result.error });

  if (io) {
    io.emit('news_updated', { news: db.getAllNews(), latestNews: result.news, actorKey: fresh.key });
  }
  flushWritesNonBlocking(450);
  return res.json({ news: result.news });
});

app.post('/api/news/:id/like', requireRegistered, async (req, res) => {
  const resLike = db.toggleNewsLike(req.params.id, req.authUser.key);
  if (!resLike) return res.status(404).json({ error: 'الخبر غير موجود.' });
  flushWritesNonBlocking(450);
  if (io) io.emit('news_updated', { news: db.getAllNews(), updatedNews: resLike.news, actorKey: req.authUser.key });
  return res.json({ ok: true, liked: resLike.liked, item: resLike.news });
});

app.post('/api/news/:id/comment', requireRegistered, async (req, res) => {
  const content = String(req.body?.content || '').trim().slice(0, 300);
  if (!content) return res.status(400).json({ error: 'اكتب تعليقك أولاً.' });
  const updated = db.addNewsComment(req.params.id, {
    authorKey: req.authUser.key,
    authorName: req.authUser.name,
    authorRole: req.authUser.role,
    avatarUrl: req.authUser.avatarUrl,
    content
  });
  if (!updated) return res.status(404).json({ error: 'الخبر غير موجود.' });
  flushWritesNonBlocking(450);
  if (io) io.emit('news_updated', { news: db.getAllNews(), updatedNews: updated, actorKey: req.authUser.key });
  return res.json({ ok: true, item: updated });
});

app.delete('/api/news/:id', requireRegistered, async (req, res) => {
  const fresh = await refreshReqAuthUserFromDb(req);
  if (!fresh || fresh.banned || fresh.isGuest) {
    return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  if (
    fresh.role !== 'site_owner' &&
    !canDo(fresh.role, 'publish_news') &&
    !canDo(fresh.role, 'access_panel')
  ) {
    return res.status(403).json({ error: 'صلاحية حذف الأخبار غير متوفرة.' });
  }
  const ok = db.deleteNewsPost(req.params.id);
  if (!ok) return res.status(404).json({ error: 'الخبر غير موجود.' });
  flushWritesNonBlocking(450);
  if (io) io.emit('news_updated', { news: db.getAllNews() });
  return res.json({ ok: true });
});

// ==========================================
// SOCIAL, FRIENDS, WALL, REPORTS, NOTIFICATIONS, LEADERBOARDS
// ==========================================
app.get('/api/social/state', requireAuth, (req, res) => {
  const key = req.authUser.key;
  const isOwnerViewer = isOwnerEntryOrEmail(req.authUser);
  const pms = db.getPrivateMessagesForUser(key);
  const unreadPmCount = pms.filter((m) => m.to_key === key && Number(m.is_read) === 0).length;
  const rawNotifs = db.getNotificationsForUser(key) || [];
  let notifications = isOwnerViewer
    ? rawNotifs
    : rawNotifs.filter((n) => n && n.category !== 'security_multi_account' && n.category !== 'security_alert' && n.category !== 'owner_first_entry' && n.category !== 'owner_admin_audit');
  if (isOwnerViewer && (ownerFirstEntryNotifs.length || ownerAdminAuditNotifs.length)) {
    const seenIds = new Set(notifications.map((n) => String(n?.id || '')));
    const extraFe = ownerFirstEntryNotifs.filter((n) => n && !seenIds.has(String(n.id || '')));
    const extraAudit = ownerAdminAuditNotifs.filter((n) => n && !seenIds.has(String(n.id || '')));
    notifications = [...extraAudit, ...extraFe, ...notifications].sort((a, b) => {
      const ta = Number(a?.timestamp || a?.created_at_ms || Date.parse(String(a?.created_at || '')) || 0);
      const tb = Number(b?.timestamp || b?.created_at_ms || Date.parse(String(b?.created_at || '')) || 0);
      return tb - ta;
    });
  }
  const unreadNotifCount = isOwnerViewer
    ? (db.getUnreadNotificationCount(key) + resolveProfileLikeUnreadAdd(key))
    : notifications.filter((n) => Number(n.is_read) === 0 && n.category !== 'news').length;
  return res.json({
    friends: db.getFriendsForUser(key),
    privateMessages: pms,
    unreadPmCount,
    wallPosts: db.getWallPosts(),
    notifications,
    unreadNotifCount,
    myGifts: db.getGiftsForUser(key),
    reports:
      req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'access_panel') ? db.getReports() : []
  });
});

app.post('/api/social/mark-seen', requireAuth, async (req, res) => {
  const { lastSeenNewsId, lastSeenWallId } = req.body || {};
  if (!req.authUser.isGuest && req.authUser.userId) {
    const updated = db.updateUserSeenMarkers(req.authUser.userId, {
      lastSeenNewsId,
      lastSeenWallId
    });
    await db.flushWrites();
    return res.json({
      ok: true,
      lastSeenNewsId: Number(updated?.last_seen_news_id) || 0,
      lastSeenWallId: Number(updated?.last_seen_wall_id) || 0
    });
  }
  return res.json({ ok: true });
});

app.post('/api/notifications/read', requireAuth, async (req, res) => {
  const notifId = String(req.body?.notifId || '').trim();
  const isOwnerViewer = isOwnerEntryOrEmail(req.authUser);
  if (notifId && isOwnerViewer) {
    const targetFe = ownerFirstEntryNotifs.find((n) => n && String(n.id) === notifId);
    const targetAudit = !targetFe ? ownerAdminAuditNotifs.find((n) => n && String(n.id) === notifId) : null;
    const hitRam = targetFe || targetAudit;
    if (hitRam) {
      hitRam.is_read = 1;
      return res.json({
        ok: true,
        unreadNotifCount: db.getUnreadNotificationCount(req.authUser.key) + resolveProfileLikeUnreadAdd(req.authUser.key)
      });
    }
  }
  db.markNotificationsRead(req.authUser.key);
  if (isOwnerViewer) {
    ownerFirstEntryNotifs.forEach((n) => {
      if (n) n.is_read = 1;
    });
    ownerAdminAuditNotifs.forEach((n) => {
      if (n) n.is_read = 1;
    });
  }
  db.patchUserStateDoc(req.authUser.key, { unreadNotifCount: 0 });
  await db.flushWrites();
  return res.json({ ok: true, unreadNotifCount: 0 });
});

app.post('/api/friends/request', requireRegistered, async (req, res) => {
  const { toKey, toName, toRole, toAvatar } = req.body || {};
  if (!toKey || toKey === req.authUser.key) {
    return res.status(400).json({ error: 'هدف غير صالح.' });
  }
  const result = db.sendFriendRequest({
    fromUser: req.authUser,
    toKey,
    toName: toName || 'عضو',
    toRole: toRole || 'member',
    toAvatar: toAvatar || ''
  });
  const notif = db.addNotification({
    targetKey: toKey,
    title: 'طلب صداقة جديد',
    body: `أرسل لك "${req.authUser.name}" طلب صداقة.`,
    category: 'friend'
  });
  emitNotificationToUser(null, toKey, notif);
  await db.flushWrites();
  return res.json(result);
});

app.post('/api/friends/respond', requireRegistered, async (req, res) => {
  const { friendKey, accept } = req.body || {};
  if (!friendKey) return res.status(400).json({ error: 'بيانات ناقصة.' });
  db.respondFriendRequest(req.authUser.key, friendKey, Boolean(accept));
  if (accept) {
    const notif = db.addNotification({
      targetKey: friendKey,
      title: 'تم قبول الصداقة',
      body: `قبل "${req.authUser.name}" طلب الصداقة!`,
      category: 'friend'
    });
    emitNotificationToUser(null, friendKey, notif);
  }
  await db.flushWrites();
  return res.json({ ok: true });
});

app.post('/api/wall', requireRegistered, async (req, res) => {
  if (Number(db.getSiteSettings().feat_wall) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'حائط المنشورات متوقف مؤقتاً من قبل المالك.' });
  }
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'wall')) {
    return res.status(403).json({ error: 'النشر على الحائط غير متاح لرتبتك الحالية.' });
  }
  const content = db.sanitizePlainText(String(req.body?.content || ''), 600);
  const imageUrl = String(req.body?.imageUrl || '').trim();
  if (imageUrl) {
    const chk = validateHttpsOrLocalUrl(imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const inviteRoomId = String(req.body?.inviteRoomId || '').trim().slice(0, 64);
  const inviteCountryFlag = String(req.body?.countryFlag || '🌍').trim().slice(0, 12);
  let inviteRoomName = '';
  let inviteOnlineCount = 0;
  if (inviteRoomId) {
    const rm = db.getRoomById(inviteRoomId);
    if (rm) {
      inviteRoomName = rm.name;
      inviteOnlineCount = getRoomUsersList(inviteRoomId).length;
    }
  }
  if (!content && !imageUrl && !inviteRoomName) {
    return res.status(400).json({ error: 'أدخل نص المنشور أو صورة أو دعوة غرفة.' });
  }
  const post = db.addWallPost({
    authorKey: req.authUser.key,
    authorName: req.authUser.name,
    authorRole: req.authUser.role,
    avatarUrl: req.authUser.avatarUrl,
    avatarFrame: req.authUser.avatarFrame,
    nameplateStyle: req.authUser.nameplateStyle,
    nameColor: req.authUser.nameColor,
    nameBgColor: req.authUser.nameBgColor,
    neonColor: req.authUser.neonColor,
    content,
    imageUrl,
    inviteRoomId: inviteRoomName ? inviteRoomId : '',
    inviteRoomName,
    inviteCountryFlag: inviteRoomName ? inviteCountryFlag : '',
    inviteOnlineCount
  });
  db.incrementActivityPoints({ userId: req.authUser.userId, roomId: null, userDelta: 3, roomDelta: 0 });
  const promo = db.checkAndApplyAutoPromotion(req.authUser.userId);
  syncUserPresence(req.authUser.userId);
  if (promo?.promoted) {
    const notif = db.addNotification({
      targetKey: req.authUser.key,
      title: `🎖️ ترقية تلقائية إلى ${promo.rank?.label || promo.newRole}!`,
      body: `مبارك! وصلت نقاط تفاعلك إلى الحد المطلوب وتمت ترقيتك تلقائياً إلى "${promo.rank?.label || promo.newRole}".`,
      category: 'system'
    });
    emitNotificationToUser(null, req.authUser.key, notif);
  }
  await db.flushWrites();
  if (io) io.emit('wall_updated', { post, wallPosts: db.getWallPosts(), actorKey: req.authUser.key, eventType: 'post' });
  return res.json({ post });
});

app.post('/api/wall/:id/like', requireAuth, async (req, res) => {
  const post = db.likeWallPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'المنشور غير موجود.' });
  await db.flushWrites();
  if (io) io.emit('wall_updated', { post, wallPosts: db.getWallPosts(), actorKey: req.authUser.key, eventType: 'like' });
  return res.json({ post });
});

app.post('/api/wall/:id/react', requireAuth, async (req, res) => {
  const type = String(req.body?.type || 'like');
  const post = db.reactWallPost(req.params.id, type);
  if (!post) return res.status(404).json({ error: 'المنشور غير موجود.' });
  await db.flushWrites();
  if (io) io.emit('wall_updated', { post, wallPosts: db.getWallPosts(), actorKey: req.authUser.key, eventType: 'react' });
  return res.json({ post });
});

app.post('/api/wall/:id/comment', requireAuth, async (req, res) => {
  if (Number(db.getSiteSettings().feat_wall) === 0 && req.authUser.role !== 'site_owner') {
    return res.status(403).json({ error: 'حائط المنشورات متوقف مؤقتاً من قبل المالك.' });
  }
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'wall')) {
    return res.status(403).json({ error: 'التعليق على الحائط غير متاح لرتبتك الحالية.' });
  }
  const content = String(req.body?.content || '').trim().slice(0, 300);
  if (!content) return res.status(400).json({ error: 'اكتب تعليقك أولاً.' });
  const post = db.addWallComment(req.params.id, {
    authorKey: req.authUser.key,
    authorName: req.authUser.name,
    authorRole: req.authUser.role,
    avatarUrl: req.authUser.avatarUrl,
    content
  });
  if (!post) return res.status(404).json({ error: 'المنشور غير موجود.' });
  if (post.author_key && post.author_key !== req.authUser.key) {
    const notif = db.addNotification({
      targetKey: post.author_key,
      title: `💬 تعليق جديد من ${req.authUser.name}`,
      body: content.slice(0, 100),
      category: 'wall'
    });
    emitNotificationToUser(null, post.author_key, notif);
  }
  await db.flushWrites();
  if (io) io.emit('wall_updated', { post, wallPosts: db.getWallPosts(), actorKey: req.authUser.key, eventType: 'comment' });
  return res.json({ post });
});

app.delete('/api/wall/:id', requireAuth, async (req, res) => {
  const posts = db.getWallPosts();
  const target = posts.find((p) => String(p.id) === String(req.params.id));
  if (!target) return res.status(404).json({ error: 'المنشور غير موجود.' });
  const canDelete =
    target.author_key === req.authUser.key ||
    req.authUser.role === 'site_owner' ||
    canDo(req.authUser.role, 'delete_msg') ||
    canDo(req.authUser.role, 'clear_room') ||
    canDo(req.authUser.role, 'access_panel');
  if (!canDelete) return res.status(403).json({ error: 'لا تملك صلاحية حذف هذا المنشور.' });
  db.deleteWallPost(req.params.id);
  await db.flushWrites();
  if (io) io.emit('wall_updated', { wallPosts: db.getWallPosts() });
  return res.json({ ok: true });
});

app.post('/api/reports', requireAuth, async (req, res) => {
  if (!checkRateLimit(`report:${req.authUser.key}`, 8, 60000).allowed) {
    return res.status(429).json({ error: 'تم إرسال عدة بلاغات مؤخراً؛ انتظر دقيقة ثم حاول مجدداً.' });
  }
  const targetName = db.sanitizePlainText(String(req.body?.targetName || '').trim(), 40);
  const reason = db.sanitizePlainText(String(req.body?.reason || '').trim(), 300);
  const roomId = db.sanitizePlainText(String(req.body?.roomId || ''), 60);
  if (!targetName || !reason) return res.status(400).json({ error: 'يرجى تحديد المبلغ عنه وسبب البلاغ.' });
  const report = db.addReport({
    reporterKey: req.authUser.key,
    reporterName: req.authUser.name,
    targetName,
    reason,
    roomId
  });
  await db.flushWrites();
  return res.json({ report });
});

app.get('/api/leaderboards', (_req, res) => {
  const all = db.getAllRegisteredUsers();
  const onlineKeys = new Set();
  for (const e of onlinePresenceMap.values()) {
    if (!isStealthEntry(e)) onlineKeys.add(e.key);
  }
  const adminActionCounts = new Map();
  for (const log of db.getAdminLogs(500)) {
    if (log.actor_key) {
      adminActionCounts.set(log.actor_key, (adminActionCounts.get(log.actor_key) || 0) + 1);
    }
  }
  const mapEntry = (u) => ({
    key: `user:${u.id}`,
    name: db.getEffectiveName(u),
    role: u.role,
    rank: db.getRankByKey(u.role),
    avatarUrl: u.avatar_url || '',
    avatarFrame: u.avatar_frame || 'none',
    nameShine: u.name_shine || 'none',
    vipWings: Boolean(u.vip_wings),
    coins: Number(u.coins) || 0,
    ruby: Number(u.coins) || 0,
    activityPoints: Number(u.activity_points) || 0,
    quizPoints: Number(u.quiz_points) || 0,
    adminActionsCount: adminActionCounts.get(`user:${u.id}`) || 0,
    giftsReceived: Number(u.gifts_received) || 0,
    vipFamily: u.vip_family || '',
    chatLevel: typeof getUserChatLevelValue === 'function' ? (getUserChatLevelValue(`user:${u.id}`) || 1) : Math.max(1, Number(u.chat_level) || 1),
    levelClicks: typeof getUserChatLevelState === 'function' ? (getUserChatLevelState(u.id)?.clicks || 0) : Math.max(0, Number(u.level_clicks) || 0),
    online: !isUserStealth(u) && onlineKeys.has(`user:${u.id}`)
  });

  const rich = [...all].sort((a, b) => (b.coins || 0) - (a.coins || 0)).slice(0, 20).map(mapEntry);
  const vips = [...all]
    .sort((a, b) => {
      const lvA = getUserChatLevelValue(`user:${a.id}`) || 1;
      const lvB = getUserChatLevelValue(`user:${b.id}`) || 1;
      return lvB - lvA || db.getRankSortWeight(b.role) - db.getRankSortWeight(a.role) || (b.activity_points || 0) - (a.activity_points || 0);
    })
    .slice(0, 20)
    .map(mapEntry);
  const activeMembers = [...all]
    .sort((a, b) => (b.activity_points || 0) - (a.activity_points || 0) || (b.gifts_received || 0) - (a.gifts_received || 0))
    .slice(0, 25)
    .map(mapEntry);
  const quizLeaders = [...all]
    .sort((a, b) => (b.quiz_points || 0) - (a.quiz_points || 0) || (b.activity_points || 0) - (a.activity_points || 0))
    .slice(0, 25)
    .map(mapEntry);
  const adminActivity = [...all]
    .filter((u) => {
      if (u.role === 'member' || u.role === 'guest') return false;
      return (
        u.role === 'site_owner' ||
        db.hasPermission(u.role, 'access_panel') ||
        db.hasPermission(u.role, 'mute') ||
        db.hasPermission(u.role, 'kick') ||
        db.hasPermission(u.role, 'ban') ||
        db.getRankPower(u.role) >= 9
      );
    })
    .map(mapEntry)
    .sort(
      (a, b) =>
        (b.activityPoints + b.adminActionsCount * 5) - (a.activityPoints + a.adminActionsCount * 5) ||
        db.getRankSortWeight(b.role) - db.getRankSortWeight(a.role)
    )
    .slice(0, 25);

  const famMap = new Map();
  for (const u of all) {
    const fam = (u.vip_family || '').trim();
    if (!fam) continue;
    const prev = famMap.get(fam) || { name: fam, members: 0, totalCoins: 0, totalActivity: 0 };
    prev.members += 1;
    prev.totalCoins += Number(u.coins) || 0;
    prev.totalActivity += Number(u.activity_points) || 0;
    famMap.set(fam, prev);
  }
  const families = [...famMap.values()].sort((a, b) => b.totalCoins - a.totalCoins).slice(0, 15);

  const activeRooms = buildRoomsPayload()
    .sort((a, b) => (b.activity_points || 0) - (a.activity_points || 0) || (b.onlineCount || 0) - (a.onlineCount || 0))
    .slice(0, 20);

  return res.json({ rich, vips, families, activeMembers, activeRooms, quizLeaders, adminActivity });
});

// Reconnect catch-up endpoint for missed room messages without duplicate flicker
app.get('/api/rooms/:id/messages', requireAuth, async (req, res) => {
  if (!req.authUser.isGuest) {
    const fresh = await refreshReqAuthUserFromDb(req);
    if (!fresh || fresh.banned) {
      return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
    }
  }
  const roomId = String(req.params.id || '').trim();
  const rm = db.getRoomById(roomId);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const isOwnerOrMod = req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'manage_rooms');
  if (!isOwnerOrMod && db.isBannedFromRoom(roomId, req.authUser.key)) {
    return res.status(403).json({ error: 'تم حظرك من هذه الغرفة.' });
  }
  if (!isOwnerOrMod && (Number(rm.min_rank_power) || 0) > db.getRankPower(req.authUser.role)) {
    return res.status(403).json({ error: 'لا تملك صلاحية عرض رسائل هذه الغرفة.' });
  }
  const afterMs = Math.max(0, Number(req.query?.after) || 0);
  const beforeMs = Math.max(0, Number(req.query?.beforeMs) || 0);
  const beforeId = Math.max(0, Number(req.query?.beforeId) || 0);
  const isSupremeViewer = isOwnerEntryOrEmail(req.authUser);
  const maxAllowed = getMessageHistoryLimitForEntry(req.authUser);
  const requestedLimit = Number(req.query?.limit);

  if (isSupremeViewer && (beforeMs > 0 || beforeId > 0)) {
    const batchLimit = Number.isFinite(requestedLimit) && requestedLimit > 0
      ? Math.max(10, Math.min(80, Math.floor(requestedLimit)))
      : 40;
    const allLatest = db.getRoomMessages(roomId, OWNER_MAX_MESSAGE_HISTORY, req.authUser.key);
    const olderMatches = allLatest.filter((m) => {
      const mTs = Number(m?.created_at_ms) || 0;
      const mId = Number(m?.id) || 0;
      if (beforeMs > 0) {
        if (mTs < beforeMs) return true;
        if (mTs === beforeMs && beforeId > 0 && mId > 0 && mId < beforeId) return true;
        return false;
      }
      return beforeId > 0 && mId > 0 && mId < beforeId;
    });
    const slice = olderMatches.slice(-batchLimit);
    return res.json({
      roomId,
      messages: toLightMessagesList(slice),
      hasMore: olderMatches.length > slice.length
    });
  }

  const limitCap = isSupremeViewer ? OWNER_MAX_MESSAGE_HISTORY : maxAllowed;
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0
    ? Math.max(1, Math.min(limitCap, Math.floor(requestedLimit)))
    : maxAllowed;
  const messages = afterMs > 0
    ? db.getRoomMessagesAfter(roomId, afterMs, limit, req.authUser.key)
    : db.getRoomMessages(roomId, limit, req.authUser.key);
  return res.json({
    roomId,
    messages: toLightMessagesList(messages),
    hasMore: isSupremeViewer && afterMs === 0
      ? db.getRoomMessages(roomId, Math.min(OWNER_MAX_MESSAGE_HISTORY, limit + 1), req.authUser.key).length > limit
      : false
  });
});

function compactAdminUserRow(u, includeFullManageFields = false) {
  const rank = db.getRankByKey(u.role);
  const isBanned = Boolean(u.isBanned || u.is_banned === 1);
  const isSupremeOwner = db.isSupremeOwnerEmail(u.email);
  const base = {
    id: u.id,
    key: `user:${u.id}`,
    username: u.username,
    displayName: db.getEffectiveName(u),
    role: u.role,
    rank,
    avatarUrl: u.avatar_url || '',
    isBanned,
    isGhosted: Boolean(u.is_ghosted === 1),
    isSupremeOwner,
    coins: Number(u.coins) || 0,
    activity_points: Number(u.activity_points) || 0
  };
  if (!includeFullManageFields) return base;
  return {
    ...base,
    email: u.email,
    display_name: u.display_name || u.username,
    coverUrl: u.cover_url || '',
    avatar_frame: u.avatar_frame || 'none',
    nameplate_style: u.nameplate_style || 'default',
    name_color: u.name_color || '',
    text_color: u.text_color || '',
    name_bg_color: u.name_bg_color || '',
    neon_color: u.neon_color || '',
    font_family: u.font_family || 'Cairo',
    font_style: u.font_style || 'Normal',
    name_font_style: u.name_font_style || u.font_style || 'Normal',
    name_style_mode: u.name_style_mode || 'solid',
    name_gradient: u.name_gradient || 'gold_royal',
    name_anim: u.name_anim || 'none',
    name_anim_speed: u.name_anim_speed || 'normal',
    name_shine: u.name_shine || 'none',
    vip_wings: Boolean(u.vip_wings),
    vip_family: u.vip_family || '',
    bio: u.bio || '',
    status_text: u.status_text || '',
    country: u.country || '',
    is_shadow_muted: Number(u.is_shadow_muted) || 0,
    is_frozen: Number(u.is_frozen) || 0,
    is_stealth: Number(u.is_stealth) || 0,
    invites_count: Number(u.invites_count) || 0,
    gifts_received: Number(u.gifts_received) || 0,
    gifts_sent: Number(u.gifts_sent) || 0,
    owned_frames: Array.isArray(u.owned_frames) ? u.owned_frames : []
  };
}

function buildAdminOverviewPayload(reqUser, requestedSection = '') {
  const section = String(requestedSection || '').trim();
  const isOwner = reqUser.role === 'site_owner';
  const canBan = isOwner || canDo(reqUser.role, 'ban');
  const canMute = isOwner || canDo(reqUser.role, 'mute');
  const canRooms = isOwner || canDo(reqUser.role, 'manage_rooms');
  const canAds = isOwner || canDo(reqUser.role, 'manage_ads');
  const canBot = isOwner || canDo(reqUser.role, 'manage_bot');
  const canUpgrade = isOwner || db.hasUpgradePrivilege(reqUser.role);
  const myMaxAssignablePower = isOwner ? 15 : db.getMaxAssignablePower(reqUser.role);
  const fullSettings = db.getSiteSettings();
  const pubSettings = db.getPublicSiteSettings();
  const onlineCount = onlinePresenceMap.size + getActiveVirtualMembersForRooms().length;
  const rawUsers = db.getAllRegisteredUsers();
  const allRooms = db.getAllRooms();
  const allRanks = db.getAllRanks();
  const allBans = (isOwner || canBan) ? db.getAllBans() : [];
  const allMutes = (isOwner || canMute) ? db.getAllActiveMutes() : [];
  const allReports = (isOwner || canBan || canMute) ? db.getReports() : [];
  const allNews = db.getAllNews();

  const stats = {
    onlineCount,
    registeredCount: rawUsers.length,
    roomsCount: allRooms.length,
    ranksCount: allRanks.length,
    bansCount: allBans.length,
    mutesCount: allMutes.length,
    reportsCount: allReports.length,
    newsCount: allNews.length,
    myMaxAssignablePower,
    canAccessBank: isOwner,
    miniPerms: {
      ban: canBan,
      mute: canMute,
      manage_rooms: canRooms,
      manage_ads: canAds,
      manage_bot: canBot,
      canUpgrade,
      upgradeCeiling: Math.max(0, myMaxAssignablePower)
    }
  };

  const want = (s) => !section || section === s;
  const needUsers = !section || ['protection', 'store_gifts', 'members_control', 'bans_mutes'].includes(section);
  const needFullUsers = !section || section === 'members_control';
  const users = needUsers
    ? rawUsers.map((u) => compactAdminUserRow(u, isOwner && needFullUsers))
    : [];

  const needRooms = !section || ['protection', 'room_typography', 'quiz_bot', 'members_control', 'bans_mutes', 'scheduled_messages', 'owner_tools'].includes(section);
  const onlineGuests = ((isOwner || canBan || canMute) && want('bans_mutes'))
    ? [...onlinePresenceMap.values()]
        .filter((e) => e && e.isGuest && !isStealthEntry(e))
        .map((e) => ({
          key: e.key,
          name: e.name || 'زائر',
          roomId: e.roomId || 'general',
          role: 'guest',
          isGuest: true
        }))
    : [];

  const needQuiz = (isOwner || canBot) && want('quiz_bot');
  const needWelcome = (isOwner || canBot) && want('welcome_bot');
  const activeQuizRooms = [];
  if (needQuiz) {
    for (const [rid, bot] of roomQuizBots.entries()) {
      if (bot.active) activeQuizRooms.push(rid);
    }
  }

  let botConfig = null;
  if (needQuiz || needWelcome) {
    botConfig = {};
    if (needQuiz) {
      botConfig.activeQuizRooms = activeQuizRooms;
      botConfig.quizSettings = {
        quiz_bot_enabled: fullSettings.quiz_bot_enabled === 0 ? 0 : 1,
        quiz_bot_room_id: String(fullSettings.quiz_bot_room_id || 'competitions'),
        quiz_interval_value: Number(fullSettings.quiz_interval_value) || (fullSettings.quiz_interval_unit === 'min' ? Math.max(1, Math.round((Number(fullSettings.quiz_interval_sec) || 60) / 60)) : (Number(fullSettings.quiz_interval_sec) || 25)),
        quiz_interval_unit: fullSettings.quiz_interval_unit === 'min' ? 'min' : 'sec',
        quiz_interval_sec: Number(fullSettings.quiz_interval_sec) || 25,
        quiz_hint_value: Number(fullSettings.quiz_hint_value) || (fullSettings.quiz_hint_unit === 'min' ? Math.max(1, Math.round((Number(fullSettings.quiz_hint_sec) || 60) / 60)) : (Number(fullSettings.quiz_hint_sec) || 12)),
        quiz_hint_unit: fullSettings.quiz_hint_unit === 'min' ? 'min' : 'sec',
        quiz_hint_sec: Number(fullSettings.quiz_hint_sec) || 12,
        quiz_reward_coins: Number(fullSettings.quiz_reward_coins) || 100,
        quiz_msg_style: fullSettings.quiz_msg_style || 'royal_gold',
        quiz_card_size: ['small', 'medium', 'large'].includes(String(fullSettings.quiz_card_size || '')) ? String(fullSettings.quiz_card_size) : 'medium',
        quiz_custom_questions: Array.isArray(fullSettings.quiz_custom_questions) ? fullSettings.quiz_custom_questions : [],
        builtinCount: QUIZ_BANK.length
      };
    }
    if (needWelcome) {
      botConfig.welcomeBotSettings = {
        welcome_bot_enabled: fullSettings.welcome_bot_enabled === 0 ? 0 : 1,
        welcome_bot_mode: fullSettings.welcome_bot_mode === 'virtual_members' ? 'virtual_members' : 'assistant',
        welcome_bot_name: String(fullSettings.welcome_bot_name || 'النظام'),
        welcome_bot_avatar: String(fullSettings.welcome_bot_avatar || ''),
        welcome_bot_greeting: String(fullSettings.welcome_bot_greeting || ''),
        welcome_bot_gemini_key: isOwner ? String(fullSettings.welcome_bot_gemini_key || '') : '',
        welcome_bot_has_gemini_key: Boolean(String(fullSettings.welcome_bot_gemini_key || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim()),
        welcome_bot_env_key_configured: Boolean(String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim()),
        welcome_bot_color: String(fullSettings.welcome_bot_color || 'royal_gold'),
        welcome_position: String(fullSettings.welcome_position || 'chat'),
        welcome_text_color: String(fullSettings.welcome_text_color || '#fef3c7'),
        welcome_bg_color: String(fullSettings.welcome_bg_color || '#0f2342'),
        welcome_font_size: String(fullSettings.welcome_font_size || 'medium'),
        welcome_border_style: String(fullSettings.welcome_border_style || 'gold'),
        virtual_members_list: Array.isArray(fullSettings.virtual_members_list) ? fullSettings.virtual_members_list : []
      };
    }
  }

  return {
    section: section || 'all',
    stats,
    settings: isOwner ? fullSettings : pubSettings,
    ranks: (!section || ['ranks_matrix', 'protection', 'room_typography', 'store_gifts', 'members_control', 'bans_mutes', 'audit_log', 'staff_activity', 'owner_tools'].includes(section)) ? allRanks : undefined,
    rooms: needRooms ? buildRoomsPayload(isOwner) : undefined,
    users,
    onlineGuests,
    bans: want('bans_mutes') ? allBans : [],
    mutes: want('bans_mutes') ? allMutes : [],
    reports: want('bans_mutes') ? allReports : [],
    emojis: isOwner
      ? (want('members_control') ? db.getAllCustomEmojis() : (section === 'room_typography' ? db.getAllCustomEmojis().slice(0, 1) : []))
      : [],
    news: isOwner && want('members_control') ? allNews : [],
    giftsCatalog: isOwner && want('store_gifts') ? db.getGiftsCatalog() : [],
    customFrames: isOwner && want('store_gifts') ? db.getAllCustomFrames() : [],
    framesCatalog: isOwner && (!section || ['ranks_matrix', 'store_gifts'].includes(section)) ? getEffectiveFramesCatalog() : [],
    adminLogs: isOwner && want('audit_log') ? getVisibleAdminLogs(100) : [],
    pmLinkAlerts: isOwner && want('audit_log') ? db.getPmLinkAlerts(60) : [],
    violationLogs: isOwner && want('audit_log') ? db.getViolationLogs(120) : [],
    roomBans: (isOwner || canRooms || canBan) && want('bans_mutes') ? db.getRoomBans() : [],
    adUnits: (isOwner || canAds) && want('ads_manager') && Array.isArray(fullSettings.ad_units) ? fullSettings.ad_units : [],
    botConfig
  };
}

const deletedAdminLogIds = new Set();
let deletedAdminLogsUpToId = 0;

function getVisibleAdminLogs(limit = 100) {
  const safeLimit = Math.max(1, Math.min(300, Number(limit) || 100));
  const raw = db.getAdminLogs(Math.max(safeLimit + deletedAdminLogIds.size + 50, 300));
  return raw
    .filter((lg) => {
      const lid = Number(lg?.id);
      if (!lid || Number.isNaN(lid)) return false;
      if (deletedAdminLogsUpToId > 0 && lid <= deletedAdminLogsUpToId) return false;
      if (deletedAdminLogIds.has(lid)) return false;
      return true;
    })
    .slice(0, safeLimit);
}

// ==========================================
// OWNER LEVELS CONTROL API (BOOST EVENT & SET MEMBER LEVEL)
// ==========================================
app.get('/api/admin/levels/state', requireOwner, (_req, res) => {
  const topUsers = [...(db.getAllRegisteredUsers() || [])]
    .map((u) => {
      const st = getUserChatLevelState(u.id);
      return {
        id: u.id,
        key: `user:${u.id}`,
        name: db.getEffectiveName(u),
        username: u.username || '',
        role: u.role || 'member',
        chatLevel: st ? st.level : Math.max(1, Number(u.chat_level) || 1),
        levelClicks: st ? st.clicks : Math.max(0, Number(u.level_clicks) || 0)
      };
    })
    .sort((a, b) => b.chatLevel - a.chatLevel || b.levelClicks - a.levelClicks)
    .slice(0, 25);
  return res.json({
    ok: true,
    boost: getLevelBoostPublicState(),
    cooldownMs: LEVEL_COOLDOWN_MS,
    topUsers
  });
});

app.post('/api/admin/levels/boost', requireOwner, (req, res) => {
  const multiplier = Math.max(2, Math.min(100, Math.floor(Number(req.body?.multiplier) || 10)));
  const durationMins = Math.max(1, Math.min(1440, Math.floor(Number(req.body?.durationMins) || 30)));
  const boost = startLevelBoostEvent(multiplier, durationMins, req.authUser?.name || 'المالك');
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تفعيل مضاعفة المستويات',
    targetKey: 'levels_boost',
    details: `×${boost.multiplier} لمدة ${boost.durationMins} دقيقة`
  });
  return res.json({ ok: true, boost });
});

app.post('/api/admin/levels/boost/stop', requireOwner, (req, res) => {
  stopLevelBoostEvent({ announce: true, reason: 'manual' });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'إيقاف مضاعفة المستويات',
    targetKey: 'levels_boost'
  });
  return res.json({ ok: true, boost: getLevelBoostPublicState() });
});

app.post('/api/admin/levels/set-user', requireOwner, async (req, res) => {
  const rawName = String(req.body?.targetName || req.body?.name || req.body?.username || '').trim();
  const rawUid = req.body?.targetUserId ? Number(req.body.targetUserId) : 0;
  const nextLevel = Math.max(1, Math.min(1000000, Math.floor(Number(req.body?.level) || 0)));
  if (!nextLevel || nextLevel < 1) {
    return res.status(400).json({ error: 'يرجى إدخال رقم مستوى صحيح (1 فأكثر).' });
  }
  let targetUser = rawUid > 0 ? db.findUserById(rawUid) : null;
  if (!targetUser && rawName && typeof db.findActiveUserByNameOrId === 'function') {
    targetUser = db.findActiveUserByNameOrId(rawName);
  }
  if (!targetUser && rawName) {
    const q = normalizeArabicText(rawName).toLowerCase();
    targetUser = (db.getAllRegisteredUsers() || []).find((u) => {
      if (!u) return false;
      const d = normalizeArabicText(u.display_name || '').toLowerCase();
      const un = normalizeArabicText(u.username || '').toLowerCase();
      return d === q || un === q || d.includes(q) || un.includes(q) || String(u.id) === rawName;
    }) || null;
  }
  if (!targetUser || !targetUser.id) {
    return res.status(404).json({ error: 'لم يتم العثور على عضو مسجل بهذا الاسم.' });
  }
  const st = getUserChatLevelState(targetUser.id);
  st.level = nextLevel;
  st.clicks = 0;
  st.dirtyLevel = false;
  st.dirtyClicks = false;
  targetUser.chat_level = nextLevel;
  targetUser.level_clicks = 0;

  const targetKey = `user:${targetUser.id}`;
  const live = onlinePresenceMap.get(targetKey);
  if (live) live.chatLevel = nextLevel;

  await persistUserChatLevelToFirestore(targetUser.id, nextLevel, 0);
  const manualLevelEvt = {
    kind: 'user_level_updated',
    at: Date.now(),
    userKey: targetKey,
    userId: Number(targetUser.id),
    chatLevel: nextLevel,
    levelClicks: 0,
    manual: true
  };
  if (targetUser.role !== 'site_owner') {
    emitToUserKey(targetKey, 'admin_sync', manualLevelEvt);
  }
  emitAdminSyncEvent('user_level_updated', {
    userKey: targetKey,
    userId: Number(targetUser.id),
    chatLevel: nextLevel,
    levelClicks: 0,
    manual: true
  });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تحديث مستوى عضو',
    targetKey,
    targetName: db.getEffectiveName(targetUser),
    details: `المستوى الجديد: ${nextLevel} (تصفير عدّاد النقرات)`
  });
  return res.json({
    ok: true,
    user: {
      id: targetUser.id,
      key: targetKey,
      name: db.getEffectiveName(targetUser),
      chatLevel: nextLevel,
      levelClicks: 0
    }
  });
});

async function deleteAdminLogDocsFromFirebase(logIds = [], { clearAll = false } = {}) {
  const health = typeof db.getFirestoreHealth === 'function' ? db.getFirestoreHealth() : { mode: 'client' };
  const mode = String(health?.mode || 'client');
  const idSet = new Set(
    (Array.isArray(logIds) ? logIds : [])
      .map((x) => Number(x))
      .filter((n) => Number.isFinite(n) && n > 0)
  );
  // Zero-Read Runtime: collect any additional admin log IDs from RAM instead of scanning Firestore 'reports'
  if (clearAll && typeof db.getAdminLogs === 'function') {
    for (const lg of db.getAdminLogs(10000)) {
      const lid = Number(lg?.id);
      if (Number.isFinite(lid) && lid > 0) idSet.add(lid);
    }
  }
  let deletedCount = 0;

  if (typeof db.deleteAdminLogsFromStore === 'function') {
    deletedCount = Math.max(deletedCount, db.deleteAdminLogsFromStore([...idSet], { clearAll }));
  }

  if (mode === 'admin') {
    const adminApp = require('firebase-admin/app');
    const adminFs = require('firebase-admin/firestore');
    if (adminApp.getApps().length > 0 && idSet.size > 0 && !health?.quotaExhausted) {
      const fsDb = adminFs.getFirestore(adminApp.getApps()[0], db.FIRESTORE_DATABASE_ID);
      const list = [...idSet].map((id) => `log_${id}`);
      for (let i = 0; i < list.length; i += 400) {
        const chunk = list.slice(i, i + 400);
        const batch = fsDb.batch();
        for (const docId of chunk) {
          batch.delete(fsDb.collection('reports').doc(docId));
        }
        await batch.commit();
        deletedCount = Math.max(deletedCount, i + chunk.length);
      }
    }
  } else if (mode === 'client') {
    const { getApps } = require('firebase/app');
    const {
      getFirestore,
      doc,
      deleteDoc,
      writeBatch
    } = require('firebase/firestore');
    if (getApps().length > 0 && idSet.size > 0 && !health?.quotaExhausted) {
      const fsDb = getFirestore(getApps()[0], db.FIRESTORE_DATABASE_ID);
      const list = [...idSet].map((id) => `log_${id}`);
      if (list.length === 1) {
        await deleteDoc(doc(fsDb, 'reports', list[0]));
        deletedCount = Math.max(deletedCount, 1);
      } else {
        for (let i = 0; i < list.length; i += 400) {
          const chunk = list.slice(i, i + 400);
          const batch = writeBatch(fsDb);
          for (const docId of chunk) {
            batch.delete(doc(fsDb, 'reports', docId));
          }
          await batch.commit();
          deletedCount = Math.max(deletedCount, i + chunk.length);
        }
      }
    }
  } else if (mode === 'sqlite') {
    try {
      const { DatabaseSync } = require('node:sqlite');
      const sqlitePath = path.join(__dirname, 'data', 'chat.db');
      if (fs.existsSync(sqlitePath)) {
        const localDb = new DatabaseSync(sqlitePath);
        try {
          if (clearAll) {
            const stmt = localDb.prepare("DELETE FROM kv_docs WHERE col = 'reports' AND doc_id LIKE 'log_%'");
            const info = stmt.run();
            deletedCount = Math.max(deletedCount, Number(info?.changes || 0));
          } else {
            const stmt = localDb.prepare("DELETE FROM kv_docs WHERE col = 'reports' AND doc_id = ?");
            for (const id of idSet) {
              const info = stmt.run(`log_${id}`);
              deletedCount += Number(info?.changes || 0);
            }
          }
        } finally {
          localDb.close();
        }
      }
    } catch (sqlErr) {
      console.warn('[AdminLogs SQLite Delete Warn]', sqlErr?.message || sqlErr);
    }
  }

  for (const id of idSet) {
    deletedAdminLogIds.add(id);
  }
  if (clearAll) {
    let maxId = deletedAdminLogsUpToId;
    for (const id of idSet) {
      if (id > maxId) maxId = id;
    }
    for (const lg of db.getAdminLogs(10000)) {
      const lid = Number(lg?.id);
      if (Number.isFinite(lid) && lid > maxId) maxId = lid;
    }
    deletedAdminLogsUpToId = maxId;
  }
  return { deletedCount: Math.max(deletedCount, idSet.size), deletedIds: [...idSet] };
}

app.get('/api/admin/overview', requirePanelAccess, (req, res) => {
  const section = String(req.query?.section || '').trim();
  return res.json(buildAdminOverviewPayload(req.authUser, section));
});

app.get('/api/admin/bootstrap', requirePanelAccess, (req, res) => {
  const section = String(req.query?.section || '').trim();
  return res.json(buildAdminOverviewPayload(req.authUser, section));
});

app.get('/api/admin/db-stats', requireOwner, (_req, res) => {
  if (typeof db.getDbStats !== 'function') {
    return res.status(503).json({ error: 'عداد مراقبة قاعدة البيانات غير متاح حالياً.' });
  }
  return res.json(db.getDbStats());
});

app.get('/api/admin/logs', requireOwner, (req, res) => {
  const limit = Math.max(10, Math.min(300, Number(req.query?.limit) || 120));
  return res.json({ logs: getVisibleAdminLogs(limit) });
});

app.delete('/api/admin/logs/:id', requireOwner, async (req, res) => {
  try {
    const logId = Number(req.params.id);
    if (!Number.isFinite(logId) || logId <= 0) {
      return res.status(400).json({ error: 'معرّف السجل غير صالح.' });
    }
    await deleteAdminLogDocsFromFirebase([logId], { clearAll: false });
    emitAdminSyncEvent('admin_logs_updated', { deletedId: logId });
    return res.json({ ok: true, deletedId: logId, logs: getVisibleAdminLogs(100) });
  } catch (err) {
    console.error('[Delete Admin Log Error]', err?.message || err);
    return res.status(500).json({ error: 'تعذر حذف السجل الإداري حالياً.' });
  }
});

app.delete('/api/admin/logs', requireOwner, async (_req, res) => {
  try {
    const existingIds = db.getAdminLogs(10000).map((lg) => Number(lg?.id)).filter((n) => Number.isFinite(n) && n > 0);
    const result = await deleteAdminLogDocsFromFirebase(existingIds, { clearAll: true });
    emitAdminSyncEvent('admin_logs_updated', { clearedAll: true });
    return res.json({ ok: true, clearedCount: result.deletedCount, logs: [] });
  } catch (err) {
    console.error('[Clear All Admin Logs Error]', err?.message || err);
    return res.status(500).json({ error: 'تعذر حذف جميع السجلات الإدارية حالياً.' });
  }
});

app.put('/api/admin/gifts', requireOwner, async (req, res) => {
  const list = Array.isArray(req.body?.gifts) ? req.body.gifts : [];
  if (!list.length) return res.status(400).json({ error: 'قائمة الهدايا لا يمكن أن تكون فارغة.' });
  const updated = db.updateGiftsCatalog(list);
  if (updated?.error) return res.status(400).json({ error: updated.error });
  const giftsList = Array.isArray(updated?.gifts) ? updated.gifts : db.getGiftsCatalog();
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تحديث قائمة الهدايا',
    details: `${giftsList.length} هدية`
  });
  if (io) io.emit('gifts_catalog', toLightGiftsList(giftsList));
  await db.flushWrites();
  return res.json({ ok: true, gifts: giftsList });
});

app.delete('/api/admin/reports/:id', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'ban') && !canDo(req.authUser.role, 'mute')) {
    return res.status(403).json({ error: 'ليست لديك صلاحية إدارة البلاغات.' });
  }
  const ok = db.deleteReportById(req.params.id);
  if (!ok) return res.status(404).json({ error: 'البلاغ غير موجود.' });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'إغلاق وحذف بلاغ',
    targetKey: String(req.params.id)
  });
  await db.flushWrites();
  emitAdminSyncEvent('report_resolved', { reportId: String(req.params.id) });
  return res.json({ ok: true, reports: db.getReports() });
});

app.post('/api/admin/reports/:id/resolve', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'ban') && !canDo(req.authUser.role, 'mute')) {
    return res.status(403).json({ error: 'ليست لديك صلاحية معالجة البلاغات.' });
  }
  const ok = db.deleteReportById(req.params.id);
  if (!ok) return res.status(404).json({ error: 'البلاغ غير موجود.' });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'معالجة بلاغ',
    targetKey: String(req.params.id)
  });
  await db.flushWrites();
  emitAdminSyncEvent('report_resolved', { reportId: String(req.params.id) });
  return res.json({ ok: true, reports: db.getReports() });
});

app.get('/api/owner/bank/search', requireBankAccess, (req, res) => {
  const q = String(req.query?.q || '').trim().toLowerCase();
  const qNorm = normalizeNameForUniqueness(q);
  const isInflated = (u) =>
    typeof db.isInflatedDuplicateOwnerDoc === 'function'
      ? db.isInflatedDuplicateOwnerDoc(u)
      : Number(u?.activity_points) > 1000000000 || Number(u?.coins) > 1000000000000;

  const list = db
    .getAllRegisteredUsers()
    .filter((u) => {
      if (!q) return true;
      const uNorm = normalizeNameForUniqueness(u.username || '');
      const dNorm = normalizeNameForUniqueness(u.display_name || '');
      return (
        String(u.username || '').toLowerCase().includes(q) ||
        String(u.display_name || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q) ||
        String(u.id) === q ||
        (qNorm && (uNorm.includes(qNorm) || dNorm.includes(qNorm)))
      );
    })
    .sort((a, b) => {
      const aHealthy = isInflated(a) ? 0 : 1;
      const bHealthy = isInflated(b) ? 0 : 1;
      if (bHealthy !== aHealthy) return bHealthy - aHealthy;
      return (Number(b.coins) || 0) - (Number(a.coins) || 0) || (Number(b.activity_points) || 0) - (Number(a.activity_points) || 0);
    })
    .slice(0, 60)
    .map((u) => ({
      id: u.id,
      key: `user:${u.id}`,
      username: u.username,
      displayName: db.getEffectiveName(u),
      email: u.email,
      role: u.role,
      rank: db.getRankByKey(u.role),
      coins: Number(u.coins) || 0,
      activityPoints: Number(u.activity_points) || 0,
      isBanned: Boolean(u.isBanned || u.is_banned === 1),
      isSupremeOwner: db.isSupremeOwnerEmail(u.email)
    }));
  return res.json({ users: list });
});

app.post('/api/owner/bank/adjust', requireBankAccess, async (req, res) => {
  const { userId, targetKey, username, targetName, displayName, rubyDelta = 0, activityDelta = 0, reason = '' } = req.body || {};
  const rawId = userId || (String(targetKey || '').startsWith('user:') ? String(targetKey).replace('user:', '') : '');
  let uid = Number(rawId);
  if ((!uid || Number.isNaN(uid)) && typeof db.findActiveUserByNameOrId === 'function') {
    const resolved = db.findActiveUserByNameOrId(rawId || targetName || username || displayName || '');
    if (resolved?.id) uid = Number(resolved.id);
  }
  if (!uid || Number.isNaN(uid)) {
    return res.status(400).json({ error: 'يرجى تحديد عضو مسجل صحيح.' });
  }
  const rDelta = Math.trunc(Number(rubyDelta) || 0);
  const aDelta = Math.trunc(Number(activityDelta) || 0);
  if (rDelta === 0 && aDelta === 0) {
    return res.status(400).json({ error: 'يرجى إدخال كمية الروبي أو نقاط التفاعل (غير صفرية).' });
  }
  const updated = db.adjustUserRubyAndActivity(uid, { rubyDelta: rDelta, activityDelta: aDelta });
  if (!updated) return res.status(404).json({ error: 'الحساب غير موجود.' });

  let promo = null;
  if (aDelta > 0) {
    promo = db.checkAndApplyAutoPromotion(uid);
  }
  syncUserPresence(uid);

  const finalUser = promo?.user || updated;
  const targetDisplay = db.getEffectiveName(finalUser);
  const cleanNote = String(reason || '').trim().slice(0, 120);
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'عملية بنك المالك',
    targetKey: `user:${uid}`,
    targetName: targetDisplay,
    details: `روبي: ${rDelta >= 0 ? `+${rDelta}` : rDelta} • تفاعل: ${aDelta >= 0 ? `+${aDelta}` : aDelta}${cleanNote ? ` • ${cleanNote}` : ''}`
  });

  if (promo?.promoted) {
    const notif = db.addNotification({
      targetKey: `user:${uid}`,
      title: `🎖️ ترقية تلقائية إلى ${promo.rank?.label || promo.newRole}!`,
      body: `وصل رصيد تفاعلك إلى الحد المطلوب وتمت ترقيتك إلى "${promo.rank?.label || promo.newRole}"!`,
      category: 'system'
    });
    emitNotificationToUser(null, `user:${uid}`, notif);
  }

  await db.flushWrites();
  emitAdminSyncEvent('coins_updated', { userId: uid, coins: Number(finalUser.coins) || 0, activityPoints: Number(finalUser.activity_points) || 0 });
  return res.json({
    ok: true,
    user: {
      id: finalUser.id,
      key: `user:${finalUser.id}`,
      username: finalUser.username,
      displayName: targetDisplay,
      role: finalUser.role,
      rank: db.getRankByKey(finalUser.role),
      coins: Number(finalUser.coins) || 0,
      activityPoints: Number(finalUser.activity_points) || 0
    },
    promoted: promo?.promoted ? promo.rank : null
  });
});

app.put('/api/admin/settings', requireOwner, async (req, res) => {
  const body = { ...(req.body || {}) };
  if (req.authUser.role !== 'site_owner') {
    const ownerOnlySettingKeys = [
      'welcome_bot_gemini_key',
      'allow_guests',
      'allow_register',
      'global_chat_mute',
      'banned_words',
      'antiflood_enabled',
      'antiflood_max_msgs',
      'antiflood_window_sec',
      'antiflood_mute_mins',
      'banned_word_mute_mins',
      'block_vpn',
      'welcome_bot_enabled',
      'welcome_bot_mode',
      'welcome_position',
      'welcome_text_color',
      'welcome_bg_color',
      'welcome_font_size',
      'welcome_border_style',
      'default_msg_font_family',
      'default_msg_font_size',
      'default_msg_font_style',
      'default_msg_text_color',
      'chat_emoji_size',
      'emoji_catalog_layout',
      'ad_units',
      'feat_profile_visit_notif',
      'radio_stations',
      'max_msg_length_guest',
      'max_msg_length_member'
    ];
    for (const k of ownerOnlySettingKeys) delete body[k];
  }
  if (body.default_msg_font_family !== undefined) {
    body.default_msg_font_family = normalizeProfileFont(body.default_msg_font_family);
  }
  if (body.default_msg_font_style !== undefined) {
    body.default_msg_font_style = normalizeFontStyle(body.default_msg_font_style);
  }
  const prevSiteLogo = String(db.getSiteSettings()?.site_logo || '').trim();
  if (body.site_logo !== undefined) {
    const chk = validateHttpsOrLocalUrl(body.site_logo, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `شعار الموقع: ${chk.error}` });
    const nextLogoVal = String(chk.value || '').trim();
    if (nextLogoVal !== prevSiteLogo || body.iconUpdatedAt !== undefined) {
      body.iconUpdatedAt = Date.now();
    }
  }
  const updatedSettings = db.updateSiteSettings(body);
  const logoOrIconChanged =
    (body.site_logo !== undefined && String(updatedSettings?.site_logo || '').trim() !== prevSiteLogo) ||
    body.iconUpdatedAt !== undefined;
  if (logoOrIconChanged) {
    invalidateDynamicAppIconCache();
    rebuildCachedIconVersionOutputs(updatedSettings?.iconUpdatedAt || Date.now());
  }
  reconcileQuizBotWithSettings(updatedSettings);
  const pubSettings = toLightSettingsCopy(db.getPublicSiteSettings());
  if (io) io.emit('settings', pubSettings);
  broadcastRoomsList();
  flushWritesNonBlocking(450);
  return res.json({ settings: pubSettings });
});

app.post('/api/admin/ranks', requireOwner, async (req, res) => {
  if (req.body?.imageUrl) {
    const chk = validateHttpsOrLocalUrl(req.body.imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const result = db.createRank(req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  if (io) io.emit('ranks', toLightRanksList(db.getAllRanks()));
  emitAdminSyncEvent('rank_created', { rankKey: result.rank?.key });
  flushWritesNonBlocking(450);
  return res.json({ rank: result.rank });
});

app.put('/api/admin/ranks/:key', requireOwner, async (req, res) => {
  if (req.body?.imageUrl) {
    const chk = validateHttpsOrLocalUrl(req.body.imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const result = db.updateRank(req.params.key, req.body || {});
  if (result.error) return res.status(400).json({ error: result.error });
  for (const entry of onlinePresenceMap.values()) {
    if (entry.role === req.params.key && entry.userId) {
      syncUserPresence(entry.userId);
    }
  }
  if (io) io.emit('ranks', toLightRanksList(db.getAllRanks()));
  emitAdminSyncEvent('rank_updated', { rankKey: req.params.key });
  flushWritesNonBlocking(450);
  return res.json({ rank: result.rank });
});

app.delete('/api/admin/ranks/:key', requireOwner, async (req, res) => {
  const result = db.deleteRank(req.params.key);
  if (result.error) return res.status(400).json({ error: result.error });
  for (const uid of result.affectedUserIds || []) {
    syncUserPresence(uid);
  }
  if (io) io.emit('ranks', toLightRanksList(db.getAllRanks()));
  emitAdminSyncEvent('rank_deleted', { rankKey: req.params.key });
  flushWritesNonBlocking(450);
  return res.json({ ok: true });
});

app.post('/api/admin/emojis', requireOwner, async (req, res) => {
  if (req.body?.imageUrl) {
    const chk = validateHttpsOrLocalUrl(req.body.imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const result = db.addCustomEmoji({
    code: req.body?.code,
    imageUrl: req.body?.imageUrl,
    isAnimated: Boolean(req.body?.isAnimated),
    category: req.body?.category,
    createdBy: req.authUser.name
  });
  if (result.error) return res.status(400).json({ error: result.error });
  const curSettings = db.getSiteSettings();
  if (curSettings.emoji_catalog_layout && typeof curSettings.emoji_catalog_layout === 'object') {
    const nextLayout = { ...curSettings.emoji_catalog_layout };
    const targetSec = result.emoji.category || 'custom';
    const tok = `custom:${result.emoji.id}`;
    const existingList = Array.isArray(nextLayout[targetSec]) ? nextLayout[targetSec].filter((x) => x !== tok) : [];
    nextLayout[targetSec] = [tok, ...existingList];
    db.updateSiteSettings({ emoji_catalog_layout: nextLayout });
    if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
  }
  flushWritesNonBlocking(450);
  if (io) io.emit('emojis', toLightEmojisList(db.getAllCustomEmojis()));
  return res.json({ emoji: result.emoji });
});

app.put('/api/admin/emojis/layout', requireOwner, async (req, res) => {
  const { layout, customUpdates } = req.body || {};
  if (Array.isArray(customUpdates) && customUpdates.length) {
    db.syncCustomEmojiOrdersAndCategories(customUpdates);
  }
  if (layout !== undefined) {
    db.updateSiteSettings({ emoji_catalog_layout: layout });
  }
  const allEmojis = toLightEmojisList(db.getAllCustomEmojis());
  const pubSettings = toLightSettingsCopy(db.getPublicSiteSettings());
  flushWritesNonBlocking(450);
  if (io) {
    io.emit('emojis', allEmojis);
    io.emit('settings', pubSettings);
  }
  return res.json({ ok: true, emojis: allEmojis, settings: pubSettings });
});

app.put('/api/admin/emojis/:id', requireOwner, async (req, res) => {
  const result = db.updateCustomEmoji(req.params.id, req.body || {});
  if (result.error) return res.status(404).json({ error: result.error });
  flushWritesNonBlocking(450);
  const allEmojis = toLightEmojisList(db.getAllCustomEmojis());
  if (io) io.emit('emojis', allEmojis);
  return res.json({ ok: true, emoji: result.emoji, emojis: allEmojis });
});

app.delete('/api/admin/emojis/:id', requireOwner, async (req, res) => {
  const deletedId = String(req.params.id || '').trim();
  db.deleteCustomEmoji(deletedId);
  const curSettings = db.getSiteSettings();
  if (curSettings.emoji_catalog_layout && typeof curSettings.emoji_catalog_layout === 'object') {
    const tok = `custom:${deletedId}`;
    const nextLayout = {};
    for (const sec of ['faces', 'hearts', 'arabic_stickers', 'animated', 'custom']) {
      nextLayout[sec] = Array.isArray(curSettings.emoji_catalog_layout[sec])
        ? curSettings.emoji_catalog_layout[sec].filter((x) => x !== tok)
        : [];
    }
    db.updateSiteSettings({ emoji_catalog_layout: nextLayout });
    if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
  }
  flushWritesNonBlocking(450);
  if (io) io.emit('emojis', toLightEmojisList(db.getAllCustomEmojis()));
  return res.json({ ok: true });
});

app.post('/api/admin/store/frames', requireOwner, async (req, res) => {
  const { label, imageUrl, price, durationType, isFree } = req.body || {};
  if (imageUrl) {
    const chk = validateHttpsOrLocalUrl(imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: chk.error });
  }
  const freeFlag = Boolean(isFree) || Number(price) === 0;
  const result = db.addCustomFrame({
    label,
    imageUrl,
    price: freeFlag ? 0 : Math.max(0, Number(price) || 0),
    isFree: freeFlag,
    durationType,
    createdBy: req.authUser.name
  });
  if (result.error) return res.status(400).json({ error: result.error });
  const catalog = toLightFramesList(getEffectiveFramesCatalog());
  if (io) io.emit('frames_catalog', catalog);
  flushWritesNonBlocking(450);
  return res.json({ frame: result.frame, framesCatalog: catalog });
});

app.delete('/api/admin/store/frames/:id', requireOwner, async (req, res) => {
  const resDel = db.deleteCustomFrame(req.params.id);
  for (const uid of resDel.affectedUserIds || []) {
    syncUserPresence(uid);
  }
  const catalog = toLightFramesList(getEffectiveFramesCatalog());
  if (io) io.emit('frames_catalog', catalog);
  flushWritesNonBlocking(450);
  return res.json({ ok: true, framesCatalog: catalog });
});

app.post('/api/admin/store/grant', requireOwner, async (req, res) => {
  const { userId, frameId, durationType } = req.body || {};
  const found = getEffectiveFramesCatalog().find((f) => f.id === String(frameId || '').trim());
  if (!found || found.id === 'none') return res.status(400).json({ error: 'الإطار المطلوب غير موجود في المتجر.' });
  const chosenDuration = durationType === 'monthly' ? 'monthly' : durationType === 'permanent' ? 'permanent' : (found.durationType || 'permanent');
  const grantRes = db.grantFrameToUser(userId, found.id, {
    durationType: chosenDuration,
    grantedBy: req.authUser.name
  });
  if (grantRes?.error) return res.status(400).json({ error: grantRes.error });
  syncUserPresence(grantRes.user.id);
  const notif = db.addNotification({
    targetKey: `user:${grantRes.user.id}`,
    title: '🎁 هدية إطار من المالك!',
    body: `منحك المالك "${req.authUser.name}" إطار "${found.label}" (${chosenDuration === 'monthly' ? 'لمدة 30 يوماً' : 'دائم'})!`,
    category: 'gift'
  });
  emitNotificationToUser(null, `user:${grantRes.user.id}`, notif);
  await db.flushWrites();
  return res.json({ ok: true, user: mapUserRow(grantRes.user) });
});

app.post('/api/admin/rooms', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'manage_rooms')) {
    return res.status(403).json({ error: 'لا تملك صلاحية إدارة الغرف.' });
  }
  const rawBody = req.body || {};
  const {
    name,
    description,
    icon,
    imageUrl,
    iconUrl,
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
    ownerAllowedRoles
  } = rawBody;
  const resolvedImageUrl = imageUrl !== undefined ? imageUrl : (iconUrl !== undefined ? iconUrl : rawBody.image_url);
  const resolvedWallpaperUrl =
    wallpaperUrl !== undefined ? wallpaperUrl :
    rawBody.wallpaper_url !== undefined ? rawBody.wallpaper_url :
    rawBody.bg_image_url !== undefined ? rawBody.bg_image_url :
    rawBody.bgImageUrl !== undefined ? rawBody.bgImageUrl :
    rawBody.background !== undefined ? rawBody.background :
    rawBody.bg;
  if (resolvedImageUrl) {
    const chk = validateHttpsOrLocalUrl(resolvedImageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `صورة الغرفة: ${chk.error}` });
  }
  if (resolvedWallpaperUrl) {
    const chk = validateHttpsOrLocalUrl(resolvedWallpaperUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `خلفية الغرفة: ${chk.error}` });
  }
  const cleanName = db.sanitizePlainText(String(name || ''), 60);
  if (cleanName.length < 2) return res.status(400).json({ error: 'اسم الغرفة يجب أن يكون حرفين على الأقل.' });
  const id = `room_${Date.now().toString(36)}_${crypto.randomBytes(2).toString('hex')}`;
  const room = db.createRoom({
    id,
    name: cleanName,
    description,
    icon,
    imageUrl: resolvedImageUrl,
    bgTheme,
    wallpaperUrl: resolvedWallpaperUrl,
    bgCustom,
    cardBgColor,
    cardTextColor,
    welcomeMessage,
    roomPassword,
    minRankPower,
    ownerUserId,
    ownerPerms,
    ownerAllowedRoles,
    createdBy: req.authUser.name
  });
  broadcastRoomsList();
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: 'إنشاء غرفة',
    roomName: room?.name || cleanName
  });
  flushWritesNonBlocking(450);
  return res.json({ room: db.sanitizeRoomForPublic(room) });
});

app.put('/api/admin/rooms/:id', requireRegistered, async (req, res) => {
  const fresh = await refreshReqAuthUserFromDb(req);
  if (!fresh || fresh.banned || fresh.isGuest) {
    return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  const rm = db.getRoomById(req.params.id);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const isFullRoomAdmin = req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'manage_rooms');
  const isDelegatedMgr =
    db.isRoomManager(rm.id, req.authUser.userId, req.authUser.role) ||
    db.hasRoomOwnerPermission(rm.id, req.authUser.userId, req.authUser.role, 'style_bg');
  if (!isFullRoomAdmin && !isDelegatedMgr) {
    return res.status(403).json({ error: 'لا تملك صلاحية تعديل هذه الغرفة.' });
  }
  const patch = { ...(req.body || {}) };
  const resolvedPatchImageUrl = patch.imageUrl !== undefined ? patch.imageUrl : (patch.iconUrl !== undefined ? patch.iconUrl : patch.image_url);
  if (resolvedPatchImageUrl) {
    const chk = validateHttpsOrLocalUrl(resolvedPatchImageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `صورة الغرفة: ${chk.error}` });
    patch.imageUrl = resolvedPatchImageUrl;
  } else if (patch.imageUrl === undefined && (patch.iconUrl !== undefined || patch.image_url !== undefined)) {
    patch.imageUrl = '';
  }
  const resolvedPatchWp =
    patch.wallpaperUrl !== undefined ? patch.wallpaperUrl :
    patch.wallpaper_url !== undefined ? patch.wallpaper_url :
    patch.bg_image_url !== undefined ? patch.bg_image_url :
    patch.bgImageUrl !== undefined ? patch.bgImageUrl :
    patch.background !== undefined ? patch.background :
    patch.bg;
  if (resolvedPatchWp !== undefined) {
    if (resolvedPatchWp) {
      const chk = validateHttpsOrLocalUrl(resolvedPatchWp, { allowDataImage: true });
      if (!chk.ok) return res.status(400).json({ error: `خلفية الغرفة: ${chk.error}` });
    }
    patch.wallpaperUrl = resolvedPatchWp;
  }
  if (!isFullRoomAdmin) {
    delete patch.ownerUserId;
    delete patch.ownerPerms;
    delete patch.ownerAllowedRoles;
    delete patch.minRankPower;
    delete patch.roomPassword;
    delete patch.password;
  }
  const updated = db.updateRoom(rm.id, patch);
  const pubRoom = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
  if (io && pubRoom) io.to(rm.id).emit('room_updated', pubRoom);
  broadcastRoomsList();
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تعديل إعدادات غرفة',
    targetKey: rm.id,
    targetName: updated?.name || rm.name,
    details: `${updated?.bg_theme || ''}${updated?.mics_enabled === 0 ? ' • مايكات مغلقة' : ''}`
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: describeRoomPatchAuditAction(rm, updated, patch),
    roomName: updated?.name || rm.name,
    roomId: rm.id
  });
  emitAdminSyncEvent('room_updated', { roomId: rm.id });
  flushWritesNonBlocking(450);
  return res.json({ room: pubRoom });
});

app.put('/api/rooms/:id/style', requireRegistered, async (req, res) => {
  const fresh = await refreshReqAuthUserFromDb(req);
  if (!fresh || fresh.banned || fresh.isGuest) {
    return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  const rm = db.getRoomById(req.params.id);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const isFullRoomAdmin = req.authUser.role === 'site_owner' || canDo(req.authUser.role, 'manage_rooms');
  const canStyle =
    db.isRoomManager(rm.id, req.authUser.userId, req.authUser.role) ||
    db.hasRoomOwnerPermission(rm.id, req.authUser.userId, req.authUser.role, 'style_bg');
  if (!isFullRoomAdmin && !canStyle) {
    return res.status(403).json({ error: 'ليست لديك صلاحية تغيير ستايل أو خلفية هذه الغرفة.' });
  }
  const styleBody = req.body || {};
  const { bgTheme, wallpaperUrl, bgCustom, welcomeMessage, micsEnabled } = styleBody;
  const resolvedStyleWp =
    wallpaperUrl !== undefined ? wallpaperUrl :
    styleBody.wallpaper_url !== undefined ? styleBody.wallpaper_url :
    styleBody.bg_image_url !== undefined ? styleBody.bg_image_url :
    styleBody.bgImageUrl !== undefined ? styleBody.bgImageUrl :
    styleBody.background !== undefined ? styleBody.background :
    styleBody.bg;
  if (resolvedStyleWp) {
    const chk = validateHttpsOrLocalUrl(resolvedStyleWp, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `خلفية الغرفة: ${chk.error}` });
  }
  const updated = db.updateRoom(rm.id, {
    bgTheme,
    wallpaperUrl: resolvedStyleWp,
    bgCustom,
    welcomeMessage,
    micsEnabled
  });
  const pubRoom = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
  if (io && pubRoom) io.to(rm.id).emit('room_updated', pubRoom);
  broadcastRoomsList();
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تعديل مظهر غرفة',
    targetKey: rm.id,
    targetName: updated?.name || rm.name
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: describeRoomPatchAuditAction(rm, updated, styleBody),
    roomName: updated?.name || rm.name,
    roomId: rm.id
  });
  emitAdminSyncEvent('room_updated', { roomId: rm.id });
  flushWritesNonBlocking(450);
  return res.json({ ok: true, room: pubRoom });
});

app.delete('/api/admin/rooms/:id', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'manage_rooms')) {
    return res.status(403).json({ error: 'لا تملك صلاحية حذف الغرف.' });
  }
  if (req.params.id === 'general') {
    return res.status(400).json({ error: 'لا يمكن حذف الغرفة العامة الرئيسية.' });
  }
  const rm = db.getRoomById(req.params.id);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  for (const entry of onlinePresenceMap.values()) {
    if (entry.roomId === rm.id) {
      movePresenceToRoom(entry, 'general', {}, true);
      db.patchUserStateDoc(entry.key, { forceRoomId: 'general', forceRoomAt: Date.now() });
      emitToUserKey(entry.key, 'forced_room_move', { roomId: 'general' });
    }
  }
  db.deleteRoom(rm.id);
  broadcastRoomsList();
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: 'حذف غرفة',
    roomName: rm.name || rm.id
  });
  flushWritesNonBlocking(450);
  return res.json({ ok: true });
});

app.post('/api/admin/rooms/:id/staff', requirePanelAccess, async (req, res) => {
  if (!db.isRoomManager(req.params.id, req.authUser.userId, req.authUser.role)) {
    return res.status(403).json({ error: 'صلاحية غير كافية.' });
  }
  const staff = db.addRoomStaff(req.params.id, req.body?.userId, req.body?.staffRole, req.authUser.name);
  if (!staff) return res.status(400).json({ error: 'تعذر إضافة مشرف الغرفة.' });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: 'إضافة مشرف غرفة',
    roomId: req.params.id
  });
  flushWritesNonBlocking(450);
  return res.json({ staff });
});

app.delete('/api/admin/rooms/:id/staff/:userId', requirePanelAccess, async (req, res) => {
  if (!db.isRoomManager(req.params.id, req.authUser.userId, req.authUser.role)) {
    return res.status(403).json({ error: 'صلاحية غير كافية.' });
  }
  const staff = db.removeRoomStaff(req.params.id, req.params.userId);
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: 'إزالة مشرف غرفة',
    roomId: req.params.id
  });
  flushWritesNonBlocking(450);
  return res.json({ staff });
});

app.post('/api/admin/users', requireOwner, async (req, res) => {
  const { username, displayName, email, password, role } = req.body || {};
  const targetRole = role || 'member';
  if (!password || String(password).length < 5) {
    return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 5 أحرف على الأقل.' });
  }
  const passwordHash = await bcrypt.hash(String(password), 10);
  const result = db.adminCreateUser({
    username,
    displayName,
    email,
    passwordHash,
    role: targetRole
  });
  if (result.error) return res.status(400).json({ error: result.error });
  db.syncUserStateDoc(result.user);
  flushWritesNonBlocking(450);
  return res.json({ user: mapUserRow(result.user) });
});

app.put('/api/admin/users/:id', requirePanelAccess, async (req, res) => {
  const target = db.findUserById(req.params.id);
  if (!target) return res.status(404).json({ error: 'الحساب غير موجود.' });
  const isOwner = req.authUser.role === 'site_owner';
  const myPower = db.getRankPower(req.authUser.role);
  const targetCurPower = db.getRankPower(target.role);

  const { displayName, username, email, password, role, isBanned, coins, avatarUrl, coverUrl } = req.body || {};
  if (db.isSupremeOwnerEmail(target.email)) {
    if (!db.isSupremeOwnerEmail(req.authUser.email)) {
      return res.status(403).json({ error: 'حساب صاحب الموقع محمي ولا يمكن تعديله.' });
    }
    if (isBanned === true || (role && role !== 'site_owner')) {
      return res.status(403).json({ error: 'حساب صاحب الموقع محمي ولا يمكن حظره أو تخفيض رتبته.' });
    }
  }
  if (!isOwner && targetCurPower >= myPower && target.id !== req.authUser.userId) {
    return res.status(403).json({ error: 'لا يمكنك تعديل عضو مساوٍ لك أو أعلى منك في القوة.' });
  }

  if (!isOwner) {
    const hasNonRoleFields =
      displayName !== undefined ||
      username !== undefined ||
      email !== undefined ||
      password !== undefined ||
      isBanned !== undefined ||
      coins !== undefined ||
      avatarUrl !== undefined ||
      coverUrl !== undefined;
    if (hasNonRoleFields) {
      return res.status(403).json({ error: 'تعديل بيانات الحساب والروبي مخصص لصاحب الموقع فقط.' });
    }
    if (!role) {
      return res.status(400).json({ error: 'يرجى تحديد الرتبة الجديدة.' });
    }
    if (!db.hasUpgradePrivilege(req.authUser.role) || !db.canAssignRankTo(req.authUser.role, role)) {
      return res.status(403).json({ error: 'ليس لديك صلاحية منح هذه الرتبة المحددة.' });
    }
  }

  if (role && role !== target.role) {
    if (!isOwner && !db.canAssignRankTo(req.authUser.role, role)) {
      return res.status(403).json({ error: 'ليس لديك صلاحية تعيين هذه الرتبة.' });
    }
  }
  if (avatarUrl !== undefined && avatarUrl !== '') {
    const chk = validateHttpsOrLocalUrl(avatarUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `الصورة الشخصية: ${chk.error}` });
  }
  if (coverUrl !== undefined && coverUrl !== '') {
    const chk = validateHttpsOrLocalUrl(coverUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `صورة الغلاف: ${chk.error}` });
  }

  const prevRole = target.role;
  const passwordHash = password && String(password).length >= 5 ? await bcrypt.hash(String(password), 10) : null;
  const result = db.adminUpdateUserAccount(target.id, {
    displayName,
    username,
    email,
    passwordHash,
    role,
    avatarUrl,
    coverUrl
  });
  if (result.error) return res.status(400).json({ error: result.error });
  if (coins !== undefined && Number.isFinite(Number(coins))) {
    if (!isOwner) {
      return res.status(403).json({ error: 'تعديل رصيد الروبي مخصص لصاحب الموقع فقط.' });
    }
    const nextCoins = Math.max(0, Math.min(100000000, Math.floor(Number(coins))));
    const curCoins = Number(result.user.coins) || 0;
    if (nextCoins !== curCoins) {
      db.adjustUserCoins(target.id, nextCoins - curCoins);
    }
  }
  if (typeof isBanned === 'boolean' && !db.isSupremeOwnerEmail(target.email)) {
    const tKey = `user:${target.id}`;
    if (isBanned) {
      db.banTarget({
        targetKey: tKey,
        targetName: db.getEffectiveName(result.user),
        email: result.user.email,
        banType: 'ban',
        reason: 'تحديث حالة الحظر من لوحة التحكم',
        bannedBy: req.authUser.name,
        bannedByKey: req.authUser.key
      });
      kickTargetFromPresence(tKey, { reason: 'تم حظرك من الشات', banned: true });
    } else {
      db.unbanTarget(tKey);
    }
  }
  const refreshedTarget = db.findUserById(target.id) || result.user;
  db.syncUserStateDoc(refreshedTarget);
  syncUserPresence(target.id);
  if (role && role !== prevRole) {
    const newRank = db.getRankByKey(role);
    const targetKeyStr = `user:${target.id}`;
    const onlineTarget = onlinePresenceMap.get(targetKeyStr);
    const noticeRoomId = String(req.body?.roomId || onlineTarget?.roomId || 'general').trim() || 'general';
    emitRoomNoticeMessage(
      noticeRoomId,
      `🎖️ تم ترقية/تعديل رتبة "${db.getEffectiveName(refreshedTarget)}" إلى (${newRank.icon} ${newRank.label}) بواسطة ${req.authUser.name}.`
    );
    const promoNotif = db.addNotification({
      targetKey: targetKeyStr,
      title: '🌟 ترقية رتبة جديدة',
      body: `🌟 مبروك! تم ترقية رتبتك إلى ${newRank.label}`,
      category: 'rank_promotion'
    });
    if (promoNotif) emitNotificationToUser(null, targetKeyStr, promoNotif);
    const oldPwr = db.getRankPower(prevRole);
    const newPwr = db.getRankPower(role);
    const dirLabel = newPwr > oldPwr ? 'رفع رتبة إلى' : (newPwr < oldPwr ? 'تنزيل رتبة إلى' : 'تعديل رتبة إلى');
    notifyOwnerAdminAction({
      actor: req.authUser,
      kind: 'rank',
      actionLabel: `${dirLabel} ${newRank.label}`,
      targetKey: targetKeyStr,
      targetName: db.getEffectiveName(refreshedTarget)
    });
  }
  if (typeof isBanned === 'boolean' && !db.isSupremeOwnerEmail(target.email)) {
    notifyOwnerAdminAction({
      actor: req.authUser,
      kind: 'penalty',
      actionLabel: isBanned ? 'حظر حساب' : 'فك حظر',
      targetKey: `user:${target.id}`,
      targetName: db.getEffectiveName(refreshedTarget)
    });
  }
  await db.flushWrites();
  emitAdminSyncEvent('user_updated', { userId: target.id });
  return res.json({ user: mapUserRow(refreshedTarget) });
});

app.post('/api/admin/users/:id/media', requireOwner, runSingleUploadSafe(uploadAvatar, 'file'), async (req, res) => {
  try {
    const target = db.findUserById(req.params.id);
    if (!target) {
      if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(404).json({ success: false, ok: false, error: 'الحساب غير موجود.' });
    }
    if (db.isSupremeOwnerEmail(target.email) && !db.isSupremeOwnerEmail(req.authUser.email)) {
      return res.status(403).json({ success: false, ok: false, error: 'حساب صاحب الموقع محمي ولا يمكن تعديله.' });
    }

    const kind = String(req.body?.kind || req.query?.kind || 'avatar') === 'cover' ? 'cover' : 'avatar';
    const hasJsonImg = Boolean(req.body && (req.body.imageData || req.body.image || req.body.dataUrl));
    const mode = String(req.body?.mode || ((req.file || hasJsonImg) ? 'upload' : 'url'));

    let nextMediaUrl = '';
    if (mode === 'delete') {
      const prevUrl = String(kind === 'cover' ? target.cover_url || '' : target.avatar_url || '');
      if (prevUrl.startsWith('/api/profile-media/')) {
        const oldId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
        if (oldId) db.deleteProfileMedia(oldId).catch(() => {});
      }
      nextMediaUrl = '';
    } else if (hasJsonImg) {
      const jsonImg = extractJsonImageUpload(req);
      if (!jsonImg.ok) {
        return res.status(jsonImg.status || 400).json({ success: false, ok: false, error: jsonImg.error });
      }
      const prevUrl = String(kind === 'cover' ? target.cover_url || '' : target.avatar_url || '');
      const savedMedia = await persistJsonImageBuffer({
        base64: jsonImg.base64,
        mime: jsonImg.mime,
        kind,
        prefix: kind,
        userId: target.id,
        previousUrl: prevUrl
      });
      nextMediaUrl = savedMedia.url;
    } else if (req.file) {
      const binChk = await validateUploadedFileBinary(req.file, 'image');
      if (!binChk.ok) return res.status(400).json({ success: false, ok: false, error: binChk.error });
      let finalUrl = `/uploads/avatars/${req.file.filename}`;
      try {
        const buf = await fs.promises.readFile(req.file.path);
        if (buf.length > 0) {
          const mediaId = `${kind}_${target.id}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
          const saveRes = await saveMediaFastToRamAndFirebase(mediaId, {
            mimeType: binChk.mime || req.file.mimetype || 'image/jpeg',
            dataBase64: buf.toString('base64'),
            kind,
            userId: target.id
          });
          if (saveRes.savedInFirebase) {
            finalUrl = `/api/profile-media/${mediaId}`;
            fs.promises.unlink(req.file.path).catch(() => {});
          }
        }
      } catch (err) {
        console.warn('[admin/users/media] Firestore save failed:', err?.message || err);
      }
      nextMediaUrl = finalUrl;
    } else {
      const rawUrl = String(req.body?.url || '').trim();
      const chk = validateHttpsOrLocalUrl(rawUrl, { allowDataImage: true });
      if (!chk.ok) return res.status(400).json({ success: false, ok: false, error: chk.error });
      nextMediaUrl = chk.value;
    }

    const patch = kind === 'cover' ? { coverUrl: nextMediaUrl } : { avatarUrl: nextMediaUrl };
    const updated = db.adminUpdateUserMedia(target.id, patch);
    if (!updated) return res.status(404).json({ success: false, ok: false, error: 'الحساب غير موجود.' });
    db.addAdminLog({
      actorKey: req.authUser.key,
      actorName: req.authUser.name,
      actorRole: req.authUser.role,
      action: mode === 'delete' ? (kind === 'cover' ? 'حذف غلاف عضو' : 'حذف صورة عضو') : (kind === 'cover' ? 'تحديث غلاف عضو' : 'تحديث صورة عضو'),
      targetKey: `user:${target.id}`,
      targetName: db.getEffectiveName(updated)
    });
    db.syncUserStateDoc(updated);
    syncUserPresence(target.id);
    flushWritesNonBlocking(450);
    return res.json({ success: true, ok: true, url: nextMediaUrl, user: mapUserRow(updated) });
  } catch (err) {
    if (req.file?.path) fs.promises.unlink(req.file.path).catch(() => {});
    console.error('[admin/users/media error]', err?.message || err);
    return res.status(500).json({ success: false, ok: false, error: err?.message || 'تعذر رفع وتحديث صورة العضو حالياً، يرجى المحاولة مرة أخرى.' });
  }
});

app.post('/api/admin/ban', requirePanelAccess, async (req, res) => {
  const isOwner = req.authUser.role === 'site_owner' || db.isSupremeOwnerEmail(req.authUser.email);
  if (!isOwner && !canDo(req.authUser.role, 'ban')) {
    return res.status(403).json({ error: 'لا تملك صلاحية الحظر.' });
  }
  const { targetKey, reason, banType } = req.body || {};
  const rawType = String(banType || '').trim().toLowerCase();
  const normalizedBanType = rawType === 'xban' ? 'xban' : rawType === 'device' ? 'device' : 'account';
  const cleanReason = String(reason || '').trim().slice(0, 240);
  if (!isOwner && cleanReason.length < 2) {
    return res.status(400).json({ error: 'يجب كتابة سبب الحظر (حرفان على الأقل).' });
  }
  const defaultBanReason =
    normalizedBanType === 'xban'
      ? 'بقرار إداري (حظر شامل X-Ban)'
      : normalizedBanType === 'device'
        ? 'بقرار إداري (حظر ذكي للجهاز والمتصفح)'
        : 'بقرار إداري (حظر الحساب)';
  const effectiveReason = cleanReason || defaultBanReason;
  if (!targetKey || db.isProtectedSupremeOwnerKey(targetKey)) {
    return res.status(403).json({ error: 'لا يمكن حظر صاحب الموقع.' });
  }
  const preloadedTarget = targetKey ? await getPresenceOrAuthEntry(targetKey) : null;
  let targetName = preloadedTarget?.name || targetKey;
  let targetEmail = preloadedTarget?.email || '';
  let targetIp = preloadedTarget?.ipAddress || '';
  let targetDevice = preloadedTarget?.deviceId || '';
  let targetFingerprint = preloadedTarget?.fingerprint || '';
  if (String(targetKey).startsWith('user:')) {
    const uid = Number(String(targetKey).replace('user:', ''));
    const row = db.findUserById(uid) || (Number.isFinite(uid) && uid > 0 ? await db.ensureUserLoadedById(uid) : null);
    if (row) {
      if (db.isSupremeOwnerEmail(row.email) || row.role === 'site_owner') {
        return res.status(403).json({ error: 'حساب صاحب الموقع محمي بالكامل.' });
      }
      if (!isOwner && db.getRankPower(row.role) >= db.getRankPower(req.authUser.role)) {
        return res.status(403).json({ error: 'لا يمكنك حظر رتبة أعلى منك أو مساوية لك.' });
      }
      targetName = db.getEffectiveName(row);
      targetEmail = row.email || targetEmail;
      targetIp = row.last_ip || targetIp;
      targetDevice = row.last_device_id || targetDevice;
      targetFingerprint = row.last_fingerprint || targetFingerprint;
    }
  } else if (String(targetKey).startsWith('guest:')) {
    const g = db.findGuestByKey(targetKey);
    if (g) {
      targetName = g.name || targetName;
      targetIp = g.last_ip || targetIp;
      targetDevice = g.last_device_id || targetDevice;
      targetFingerprint = g.last_fingerprint || targetFingerprint;
    }
  }
  const live = onlinePresenceMap.get(targetKey);
  if (live) {
    targetName = live.name || targetName;
    targetEmail = live.email || targetEmail;
    targetIp = live.ipAddress || targetIp;
    targetDevice = live.deviceId || targetDevice;
    targetFingerprint = live.fingerprint || targetFingerprint;
  }
  const ok = db.banTarget({
    targetKey,
    targetName,
    email: targetEmail,
    ipAddress: normalizedBanType === 'xban' ? targetIp : '',
    deviceId: normalizedBanType === 'device' || normalizedBanType === 'xban' ? targetDevice : '',
    fingerprint: normalizedBanType === 'device' || normalizedBanType === 'xban' ? targetFingerprint : '',
    banType: normalizedBanType,
    reason: effectiveReason,
    bannedBy: req.authUser.name,
    bannedByKey: req.authUser.key
  });
  if (!ok) {
    return res.status(403).json({ error: 'لا يمكن حظر صاحب الموقع.' });
  }
  const actionLabel =
    normalizedBanType === 'xban'
      ? 'إكس باند X-Ban'
      : normalizedBanType === 'device'
        ? 'حظر جهاز ومتصفح ذكي'
        : 'حظر حساب';
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: actionLabel,
    targetKey,
    targetName,
    details: effectiveReason
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'penalty',
    actionLabel: actionLabel,
    targetKey,
    targetName
  });

  kickTargetFromPresence(targetKey, { reason: effectiveReason, banned: true });
  await db.flushWrites();
  emitAdminSyncEvent('ban_added', { targetKey, banType: normalizedBanType });
  return res.json({ ok: true, bans: db.getAllBans(), bannedDevices: db.getAllBannedDevices() });
});

app.post('/api/admin/ghost', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'mute') && !canDo(req.authUser.role, 'ban')) {
    return res.status(403).json({ error: 'لا تملك صلاحية وضع الشبح.' });
  }
  const { userId, enabled } = req.body || {};
  const targetRow = db.findUserById(userId);
  if (!targetRow) return res.status(404).json({ error: 'العضو غير موجود.' });
  if (req.authUser.role !== 'site_owner') {
    if (db.getRankPower(targetRow.role) >= db.getRankPower(req.authUser.role)) {
      return res.status(403).json({ error: 'الحصانة المتدرجة: لا يمكنك تطبيق وضع الشبح على رتبة مساوية أو أعلى منك.' });
    }
    if (db.hasPermission(targetRow.role, 'immune')) {
      return res.status(403).json({ error: 'هذا العضو يمتلك حصانة ضد الكتم والشبح.' });
    }
  }
  const result = db.setUserGhosted(userId, Boolean(enabled));
  if (result.error) return res.status(400).json({ error: result.error });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: enabled ? 'تفعيل شبح' : 'إلغاء شبح',
    targetKey: `user:${targetRow.id}`,
    targetName: db.getEffectiveName(targetRow)
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'penalty',
    actionLabel: enabled ? 'تجميد/تفعيل شبح' : 'فك تجميد/إلغاء شبح',
    targetKey: `user:${targetRow.id}`,
    targetName: db.getEffectiveName(targetRow)
  });
  syncUserPresence(userId);
  await db.flushWrites();
  emitAdminSyncEvent('ghost_toggled', { userId });
  return res.json({ ok: true, user: mapUserRow(result.user) });
});

app.delete('/api/admin/users/:id', requireOwner, async (req, res) => {
  const rawParamId = decodeURIComponent(String(req.params.id || '')).trim();
  const targetSpec = {
    id: rawParamId && rawParamId !== '__orphan__' ? rawParamId : (req.body?.id ?? req.query?.id ?? ''),
    username: String(req.body?.username ?? req.query?.username ?? '').trim(),
    email: String(req.body?.email ?? req.query?.email ?? '').trim()
  };
  const result = db.deleteUserAccountPermanently(targetSpec, { activeOwner: req.authUser });
  if (result.error) return res.status(400).json({ error: result.error });
  const kickKey = result.deletedKey || (result.deletedUserId ? `user:${result.deletedUserId}` : '');
  if (kickKey) {
    kickTargetFromPresence(kickKey, { reason: 'تم حذف حسابك نهائياً من قبل صاحب الموقع.', banned: true });
  }
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'حذف حساب نهائي',
    targetKey: kickKey || result.deletedUsername || result.deletedEmail || 'orphan',
    targetName: result.deletedUsername || result.deletedEmail || kickKey || 'حساب يتيم'
  });
  await db.flushWrites({ waitJson: true, maxWaitMs: 6000 });
  emitAdminSyncEvent('user_deleted', {
    userId: result.deletedUserId,
    username: result.deletedUsername || '',
    email: result.deletedEmail || ''
  });
  return res.json({ ok: true, deleted: result });
});

app.delete('/api/admin/ban/:key', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'ban')) {
    return res.status(403).json({ error: 'لا تملك صلاحية فك الحظر.' });
  }
  const targetKey = decodeURIComponent(req.params.key);
  db.unbanTarget(targetKey);
  db.patchUserStateDoc(targetKey, { isBanned: false });
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'فك حظر',
    targetKey,
    targetName: targetKey
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'penalty',
    actionLabel: 'فك حظر',
    targetKey
  });
  emitAdminSyncEvent('ban_removed', { targetKey });
  await db.flushWrites();
  return res.json({ ok: true, bans: db.getAllBans(), bannedDevices: db.getAllBannedDevices() });
});

app.delete('/api/admin/banned-device/:id', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'ban')) {
    return res.status(403).json({ error: 'لا تملك صلاحية فك حظر الأجهزة.' });
  }
  const docId = decodeURIComponent(req.params.id);
  db.unbanDeviceById(docId);
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'فك حظر جهاز',
    targetKey: docId,
    targetName: docId
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'penalty',
    actionLabel: 'فك حظر جهاز',
    targetName: docId
  });
  emitAdminSyncEvent('ban_removed', { targetKey: docId });
  await db.flushWrites();
  return res.json({ ok: true, bans: db.getAllBans(), bannedDevices: db.getAllBannedDevices() });
});

app.post('/api/admin/unmute', requirePanelAccess, async (req, res) => {
  if (req.authUser.role !== 'site_owner' && !canDo(req.authUser.role, 'mute')) {
    return res.status(403).json({ error: 'لا تملك صلاحية فك الكتم.' });
  }
  const targetKey = String(req.body?.targetKey || '').trim();
  const roomId = String(req.body?.roomId || '*').trim() || '*';
  if (!targetKey) {
    return res.status(400).json({ error: 'يرجى تحديد العضو لفك الكتم.' });
  }
  db.removeMute(targetKey, roomId);
  emitMuteStateToUser(targetKey, roomId);
  if (roomId && roomId !== '*') {
    emitRoomNoticeMessage(roomId, `🔊 قام "${req.authUser.name}" بفك الكتم عن العضو.`);
  }
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'فك كتم',
    targetKey,
    targetName: targetKey,
    details: roomId
  });
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'penalty',
    actionLabel: 'فك كتم',
    targetKey
  });
  emitAdminSyncEvent('unmuted', { targetKey, roomId });
  await db.flushWrites();
  return res.json({ ok: true, mutes: db.getAllActiveMutes() });
});

// ==========================================
// DAILY LUCKY BOX & ULTIMATE OWNER SUITE
// ==========================================
const DAILY_LUCKY_BOX_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const DAILY_LUCKY_BOX_REWARD = 100;
const luckyBoxClaimInFlight = new Set();

app.post('/api/lucky-box/claim', requireRegistered, async (req, res) => {
  const userId = Number(req.authUser?.userId);
  if (!userId || req.authUser?.isGuest) {
    return res.status(403).json({ error: 'صندوق الحظ اليومي متاح للأعضاء المسجلين فقط.' });
  }
  if (luckyBoxClaimInFlight.has(userId)) {
    return res.status(429).json({ error: 'جاري فتح صندوق الحظ اليومي، يرجى الانتظار لحظة...' });
  }
  luckyBoxClaimInFlight.add(userId);
  try {
    const settings = db.getSiteSettings();
    if (settings.lucky_box_enabled === 0) {
      return res.status(400).json({ error: 'صندوق الحظ مغلق حالياً من المالك.' });
    }
    const freshUser =
      (await db.refreshUserFromDb(userId, { force: true })) ||
      (await db.ensureUserLoadedById(userId)) ||
      db.findUserById(userId);
    if (!freshUser) {
      return res.status(404).json({ error: 'الحساب غير موجود.' });
    }
    const now = Date.now();
    const lastClaimAt = Number(freshUser.last_lucky_box_at) || 0;
    const remainingMs = DAILY_LUCKY_BOX_COOLDOWN_MS - (now - lastClaimAt);
    if (lastClaimAt > 0 && remainingMs > 0) {
      const totalMinsLeft = Math.max(1, Math.ceil(remainingMs / 60000));
      const hoursLeft = Math.floor(totalMinsLeft / 60);
      const minsLeft = totalMinsLeft % 60;
      const timeText = hoursLeft > 0
        ? (minsLeft > 0 ? `${hoursLeft} ساعة و ${minsLeft} دقيقة` : `${hoursLeft} ساعة`)
        : `${minsLeft} دقيقة`;
      return res.status(400).json({
        ok: false,
        cooldown: true,
        remainingMs,
        hoursLeft,
        minsLeft,
        lastLuckyBoxAt: lastClaimAt,
        nextClaimAt: lastClaimAt + DAILY_LUCKY_BOX_COOLDOWN_MS,
        error: `🎁 لقد فتحت صندوق الحظ اليومي بالفعل! المتبقي للفتح القادم: ${timeText}.`
      });
    }

    const result = db.claimLuckyBox(userId);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }
    const prizeDelta = DAILY_LUCKY_BOX_REWARD - Number(result.prize || 0);
    if (prizeDelta !== 0) {
      db.adjustUserCoins(userId, prizeDelta);
    }
    const finalUser = db.findUserById(userId) || result.user;
    syncUserPresence(userId);
    if (finalUser) db.syncUserStateDoc(finalUser);
    const targetKey = `user:${userId}`;
    const notif = db.addNotification({
      targetKey,
      title: '🎁 صندوق الحظ اليومي',
      body: `مبروك! حصلت على +${DAILY_LUCKY_BOX_REWARD} روبي من صندوق الحظ اليومي 💎`,
      category: 'lucky_box'
    });
    if (notif) {
      emitNotificationToUser(null, targetKey, notif);
    }
    await db.flushWrites();
    return res.json({
      ok: true,
      prize: DAILY_LUCKY_BOX_REWARD,
      lastLuckyBoxAt: Number(finalUser?.last_lucky_box_at || now),
      nextClaimAt: Number(finalUser?.last_lucky_box_at || now) + DAILY_LUCKY_BOX_COOLDOWN_MS,
      user: mapUserRow(finalUser)
    });
  } catch (err) {
    console.error('[LuckyBox Claim Error]', err?.message || err);
    return res.status(500).json({ error: 'تعذر فتح صندوق الحظ حالياً، حاول مرة أخرى.' });
  } finally {
    luckyBoxClaimInFlight.delete(userId);
  }
});

let quizBotWatchdogInterval = null;
let quizBotStartupTimer = null;

function clearQuizBotTimers(bot) {
  if (!bot) return;
  bot.timerToken = (Number(bot.timerToken) || 0) + 1;
  if (bot.interval) { clearInterval(bot.interval); bot.interval = null; }
  if (bot.timer) { clearTimeout(bot.timer); bot.timer = null; }
  if (bot.hintTimer) { clearTimeout(bot.hintTimer); bot.hintTimer = null; }
  if (bot.endTimer) { clearTimeout(bot.endTimer); bot.endTimer = null; }
  if (bot.nextTimer) { clearTimeout(bot.nextTimer); bot.nextTimer = null; }
  bot.nextRoundDueAt = 0;
}

function stopQuizBotWatchdog() {
  if (quizBotWatchdogInterval) {
    clearInterval(quizBotWatchdogInterval);
    quizBotWatchdogInterval = null;
  }
}

function resolveActiveQuizBotRoomId(settings = db.getSiteSettings()) {
  const rawTargetRid = String(settings?.quiz_bot_room_id || 'competitions').trim() || 'competitions';
  const allRooms = db.getAllRooms();
  const targetRoom = db.getRoomById(rawTargetRid) || db.getRoomById('competitions') || allRooms[0] || null;
  return targetRoom ? targetRoom.id : '';
}

function emitRoomNoticeMessage(roomId, content, extra = {}) {
  if (!roomId || !content) return null;
  const msg = db.addMessage({
    roomId,
    senderKey: extra.senderKey || 'system:notice',
    senderName: extra.senderName || 'النظام',
    senderRole: extra.senderRole || 'site_owner',
    nameColor: extra.nameColor || '#fbbf24',
    textColor: extra.textColor || '#fef3c7',
    nameBgColor: extra.nameBgColor || '#1e293b',
    avatarUrl: extra.avatarUrl || '',
    avatarFrame: extra.avatarFrame || 'none',
    isAdminNotice: true,
    msgType: 'text',
    clientMsgId: extra.clientMsgId || '',
    content: String(content).slice(0, 800)
  });
  return msg;
}

const REAL_USER_HTTP_GRACE_MS = 20000;
function getRoomHumanCount(roomId) {
  if (!roomId) return 0;
  const now = Date.now();
  let count = 0;
  for (const [key, e] of onlinePresenceMap.entries()) {
    if (!e || e.roomId !== roomId) continue;
    if (e.isVirtual) continue;
    const entryKey = String(e.key || key || '');
    if (!entryKey || entryKey.startsWith('virtual:') || entryKey.startsWith('system:')) continue;
    const sockSet = userSocketsMap.get(entryKey);
    let hasLiveSocket = false;
    if (sockSet && sockSet.size > 0) {
      for (const s of sockSet) {
        if (s && s.connected !== false) {
          hasLiveSocket = true;
          break;
        }
      }
    }
    if (hasLiveSocket) {
      count += 1;
      continue;
    }
    const lastActiveMs = Math.max(Number(e.lastHeartbeat) || 0, Number(e.lastSeenMs) || 0);
    if (lastActiveMs > 0 && now - lastActiveMs <= REAL_USER_HTTP_GRACE_MS) {
      count += 1;
    }
  }
  return count;
}

function buildQuizHintText(rawAnswer) {
  const ans = String(rawAnswer || '').trim();
  const compact = ans.replace(/\s+/g, '');
  const firstChar = compact.slice(0, 1) || '?';
  const letterCount = compact.length;
  return `أول حرف: "${firstChar}" • عدد الحروف: ${letterCount}`;
}

function getEffectiveQuizBank() {
  const settings = db.getSiteSettings();
  const custom = Array.isArray(settings.quiz_custom_questions) ? settings.quiz_custom_questions : [];
  return [...custom, ...QUIZ_BANK];
}

function getQuizStylePalette(styleKey) {
  const legacyMap = { royal: 'royal_gold', glass: 'glass_modern', classic: 'glass_modern', classic_compact: 'glass_modern' };
  const raw = String(styleKey || 'royal_gold');
  const key = legacyMap[raw] || raw;
  switch (key) {
    case 'glass_modern':
      return { key: 'glass_modern', textColor: '#e0f2fe', bgColor: '#0f172a' };
    case 'cyber_blue':
      return { key: 'cyber_blue', textColor: '#7dd3fc', bgColor: '#0c4a6e' };
    case 'emerald_neon':
      return { key: 'emerald_neon', textColor: '#6ee7b7', bgColor: '#064e3b' };
    case 'crimson_fire':
      return { key: 'crimson_fire', textColor: '#fda4af', bgColor: '#881337' };
    case 'royal_gold':
    default:
      return { key: 'royal_gold', textColor: '#fde68a', bgColor: '#1e293b' };
  }
}

function formatQuizDurationLabel(intervalSec, unitHint = '') {
  const sec = Math.max(5, Number(intervalSec) || 25);
  if (unitHint === 'min' || (sec >= 60 && sec % 60 === 0)) {
    const mins = Math.max(1, Math.round(sec / 60));
    return `${mins} ${mins === 1 ? 'دقيقة' : mins === 2 ? 'دقيقتان' : mins <= 10 ? 'دقائق' : 'دقيقة'}`;
  }
  return `${sec} ثانية`;
}

function getQuizQuestionKey(qObj) {
  if (!qObj) return '';
  return String(qObj.id || `${qObj.category || ''}:${qObj.q || ''}`).trim();
}

function shuffleQuizKeysArray(keys, avoidFirstKey = '') {
  const arr = [...keys];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.length > 1 && avoidFirstKey && arr[0] === avoidFirstKey) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    [arr[0], arr[swapIdx]] = [arr[swapIdx], arr[0]];
  }
  return arr;
}

function syncQuizBotQuestionQueue(bot, bank) {
  if (!bot || !Array.isArray(bank) || bank.length === 0) return;
  if (!(bot.usedQuestionKeys instanceof Set)) bot.usedQuestionKeys = new Set();
  if (!Array.isArray(bot.shuffledQueue)) bot.shuffledQueue = [];

  const bankKeys = [];
  const bankKeySet = new Set();
  for (const item of bank) {
    const k = getQuizQuestionKey(item);
    if (k && !bankKeySet.has(k)) {
      bankKeySet.add(k);
      bankKeys.push(k);
    }
  }

  bot.shuffledQueue = bot.shuffledQueue.filter((k) => bankKeySet.has(k));
  const queuedSet = new Set(bot.shuffledQueue);

  const newlyAdded = bankKeys.filter((k) => !queuedSet.has(k) && !bot.usedQuestionKeys.has(k) && k !== bot.lastQuestionKey);
  if (newlyAdded.length > 0) {
    const customFirst = newlyAdded.filter((k) => k.startsWith('cq_'));
    const restNew = newlyAdded.filter((k) => !k.startsWith('cq_'));
    bot.shuffledQueue = [...customFirst, ...bot.shuffledQueue, ...restNew];
  }

  if (bot.shuffledQueue.length === 0) {
    bot.usedQuestionKeys.clear();
    bot.shuffledQueue = shuffleQuizKeysArray(bankKeys, String(bot.lastQuestionKey || ''));
  }
}

function pickNextNonRepeatingQuizQuestion(bot, bank) {
  if (!Array.isArray(bank) || bank.length === 0) return null;
  syncQuizBotQuestionQueue(bot, bank);
  const bankByKey = new Map();
  for (const item of bank) {
    const k = getQuizQuestionKey(item);
    if (k && !bankByKey.has(k)) bankByKey.set(k, item);
  }
  let chosen = null;
  while (bot.shuffledQueue.length > 0 && !chosen) {
    const nextKey = bot.shuffledQueue.shift();
    chosen = bankByKey.get(nextKey) || null;
  }
  if (!chosen) {
    const allKeys = [...bankByKey.keys()];
    bot.usedQuestionKeys.clear();
    bot.shuffledQueue = shuffleQuizKeysArray(allKeys, String(bot.lastQuestionKey || ''));
    const fallbackKey = bot.shuffledQueue.shift();
    chosen = bankByKey.get(fallbackKey) || bank[0];
  }
  const key = getQuizQuestionKey(chosen);
  bot.usedQuestionKeys.add(key);
  bot.lastQuestionKey = key;
  return chosen;
}

function emitQuizBotMessage(roomId, content, textColor = '', nameBgColor = '', extra = {}) {
  const settings = db.getSiteSettings();
  const palette = getQuizStylePalette(settings.quiz_msg_style);
  db.addMessage({
    roomId,
    senderKey: 'system:quizbot',
    senderName: '🤖 بوت المسابقات',
    senderRole: 'site_owner',
    nameColor: '#fbbf24',
    textColor: textColor || palette.textColor,
    nameBgColor: nameBgColor || palette.bgColor,
    isAdminNotice: true,
    quizStyle: palette.key,
    quizCardSize: ['small', 'medium', 'large'].includes(String(settings.quiz_card_size || '')) ? String(settings.quiz_card_size) : 'medium',
    clientMsgId: extra.clientMsgId || '',
    msgType: 'text',
    content
  });
  db.flushWrites().catch(() => {});
}

function emitQuizBotState(roomId) {
  const bot = roomQuizBots.get(roomId);
  const settings = db.getSiteSettings();
  const palette = getQuizStylePalette(settings.quiz_msg_style);
  const room = db.getRoomById(roomId);
  if (room) {
    const updatedRoom = db.updateRoom(roomId, {
      quiz_bot_active: Boolean(bot && bot.active),
      quiz_hint_sent: Boolean(bot && bot.hintSent),
      quiz_style: palette.key
    });
    if (io && updatedRoom) {
      io.to(roomId).emit('room_updated', toLightRoomCopy(db.sanitizeRoomForPublic(updatedRoom)));
    }
    broadcastRoomsList();
  }
}

function resolveQuizTimingFromSettings(settings = db.getSiteSettings()) {
  const intervalUnit = settings?.quiz_interval_unit === 'min' ? 'min' : 'sec';
  const rawIntVal = Number(settings?.quiz_interval_value);
  const rawIntSec = Math.round(Number(settings?.quiz_interval_sec) || 25);
  let intervalSec = 25;
  if (intervalUnit === 'min') {
    const mins = Number.isFinite(rawIntVal) && rawIntVal >= 1
      ? Math.max(1, Math.min(60, Math.round(rawIntVal)))
      : Math.max(1, Math.min(60, Math.round(rawIntSec / 60) || 1));
    intervalSec = Math.max(60, Math.min(3600, mins * 60));
  } else {
    const secs = Number.isFinite(rawIntVal) && rawIntVal >= 5
      ? Math.round(rawIntVal)
      : (Number.isFinite(rawIntSec) && rawIntSec >= 5 ? rawIntSec : 25);
    intervalSec = Math.max(5, Math.min(3600, secs));
  }

  const hintUnit = settings?.quiz_hint_unit === 'min' ? 'min' : 'sec';
  const rawHintVal = Number(settings?.quiz_hint_value);
  const rawStoredHintSec = Math.round(Number(settings?.quiz_hint_sec) || 12);
  let rawHintSec = 12;
  if (hintUnit === 'min') {
    const mins = Number.isFinite(rawHintVal) && rawHintVal >= 1
      ? Math.max(1, Math.min(30, Math.round(rawHintVal)))
      : Math.max(1, Math.min(30, Math.round(rawStoredHintSec / 60) || 1));
    rawHintSec = Math.max(60, Math.min(1800, mins * 60));
  } else {
    const secs = Number.isFinite(rawHintVal) && rawHintVal >= 3
      ? Math.round(rawHintVal)
      : (Number.isFinite(rawStoredHintSec) && rawStoredHintSec >= 3 ? rawStoredHintSec : 12);
    rawHintSec = Math.max(3, Math.min(1800, secs));
  }

  const maxHintSec = Math.max(3, intervalSec - 2);
  const hintSec = Math.max(3, Math.min(maxHintSec, rawHintSec));
  return {
    intervalUnit,
    intervalSec,
    hintUnit,
    hintSec
  };
}

function scheduleQuizBotNextRoundDelay(roomId, bot, delayMs, phase = 'cooldown_win') {
  if (!bot || !bot.active) return;
  clearQuizBotTimers(bot);
  const safeDelayMs = Math.max(400, Number(delayMs) || 3500);
  const expectedToken = bot.timerToken;
  const roundSeq = Number(bot.roundSeq) || 0;
  bot.phase = phase;
  bot.cooldownStartedAt = Date.now();
  bot.nextRoundDueAt = bot.cooldownStartedAt + safeDelayMs;
  bot.nextTimer = setTimeout(() => {
    try {
      const settings = db.getSiteSettings();
      if (Number(settings?.quiz_bot_enabled) === 0) return;
      const latestBot = roomQuizBots.get(roomId);
      if (
        !latestBot ||
        latestBot !== bot ||
        !latestBot.active ||
        latestBot.timerToken !== expectedToken ||
        latestBot.roundSeq !== roundSeq ||
        latestBot.currentQ ||
        latestBot.endTimer
      ) {
        return;
      }
      latestBot.nextTimer = null;
      latestBot.nextRoundDueAt = 0;
      const activeTargetRid = resolveActiveQuizBotRoomId(settings);
      if (activeTargetRid && activeTargetRid !== roomId) {
        return;
      }
      if (getRoomHumanCount(roomId) === 0) {
        latestBot.currentQ = null;
        latestBot.hintSent = false;
        latestBot.pausedEmpty = true;
        latestBot.phase = 'paused_empty';
        emitQuizBotState(roomId);
        return;
      }
      latestBot.phase = 'idle';
      startRoomQuizRound(roomId, { forceReset: true });
    } catch (err) {
      console.error('[QuizBot NextRound Error]', err?.message || err);
    }
  }, safeDelayMs);
}

function scheduleQuizBotRoundTimers(roomId, bot, roundSeq, qObj, timing, baseReward, { elapsedMs = 0 } = {}) {
  clearQuizBotTimers(bot);
  if (!bot || !bot.active || bot.roundSeq !== roundSeq || bot.currentQ !== qObj) return;

  const expectedToken = bot.timerToken;
  bot.phase = 'active';
  const afterHintReward = Math.max(5, Math.round(baseReward * 0.5));
  const lastSecReward = Math.max(5, Math.round(baseReward * 0.25));
  const totalIntervalMs = Math.max(5000, timing.intervalSec * 1000);
  const hintAtMs = Math.max(3000, timing.hintSec * 1000);

  if (!bot.hintSent && hintAtMs < totalIntervalMs - 1000 && elapsedMs < hintAtMs) {
    const remainingHintMs = Math.max(250, hintAtMs - elapsedMs);
    bot.hintTimer = setTimeout(() => {
      try {
        if (Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) return;
        const curBot = roomQuizBots.get(roomId);
        if (
          !curBot ||
          curBot !== bot ||
          !curBot.active ||
          curBot.timerToken !== expectedToken ||
          curBot.roundSeq !== roundSeq ||
          curBot.currentQ !== qObj
        ) {
          return;
        }
        curBot.hintTimer = null;
        if (getRoomHumanCount(roomId) === 0) {
          clearQuizBotTimers(curBot);
          curBot.currentQ = null;
          curBot.hintSent = false;
          curBot.pausedEmpty = true;
          curBot.phase = 'paused_empty';
          emitQuizBotState(roomId);
          return;
        }
        if (curBot.hintSent) return;
        curBot.hintSent = true;
        const hintDesc = buildQuizHintText(qObj.displayAnswer || qObj.a[0]);
        emitQuizBotMessage(
          roomId,
          `💡 تلميح: ${hintDesc} — الإجابة الآن بـ ${afterHintReward} ثم ${lastSecReward} في الثواني الأخيرة!`,
          '#fde68a',
          '#78350f'
        );
        emitQuizBotState(roomId);
      } catch (err) {
        console.error('[QuizBot Hint Error]', err?.message || err);
      }
    }, remainingHintMs);
  }

  const remainingEndMs = Math.max(1000, totalIntervalMs - elapsedMs);
  bot.endTimer = setTimeout(() => {
    try {
      if (Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) return;
      const curBot = roomQuizBots.get(roomId);
      if (
        !curBot ||
        curBot !== bot ||
        !curBot.active ||
        curBot.timerToken !== expectedToken ||
        curBot.roundSeq !== roundSeq ||
        curBot.currentQ !== qObj
      ) {
        return;
      }
      clearQuizBotTimers(curBot);
      curBot.currentQ = null;
      curBot.hintSent = false;
      if (getRoomHumanCount(roomId) === 0) {
        curBot.pausedEmpty = true;
        curBot.phase = 'paused_empty';
        emitQuizBotState(roomId);
        return;
      }
      const answerLabel = qObj.displayAnswer || qObj.a[0];
      emitQuizBotMessage(
        roomId,
        `⏰ انتهى الوقت! الإجابة الصحيحة هي: "${answerLabel}" — جاري الانتقال للسؤال التالي...`,
        '#fecaca',
        '#7f1d1d'
      );
      emitQuizBotState(roomId);
      scheduleQuizBotNextRoundDelay(roomId, curBot, 3500, 'cooldown_timeout');
    } catch (err) {
      console.error('[QuizBot EndRound Error]', err?.message || err);
    }
  }, remainingEndMs);
}

function reapplyQuizTimingToActiveRoom(roomId, { forceRestartRound = false } = {}) {
  const bot = roomQuizBots.get(roomId);
  if (!bot || !bot.active) return false;
  const settings = db.getSiteSettings();
  const timing = resolveQuizTimingFromSettings(settings);
  const baseReward = Math.max(10, Math.min(5000, Number(settings.quiz_reward_coins) || 100));
  const timingChanged =
    Number(bot.appliedIntervalSec ?? bot.roundIntervalSec) !== timing.intervalSec ||
    Number(bot.appliedHintSec ?? bot.roundHintSec) !== timing.hintSec;

  bot.rewardCoins = baseReward;
  bot.appliedIntervalSec = timing.intervalSec;
  bot.appliedHintSec = timing.hintSec;
  syncQuizBotQuestionQueue(bot, getEffectiveQuizBank());

  if (getRoomHumanCount(roomId) === 0) {
    clearQuizBotTimers(bot);
    bot.currentQ = null;
    bot.hintSent = false;
    bot.pausedEmpty = true;
    bot.phase = 'paused_empty';
    emitQuizBotState(roomId);
    return true;
  }

  if (forceRestartRound) {
    startRoomQuizRound(roomId, { forceReset: true });
    return true;
  }

  if (timingChanged) {
    bot.roundIntervalSec = timing.intervalSec;
    bot.roundHintSec = timing.hintSec;
    if (bot.currentQ) {
      const elapsedMs = Math.max(0, Date.now() - (bot.roundStartedAt || Date.now()));
      scheduleQuizBotRoundTimers(roomId, bot, bot.roundSeq, bot.currentQ, timing, Number(bot.roundRewardCoins) || baseReward, { elapsedMs });
      emitQuizBotState(roomId);
      return true;
    }
    if (bot.phase === 'cooldown_win' && bot.cooldownStartedAt) {
      const targetWaitMs = Math.max(5000, timing.intervalSec * 1000);
      const elapsedWaitMs = Math.max(0, Date.now() - bot.cooldownStartedAt);
      const remainingWaitMs = Math.max(500, targetWaitMs - elapsedWaitMs);
      scheduleQuizBotNextRoundDelay(roomId, bot, remainingWaitMs, 'cooldown_win');
      emitQuizBotState(roomId);
      return true;
    }
    if (!bot.nextTimer) {
      startRoomQuizRound(roomId, { forceReset: true });
      return true;
    }
  }

  if (!bot.currentQ && !bot.nextTimer && !bot.endTimer) {
    startRoomQuizRound(roomId, { forceReset: true });
    return true;
  }

  emitQuizBotState(roomId);
  return true;
}

function startRoomQuizRound(roomId, { forceReset = false } = {}) {
  const bot = roomQuizBots.get(roomId);
  if (!bot || !bot.active || bot.isPostingRound) return;
  if (Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) return;
  if (!forceReset && (bot.currentQ || bot.endTimer || bot.nextTimer)) {
    return;
  }
  const nowMs = Date.now();
  if (!forceReset && bot.lastQuestionPostedAt && nowMs - bot.lastQuestionPostedAt < 3500) {
    return;
  }

  bot.isPostingRound = true;
  try {
    clearQuizBotTimers(bot);

    if (getRoomHumanCount(roomId) === 0) {
      bot.currentQ = null;
      bot.hintSent = false;
      bot.pausedEmpty = true;
      bot.phase = 'paused_empty';
      emitQuizBotState(roomId);
      return;
    }

    const bank = getEffectiveQuizBank();
    if (!bank.length) return;
    const settings = db.getSiteSettings();
    const timing = resolveQuizTimingFromSettings(settings);
    const baseReward = Math.max(10, Math.min(5000, Number(settings.quiz_reward_coins) || Number(bot.rewardCoins) || 100));

    bot.pausedEmpty = false;
    bot.roundSeq = (Number(bot.roundSeq) || 0) + 1;
    const roundSeq = bot.roundSeq;
    const qObj = pickNextNonRepeatingQuizQuestion(bot, bank);
    if (!qObj) return;
    bot.currentQ = qObj;
    bot.roundStartedAt = Date.now();
    bot.lastQuestionPostedAt = bot.roundStartedAt;
    bot.roundIntervalSec = timing.intervalSec;
    bot.roundHintSec = timing.hintSec;
    bot.appliedIntervalSec = timing.intervalSec;
    bot.appliedHintSec = timing.hintSec;
    bot.rewardCoins = baseReward;
    bot.roundRewardCoins = baseReward;
    bot.hintSent = false;
    bot.phase = 'active';

    const durationLabel = formatQuizDurationLabel(timing.intervalSec, timing.intervalUnit);
    emitQuizBotMessage(
      roomId,
      `🎯 [${qObj.category}] ${qObj.q} (⏱️ ${durationLabel} | ${baseReward} روبي قبل التلميح)`
    );
    emitQuizBotState(roomId);

    scheduleQuizBotRoundTimers(roomId, bot, roundSeq, qObj, timing, baseReward, { elapsedMs: 0 });
  } catch (err) {
    console.error('[QuizBot startRoomQuizRound Error]', err?.message || err);
    clearQuizBotTimers(bot);
    bot.currentQ = null;
    bot.hintSent = false;
    bot.phase = 'idle';
  } finally {
    bot.isPostingRound = false;
  }
}

function createQuizBotInstance(prev, defaultReward, timing) {
  return {
    active: true,
    roundSeq: Number(prev?.roundSeq || 0) + 1,
    timerToken: Number(prev?.timerToken || 0) + 1,
    usedQuestionKeys: prev?.usedQuestionKeys instanceof Set ? prev.usedQuestionKeys : new Set(),
    shuffledQueue: Array.isArray(prev?.shuffledQueue) ? prev.shuffledQueue : [],
    lastQuestionKey: String(prev?.lastQuestionKey || ''),
    currentQ: null,
    roundStartedAt: 0,
    lastQuestionPostedAt: Number(prev?.lastQuestionPostedAt || 0),
    cooldownStartedAt: 0,
    nextRoundDueAt: 0,
    phase: 'idle',
    isPostingRound: false,
    isResolvingAnswer: false,
    hintSent: false,
    pausedEmpty: false,
    interval: null,
    hintTimer: null,
    endTimer: null,
    nextTimer: null,
    timer: null,
    rewardCoins: defaultReward,
    appliedIntervalSec: timing.intervalSec,
    appliedHintSec: timing.hintSec,
    roundIntervalSec: timing.intervalSec,
    roundHintSec: timing.hintSec,
    roundRewardCoins: defaultReward
  };
}

function runQuizBotWatchdogTick() {
  try {
    if (!dbReady) return;
    const settings = db.getSiteSettings();
    const isEnabled = Number(settings?.quiz_bot_enabled) !== 0;

    if (!isEnabled) {
      for (const rid of [...roomQuizBots.keys()]) {
        stopQuizBotInRoom(rid, true, { skipGlobalToggle: true });
      }
      stopQuizBotWatchdog();
      return;
    }

    const targetRid = resolveActiveQuizBotRoomId(settings);
    if (!targetRid) return;

    for (const rid of [...roomQuizBots.keys()]) {
      if (rid !== targetRid) {
        stopQuizBotInRoom(rid, true, { skipGlobalToggle: true });
      }
    }

    let bot = roomQuizBots.get(targetRid);
    if (!bot || !bot.active) {
      const timing = resolveQuizTimingFromSettings(settings);
      const rewardCoins = Math.max(10, Math.min(5000, Number(settings.quiz_reward_coins) || 100));
      clearQuizBotTimers(bot);
      bot = createQuizBotInstance(bot, rewardCoins, timing);
      roomQuizBots.set(targetRid, bot);
      emitQuizBotState(targetRid);
    }

    const realUsersCount = getRoomHumanCount(targetRid);
    if (realUsersCount === 0) {
      if (!bot.pausedEmpty || bot.currentQ || bot.hintTimer || bot.endTimer || bot.nextTimer) {
        clearQuizBotTimers(bot);
        bot.currentQ = null;
        bot.hintSent = false;
        bot.pausedEmpty = true;
        bot.phase = 'paused_empty';
        emitQuizBotState(targetRid);
      }
      return;
    }

    if (bot.pausedEmpty) {
      bot.pausedEmpty = false;
      bot.phase = 'idle';
    }

    if (bot.isPostingRound || bot.isResolvingAnswer) return;

    const nowMs = Date.now();
    const hasStalledQuestion = Boolean(bot.currentQ && !bot.endTimer);
    const hasStalledCooldown = Boolean(!bot.currentQ && !bot.nextTimer && !bot.endTimer);
    const hasExpiredNextDue = Boolean(bot.nextRoundDueAt > 0 && nowMs > bot.nextRoundDueAt + 15000 && !bot.nextTimer);

    if (hasStalledQuestion || hasStalledCooldown || hasExpiredNextDue) {
      startRoomQuizRound(targetRid, { forceReset: true });
    }
  } catch (err) {
    console.error('[QuizBot Watchdog Error]', err?.message || err);
  }
}

function startQuizBotWatchdog() {
  stopQuizBotWatchdog();
  quizBotWatchdogInterval = setInterval(runQuizBotWatchdogTick, 4000);
  if (typeof quizBotWatchdogInterval.unref === 'function') quizBotWatchdogInterval.unref();
}

function scheduleQuizBotStartupRestore() {
  if (quizBotStartupTimer) {
    clearTimeout(quizBotStartupTimer);
    quizBotStartupTimer = null;
  }
  quizBotStartupTimer = setTimeout(() => {
    quizBotStartupTimer = null;
    const runRestore = () => {
      try {
        const settings = db.getSiteSettings();
        if (Number(settings?.quiz_bot_enabled) !== 0) {
          reconcileQuizBotWithSettings(settings, { isStartup: false });
          startQuizBotWatchdog();
        } else {
          reconcileQuizBotWithSettings(settings, { isStartup: false });
          stopQuizBotWatchdog();
        }
      } catch (err) {
        console.error('[QuizBot Startup Restore Error]', err?.message || err);
      }
    };
    if (dbReady) {
      runRestore();
    } else if (dbInitPromise && typeof dbInitPromise.then === 'function') {
      dbInitPromise.then(() => runRestore()).catch(() => {});
    }
  }, 5000);
  if (typeof quizBotStartupTimer.unref === 'function') quizBotStartupTimer.unref();
}

function startQuizBotInRoom(roomId, rewardCoins = null, { exclusive = true, forceRestart = false, skipSettingsWrite = false } = {}) {
  if (!roomId || !db.getRoomById(roomId)) return;
  if (exclusive) {
    for (const otherRid of [...roomQuizBots.keys()]) {
      if (otherRid !== roomId) {
        stopQuizBotInRoom(otherRid, true, { skipGlobalToggle: true });
      }
    }
  }
  const prev = roomQuizBots.get(roomId);
  const settings = db.getSiteSettings();
  const timing = resolveQuizTimingFromSettings(settings);
  const defaultReward = Math.max(10, Math.min(5000, Number(rewardCoins ?? settings.quiz_reward_coins) || 100));
  if (!skipSettingsWrite) {
    db.updateSiteSettings({ quiz_bot_enabled: 1, quiz_bot_room_id: roomId });
    if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
  }

  if (prev && prev.active && !forceRestart && (prev.currentQ || prev.endTimer || prev.nextTimer) && !prev.pausedEmpty && getRoomHumanCount(roomId) > 0) {
    startQuizBotWatchdog();
    reapplyQuizTimingToActiveRoom(roomId, { forceRestartRound: false });
    return;
  }

  clearQuizBotTimers(prev);
  const bot = createQuizBotInstance(prev, defaultReward, timing);
  roomQuizBots.set(roomId, bot);
  startQuizBotWatchdog();
  if (getRoomHumanCount(roomId) > 0) {
    startRoomQuizRound(roomId, { forceReset: true });
  } else {
    bot.pausedEmpty = true;
    bot.phase = 'paused_empty';
    emitQuizBotState(roomId);
  }
}

function stopQuizBotInRoom(roomId, silent = false, { skipGlobalToggle = false } = {}) {
  const prev = roomQuizBots.get(roomId);
  clearQuizBotTimers(prev);
  if (prev) {
    prev.active = false;
    prev.roundSeq = (Number(prev.roundSeq) || 0) + 1;
    prev.currentQ = null;
    prev.pausedEmpty = false;
    prev.phase = 'stopped';
  }
  roomQuizBots.delete(roomId);
  if (!skipGlobalToggle) {
    const curTargetRoom = String(db.getSiteSettings().quiz_bot_room_id || 'competitions');
    if (roomQuizBots.size === 0 || curTargetRoom === roomId) {
      db.updateSiteSettings({ quiz_bot_enabled: 0 });
      if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
      stopQuizBotWatchdog();
    }
  } else if (roomQuizBots.size === 0 && Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) {
    stopQuizBotWatchdog();
  }
  if (!silent) {
    emitRoomNoticeMessage(roomId, '🛑 تم إيقاف بوت المسابقات التلقائي في هذه الغرفة.');
  }
  emitQuizBotState(roomId);
}

let isReconcilingQuizBot = false;
function reconcileQuizBotWithSettings(settings = db.getSiteSettings(), { forceStartIfIdle = false, isStartup = false } = {}) {
  if (isReconcilingQuizBot) return;
  isReconcilingQuizBot = true;
  try {
    const enabled = Number(settings?.quiz_bot_enabled) !== 0;
    const allRooms = db.getAllRooms();
    const targetRid = resolveActiveQuizBotRoomId(settings);

    if (!enabled || !targetRid) {
      for (const rid of [...roomQuizBots.keys()]) {
        stopQuizBotInRoom(rid, true, { skipGlobalToggle: true });
      }
      stopQuizBotWatchdog();
      for (const rm of allRooms) {
        if (rm && rm.quiz_bot_active) {
          const updatedRoom = db.updateRoom(rm.id, { quiz_bot_active: false, quiz_hint_sent: false });
          if (io && updatedRoom) io.to(rm.id).emit('room_updated', toLightRoomCopy(db.sanitizeRoomForPublic(updatedRoom)));
        }
      }
      return;
    }

    for (const rid of [...roomQuizBots.keys()]) {
      if (rid !== targetRid) {
        stopQuizBotInRoom(rid, true, { skipGlobalToggle: true });
      }
    }
    for (const rm of allRooms) {
      if (rm && rm.id !== targetRid && rm.quiz_bot_active) {
        const updatedRoom = db.updateRoom(rm.id, { quiz_bot_active: false, quiz_hint_sent: false });
        if (io && updatedRoom) io.to(rm.id).emit('room_updated', toLightRoomCopy(db.sanitizeRoomForPublic(updatedRoom)));
      }
    }

    const timing = resolveQuizTimingFromSettings(settings);
    const rewardCoins = Math.max(10, Math.min(5000, Number(settings.quiz_reward_coins) || 100));
    const existingBot = roomQuizBots.get(targetRid);

    startQuizBotWatchdog();

    if (!existingBot || !existingBot.active) {
      clearQuizBotTimers(existingBot);
      const bot = createQuizBotInstance(existingBot, rewardCoins, timing);
      roomQuizBots.set(targetRid, bot);
      if (getRoomHumanCount(targetRid) > 0 && !isStartup) {
        startRoomQuizRound(targetRid, { forceReset: true });
      } else {
        bot.pausedEmpty = getRoomHumanCount(targetRid) === 0;
        bot.phase = bot.pausedEmpty ? 'paused_empty' : 'idle';
        emitQuizBotState(targetRid);
        if (isStartup) {
          const startupToken = bot.timerToken;
          const wakeTimer = setTimeout(() => {
            try {
              if (Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) return;
              const latest = roomQuizBots.get(targetRid);
              if (latest && latest === bot && latest.active && latest.timerToken === startupToken && !latest.currentQ && !latest.endTimer && !latest.nextTimer && getRoomHumanCount(targetRid) > 0) {
                latest.pausedEmpty = false;
                startRoomQuizRound(targetRid, { forceReset: true });
              }
            } catch (err) {
              console.error('[QuizBot Startup Wake Error]', err?.message || err);
            }
          }, 2500);
          if (typeof wakeTimer.unref === 'function') wakeTimer.unref();
        }
      }
      return;
    }

    reapplyQuizTimingToActiveRoom(targetRid, { forceRestartRound: Boolean(forceStartIfIdle && !existingBot.currentQ && !existingBot.nextTimer) });
  } catch (err) {
    console.error('[QuizBot Reconcile Error]', err?.message || err);
  } finally {
    isReconcilingQuizBot = false;
  }
}

function restoreQuizBotOnStartup() {
  reconcileQuizBotWithSettings(db.getSiteSettings(), { isStartup: true });
}

function ensureCompetitionsQuizBotRunning(roomId) {
  try {
    if (!roomId || !dbReady) return;
    const settings = db.getSiteSettings();
    if (Number(settings.quiz_bot_enabled) === 0) return;
    const targetHomeRoom = resolveActiveQuizBotRoomId(settings);
    if (!targetHomeRoom || roomId !== targetHomeRoom) return;
    if (getRoomHumanCount(roomId) === 0) return;

    startQuizBotWatchdog();
    let existing = roomQuizBots.get(roomId);
    if (!existing) {
      const timing = resolveQuizTimingFromSettings(settings);
      existing = createQuizBotInstance(null, Number(settings.quiz_reward_coins) || 100, timing);
      roomQuizBots.set(roomId, existing);
      emitQuizBotState(roomId);
    }
    if (existing.active && !existing.isPostingRound && !existing.currentQ && !existing.endTimer && !existing.nextTimer) {
      existing.pausedEmpty = false;
      scheduleQuizBotNextRoundDelay(roomId, existing, 1200, 'waking');
    }
  } catch (err) {
    console.error('[QuizBot EnsureRunning Error]', err?.message || err);
  }
}

function pauseQuizBotIfRoomEmpty(roomId) {
  try {
    if (!roomId) return;
    const bot = roomQuizBots.get(roomId);
    if (!bot || !bot.active) return;
    if (getRoomHumanCount(roomId) === 0) {
      clearQuizBotTimers(bot);
      bot.currentQ = null;
      bot.hintSent = false;
      bot.pausedEmpty = true;
      bot.phase = 'paused_empty';
    }
  } catch (err) {
    console.error('[QuizBot PauseEmpty Error]', err?.message || err);
  }
}

function isQuizAnswerMatch(rawMsg, acceptedAnswers) {
  const normMsg = normalizeArabicText(rawMsg).replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!normMsg) return false;
  const msgWords = normMsg.split(' ');
  return acceptedAnswers.some((ans) => {
    const normAns = normalizeArabicText(ans).replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
    if (!normAns) return false;
    if (normMsg === normAns) return true;
    const bareAns = normAns.startsWith('ال') && normAns.length >= 4 ? normAns.slice(2) : normAns;
    const bareMsg = normMsg.startsWith('ال') && normMsg.length >= 4 ? normMsg.slice(2) : normMsg;
    if (bareMsg === bareAns) return true;
    if (normAns.includes(' ')) {
      return normMsg.includes(normAns);
    }
    return msgWords.some((w) => w === normAns || (bareAns.length >= 3 && (w === bareAns || w === `ال${bareAns}`)));
  });
}

function checkQuizBotAnswer(entry, content) {
  if (!entry || entry.key === 'system:quizbot') return;
  if (Number(db.getSiteSettings()?.quiz_bot_enabled) === 0) return;
  const bot = roomQuizBots.get(entry.roomId);
  if (!bot || !bot.active || !bot.currentQ || bot.isResolvingAnswer) return;
  const qObj = bot.currentQ;
  if (!isQuizAnswerMatch(content, qObj.a)) return;

  bot.isResolvingAnswer = true;
  try {
    const settings = db.getSiteSettings();
    const freshTiming = resolveQuizTimingFromSettings(settings);
    const intervalSec = Math.max(5, Number(bot.roundIntervalSec) || freshTiming.intervalSec || 25);
    const hintSec = Math.max(3, Number(bot.roundHintSec) || freshTiming.hintSec || 12);
    const baseReward = Math.max(10, Number(bot.roundRewardCoins) || Number(bot.rewardCoins) || Number(settings.quiz_reward_coins) || 100);
    const elapsedSec = Math.max(0, (Date.now() - (bot.roundStartedAt || Date.now())) / 1000);
    let earnedPoints = baseReward;
    let speedLabel = 'قبل التلميح ⚡';
    if (bot.hintSent || elapsedSec >= hintSec) {
      if (elapsedSec >= Math.max(hintSec + 2, intervalSec - 5)) {
        earnedPoints = Math.max(5, Math.round(baseReward * 0.25));
        speedLabel = 'في الثواني الأخيرة ⏱️';
      } else {
        earnedPoints = Math.max(5, Math.round(baseReward * 0.5));
        speedLabel = 'بعد التلميح 💡';
      }
    }

    clearQuizBotTimers(bot);
    const roundSeq = Number(bot.roundSeq) || 0;
    bot.currentQ = null;
    bot.hintSent = false;

    let winnerNotif = null;
    if (entry.userId) {
      db.adjustUserCoins(entry.userId, earnedPoints);
      db.incrementQuizPoints(entry.userId, earnedPoints);
      syncUserPresence(entry.userId);
      const winnerTargetKey = String(entry.key || `user:${entry.userId}`).trim();
      winnerNotif = db.addNotification({
        targetKey: winnerTargetKey,
        title: '🏆 جائزة مسابقة الشات',
        body: `مبروك! لقد ربحت ${earnedPoints} روبي من مسابقة الشات`,
        category: 'quiz_reward'
      });
      if (winnerNotif) {
        emitNotificationToUser(null, winnerTargetKey, winnerNotif);
      }
      db.flushWrites().catch(() => {});
    }

    const answerLabel = qObj.displayAnswer || qObj.a[0];
    emitQuizBotMessage(
      entry.roomId,
      `🏆 أحسنت يا "${entry.name}"! الإجابة (${answerLabel}) صحيحة [${speedLabel}] وحصلت على +${earnedPoints} نقطة/روبي!${entry.userId ? '' : ' (سجّل لحفظ نقاطك)'}`,
      '#86efac',
      '#14532d',
      { clientMsgId: `quiz_win:${entry.roomId}:${roundSeq}:${Date.now()}` }
    );
    if (io) {
      io.to(entry.roomId).emit('quiz_won', {
        roomId: entry.roomId,
        roundSeq,
        winnerKey: entry.key,
        winnerName: entry.name,
        points: earnedPoints,
        rewardNotif: winnerNotif || null
      });
    }
    emitQuizBotState(entry.roomId);
    const fullPostWinDelayMs = Math.max(5000, freshTiming.intervalSec * 1000);
    scheduleQuizBotNextRoundDelay(entry.roomId, bot, fullPostWinDelayMs, 'cooldown_win');
  } catch (err) {
    console.error('[QuizBot Answer Error]', err?.message || err);
  } finally {
    bot.isResolvingAnswer = false;
  }
}

// ==========================================
// SMART WELCOME BOT & VIRTUAL MEMBERS ENGINE
// (100% Independent of Quiz Bot)
// ==========================================
const WELCOME_BOT_PALETTES = {
  royal_gold: {
    key: 'royal_gold',
    label: 'ذهبي ملكي',
    nameColor: '#fde68a',
    textColor: '#fef3c7'
  },
  sky_blue: {
    key: 'sky_blue',
    label: 'أزرق سماوي',
    nameColor: '#7dd3fc',
    textColor: '#e0f2fe'
  },
  emerald_green: {
    key: 'emerald_green',
    label: 'أخضر زمردي',
    nameColor: '#6ee7b7',
    textColor: '#d1fae5'
  },
  ruby_red: {
    key: 'ruby_red',
    label: 'أحمر ياقوتي',
    nameColor: '#fda4af',
    textColor: '#ffe4e6'
  },
  royal_purple: {
    key: 'royal_purple',
    label: 'بنفسجي',
    nameColor: '#d8b4fe',
    textColor: '#f3e8ff'
  }
};

const welcomeBotCooldownByUser = new Map();
const welcomeBotLastRoomWelcome = new Map();
const lastBotActivityByRoom = new Map();
let virtualMembersLoopTimer = null;

function getWelcomeBotPalette(colorKey) {
  const k = String(colorKey || 'royal_gold').trim();
  return WELCOME_BOT_PALETTES[k] || WELCOME_BOT_PALETTES.royal_gold;
}

function getActiveVirtualMembersForRooms() {
  const s = db.getSiteSettings();
  if (Number(s.welcome_bot_enabled ?? 1) === 0 || s.welcome_bot_mode !== 'virtual_members') return [];
  const rawList = Array.isArray(s.virtual_members_list) ? s.virtual_members_list : [];
  if (!rawList.length) return [];
  const allRooms = db.getAllRooms();
  if (!allRooms.length) return [];
  const orderedRooms = allRooms.slice().sort((a, b) => (a.id === 'general' ? -1 : b.id === 'general' ? 1 : 0));
  const palette = getWelcomeBotPalette(s.welcome_bot_color);

  return rawList.map((vm, idx) => {
    const rm = orderedRooms[idx % orderedRooms.length];
    const role = String(vm.role || 'member');
    const rankObj = db.getRankByKey(role);
    const id = String(vm.id || `vm_${idx + 1}`);
    const name = String(vm.name || `عضو ${idx + 1}`).trim();
    return {
      key: `virtual:${id}`,
      virtualId: id,
      userId: null,
      isGuest: false,
      isVirtual: true,
      name,
      displayName: name,
      username: id,
      role,
      rank: rankObj,
      level: Number(rankObj?.power || 4),
      nameColor: palette.nameColor,
      textColor: palette.textColor,
      nameBgColor: '',
      neonColor: '',
      fontFamily: 'Cairo',
      fontStyle: 'Normal',
      fontSize: 14,
      nameFontSize: 14,
      nameStyleMode: 'solid',
      nameGradient: 'gold_royal',
      avatarUrl: String(vm.avatarUrl || ''),
      coverUrl: '',
      avatarFrame: 'none',
      nameplateStyle: 'default',
      nameShine: 'none',
      nameAnim: 'none',
      nameAnimSpeed: 'normal',
      profileBgEffect: 'none',
      vipWings: false,
      profileMusic: '',
      bio: 'عضو نشط في مجتمع شات الأصيل 🌹',
      statusText: 'متفاعل ومستعد للدردشة والترحيب',
      age: '',
      gender: '',
      country: '',
      allowCalls: false,
      allowPm: false,
      likesCount: 12 + idx * 5,
      ratingAvg: 5.0,
      ratingCount: 3,
      isGhosted: false,
      isShadowMuted: false,
      isFrozen: false,
      coins: 0,
      vipFamily: '',
      activityPoints: 45 + idx * 15,
      giftsReceived: 0,
      giftsSent: 0,
      roomId: rm.id,
      roomName: rm.name
    };
  });
}

function emitWelcomeBotMessage(roomId, content, speaker = null, opts = {}) {
  if (!roomId || !content) return null;
  const s = db.getSiteSettings();
  const palette = getWelcomeBotPalette(s.welcome_bot_color);
  const senderKey = speaker?.key || 'system:welcomebot';
  const senderName = String(speaker?.name || s.welcome_bot_name || 'النظام').trim() || 'النظام';
  const senderRole = String(speaker?.role || 'vip');
  const avatarUrl = String(speaker?.avatarUrl ?? s.welcome_bot_avatar ?? '');
  const isEntryWelcome = Boolean(opts?.isEntryWelcome);
  const wSizeMap = { small: 12.5, medium: 14, large: 16.5 };
  const resolvedFontSize = isEntryWelcome
    ? (wSizeMap[s.welcome_font_size] || 14)
    : 14;

  db.addMessage({
    roomId,
    senderKey,
    senderName,
    senderRole,
    nameColor: palette.nameColor,
    textColor: isEntryWelcome && s.welcome_text_color ? s.welcome_text_color : palette.textColor,
    fontFamily: normalizeProfileFont(s.default_msg_font_family || 'Cairo'),
    fontStyle: 'Bold',
    fontSize: resolvedFontSize,
    nameFontSize: 14,
    avatarUrl,
    isAdminNotice: false,
    isWelcomeBot: true,
    botColor: palette.key,
    welcomeTextColor: isEntryWelcome ? String(s.welcome_text_color || '') : '',
    welcomeBgColor: isEntryWelcome ? String(s.welcome_bg_color || '') : '',
    welcomeFontSize: isEntryWelcome ? String(s.welcome_font_size || 'medium') : '',
    welcomeBorderStyle: isEntryWelcome ? String(s.welcome_border_style || 'gold') : '',
    msgType: 'text',
    content: String(content).slice(0, 1200),
    createdAtMs: Number(opts?.createdAtMs) || Date.now()
  });
  lastBotActivityByRoom.set(roomId, Date.now());
  db.flushWrites().catch(() => {});
  return true;
}

function formatWelcomeGreeting(template, userName, roomName) {
  const tpl = String(template || '').trim() || 'أهلاً وسهلاً بك يا [الاسم] في [الغرفة]! نورتنا ويسعدنا تواجدك معنا 🌹';
  return tpl
    .replace(/\[الاسم\]|\{name\}/g, userName)
    .replace(/\[الغرفة\]|\{room\}/g, roomName);
}

function triggerWelcomeBotOnRoomJoin(entry, room) {
  if (!entry || !room) return;
  const s = db.getSiteSettings();
  if (Number(s.welcome_bot_enabled ?? 1) === 0) return;
  const dedupKey = `${entry.key}:${room.id}`;
  const prev = welcomeBotLastRoomWelcome.get(dedupKey);
  const now = Date.now();
  if (prev && now - prev.at < 45 * 1000) {
    return;
  }
  welcomeBotLastRoomWelcome.set(dedupKey, { at: now });
  if (welcomeBotLastRoomWelcome.size > 3000) {
    const firstKey = welcomeBotLastRoomWelcome.keys().next().value;
    if (firstKey) welcomeBotLastRoomWelcome.delete(firstKey);
  }

  // If owner configured top/bottom fixed bar, the room bar renders the welcome there without spamming chat feed
  const welcomePos = ['top', 'bottom', 'chat'].includes(String(s.welcome_position || '')) ? String(s.welcome_position) : 'chat';
  if (welcomePos !== 'chat') return;

  const targetRoomId = room.id;
  const targetRoomName = room.name || 'الغرفة';
  const targetUserName = entry.name || 'ضيفنا الكريم';
  let speaker = null;
  if (s.welcome_bot_mode === 'virtual_members') {
    const vms = getActiveVirtualMembersForRooms();
    const inRoom = vms.filter((v) => v.roomId === targetRoomId);
    const pool = inRoom.length ? inRoom : vms;
    if (pool.length) speaker = pool[Math.floor(Math.random() * pool.length)];
  }
  const greetingTemplate = String(s.welcome_bot_greeting || s.welcome_message || '').trim();
  const greeting = formatWelcomeGreeting(greetingTemplate, targetUserName, targetRoomName);
  emitWelcomeBotMessage(targetRoomId, greeting, speaker, {
    isEntryWelcome: true,
    createdAtMs: now + 25
  });
}

function tryEvalSimpleMathArabic(rawText) {
  const src = String(rawText || '').trim();
  if (!src || /https?:\/\//i.test(src)) return null;
  const cleaned = src
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/(?:^|\s)في(?=\s|\d)/g, '*')
    .replace(/ضرب/g, '*')
    .replace(/زائد/g, '+')
    .replace(/ناقص/g, '-')
    .replace(/على|تقسيم/g, '/');
  const exprMatch = cleaned.match(/^\s*(?:كم|ما\s*ناتج|احسب|ناتج)?\s*([0-9+\-*/().\s]+)[؟?]?\s*$/);
  if (!exprMatch) return null;
  const expr = exprMatch[1].replace(/\s+/g, '');
  if (!/[+\-*/]/.test(expr) || !/\d/.test(expr) || expr.length > 80) return null;

  let pos = 0;
  function parseExpr() {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === '+' || expr[pos] === '-')) {
      const op = expr[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }
  function parseTerm() {
    let val = parseFactor();
    while (pos < expr.length && (expr[pos] === '*' || expr[pos] === '/')) {
      const op = expr[pos++];
      const rhs = parseFactor();
      if (op === '/' && rhs === 0) throw new Error('DIV_ZERO');
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  }
  function parseFactor() {
    if (expr[pos] === '+') { pos++; return parseFactor(); }
    if (expr[pos] === '-') { pos++; return -parseFactor(); }
    if (expr[pos] === '(') {
      pos++;
      const val = parseExpr();
      if (expr[pos] !== ')') throw new Error('BAD_PAREN');
      pos++;
      return val;
    }
    const numMatch = expr.slice(pos).match(/^\d+(?:\.\d+)?/);
    if (!numMatch) throw new Error('BAD_NUM');
    pos += numMatch[0].length;
    return Number(numMatch[0]);
  }
  try {
    const res = parseExpr();
    if (pos !== expr.length || !Number.isFinite(res)) return null;
    const formatted = Number.isInteger(res) ? String(res) : res.toFixed(4).replace(/\.?0+$/, '');
    return `الناتج هو: ${formatted} ✅`;
  } catch {
    return null;
  }
}

function cleanAiResponseText(raw, maxLen = 780) {
  let text = String(raw || '')
    .replace(/\r/g, '')
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-zA-Z0-9_-]*\n?/g, '').replace(/```/g, '').trim())
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\n{2,}/g, ' — ')
    .replace(/\n+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!text) return '';
  if (text.length <= maxLen) return text;
  const sliced = text.slice(0, maxLen);
  const lastStop = Math.max(sliced.lastIndexOf('.'), sliced.lastIndexOf('!'), sliced.lastIndexOf('؟'), sliced.lastIndexOf('،'));
  if (lastStop > Math.floor(maxLen * 0.55)) {
    return sliced.slice(0, lastStop + 1).trim();
  }
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 40 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

function sanitizeApiKeyValue(raw) {
  return String(raw || '').replace(/[\s\u200B-\u200D\uFEFF"'`]+/g, '').trim();
}

function enforceConciseArabicWords(rawText, maxWords = 30) {
  const cleaned = cleanAiResponseText(rawText, 420);
  if (!cleaned) return '';
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return cleaned;
  const slicedWords = words.slice(0, maxWords).join(' ');
  const lastStop = Math.max(
    slicedWords.lastIndexOf('.'),
    slicedWords.lastIndexOf('!'),
    slicedWords.lastIndexOf('؟'),
    slicedWords.lastIndexOf('،')
  );
  if (lastStop > Math.floor(slicedWords.length * 0.55)) {
    return slicedWords.slice(0, lastStop + 1).trim();
  }
  return `${slicedWords.replace(/[،,؛:.\-ـ]+$/g, '').trim()}...`;
}

const SMART_BOT_MAX_ROOMS_MEMORY = 50;
const SMART_BOT_MAX_TURNS_PER_ROOM = 6;
const smartBotRoomMemory = new Map();
const SMART_BOT_LIVE_CACHE_TTL_MS = 90 * 1000;
const SMART_BOT_LIVE_CACHE_MAX = 80;
const smartBotLiveCache = new Map();

function resolveSafeUserTimeContext(rawTimeZone) {
  let timeZone = 'UTC';
  const candidate = String(rawTimeZone || '').trim().slice(0, 64);
  if (candidate) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: candidate }).format(new Date());
      timeZone = candidate;
    } catch {
      timeZone = 'UTC';
    }
  }
  const now = new Date();
  let localDateAr = '';
  let localTimeAr = '';
  let localIsoLike = '';
  let localYmd = '';
  try {
    localDateAr = new Intl.DateTimeFormat('ar-EG', {
      timeZone,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(now);
    localTimeAr = new Intl.DateTimeFormat('ar-EG', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(now);
    localIsoLike = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(now);
    localYmd = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(now).replace(/-/g, '');
  } catch {
    timeZone = 'UTC';
    localDateAr = now.toUTCString();
    localTimeAr = `${now.toISOString().slice(11, 16)} UTC`;
    localIsoLike = now.toISOString().slice(0, 16).replace('T', ' ');
    localYmd = now.toISOString().slice(0, 10).replace(/-/g, '');
  }
  return { timeZone, localDateAr, localTimeAr, localIsoLike, localYmd };
}

function getSmartBotRoomHistory(roomId) {
  const rid = String(roomId || '').trim();
  if (!rid || !smartBotRoomMemory.has(rid)) return [];
  const turns = smartBotRoomMemory.get(rid);
  smartBotRoomMemory.delete(rid);
  smartBotRoomMemory.set(rid, turns);
  return Array.isArray(turns) ? turns.slice(-SMART_BOT_MAX_TURNS_PER_ROOM) : [];
}

function pushSmartBotRoomMemory(roomId, userName, questionText, botReplyText, userKey = '') {
  const rid = String(roomId || '').trim();
  const q = String(questionText || '').trim().slice(0, 320);
  const a = String(botReplyText || '').trim().slice(0, 420);
  if (!rid || !q || !a) return;
  const prev = smartBotRoomMemory.get(rid) || [];
  const next = [
    ...prev,
    {
      userKey: String(userKey || '').slice(0, 80),
      userName: String(userName || 'عضو').slice(0, 40),
      q,
      a,
      ts: Date.now()
    }
  ].slice(-SMART_BOT_MAX_TURNS_PER_ROOM);
  if (smartBotRoomMemory.has(rid)) smartBotRoomMemory.delete(rid);
  smartBotRoomMemory.set(rid, next);
  while (smartBotRoomMemory.size > SMART_BOT_MAX_ROOMS_MEMORY) {
    const oldestKey = smartBotRoomMemory.keys().next().value;
    if (oldestKey === undefined) break;
    smartBotRoomMemory.delete(oldestKey);
  }
}

function findUserLastSmartBotTurn(roomHistory, userKey, userName) {
  const list = Array.isArray(roomHistory) ? roomHistory : [];
  const uKey = String(userKey || '').trim();
  const uName = String(userName || '').trim();
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const t = list[i];
    if (!t) continue;
    if (uKey && t.userKey && t.userKey === uKey) return t;
    if (uName && t.userName === uName) return t;
  }
  return list.length ? list[list.length - 1] : null;
}

function getSmartBotLiveCache(cacheKey) {
  if (!cacheKey || !smartBotLiveCache.has(cacheKey)) return null;
  const entry = smartBotLiveCache.get(cacheKey);
  if (!entry || Date.now() - entry.ts > SMART_BOT_LIVE_CACHE_TTL_MS) {
    smartBotLiveCache.delete(cacheKey);
    return null;
  }
  return entry.val;
}

function setSmartBotLiveCache(cacheKey, val) {
  if (!cacheKey || !val) return;
  if (smartBotLiveCache.has(cacheKey)) smartBotLiveCache.delete(cacheKey);
  smartBotLiveCache.set(cacheKey, { ts: Date.now(), val });
  while (smartBotLiveCache.size > SMART_BOT_LIVE_CACHE_MAX) {
    const oldest = smartBotLiveCache.keys().next().value;
    if (oldest === undefined) break;
    smartBotLiveCache.delete(oldest);
  }
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => {
      const code = Number(n);
      return Number.isFinite(code) ? String.fromCharCode(code) : '';
    })
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchTextWithTimeout(url, timeoutMs = 3500) {
  if (typeof fetch !== 'function') return null;
  const controller = typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null;
  try {
    if (controller) {
      timer = setTimeout(() => {
        try { controller.abort(); } catch {}
      }, timeoutMs);
    }
    const resp = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; ArabChatBot/1.0)',
        'Accept-Language': 'ar,en;q=0.8'
      },
      ...(controller ? { signal: controller.signal } : {})
    });
    if (!resp.ok) return null;
    return await resp.text();
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function formatLiveTimestampInZone(dateMs, timeZone) {
  if (!Number.isFinite(dateMs) || dateMs <= 0) return '';
  try {
    const d = new Date(dateMs);
    return new Intl.DateTimeFormat('ar-EG', {
      timeZone: timeZone || 'UTC',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d);
  } catch {
    return new Date(dateMs).toISOString().slice(0, 16).replace('T', ' ');
  }
}

async function fetchGoogleNewsRssContext(query, timeZone, maxItems = 6) {
  const cleanQuery = String(query || '').trim().slice(0, 140);
  if (!cleanQuery) return '';
  const cacheKey = `gnews:${cleanQuery.toLowerCase()}:${timeZone}`;
  const cached = getSmartBotLiveCache(cacheKey);
  if (cached !== null) return cached;

  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(cleanQuery)}&hl=ar&gl=SA&ceid=SA:ar`;
  const xml = await fetchTextWithTimeout(url, 3500);
  if (!xml || !xml.includes('<item>')) return '';

  const items = [];
  const itemRe = /<item>([\s\S]*?)<\/item>/gi;
  let m;
  while ((m = itemRe.exec(xml)) !== null && items.length < 24) {
    const block = m[1];
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
    const pubMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
    const srcMatch = block.match(/<source[^>]*>([\s\S]*?)<\/source>/i);
    const title = decodeXmlEntities(titleMatch ? titleMatch[1] : '');
    const source = decodeXmlEntities(srcMatch ? srcMatch[1] : '');
    const pubMs = pubMatch ? Date.parse(decodeXmlEntities(pubMatch[1])) : 0;
    if (title) {
      items.push({ title: title.slice(0, 180), source: source.slice(0, 48), pubMs: Number.isFinite(pubMs) ? pubMs : 0 });
    }
  }
  if (!items.length) return '';

  items.sort((a, b) => (b.pubMs || 0) - (a.pubMs || 0));
  const top = items.slice(0, maxItems);
  const lines = top.map((it) => {
    const when = it.pubMs ? formatLiveTimestampInZone(it.pubMs, timeZone) : '';
    const meta = [it.source, when].filter(Boolean).join(' - ');
    return meta ? `• ${it.title} (${meta})` : `• ${it.title}`;
  });
  const formatted = lines.join('\n');
  setSmartBotLiveCache(cacheKey, formatted);
  return formatted;
}

const ESPN_LIVE_SOCCER_LEAGUES = [
  { slug: 'uefa.champions', ar: 'دوري أبطال أوروبا' },
  { slug: 'eng.1', ar: 'الدوري الإنجليزي' },
  { slug: 'esp.1', ar: 'الدوري الإسباني' },
  { slug: 'ita.1', ar: 'الدوري الإيطالي' },
  { slug: 'ger.1', ar: 'الدوري الألماني' },
  { slug: 'fra.1', ar: 'الدوري الفرنسي' },
  { slug: 'ksa.1', ar: 'الدوري السعودي' },
  { slug: 'afc.champions', ar: 'دوري أبطال آسيا' },
  { slug: 'caf.champions', ar: 'دوري أبطال أفريقيا' }
];

const ARABIC_TO_ESPN_TEAM_HINTS = [
  [/ريال\s*مدريد|الريال|الملكي/i, 'real madrid'],
  [/برشلون[ةه]|البرسا|البارسا/i, 'barcelona'],
  [/اتلتيكو|أتلتيكو/i, 'atletico'],
  [/الهلال/i, 'al hilal'],
  [/النصر/i, 'al nassr'],
  [/الاتحاد/i, 'al ittihad'],
  [/الاهلي|الأهلي/i, 'al ahli'],
  [/الشباب/i, 'al shabab'],
  [/ليفربول/i, 'liverpool'],
  [/ارسنال|أرسنال/i, 'arsenal'],
  [/مانشستر\s*سيتي|السيتي/i, 'manchester city'],
  [/مانشستر\s*يونايتد|اليونايتد/i, 'manchester united'],
  [/تشيلسي/i, 'chelsea'],
  [/توتنهام/i, 'tottenham'],
  [/بايرن/i, 'bayern'],
  [/دورتموند/i, 'dortmund'],
  [/باريس|سان\s*جيرمان/i, 'paris'],
  [/يوفنتوس|اليوفي/i, 'juventus'],
  [/ميلان/i, 'milan'],
  [/انتر|إنتر/i, 'inter'],
  [/نابولي/i, 'napoli'],
  [/روما/i, 'roma']
];

function computeYmdWithOffset(timeZone, dayOffset = 0) {
  const target = new Date(Date.now() + dayOffset * 86400000);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || 'UTC',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(target).replace(/-/g, '');
  } catch {
    return target.toISOString().slice(0, 10).replace(/-/g, '');
  }
}

async function fetchEspnLiveMatchesContext(query, timeZone) {
  const qNorm = normalizeArabicText(query);
  let dayOffset = 0;
  if (/(?:غدا|بكرا|بكره|الغد)/i.test(qNorm)) dayOffset = 1;
  else if (/(?:امس|البارح|البارحه)/i.test(qNorm)) dayOffset = -1;

  const ymd = computeYmdWithOffset(timeZone, dayOffset);
  const cacheKey = `espn:${ymd}:${timeZone}`;
  let allMatches = getSmartBotLiveCache(cacheKey);

  if (!allMatches) {
    const settled = await Promise.allSettled(
      ESPN_LIVE_SOCCER_LEAGUES.map(async (lg) => {
        const raw = await fetchTextWithTimeout(
          `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg.slug}/scoreboard?dates=${ymd}`,
          3200
        );
        if (!raw) return [];
        let data = null;
        try { data = JSON.parse(raw); } catch { return []; }
        const events = Array.isArray(data?.events) ? data.events : [];
        return events.map((ev) => {
          const comp = ev?.competitions?.[0];
          const competitors = Array.isArray(comp?.competitors) ? comp.competitors : [];
          const home = competitors.find((c) => c.homeAway === 'home') || competitors[0];
          const away = competitors.find((c) => c.homeAway === 'away') || competitors[1];
          const homeName = home?.team?.displayName || home?.team?.shortDisplayName || '';
          const awayName = away?.team?.displayName || away?.team?.shortDisplayName || '';
          const homeScore = home?.score ?? '';
          const awayScore = away?.score ?? '';
          const state = ev?.status?.type?.state || '';
          const detail = ev?.status?.type?.shortDetail || ev?.status?.type?.description || '';
          const kickoffMs = ev?.date ? Date.parse(ev.date) : 0;
          const kickoffLocal = kickoffMs
            ? new Intl.DateTimeFormat('ar-EG', {
                timeZone: timeZone || 'UTC',
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              }).format(new Date(kickoffMs))
            : '';
          let statusAr = kickoffLocal ? `الساعة ${kickoffLocal}` : detail;
          if (state === 'in') statusAr = `مباشر الآن (${homeScore}-${awayScore}) ${detail}`;
          else if (state === 'post') statusAr = `انتهت (${homeScore}-${awayScore})`;
          return {
            leagueAr: lg.ar,
            slug: lg.slug,
            searchBlob: `${lg.ar} ${lg.slug} ${homeName} ${awayName}`.toLowerCase(),
            line: `• [${lg.ar}] ${homeName} × ${awayName} — ${statusAr}`
          };
        });
      })
    );
    allMatches = [];
    for (const s of settled) {
      if (s.status === 'fulfilled' && Array.isArray(s.value)) {
        allMatches.push(...s.value);
      }
    }
    if (allMatches.length) setSmartBotLiveCache(cacheKey, allMatches);
  }

  if (!Array.isArray(allMatches) || !allMatches.length) return '';

  const hints = [];
  for (const [re, en] of ARABIC_TO_ESPN_TEAM_HINTS) {
    if (re.test(query) || re.test(qNorm)) hints.push(en);
  }
  if (/سعودي|روشن/i.test(qNorm)) hints.push('ksa.1');
  if (/انجليزي|بريميرليج/i.test(qNorm)) hints.push('eng.1');
  if (/اسباني|الليجا|لاليجا/i.test(qNorm)) hints.push('esp.1');
  if (/ايطالي|كالتشيو/i.test(qNorm)) hints.push('ita.1');
  if (/الماني|بوندسليجا/i.test(qNorm)) hints.push('ger.1');
  if (/فرنسي/i.test(qNorm)) hints.push('fra.1');
  if (/ابطال\s*اوروبا|الابطال/i.test(qNorm)) hints.push('uefa.champions');
  if (/ابطال\s*اسيا/i.test(qNorm)) hints.push('afc.champions');
  if (/ابطال\s*افريقيا/i.test(qNorm)) hints.push('caf.champions');

  let selected = allMatches;
  if (hints.length) {
    const filtered = allMatches.filter((m) => hints.some((h) => m.searchBlob.includes(h)));
    if (filtered.length) selected = filtered;
  }
  return selected.slice(0, 10).map((m) => m.line).join('\n');
}

function describeOpenMeteoCodeAr(code) {
  const c = Number(code);
  if (c === 0) return 'صحو وصافٍ';
  if (c <= 3) return 'غائم جزئياً';
  if (c === 45 || c === 48) return 'ضباب';
  if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82)) return 'ممطر';
  if (c >= 71 && c <= 77) return 'ثلوج';
  if (c >= 95) return 'عواصف رعدية';
  return 'معتدل';
}

async function fetchOpenMeteoWeatherContext(query) {
  const cleanedCity = String(query || '')
    .replace(/(?:ما\s*هو|ما\s*هي|كيف|كم|اخبرني|أخبرني|حالة|حاله|درجة|درجه|الحرارة|الحراره|الطقس|طقس|الجو|جو|اليوم|الآن|الان|حاليا|حالياً|في|بمدينة|مدينة|بـ)\s*/gi, ' ')
    .replace(/[؟?!.,،:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
  if (!cleanedCity || cleanedCity.length < 2) return '';

  const cacheKey = `weather:${cleanedCity.toLowerCase()}`;
  const cached = getSmartBotLiveCache(cacheKey);
  if (cached !== null) return cached;

  const geoRaw = await fetchTextWithTimeout(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanedCity)}&count=1&language=ar&format=json`,
    2800
  );
  if (!geoRaw) return '';
  let geo = null;
  try { geo = JSON.parse(geoRaw); } catch { return ''; }
  const place = geo?.results?.[0];
  if (!place || typeof place.latitude !== 'number' || typeof place.longitude !== 'number') return '';

  const wxRaw = await fetchTextWithTimeout(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`,
    2800
  );
  if (!wxRaw) return '';
  let wx = null;
  try { wx = JSON.parse(wxRaw); } catch { return ''; }
  const cur = wx?.current;
  if (!cur || typeof cur.temperature_2m !== 'number') return '';

  const placeLabel = [place.name, place.country].filter(Boolean).join(' - ');
  const summary = `• طقس ${placeLabel} الآن: ${Math.round(cur.temperature_2m)}°C، الحالة: ${describeOpenMeteoCodeAr(cur.weather_code)}، الرطوبة: ${cur.relative_humidity_2m ?? '--'}%، الرياح: ${cur.wind_speed_10m ?? '--'} كم/س.`;
  setSmartBotLiveCache(cacheKey, summary);
  return summary;
}

function buildContextualLiveQuery(cleanQ, roomHistory, userKey, userName, replyTo = null) {
  const q = String(cleanQ || '').trim();
  if (!q) return '';
  const words = q.split(/\s+/).filter(Boolean);
  const lastTurn = findUserLastSmartBotTurn(roomHistory, userKey, userName);
  const prevQ = String(lastTurn?.q || '').trim();
  const replySnippet = String(replyTo?.content || '').trim();

  const isFollowUpCue =
    words.length <= 4 ||
    /^(?:و|طيب|طب|ماذا\s*عن|وش\s*عن|ايش\s*عن|إيش\s*عن|طيب\s*و|متى|كم|وين|فين|مين|من\s*فاز|ليش|لماذا|كيف|تفاصيل|اكثر|أكثر|كمل|بعد|غيره|هل\s*فاز|النتيجة|الموعد|القناة|الساعة)/i.test(q);

  if (!isFollowUpCue || (!prevQ && !replySnippet)) return q;

  const anchor = prevQ || replySnippet.slice(0, 120);
  const anchorNorm = normalizeArabicText(anchor);
  const strippedFollow = q
    .replace(/^(?:طيب|طب|وبالنسبة\s*ل|بالنسبة\s*ل|ماذا\s*عن|وش\s*عن|ايش\s*عن|إيش\s*عن|عن|و)\s*/i, '')
    .replace(/[؟?!.,،]+$/g, '')
    .trim();

  const isDetailOnly = /^(?:(?:اعطني|أعطني|عطني|هات|ممكن)?\s*(?:تفاصيل|تفصيل|معلومات|اكثر|أكثر|المزيد|كمل|وضح|اشرح|ليش|لماذا|متى|كم|وين|فين|مين|من|كيف|الساعة|القناة|القنوات|النتيجة|الموعد|هل\s*فاز|طيب|بعد|غيره|ماذا\s*حدث|ايش\s*صار|وش\s*صار|عن\s*هذا|بالتفصيل)(?:\s+(?:اكثر|أكثر|عنها|عنه|المباراة|الخبر|الموضوع|اليوم|الآن|الان))?)$/i.test(strippedFollow);
  if (isDetailOnly) {
    return `${anchor} ${strippedFollow}`.trim().slice(0, 160);
  }

  if (/(?:اخبار|خبر|عاجل|مستجدات|احداث)/i.test(anchorNorm) && strippedFollow.length >= 2) {
    return `آخر أخبار ${strippedFollow}`.slice(0, 160);
  }
  if (/(?:مباراة|مباريات|ماتش|دوري|كاس|نتيجة|كورة|كرة)/i.test(anchorNorm) && strippedFollow.length >= 2) {
    return `مباراة ${strippedFollow} اليوم`.slice(0, 160);
  }
  if (/(?:طقس|الجو|درجة\s*الحرارة|الحرارة)/i.test(anchorNorm) && strippedFollow.length >= 2) {
    return `طقس ${strippedFollow}`.slice(0, 160);
  }
  if (/(?:سعر|اسعار|دولار|ذهب|نفط|صرف|عملة)/i.test(anchorNorm) && strippedFollow.length >= 2) {
    return `سعر ${strippedFollow} اليوم`.slice(0, 160);
  }

  return `${anchor} ${q}`.trim().slice(0, 160);
}

function classifyLiveBotIntent(effectiveQuery, cleanQ) {
  const combined = `${effectiveQuery || ''} ${cleanQ || ''}`.trim();
  const norm = normalizeArabicText(combined);
  if (!norm || norm.length < 3) return { skip: true };

  // Pure greetings / social banter / jokes — keep instant with zero web requests
  const pureSocialRe = /^(?:هلا|اهلا|مرحبا|السلام\s*عليكم|وعليكم\s*السلام|صباح\s*الخير|مساء\s*الخير|مساء\s*النور|كيفك|كيف\s*حالك|شخبارك|اخبارك|وش\s*اخبارك|ايش\s*اخبارك|تمام|الحمد\s*لله|شكرا|يسلمو|تسلم|احبك|منور|منوره|باي|مع\s*السلامة|تصبح\s*على\s*خير|نكته|نكتة|قول\s*نكته|احكي\s*نكته|لغز|حزورة|فزورة|شعر|بيت\s*شعر|غزل|مدح|دعاء|صل\s*على\s*النبي)+$/i;
  if (pureSocialRe.test(norm)) return { skip: true };

  const isSports = /(?:مباراة|مباريات|ماتش|دوري|كاس|ابطال|ريال\s*مدريد|الريال|برشلون|الهلال|النصر|الاتحاد|الاهلي|الزمالك|ليفربول|ارسنال|سيتي|يونايتد|تشيلسي|بايرن|باريس|يوفنتوس|ميلان|انتر|نتيجة|نتائج|فاز|خسر|هدف|اهداف|تشكيلة|ملعب|منتخب|كورة|كرة\s*القدم|شوط|الترتيب|هداف)/i.test(norm);
  const isWeather = /(?:طقس|الطقس|الجو|درجة\s*الحرارة|الحرارة|مطر|امطار|رطوبة|رياح)/i.test(norm);
  const isNewsOrLive = /(?:اخبار|خبر|عاجل|احداث|مستجدات|اليوم|الان|حاليا|اخر|احدث|جديد|سعر|اسعار|دولار|ريال|جنيه|يورو|ذهب|نفط|بيتكوين|عملة|صرف|حرب|غزة|اليمن|السعودية|مصر|سوريا|العراق|لبنان|فلسطين|السودان|الاردن|المغرب|الجزائر|تونس|الكويت|الامارات|قطر|عمان|البحرين|ليبيا|امريكا|ايران|روسيا|اوكرانيا|الصين|اوروبا|ترامب|رئيس|حكومة|زلزال|عاصفة|رمضان|العيد|2025|2026|2027|نتيجة|متى|من\s*هو|من\s*هي|ما\s*هو|ما\s*هي|كم\s*سعر|كم\s*وصل|ايش\s*صار|وش\s*صار|ماذا\s*حدث)/i.test(norm);

  if (!isSports && !isWeather && !isNewsOrLive) {
    return { skip: true };
  }
  return { skip: false, isSports, isWeather, isNewsOrLive };
}

async function fetchLiveContextForBotQuestion({ cleanQ, effectiveQuery, timeCtx }) {
  try {
    const query = String(effectiveQuery || cleanQ || '').trim();
    if (!query) return '';
    const intent = classifyLiveBotIntent(query, cleanQ);
    if (intent.skip) return '';

    const tz = timeCtx?.timeZone || 'UTC';
    const tasks = [];

    if (intent.isSports) {
      tasks.push(
        fetchEspnLiveMatchesContext(query, tz).then((txt) => (txt ? `مباريات ونتائج حية (بتوقيت السائل ${tz}):\n${txt}` : ''))
      );
      tasks.push(
        fetchGoogleNewsRssContext(query, tz, 4).then((txt) => (txt ? `آخر الأخبار الرياضية:\n${txt}` : ''))
      );
    } else if (intent.isWeather) {
      tasks.push(
        fetchOpenMeteoWeatherContext(query).then((txt) => (txt ? `بيانات الطقس الحية:\n${txt}` : ''))
      );
      tasks.push(
        fetchGoogleNewsRssContext(query, tz, 3).then((txt) => (txt ? `أخبار الطقس:\n${txt}` : ''))
      );
    } else {
      tasks.push(
        fetchGoogleNewsRssContext(query, tz, 6).then((txt) => (txt ? `أحدث الأخبار والمستجدات الحية الآن:\n${txt}` : ''))
      );
    }

    const settled = await Promise.allSettled(tasks);
    const sections = settled
      .filter((s) => s.status === 'fulfilled' && s.value)
      .map((s) => s.value);

    return sections.join('\n\n').slice(0, 2200);
  } catch {
    return '';
  }
}

function buildUniversalBotPrompts({ question, userName, userKey = '', roomName, speakerName, mainBotName, isVirtual, userTimeZone = 'UTC', roomHistory = [], liveContext = '', replyTo = null }) {
  const cleanQuestion = stripBotMentionFromQuestion(question, speakerName, mainBotName);
  const timeCtx = resolveSafeUserTimeContext(userTimeZone);
  const persona = isVirtual
    ? `أنت عضو عربي ودود وخفيف الظل اسمك "${speakerName}" داخل غرفة الدردشة "${roomName}".`
    : `أنت "${speakerName}"، مساعد دردشة عربي ذكي وودود في غرفة "${roomName}".`;
  const timeDirective = `الوقت والتاريخ الحاليان حسب جهاز السائل (${timeCtx.timeZone}): ${timeCtx.localDateAr}، الساعة ${timeCtx.localTimeAr} (${timeCtx.localIsoLike}). اعتمد هذه المنطقة الزمنية (${timeCtx.timeZone}) حصراً عند ذكر الساعة أو التاريخ أو مواعيد المباريات.`;
  const contextDirective = `تذكر سياق الحوار السابق بدقة: إذا أرسل السائل "${userName}" سؤالاً متابعاً أو مختصراً (مثل: والسعودية؟ / وبرشلونة؟ / ومتى؟ / تفاصيل أكثر / لماذا؟ / كم؟)، فاربطه مباشرة بآخر سؤال وحوار سابق لنفس السائل أو للغرفة دون نسيان الموضوع.`;
  const replyDirective = replyTo?.content
    ? `السائل يرد مباشرة على هذه الرسالة السابقة للبوت: "${String(replyTo.content).slice(0, 160)}". اربط إجابتك بها مباشرة.`
    : '';
  const liveDirective = liveContext
    ? `\n\n[بيانات حية ومحدثة الآن لحظة بلحظة]:\n${liveContext}\n[تعليمات صارمة]: اعتمد على هذه البيانات الحية المرفقة أعلاه لتقديم إجابة دقيقة ومحدثة الآن (الأخبار العاجلة، مواعيد ونتائج المباريات بتوقيت السائل، الطقس، الأسعار)، ولا تعتذر أبداً عن عدم الوصول للإنترنت أو الأخبار الحية ما دامت هذه البيانات أمامك.`
    : '';
  const sysPrompt = `${persona} ${timeDirective} ${contextDirective} ${replyDirective} المستخدم "${userName}" يوجه لك رسالة أو سؤالاً. رُد بأسلوب دردشة عربية طبيعية وذكية وواضحة. التزم بالاختصار المفيد: من سطر إلى 3 أسطر قصيرة وبما لا يتجاوز 70 كلمة كحد أقصى. لا تكتب مقالات طويلة ولا رموز ماركداون.${liveDirective}`.trim();
  const userPrompt = (cleanQuestion || String(question || '').trim()).slice(0, 500);
  const safeHistory = Array.isArray(roomHistory) ? roomHistory.slice(-SMART_BOT_MAX_TURNS_PER_ROOM) : [];
  return { cleanQuestion, sysPrompt, userPrompt, userName: String(userName || 'عضو'), userKey: String(userKey || ''), historyTurns: safeHistory, timeCtx };
}

const GEMINI_PRIMARY_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODELS = ['gemini-3.8-flash'];
const KEYLESS_AI_MODELS = ['openai', 'openai-fast', 'mistral'];
const GEMINI_CHAT_SAFETY_SETTINGS = [
  { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_ONLY_HIGH' },
  { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_ONLY_HIGH' }
];
let lastWelcomeBotGeminiStatus = { ok: null, model: '', provider: '', at: null, error: '' };
const recentHandledBotPromptKeys = new Map();

function recordWelcomeBotGeminiStatus({ ok, model = '', provider = '', error = '' }) {
  lastWelcomeBotGeminiStatus = {
    ok: Boolean(ok),
    model: String(model || ''),
    provider: String(provider || ''),
    at: new Date().toISOString(),
    error: ok ? '' : String(error || 'تعذر الاتصال').slice(0, 320)
  };
  if (!ok && error) {
    console.error('[WelcomeBot AI]', lastWelcomeBotGeminiStatus.error);
  }
}

function stripBotMentionFromQuestion(rawContent, speakerName, mainBotName) {
  let q = String(rawContent || '').trim();
  const names = [speakerName, mainBotName]
    .map((n) => String(n || '').trim())
    .filter((n) => n.length >= 2);
  for (const nm of names) {
    const escaped = nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    q = q.replace(new RegExp(`@?${escaped}`, 'gi'), ' ');
  }
  q = q
    .replace(/(?:^|\s)(?:يا\s*بوت|يابوت|يا\s*مساعد|البوت|المساعد|بوت|@?bot|@?مساعد)(?=$|\s|[،,.!؟:?؛\-ـ])/gi, ' ')
    .replace(/^[\s،,.!؟:?؛\-ـ]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
  return q;
}

function formatGeminiApiErrorDetails(data) {
  const details = Array.isArray(data?.error?.details) ? data.error.details : [];
  const parts = [];
  for (const d of details) {
    if (d?.reason) parts.push(String(d.reason));
    if (Array.isArray(d?.fieldViolations)) {
      for (const fv of d.fieldViolations) {
        if (fv?.field || fv?.description) {
          parts.push(`${fv.field || 'field'}: ${fv.description || ''}`.trim());
        }
      }
    }
  }
  return parts.length ? ` (${parts.slice(0, 2).join('; ')})` : '';
}

function isGeminiApiKeyError(status, apiMsg, data) {
  const blob = `${apiMsg || ''} ${JSON.stringify(data?.error?.details || [])}`;
  return Number(status) === 401 || Number(status) === 403 || /api[ _-]?key|key_invalid|api_key_invalid|expired/i.test(blob);
}

async function callWelcomeBotGeminiWithModel(rawKey, modelName, sysPrompt, userPrompt, useMinimalPayload = false, options = {}) {
  const useSearchTool = options?.useSearchTool === true;
  const historyTurns = Array.isArray(options?.historyTurns) ? options.historyTurns.slice(-SMART_BOT_MAX_TURNS_PER_ROOM) : [];
  let timeout = null;
  try {
    const key = sanitizeApiKeyValue(rawKey);
    if (!key) {
      return { text: null, status: 400, isKeyError: true, errorReason: `${modelName}: مفتاح Gemini API فارغ أو غير صالح` };
    }
    if (typeof fetch !== 'function') {
      return { text: null, status: 0, errorReason: `${modelName}: fetch API غير متاحة في بيئة الخادم` };
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    if (controller) {
      timeout = setTimeout(() => {
        try { controller.abort(); } catch {}
      }, 15000);
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(key)}`;
    const generationConfig = {
      temperature: 0.65,
      maxOutputTokens: 550
    };
    const speakerLabel = String(options?.userName || '').trim();
    const formattedCurrentUserPrompt = speakerLabel ? `${speakerLabel}: ${userPrompt}` : userPrompt;

    const contents = [];
    if (useMinimalPayload) {
      const historyBlock = historyTurns.length
        ? `\n\nسياق آخر المحادثات في الغرفة:\n${historyTurns.map((t) => `- ${t.userName}: ${t.q}\n- الرد: ${t.a}`).join('\n')}`
        : '';
      contents.push({
        role: 'user',
        parts: [{ text: `${sysPrompt}${historyBlock}\n\nرسالة المستخدم الحالية: ${formattedCurrentUserPrompt}` }]
      });
    } else {
      for (const turn of historyTurns) {
        if (turn?.q && turn?.a) {
          contents.push({ role: 'user', parts: [{ text: `${turn.userName}: ${turn.q}` }] });
          contents.push({ role: 'model', parts: [{ text: turn.a }] });
        }
      }
      contents.push({ role: 'user', parts: [{ text: formattedCurrentUserPrompt }] });
    }

    const requestPayload = useMinimalPayload
      ? {
          contents,
          ...(useSearchTool ? { tools: [{ googleSearch: {} }] } : {}),
          generationConfig
        }
      : {
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents,
          ...(useSearchTool ? { tools: [{ googleSearch: {} }] } : {}),
          safetySettings: GEMINI_CHAT_SAFETY_SETTINGS,
          generationConfig
        };
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      ...(controller ? { signal: controller.signal } : {}),
      body: JSON.stringify(requestPayload)
    });
    const rawBody = await resp.text().catch(() => '');
    let data = null;
    try {
      data = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      data = null;
    }
    if (!resp.ok) {
      const apiStatus = data?.error?.status ? ` [${data.error.status}]` : '';
      const apiMsg = data?.error?.message || resp.statusText || rawBody.slice(0, 140) || `HTTP ${resp.status}`;
      const keyErr = isGeminiApiKeyError(resp.status, apiMsg, data);
      if (useSearchTool && !keyErr && [400, 404, 422, 429, 500, 503].includes(Number(resp.status))) {
        try {
          return await callWelcomeBotGeminiWithModel(key, modelName, sysPrompt, userPrompt, useMinimalPayload, { ...options, useSearchTool: false });
        } catch {
          // continue to error handling below
        }
      }
      if (resp.status === 400 && !useMinimalPayload && !keyErr) {
        return await callWelcomeBotGeminiWithModel(key, modelName, sysPrompt, userPrompt, true, { ...options, useSearchTool: false });
      }
      const extraDetails = formatGeminiApiErrorDetails(data);
      return {
        text: null,
        status: resp.status,
        isKeyError: keyErr,
        errorReason: `${modelName} (${resp.status}${apiStatus}): ${apiMsg}${extraDetails}`
      };
    }
    if (data?.promptFeedback?.blockReason) {
      return { text: null, status: resp.status, errorReason: `${modelName}: حظر من Google (${data.promptFeedback.blockReason})` };
    }
    const candidate = data?.candidates?.[0];
    const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
    const rawText = parts
      .filter((p) => typeof p?.text === 'string' && !p.thought)
      .map((p) => p.text)
      .join(' ');
    const text = enforceConciseArabicWords(rawText, 75);
    if (!text) {
      if (useSearchTool) {
        try {
          return await callWelcomeBotGeminiWithModel(key, modelName, sysPrompt, userPrompt, useMinimalPayload, { ...options, useSearchTool: false });
        } catch {
          // fall through
        }
      }
      const finish = candidate?.finishReason || 'EMPTY_RESPONSE';
      return { text: null, status: resp.status, errorReason: `${modelName}: استجابة فارغة من Google (${finish})` };
    }
    return { text, status: 200, errorReason: '', model: modelName };
  } catch (err) {
    if (useSearchTool) {
      try {
        return await callWelcomeBotGeminiWithModel(rawKey, modelName, sysPrompt, userPrompt, useMinimalPayload, { ...options, useSearchTool: false });
      } catch {
        // fall through
      }
    }
    const errMsg = err?.name === 'AbortError'
      ? `${modelName}: انتهت المهلة (15s)`
      : `${modelName}: ${err?.message || 'فشل الاتصال بشبكة Google'}`;
    return { text: null, status: 0, errorReason: errMsg };
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

async function callWelcomeBotGeminiDirect(apiKey, sysPrompt, userPrompt, options = {}) {
  try {
    const key = sanitizeApiKeyValue(apiKey);
    if (!key) return { text: null, status: 400, errorReason: 'لا يوجد مفتاح Gemini API محفوظ' };

    let res = await callWelcomeBotGeminiWithModel(key, GEMINI_PRIMARY_MODEL, sysPrompt, userPrompt, false, options);
    if (!res?.text && Number(res?.status) === 503) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      res = await callWelcomeBotGeminiWithModel(key, GEMINI_PRIMARY_MODEL, sysPrompt, userPrompt, false, options);
    }
    if (res?.text) {
      recordWelcomeBotGeminiStatus({ ok: true, model: res.model || GEMINI_PRIMARY_MODEL, provider: 'gemini' });
      return res;
    }

    const errors = [];
    if (res?.errorReason) errors.push(res.errorReason);

    // Try fallback model if primary model was unavailable/overloaded/rate-limited/rejected payload (never hide invalid API key/permission errors)
    const shouldTryFallbackModel = !res?.isKeyError && [0, 400, 404, 429, 503].includes(Number(res?.status));
    if (shouldTryFallbackModel) {
      for (const fallbackModel of GEMINI_FALLBACK_MODELS) {
        let fbRes = await callWelcomeBotGeminiWithModel(key, fallbackModel, sysPrompt, userPrompt, false, options);
        if (!fbRes?.text && Number(fbRes?.status) === 503) {
          await new Promise((resolve) => setTimeout(resolve, 450));
          fbRes = await callWelcomeBotGeminiWithModel(key, fallbackModel, sysPrompt, userPrompt, false, options);
        }
        if (fbRes?.text) {
          recordWelcomeBotGeminiStatus({ ok: true, model: fbRes.model || fallbackModel, provider: 'gemini' });
          return fbRes;
        }
        if (fbRes?.errorReason) errors.push(fbRes.errorReason);
      }
    }

    const finalError = errors.join(' | ') || 'تعذر الاتصال بنموذج Gemini';
    recordWelcomeBotGeminiStatus({ ok: false, model: GEMINI_PRIMARY_MODEL, provider: 'gemini', error: finalError });
    return { text: null, status: res?.status || 0, errorReason: finalError };
  } catch (outerErr) {
    const errMsg = `Gemini Error: ${outerErr?.message || 'خطأ غير متوقع'}`;
    recordWelcomeBotGeminiStatus({ ok: false, model: GEMINI_PRIMARY_MODEL, provider: 'gemini', error: errMsg });
    return { text: null, status: 0, errorReason: errMsg };
  }
}

async function callWelcomeBotGemini(apiKey, promptCtx) {
  const { sysPrompt, userPrompt, userName, historyTurns } = buildUniversalBotPrompts(promptCtx);
  return await callWelcomeBotGeminiDirect(apiKey, sysPrompt, userPrompt, {
    useSearchTool: false,
    userName,
    historyTurns
  });
}

function isInvalidPublicAiOutput(text) {
  const t = String(text || '').trim();
  if (!t || t.length < 2) return true;
  if (/^\s*(?:<!doctype|<html|\{"error")/i.test(t)) return true;
  if (/(?:pollinations\.ai\/sponsors|rate limit exceeded|502 bad gateway|503 service unavailable|429 too many requests)/i.test(t)) return true;
  return false;
}

async function callPollinationsKeylessAi(promptCtx) {
  if (typeof fetch !== 'function') return { text: null, errorReason: 'fetch unavailable' };
  const { sysPrompt, userPrompt, userName, historyTurns } = buildUniversalBotPrompts(promptCtx);
  const messagesPayload = [{ role: 'system', content: sysPrompt }];
  for (const turn of historyTurns || []) {
    if (turn?.q && turn?.a) {
      messagesPayload.push({ role: 'user', content: `${turn.userName}: ${turn.q}` });
      messagesPayload.push({ role: 'assistant', content: turn.a });
    }
  }
  messagesPayload.push({ role: 'user', content: userName ? `${userName}: ${userPrompt}` : userPrompt });
  const errors = [];

  for (const modelName of KEYLESS_AI_MODELS) {
    let timeout = null;
    try {
      const controller = typeof AbortController === 'function' ? new AbortController() : null;
      if (controller) {
        timeout = setTimeout(() => {
          try { controller.abort(); } catch {}
        }, 11000);
      }
      const resp = await fetch('https://text.pollinations.ai/openai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        ...(controller ? { signal: controller.signal } : {}),
        body: JSON.stringify({
          model: modelName,
          messages: messagesPayload,
          temperature: 0.7,
          max_tokens: 200,
          private: true
        })
      });
      if (!resp.ok) {
        errors.push(`keyless:${modelName}(${resp.status})`);
        continue;
      }
      const rawBody = await resp.text().catch(() => '');
      let rawText = '';
      try {
        const parsed = JSON.parse(rawBody);
        rawText = parsed?.choices?.[0]?.message?.content || parsed?.choices?.[0]?.text || '';
      } catch {
        rawText = rawBody;
      }
      const cleaned = enforceConciseArabicWords(rawText, 75);
      if (cleaned && !isInvalidPublicAiOutput(cleaned)) {
        recordWelcomeBotGeminiStatus({ ok: true, model: modelName, provider: 'pollinations' });
        return { text: cleaned, provider: 'pollinations', model: modelName };
      }
      errors.push(`keyless:${modelName}(empty)`);
    } catch (err) {
      errors.push(`keyless:${modelName}(${err?.name === 'AbortError' ? 'timeout' : (err?.message || 'err')})`);
    } finally {
      if (timeout) clearTimeout(timeout);
    }
  }

  return { text: null, errorReason: errors.join(' | ') || 'فشل الاتصال بالذكاء الاصطناعي الحر' };
}


function textContainsNormalizedBotName(content, botName) {
  if (textContainsMemberName(content, botName)) return true;
  const normText = normalizeArabicText(content);
  const normName = normalizeArabicText(botName);
  if (!normText || normName.length < 2) return false;
  const escaped = normName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?:^|[\\s،.!؟@:\\-\\(\\)\\[\\]\\"'/])${escaped}(?:$|[\\s،.!؟:\\-\\(\\)\\[\\]\\"'/])`, 'i');
  return re.test(normText);
}

function findAddressedWelcomeBotSpeaker(content, roomId, s, mentionedUserId = null, replyTo = null) {
  const norm = normalizeArabicText(content);
  if (!norm) return null;
  const mainBotName = String(s.welcome_bot_name || 'النظام').trim();
  const targetMentionId = String(mentionedUserId || '').trim();
  const replySenderKey = String(replyTo?.senderKey || '').trim();
  const explicitBotRegex = /(?:^|\s|[،.!؟:?؛\-])(?:يا\s*بوت|يابوت|يا\s*مساعد|البوت|المساعد|بوت|@?النظام|@?bot|@?مساعد)(?=$|\s|[،,.!؟:?؛\-ـ])/i;
  const isExplicitBotMention = explicitBotRegex.test(String(content || '')) || explicitBotRegex.test(norm);

  if (s.welcome_bot_mode === 'virtual_members') {
    const vms = getActiveVirtualMembersForRooms();
    const sorted = vms.slice().sort((a, b) => (a.roomId === roomId ? -1 : b.roomId === roomId ? 1 : 0));
    if (replySenderKey.startsWith('virtual:')) {
      const byReplyVm = sorted.find((v) => v.key === replySenderKey);
      if (byReplyVm) return byReplyVm;
    }
    if (replySenderKey === 'system:welcomebot') {
      return sorted[0] || { key: 'system:welcomebot', name: mainBotName || 'النظام', avatarUrl: s.welcome_bot_avatar || '', role: 'vip', isVirtual: false };
    }
    if (targetMentionId.startsWith('virtual:')) {
      const byId = sorted.find((v) => v.key === targetMentionId);
      if (byId && textContainsNormalizedBotName(content, byId.name)) return byId;
    }
    for (const vm of sorted) {
      if (textContainsNormalizedBotName(content, vm.name)) return vm;
    }
    if (targetMentionId === 'system:welcomebot' || (mainBotName && textContainsNormalizedBotName(content, mainBotName)) || isExplicitBotMention) {
      const fallbackVm = sorted[0];
      return fallbackVm || { key: 'system:welcomebot', name: mainBotName || 'النظام', avatarUrl: s.welcome_bot_avatar || '', role: 'vip', isVirtual: false };
    }
    return null;
  }

  if (replySenderKey === 'system:welcomebot' || targetMentionId === 'system:welcomebot') {
    return { key: 'system:welcomebot', name: mainBotName || 'النظام', avatarUrl: s.welcome_bot_avatar || '', role: 'vip', isVirtual: false };
  }
  if (mainBotName && textContainsNormalizedBotName(content, mainBotName)) {
    return { key: 'system:welcomebot', name: mainBotName, avatarUrl: s.welcome_bot_avatar || '', role: 'vip', isVirtual: false };
  }
  if (isExplicitBotMention) {
    return { key: 'system:welcomebot', name: mainBotName || 'النظام', avatarUrl: s.welcome_bot_avatar || '', role: 'vip', isVirtual: false };
  }
  return null;
}

async function maybeHandleWelcomeBotMention(entry, roomId, content, { mentionedUserId = null, messageId = null, userTimeZone = 'UTC', replyTo = null } = {}) {
  try {
    if (!entry || !roomId || !content) return;
    if (String(entry.key || '').startsWith('system:') || String(entry.key || '').startsWith('virtual:')) return;
    const s = db.getSiteSettings();
    if (Number(s.welcome_bot_enabled ?? 1) === 0) return;

    const speaker = findAddressedWelcomeBotSpeaker(content, roomId, s, mentionedUserId, replyTo);
    if (!speaker) return;

    const now = Date.now();
    if (messageId) {
      const msgDedupKey = `${entry.key}:${messageId}`;
      if (recentHandledBotPromptKeys.has(msgDedupKey)) return;
      recentHandledBotPromptKeys.set(msgDedupKey, now);
      if (recentHandledBotPromptKeys.size > 1000) {
        const firstKey = recentHandledBotPromptKeys.keys().next().value;
        if (firstKey) recentHandledBotPromptKeys.delete(firstKey);
      }
    }

    // Enforce 2-second cooldown per user to prevent duplicate replies while allowing rapid questions
    const prevAt = welcomeBotCooldownByUser.get(entry.key) || 0;
    if (now - prevAt < 2000) return;
    welcomeBotCooldownByUser.set(entry.key, now);

    const room = db.getRoomById(roomId);
    const roomName = room?.name || 'الغرفة';
    const apiKey = sanitizeApiKeyValue(s.welcome_bot_gemini_key || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '');
    const mainBotName = String(s.welcome_bot_name || 'النظام').trim();
    const cleanQ = stripBotMentionFromQuestion(content, speaker.name, mainBotName);

    let reply = null;
    let shouldSaveMemory = false;
    if (!cleanQ) {
      reply = `أهلاً بك يا ${entry.name}! اكتب سؤالك أو دردش معي مباشرة وسأرد عليك فوراً 💬`;
    } else {
      const exactMath = tryEvalSimpleMathArabic(cleanQ);
      if (exactMath) {
        reply = `${exactMath} (يا ${entry.name})`;
        shouldSaveMemory = true;
      }
    }

    const roomHistory = getSmartBotRoomHistory(roomId);
    const timeCtx = resolveSafeUserTimeContext(userTimeZone);
    const effectiveLiveQuery = !reply
      ? buildContextualLiveQuery(cleanQ || content, roomHistory, entry.key, entry.name, replyTo)
      : '';
    const liveContext = !reply && effectiveLiveQuery
      ? await fetchLiveContextForBotQuestion({
          cleanQ: cleanQ || content,
          effectiveQuery: effectiveLiveQuery,
          timeCtx
        })
      : '';

    const promptCtx = {
      question: content,
      userName: entry.name,
      userKey: entry.key,
      roomName,
      speakerName: speaker.name,
      mainBotName,
      isVirtual: Boolean(speaker.isVirtual),
      userTimeZone: timeCtx.timeZone,
      roomHistory,
      liveContext,
      replyTo
    };

    if (!reply && apiKey) {
      let gemRes = null;
      try {
        gemRes = await callWelcomeBotGemini(apiKey, promptCtx);
      } catch (gemErr) {
        gemRes = { text: null, errorReason: gemErr?.message || 'Gemini error' };
        recordWelcomeBotGeminiStatus({ ok: false, model: GEMINI_PRIMARY_MODEL, provider: 'gemini', error: gemRes.errorReason });
      }
      if (gemRes?.text) {
        reply = gemRes.text;
        shouldSaveMemory = true;
      } else {
        const errDetail = String(gemRes?.errorReason || 'تعذر الاتصال بـ Google Gemini API');
        emitAdminSyncEvent('gemini_error', {
          error: errDetail,
          model: GEMINI_PRIMARY_MODEL,
          lastGeminiStatus: lastWelcomeBotGeminiStatus
        });
        reply = entry.role === 'site_owner'
          ? `⚠️ خطأ Google Gemini: ${errDetail}`
          : `عذراً يا ${entry.name}، ${mainBotName || 'النظام'} يواجه خطأ مؤقتاً مع Gemini الآن ⚙️`;
      }
    } else if (!reply) {
      const keylessRes = await callPollinationsKeylessAi(promptCtx);
      if (keylessRes?.text) {
        reply = keylessRes.text;
        shouldSaveMemory = true;
      } else {
        const errDetail = String(keylessRes?.errorReason || 'لم يتم حفظ مفتاح Gemini API وتعذر الاتصال بالبديل الحر');
        recordWelcomeBotGeminiStatus({ ok: false, model: 'keyless', provider: 'pollinations', error: errDetail });
        reply = entry.role === 'site_owner'
          ? `⚠️ لم يتم حفظ مفتاح Gemini API في لوحة التحكم (${errDetail})`
          : `عذراً يا ${entry.name}، تعذر الاتصال بمحرك الذكاء الاصطناعي حالياً — أعد المحاولة بعد لحظات 🌐`;
      }
    }

    if (shouldSaveMemory && reply) {
      const storedQuestion = effectiveLiveQuery && effectiveLiveQuery !== (cleanQ || content)
        ? `${cleanQ || content} (${effectiveLiveQuery})`
        : (cleanQ || content);
      pushSmartBotRoomMemory(roomId, entry.name, storedQuestion, reply, entry.key);
    }

    const stillOnline = [...onlinePresenceMap.values()].some((e) => e.roomId === roomId);
    if (!stillOnline) return;
    emitWelcomeBotMessage(roomId, reply, speaker, { isEntryWelcome: false });
  } catch (err) {
    console.error('[WelcomeBot Mention Handler Error]', err?.message || err);
  }
}

const VIRTUAL_MEMBER_CHAT_LINES = [
  'مساء النور على الجميع في الغرفة 🌹 كيف أموركم اليوم؟',
  'الأجواء اليوم رايقة جداً، حياكم الله جميعاً ☕✨',
  'منورين الغرفة يا أبطال، شاركونا سواليفكم الحلوة 💬',
  'صلوا على النبي محمد ﷺ — اللهم صل وسلم على نبينا محمد 🤍',
  'أهلاً باللي انضموا معنا الآن، القهوة جاهزة والغرفة منورة بكم 🌟',
  'مين صاحي معنا الآن ويسولف في الدردشة؟ 😄',
  'الكلمة الطيبة تجمع القلوب دائماً — أوقاتاً ممتعة للجميع 🌹'
];

function runVirtualMembersTick() {
  try {
    const s = db.getSiteSettings();
    if (Number(s.welcome_bot_enabled ?? 1) === 0 || s.welcome_bot_mode !== 'virtual_members') return;
    const vms = getActiveVirtualMembersForRooms();
    if (!vms.length) return;
    const now = Date.now();
    const rooms = db.getAllRooms();
    for (const r of rooms) {
      if (getRoomHumanCount(r.id) <= 0) continue;
      const lastAt = lastBotActivityByRoom.get(r.id) || 0;
      if (now - lastAt < 65000) continue;
      const roomVms = vms.filter((v) => v.roomId === r.id);
      if (!roomVms.length) continue;
      // Slight natural randomness so rooms don't all fire simultaneously
      if (Math.random() > 0.55) continue;
      const speaker = roomVms[Math.floor(Math.random() * roomVms.length)];
      const line = VIRTUAL_MEMBER_CHAT_LINES[Math.floor(Math.random() * VIRTUAL_MEMBER_CHAT_LINES.length)];
      emitWelcomeBotMessage(r.id, line, speaker);
    }
  } catch (err) {
    console.error('[VirtualMembersTick Error]', err?.message || err);
  }
}

function startVirtualMembersLoop() {
  if (virtualMembersLoopTimer) clearInterval(virtualMembersLoopTimer);
  virtualMembersLoopTimer = setInterval(runVirtualMembersTick, 65000);
  if (typeof virtualMembersLoopTimer.unref === 'function') virtualMembersLoopTimer.unref();
}

app.get('/api/owner/suite', requireOwner, (req, res) => {
  const section = String(req.query?.section || '').trim();
  const want = (s) => !section || section === s;
  const settings = db.getSiteSettings();
  const out = { section: section || 'all' };

  if (want('members_control') || want('audit_log')) {
    const liveSockets = [];
    const hiddenOnline = [];
    for (const e of onlinePresenceMap.values()) {
      const rm = e.roomId ? db.getRoomById(e.roomId) : null;
      const item = {
        clientId: e.key,
        key: e.key,
        userId: e.userId,
        isGuest: e.isGuest,
        name: e.name,
        role: e.role,
        roomId: e.roomId || '',
        roomName: rm ? rm.name : '',
        ipAddress: e.ipAddress || '',
        deviceId: e.deviceId || '',
        fingerprint: e.fingerprint || '',
        userAgent: e.userAgent || '',
        country: e.country || '',
        isStealth: isStealthEntry(e),
        isFrozen: Boolean(e.isFrozen || guestFrozenKeys.has(e.key)),
        isShadowMuted: Boolean(e.isShadowMuted || guestShadowMutedKeys.has(e.key)),
        isGhosted: Boolean(e.isGhosted)
      };
      liveSockets.push(item);
      if (item.isStealth || item.isGhosted || item.isShadowMuted) hiddenOnline.push(item);
    }
    out.liveSockets = liveSockets;
    out.hiddenOnline = hiddenOnline;
  }

  if (want('members_control')) {
    const byIp = new Map();
    const byDev = new Map();
    const byFp = new Map();
    const users = db.getAllRegisteredUsers().map((u) => {
      const mapped = {
        id: u.id,
        key: `user:${u.id}`,
        username: u.username,
        displayName: db.getEffectiveName(u),
        email: u.email,
        role: u.role,
        coins: Number(u.coins) || 0,
        lastIp: u.last_ip || '',
        lastDeviceId: u.last_device_id || '',
        lastFingerprint: u.last_fingerprint || '',
        lastUa: u.last_ua || '',
        country: u.country || '',
        nameHistory: Array.isArray(u.name_history) ? u.name_history.slice(-8) : [],
        isShadowMuted: Boolean(u.is_shadow_muted),
        isFrozen: Boolean(u.is_frozen),
        isGhosted: Boolean(u.is_ghosted),
        invitesCount: Number(u.invites_count) || 0,
        isSupremeOwner: db.isSupremeOwnerEmail(u.email)
      };
      if (mapped.lastIp && !['127.0.0.1', '::1', 'localhost'].includes(mapped.lastIp)) {
        const arr = byIp.get(mapped.lastIp) || [];
        arr.push(mapped);
        byIp.set(mapped.lastIp, arr);
      }
      if (mapped.lastDeviceId) {
        const arr = byDev.get(mapped.lastDeviceId) || [];
        arr.push(mapped);
        byDev.set(mapped.lastDeviceId, arr);
      }
      if (mapped.lastFingerprint) {
        const arr = byFp.get(mapped.lastFingerprint) || [];
        arr.push(mapped);
        byFp.set(mapped.lastFingerprint, arr);
      }
      return mapped;
    });
    const multiAccounts = [];
    for (const [ip, grp] of byIp.entries()) {
      if (grp.length >= 2) multiAccounts.push({ type: 'IP', fingerprint: ip, accounts: grp });
    }
    for (const [dev, grp] of byDev.entries()) {
      if (grp.length >= 2) multiAccounts.push({ type: 'Device', fingerprint: dev, accounts: grp });
    }
    for (const [fp, grp] of byFp.entries()) {
      if (grp.length >= 2) multiAccounts.push({ type: 'Fingerprint', fingerprint: fp, accounts: grp });
    }
    out.multiAccounts = multiAccounts;
    out.users = users;
  }

  if (want('bans_mutes')) {
    out.bans = db.getAllBans();
    out.bannedDevices = db.getAllBannedDevices();
    out.mutes = db.getAllActiveMutes();
    out.roomBans = db.getRoomBans();
  }

  if (want('audit_log')) {
    out.adminLogs = getVisibleAdminLogs(100);
    out.pmLinkAlerts = db.getPmLinkAlerts(60);
    out.violationLogs = db.getViolationLogs(120);
  }

  if (want('quiz_bot')) {
    const activeQuizRooms = [];
    for (const [rid, bot] of roomQuizBots.entries()) {
      if (bot.active) activeQuizRooms.push(rid);
    }
    out.activeQuizRooms = activeQuizRooms;
    out.quizSettings = {
      quiz_bot_enabled: settings.quiz_bot_enabled === 0 ? 0 : 1,
      quiz_bot_room_id: String(settings.quiz_bot_room_id || 'competitions'),
      quiz_interval_value: Number(settings.quiz_interval_value) || (settings.quiz_interval_unit === 'min' ? Math.max(1, Math.round((Number(settings.quiz_interval_sec) || 60) / 60)) : (Number(settings.quiz_interval_sec) || 25)),
      quiz_interval_unit: settings.quiz_interval_unit === 'min' ? 'min' : 'sec',
      quiz_interval_sec: Number(settings.quiz_interval_sec) || 25,
      quiz_hint_value: Number(settings.quiz_hint_value) || (settings.quiz_hint_unit === 'min' ? Math.max(1, Math.round((Number(settings.quiz_hint_sec) || 60) / 60)) : (Number(settings.quiz_hint_sec) || 12)),
      quiz_hint_unit: settings.quiz_hint_unit === 'min' ? 'min' : 'sec',
      quiz_hint_sec: Number(settings.quiz_hint_sec) || 12,
      quiz_reward_coins: Number(settings.quiz_reward_coins) || 100,
      quiz_msg_style: settings.quiz_msg_style || 'royal_gold',
      quiz_card_size: ['small', 'medium', 'large'].includes(String(settings.quiz_card_size || '')) ? String(settings.quiz_card_size) : 'medium',
      quiz_custom_questions: Array.isArray(settings.quiz_custom_questions) ? settings.quiz_custom_questions : [],
      builtinCount: QUIZ_BANK.length
    };
  }

  if (want('welcome_bot')) {
    out.welcomeBotSettings = {
      welcome_bot_enabled: settings.welcome_bot_enabled === 0 ? 0 : 1,
      welcome_bot_mode: settings.welcome_bot_mode === 'virtual_members' ? 'virtual_members' : 'assistant',
      welcome_bot_name: String(settings.welcome_bot_name || 'النظام'),
      welcome_bot_avatar: String(settings.welcome_bot_avatar || ''),
      welcome_bot_greeting: String(settings.welcome_bot_greeting || ''),
      welcome_bot_gemini_key: String(settings.welcome_bot_gemini_key || ''),
      welcome_bot_has_gemini_key: Boolean(String(settings.welcome_bot_gemini_key || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim()),
      welcome_bot_env_key_configured: Boolean(String(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim()),
      welcome_bot_color: String(settings.welcome_bot_color || 'royal_gold'),
      welcome_position: String(settings.welcome_position || 'chat'),
      welcome_text_color: String(settings.welcome_text_color || '#fef3c7'),
      welcome_bg_color: String(settings.welcome_bg_color || '#0f2342'),
      welcome_font_size: String(settings.welcome_font_size || 'medium'),
      welcome_border_style: String(settings.welcome_border_style || 'gold'),
      virtual_members_list: Array.isArray(settings.virtual_members_list) ? settings.virtual_members_list : [],
      lastGeminiStatus: lastWelcomeBotGeminiStatus
    };
  }

  if (!section || ['ranks_matrix', 'protection', 'room_typography', 'members_control', 'store_gifts'].includes(section)) {
    out.protections = {
      allow_guests: settings.allow_guests === 0 ? 0 : 1,
      allow_register: settings.allow_register === 0 ? 0 : 1,
      global_chat_mute: Number(settings.global_chat_mute) === 1 ? 1 : 0,
      pm_locked_all: Number(settings.pm_locked_all) === 1 ? 1 : 0,
      lock_guest_images: Number(settings.lock_guest_images) || 0,
      block_vpn: Number(settings.block_vpn) || 0,
      banned_words: Array.isArray(settings.banned_words) ? settings.banned_words : [],
      antiflood_enabled: settings.antiflood_enabled === 0 ? 0 : 1,
      antiflood_max_msgs: Number(settings.antiflood_max_msgs) || 6,
      antiflood_window_sec: Number(settings.antiflood_window_sec) || 10,
      antiflood_mute_mins: Number(settings.antiflood_mute_mins) || 5,
      banned_word_mute_mins: Number(settings.banned_word_mute_mins) || 60,
      online_boost: Number(settings.online_boost) || 0,
      lucky_box_enabled: settings.lucky_box_enabled === 0 ? 0 : 1,
      lucky_box_min: Number(settings.lucky_box_min) || 50,
      lucky_box_max: Number(settings.lucky_box_max) || 500,
      referral_bonus: Number(settings.referral_bonus) || 200,
      fx_owner_galaxy_identity: settings.fx_owner_galaxy_identity === 0 ? 0 : 1,
      fx_glass_bubbles: settings.fx_glass_bubbles === 0 ? 0 : 1,
      fx_mic_waves: settings.fx_mic_waves === 0 ? 0 : 1,
      fx_cinematic_entrance: settings.fx_cinematic_entrance === 0 ? 0 : 1,
      fx_typing_avatars: settings.fx_typing_avatars === 0 ? 0 : 1,
      fx_night_atmosphere: settings.fx_night_atmosphere || 'off',
      guest_can_chat: settings.guest_can_chat === 0 ? 0 : 1,
      max_msg_length_guest: Math.max(1, Math.min(10000, Math.floor(Number(settings.max_msg_length_guest) || 150))),
      max_msg_length_member: Math.max(1, Math.min(10000, Math.floor(Number(settings.max_msg_length_member) || 400))),
      min_rank_pm: settings.min_rank_pm || 'member',
      min_rank_chat_media: settings.min_rank_chat_media || 'member',
      min_rank_mic: settings.min_rank_mic || 'guest',
      min_rank_avatar: settings.min_rank_avatar || 'member',
      min_rank_cover: settings.min_rank_cover || 'member',
      min_rank_bg_effect: settings.min_rank_bg_effect || 'member',
      min_rank_music: settings.min_rank_music || 'member',
      min_rank_name_style: settings.min_rank_name_style || 'member',
      min_rank_msg_style: settings.min_rank_msg_style || 'member',
      feat_mics: settings.feat_mics === 0 ? 0 : 1,
      feat_pm: settings.feat_pm === 0 ? 0 : 1,
      feat_store: settings.feat_store === 0 ? 0 : 1,
      feat_gifts: settings.feat_gifts === 0 ? 0 : 1,
      feat_youtube: settings.feat_youtube === 0 ? 0 : 1,
      feat_wall: settings.feat_wall === 0 ? 0 : 1,
      feat_profile_likes: settings.feat_profile_likes === 0 ? 0 : 1,
      feat_profile_rating: settings.feat_profile_rating === 0 ? 0 : 1,
      feat_profile_music: settings.feat_profile_music === 0 ? 0 : 1,
      feat_profile_friends: settings.feat_profile_friends === 0 ? 0 : 1,
      feat_profile_gifts: settings.feat_profile_gifts === 0 ? 0 : 1,
      feat_profile_relations: settings.feat_profile_relations === 0 ? 0 : 1,
      feat_profile_wall: settings.feat_profile_wall === 0 ? 0 : 1,
      feat_profile_visit_notif: settings.feat_profile_visit_notif === 0 ? 0 : 1,
      radio_stations: getActiveRadioStations(),
      custom_drawer_sections: Array.isArray(settings.custom_drawer_sections) ? settings.custom_drawer_sections : [],
      custom_profile_fields: Array.isArray(settings.custom_profile_fields) ? settings.custom_profile_fields : [],
      royal_member_ruby_multiplier: Number(settings.royal_member_ruby_multiplier) || 1.2,
      vip_ruby_multiplier: Number(settings.vip_ruby_multiplier) || 1.5,
      premium_ruby_multiplier: Number(settings.premium_ruby_multiplier) || 2,
      rank_price_royal_member: Number(settings.rank_price_royal_member ?? 300),
      rank_price_royal_vip: Number(settings.rank_price_royal_vip ?? 800),
      rank_price_premium: Number(settings.rank_price_premium ?? 1500),
      frame_price_overrides: settings.frame_price_overrides || {}
    };
  }

  if (want('sounds_manager')) {
    out.soundEffects = settings.sound_effects || {};
    out.soundDefaultVolume = Number(settings.sound_default_volume ?? 8);
  }
  if (want('staff_activity')) out.staffActivity = db.getStaffActivityReport(onlinePresenceMap);
  if (want('scheduled_messages')) out.scheduledMessages = db.getScheduledMessages();
  if (want('owner_tools')) out.storageStatus = db.getStorageStatus();
  if (!section || want('ranks_matrix') || want('store_gifts')) out.framesCatalog = getEffectiveFramesCatalog();
  if (!section || want('ranks_matrix') || want('members_control') || want('store_gifts')) out.ranks = db.getAllRanks();
  if (!section || want('ads_manager')) out.adUnits = Array.isArray(settings.ad_units) ? settings.ad_units : [];

  return res.json(out);
});

app.get('/api/owner/staff-activity', requireOwner, (_req, res) => {
  for (const entry of onlinePresenceMap.values()) {
    flushEntryStaffPresence(entry, Date.now());
  }
  return res.json({
    ok: true,
    staffActivity: db.getStaffActivityReport(onlinePresenceMap)
  });
});

app.get('/api/owner/scheduled-messages', requireOwner, (_req, res) => {
  return res.json({
    ok: true,
    items: db.getScheduledMessages()
  });
});

app.post('/api/owner/scheduled-messages', requireOwner, async (req, res) => {
  try {
    const actor = req.authUser;
    const result = await db.upsertScheduledMessage(req.body || {}, actor);
    if (result?.error || !result?.item) {
      return res.status(400).json({ error: result?.error || 'تعذر حفظ الرسالة المجدولة.' });
    }
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'إضافة رسالة مجدولة',
      targetKey: result.item.targetRoomId,
      details: `${result.item.title || result.item.content.slice(0, 50)} (كل ${result.item.intervalMinutes} د)`
    });
    flushWritesNonBlocking(900);
    emitAdminSyncEvent('scheduled_messages_updated');
    return res.json({ ok: true, item: result.item, items: db.getScheduledMessages() });
  } catch (err) {
    console.error('[POST /api/owner/scheduled-messages error]', err?.message || err);
    return res.status(500).json({ error: err?.message || 'تعذر إضافة الرسالة المجدولة حالياً.' });
  }
});

app.put('/api/owner/scheduled-messages/:id', requireOwner, async (req, res) => {
  try {
    const actor = req.authUser;
    const id = String(req.params.id || '').trim();
    if (!id) return res.status(400).json({ error: 'معرف الرسالة المجدولة مفقود.' });
    const existing = db.getScheduledMessageById(id);
    if (!existing) return res.status(404).json({ error: 'الرسالة المجدولة غير موجودة.' });

    if (req.body && req.body.toggleOnly === true) {
      const toggled = await db.toggleScheduledMessage(id, req.body.isActive !== undefined ? Boolean(req.body.isActive) : !existing.isActive);
      if (toggled?.error || !toggled?.item) {
        return res.status(400).json({ error: toggled?.error || 'تعذر تحديث حالة الرسالة المجدولة.' });
      }
      db.addAdminLog({
        actorKey: actor.key,
        actorName: actor.name,
        actorRole: actor.role,
        action: toggled.item.isActive ? 'تشغيل رسالة مجدولة' : 'إيقاف رسالة مجدولة مؤقتاً',
        targetKey: id,
        details: toggled.item.title || toggled.item.content.slice(0, 50)
      });
      flushWritesNonBlocking(900);
      emitAdminSyncEvent('scheduled_messages_updated');
      return res.json({ ok: true, item: toggled.item, items: db.getScheduledMessages() });
    }

    const result = await db.upsertScheduledMessage({ ...(req.body || {}), id }, actor);
    if (result?.error || !result?.item) {
      return res.status(400).json({ error: result?.error || 'تعذر تعديل الرسالة المجدولة.' });
    }
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تعديل رسالة مجدولة',
      targetKey: id,
      details: `${result.item.title || result.item.content.slice(0, 50)} (كل ${result.item.intervalMinutes} د)`
    });
    flushWritesNonBlocking(900);
    emitAdminSyncEvent('scheduled_messages_updated');
    return res.json({ ok: true, item: result.item, items: db.getScheduledMessages() });
  } catch (err) {
    console.error('[PUT /api/owner/scheduled-messages error]', err?.message || err);
    return res.status(500).json({ error: err?.message || 'تعذر تعديل الرسالة المجدولة حالياً.' });
  }
});

app.delete('/api/owner/scheduled-messages/:id', requireOwner, async (req, res) => {
  try {
    const actor = req.authUser;
    const id = String(req.params.id || '').trim();
    const result = await db.deleteScheduledMessage(id);
    if (result?.error) return res.status(404).json({ error: result.error });
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'حذف رسالة مجدولة',
      targetKey: id
    });
    flushWritesNonBlocking(900);
    emitAdminSyncEvent('scheduled_messages_updated');
    return res.json({ ok: true, items: db.getScheduledMessages() });
  } catch (err) {
    console.error('[DELETE /api/owner/scheduled-messages error]', err?.message || err);
    return res.status(500).json({ error: err?.message || 'تعذر حذف الرسالة المجدولة حالياً.' });
  }
});

app.put('/api/owner/ads', requireAdsAccess, async (req, res) => {
  const incoming = Array.isArray(req.body?.adUnits)
    ? req.body.adUnits
    : Array.isArray(req.body?.ad_units)
      ? req.body.ad_units
      : [];
  db.updateSiteSettings({ ad_units: incoming });
  const pub = db.getPublicSiteSettings();
  if (io) io.emit('settings', toLightSettingsCopy(pub));
  db.addAdminLog({
    actorKey: req.authUser.key,
    actorName: req.authUser.name,
    actorRole: req.authUser.role,
    action: 'تحديث وحدات الإعلانات',
    details: `${incoming.length} إعلان`
  });
  await db.flushWrites();
  return res.json({
    ok: true,
    adUnits: Array.isArray(pub.ad_units) ? pub.ad_units : [],
    settings: pub
  });
});

async function handleBotAdminAction(actor, body, { isOwner = false } = {}) {
  const {
    action,
    roomId,
    enabled,
    rewardCoins,
    intervalValue,
    intervalUnit,
    intervalSec,
    hintValue,
    hintUnit,
    hintSec,
    msgStyle,
    cardSize,
    startNow,
    category,
    q,
    answers,
    displayAnswer,
    questionId
  } = body || {};

  const applyQuizTimingPatch = (patch) => {
    const curS = db.getSiteSettings();
    const resolvedUnit = intervalUnit === 'min' ? 'min' : (intervalUnit === 'sec' ? 'sec' : undefined);
    if (resolvedUnit !== undefined) patch.quiz_interval_unit = resolvedUnit;
    const effUnit = resolvedUnit || (curS.quiz_interval_unit === 'min' ? 'min' : 'sec');
    if (intervalValue !== undefined) {
      const v = Math.max(effUnit === 'min' ? 1 : 5, Math.min(effUnit === 'min' ? 60 : 3600, Math.round(Number(intervalValue) || (effUnit === 'min' ? 1 : 25))));
      patch.quiz_interval_value = v;
      patch.quiz_interval_sec = effUnit === 'min' ? v * 60 : v;
    } else if (intervalSec !== undefined) {
      const sec = Math.max(5, Math.min(3600, Math.round(Number(intervalSec) || 25)));
      patch.quiz_interval_sec = sec;
      patch.quiz_interval_value = effUnit === 'min' ? Math.max(1, Math.min(60, Math.round(sec / 60))) : sec;
    }

    const resolvedHintUnit = hintUnit === 'min' ? 'min' : (hintUnit === 'sec' ? 'sec' : undefined);
    if (resolvedHintUnit !== undefined) patch.quiz_hint_unit = resolvedHintUnit;
    const effHintUnit = resolvedHintUnit || (curS.quiz_hint_unit === 'min' ? 'min' : 'sec');
    if (hintValue !== undefined) {
      const hv = Math.max(effHintUnit === 'min' ? 1 : 3, Math.min(effHintUnit === 'min' ? 30 : 1800, Math.round(Number(hintValue) || (effHintUnit === 'min' ? 1 : 12))));
      patch.quiz_hint_value = hv;
      patch.quiz_hint_sec = effHintUnit === 'min' ? hv * 60 : hv;
    } else if (hintSec !== undefined) {
      const hSec = Math.max(3, Math.min(1800, Math.round(Number(hintSec) || 12)));
      patch.quiz_hint_sec = hSec;
      patch.quiz_hint_value = effHintUnit === 'min' ? Math.max(1, Math.min(30, Math.round(hSec / 60))) : hSec;
    }

    if (rewardCoins !== undefined) patch.quiz_reward_coins = Math.max(10, Math.min(5000, Number(rewardCoins) || 100));
    if (msgStyle !== undefined) patch.quiz_msg_style = msgStyle;
    if (cardSize !== undefined && ['small', 'medium', 'large'].includes(String(cardSize))) {
      patch.quiz_card_size = String(cardSize);
    }
  };

  if (action === 'quiz_save_and_move' || action === 'quiz_bot') {
    const targetRoomId = String(roomId || db.getSiteSettings().quiz_bot_room_id || 'competitions').trim();
    const targetRoomObj = db.getRoomById(targetRoomId);
    if (!targetRoomObj) return { status: 404, error: 'الغرفة غير موجودة.' };
    const isExplicitMove = action === 'quiz_save_and_move';
    const effectiveEnabled = isExplicitMove ? true : Boolean(enabled);
    const patch = {};
    applyQuizTimingPatch(patch);
    if (effectiveEnabled) {
      patch.quiz_bot_enabled = 1;
      patch.quiz_bot_room_id = targetRoomId;
    }
    if (Object.keys(patch).length > 0) {
      db.updateSiteSettings(patch);
      if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
    }

    if (!effectiveEnabled) {
      const roomsToStop = new Set([...roomQuizBots.keys(), targetRoomId]);
      for (const rid of roomsToStop) {
        if (roomQuizBots.has(rid)) {
          stopQuizBotInRoom(rid, rid !== targetRoomId);
        } else {
          emitQuizBotState(rid);
        }
      }
      db.updateSiteSettings({ quiz_bot_enabled: 0 });
      if (io) io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings()));
      db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'إيقاف بوت المسابقات', targetKey: targetRoomId });
      await db.flushWrites();
      return {
        status: 200,
        data: {
          ok: true,
          active: false,
          settings: db.getPublicSiteSettings(),
          activeQuizRooms: [...roomQuizBots.entries()].filter(([, b]) => b.active).map(([rid]) => rid)
        }
      };
    }

    // Cancel and clear ALL prior timers, intervals, and rounds across every room before moving
    for (const oldRid of [...roomQuizBots.keys()]) {
      const oldBot = roomQuizBots.get(oldRid);
      clearQuizBotTimers(oldBot);
      stopQuizBotInRoom(oldRid, true, { skipGlobalToggle: true });
    }
    stopQuizBotWatchdog();
    for (const rm of db.getAllRooms()) {
      if (rm && rm.id !== targetRoomId && rm.quiz_bot_active) {
        const updatedRm = db.updateRoom(rm.id, { quiz_bot_active: false, quiz_hint_sent: false });
        if (io && updatedRm) io.to(rm.id).emit('room_updated', toLightRoomCopy(db.sanitizeRoomForPublic(updatedRm)));
      }
    }

    const reward = rewardCoins !== undefined
      ? Math.max(10, Math.min(5000, Number(rewardCoins) || 100))
      : (Number(db.getSiteSettings().quiz_reward_coins) || 100);
    startQuizBotInRoom(targetRoomId, reward, { exclusive: true, forceRestart: true, skipSettingsWrite: true });
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: isExplicitMove ? 'حفظ ونقل بوت المسابقات' : 'تشغيل ونقل بوت المسابقات',
      targetKey: targetRoomId,
      details: `الغرفة: ${targetRoomObj.name}`
    });
    await db.flushWrites();
    return {
      status: 200,
      data: {
        ok: true,
        active: true,
        movedToRoomId: targetRoomId,
        movedToRoomName: targetRoomObj.name,
        settings: db.getPublicSiteSettings(),
        activeQuizRooms: [...roomQuizBots.entries()].filter(([, b]) => b.active).map(([rid]) => rid)
      }
    };
  }

  if (action === 'quiz_save_settings') {
    const patch = {};
    applyQuizTimingPatch(patch);
    if (enabled !== undefined) patch.quiz_bot_enabled = enabled ? 1 : 0;
    const requestedRoomId = roomId && db.getRoomById(String(roomId).trim()) ? String(roomId).trim() : '';
    if (requestedRoomId && !body?.liveVisualOnly && enabled !== false) {
      patch.quiz_bot_room_id = requestedRoomId;
    }

    const updated = db.updateSiteSettings(patch);
    if (body?.liveVisualOnly) {
      for (const rid of [...roomQuizBots.keys()]) {
        emitQuizBotState(rid);
      }
    } else {
      reconcileQuizBotWithSettings(updated, { forceStartIfIdle: Boolean(startNow || enabled === true) });
    }

    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    const durLabel = formatQuizDurationLabel(updated.quiz_interval_sec, updated.quiz_interval_unit);
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: startNow ? 'حفظ وتطبيق توقيت بوت المسابقات' : 'تحديث إعدادات بوت المسابقات',
      details: `${durLabel} / ${updated.quiz_reward_coins} روبي (${updated.quiz_card_size || 'medium'})`
    });
    await db.flushWrites();
    const activeQuizRooms = [...roomQuizBots.entries()].filter(([, b]) => b.active).map(([rid]) => rid);
    return {
      status: 200,
      data: {
        ok: true,
        active: activeQuizRooms.length > 0,
        settings: pubSettings,
        activeQuizRooms
      }
    };
  }

  if (action === 'quiz_add_question') {
    const cleanQ = String(q || '').trim().slice(0, 240);
    const ansList = Array.isArray(answers)
      ? answers.map((s) => String(s || '').trim()).filter(Boolean)
      : String(answers || displayAnswer || '').split(/[,،|]/).map((s) => s.trim()).filter(Boolean);
    const cleanDisp = String(displayAnswer || ansList[0] || '').trim().slice(0, 80);
    if (!cleanQ || !cleanDisp) return { status: 400, error: 'يرجى كتابة نص السؤال والإجابة الصحيحة.' };
    const existing = Array.isArray(db.getSiteSettings().quiz_custom_questions) ? [...db.getSiteSettings().quiz_custom_questions] : [];
    const newItem = {
      id: `cq_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      category: String(category || 'مخصصة').trim().slice(0, 30) || 'مخصصة',
      q: cleanQ,
      displayAnswer: cleanDisp,
      a: ansList.length ? ansList : [cleanDisp]
    };
    const updated = db.updateSiteSettings({ quiz_custom_questions: [newItem, ...existing] });
    for (const [, bot] of roomQuizBots.entries()) {
      if (bot && bot.active) syncQuizBotQuestionQueue(bot, getEffectiveQuizBank());
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'إضافة سؤال لبنك المسابقات', details: cleanQ.slice(0, 60) });
    await db.flushWrites();
    return { status: 200, data: { ok: true, question: newItem, questions: updated.quiz_custom_questions } };
  }

  if (action === 'quiz_update_question') {
    const curList = Array.isArray(db.getSiteSettings().quiz_custom_questions) ? [...db.getSiteSettings().quiz_custom_questions] : [];
    const idx = curList.findIndex((item) => item.id === String(questionId || ''));
    if (idx === -1) return { status: 404, error: 'السؤال غير موجود.' };
    const cleanQ = String(q || curList[idx].q).trim().slice(0, 240);
    const ansList = Array.isArray(answers)
      ? answers.map((s) => String(s || '').trim()).filter(Boolean)
      : String(answers || displayAnswer || curList[idx].displayAnswer).split(/[,،|]/).map((s) => s.trim()).filter(Boolean);
    const cleanDisp = String(displayAnswer || ansList[0] || curList[idx].displayAnswer).trim().slice(0, 80);
    curList[idx] = {
      ...curList[idx],
      category: String(category || curList[idx].category || 'مخصصة').trim().slice(0, 30),
      q: cleanQ,
      displayAnswer: cleanDisp,
      a: ansList.length ? ansList : [cleanDisp]
    };
    const updated = db.updateSiteSettings({ quiz_custom_questions: curList });
    for (const [, bot] of roomQuizBots.entries()) {
      if (bot && bot.active) syncQuizBotQuestionQueue(bot, getEffectiveQuizBank());
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'تعديل سؤال في المسابقات', details: cleanQ.slice(0, 60) });
    await db.flushWrites();
    return { status: 200, data: { ok: true, questions: updated.quiz_custom_questions } };
  }

  if (action === 'quiz_delete_question') {
    const curList = Array.isArray(db.getSiteSettings().quiz_custom_questions) ? [...db.getSiteSettings().quiz_custom_questions] : [];
    const nextList = curList.filter((item) => item.id !== String(questionId || ''));
    const updated = db.updateSiteSettings({ quiz_custom_questions: nextList });
    for (const [, bot] of roomQuizBots.entries()) {
      if (bot && bot.active) syncQuizBotQuestionQueue(bot, getEffectiveQuizBank());
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'حذف سؤال من المسابقات', details: String(questionId || '') });
    await db.flushWrites();
    return { status: 200, data: { ok: true, questions: updated.quiz_custom_questions } };
  }

  if (action === 'welcome_bot_save') {
    const patch = {};
    if (body.welcome_bot_enabled !== undefined) patch.welcome_bot_enabled = body.welcome_bot_enabled ? 1 : 0;
    if (body.welcome_bot_mode !== undefined) {
      patch.welcome_bot_mode = body.welcome_bot_mode === 'virtual_members' ? 'virtual_members' : 'assistant';
    }
    if (body.welcome_bot_name !== undefined) patch.welcome_bot_name = String(body.welcome_bot_name || '');
    if (body.welcome_bot_avatar !== undefined) patch.welcome_bot_avatar = String(body.welcome_bot_avatar || '');
    if (body.welcome_bot_greeting !== undefined) patch.welcome_bot_greeting = String(body.welcome_bot_greeting || '');
    if (isOwner && body.welcome_bot_gemini_key !== undefined) {
      const nextKey = sanitizeApiKeyValue(body.welcome_bot_gemini_key);
      if (nextKey !== sanitizeApiKeyValue(db.getSiteSettings().welcome_bot_gemini_key)) {
        lastWelcomeBotGeminiStatus = { ok: null, model: '', provider: '', at: null, error: '' };
      }
      patch.welcome_bot_gemini_key = nextKey;
    }
    if (body.welcome_bot_color !== undefined) patch.welcome_bot_color = String(body.welcome_bot_color || 'royal_gold');
    if (isOwner && body.welcome_position !== undefined) patch.welcome_position = String(body.welcome_position || 'chat');
    if (isOwner && body.welcome_text_color !== undefined) patch.welcome_text_color = String(body.welcome_text_color || '#fef3c7');
    if (isOwner && body.welcome_bg_color !== undefined) patch.welcome_bg_color = String(body.welcome_bg_color || '#0f2342');
    if (isOwner && body.welcome_font_size !== undefined) patch.welcome_font_size = String(body.welcome_font_size || 'medium');
    if (isOwner && body.welcome_border_style !== undefined) patch.welcome_border_style = String(body.welcome_border_style || 'gold');
    if (Array.isArray(body.virtual_members_list)) {
      patch.virtual_members_list = body.virtual_members_list
        .slice(0, 25)
        .map((vm, idx) => {
          const cleanName = db.sanitizePlainText(String(vm?.name || '').trim(), 36);
          if (!cleanName) return null;
          const cleanRole = String(vm?.role || 'member').trim() || 'member';
          const cleanAvatar = String(vm?.avatarUrl || vm?.avatar_url || '').trim().slice(0, 500);
          const cleanId = String(vm?.id || `vm_${Date.now().toString(36)}_${idx}`).trim().slice(0, 48);
          return {
            id: cleanId,
            name: cleanName,
            role: cleanRole,
            avatarUrl: cleanAvatar
          };
        })
        .filter(Boolean);
    }

    const fullUpdated = db.updateSiteSettings(patch);
    const pubSettings = toLightSettingsCopy(db.getPublicSiteSettings());
    if (io) io.emit('settings', pubSettings);
    startVirtualMembersLoop();
    broadcastRoomsList();
    if (io && fullUpdated.welcome_bot_mode === 'virtual_members') {
      for (const rm of db.getAllRooms()) {
        if (rm?.id) {
          broadcastRoomUsers(rm.id);
        }
      }
    }
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تحديث إعدادات بوت النظام',
      details: `الوضع: ${fullUpdated.welcome_bot_mode === 'virtual_members' ? 'أعضاء افتراضيين' : 'بوت النظام الذكي'} • الاسم: ${fullUpdated.welcome_bot_name || 'النظام'} • الأعضاء: ${(fullUpdated.virtual_members_list || []).length} • اللون: ${fullUpdated.welcome_bot_color}`
    });
    await db.flushWrites();
    return {
      status: 200,
      data: {
        ok: true,
        settings: pubSettings,
        virtual_members_list: Array.isArray(fullUpdated.virtual_members_list) ? fullUpdated.virtual_members_list : []
      }
    };
  }

  if (action === 'welcome_bot_test_gemini') {
    if (!isOwner) return { status: 403, error: 'اختبار مفتاح Gemini مخصص لصاحب الموقع (المستوى 15) فقط.' };
    const curSettings = db.getSiteSettings();
    const candidateKey = sanitizeApiKeyValue(
      body.welcome_bot_gemini_key !== undefined && String(body.welcome_bot_gemini_key || '').trim()
        ? body.welcome_bot_gemini_key
        : (curSettings.welcome_bot_gemini_key || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '')
    );
    if (!candidateKey) {
      const noKeyErr = 'لا يوجد مفتاح Gemini API محفوظ أو مُدخل للاختبار.';
      recordWelcomeBotGeminiStatus({ ok: false, model: GEMINI_PRIMARY_MODEL, provider: 'gemini', error: noKeyErr });
      return {
        status: 200,
        data: { ok: false, model: GEMINI_PRIMARY_MODEL, error: noKeyErr, lastGeminiStatus: lastWelcomeBotGeminiStatus }
      };
    }
    const testRes = await callWelcomeBotGeminiDirect(
      candidateKey,
      'أنت مساعد دردشة عربي ودود ومختصر جداً.',
      'رد بجملة عربية ترحيبية لطيفة من سطر واحد تؤكد أن الاتصال يعمل بنجاح.',
      { useSearchTool: false }
    );
    if (testRes?.text) {
      return {
        status: 200,
        data: {
          ok: true,
          model: testRes.model || GEMINI_PRIMARY_MODEL,
          reply: testRes.text,
          lastGeminiStatus: lastWelcomeBotGeminiStatus
        }
      };
    }
    const errMsg = String(testRes?.errorReason || `فشل الاتصال بنماذج ${GEMINI_PRIMARY_MODEL} / ${GEMINI_FALLBACK_MODELS.join(' و ')}`);
    return {
      status: 200,
      data: {
        ok: false,
        model: GEMINI_PRIMARY_MODEL,
        error: errMsg,
        lastGeminiStatus: lastWelcomeBotGeminiStatus
      }
    };
  }

  return null;
}

app.post('/api/admin/bot/action', requireBotAccess, async (req, res) => {
  const isOwner = req.authUser.role === 'site_owner';
  const result = await handleBotAdminAction(req.authUser, req.body || {}, { isOwner });
  if (!result) return res.status(400).json({ error: 'إجراء البوت غير صالح.' });
  if (result.error) return res.status(result.status || 400).json({ error: result.error });
  const botRoomId = String(result.data?.movedToRoomId || req.body?.roomId || req.body?.room_id || '').trim();
  notifyOwnerAdminAction({
    actor: req.authUser,
    kind: 'room',
    actionLabel: `إدارة البوت (${String(req.body?.action || 'تحديث إعدادات')})`,
    roomName: result.data?.movedToRoomName || '',
    roomId: botRoomId
  });
  return res.json(result.data);
});

const GLOBAL_BROADCAST_RAM_TTL_MS = 120000;
let latestGlobalBroadcastInRam = null;

function getActiveGlobalBroadcastFromRam(nowMs = Date.now()) {
  const bc = latestGlobalBroadcastInRam;
  if (!bc || !bc.id || !bc.content) return null;
  const ts = Number(bc.ts) || 0;
  if (ts <= 0 || nowMs - ts > GLOBAL_BROADCAST_RAM_TTL_MS) return null;
  return bc;
}

function dispatchGlobalAdminBroadcast(actor, { title, content, cardStyle, textColor, fontFamily } = {}) {
  const clean = String(content || '').trim().slice(0, 500);
  if (!clean) return { ok: false, status: 400, error: 'أدخل نص الإعلان العام.' };
  const cleanTitle = String(title || '📢 إعلان إداري').trim().slice(0, 80) || '📢 إعلان إداري';
  const rawStyle = String(cardStyle || 'classic_corner').trim();
  const cleanCardStyle = 'classic_corner';
  const rawFont = String(fontFamily || '').trim().slice(0, 60);
  const cleanFontFamily = /^[a-zA-Z0-9\s,'_-]+$/.test(rawFont) ? rawFont : 'inherit';
  const rawColor = String(textColor || '').trim();
  const cleanTextColor = /^#[0-9a-fA-F]{3,8}$/.test(rawColor) ? rawColor : '';
  const nowTs = Date.now();
  const broadcastId = `bc_${nowTs}_${crypto.randomBytes(4).toString('hex')}`;
  const lightActorAvatar = String(toLightUserCopy(actor)?.avatarUrl || actor?.avatarUrl || '').trim();
  // Unified payload template for owner & all admins — rendered identically in the top-right floating card only.
  const broadcastObj = {
    id: broadcastId,
    title: cleanTitle,
    content: clean,
    byName: String(actor?.name || 'الإدارة العليا').trim() || 'الإدارة العليا',
    byKey: String(actor?.key || '').trim(),
    avatarUrl: isDataImageUrl(lightActorAvatar) ? '' : lightActorAvatar,
    textColor: cleanTextColor,
    fontFamily: cleanFontFamily,
    cardStyle: cleanCardStyle,
    sourceStyle: rawStyle,
    unifiedCard: true,
    broadcastOnly: true,
    ts: nowTs
  };
  // Store active broadcast in server RAM (db.updateSiteSettings strips unknown keys) so zero DB/Firebase overhead occurs.
  latestGlobalBroadcastInRam = broadcastObj;
  const pubSettings = db.getPublicSiteSettings();
  if (io) {
    io.emit('global_broadcast', broadcastObj);
    io.emit('settings', { ...toLightSettingsCopy(pubSettings), last_global_broadcast: broadcastObj });
  }
  // Global admin announcements display ONLY in the floating top-right card, never as normal chat messages.
  db.addAdminLog({
    actorKey: actor?.key || '',
    actorName: actor?.name || 'الإدارة العليا',
    actorRole: actor?.role || '',
    action: 'إعلان عام لكل الغرف',
    details: `${cleanTitle}: ${clean.slice(0, 60)}`
  });
  notifyOwnerAdminAction({
    actor,
    kind: 'room',
    actionLabel: `إعلان إداري عام: ${clean.slice(0, 60)}`,
    roomName: 'جميع الغرف',
    roomId: 'all'
  });
  return { ok: true, broadcast: broadcastObj };
}

app.post('/api/admin/broadcast', requireAuth, async (req, res) => {
  const actor = req.authUser;
  const isAuthorized =
    actor &&
    !actor.isGuest &&
    (actor.role === 'site_owner' || db.isSupremeOwnerEmail(actor.email) || isOwnerEntryOrEmail(actor) || canDo(actor.role, 'access_panel'));
  if (!isAuthorized) {
    return res.status(403).json({ error: 'ليست لديك صلاحية إرسال إعلان إداري.' });
  }
  const result = dispatchGlobalAdminBroadcast(actor, req.body || {});
  if (!result.ok) {
    return res.status(result.status || 400).json({ error: result.error });
  }
  await db.flushWrites();
  return res.json({ ok: true, broadcastOnly: true, broadcast: result.broadcast });
});

app.post('/api/owner/action', requireOwner, async (req, res) => {
  const { action, targetKey, targetUserId, rubyDelta, activityDelta, roomId, toRoomId, enabled, message, content, title, asMode, targetUserKey, amountPerUser, ipAddress, deviceId, reason, protections, rolePermissions, roleCeilings } = req.body || {};
  const actor = req.authUser;
  const botResult = await handleBotAdminAction(actor, req.body || {}, { isOwner: true });
  if (botResult) {
    if (botResult.error) return res.status(botResult.status || 400).json({ error: botResult.error });
    return res.json(botResult.data);
  }

  if (action === 'manage_ruby') {
    const rawId = targetUserId || (String(targetKey || '').startsWith('user:') ? String(targetKey).replace('user:', '') : '');
    let uid = Number(rawId);
    if ((!uid || Number.isNaN(uid)) && typeof db.findActiveUserByNameOrId === 'function') {
      const resolved = db.findActiveUserByNameOrId(rawId || req.body?.targetName || req.body?.username || '');
      if (resolved?.id) uid = Number(resolved.id);
    }
    if (!uid) return res.status(400).json({ error: 'يرجى تحديد عضو مسجل.' });
    const rDelta = Number(rubyDelta) || 0;
    const aDelta = Number(activityDelta) || 0;
    if (rDelta === 0 && aDelta === 0) {
      return res.status(400).json({ error: 'يرجى إدخال كمية روبي أو نقاط تفاعل.' });
    }
    const updated = db.adjustUserRubyAndActivity(uid, { rubyDelta: rDelta, activityDelta: aDelta });
    if (!updated) return res.status(404).json({ error: 'العضو غير موجود.' });
    const promo = aDelta > 0 ? db.checkAndApplyAutoPromotion(uid) : null;
    syncUserPresence(uid);
    const finalUser = promo?.user || updated;
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: rDelta >= 0 ? 'إضافة روبي/نقاط' : 'خصم روبي/نقاط',
      targetKey: `user:${uid}`,
      targetName: db.getEffectiveName(finalUser),
      details: `روبي: ${rDelta >= 0 ? `+${rDelta}` : rDelta} • تفاعل: ${aDelta >= 0 ? `+${aDelta}` : aDelta}`
    });
    await db.flushWrites();
    emitAdminSyncEvent('coins_updated', { userId: uid, coins: Number(finalUser.coins) || 0, activityPoints: Number(finalUser.activity_points) || 0 });
    return res.json({ ok: true, user: mapUserRow(finalUser) });
  }

  if (action === 'shadow_mute') {
    if (!targetKey || db.isProtectedSupremeOwnerKey(targetKey)) {
      return res.status(403).json({ error: 'لا يمكن تطبيق الكتم الصامت على هذا الحساب.' });
    }
    if (String(targetKey).startsWith('user:')) {
      const uid = Number(String(targetKey).replace('user:', ''));
      const r = db.setUserShadowMuted(uid, Boolean(enabled));
      if (r?.error) return res.status(400).json({ error: r.error });
      syncUserPresence(uid);
    } else {
      if (enabled) guestShadowMutedKeys.add(targetKey);
      else guestShadowMutedKeys.delete(targetKey);
      const liveEntry = onlinePresenceMap.get(targetKey);
      if (liveEntry) {
        liveEntry.isShadowMuted = Boolean(enabled);
        db.syncOnlinePresenceDoc(buildPublicPresenceDoc(liveEntry));
      }
      db.patchUserStateDoc(targetKey, { isShadowMuted: Boolean(enabled) });
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: enabled ? 'كتم صامت' : 'إلغاء كتم صامت', targetKey, targetName: targetKey });
    notifyOwnerAdminAction({
      actor,
      kind: 'penalty',
      actionLabel: enabled ? 'كتم صامت' : 'إلغاء كتم صامت',
      targetKey
    });
    await db.flushWrites();
    return res.json({ ok: true });
  }

  if (action === 'freeze_user') {
    if (!targetKey || db.isProtectedSupremeOwnerKey(targetKey)) {
      return res.status(403).json({ error: 'لا يمكن تجميد هذا الحساب.' });
    }
    if (String(targetKey).startsWith('user:')) {
      const uid = Number(String(targetKey).replace('user:', ''));
      const r = db.setUserFrozen(uid, Boolean(enabled));
      if (r?.error) return res.status(400).json({ error: r.error });
      syncUserPresence(uid);
    } else {
      if (enabled) guestFrozenKeys.add(targetKey);
      else guestFrozenKeys.delete(targetKey);
    }
    const liveEntry = onlinePresenceMap.get(targetKey);
    if (liveEntry) {
      liveEntry.isFrozen = Boolean(enabled);
      db.syncOnlinePresenceDoc(buildPublicPresenceDoc(liveEntry));
    }
    db.patchUserStateDoc(targetKey, { isFrozen: Boolean(enabled) });
    emitToUserKey(targetKey, 'user_state', { isFrozen: Boolean(enabled) });
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: enabled ? 'تجميد عضو' : 'فك تجميد عضو', targetKey, targetName: targetKey });
    notifyOwnerAdminAction({
      actor,
      kind: 'penalty',
      actionLabel: enabled ? 'تجميد حساب' : 'فك تجميد حساب',
      targetKey
    });
    await db.flushWrites();
    return res.json({ ok: true });
  }

  if (action === 'move_user') {
    const destRoom = db.getRoomById(toRoomId);
    if (!targetKey || !destRoom) return res.status(400).json({ error: 'الهدف أو الغرفة غير صالحة.' });
    let moved = 0;
    const liveEntry = onlinePresenceMap.get(targetKey);
    if (liveEntry) {
      movePresenceToRoom(liveEntry, toRoomId, {}, false);
      db.patchUserStateDoc(targetKey, {
        forceRoomId: toRoomId,
        forceRoomNotice: `تم سحبك ونقلك إلى غرفة "${destRoom.name}" بواسطة المالك.`,
        forceRoomAt: Date.now()
      });
      emitToUserKey(targetKey, 'forced_room_move', {
        roomId: toRoomId,
        notice: `تم سحبك ونقلك إلى غرفة "${destRoom.name}" بواسطة المالك.`
      });
      moved = 1;
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'سحب ونقل عضو', targetKey, details: `إلى ${destRoom.name} (${moved})` });
    await db.flushWrites();
    return res.json({ ok: true, moved });
  }

  if (action === 'freeze_room') {
    const updated = db.setRoomFrozen(roomId, Boolean(enabled));
    if (!updated) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
    const pubRoom = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
    if (io && pubRoom) io.to(roomId).emit('room_updated', pubRoom);
    broadcastRoomsList();
    emitRoomNoticeMessage(
      roomId,
      enabled ? `❄️ تم تجميد الغرفة (للقراءة فقط) بواسطة ${actor.name}.` : `🔥 تم فك تجميد الغرفة بواسطة ${actor.name}.`
    );
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: enabled ? 'تجميد غرفة' : 'فك تجميد غرفة', targetKey: roomId, targetName: updated.name });
    notifyOwnerAdminAction({
      actor,
      kind: 'room',
      actionLabel: enabled ? 'تجميد/قفل الغرفة' : 'فك تجميد/فتح الغرفة',
      roomName: updated.name,
      roomId
    });
    await db.flushWrites();
    return res.json({ ok: true, room: pubRoom });
  }

  if (action === 'clear_room') {
    if (!roomId || !db.getRoomById(roomId)) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
    db.clearRoomMessages(roomId);
    emitRoomNoticeMessage(roomId, `🧹 تم تنظيف الغرفة بواسطة ${actor.name}.`, { clientMsgId: `room_cleared:${Date.now()}` });
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'تنظيف غرفة', targetKey: roomId });
    await db.flushWrites();
    return res.json({ ok: true });
  }

  if (action === 'mute_all_mics') {
    if (!roomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
    const slots = ensureRoomMicSlots(roomId);
    for (const sl of slots) {
      if (sl.holderKey && sl.holderRole !== 'site_owner') {
        sl.isAdminMuted = true;
        sl.isSpeaking = false;
        db.patchUserStateDoc(sl.holderKey, { micForceMuteAt: Date.now(), micForceMuted: true });
        emitToUserKey(sl.holderKey, 'user_state', { micForceMuteAt: Date.now(), micForceMuted: true });
      }
    }
    syncRoomMicsToFirestore(roomId);
    emitRoomNoticeMessage(roomId, '🔇 تم كتم جميع المايكات في الغرفة بأمر المالك.');
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'كتم كل المايكات', targetKey: roomId });
    await db.flushWrites();
    return res.json({ ok: true });
  }

  if (action === 'pin_message') {
    const updated = db.setRoomPinnedMessage(roomId, message || '', actor.name);
    if (!updated) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
    const pubRoom = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
    if (io && pubRoom) io.to(roomId).emit('room_updated', pubRoom);
    broadcastRoomsList();
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: message ? 'تثبيت رسالة ملكية' : 'إزالة الرسالة المثبتة', targetKey: roomId, details: String(message || '').slice(0, 80) });
    await db.flushWrites();
    return res.json({ ok: true, room: pubRoom });
  }

  if (action === 'send_as') {
    const rm = db.getRoomById(roomId);
    const clean = String(content || '').trim().slice(0, 1000);
    if (!rm || !clean) return res.status(400).json({ error: 'اختر الغرفة واكتب الرسالة.' });
    let senderObj = {
      senderKey: 'system:official',
      senderName: '🛡️ النظام الرسمي',
      senderRole: 'site_owner',
      nameColor: '#fbbf24',
      textColor: '#7f1d1d',
      nameBgColor: '#18181b',
      neonColor: '#f59e0b',
      avatarUrl: '',
      avatarFrame: 'owner_sovereign',
      isAdminNotice: true
    };
    if (asMode === 'user' && targetUserKey) {
      const uid = Number(String(targetUserKey).replace('user:', ''));
      const u = db.findUserById(uid);
      if (u) {
        senderObj = {
          senderKey: `user:${u.id}`,
          senderName: db.getEffectiveName(u),
          senderRole: u.role,
          nameColor: u.name_color,
          textColor: u.text_color,
          nameBgColor: u.name_bg_color,
          neonColor: u.neon_color,
          avatarUrl: u.avatar_url,
          avatarFrame: u.avatar_frame,
          isAdminNotice: false
        };
      }
    }
    const msg = db.addMessage({ roomId, ...senderObj, msgType: 'text', content: clean });
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: asMode === 'user' ? 'إرسال نيابة عن عضو' : 'إرسال باسم النظام', targetKey: roomId, details: clean.slice(0, 80) });
    await db.flushWrites();
    return res.json({ ok: true, msg });
  }

  if (action === 'sound_save_settings') {
    const vol = Math.max(0, Math.min(10, Math.round(Number(req.body?.sound_default_volume ?? 8))));
    db.updateSiteSettings({ sound_default_volume: vol });
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تحديث مستوى صوت النغمات الافتراضي',
      details: `${vol} / 10`
    });
    await db.flushWrites();
    return res.json({ ok: true, settings: pubSettings });
  }

  if (action === 'sound_delete') {
    const soundKey = String(req.body?.soundKey || '').trim();
    if (!ALLOWED_SOUND_EVENT_KEYS.has(soundKey)) {
      return res.status(400).json({ error: 'مفتاح النغمة غير صالح.' });
    }
    const curEffects = db.getSiteSettings().sound_effects || {};
    const prevUrl = String(curEffects[soundKey] || '');
    if (prevUrl.startsWith('/api/profile-media/')) {
      const oldMediaId = prevUrl.replace('/api/profile-media/', '').split('?')[0];
      if (oldMediaId) db.deleteProfileMedia(oldMediaId).catch(() => {});
    }
    db.updateSiteSettings({ sound_effects: { ...curEffects, [soundKey]: '' } });
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'حذف نغمة صوتية مخصصة',
      details: soundKey
    });
    await db.flushWrites();
    return res.json({ ok: true, soundKey, settings: pubSettings });
  }

  if (action === 'global_broadcast') {
    const result = dispatchGlobalAdminBroadcast(actor, {
      title,
      content,
      cardStyle: req.body?.cardStyle,
      textColor: req.body?.textColor,
      fontFamily: req.body?.fontFamily
    });
    if (!result.ok) return res.status(result.status || 400).json({ error: result.error });
    await db.flushWrites();
    return res.json({ ok: true, broadcastOnly: true, broadcast: result.broadcast });
  }

  if (action === 'golden_rain') {
    const amt = Math.max(10, Math.min(10000, Number(amountPerUser) || 100));
    const targetRoomId = roomId || 'general';
    const recipientIds = new Set();
    for (const e of onlinePresenceMap.values()) {
      if (e.userId && (targetRoomId === 'all' || e.roomId === targetRoomId) && !isStealthEntry(e)) {
        recipientIds.add(e.userId);
      }
    }
    for (const uid of recipientIds) {
      db.adjustUserCoins(uid, amt);
      syncUserPresence(uid);
      db.patchUserStateDoc(`user:${uid}`, {
        goldenRainAt: Date.now(),
        goldenRainAmount: amt,
        goldenRainBy: actor.name
      });
      emitToUserKey(`user:${uid}`, 'gold_rain', { amount: amt, by: actor.name });
    }
    const roomsToAnnounce = targetRoomId === 'all' ? db.getAllRooms().map((r) => r.id) : [targetRoomId];
    for (const rid of roomsToAnnounce) {
      if (!db.getRoomById(rid)) continue;
      db.addMessage({
        roomId: rid,
        senderKey: actor.key,
        senderName: actor.name,
        senderRole: 'site_owner',
        nameColor: '#fbbf24',
        textColor: '#92400e',
        nameBgColor: '#18181b',
        avatarUrl: actor.avatarUrl,
        avatarFrame: actor.avatarFrame,
        isAdminNotice: true,
        msgType: 'text',
        content: `🪙✨ أمطر المالك "${actor.name}" الغرفة بـ +${amt} عملة ذهبية لكل عضو (${recipientIds.size} مستفيد)!`
      });
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'مطر ذهبي للعملات', targetKey: targetRoomId, details: `+${amt} × ${recipientIds.size}` });
    await db.flushWrites();
    return res.json({ ok: true, count: recipientIds.size });
  }



  if (action === 'ban_ip') {
    const bKey = targetKey || `ip:${ipAddress || deviceId}`;
    if (!ipAddress && !deviceId && !targetKey) return res.status(400).json({ error: 'أدخل IP أو معرف الجهاز.' });
    if (db.isProtectedSupremeOwnerKey(bKey)) return res.status(403).json({ error: 'محمي.' });
    const banReasonText = String(reason || '').trim() || 'حظر IP / جهاز من المالك';
    db.banTarget({
      targetKey: bKey,
      targetName: ipAddress || deviceId || bKey,
      ipAddress: ipAddress || '',
      deviceId: deviceId || '',
      banType: 'xban',
      reason: banReasonText,
      bannedBy: actor.name,
      bannedByKey: actor.key
    });
    for (const e of [...onlinePresenceMap.values()]) {
      if ((ipAddress && e.ipAddress === ipAddress) || (deviceId && e.deviceId === deviceId) || (targetKey && e.key === targetKey)) {
        if (e.role !== 'site_owner') {
          kickTargetFromPresence(e.key, { reason: 'تم حظرك من الشات', banned: true });
        }
      }
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'حظر IP/جهاز', targetKey: bKey, details: banReasonText });
    notifyOwnersModerationEvent({
      actorName: actor.name,
      actorKey: actor.key,
      targetName: ipAddress || deviceId || bKey,
      targetKey: bKey,
      actionType: 'xban',
      reason: banReasonText
    });
    await db.flushWrites();
    emitAdminSyncEvent('ban_added', { targetKey: bKey });
    return res.json({ ok: true });
  }

  if (action === 'update_protections') {
    db.updateSiteSettings(protections || {});
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    broadcastRoomsList();
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'تحديث إعدادات الحماية والمميزات' });
    await db.flushWrites();
    emitAdminSyncEvent('settings_updated');
    return res.json({ ok: true, settings: pubSettings });
  }

  if (action === 'update_master_matrix') {
    if (protections) db.updateSiteSettings(protections);
    const pubSettings = db.getPublicSiteSettings();
    const touchedRoles = new Set([
      ...(rolePermissions && typeof rolePermissions === 'object' ? Object.keys(rolePermissions) : []),
      ...(roleCeilings && typeof roleCeilings === 'object' ? Object.keys(roleCeilings) : [])
    ]);
    for (const rKey of touchedRoles) {
      if (rKey === 'site_owner') continue;
      const updatePayload = {};
      if (rolePermissions && rolePermissions[rKey] !== undefined) {
        updatePayload.permissions = rolePermissions[rKey];
      }
      if (rKey === 'guest') {
        updatePayload.maxAssignableRank = 0;
        if (updatePayload.permissions && typeof updatePayload.permissions === 'object') {
          updatePayload.permissions = { ...updatePayload.permissions, set_rank: false };
        }
      } else if (roleCeilings && roleCeilings[rKey] !== undefined) {
        updatePayload.maxAssignableRank = Math.max(0, Math.min(14, Number(roleCeilings[rKey]) || 0));
      }
      const r = db.updateRank(rKey, updatePayload);
      if (r && !r.error) {
        for (const entry of onlinePresenceMap.values()) {
          if (entry.role === rKey && entry.userId) syncUserPresence(entry.userId);
        }
      }
    }
    const ranksNow = toLightRanksList(db.getAllRanks());
    const framesCat = toLightFramesList(getEffectiveFramesCatalog());
    if (io) {
      io.emit('settings', toLightSettingsCopy(pubSettings));
      io.emit('ranks', ranksNow);
      io.emit('frames_catalog', framesCat);
    }
    db.addAdminLog({ actorKey: actor.key, actorName: actor.name, actorRole: actor.role, action: 'تحديث مصفوفة الصلاحيات الشاملة' });
    emitAdminSyncEvent('master_matrix_updated');
    await db.flushWrites();
    return res.json({ ok: true, settings: pubSettings, ranks: ranksNow, framesCatalog: framesCat });
  }

  if (action === 'save_custom_drawer_sections') {
    const { sections } = req.body || {};
    const updated = db.updateSiteSettings({ custom_drawer_sections: Array.isArray(sections) ? sections : [] });
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تحديث أقسام القائمة الجانبية',
      details: `${(updated.custom_drawer_sections || []).length} قسم`
    });
    await db.flushWrites();
    return res.json({ ok: true, settings: pubSettings });
  }

  if (action === 'save_profile_builder') {
    const { fields, toggles } = req.body || {};
    const patch = {};
    if (Array.isArray(fields)) patch.custom_profile_fields = fields;
    if (toggles && typeof toggles === 'object') {
      const allowedToggles = [
        'feat_profile_likes',
        'feat_profile_rating',
        'feat_profile_music',
        'feat_profile_friends',
        'feat_profile_gifts',
        'feat_profile_relations',
        'feat_profile_wall',
        'feat_profile_visit_notif'
      ];
      for (const tk of allowedToggles) {
        if (toggles[tk] !== undefined) patch[tk] = toggles[tk] ? 1 : 0;
      }
    }
    const updated = db.updateSiteSettings(patch);
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تحديث حقول وميزات الملف الشخصي',
      details: `${(updated.custom_profile_fields || []).length} حقل ديناميكي`
    });
    await db.flushWrites();
    return res.json({ ok: true, settings: pubSettings });
  }



  if (action === 'save_radio_stations') {
    const list = Array.isArray(req.body?.stations) ? req.body.stations : [];
    db.updateSiteSettings({ radio_stations: list });
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تحديث محطات الراديو المباشرة',
      details: `${getActiveRadioStations().length} محطة`
    });
    await db.flushWrites();
    return res.json({ ok: true, settings: pubSettings, stations: getActiveRadioStations() });
  }

  if (action === 'toggle_emergency') {
    const keyMap = {
      allow_guests: 'قفل/فتح دخول الزوار',
      allow_register: 'قفل/فتح تسجيل الحسابات',
      global_chat_mute: 'الكتم الشامل للدردشة العامة',
      pm_locked_all: 'قفل/فتح الرسائل الخاصة للجميع'
    };
    const field = String(req.body?.field || '').trim();
    if (!keyMap[field]) {
      return res.status(400).json({ error: 'حقل الطوارئ غير صالح.' });
    }
    const val = req.body?.enabled ? 1 : 0;
    db.updateSiteSettings({ [field]: val });
    const pubSettings = db.getPublicSiteSettings();
    if (io) io.emit('settings', toLightSettingsCopy(pubSettings));
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: `طوارئ المالك: ${keyMap[field]}`,
      details: val ? 'مفعل (1)' : 'معطل (0)'
    });
    await db.flushWrites();
    emitAdminSyncEvent('settings_updated');
    return res.json({ ok: true, settings: pubSettings });
  }

  if (action === 'clear_all_rooms') {
    const clearedCount = db.clearAllRoomsMessages();
    const rooms = db.getAllRooms();
    for (const r of rooms) {
      emitRoomNoticeMessage(r.id, `🧹 تم تنظيف جميع الغرف بأمر صاحب الموقع (${actor.name}).`, {
        clientMsgId: `room_cleared:${Date.now()}_${r.id}`
      });
    }
    db.addAdminLog({
      actorKey: actor.key,
      actorName: actor.name,
      actorRole: actor.role,
      action: 'تنظيف جميع الغرف دفعة واحدة',
      details: `تم حذف ${clearedCount} رسالة`
    });
    await db.flushWrites();
    return res.json({ ok: true, clearedCount });
  }

  return res.status(400).json({ error: 'إجراء غير معروف.' });
});

app.get('/api/owner/backup', requireOwner, async (_req, res) => {
  try {
    await db.flushWrites();
    const dbBackup = await db.exportFullBackup();
    const uploads = [];
    const subdirs = ['avatars', 'covers', 'news', 'emojis', 'wallpapers', 'chat'];
    for (const sub of subdirs) {
      const dirPath = path.join(UPLOAD_ROOT, sub);
      if (!fs.existsSync(dirPath)) continue;
      let files = [];
      try {
        files = fs.readdirSync(dirPath);
      } catch {
        files = [];
      }
      for (const fname of files) {
        if (!fname || fname.startsWith('.') || fname.includes('..')) continue;
        const full = path.join(dirPath, fname);
        try {
          const stat = fs.statSync(full);
          if (!stat.isFile() || stat.size > 8 * 1024 * 1024) continue;
          const buf = await fs.promises.readFile(full);
          uploads.push({
            subdir: sub,
            filename: fname,
            dataBase64: buf.toString('base64')
          });
        } catch {
          // skip unreadable upload file
        }
      }
    }
    const bundle = {
      format: 'asil-chat-full-backup-v1',
      exportedAt: new Date().toISOString(),
      db: dbBackup,
      uploads
    };
    const stamp = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="asil-chat-backup-${stamp}.json"`);
    return res.send(JSON.stringify(bundle));
  } catch (err) {
    console.error('[owner/backup] failed:', err);
    return res.status(500).json({ error: 'تعذر إنشاء النسخة الاحتياطية حالياً.' });
  }
});

app.post('/api/owner/restore', requireOwner, express.json({ limit: '80mb' }), async (req, res) => {
  try {
    const raw = req.body || {};
    const dbPayload = raw.db && typeof raw.db === 'object' ? raw.db : raw;
    const uploadsList = Array.isArray(raw.uploads) ? raw.uploads : [];
    const allowedSubdirs = new Set(['avatars', 'covers', 'news', 'emojis', 'wallpapers', 'chat']);

    for (const up of uploadsList) {
      const sub = String(up?.subdir || '');
      const fname = path.basename(String(up?.filename || '')).replace(/[^a-zA-Z0-9._-]/g, '');
      const b64 = String(up?.dataBase64 || '');
      if (!allowedSubdirs.has(sub) || !fname || !b64) continue;
      const targetDir = path.join(UPLOAD_ROOT, sub);
      fs.mkdirSync(targetDir, { recursive: true });
      const targetPath = path.join(targetDir, fname);
      await fs.promises.writeFile(targetPath, Buffer.from(b64, 'base64'));
    }

    const result = await db.restoreFullBackup(dbPayload, { preserveSessionId: req.sessionId || '' });
    if (result?.error) return res.status(400).json({ error: result.error });

    const pubSettings = db.getPublicSiteSettings();
    for (const entry of onlinePresenceMap.values()) {
      if (entry.userId) syncUserPresence(entry.userId);
    }

    db.addAdminLog({
      actorKey: req.authUser.key,
      actorName: req.authUser.name,
      actorRole: req.authUser.role,
      action: 'استعادة نسخة احتياطية كاملة للبيانات',
      details: `مستخدمون: ${result.counts?.users || 0} • غرف: ${result.counts?.rooms || 0} • رسائل: ${result.counts?.messages || 0}`
    });
    await db.flushWrites();

    return res.json({
      ok: true,
      counts: result.counts,
      storageStatus: db.getStorageStatus(),
      settings: pubSettings,
      ranks: db.getAllRanks()
    });
  } catch (err) {
    console.error('[owner/restore] failed:', err);
    return res.status(500).json({ error: 'فشلت استعادة البيانات، يرجى التحقق من صحة الملف.' });
  }
});

// ==========================================
// PRESENCE, ROOMS, MICS & REST REAL-TIME API (FIRESTORE-BACKED, ZERO SOCKET.IO)
// ==========================================
function resolveOnlineSessionFromRequest(req, roomIdHint = null) {
  const telemetry = getClientTelemetry(req);
  let entry = onlinePresenceMap.get(req.authUser.key);
  if (!entry) {
    const fallbackRoom =
      roomIdHint && db.getRoomById(roomIdHint)
        ? roomIdHint
        : req.headers['x-room-id'] && db.getRoomById(String(req.headers['x-room-id']))
          ? String(req.headers['x-room-id'])
          : db.getAllRooms()[0]?.id || 'general';
    entry = upsertOnlinePresence(req.authUser, telemetry, fallbackRoom);
  } else {
    flushEntryStaffPresence(entry, Date.now());
    Object.assign(entry, req.authUser, {
      ipAddress: telemetry.ip || entry.ipAddress || '',
      deviceId: telemetry.deviceId || entry.deviceId || '',
      fingerprint: telemetry.fingerprint || entry.fingerprint || '',
      userAgent: telemetry.userAgent || entry.userAgent || '',
      country: telemetry.country || req.authUser.country || entry.country || '',
      lastSeenMs: Date.now(),
      lastHeartbeat: Date.now()
    });
    if (roomIdHint && !entry.roomId && db.getRoomById(roomIdHint)) {
      entry.roomId = roomIdHint;
    }
    db.syncOnlinePresenceDoc(buildPublicPresenceDoc(entry));
  }
  return entry;
}

async function getPresenceOrAuthEntry(targetId, roomIdHint = null) {
  if (!targetId) return null;

  // Support Express request objects passed directly by /api/mod/* endpoints
  if (typeof targetId === 'object' && (targetId.authUser || targetId.headers || targetId.body)) {
    const reqObj = targetId;
    let authUser = await resolveAuthFromRequestAsync(reqObj, '', { forceFreshDb: true });
    if (!authUser || authUser.banned) return null;
    if (!authUser.isGuest && authUser.userId) {
      const freshRow = await db.refreshUserFromDb(authUser.userId);
      if (!freshRow) return null;
      if (db.isSupremeOwnerEmail(freshRow.email)) {
        db.ensureSupremeOwnerAccount(freshRow.id);
      }
      const refreshedRow = db.findUserById(freshRow.id) || freshRow;
      if (!db.isSupremeOwnerEmail(refreshedRow.email) && refreshedRow.role !== 'site_owner') {
        const telemetry = getClientTelemetry(reqObj);
        const ban = db.isTargetBanned({
          targetKey: `user:${refreshedRow.id}`,
          email: refreshedRow.email,
          ipAddress: telemetry.ip,
          deviceId: telemetry.deviceId,
          fingerprint: telemetry.fingerprint
        });
        if (ban || refreshedRow.isBanned === true || refreshedRow.is_banned === 1) {
          return null;
        }
      }
      authUser = mapUserRow(refreshedRow);
      reqObj.authUser = authUser;
    }
    const hint = roomIdHint || reqObj.body?.roomId || reqObj.query?.roomId || null;
    const entry = resolveOnlineSessionFromRequest(reqObj, hint);
    if (!entry) return null;
    return {
      ...entry,
      online: onlinePresenceMap.has(entry.key)
    };
  }

  // Support target identifiers: 'user:123', 123, 'guest:abc', email, username, or { key, targetKey, userId }
  const rawVal =
    typeof targetId === 'object'
      ? (targetId.key || targetId.targetKey || (targetId.userId ? `user:${targetId.userId}` : ''))
      : targetId;
  const rawStr = String(rawVal ?? '').trim();
  if (!rawStr) return null;

  let resolvedKey = rawStr;
  let userRow = null;
  let guestRow = null;

  if (/^\d+$/.test(rawStr)) {
    const uid = Number(rawStr);
    if (Number.isFinite(uid) && uid > 0) {
      resolvedKey = `user:${uid}`;
      userRow = await db.refreshUserFromDb(uid);
    }
  } else if (rawStr.startsWith('user:')) {
    const uid = Number(rawStr.slice(5));
    if (Number.isFinite(uid) && uid > 0) {
      resolvedKey = `user:${uid}`;
      userRow = await db.refreshUserFromDb(uid);
    }
  } else if (rawStr.startsWith('guest:')) {
    resolvedKey = rawStr;
    guestRow = db.findGuestByKey(resolvedKey);
  } else {
    userRow = db.findUserByIdentifier(rawStr) || (rawStr.includes('@') ? await db.ensureUserLoadedByEmail(rawStr) : null);
    if (userRow?.id) {
      resolvedKey = `user:${userRow.id}`;
      userRow = (await db.refreshUserFromDb(userRow.id)) || userRow;
    }
  }

  const live = onlinePresenceMap.get(resolvedKey) || null;
  if (!userRow && !guestRow && !live) return null;

  if (userRow) {
    if (db.isSupremeOwnerEmail(userRow.email)) {
      db.ensureSupremeOwnerAccount(userRow.id);
      userRow = db.findUserById(userRow.id) || userRow;
    }
    const mapped = mapUserRow(userRow);
    return {
      ...mapped,
      ...(live || {}),
      key: mapped.key,
      userId: mapped.userId,
      isGuest: false,
      role: mapped.role,
      rank: mapped.rank,
      level: mapped.level,
      email: mapped.email || live?.email || '',
      name: live?.name || mapped.name,
      displayName: live?.displayName || mapped.displayName,
      ipAddress: live?.ipAddress || userRow.last_ip || '',
      deviceId: live?.deviceId || userRow.last_device_id || '',
      fingerprint: live?.fingerprint || userRow.last_fingerprint || '',
      userAgent: live?.userAgent || '',
      roomId: live?.roomId || null,
      online: Boolean(live),
      lastSeenMs: live ? (Number(live.lastSeenMs) || Date.now()) : (Number(userRow.last_seen_ms) || 0)
    };
  }

  if (guestRow || live?.isGuest || resolvedKey.startsWith('guest:')) {
    const mappedGuest = mapGuestRow(guestRow || live, resolvedKey, live?.name || 'زائر');
    return {
      ...mappedGuest,
      ...(live || {}),
      key: resolvedKey,
      userId: null,
      isGuest: true,
      role: 'guest',
      rank: mappedGuest.rank,
      level: mappedGuest.level,
      email: '',
      name: live?.name || mappedGuest.name,
      displayName: live?.displayName || mappedGuest.displayName,
      ipAddress: live?.ipAddress || guestRow?.last_ip || '',
      deviceId: live?.deviceId || guestRow?.last_device_id || '',
      fingerprint: live?.fingerprint || guestRow?.last_fingerprint || '',
      userAgent: live?.userAgent || '',
      roomId: live?.roomId || null,
      online: Boolean(live),
      lastSeenMs: Number(live?.lastSeenMs) || 0
    };
  }

  return {
    ...live,
    online: true
  };
}

function clearRoomYoutubeIfStartedBy(roomId, userKey) {
  if (!roomId || !userKey) return false;
  const room = db.getRoomById(roomId);
  if (!room) return false;
  const hasYt = Boolean(room.youtube_video_id || Number(room.youtube_is_playing) === 1);
  if (!hasYt) return false;
  if (String(room.youtube_by_key || '') !== String(userKey)) return false;
  const updated = db.setRoomYoutube(roomId, {
    videoId: '',
    title: '',
    isPlaying: false,
    miniMode: false,
    startedByKey: '',
    startedByName: ''
  });
  if (updated) {
    const pub = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
    if (io && pub) io.to(roomId).emit('room_updated', pub);
    broadcastRoomsList();
    return true;
  }
  return false;
}

function releaseUserMicsInRoom(userKey, roomId) {
  if (!roomId || !userKey) return;
  const slots = ensureRoomMicSlots(roomId);
  let changed = false;
  for (const slot of slots) {
    if (slot.holderKey === userKey) {
      slot.holderKey = null;
      slot.holderSocketId = null;
      slot.holderName = null;
      slot.holderRole = null;
      slot.holderAvatar = null;
      slot.isSelfMuted = false;
      slot.isAdminMuted = false;
      slot.isSpeaking = false;
      slot.speakingLevel = 0;
      changed = true;
    }
  }
  if (changed) {
    syncRoomMicsToFirestore(roomId);
  }
  clearRoomYoutubeIfStartedBy(roomId, userKey);
}

function releaseAllUserMicsAndYoutube(userKey, exceptRoomId = '') {
  const key = String(userKey || '').trim();
  if (!key) return;
  const rooms = db.getAllRooms();
  for (const rm of rooms) {
    if (!rm || !rm.id || (exceptRoomId && rm.id === exceptRoomId)) continue;
    releaseUserMicsInRoom(key, rm.id);
  }
}

function movePresenceToRoom(entry, targetRoomId, telemetry = {}, isSilentReconnect = false) {
  if (!entry) return { error: 'جلسة غير صالحة.' };
  const room = db.getRoomById(targetRoomId);
  if (!room) return { error: 'الغرفة غير موجودة.' };

  const oldRoomId = entry.roomId;
  releaseAllUserMicsAndYoutube(entry.key, targetRoomId);
  if (oldRoomId && oldRoomId !== targetRoomId) {
    entry.roomId = null;
    if (typeof endConfessionChairIfGuestLeft === 'function') {
      endConfessionChairIfGuestLeft(entry.key, oldRoomId, 'left_room');
    }
    pauseQuizBotIfRoomEmpty(oldRoomId);
    welcomeBotLastRoomWelcome.delete(`${entry.key}:${targetRoomId}`);
  }

  entry.roomId = targetRoomId;
  entry.lastSeenMs = Date.now();
  entry.lastHeartbeat = Date.now();
  if (telemetry.ip) entry.ipAddress = telemetry.ip;
  if (telemetry.deviceId) entry.deviceId = telemetry.deviceId;
  if (telemetry.fingerprint) entry.fingerprint = telemetry.fingerprint;
  try {
    checkAndNotifyOwnerMultiAccount(entry);
  } catch {
    // ignore
  }
  db.syncOnlinePresenceDoc(buildPublicPresenceDoc(entry));

  const sockSet = userSocketsMap.get(entry.key);
  if (sockSet && sockSet.size) {
    for (const sock of sockSet) {
      try {
        if (oldRoomId && oldRoomId !== targetRoomId) sock.leave(oldRoomId);
        sock.join(targetRoomId);
      } catch {
        // ignore
      }
    }
  }
  if (oldRoomId && oldRoomId !== targetRoomId) broadcastRoomUsers(oldRoomId);
  broadcastRoomUsers(targetRoomId);
  broadcastGlobalOnlineUsers();
  broadcastRoomsList();

  ensureCompetitionsQuizBotRunning(targetRoomId);
  const qBot = roomQuizBots.get(targetRoomId);
  const viewerIsOwnerForRoom = isViewerSupremeOwner(entry);
  const boostForRoom = Math.max(0, Number(db.getSiteSettings().online_boost) || 0);
  const activeCountForRoom = computeRoomOnlineCountMap(viewerIsOwnerForRoom).get(targetRoomId)?.size || 0;
  const pubRoom = {
    ...toLightRoomCopy(db.sanitizeRoomForPublic(room)),
    realOnlineCount: activeCountForRoom,
    onlineCount: activeCountForRoom + boostForRoom
  };
  const isManager = db.isRoomManager(targetRoomId, entry.userId, entry.role);
  const canStyleRoom = db.hasRoomOwnerPermission(targetRoomId, entry.userId, entry.role, 'style_bg');
  const activeMuteRow = db.getActiveMute(entry.key, targetRoomId);

  const pending = pendingGrace.get(entry.key);
  const rejoiningSameRoom = pending && pending.lastRoomId === targetRoomId;
  if (pending) {
    clearTimeout(pending.timeout);
    pendingGrace.delete(entry.key);
  }

  const recent = recentRoomPresence.get(entry.key);
  const recentlyInSameRoom = Boolean(
    !oldRoomId && recent && recent.roomId === targetRoomId && Date.now() - recent.at < 20 * 1000
  );
  recentRoomPresence.set(entry.key, { roomId: targetRoomId, at: Date.now() });

  let royalEntrance = null;
  let joinNotice = null;
  const isRegisteredUserForWelcome = String(entry.key || '').startsWith('user:');
  const recordedDisconnectAt = isRegisteredUserForWelcome ? Number(lastDisconnectTimeByKey.get(entry.key) || 0) : 0;
  const absentOverOneHour = recordedDisconnectAt > 0 && (Date.now() - recordedDisconnectAt >= WELCOME_BACK_MIN_ABSENCE_MS);
  if (isRegisteredUserForWelcome && absentOverOneHour && !isStealthEntry(entry)) {
    // Clear immediately so switching rooms does not repeat the welcome-back message
    lastDisconnectTimeByKey.delete(entry.key);
    const rank = db.getRankByKey(entry.role);
    const isOwnerJoin = entry.role === 'site_owner';
    const noticeText = `انضم ${entry.name} للغرفة برتبة ${rank.label}`;
    joinNotice = {
      kind: isOwnerJoin ? 'royal_join' : 'join',
      text: noticeText,
      joinMessage: noticeText
    };
    if (isOwnerJoin) {
      royalEntrance = toLightUserCopy({
        roomId: targetRoomId,
        key: entry.key,
        userId: entry.userId,
        name: entry.name,
        email: entry.email || '',
        role: entry.role,
        avatarUrl: entry.avatarUrl || '',
        rankLabel: rank.label,
        joinMessage: noticeText,
        fireGlow: true,
        ts: Date.now()
      });
      if (io) {
        io.to(targetRoomId).emit('royal_entrance', royalEntrance);
      }
    }
    emitRoomNoticeMessage(
      targetRoomId,
      noticeText,
      {
        senderKey: isOwnerJoin ? 'system:royal_join' : 'system:join',
        senderName: entry.name,
        senderRole: entry.role,
        avatarUrl: entry.avatarUrl || '',
        avatarFrame: entry.avatarFrame || 'none',
        nameColor: entry.nameColor || '#fbbf24',
        textColor: isOwnerJoin ? '#fde68a' : '#cbd5e1',
        clientMsgId: isOwnerJoin ? `royal_join:${entry.key}:${Date.now()}` : `join:${entry.key}:${Date.now()}`
      }
    );
    triggerWelcomeBotOnRoomJoin(entry, pubRoom);
  }

  const isSupremeViewer = isOwnerEntryOrEmail(entry);
  const msgLimit = getMessageHistoryLimitForEntry(entry);
  const fetchedMsgs = isSupremeViewer
    ? db.getRoomMessages(targetRoomId, msgLimit + 1, entry.key)
    : db.getRoomMessages(targetRoomId, msgLimit, entry.key);
  const hasMoreMessages = isSupremeViewer && fetchedMsgs.length > msgLimit;
  const messages = toLightMessagesList(hasMoreMessages ? fetchedMsgs.slice(-msgLimit) : fetchedMsgs);

  return {
    room: pubRoom,
    isRoomManager: isManager,
    canStyleRoom,
    messages,
    hasMoreMessages,
    mics: getPublicMicSlots(targetRoomId),
    users: getRoomUsersList(targetRoomId, isViewerSupremeOwner(entry)),
    roomKingKey: computeRoomKingKey(targetRoomId),
    activeMute: buildSanitizedMutePayload(activeMuteRow, targetRoomId).muted
      ? buildSanitizedMutePayload(activeMuteRow, targetRoomId)
      : null,
    royalEntrance,
    joinNotice,
    quizBot: {
      active: Boolean(qBot && qBot.active),
      hintSent: Boolean(qBot && qBot.hintSent),
      enabledSetting: Number(db.getSiteSettings().quiz_bot_enabled) !== 0
    },
    confessionChair: typeof getPublicConfessionChairState === 'function' ? getPublicConfessionChairState(targetRoomId) : null
  };
}

let presenceSweepTimer = null;
function startPresenceSweeper() {
  if (presenceSweepTimer) clearInterval(presenceSweepTimer);
  presenceSweepTimer = setInterval(() => {
    try {
      const now = Date.now();
      for (const [key, entry] of [...onlinePresenceMap.entries()]) {
        const lastSeen = Number(entry.lastSeenMs || entry.lastHeartbeat || 0);
        if (lastSeen && now - lastSeen > PRESENCE_GRACE_MS) {
          removeOnlinePresence(key);
        } else {
          flushEntryStaffPresence(entry, now);
        }
      }
      // Periodic cleanup of bounded rate-limit & spam/reward Maps
      for (const [k, arr] of rateLimitBuckets.entries()) {
        const fresh = arr.filter((t) => now - t <= 300000);
        if (!fresh.length) rateLimitBuckets.delete(k);
        else if (fresh.length !== arr.length) rateLimitBuckets.set(k, fresh);
      }
      for (const [k, v] of roomActivitySpam.entries()) {
        if (!v || now > Number(v.resetAt || 0) + 60000) roomActivitySpam.delete(k);
      }
      for (const [k, arr] of floodTimestampsByKey.entries()) {
        const fresh = (arr || []).filter((t) => now - t <= 60000);
        if (!fresh.length) floodTimestampsByKey.delete(k);
        else if (fresh.length !== arr.length) floodTimestampsByKey.set(k, fresh);
      }
      for (const [k, v] of lastMessageRewardByUser.entries()) {
        if (!v || now - Number(v.at || 0) > 600000) lastMessageRewardByUser.delete(k);
      }
      for (const [k, ts] of lastAcceptedMsgTimeByKey.entries()) {
        if (!ts || now - Number(ts) > 600000) lastAcceptedMsgTimeByKey.delete(k);
      }
      for (const [k, ts] of lastDisconnectTimeByKey.entries()) {
        if (!ts || now - Number(ts) > 7 * 86400000) lastDisconnectTimeByKey.delete(k);
      }
      for (const [k, v] of recentRoomPresence.entries()) {
        if (!v || now - Number(v.at || 0) > 600000) recentRoomPresence.delete(k);
      }
      for (const [k, ts] of recentDeletedMsgLog.entries()) {
        if (now - ts > 65000) recentDeletedMsgLog.delete(k);
      }
      for (const [k, ts] of recentUpdatedMsgLog.entries()) {
        if (now - ts > 65000) recentUpdatedMsgLog.delete(k);
      }
      for (const [k, v] of welcomeBotLastRoomWelcome.entries()) {
        if (!v || now - Number(v.at || 0) > 3600000) welcomeBotLastRoomWelcome.delete(k);
      }
      pruneMultiAccountAlertCache(now);
    } catch (err) {
      console.error('[PresenceSweeper Error]', err?.message || err);
    }
  }, 30000);
  if (typeof presenceSweepTimer.unref === 'function') presenceSweepTimer.unref();
}

let scheduledMessagesTimer = null;
let scheduledMessagesTickBusy = false;
async function runScheduledMessagesTick() {
  if (scheduledMessagesTickBusy) return;
  scheduledMessagesTickBusy = true;
  try {
    const items = db.getScheduledMessages();
    if (!items.length) return;
    const now = Date.now();
    const rooms = db.getAllRooms();
    for (const item of items) {
      if (!item || !item.isActive) continue;
      const intervalMs = Math.max(1, Number(item.intervalMinutes) || 15) * 60000;
      const lastSentAt = Number(item.lastSentAt) || 0;
      if (lastSentAt > 0 && now - lastSentAt < intervalMs) continue;
      const claim = await db.tryClaimScheduledMessageSend(item.id, now);
      if (!claim || !claim.claimed) continue;
      const msgItem = claim.item || item;
      const targetRooms = msgItem.targetRoomId === 'all'
        ? rooms
        : rooms.filter((r) => r.id === msgItem.targetRoomId);
      const effectiveRooms = targetRooms.length ? targetRooms : [];
      if (!effectiveRooms.length) continue;
      const rawTitle = String(msgItem.title || '').trim().slice(0, 80);
      const cleanContent = String(msgItem.content || '').trim();
      if (!cleanContent) continue;
      const bodyText = rawTitle ? `🔔 ${rawTitle} — ${cleanContent}` : `🔔 ${cleanContent}`;
      for (const r of effectiveRooms) {
        db.addMessage({
          roomId: r.id,
          senderKey: 'system:scheduled',
          senderName: 'النظام',
          senderRole: 'site_owner',
          nameColor: '#fbbf24',
          textColor: msgItem.textColor || '#fef3c7',
          fontFamily: msgItem.fontFamily || 'Cairo, sans-serif',
          nameBgColor: '#1e293b',
          avatarUrl: '',
          avatarFrame: 'none',
          isAdminNotice: true,
          clientMsgId: `scheduled:${msgItem.id}:${r.id}:${now}`,
          msgType: 'text',
          content: bodyText
        });
      }
      await db.flushWrites({ waitJson: false, maxWaitMs: 800 });
    }
  } catch (err) {
    console.error('[ScheduledMessages Error]', err?.message || err);
  } finally {
    scheduledMessagesTickBusy = false;
  }
}

function startScheduledMessagesLoop() {
  if (scheduledMessagesTimer) clearInterval(scheduledMessagesTimer);
  scheduledMessagesTimer = setInterval(runScheduledMessagesTick, 15000);
  if (typeof scheduledMessagesTimer.unref === 'function') scheduledMessagesTimer.unref();
}

app.get('/api/chat/bootstrap', requireAuth, async (req, res) => {
  const telemetry = getClientTelemetry(req);
  const requestedRoom = String(req.query?.roomId || '').trim();
  const initialRoomId = requestedRoom && db.getRoomById(requestedRoom)
    ? requestedRoom
    : (db.getAllRooms()[0]?.id || 'general');
  const existingEntry = onlinePresenceMap.get(req.authUser.key);
  const targetRoomId = existingEntry?.roomId && db.getRoomById(existingEntry.roomId)
    ? existingEntry.roomId
    : initialRoomId;
  const isSessionRestore = String(req.query?.sessionRestore || '') === '1';
  const entry = existingEntry
    ? upsertOnlinePresence(req.authUser, telemetry, existingEntry.roomId || '')
    : upsertOnlinePresence(req.authUser, telemetry, '');
  const joined = movePresenceToRoom(
    entry,
    targetRoomId,
    telemetry,
    isSessionRestore
  );

  const freshUser = req.authUser.isGuest
    ? req.authUser
    : mapUserRow(db.findUserById(req.authUser.userId)) || req.authUser;
  const activeMute = db.getActiveMute(entry.key, joined.room?.id || initialRoomId);

  const viewerIsOwner = isViewerSupremeOwner(entry);
  const currentRoomId = joined.room?.id || initialRoomId;
  return res.json({
    user: toLightUserCopy(freshUser),
    settings: toLightSettingsCopy(db.getPublicSiteSettings()),
    ranks: toLightRanksList(db.getAllRanks()),
    emojis: toLightEmojisList(db.getAllCustomEmojis()),
    rooms: buildRoomsPayload(viewerIsOwner),
    onlineUsers: buildGlobalOnlineUsers(viewerIsOwner),
    persistentMembers: buildPersistentMembersList(viewerIsOwner),
    presenceSeq,
    roomsSeq: roomsListSeq,
    roomUsersSeq: getRoomUsersSeq(currentRoomId),
    unreadNotifCount: db.getUnreadNotificationCount(entry.key),
    news: db.getAllNews(),
    giftsCatalog: toLightGiftsList(db.getGiftsCatalog()),
    framesCatalog: toLightFramesList(getEffectiveFramesCatalog()),
    activeMute: activeMute ? buildSanitizedMutePayload(activeMute, currentRoomId) : null,
    roomState: joined
  });
});

app.post('/api/chat/heartbeat', requireAuth, (req, res) => {
  const telemetry = getClientTelemetry(req);
  const reqRoomId = String(req.body?.roomId || '').trim();
  const entry = resolveOnlineSessionFromRequest(req, reqRoomId || null);
  if (reqRoomId && db.getRoomById(reqRoomId) && entry.roomId !== reqRoomId) {
    entry.roomId = reqRoomId;
    db.syncOnlinePresenceDoc(buildPublicPresenceDoc(entry));
  }
  if (entry.roomId) recentRoomPresence.set(entry.key, { roomId: entry.roomId, at: Date.now() });

  const roomId = entry.roomId || 'general';
  ensureCompetitionsQuizBotRunning(roomId);
  const activeMute = db.getActiveMute(entry.key, roomId);
  const qBot = roomQuizBots.get(roomId);

  const nowMs = Date.now();
  const deletedMsgIds = [];
  for (const [mid, ts] of recentDeletedMsgLog.entries()) {
    if (nowMs - ts <= 45000) deletedMsgIds.push(mid);
  }
  const updatedMessages = [];
  if (recentUpdatedMsgLog.size > 0) {
    const roomMsgsNow = db.getRoomMessages(roomId, Math.max(150, getMessageHistoryLimitForEntry(entry)), entry.key);
    for (const [mid, ts] of recentUpdatedMsgLog.entries()) {
      if (nowMs - ts <= 45000) {
        const found = roomMsgsNow.find((m) => String(m.id) === mid || String(m.doc_id) === mid);
        if (found) updatedMessages.push(found);
      }
    }
  }

  const viewerIsOwner = isViewerSupremeOwner(entry);
  const clientPresenceSeq = Number(req.body?.presenceSeq) || 0;
  const clientRoomsSeq = Number(req.body?.roomsSeq) || 0;
  const clientRoomUsersSeq = Number(req.body?.roomUsersSeq) || 0;
  const curRoomUsersSeq = getRoomUsersSeq(roomId);
  const needRooms = clientRoomsSeq !== roomsListSeq;
  const needOnline = clientPresenceSeq !== presenceSeq;
  const needRoomUsers = clientRoomUsersSeq !== curRoomUsersSeq;

  const curSettings = db.getSiteSettings();
  const recentBc = getActiveGlobalBroadcastFromRam(nowMs);
  const shouldIncludeBcSettings = Boolean(recentBc);

  return res.json({
    ok: true,
    ts: nowMs,
    roomId,
    isRoomManager: db.isRoomManager(roomId, entry.userId, entry.role),
    canStyleRoom: db.hasRoomOwnerPermission(roomId, entry.userId, entry.role, 'style_bg'),
    presenceSeq,
    roomsSeq: roomsListSeq,
    roomUsersSeq: curRoomUsersSeq,
    rooms: needRooms ? buildRoomsPayload(viewerIsOwner) : undefined,
    onlineUsers: needOnline ? buildGlobalOnlineUsers(viewerIsOwner) : undefined,
    roomUsers: needRoomUsers ? getRoomUsersList(roomId, viewerIsOwner) : undefined,
    roomKingKey: needRoomUsers ? computeRoomKingKey(roomId) : undefined,
    mics: getPublicMicSlots(roomId),
    messages: req.body?.includeMessages ? toLightMessagesList(db.getRoomMessages(roomId, getMessageHistoryLimitForEntry(entry), entry.key)) : undefined,
    deletedMsgIds,
    updatedMessages: toLightMessagesList(updatedMessages),
    activeMute: buildSanitizedMutePayload(activeMute, roomId),
    unreadNotifCount: db.getUnreadNotificationCount(entry.key),
    settings: shouldIncludeBcSettings ? { ...toLightSettingsCopy(db.getPublicSiteSettings(curSettings)), last_global_broadcast: recentBc } : undefined,
    lastGlobalBroadcast: shouldIncludeBcSettings ? recentBc : undefined,
    quizBot: {
      active: Boolean(qBot && qBot.active),
      hintSent: Boolean(qBot && qBot.hintSent),
      enabledSetting: Number(curSettings.quiz_bot_enabled) !== 0
    },
    confessionChair: getPublicConfessionChairState(roomId)
  });
});

app.post('/api/chat/logout', requireAuth, async (req, res) => {
  removeOnlinePresence(req.authUser.key);
  if (req._authTokenPayload?.sid) {
    db.revokeUserSession(req._authTokenPayload.sid);
  }
  return res.json({ ok: true });
});

app.post('/api/chat/rooms/:roomId/join', requireAuth, async (req, res) => {
  const telemetry = getClientTelemetry(req);
  const hadPresence = onlinePresenceMap.has(req.authUser.key);
  const entry = hadPresence
    ? resolveOnlineSessionFromRequest(req)
    : upsertOnlinePresence(req.authUser, telemetry, '');
  if ((entry.isFrozen || guestFrozenKeys.has(entry.key)) && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'حسابك مجمد مؤقتاً من قبل المالك ولا يمكنك التنقل بين الغرف.' });
  }
  const roomId = String(req.params.roomId || '').trim();
  const room = db.getRoomById(roomId);
  if (!room) return res.status(404).json({ error: 'الغرفة غير موجودة.' });

  const isOwnerOrMod = entry.role === 'site_owner' || canDo(entry.role, 'manage_rooms');
  if (!isOwnerOrMod) {
    const rBan = db.isBannedFromRoom(roomId, entry.key);
    if (rBan) {
      return res.status(403).json({ error: `تم حظرك من دخول هذه الغرفة (${rBan.reason || 'بقرار إدارة الغرفة'}).`, roomBanned: true });
    }
  }
  if (!isOwnerOrMod && (Number(room.min_rank_power) || 0) > db.getRankPower(entry.role)) {
    return res.status(403).json({ error: `الدخول لهذه الغرفة يتطلب رتبة بقوة ${room.min_rank_power} فأعلى.` });
  }
  if (!isOwnerOrMod && room.room_password && room.room_password.trim()) {
    if (String(req.body?.password || '').trim() !== room.room_password.trim()) {
      return res.status(403).json({ error: 'كلمة مرور الغرفة غير صحيحة.', requiresPassword: true });
    }
  }
  const sameRoomSilent = Boolean(req.body?.silent) || (hadPresence && entry.roomId === roomId);
  const roomState = movePresenceToRoom(entry, roomId, telemetry, sameRoomSilent);
  const viewerIsOwner = isViewerSupremeOwner(entry);
  return res.json({ ok: true, ...roomState, rooms: buildRoomsPayload(viewerIsOwner), onlineUsers: buildGlobalOnlineUsers(viewerIsOwner) });
});

async function processIncomingChatMessage(entry, payload = {}) {
  const targetRoomId = String(payload.roomId || entry.roomId || '').trim();
  if (!targetRoomId || !db.getRoomById(targetRoomId)) {
    return { status: 400, error: 'لست داخل غرفة.' };
  }
  entry.roomId = targetRoomId;
  entry.lastSeenMs = Date.now();
  entry.lastHeartbeat = Date.now();

  const isOwnerOrMod = entry.role === 'site_owner' || canDo(entry.role, 'manage_rooms');
  if (!isOwnerOrMod && db.isBannedFromRoom(targetRoomId, entry.key)) {
    return { status: 403, error: 'تم حظرك من هذه الغرفة ولا يمكنك الإرسال فيها.', extra: { roomBanned: true } };
  }

  const siteSettings = db.getSiteSettings();
  if (Number(siteSettings.global_chat_mute) === 1 && entry.role !== 'site_owner') {
    return { status: 403, error: 'الدردشة العامة مكتومة حالياً بأمر صاحب الموقع.' };
  }

  if ((entry.isFrozen || guestFrozenKeys.has(entry.key)) && entry.role !== 'site_owner') {
    return { status: 403, error: 'أنت مجمد حالياً بأمر المالك ولا يمكنك الإرسال.' };
  }
  const currentRm = db.getRoomById(targetRoomId);
  if (currentRm && Number(currentRm.is_frozen) === 1 && !db.isRoomManager(targetRoomId, entry.userId, entry.role)) {
    return { status: 403, error: 'الغرفة مجمدة مؤقتاً للقراءة فقط.' };
  }

  const mute = entry.role !== 'site_owner' ? db.getActiveMute(entry.key, targetRoomId) : null;
  if (mute) {
    const mins = Math.max(1, Math.ceil((mute.expires_at - Date.now()) / 60000));
    return {
      status: 403,
      error: `تم كتمك مؤقتاً لمدة: ${formatMuteDurationArabic(mins)}`,
      extra: { activeMute: buildSanitizedMutePayload(mute, targetRoomId) }
    };
  }

  const isSenderOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const isSystemOrBot = String(entry.key || '').startsWith('system:');
  const isExemptFromAutoMod = isSenderOwner || isSystemOrBot;

  const msgType = ['text', 'image', 'audio', 'sticker', 'youtube'].includes(payload.msgType) ? payload.msgType : 'text';
  let content = db.sanitizePlainText(String(payload.content || ''), msgType === 'text' ? (isSenderOwner ? 50000 : 10005) : 1000);

  // 1) Strict 3-second consecutive message speed check in RAM (exempts only primary owner & bots/system).
  // Runs before publishing or leveling, regardless of message text, and updates timestamp ONLY for accepted messages.
  if (!isExemptFromAutoMod) {
    const nowFast = Date.now();
    const prevAcceptedAt = Number(lastAcceptedMsgTimeByKey.get(entry.key) || 0);
    if (prevAcceptedAt > 0 && nowFast - prevAcceptedAt < FAST_MSG_COOLDOWN_MS) {
      floodTimestampsByKey.set(entry.key, []);
      roomActivitySpam.delete(entry.key);
      const fastMuteMins = Math.max(1, Number(siteSettings.antiflood_mute_mins) || 5);
      const fastReason = 'إرسال رسائل متتالية بسرعة كبيرة (أقل من 3 ثوانٍ)';
      db.setMute(entry.key, targetRoomId, fastMuteMins * 60 * 1000, 'نظام الحماية التلقائي', fastReason, {
        targetName: entry.name,
        mutedByKey: 'system:antiflood'
      });
      activeMutedKeysTracker.add(entry.key);
      releaseUserMicsInRoom(entry.key, targetRoomId);
      emitMuteStateToUser(entry.key, targetRoomId);
      notifyUserMutedNotification(entry.key, fastMuteMins);
      db.addViolationLog({
        offenderKey: entry.key,
        offenderName: entry.name,
        offenderRole: entry.role,
        penaltyType: 'antiflood_mute',
        reason: fastReason,
        violatingDetail: `فارق زمني ${nowFast - prevAcceptedAt}ms (< ${FAST_MSG_COOLDOWN_MS}ms)`,
        roomId: targetRoomId
      });
      db.addAdminLog({
        actorKey: 'system:antiflood',
        actorName: '🛡️ نظام الحماية Anti-Flood',
        actorRole: 'site_owner',
        action: 'كتم تلقائي (سرعة الإرسال)',
        targetKey: entry.key,
        targetName: entry.name,
        details: `كتم ${fastMuteMins} دقيقة لإرسال رسالتين بفارق أقل من 3 ثوانٍ (${nowFast - prevAcceptedAt}ms)`
      });
      notifyOwnerAdminAction({
        actor: { key: 'system:antiflood', name: 'نظام الحماية التلقائي', role: 'system', email: '' },
        kind: 'penalty',
        actionLabel: `كتم تلقائي (سرعة الإرسال أقل من 3 ثوانٍ — ${formatMuteDurationArabic(fastMuteMins)})`,
        targetKey: entry.key,
        targetName: entry.name
      });
      flushWritesNonBlocking(450);
      return {
        status: 429,
        error: `تم كتمك مؤقتاً لمدة: ${formatMuteDurationArabic(fastMuteMins)}`,
        extra: { autoMuted: true, muteMins: fastMuteMins }
      };
    }
  }

  // 2) Early invocation of existing link & banned-word checks (before publishing or leveling).
  if (msgType === 'text' && !isExemptFromAutoMod && content) {
    if (!canDo(entry.role, 'send_links') && containsUrl(content)) {
      const matchedLink = extractFirstUrl(content);
      const linkMuteMins = Math.max(1, Number(siteSettings.banned_word_mute_mins) || 10);
      const muteReason = 'محاولة إرسال رابط غير مسموح في الغرفة';
      db.setMute(entry.key, targetRoomId, linkMuteMins * 60 * 1000, 'نظام الحماية التلقائي', muteReason, {
        targetName: entry.name,
        mutedByKey: 'system:linkfilter',
        violatingWord: matchedLink
      });
      activeMutedKeysTracker.add(entry.key);
      releaseUserMicsInRoom(entry.key, targetRoomId);
      emitMuteStateToUser(entry.key, targetRoomId);
      notifyUserMutedNotification(entry.key, linkMuteMins);
      db.addViolationLog({
        offenderKey: entry.key,
        offenderName: entry.name,
        offenderRole: entry.role,
        penaltyType: 'blocked_link',
        reason: muteReason,
        violatingDetail: matchedLink,
        roomId: targetRoomId
      });
      db.addAdminLog({
        actorKey: 'system:linkfilter',
        actorName: '🔗 فلتر الروابط المحظورة',
        actorRole: 'site_owner',
        action: 'منع رابط + كتم تلقائي',
        targetKey: entry.key,
        targetName: entry.name,
        details: `كتم ${linkMuteMins} دقيقة • الرابط: "${matchedLink}" • الغرفة: ${targetRoomId}`
      });
      notifyOwnersModerationEvent({
        actorName: '🔗 فلتر الروابط المحظورة',
        actorKey: 'system:linkfilter',
        targetName: entry.name,
        targetKey: entry.key,
        actionType: 'blocked_link_mute',
        reason: muteReason,
        durationMins: linkMuteMins,
        roomId: targetRoomId,
        violatingWord: matchedLink
      });
      notifyOwnerAdminAction({
        actor: { key: 'system:linkfilter', name: 'فلتر الروابط التلقائي', role: 'system', email: '' },
        kind: 'penalty',
        actionLabel: `كتم تلقائي (رابط محظور — ${formatMuteDurationArabic(linkMuteMins)})`,
        targetKey: entry.key,
        targetName: entry.name
      });
      flushWritesNonBlocking(450);
      return {
        status: 403,
        error: `إرسال الروابط غير مسموح لرتبتك الحالية. تم كتمك تلقائياً لمدة ${linkMuteMins} دقيقة.`,
        extra: { autoMuted: true, muteMins: linkMuteMins }
      };
    }

    const maskedResEarly = maskBannedWords(content);
    if (maskedResEarly.matchedWord) {
      const matchedBw = maskedResEarly.matchedWord;
      const matchedRuleBw = maskedResEarly.ruleWord || matchedBw;
      const banWordMuteMins = Math.max(1, Number(siteSettings.banned_word_mute_mins) || 60);
      const safeGenericReason = 'مخالفة قواعد الدردشة التلقائية';
      db.setMute(entry.key, targetRoomId, banWordMuteMins * 60 * 1000, 'نظام الحماية التلقائي', safeGenericReason, {
        targetName: entry.name,
        mutedByKey: 'system:wordfilter',
        violatingWord: matchedBw
      });
      activeMutedKeysTracker.add(entry.key);
      releaseUserMicsInRoom(entry.key, targetRoomId);
      emitMuteStateToUser(entry.key, targetRoomId);
      notifyUserMutedNotification(entry.key, banWordMuteMins);
      db.addViolationLog({
        offenderKey: entry.key,
        offenderName: entry.name,
        offenderRole: entry.role,
        penaltyType: 'banned_word_mute',
        reason: 'استخدام كلمة محظورة في الغرفة',
        violatingDetail: matchedBw,
        roomId: targetRoomId
      });
      const ruleHint = matchedRuleBw && matchedRuleBw !== matchedBw
        ? ` (المطابقة: "${matchedRuleBw}")`
        : '';
      db.addAdminLog({
        actorKey: 'system:wordfilter',
        actorName: '🛡️ فلتر الكلمات المحظورة',
        actorRole: 'site_owner',
        action: 'تشفير كلمة محظورة + كتم تلقائي',
        targetKey: entry.key,
        targetName: entry.name,
        details: `كتم ${banWordMuteMins} دقيقة • الكلمة: "${matchedBw}"${ruleHint} • الغرفة: ${targetRoomId}`
      });
      notifyOwnersModerationEvent({
        actorName: '🛡️ فلتر الكلمات المحظورة',
        actorKey: 'system:wordfilter',
        targetName: entry.name,
        targetKey: entry.key,
        actionType: 'banned_word_mute',
        reason: 'استخدام كلمة محظورة',
        durationMins: banWordMuteMins,
        roomId: targetRoomId,
        violatingWord: matchedBw
      });
      notifyOwnerAdminAction({
        actor: { key: 'system:wordfilter', name: 'فلتر الكلمات التلقائي', role: 'system', email: '' },
        kind: 'penalty',
        actionLabel: `كتم تلقائي (كلمة محظورة — ${formatMuteDurationArabic(banWordMuteMins)})`,
        targetKey: entry.key,
        targetName: entry.name
      });
      flushWritesNonBlocking(450);
      return {
        status: 403,
        error: `تم كتمك تلقائياً لمدة ${formatMuteDurationArabic(banWordMuteMins)} لاستخدام كلمة محظورة.`,
        extra: { autoMuted: true, muteMins: banWordMuteMins }
      };
    }
  }

  // Strict per-user flood protection: maximum 2 messages per second
  const secRl = checkRateLimit(`msg_sec:${entry.key}`, 2, 1000);
  if (!secRl.allowed) {
    return { status: 429, error: 'تم تجاوز الحد المسموح: بحد أقصى رسالتان في الثانية الواحدة.' };
  }

  if (!isExemptFromAutoMod) {
    const now = Date.now();
    if (Number(siteSettings.antiflood_enabled ?? 1) !== 0 && !canDo(entry.role, 'immune')) {
      const maxMsgs = Math.max(2, Number(siteSettings.antiflood_max_msgs) || 6);
      const windowMs = Math.max(3, Number(siteSettings.antiflood_window_sec) || 10) * 1000;
      const muteMins = Math.max(1, Number(siteSettings.antiflood_mute_mins) || 5);
      const prevTimes = (floodTimestampsByKey.get(entry.key) || []).filter((ts) => now - ts <= windowMs);
      prevTimes.push(now);
      floodTimestampsByKey.set(entry.key, prevTimes);
      if (prevTimes.length > maxMsgs) {
        floodTimestampsByKey.set(entry.key, []);
        const floodReason = 'مخالفة قواعد الدردشة التلقائية';
        db.setMute(entry.key, targetRoomId, muteMins * 60 * 1000, 'نظام الحماية التلقائي', floodReason, {
          targetName: entry.name,
          mutedByKey: 'system:antiflood'
        });
        activeMutedKeysTracker.add(entry.key);
        releaseUserMicsInRoom(entry.key, targetRoomId);
        emitMuteStateToUser(entry.key, targetRoomId);
        notifyUserMutedNotification(entry.key, muteMins);
        db.addViolationLog({
          offenderKey: entry.key,
          offenderName: entry.name,
          offenderRole: entry.role,
          penaltyType: 'antiflood_mute',
          reason: 'التكرار المفرط (Anti-Flood)',
          violatingDetail: `تجاوز ${maxMsgs} رسائل خلال ${Math.round(windowMs / 1000)} ثوانٍ (${muteMins} دقيقة)`,
          roomId: targetRoomId
        });
        db.addAdminLog({
          actorKey: 'system:antiflood',
          actorName: '🛡️ نظام الحماية Anti-Flood',
          actorRole: 'site_owner',
          action: 'كتم تلقائي (Anti-Flood)',
          targetKey: entry.key,
          targetName: entry.name,
          details: `كتم ${muteMins} دقيقة لتجاوز ${maxMsgs} رسائل خلال ${Math.round(windowMs / 1000)} ثوانٍ`
        });
        notifyOwnersModerationEvent({
          actorName: '🛡️ نظام الحماية Anti-Flood',
          actorKey: 'system:antiflood',
          targetName: entry.name,
          targetKey: entry.key,
          actionType: 'antiflood_mute',
          reason: 'التكرار المفرط (Anti-Flood)',
          durationMins: muteMins,
          roomId: targetRoomId
        });
        notifyOwnerAdminAction({
          actor: { key: 'system:antiflood', name: 'نظام الحماية Anti-Flood', role: 'system', email: '' },
          kind: 'penalty',
          actionLabel: `كتم تلقائي Anti-Flood (${formatMuteDurationArabic(muteMins)})`,
          targetKey: entry.key,
          targetName: entry.name
        });
        flushWritesNonBlocking(450);
        return { status: 429, error: `تم كتمك مؤقتاً لمدة: ${formatMuteDurationArabic(muteMins)}` };
      }
    }
    const spam = roomActivitySpam.get(entry.key) || { count: 0, resetAt: now + 5000 };
    if (now > spam.resetAt) {
      spam.count = 0;
      spam.resetAt = now + 5000;
    }
    spam.count += 1;
    roomActivitySpam.set(entry.key, spam);
    if (spam.count > 8) {
      return { status: 429, error: 'يرجى التمهل قليلاً قبل إرسال رسالة أخرى.' };
    }
  }

  const mediaUrlRaw = String(payload.mediaUrl || '').trim().slice(0, 500);
  let mediaUrl = mediaUrlRaw;
  if (mediaUrlRaw) {
    const mChk = validateHttpsOrLocalUrl(mediaUrlRaw, { allowDataImage: true });
    if (!mChk.ok) return { status: 400, error: mChk.error };
    mediaUrl = mChk.value;
  }
  const clientMsgId = String(payload.clientMsgId || '').slice(0, 80);
  let mentionedUserId = payload.mentionedUserId ? String(payload.mentionedUserId).trim().slice(0, 80) : null;
  let mentionedUserName = db.sanitizePlainText(String(payload.mentionedUserName || '').replace(/^@+/, ''), 60);
  const isAdminNotice =
    Boolean(payload.isAdminNotice) &&
    !entry.isGuest &&
    (entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email) || isOwnerEntryOrEmail(entry) || canDo(entry.role, 'access_panel'));

  // Route ALL admin announcements exclusively to the top-right floating card (never into room chat history).
  if (isAdminNotice && msgType === 'text') {
    const bcResult = dispatchGlobalAdminBroadcast(entry, {
      title: payload.title || '📢 إعلان إداري',
      content
    });
    if (!bcResult.ok) return { status: bcResult.status || 400, error: bcResult.error };
    flushWritesNonBlocking(450);
    return { status: 200, data: { ok: true, broadcastOnly: true, broadcast: bcResult.broadcast } };
  }

  if (entry.isGuest && Number(siteSettings.guest_can_chat) === 0) {
    return { status: 403, error: 'الكتابة في الغرف العامة مقيّدة حالياً للأعضاء المسجلين فقط.' };
  }
  if (msgType === 'image' && entry.isGuest && Number(siteSettings.lock_guest_images) === 1) {
    return { status: 403, error: 'تم إقفال إرسال الصور للزوار من قبل المالك.' };
  }
  if (msgType === 'image' || msgType === 'sticker' || msgType === 'audio') {
    if (entry.role !== 'site_owner' && !canDo(entry.role, 'chat_media')) {
      return { status: 403, error: 'إرسال الصور والملصقات والصوتيات غير متاح لرتبتك الحالية.' };
    }
    if (!canPassSettingThreshold(entry, 'min_rank_chat_media', 'member')) {
      return { status: 403, error: 'إرسال الصور والملصقات والصوتيات مقيّد لرتبة أعلى من رتبتك.' };
    }
  }
  let videoMeta = null;
  if (msgType === 'youtube') {
    if (Number(siteSettings.feat_youtube) === 0 && entry.role !== 'site_owner') {
      return { status: 403, error: 'ميزة اليوتيوب متوقفة مؤقتاً من قبل المالك.' };
    }
    if (entry.role !== 'site_owner' && !canDo(entry.role, 'youtube')) {
      return { status: 403, error: 'مشاركة مقاطع يوتيوب في الدردشة غير متاحة لرتبتك الحالية.' };
    }
    const rawVid = String(payload.videoMeta?.videoId || payload.videoId || '').trim();
    if (!/^[a-zA-Z0-9_-]{11}$/.test(rawVid)) {
      return { status: 400, error: 'معرف فيديو اليوتيوب غير صالح.' };
    }
    const ytTitle = db.sanitizePlainText(String(payload.videoMeta?.title || content || 'فيديو يوتيوب'), 120) || 'فيديو يوتيوب';
    const ytAuthor = db.sanitizePlainText(String(payload.videoMeta?.author || 'YouTube'), 60) || 'YouTube';
    const ytDuration = db.sanitizePlainText(String(payload.videoMeta?.duration || 'فيديو'), 24) || 'فيديو';
    const ytThumb = `https://i.ytimg.com/vi/${rawVid}/hqdefault.jpg`;
    videoMeta = {
      videoId: rawVid,
      title: ytTitle,
      author: ytAuthor,
      duration: ytDuration,
      thumbnail: ytThumb
    };
    content = ytTitle;
    mediaUrl = ytThumb;
  }
  if (msgType === 'text' && !content) {
    return { status: 400, error: 'الرسالة فارغة.' };
  }
  if (msgType === 'text' && !isSenderOwner) {
    const maxMsgLen = entry.isGuest
      ? Math.max(1, Math.min(10000, Math.floor(Number(siteSettings.max_msg_length_guest) || 150)))
      : Math.max(1, Math.min(10000, Math.floor(Number(siteSettings.max_msg_length_member) || 400)));
    if (content.length > maxMsgLen) {
      return { status: 400, error: `الحد الأقصى لعدد أحرف الرسالة لرتبتك هو ${maxMsgLen} حرفاً.` };
    }
  }

  if (msgType !== 'text') {
    mentionedUserId = null;
    mentionedUserName = '';
  } else if (mentionedUserId) {
    let resolvedName = mentionedUserName;
    if (mentionedUserId === 'system:welcomebot') {
      resolvedName = String(siteSettings.welcome_bot_name || 'النظام').trim();
    } else if (mentionedUserId === 'system:quizbot') {
      resolvedName = '🤖 بوت المسابقات';
    } else if (mentionedUserId.startsWith('virtual:')) {
      const vm = getActiveVirtualMembersForRooms().find((v) => v.key === mentionedUserId);
      if (vm?.name) resolvedName = vm.name;
    } else if (mentionedUserId.startsWith('user:')) {
      const u = db.findUserById(Number(mentionedUserId.slice(5)));
      if (u) resolvedName = db.getEffectiveName(u);
    } else {
      const o = onlinePresenceMap.get(mentionedUserId);
      if (o?.name) resolvedName = o.name;
      if (!resolvedName && mentionedUserId.startsWith('guest:')) {
        const g = db.findGuestByKey(mentionedUserId);
        if (g?.name) resolvedName = g.name;
      }
    }
    const checkCandidate = String(resolvedName || mentionedUserName || '').replace(/^@+/, '').trim();
    if (!checkCandidate || (!textContainsMemberName(content, checkCandidate) && !textContainsNormalizedBotName(content, checkCandidate))) {
      mentionedUserId = null;
      mentionedUserName = '';
    } else {
      mentionedUserName = checkCandidate;
    }
  }

  let matchedBannedWord = null;
  let matchedBannedRuleWord = null;
  // Note: maskBannedWords already executed once above (before publishing/leveling) and returned early on match.
  if ((msgType === 'image' || msgType === 'audio') && !mediaUrl) {
    return { status: 400, error: 'الملف غير موجود.' };
  }
  if (msgType === 'sticker' && !content && !mediaUrl) {
    return { status: 400, error: 'الملصق فارغ.' };
  }

  const allowNameStyle = canPassSettingThreshold(entry, 'min_rank_name_style', 'member');
  const allowMsgStyle = canPassSettingThreshold(entry, 'min_rank_msg_style', 'member');
  const isGhostOnly =
    entry.role !== 'site_owner' &&
    (Boolean(entry.isGhosted) || Boolean(entry.isShadowMuted) || guestShadowMutedKeys.has(entry.key));
  const rawReply = payload.replyTo && typeof payload.replyTo === 'object' ? payload.replyTo : null;
  const replyTo = rawReply && rawReply.senderName && rawReply.content
    ? {
        id: rawReply.id ? String(rawReply.id).slice(0, 60) : '',
        senderName: db.sanitizePlainText(String(rawReply.senderName || ''), 40),
        senderKey: String(rawReply.senderKey || '').slice(0, 80),
        content: db.sanitizePlainText(String(rawReply.content || ''), 160)
      }
    : null;

  const defFont = normalizeProfileFont(siteSettings.default_msg_font_family || siteSettings.font_family || 'Cairo');
  const defStyle = normalizeFontStyle(siteSettings.default_msg_font_style || 'Normal');
  const defSize = Math.max(12, Math.min(20, Number(siteSettings.default_msg_font_size || siteSettings.font_size) || 14));
  const defTextColor = String(siteSettings.default_msg_text_color || '').trim();
  const useCustomColor = Boolean(allowMsgStyle && entry.hasCustomMsgColor);
  const useCustomFont = Boolean(allowMsgStyle && entry.hasCustomMsgFont);
  const useCustomStyle = Boolean(allowMsgStyle && entry.hasCustomMsgStyle);
  const useCustomSize = Boolean(allowMsgStyle && entry.hasCustomMsgSize);

  const senderChatLevel = entry.isGuest
    ? 1
    : (entry.userId ? Math.max(1, Number(getUserChatLevelValue(entry.key)) || 1) : 1);

  const msg = db.addMessage({
    roomId: targetRoomId,
    senderKey: entry.key,
    senderName: entry.name,
    senderRole: entry.role,
    level: senderChatLevel,
    chatLevel: senderChatLevel,
    nameColor: allowNameStyle ? (entry.nameBgColor ? entry.nameColor : ensureDarkReadableColor(entry.nameColor, '#0f172a')) : '#0f172a',
    textColor: useCustomColor ? ensureDarkReadableColor(entry.textColor, '#0f172a') : defTextColor,
    msgCustomColor: useCustomColor,
    msgCustomFont: useCustomFont,
    msgCustomStyle: useCustomStyle,
    msgCustomSize: useCustomSize,
    nameBgColor: allowNameStyle ? entry.nameBgColor : '',
    neonColor: allowNameStyle ? entry.neonColor : '',
    fontFamily: useCustomFont ? normalizeProfileFont(entry.fontFamily) : defFont,
    fontStyle: useCustomStyle ? normalizeFontStyle(entry.fontStyle) : defStyle,
    nameFontStyle: allowNameStyle ? normalizeFontStyle(entry.nameFontStyle || entry.fontStyle) : 'Normal',
    fontSize: useCustomSize ? Math.max(13, Math.min(18, Number(entry.fontSize) || 14)) : defSize,
    nameFontSize: allowNameStyle ? Math.max(13, Math.min(18, Number(entry.nameFontSize) || 14)) : 14,
    nameStyleMode: allowNameStyle ? entry.nameStyleMode || 'solid' : 'solid',
    nameGradient: allowNameStyle ? entry.nameGradient || 'gold_royal' : 'gold_royal',
    avatarUrl: entry.avatarUrl,
    avatarFrame: entry.avatarFrame,
    nameplateStyle: entry.nameplateStyle,
    nameShine: entry.nameShine,
    nameAnim: entry.nameAnim || 'none',
    nameAnimSpeed: entry.nameAnimSpeed || 'normal',
    vipWings: entry.vipWings,
    isAdminNotice,
    isGhostOnly,
    msgType,
    content,
    mediaUrl,
    videoMeta,
    mentionedUserId,
    mentionedUserName,
    replyTo,
    clientMsgId
  });

  if (isGhostOnly) {
    return { status: 200, data: { ok: true, id: msg.id, message: msg } };
  }

  // Record accepted message timestamp ONLY after passing all auto-mod checks and being added.
  if (!isExemptFromAutoMod) {
    lastAcceptedMsgTimeByKey.set(entry.key, Date.now());
  }

  if (matchedBannedWord) {
    const banWordMuteMins = Math.max(1, Number(siteSettings.banned_word_mute_mins) || 60);
    const safeGenericReason = 'مخالفة قواعد الدردشة التلقائية';
    db.setMute(entry.key, targetRoomId, banWordMuteMins * 60 * 1000, 'نظام الحماية التلقائي', safeGenericReason, {
      targetName: entry.name,
      mutedByKey: 'system:wordfilter',
      violatingWord: matchedBannedWord
    });
    activeMutedKeysTracker.add(entry.key);
    releaseUserMicsInRoom(entry.key, targetRoomId);
    emitMuteStateToUser(entry.key, targetRoomId);
    notifyUserMutedNotification(entry.key, banWordMuteMins);
    db.addViolationLog({
      offenderKey: entry.key,
      offenderName: entry.name,
      offenderRole: entry.role,
      penaltyType: 'banned_word_mute',
      reason: 'استخدام كلمة محظورة في الغرفة',
      violatingDetail: matchedBannedWord,
      roomId: targetRoomId
    });
    const ruleHint = matchedBannedRuleWord && matchedBannedRuleWord !== matchedBannedWord
      ? ` (المطابقة: "${matchedBannedRuleWord}")`
      : '';
    db.addAdminLog({
      actorKey: 'system:wordfilter',
      actorName: '🛡️ فلتر الكلمات المحظورة',
      actorRole: 'site_owner',
      action: 'تشفير كلمة محظورة + كتم تلقائي',
      targetKey: entry.key,
      targetName: entry.name,
      details: `كتم ${banWordMuteMins} دقيقة • الكلمة: "${matchedBannedWord}"${ruleHint} • الغرفة: ${targetRoomId}`
    });
    notifyOwnersModerationEvent({
      actorName: '🛡️ فلتر الكلمات المحظورة',
      actorKey: 'system:wordfilter',
      targetName: entry.name,
      targetKey: entry.key,
      actionType: 'banned_word_mute',
      reason: 'استخدام كلمة محظورة',
      durationMins: banWordMuteMins,
      roomId: targetRoomId,
      violatingWord: matchedBannedWord
    });
    notifyOwnerAdminAction({
      actor: { key: 'system:wordfilter', name: 'فلتر الكلمات التلقائي', role: 'system', email: '' },
      kind: 'penalty',
      actionLabel: `كتم تلقائي (كلمة محظورة — ${formatMuteDurationArabic(banWordMuteMins)})`,
      targetKey: entry.key,
      targetName: entry.name
    });
    db.flushWrites().catch(() => {});
    return { status: 200, data: { ok: true, id: msg.id, message: msg, autoMuted: true, muteMins: banWordMuteMins } };
  }

  let rubyRewardResult = null;
  if (msgType === 'text' && !entry.isGuest && entry.userId) {
    const nowTs = Date.now();
    const normBody = normalizeArabicText(content);
    const rewardKey = String(entry.userId);
    const prevReward = lastMessageRewardByUser.get(rewardKey);
    const isDuplicateMsg = prevReward && prevReward.text === normBody;
    const tooFast = prevReward && nowTs - prevReward.at < 3000;
    if (normBody.length > 0 && !isDuplicateMsg && !tooFast) {
      lastMessageRewardByUser.set(rewardKey, { text: normBody, at: nowTs });
      db.incrementActivityPoints({
        userId: entry.userId,
        roomId: targetRoomId,
        userDelta: 2,
        roomDelta: 2
      });
      entry.activityPoints = (Number(entry.activityPoints) || 0) + 2;
      rubyRewardResult = db.processMessageAutoRubyReward(entry.userId, nowTs);
      if (rubyRewardResult?.awarded) {
        entry.coins = rubyRewardResult.coins;
      }

      const promo = db.checkAndApplyAutoPromotion(entry.userId);
      if (promo?.promoted) {
        entry.role = promo.newRole;
        const pRank = promo.rank || db.getRankByKey(promo.newRole);
        emitRoomNoticeMessage(
          targetRoomId,
          `🎖️ تهانينا! تمت ترقية "${entry.name}" تلقائياً إلى رتبة (${pRank.icon} ${pRank.label}) لتفاعله النشط!`
        );
        const promoNotif = db.addNotification({
          targetKey: entry.key,
          title: `🎖️ ترقية تلقائية إلى ${pRank.label}!`,
          body: `مبارك! وصلت نقاط تفاعلك إلى ${entry.activityPoints} وتمت ترقيتك تلقائياً إلى "${pRank.label}".`,
          category: 'system'
        });
        emitNotificationToUser(null, entry.key, promoNotif);
        syncUserPresence(entry.userId);
      } else {
        // Ultra-light self-only patch (never broadcasts full online list or Top list per message!)
        emitToUserKey(entry.key, 'session_patch', {
          key: entry.key,
          activityPoints: entry.activityPoints,
          coins: entry.coins
        });
      }
    }
  }

  let levelProgressResult = null;
  if (!entry.isGuest && entry.userId) {
    levelProgressResult = processUserChatLevelOnMessage(entry, targetRoomId);
  }

  if (msgType === 'text') {
    checkQuizBotAnswer(entry, content);
    const incomingUserTz = String(payload?.userTimeZone || payload?.user_timezone || payload?.timezone || 'UTC').trim().slice(0, 64) || 'UTC';
    maybeHandleWelcomeBotMention(entry, targetRoomId, content, {
      mentionedUserId,
      messageId: msg?.id,
      userTimeZone: incomingUserTz,
      replyTo
    }).catch(() => {});
  }

  if (msgType === 'text' && content && content.length >= 2) {
    const mentionedKeys = new Set();
    if (
      mentionedUserId &&
      mentionedUserId !== entry.key &&
      !mentionedUserId.startsWith('system:') &&
      !mentionedUserId.startsWith('virtual:')
    ) {
      mentionedKeys.add(mentionedUserId);
    } else if (!mentionedUserId && onlinePresenceMap.size > 1) {
      for (const other of onlinePresenceMap.values()) {
        if (other.key === entry.key || isStealthEntry(other)) continue;
        const n1 = String(other.name || '').trim();
        const n2 = String(other.username || '').trim();
        if (textContainsMemberName(content, n1) || textContainsMemberName(content, n2)) {
          mentionedKeys.add(other.key);
        }
      }
    }
    for (const tKey of mentionedKeys) {
      const mentionPayload = {
        fromKey: entry.key,
        fromName: entry.name,
        fromAvatar: entry.avatarUrl || '',
        fromRole: entry.role || 'member',
        roomId: targetRoomId,
        msgId: msg.id,
        mentionedUserId: tKey,
        content: content.slice(0, 120)
      };
      db.patchUserStateDoc(tKey, {
        lastMentionAt: Date.now(),
        lastMentionData: mentionPayload
      });
      emitToUserKey(tKey, 'mention_alert', mentionPayload);
    }
  }

  return {
    status: 200,
    data: {
      ok: true,
      id: msg.id,
      message: msg,
      rubyReward: rubyRewardResult,
      levelProgress: levelProgressResult,
      user: !entry.isGuest && entry.userId ? mapUserRow(db.findUserById(entry.userId)) : undefined
    }
  };
}

app.post('/api/chat/messages', requireAuth, async (req, res) => {
  try {
    const payload = req.body || {};
    const entry = resolveOnlineSessionFromRequest(req, payload.roomId || null);
    const result = await processIncomingChatMessage(entry, payload);
    if (result.error) {
      return res.status(result.status || 400).json({ error: result.error, ...(result.extra || {}) });
    }
    return res.json(result.data);
  } catch (err) {
    console.error('POST /api/chat/messages error:', err);
    return res.status(500).json({ error: 'فشل إرسال الرسالة.' });
  }
});

app.post('/api/chat/messages/:id/react', requireAuth, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req);
  if (!checkRateLimit(`react:${entry.key}`, 35, 10000).allowed) {
    return res.status(429).json({ error: 'تم التفاعل بسرعة كبيرة، انتظر ثوانٍ قليلة.' });
  }
  const msgId = String(req.params.id || '').trim();
  const reaction = String(req.body?.reaction || '').trim();
  if (!['heart', 'ok', 'broken', 'laugh', 'fire'].includes(reaction)) {
    return res.status(400).json({ error: 'نوع التفاعل غير صالح.' });
  }
  const updated = db.toggleMessageReaction(msgId, reaction, entry.key);
  if (!updated) return res.status(404).json({ error: 'الرسالة غير موجودة.' });
  recordUpdatedMessage(updated.id || msgId);
  await db.flushWrites();
  return res.json({ ok: true, message: updated });
});

app.delete('/api/chat/messages/:id', requireAuth, async (req, res) => {
  if (!req.authUser.isGuest) {
    const fresh = await refreshReqAuthUserFromDb(req);
    if (!fresh || fresh.banned) return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  const entry = resolveOnlineSessionFromRequest(req);
  const msgId = String(req.params.id || '').trim();
  const roomId = String(req.query?.roomId || entry.roomId || '').trim();
  if (!roomId || !msgId) return res.status(400).json({ error: 'بيانات ناقصة.' });

  const isSupreme = db.isSupremeOwnerEmail(entry.email) || entry.role === 'site_owner';
  const isMgr =
    isSupreme ||
    db.isRoomManager(roomId, entry.userId, entry.role) ||
    canDo(entry.role, 'delete_msg') ||
    canDo(entry.role, 'clear_room');
  const roomMsgs = db.getRoomMessages(roomId, 200);
  const target = roomMsgs.find((m) => String(m.id) === msgId || String(m.doc_id) === msgId);
  if (!target) return res.status(404).json({ error: 'الرسالة غير موجودة.' });
  if (!isMgr && target.sender_key !== entry.key) {
    return res.status(403).json({ error: 'ليست لديك صلاحية حذف هذه الرسالة.' });
  }
  if (target.sender_key !== entry.key && !isSupreme) {
    const check = canModerateWithImmunity(entry, target.sender_key);
    if (!check.allowed) return res.status(403).json({ error: check.reason });
  }
  db.deleteMessageById(msgId);
  recordDeletedMessage(target.id || msgId);
  if (target.sender_key !== entry.key) {
    db.addAdminLog({
      actorKey: entry.key,
      actorName: entry.name,
      actorRole: entry.role,
      action: 'حذف رسالة',
      targetKey: target.sender_key,
      targetName: target.sender_name || target.sender_key,
      details: roomId
    });
  }
  await db.flushWrites();
  return res.json({ ok: true, msgId: String(target.id || msgId) });
});

app.post('/api/chat/typing', requireAuth, (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  if (!entry || !entry.roomId || isStealthEntry(entry)) return res.json({ ok: true });
  const isTyping = Boolean(req.body?.isTyping);
  entry.typingInRoom = isTyping ? entry.roomId : '';
  entry.typingAt = isTyping ? Date.now() : 0;
  db.syncOnlinePresenceDoc(buildPublicPresenceDoc(entry));
  broadcastTypingUsers(entry.roomId);
  return res.json({ ok: true });
});

app.post('/api/chat/stealth', requireAuth, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req);
  if (entry.role !== 'site_owner' && !db.isSupremeOwnerEmail(entry.email) && !canDo(entry.role, 'stealth')) {
    return res.status(403).json({ error: 'وضع التخفي غير متاح لرتبتك الحالية.' });
  }
  const enabled = Boolean(req.body?.enabled);
  const resStealth = db.setUserStealth(entry.userId, enabled);
  if (resStealth?.error) return res.status(400).json({ error: resStealth.error });
  syncUserPresence(entry.userId);
  db.patchUserStateDoc(entry.key, { isStealth: enabled, isHidden: enabled });
  await db.flushWrites();
  return res.json({ ok: true, isStealth: enabled, isHidden: enabled });
});

app.post('/api/chat/mics/take', requireAuth, (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!roomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
  if (Number(db.getSiteSettings().feat_mics) === 0 && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'نظام المايكات الصوتية متوقف مؤقتاً من قبل المالك.' });
  }
  if (entry.role !== 'site_owner' && !canDo(entry.role, 'mic')) {
    return res.status(403).json({ error: 'صعود المايكات غير متاح لرتبتك الحالية.' });
  }
  if (!canPassSettingThreshold(entry, 'min_rank_mic', 'guest')) {
    return res.status(403).json({ error: 'صعود المايكات مقيّد حالياً لرتبة أعلى من رتبتك.' });
  }
  if ((entry.isFrozen || guestFrozenKeys.has(entry.key)) && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'حسابك مجمد حالياً ولا يمكنك صعود المايك.' });
  }
  const rm = db.getRoomById(roomId);
  if (!rm || rm.mics_enabled === 0) return res.status(403).json({ error: 'المايكات معطلة في هذه الغرفة.' });
  if (Number(rm.is_frozen) === 1 && !db.isRoomManager(roomId, entry.userId, entry.role)) {
    return res.status(403).json({ error: 'الغرفة مجمدة مؤقتاً.' });
  }
  const slotNum = Number(req.body?.slot);
  if (slotNum < 1 || slotNum > 5) return res.status(400).json({ error: 'رقم مايك غير صالح.' });

  const slots = ensureRoomMicSlots(roomId);
  const targetSlot = slots.find((s) => s.slot === slotNum);
  if (!targetSlot) return res.status(404).json({ error: 'المايك غير موجود.' });
  if (targetSlot.holderKey && targetSlot.holderKey !== entry.key) {
    return res.status(409).json({ error: 'هذا المايك محجوز حالياً.' });
  }
  for (const s of slots) {
    if (s.holderKey === entry.key && s.slot !== slotNum) {
      s.holderKey = null;
      s.holderSocketId = null;
      s.holderName = null;
      s.holderRole = null;
      s.holderAvatar = null;
      s.isSelfMuted = false;
      s.isAdminMuted = false;
      s.isSpeaking = false;
      s.speakingLevel = 0;
    }
  }
  targetSlot.holderKey = entry.key;
  targetSlot.holderSocketId = entry.key;
  targetSlot.holderName = entry.name;
  targetSlot.holderRole = entry.role;
  targetSlot.holderAvatar = entry.avatarUrl || '';
  targetSlot.isSelfMuted = false;
  targetSlot.isAdminMuted = false;
  targetSlot.isSpeaking = true;
  targetSlot.speakingLevel = 0;
  syncRoomMicsToFirestore(roomId);
  return res.json({ ok: true, slot: slotNum, slots: getPublicMicSlots(roomId) });
});

app.post('/api/chat/mics/leave', requireAuth, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (roomId) {
    releaseUserMicsInRoom(entry.key, roomId);
    await db.flushWrites();
  }
  const rm = roomId ? db.getRoomById(roomId) : null;
  return res.json({
    ok: true,
    slots: roomId ? getPublicMicSlots(roomId) : [],
    room: rm ? db.sanitizeRoomForPublic(rm) : null
  });
});

app.post('/api/chat/mics/self-mute', requireAuth, (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!roomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
  const slots = ensureRoomMicSlots(roomId);
  let changed = false;
  for (const s of slots) {
    if (s.holderKey === entry.key) {
      s.isSelfMuted = Boolean(req.body?.muted);
      s.isSpeaking = !s.isSelfMuted && !s.isAdminMuted;
      changed = true;
    }
  }
  if (changed) syncRoomMicsToFirestore(roomId);
  return res.json({ ok: true, slots: getPublicMicSlots(roomId) });
});

app.post('/api/chat/mics/admin-mute', requireAuth, async (req, res) => {
  if (!req.authUser.isGuest) {
    const fresh = await refreshReqAuthUserFromDb(req);
    if (!fresh || fresh.banned) return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!roomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
  const isMgr = db.isRoomManager(roomId, entry.userId, entry.role) || canDo(entry.role, 'mute');
  if (!isMgr) return res.status(403).json({ error: 'صلاحية غير كافية.' });
  const slots = ensureRoomMicSlots(roomId);
  const targetSlot = slots.find((s) => s.slot === Number(req.body?.slot));
  if (!targetSlot || !targetSlot.holderKey) return res.status(404).json({ error: 'المايك فارغ.' });
  if (targetSlot.holderKey !== entry.key) {
    const check = canModerateWithImmunity(entry, targetSlot.holderKey, { checkImmunePerm: true });
    if (!check.allowed) return res.status(403).json({ error: check.reason });
  }
  targetSlot.isAdminMuted = Boolean(req.body?.muted);
  targetSlot.isSpeaking = !targetSlot.isSelfMuted && !targetSlot.isAdminMuted;
  db.patchUserStateDoc(targetSlot.holderKey, { micForceMuteAt: Date.now(), micForceMuted: targetSlot.isAdminMuted });
  emitToUserKey(targetSlot.holderKey, 'user_state', { micForceMuteAt: Date.now(), micForceMuted: targetSlot.isAdminMuted });
  syncRoomMicsToFirestore(roomId);
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: targetSlot.isAdminMuted ? 'كتم مايك' : 'فتح مايك',
    targetKey: targetSlot.holderKey,
    targetName: targetSlot.holderName || targetSlot.holderKey,
    details: `مايك #${targetSlot.slot} (${roomId})`
  });
  await db.flushWrites();
  emitAdminSyncEvent('mic_action', { roomId, targetKey: targetSlot.holderKey, action: 'admin_mute' });
  return res.json({ ok: true, slots: getPublicMicSlots(roomId) });
});

app.post('/api/chat/mics/kick', requireAuth, async (req, res) => {
  if (!req.authUser.isGuest) {
    const fresh = await refreshReqAuthUserFromDb(req);
    if (!fresh || fresh.banned) return res.status(403).json({ error: 'جلسة غير صالحة أو محظورة.' });
  }
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!roomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
  const isMgr = db.isRoomManager(roomId, entry.userId, entry.role) || canDo(entry.role, 'kick') || canDo(entry.role, 'mute');
  if (!isMgr) return res.status(403).json({ error: 'صلاحية غير كافية.' });
  const slots = ensureRoomMicSlots(roomId);
  const reqSlot = Number(req.body?.slot);
  const reqTargetKey = String(req.body?.targetKey || '').trim();
  const targetSlot = (Number.isFinite(reqSlot) && reqSlot > 0)
    ? slots.find((s) => s.slot === reqSlot)
    : (reqTargetKey ? slots.find((s) => s.holderKey === reqTargetKey) : null);
  if (!targetSlot || !targetSlot.holderKey) return res.status(404).json({ error: 'العضو غير متواجد على المايك حالياً.' });
  if (targetSlot.holderKey !== entry.key) {
    const check = canModerateWithImmunity(entry, targetSlot.holderKey, { checkImmunePerm: true });
    if (!check.allowed) return res.status(403).json({ error: check.reason });
  }
  const kickedKey = targetSlot.holderKey;
  const kickedName = targetSlot.holderName || kickedKey;
  targetSlot.holderKey = null;
  targetSlot.holderSocketId = null;
  targetSlot.holderName = null;
  targetSlot.holderRole = null;
  targetSlot.holderAvatar = null;
  targetSlot.isSelfMuted = false;
  targetSlot.isAdminMuted = false;
  targetSlot.isSpeaking = false;
  targetSlot.speakingLevel = 0;
  db.patchUserStateDoc(kickedKey, { micKickedAt: Date.now(), micKickedBy: entry.name });
  emitToUserKey(kickedKey, 'user_state', { micKickedAt: Date.now(), micKickedBy: entry.name });
  syncRoomMicsToFirestore(roomId);
  clearRoomYoutubeIfStartedBy(roomId, kickedKey);
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'إنزال من المايك',
    targetKey: kickedKey,
    targetName: kickedName,
    details: `مايك #${targetSlot.slot} (${roomId})`
  });
  emitAdminSyncEvent('mic_action', { roomId, targetKey: kickedKey, action: 'kick_mic' });
  await db.flushWrites();
  const rm = db.getRoomById(roomId);
  return res.json({ ok: true, slots: getPublicMicSlots(roomId), room: rm ? db.sanitizeRoomForPublic(rm) : null });
});

app.post('/api/chat/mics/speaking', requireAuth, (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const roomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!roomId) return res.json({ ok: true });
  const slotNum = Number(req.body?.slot) || 0;
  const level = Math.max(0, Math.min(1, Number(req.body?.level) || 0));
  const slots = ensureRoomMicSlots(roomId);
  const target = slots.find((s) => s.slot === slotNum && s.holderKey === entry.key);
  if (target) {
    target.speakingLevel = level;
    syncRoomMicsToFirestore(roomId);
  }
  return res.json({ ok: true });
});

app.post('/api/chat/webrtc/signal', requireAuth, (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const { type, toKey, slot, sdp, candidate, roomId } = req.body || {};
  const cleanType = ['ready', 'offer', 'answer', 'ice'].includes(type) ? type : '';
  if (!cleanType) return res.status(400).json({ error: 'نوع إشارة غير صالح.' });
  const targetRoomId = String(roomId || entry.roomId || 'general');
  const sigObj = {
    type: cleanType,
    roomId: targetRoomId,
    fromKey: entry.key,
    fromName: entry.name,
    toKey: String(toKey || ''),
    slot: Number(slot) || 1,
    sdp: sdp || null,
    candidate: candidate || null,
    createdAtMs: Date.now()
  };
  const signalId = db.pushWebRtcSignalDoc(sigObj);
  sigObj.id = signalId;
  if (sigObj.toKey) {
    emitToUserKey(sigObj.toKey, 'webrtc_signal', sigObj);
  } else if (io) {
    io.to(targetRoomId).emit('webrtc_signal', sigObj);
  }
  setTimeout(() => {
    db.deleteWebRtcSignalDoc(signalId);
  }, 45000);
  return res.json({ ok: true, id: signalId });
});

app.post('/api/chat/youtube', requireAuth, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const targetRoomId = String(req.body?.roomId || entry.roomId || '').trim();
  if (!targetRoomId) return res.status(400).json({ error: 'الغرفة مطلوبة.' });
  if (Number(db.getSiteSettings().feat_youtube) === 0 && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'ميزة اليوتيوب متوقفة مؤقتاً من قبل المالك.' });
  }
  const currentRoom = db.getRoomById(targetRoomId);
  if (!currentRoom) return res.status(404).json({ error: 'الغرفة غير موجودة.' });

  const isMgr = db.isRoomManager(targetRoomId, entry.userId, entry.role);
  const slots = ensureRoomMicSlots(targetRoomId);
  const isOnMic = slots.some((s) => s.holderKey === entry.key);
  const rawUrl = String(req.body?.url || '').trim();
  const videoId = rawUrl === '' ? '' : extractYouTubeId(rawUrl);
  if (rawUrl !== '' && !videoId) {
    return res.status(400).json({ error: 'رابط يوتيوب غير صالح. استخدم البحث بالاسم أو رابط فيديو صحيح.' });
  }
  if (videoId !== '') {
    if (!isOnMic) {
      return res.status(403).json({ error: 'تشغيل أغنية يوتيوب متاح للمتحدثين على المايك (المذيع) فقط.' });
    }
    if (!isMgr && entry.role !== 'site_owner' && !canDo(entry.role, 'youtube')) {
      return res.status(403).json({ error: 'تشغيل ومشاركة يوتيوب غير متاحة لرتبتك الحالية.' });
    }
  }
  const isFrozen = (entry.isFrozen || guestFrozenKeys.has(entry.key)) && entry.role !== 'site_owner';
  const isMuted = Boolean(db.getActiveMute(entry.key, targetRoomId));
  if (!isMgr && (isFrozen || isMuted)) {
    return res.status(403).json({ error: 'لا يمكنك تشغيل أو تعديل يوتيوب أثناء التجميد أو الكتم.' });
  }
  if (videoId === '' && !isMgr && !isOnMic && currentRoom.youtube_by_key !== entry.key) {
    return res.status(403).json({ error: 'يمكن لمن شغّل المقطع أو المتحدث على المايك أو الإدارة فقط إيقاف التشغيل.' });
  }

  const resolvedMiniMode = req.body?.miniMode !== undefined ? Boolean(req.body?.miniMode) : true;
  const cleanTitle = String(req.body?.title || (videoId ? 'مقطع يوتيوب الغرفة' : '')).slice(0, 120);
  const updated = db.setRoomYoutube(targetRoomId, {
    videoId,
    title: cleanTitle,
    isPlaying: Boolean(videoId && req.body?.isPlaying !== false),
    miniMode: Boolean(videoId && resolvedMiniMode),
    startedByKey: entry.key,
    startedByName: entry.name
  });
  if (!updated) return res.status(500).json({ error: 'تعذر تحديث يوتيوب.' });
  const pub = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
  if (io && pub) {
    io.to(targetRoomId).emit('room_updated', pub);
    io.to(targetRoomId).emit('youtube_state', {
      roomId: targetRoomId,
      videoId: pub.youtube_video_id || '',
      title: pub.youtube_title || '',
      isPlaying: Boolean(pub.youtube_is_playing),
      startedByKey: pub.youtube_by_key || '',
      startedByName: pub.youtube_by_name || '',
      updatedAt: pub.youtube_updated_at || Date.now()
    });
  }
  broadcastRoomsList();
  await db.flushWrites();
  return res.json({ ok: true, room: pub });
});

app.post('/api/chat/quiz/toggle', requireBotAccess, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req, req.body?.roomId || null);
  const targetRoomId = String(req.body?.roomId || entry.roomId || 'competitions').trim();
  if (!db.getRoomById(targetRoomId)) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const enabled = Boolean(req.body?.enabled);
  const reward = Math.max(10, Math.min(5000, Number(db.getSiteSettings().quiz_reward_coins) || 100));
  if (enabled) startQuizBotInRoom(targetRoomId, reward, { exclusive: true, forceRestart: true });
  else stopQuizBotInRoom(targetRoomId);
  await db.flushWrites();
  return res.json({
    ok: true,
    active: enabled,
    room: db.sanitizeRoomForPublic(db.getRoomById(targetRoomId)),
    settings: db.getPublicSiteSettings()
  });
});

// ==========================================
// PRIVATE MESSAGES (ISOLATED FROM GENERAL NOTIFICATIONS)
// ==========================================
app.post('/api/pm/send', requireAuth, async (req, res) => {
  const entry = resolveOnlineSessionFromRequest(req);
  const { toKey, toName, content } = req.body || {};
  const clean = db.sanitizePlainText(String(content || ''), 800);
  if (!toKey || !clean) return res.status(400).json({ error: 'الرسالة أو المستلم مفقود.' });
  const settings = db.getSiteSettings();
  if (Number(settings.global_chat_mute) === 1 && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'الدردشة مكتومة حالياً بأمر صاحب الموقع.' });
  }
  if (Number(settings.feat_pm) === 0 && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'الرسائل الخاصة متوقفة مؤقتاً من قبل المالك.' });
  }
  if (Number(settings.pm_locked_all) === 1 && !isStaffPmExempt(entry)) {
    return res.status(403).json({ error: 'الرسائل الخاصة مقفلة مؤقتاً للجميع من قبل المالك (متاحة للإدارة فقط).' });
  }
  if (entry.role !== 'site_owner' && !canDo(entry.role, 'pm')) {
    return res.status(403).json({ error: 'إرسال الرسائل الخاصة غير متاح لرتبتك الحالية.' });
  }
  if (!canPassSettingThreshold(entry, 'min_rank_pm', 'member')) {
    return res.status(403).json({ error: 'إرسال الرسائل الخاصة مقيّد حالياً لرتبة أعلى من رتبتك.' });
  }
  if ((entry.isFrozen || guestFrozenKeys.has(entry.key)) && entry.role !== 'site_owner') {
    return res.status(403).json({ error: 'أنت مجمد حالياً ولا يمكنك إرسال رسائل خاصة.' });
  }
  if (entry.role !== 'site_owner') {
    const pmRl = checkRateLimit(`pm:${entry.key}`, 14, 60000);
    if (!pmRl.allowed) {
      return res.status(429).json({ error: 'يرجى التمهل قليلاً قبل إرسال رسالة خاصة أخرى.' });
    }
  }
  const pmMute = entry.role !== 'site_owner' ? db.getActiveMute(entry.key, entry.roomId || '*') : null;
  if (pmMute) {
    const mins = Math.max(1, Math.ceil((pmMute.expires_at - Date.now()) / 60000));
    return res.status(403).json({ error: `تم كتمك مؤقتاً لمدة: ${formatMuteDurationArabic(mins)}` });
  }
  if (entry.role !== 'site_owner' && (entry.isShadowMuted || guestShadowMutedKeys.has(entry.key) || entry.isGhosted)) {
    return res.json({
      ok: true,
      pm: {
        id: `shadow_${Date.now()}`,
        from_key: entry.key,
        from_name: entry.name,
        from_role: entry.role,
        from_avatar: entry.avatarUrl || '',
        to_key: toKey,
        to_name: toName || 'عضو',
        content: clean,
        created_at: new Date().toISOString(),
        is_read: 1
      }
    });
  }
  if (entry.role !== 'site_owner' && !canDo(entry.role, 'send_links') && containsUrl(clean)) {
    const matchedLink = extractFirstUrl(clean);
    const linkMuteMins = Math.max(1, Number(settings.banned_word_mute_mins) || 10);
    const muteReason = 'محاولة إرسال رابط غير مسموح في الخاص';
    const muteRoomId = entry.roomId || 'general';
    db.setMute(entry.key, muteRoomId, linkMuteMins * 60 * 1000, 'نظام الحماية التلقائي', muteReason, {
      targetName: entry.name,
      mutedByKey: 'system:linkfilter',
      violatingWord: matchedLink
    });
    activeMutedKeysTracker.add(entry.key);
    releaseUserMicsInRoom(entry.key, muteRoomId);
    emitMuteStateToUser(entry.key, muteRoomId);
    notifyUserMutedNotification(entry.key, linkMuteMins);
    db.addViolationLog({
      offenderKey: entry.key,
      offenderName: entry.name,
      offenderRole: entry.role,
      penaltyType: 'pm_blocked_link',
      reason: muteReason,
      violatingDetail: matchedLink,
      roomId: muteRoomId
    });
    db.addAdminLog({
      actorKey: 'system:linkfilter',
      actorName: '🔗 فلتر الروابط المحظورة',
      actorRole: 'site_owner',
      action: 'منع رابط بالخاص + كتم تلقائي',
      targetKey: entry.key,
      targetName: entry.name,
      details: `كتم ${linkMuteMins} دقيقة • الرابط: "${matchedLink}"`
    });
    notifyOwnersModerationEvent({
      actorName: '🔗 فلتر الروابط المحظورة',
      actorKey: 'system:linkfilter',
      targetName: entry.name,
      targetKey: entry.key,
      actionType: 'blocked_link_mute',
      reason: muteReason,
      durationMins: linkMuteMins,
      roomId: muteRoomId,
      violatingWord: matchedLink
    });
    await db.flushWrites();
    return res.status(403).json({ error: `إرسال الروابط في الرسائل الخاصة غير مسموح لرتبتك. تم كتمك تلقائياً لمدة ${linkMuteMins} دقيقة.` });
  }
  if (!isOwnerEntryOrEmail(entry) && containsBannedWord(clean)) {
    const matched = maskBannedWords(clean).matchedWord || 'كلمة محظورة';
    db.addViolationLog({
      offenderKey: entry.key,
      offenderName: entry.name,
      offenderRole: entry.role,
      penaltyType: 'pm_banned_word',
      reason: 'محاولة إرسال كلمة محظورة في الخاص',
      violatingDetail: matched
    });
    await db.flushWrites();
    return res.status(400).json({ error: 'تعذر إرسال الرسالة لمخالفتها شروط الاستخدام.' });
  }

  // PM Link Radar -> alerts Owner only (never general notification for recipients)
  if (entry.role !== 'site_owner' && containsUrl(clean)) {
    const linkAlert = db.addPmLinkAlert({
      fromKey: entry.key,
      fromName: entry.name,
      toKey,
      toName: toName || 'عضو',
      content: clean
    });
    const ownerUsers = db.getAllRegisteredUsers().filter((u) => u.role === 'site_owner' || db.isSupremeOwnerEmail(u.email));
    for (const owner of ownerUsers) {
      db.patchUserStateDoc(`user:${owner.id}`, {
        lastPmLinkAlertAt: Date.now(),
        lastPmLinkAlert: linkAlert
      });
    }
  }

  // addPrivateMessage isolates notifications to user_states.lastPmAt — NEVER inserts into notifications bell!
  const pm = db.addPrivateMessage({
    fromKey: entry.key,
    fromName: entry.name,
    fromRole: entry.role,
    fromAvatar: entry.avatarUrl,
    toKey,
    toName: toName || 'عضو',
    content: clean
  });
  await db.flushWrites();
  return res.json({ ok: true, pm });
});

app.post('/api/pm/read', requireAuth, async (req, res) => {
  const { partnerKey } = req.body || {};
  if (!partnerKey) return res.status(400).json({ error: 'المعرف مطلوب.' });
  db.markPrivateMessagesRead(req.authUser.key, partnerKey);
  await db.flushWrites();
  return res.json({ ok: true });
});

// ==========================================
// MODERATION REST ACTIONS (WITH HIERARCHICAL IMMUNITY)
// ==========================================
function resolveTargetInfo(targetKey) {
  let targetName = targetKey || 'عضو';
  let targetRole = 'guest';
  let targetEmail = '';
  let targetIp = '';
  let targetDevice = '';
  let targetFingerprint = '';
  if (String(targetKey || '').startsWith('user:')) {
    const uid = Number(String(targetKey).replace('user:', ''));
    const row = Number.isNaN(uid) ? null : db.findUserById(uid);
    if (row) {
      targetName = db.getEffectiveName(row);
      targetRole = row.role || 'member';
      targetEmail = row.email || '';
      targetIp = row.last_ip || '';
      targetDevice = row.last_device_id || '';
      targetFingerprint = row.last_fingerprint || '';
    }
  } else if (String(targetKey || '').startsWith('guest:')) {
    const g = db.findGuestByKey(targetKey);
    if (g) {
      targetName = g.name || targetName;
      targetIp = g.last_ip || '';
      targetDevice = g.last_device_id || '';
      targetFingerprint = g.last_fingerprint || '';
    }
  }
  const live = onlinePresenceMap.get(targetKey);
  if (live) {
    targetName = live.name || targetName;
    targetRole = live.role || targetRole;
    targetEmail = live.email || targetEmail;
    targetIp = live.ipAddress || targetIp;
    targetDevice = live.deviceId || targetDevice;
    targetFingerprint = live.fingerprint || targetFingerprint;
  }
  return { targetName, targetRole, targetEmail, targetIp, targetDevice, targetFingerprint };
}

function canModerateWithImmunity(actorEntry, targetKey, { checkImmunePerm = false } = {}) {
  if (!actorEntry || !targetKey) return { allowed: false, reason: 'هدف غير صالح.' };
  if (targetKey === actorEntry.key) return { allowed: false, reason: 'لا يمكنك تنفيذ هذا الإجراء على نفسك.' };
  if (db.isProtectedSupremeOwnerKey(targetKey)) {
    return { allowed: false, reason: 'حساب صاحب الموقع محمي بالكامل.' };
  }
  const actorIsOwner = actorEntry.role === 'site_owner' || db.isSupremeOwnerEmail(actorEntry.email);
  const info = resolveTargetInfo(targetKey);
  if ((info.targetRole === 'site_owner' || db.isSupremeOwnerEmail(info.targetEmail)) && !actorIsOwner) {
    return { allowed: false, reason: 'لا يمكنك التحكم بصاحب الموقع.' };
  }
  if (!actorIsOwner) {
    const myPower = db.getRankPower(actorEntry.role);
    const targetPower = db.getRankPower(info.targetRole);
    if (targetPower >= myPower) {
      return { allowed: false, reason: 'الحصانة المتدرجة: لا يمكنك التحكم بعضو أعلى منك أو مساوٍ لك في الرتبة.' };
    }
    if (checkImmunePerm && db.hasPermission(info.targetRole, 'immune')) {
      return { allowed: false, reason: 'هذا العضو يمتلك حصانة إدارية ضد الكتم والطرد.' };
    }
  }
  return { allowed: true, info };
}

app.post('/api/mod/warn', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || 'general');
  const targetKey = String(req.body?.targetKey || '').trim();
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const isMgr =
    isOwner ||
    db.isRoomManager(roomId, entry.userId, entry.role) ||
    canDo(entry.role, 'mute') ||
    canDo(entry.role, 'kick') ||
    canDo(entry.role, 'ban');
  if (!isMgr) return res.status(403).json({ error: 'لا تملك صلاحية توجيه التحذيرات.' });
  if (targetKey) await getPresenceOrAuthEntry(targetKey);
  const check = canModerateWithImmunity(entry, targetKey);
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  const cleanReason = String(req.body?.reason || '').trim().slice(0, 240) || (isOwner ? 'تنبيه من المالك' : 'مخالفة قوانين الغرفة');

  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'تحذير إداري',
    targetKey,
    targetName: check.info.targetName,
    details: cleanReason
  });
  const notif = db.addNotification({
    targetKey,
    title: `⚠️ تحذير إداري من ${entry.name}`,
    body: cleanReason,
    category: 'warning'
  });
  emitNotificationToUser(null, targetKey, notif);
  const warnPayload = { byName: entry.name, byRole: entry.role, reason: cleanReason, roomId };
  db.patchUserStateDoc(targetKey, {
    lastWarningAt: Date.now(),
    lastWarning: warnPayload
  });
  emitToUserKey(targetKey, 'warning', warnPayload);
  emitRoomNoticeMessage(roomId, `⚠️ وجّه "${entry.name}" تحذيراً إدارياً إلى "${check.info.targetName}": ${cleanReason}`);
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: 'تحذير إداري',
    targetKey,
    targetName: check.info.targetName
  });
  await db.flushWrites();
  emitAdminSyncEvent('warn_added', { targetKey, roomId });
  return res.json({ ok: true });
});

app.post('/api/mod/mute', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const targetKey = String(req.body?.targetKey || '').trim();
  const targetEntry = targetKey ? await getPresenceOrAuthEntry(targetKey) : null;
  const liveTarget = onlinePresenceMap.get(targetKey) || targetEntry;
  const rawRoomId = String(req.body?.roomId || '').trim();
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const roomId = rawRoomId || (isOwner ? '*' : (liveTarget?.roomId || entry.roomId || 'general'));
  const unmute = Boolean(req.body?.unmute);
  const isMgr = isOwner || db.isRoomManager(roomId, entry.userId, entry.role) || canDo(entry.role, 'mute');
  if (!isMgr) return res.status(403).json({ error: 'لا تملك صلاحية الكتم.' });
  const check = canModerateWithImmunity(entry, targetKey, { checkImmunePerm: !unmute });
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  if (unmute) {
    if (!rawRoomId || roomId === '*') {
      db.removeMute(targetKey, '*');
    } else {
      db.removeMute(targetKey, roomId);
      if (liveTarget?.roomId && liveTarget.roomId !== roomId) {
        db.removeMute(targetKey, liveTarget.roomId);
      }
    }
    emitMuteStateToUser(targetKey, liveTarget?.roomId || roomId);
    const noticeRoomId = liveTarget?.roomId || (roomId !== '*' ? roomId : entry.roomId) || 'general';
    emitRoomNoticeMessage(noticeRoomId, `🔊 قام "${entry.name}" بفك الكتم عن "${check.info.targetName}".`);
    db.addAdminLog({
      actorKey: entry.key,
      actorName: entry.name,
      actorRole: entry.role,
      action: 'فك كتم',
      targetKey,
      targetName: check.info.targetName,
      details: roomId
    });
    notifyOwnerAdminAction({
      actor: entry,
      kind: 'penalty',
      actionLabel: 'فك كتم',
      targetKey,
      targetName: check.info.targetName
    });
    await db.flushWrites();
    emitAdminSyncEvent('unmuted', { targetKey, roomId: noticeRoomId });
    return res.json({ ok: true });
  }

  const minsNum = Number(req.body?.minutes ?? req.body?.durationMinutes) || 15;
  const cleanReason = String(req.body?.reason || '').trim().slice(0, 240);
  const effectiveReason = cleanReason || (isOwner ? 'بقرار من المالك' : 'بقرار إداري');
  const mins = Math.max(1, Math.min(1440, Math.floor(minsNum)));
  const muteRoomId = rawRoomId || (isOwner ? '*' : (liveTarget?.roomId || roomId));
  db.setMute(targetKey, muteRoomId, mins * 60 * 1000, entry.name, effectiveReason, {
    targetName: check.info.targetName,
    mutedByKey: entry.key
  });
  activeMutedKeysTracker.add(targetKey);
  releaseAllUserMicsAndYoutube(targetKey);
  emitMuteStateToUser(targetKey, liveTarget?.roomId || muteRoomId);
  notifyUserMutedNotification(targetKey, mins);
  const noticeRoomId = liveTarget?.roomId || (muteRoomId !== '*' ? muteRoomId : entry.roomId) || 'general';
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'كتم عضو',
    targetKey,
    targetName: check.info.targetName,
    details: `${mins} دقيقة • السبب: ${effectiveReason}`
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: `كتم مؤقت لمدة ${formatMuteDurationArabic(mins)}`,
    targetKey,
    targetName: check.info.targetName
  });
  await db.flushWrites();
  emitAdminSyncEvent('muted', { targetKey, roomId: noticeRoomId, minutes: mins });
  return res.json({ ok: true });
});

app.post('/api/mod/kick', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || 'general');
  const targetKey = String(req.body?.targetKey || '').trim();
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const isMgr =
    isOwner ||
    db.hasRoomOwnerPermission(roomId, entry.userId, entry.role, 'kick') ||
    canDo(entry.role, 'kick');
  if (!isMgr) return res.status(403).json({ error: 'لا تملك صلاحية الطرد.' });
  if (targetKey) await getPresenceOrAuthEntry(targetKey);
  const check = canModerateWithImmunity(entry, targetKey, { checkImmunePerm: true });
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  const cleanReason = db.sanitizePlainText(String(req.body?.reason || ''), 240);
  const effectiveReason = cleanReason || (isOwner ? 'بقرار من المالك' : 'بقرار إداري');
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'طرد من الغرفة',
    targetKey,
    targetName: check.info.targetName,
    details: `${roomId} • السبب: ${effectiveReason}`
  });
  kickTargetFromPresence(targetKey, {
    reason: `تم طردك من الغرفة بواسطة ${entry.name}${cleanReason ? ` — السبب: ${cleanReason}` : ''}`,
    banned: false
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: 'طرد',
    targetKey,
    targetName: check.info.targetName
  });
  emitRoomNoticeMessage(
    roomId,
    `🚪 قام "${entry.name}" بطرد "${check.info.targetName}" من الغرفة${cleanReason ? ` — السبب: ${cleanReason}` : ''}`,
    { clientMsgId: `sanction:kick:${targetKey}:${Date.now()}` }
  );
  await db.flushWrites();
  emitAdminSyncEvent('kicked', { targetKey, roomId });
  return res.json({ ok: true });
});

app.post('/api/mod/room-ban', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || 'general').trim();
  const targetKey = String(req.body?.targetKey || '').trim();
  const unban = Boolean(req.body?.unban);
  const rm = db.getRoomById(roomId);
  if (!rm) return res.status(404).json({ error: 'الغرفة غير موجودة.' });

  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const canRoomBan =
    isOwner ||
    canDo(entry.role, 'ban') ||
    db.hasRoomOwnerPermission(roomId, entry.userId, entry.role, 'room_ban');
  if (!canRoomBan) return res.status(403).json({ error: 'لا تملك صلاحية الحظر من هذه الغرفة.' });

  if (unban) {
    db.unbanFromRoom(roomId, targetKey);
    db.addAdminLog({
      actorKey: entry.key,
      actorName: entry.name,
      actorRole: entry.role,
      action: 'فك حظر غرفة',
      targetKey,
      details: rm.name
    });
    notifyOwnerAdminAction({
      actor: entry,
      kind: 'penalty',
      actionLabel: `فك حظر من غرفة ${rm.name}`,
      targetKey
    });
    await db.flushWrites();
    emitAdminSyncEvent('room_unbanned', { targetKey, roomId });
    return res.json({ ok: true, roomBans: db.getRoomBans(roomId) });
  }

  if (targetKey) await getPresenceOrAuthEntry(targetKey);
  const check = canModerateWithImmunity(entry, targetKey, { checkImmunePerm: true });
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  const cleanReason = db.sanitizePlainText(String(req.body?.reason || ''), 200);
  const effectiveReason = cleanReason || (isOwner ? 'بقرار من المالك' : 'بقرار إدارة الغرفة');
  db.banFromRoom({
    roomId,
    targetKey,
    targetName: check.info.targetName,
    reason: effectiveReason,
    bannedBy: entry.name,
    bannedByKey: entry.key
  });
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'حظر من غرفة',
    targetKey,
    targetName: check.info.targetName,
    details: `${rm.name} • ${effectiveReason}`
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: `حظر من غرفة ${rm.name}`,
    targetKey,
    targetName: check.info.targetName
  });

  const live = onlinePresenceMap.get(targetKey);
  if (live && live.roomId === roomId) {
    if (roomId !== 'general' && db.getRoomById('general') && !db.isBannedFromRoom('general', targetKey)) {
      movePresenceToRoom(live, 'general', {}, true);
      db.patchUserStateDoc(targetKey, {
        forceRoomId: 'general',
        forceRoomNotice: `تم حظرك من غرفة "${rm.name}" بواسطة ${entry.name} (${effectiveReason}).`,
        forceRoomAt: Date.now()
      });
      emitToUserKey(targetKey, 'forced_room_move', { roomId: 'general' });
    } else {
      kickTargetFromPresence(targetKey, {
        reason: `تم حظرك من غرفة "${rm.name}" بواسطة ${entry.name} (${effectiveReason})`,
        banned: false
      });
    }
  }
  emitRoomNoticeMessage(
    roomId,
    `🚫 قام "${entry.name}" بحظر "${check.info.targetName}" من الغرفة.`,
    { clientMsgId: `sanction:room_ban:${targetKey}:${Date.now()}` }
  );
  await db.flushWrites();
  emitAdminSyncEvent('room_banned', { targetKey, roomId });
  return res.json({ ok: true, roomBans: db.getRoomBans(roomId) });
});

app.post('/api/mod/ban', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const targetKey = String(req.body?.targetKey || '').trim();
  const rawType = String(req.body?.banType || '').trim().toLowerCase();
  const banType = rawType === 'xban' ? 'xban' : rawType === 'device' ? 'device' : 'account';
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner && !canDo(entry.role, 'ban')) return res.status(403).json({ error: 'لا تملك صلاحية الحظر.' });
  const preloadedTarget = targetKey ? await getPresenceOrAuthEntry(targetKey) : null;
  const check = canModerateWithImmunity(entry, targetKey);
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  const cleanReason = String(req.body?.reason || '').trim().slice(0, 240);
  const defaultReason =
    banType === 'xban'
      ? 'بقرار إداري (حظر شامل X-Ban)'
      : banType === 'device'
        ? 'بقرار إداري (حظر ذكي للجهاز والمتصفح)'
        : 'بقرار إداري (حظر الحساب)';
  const effectiveReason = cleanReason || defaultReason;
  const targetName = check.info.targetName || preloadedTarget?.name || targetKey;
  const targetEmail = check.info.targetEmail || preloadedTarget?.email || '';
  const targetIp = check.info.targetIp || preloadedTarget?.ipAddress || '';
  const targetDevice = check.info.targetDevice || preloadedTarget?.deviceId || '';
  const targetFingerprint = check.info.targetFingerprint || preloadedTarget?.fingerprint || '';
  const ok = db.banTarget({
    targetKey,
    targetName,
    email: targetEmail,
    ipAddress: banType === 'xban' ? targetIp : '',
    deviceId: banType === 'device' || banType === 'xban' ? targetDevice : '',
    fingerprint: banType === 'device' || banType === 'xban' ? targetFingerprint : '',
    banType,
    reason: effectiveReason,
    bannedBy: entry.name,
    bannedByKey: entry.key
  });
  if (!ok) {
    return res.status(403).json({ error: 'لا يمكن حظر صاحب الموقع.' });
  }
  const actionLabel =
    banType === 'xban'
      ? 'إكس باند X-Ban'
      : banType === 'device'
        ? 'حظر جهاز ومتصفح ذكي'
        : 'حظر حساب';
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: actionLabel,
    targetKey,
    targetName,
    details: effectiveReason
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: actionLabel,
    targetKey,
    targetName
  });
  kickTargetFromPresence(targetKey, { reason: effectiveReason, banned: true });
  await db.flushWrites();
  emitAdminSyncEvent('ban_added', { targetKey, banType });
  return res.json({ ok: true });
});

app.post('/api/mod/ghost', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner && !canDo(entry.role, 'mute') && !canDo(entry.role, 'ban')) {
    return res.status(403).json({ error: 'ليست لديك صلاحية وضع الشبح.' });
  }
  const targetKey = String(req.body?.targetKey || '').trim();
  const enabled = Boolean(req.body?.enabled !== false);
  if (!targetKey || !targetKey.startsWith('user:') || db.isProtectedSupremeOwnerKey(targetKey)) {
    return res.status(400).json({ error: 'لا يمكن تطبيق وضع الشبح على هذا الحساب.' });
  }
  await getPresenceOrAuthEntry(targetKey);
  const check = canModerateWithImmunity(entry, targetKey, { checkImmunePerm: true });
  if (!check.allowed) return res.status(403).json({ error: check.reason });

  const uid = Number(targetKey.replace('user:', ''));
  const targetRow = db.findUserById(uid) || await db.ensureUserLoadedById(uid);
  if (!targetRow) return res.status(404).json({ error: 'العضو غير موجود.' });
  const resGhost = db.setUserGhosted(uid, enabled);
  if (resGhost.error) return res.status(400).json({ error: resGhost.error });
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: enabled ? 'تفعيل شبح' : 'إلغاء شبح',
    targetKey,
    targetName: db.getEffectiveName(targetRow)
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: enabled ? 'تجميد/تفعيل شبح' : 'فك تجميد/إلغاء شبح',
    targetKey,
    targetName: db.getEffectiveName(targetRow)
  });
  syncUserPresence(uid);
  await db.flushWrites();
  emitAdminSyncEvent('ghost_toggled', { userId: uid });
  return res.json({ ok: true, isGhosted: enabled });
});

app.post('/api/mod/delete-account', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner) return res.status(403).json({ error: 'حذف الحسابات متاح لصاحب الموقع فقط.' });
  const uid = Number(req.body?.userId);
  const targetSpec = {
    id: req.body?.userId ?? req.body?.id ?? '',
    username: String(req.body?.username || '').trim(),
    email: String(req.body?.email || '').trim()
  };
  if (Number.isFinite(uid) && uid > 0) await db.ensureUserLoadedById(uid);
  const resDel = db.deleteUserAccountPermanently(targetSpec, { activeOwner: entry });
  if (resDel.error) return res.status(400).json({ error: resDel.error });
  const kickKey = resDel.deletedKey || (Number.isFinite(uid) && uid > 0 ? `user:${uid}` : '');
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'حذف حساب نهائي',
    targetKey: kickKey || resDel.deletedUsername || resDel.deletedEmail || 'orphan',
    targetName: resDel.deletedUsername || resDel.deletedEmail || kickKey || 'حساب يتيم'
  });
  if (kickKey) {
    kickTargetFromPresence(kickKey, { reason: 'تم حذف حسابك نهائياً من قبل صاحب الموقع.', banned: false });
  }
  await db.flushWrites({ waitJson: true, maxWaitMs: 6000 });
  emitAdminSyncEvent('user_deleted', {
    userId: resDel.deletedUserId,
    username: resDel.deletedUsername || '',
    email: resDel.deletedEmail || ''
  });
  return res.json({ ok: true, deleted: resDel });
});

app.post('/api/mod/set-role', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const userId = Number(req.body?.userId);
  const newRole = String(req.body?.newRole || '').trim();
  const roomId = String(req.body?.roomId || entry.roomId || 'general');
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const canDelegate =
    isOwner ||
    db.hasUpgradePrivilege(entry.role) ||
    db.hasRoomOwnerPermission(roomId, entry.userId, entry.role, 'assign_roles');
  if (!canDelegate) {
    return res.status(403).json({ error: 'لا تملك صلاحية تعديل الرتب.' });
  }
  const target = db.findUserById(userId) || (Number.isFinite(userId) && userId > 0 ? await db.ensureUserLoadedById(userId) : null);
  if (!target) return res.status(404).json({ error: 'العضو غير موجود.' });
  if (db.isSupremeOwnerEmail(target.email) && !db.isSupremeOwnerEmail(entry.email)) {
    return res.status(403).json({ error: 'صاحب الموقع محمي ولا يمكن تغيير رتبته.' });
  }
  const myPower = db.getRankPower(entry.role);
  if (!isOwner) {
    if (db.getRankPower(target.role) >= myPower) {
      return res.status(403).json({ error: 'لا يمكنك تعديل رتبة مساوية لك أو أعلى منك.' });
    }
    if (!db.canAssignRankTo(entry.role, newRole, { roomId, actorUserId: entry.userId })) {
      return res.status(403).json({ error: 'ليس لديك صلاحية منح هذه الرتبة المحددة.' });
    }
  }
  const prevRole = target.role;
  const updated = db.updateUserRole(userId, newRole);
  if (!updated) return res.status(400).json({ error: 'تعذر تحديث الرتبة.' });
  syncUserPresence(userId);
  const rank = db.getRankByKey(newRole);
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'تعديل رتبة',
    targetKey: `user:${userId}`,
    targetName: db.getEffectiveName(updated),
    details: rank.label
  });
  if (prevRole !== newRole) {
    emitRoomNoticeMessage(
      roomId,
      `🎖️ تم ترقية/تعديل رتبة "${db.getEffectiveName(updated)}" إلى (${rank.icon} ${rank.label}) بواسطة ${entry.name}.`
    );
    const promoNotif = db.addNotification({
      targetKey: `user:${userId}`,
      title: '🌟 ترقية رتبة جديدة',
      body: `🌟 مبروك! تم ترقية رتبتك إلى ${rank.label}`,
      category: 'rank_promotion'
    });
    if (promoNotif) emitNotificationToUser(null, `user:${userId}`, promoNotif);
    const oldPwr = db.getRankPower(prevRole);
    const newPwr = db.getRankPower(newRole);
    const dirLabel = newPwr > oldPwr ? 'رفع رتبة إلى' : (newPwr < oldPwr ? 'تنزيل رتبة إلى' : 'تعديل رتبة إلى');
    notifyOwnerAdminAction({
      actor: entry,
      kind: 'rank',
      actionLabel: `${dirLabel} ${rank.label}`,
      targetKey: `user:${userId}`,
      targetName: db.getEffectiveName(updated)
    });
  }
  await db.flushWrites();
  emitAdminSyncEvent('user_role_updated', { userId, newRole });
  return res.json({ ok: true });
});

app.post('/api/mod/force-name', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner && !canDo(entry.role, 'access_panel') && !canDo(entry.role, 'mute')) {
    return res.status(403).json({ error: 'لا تملك صلاحية تغيير الأسماء.' });
  }
  const clean = db.sanitizePlainText(String(req.body?.newDisplayName || ''), 28);
  if (clean.length < 2) return res.status(400).json({ error: 'الاسم الجديد قصير جداً.' });
  const userId = req.body?.userId ? Number(req.body.userId) : null;
  const resolvedKey = String(req.body?.targetKey || (userId ? `user:${userId}` : '')).trim();
  if (resolvedKey && resolvedKey.startsWith('guest:')) {
    const updatedGuest = db.updateGuestCustomization(resolvedKey, { displayName: clean });
    const live = onlinePresenceMap.get(resolvedKey);
    if (live) {
      live.name = clean;
      live.displayName = clean;
      upsertOnlinePresence(live, {}, live.roomId || 'general');
    }
    db.patchUserStateDoc(resolvedKey, { forcedNameAt: Date.now(), name: clean, displayName: clean });
    emitToUserKey(resolvedKey, 'session_patch', { name: clean, displayName: clean });
    db.addAdminLog({ actorKey: entry.key, actorName: entry.name, actorRole: entry.role, action: 'تغيير اسم زائر', targetKey: resolvedKey, targetName: clean });
    notifyOwnerAdminAction({
      actor: entry,
      kind: 'penalty',
      actionLabel: `تغيير اسم إلى ${clean}`,
      targetKey: resolvedKey
    });
    await db.flushWrites();
    emitAdminSyncEvent('user_renamed', { targetKey: resolvedKey });
    return res.json({ ok: true, name: clean, guest: updatedGuest });
  }
  const uid = Number(userId || resolvedKey.replace('user:', ''));
  const target = db.findUserById(uid) || (Number.isFinite(uid) && uid > 0 ? await db.ensureUserLoadedById(uid) : null);
  if (!target) return res.status(404).json({ error: 'العضو غير موجود.' });
  if (db.isSupremeOwnerEmail(target.email) && !db.isSupremeOwnerEmail(entry.email)) {
    return res.status(403).json({ error: 'صاحب الموقع محمي.' });
  }
  if (!isOwner && db.getRankPower(target.role) >= db.getRankPower(entry.role)) {
    return res.status(403).json({ error: 'لا يمكنك تعديل اسم عضو برتبة مساوية أو أعلى منك.' });
  }
  const oldTargetName = db.getEffectiveName(target);
  db.forceChangeUserDisplayName(uid, clean);
  db.addAdminLog({ actorKey: entry.key, actorName: entry.name, actorRole: entry.role, action: 'تغيير اسم عضو', targetKey: `user:${uid}`, targetName: clean });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: `تغيير اسم إلى ${clean}`,
    targetKey: `user:${uid}`,
    targetName: oldTargetName
  });
  syncUserPresence(uid);
  await db.flushWrites();
  emitAdminSyncEvent('user_renamed', { userId: uid });
  return res.json({ ok: true, name: clean });
});

app.post('/api/mod/clear-avatar', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner && !canDo(entry.role, 'access_panel') && !canDo(entry.role, 'mute')) {
    return res.status(403).json({ error: 'لا تملك صلاحية مسح الصور.' });
  }
  const userId = req.body?.userId ? Number(req.body.userId) : null;
  const resolvedKey = String(req.body?.targetKey || (userId ? `user:${userId}` : '')).trim();
  if (resolvedKey && resolvedKey.startsWith('guest:')) {
    db.updateGuestCustomization(resolvedKey, { avatarUrl: '' });
    const live = onlinePresenceMap.get(resolvedKey);
    if (live) {
      live.avatarUrl = '';
      upsertOnlinePresence(live, {}, live.roomId || 'general');
    }
    db.patchUserStateDoc(resolvedKey, { avatarClearedAt: Date.now(), avatarUrl: '' });
    emitToUserKey(resolvedKey, 'session_patch', { avatarUrl: '' });
    db.addAdminLog({ actorKey: entry.key, actorName: entry.name, actorRole: entry.role, action: 'مسح صورة زائر', targetKey: resolvedKey });
    notifyOwnerAdminAction({
      actor: entry,
      kind: 'penalty',
      actionLabel: 'مسح صورة شخصية',
      targetKey: resolvedKey
    });
    await db.flushWrites();
    emitAdminSyncEvent('avatar_cleared', { targetKey: resolvedKey });
    return res.json({ ok: true });
  }
  const uid = Number(userId || resolvedKey.replace('user:', ''));
  const target = db.findUserById(uid) || (Number.isFinite(uid) && uid > 0 ? await db.ensureUserLoadedById(uid) : null);
  if (!target) return res.status(404).json({ error: 'العضو غير موجود.' });
  if (db.isSupremeOwnerEmail(target.email) && !db.isSupremeOwnerEmail(entry.email)) {
    return res.status(403).json({ error: 'صاحب الموقع محمي.' });
  }
  if (!isOwner && db.getRankPower(target.role) >= db.getRankPower(entry.role)) {
    return res.status(403).json({ error: 'لا يمكنك مسح صورة عضو برتبة مساوية أو أعلى منك.' });
  }
  db.adminClearUserAvatar(uid);
  db.addAdminLog({ actorKey: entry.key, actorName: entry.name, actorRole: entry.role, action: 'مسح صورة عضو', targetKey: `user:${uid}`, targetName: db.getEffectiveName(target) });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'penalty',
    actionLabel: 'مسح صورة شخصية',
    targetKey: `user:${uid}`,
    targetName: db.getEffectiveName(target)
  });
  syncUserPresence(uid);
  await db.flushWrites();
  emitAdminSyncEvent('avatar_cleared', { userId: uid });
  return res.json({ ok: true });
});

app.post('/api/mod/give-coins', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  if (!isOwner && !canDo(entry.role, 'give_coins')) {
    return res.status(403).json({ error: 'ليست لديك صلاحية منح النقاط أو الروبي.' });
  }
  const userId = Number(req.body?.userId);
  const delta = Number(req.body?.amount) || 0;
  if (!delta) return res.status(400).json({ error: 'يرجى تحديد كمية صحيحة.' });
  if (Number.isFinite(userId) && userId > 0) await db.ensureUserLoadedById(userId);
  const updated = db.adjustUserCoins(userId, delta);
  if (!updated) return res.status(404).json({ error: 'العضو غير موجود.' });
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: delta >= 0 ? 'منح روبي' : 'خصم روبي',
    targetKey: `user:${userId}`,
    targetName: db.getEffectiveName(updated),
    details: `${delta >= 0 ? `+${delta}` : delta} روبي`
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'rank',
    actionLabel: delta >= 0 ? `منح نقاط/روبي +${delta}` : `خصم نقاط/روبي ${delta}`,
    targetKey: `user:${userId}`,
    targetName: db.getEffectiveName(updated)
  });
  syncUserPresence(userId);
  await db.flushWrites();
  emitAdminSyncEvent('coins_updated', { userId });
  return res.json({ ok: true, coins: updated.coins });
});

app.post('/api/mod/clear-room', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const roomId = String(req.body?.roomId || entry.roomId || 'general');
  const isOwner = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email);
  const isMgr = isOwner || db.isRoomManager(roomId, entry.userId, entry.role) || canDo(entry.role, 'clear_room');
  if (!isMgr) return res.status(403).json({ error: 'لا تملك صلاحية مسح رسائل الغرفة.' });
  db.clearRoomMessages(roomId);
  db.addAdminLog({ actorKey: entry.key, actorName: entry.name, actorRole: entry.role, action: 'مسح رسائل الغرفة', targetKey: roomId });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'room',
    actionLabel: 'مسح رسائل الغرفة',
    roomId
  });
  emitRoomNoticeMessage(roomId, `🧹 تم مسح رسائل الغرفة بواسطة ${entry.name}`, {
    client_msg_id: `room_cleared:${Date.now()}`
  });
  await db.flushWrites();
  emitAdminSyncEvent('room_cleared', { roomId });
  return res.json({ ok: true });
});

app.post('/api/mod/room-update', requireAuth, async (req, res) => {
  const entry = await getPresenceOrAuthEntry(req);
  if (!entry) return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً.' });
  const rid = String(req.body?.roomId || entry.roomId || 'general');
  const isFullAdmin = entry.role === 'site_owner' || db.isSupremeOwnerEmail(entry.email) || canDo(entry.role, 'manage_rooms');
  const isDelegated =
    db.isRoomManager(rid, entry.userId, entry.role) ||
    db.hasRoomOwnerPermission(rid, entry.userId, entry.role, 'style_bg');
  if (!isFullAdmin && !isDelegated) {
    return res.status(403).json({ error: 'لا تملك صلاحية تعديل هذه الغرفة.' });
  }
  const patch = { ...(req.body || {}) };
  if (patch.imageUrl) {
    const chk = validateHttpsOrLocalUrl(patch.imageUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `صورة الغرفة: ${chk.error}` });
  }
  if (patch.wallpaperUrl) {
    const chk = validateHttpsOrLocalUrl(patch.wallpaperUrl, { allowDataImage: true });
    if (!chk.ok) return res.status(400).json({ error: `خلفية الغرفة: ${chk.error}` });
  }
  if (!isFullAdmin) {
    delete patch.ownerUserId;
    delete patch.ownerPerms;
    delete patch.ownerAllowedRoles;
    delete patch.minRankPower;
    delete patch.roomPassword;
    delete patch.password;
  }
  const prevRoomSnap = db.getRoomById(rid);
  const updated = db.updateRoom(rid, patch);
  if (!updated) return res.status(404).json({ error: 'الغرفة غير موجودة.' });
  const pubRoom = toLightRoomCopy(db.sanitizeRoomForPublic(updated));
  if (io && pubRoom) io.to(rid).emit('room_updated', pubRoom);
  broadcastRoomsList();
  db.addAdminLog({
    actorKey: entry.key,
    actorName: entry.name,
    actorRole: entry.role,
    action: 'تعديل إعدادات غرفة',
    targetKey: rid,
    targetName: updated.name
  });
  notifyOwnerAdminAction({
    actor: entry,
    kind: 'room',
    actionLabel: describeRoomPatchAuditAction(prevRoomSnap, updated, patch),
    roomName: updated.name,
    roomId: rid
  });
  flushWritesNonBlocking(450);
  emitAdminSyncEvent('room_updated', { roomId: rid });
  return res.json({ ok: true, room: pubRoom });
});

// Handle Multer / Upload & Express errors safely without exposing internal stack details
app.use((err, _req, res, _next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ success: false, ok: false, error: 'حجم الملف يتجاوز الحد الأقصى المسموح به (5MB للإطارات والصور / 6MB للصوت).' });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, ok: false, error: 'حجم الصورة أو البيانات يتجاوز الحد المسموح (5 ميجابايت).' });
  }
  if (err) {
    console.error('[Express Error Handler]', err?.stack || err);
    const msg = String(err.message || '');
    const isSafeArabicValidation = /^[\u0600-\u06FF\s0-9.,:!؟()-]+$/.test(msg) && msg.length > 0 && msg.length <= 160;
    return res.status(err.statusCode || err.status || 400).json({
      success: false,
      ok: false,
      error: isSafeArabicValidation ? msg : 'تعذر إتمام الطلب، يرجى المحاولة مجدداً.'
    });
  }
  return res.status(500).json({ success: false, ok: false, error: 'حدث خطأ غير متوقع في الخادم.' });
});

const server = http.createServer(app);
io = new SocketIOServer(server, {
  cors: { origin: true, credentials: true },
  transports: ['websocket', 'polling'],
  maxHttpBufferSize: 5e6,
  pingInterval: 25000,
  pingTimeout: 20000
});

io.use(async (socket, next) => {
  try {
    if (!dbReady) await waitForDbReady();
    const authHeader = String(socket.handshake?.headers?.authorization || '');
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = String(socket.handshake?.auth?.token || bearer || '').trim();
    const telemetry = getClientTelemetry(socket);
    const meta = {};
    const user = await resolveAuthUserFromTokenAsync(token, telemetry, meta, { forceFreshDb: false });
    if (!user) return next(new Error('AUTH_REQUIRED'));
    if (user.banned) return next(new Error('BANNED'));
    socket.authUser = user;
    socket._authToken = token;
    socket.clientTelemetry = telemetry;
    return next();
  } catch {
    return next(new Error('AUTH_ERROR'));
  }
});

async function refreshSocketLiveEntry(socket, userKey, fallbackRoomId = '') {
  const authToken = String(socket._authToken || '').trim();
  let curAuth = socket.authUser;
  if (authToken) {
    const verified = await resolveAuthUserFromTokenAsync(
      authToken,
      socket.clientTelemetry || {},
      null,
      { forceFreshDb: false }
    );
    if (!verified || verified.banned) return null;
    curAuth = verified;
    socket.authUser = verified;
  } else if (curAuth && !curAuth.isGuest && curAuth.userId) {
    const row = db.findUserById(curAuth.userId) || (await db.ensureUserLoadedById(curAuth.userId));
    if (!row) return null;
    if (!db.isSupremeOwnerEmail(row.email) && row.role !== 'site_owner') {
      const tel = socket.clientTelemetry || {};
      const ban = db.isTargetBanned({
        targetKey: `user:${row.id}`,
        email: row.email,
        ipAddress: tel.ip,
        deviceId: tel.deviceId,
        fingerprint: tel.fingerprint
      });
      if (ban || row.isBanned === true || row.is_banned === 1) return null;
    }
    curAuth = mapUserRow(row);
    socket.authUser = curAuth;
  }
  const existing = onlinePresenceMap.get(userKey);
  if (existing) {
    Object.assign(existing, curAuth);
    return existing;
  }
  return upsertOnlinePresence(curAuth, socket.clientTelemetry || {}, fallbackRoomId);
}

io.on('connection', (socket) => {
  const authUser = socket.authUser;
  if (!authUser || !authUser.key) {
    socket.disconnect(true);
    return;
  }
  const userKey = authUser.key;
  const pendingTimer = socketGraceTimers.get(userKey);
  if (pendingTimer) {
    clearTimeout(pendingTimer);
    socketGraceTimers.delete(userKey);
  }
  if (!userSocketsMap.has(userKey)) {
    userSocketsMap.set(userKey, new Set());
  }
  userSocketsMap.get(userKey).add(socket);

  const requestedRoom = String(socket.handshake?.auth?.roomId || '').trim();
  const existingEntry = onlinePresenceMap.get(userKey);
  const targetRoomId = requestedRoom && db.getRoomById(requestedRoom)
    ? requestedRoom
    : (existingEntry?.roomId && db.getRoomById(existingEntry.roomId) ? existingEntry.roomId : (db.getAllRooms()[0]?.id || 'general'));
  const entry = existingEntry
    ? upsertOnlinePresence(authUser, socket.clientTelemetry || {}, existingEntry.roomId || targetRoomId)
    : upsertOnlinePresence(authUser, socket.clientTelemetry || {}, '');
  const viewerIsOwner = isViewerSupremeOwner(authUser);
  if (entry?.roomId) {
    socket.join(entry.roomId);
    ensureCompetitionsQuizBotRunning(entry.roomId);
    socket.emit('room_users', {
      roomId: entry.roomId,
      users: getRoomUsersList(entry.roomId, viewerIsOwner),
      roomKingKey: computeRoomKingKey(entry.roomId)
    });
    socket.emit('room_mics', {
      roomId: entry.roomId,
      slots: getPublicMicSlots(entry.roomId)
    });
  } else if (targetRoomId) {
    socket.join(targetRoomId);
  }
  socket.emit('online_users', buildGlobalOnlineUsers(viewerIsOwner));
  socket.emit('rooms', buildRoomsPayload(viewerIsOwner));
  socket.emit('app_version', { version: BUILD_ASSET_VERSION });
  const activeGlobalBroadcast = getActiveGlobalBroadcastFromRam();
  if (activeGlobalBroadcast) {
    socket.emit('global_broadcast', activeGlobalBroadcast);
  }

  socket.on('join_room', async (payload = {}, ack) => {
    try {
      const roomId = String(payload.roomId || '').trim() || db.getAllRooms()[0]?.id || 'general';
      const rm = db.getRoomById(roomId);
      if (!rm) {
        if (typeof ack === 'function') ack({ error: 'الغرفة غير موجودة.' });
        return;
      }
      const live = await refreshSocketLiveEntry(socket, userKey, '');
      if (!live) {
        if (typeof ack === 'function') ack({ error: 'جلسة غير صالحة أو محظورة.' });
        return;
      }
      const isOwnerOrMod = live.role === 'site_owner' || canDo(live.role, 'manage_rooms');
      if (!isOwnerOrMod && db.isBannedFromRoom(roomId, live.key)) {
        if (typeof ack === 'function') ack({ error: 'تم حظرك من دخول هذه الغرفة.', roomBanned: true });
        return;
      }
      if (!isOwnerOrMod && (Number(rm.min_rank_power) || 0) > db.getRankPower(live.role)) {
        if (typeof ack === 'function') ack({ error: `الدخول لهذه الغرفة يتطلب رتبة بقوة ${rm.min_rank_power} فأعلى.` });
        return;
      }
      if (!isOwnerOrMod && rm.room_password && rm.room_password.trim()) {
        if (String(payload.password || '').trim() !== rm.room_password.trim()) {
          if (typeof ack === 'function') ack({ error: 'كلمة مرور الغرفة غير صحيحة.', requiresPassword: true });
          return;
        }
      }
      const hadSameRoom = Boolean(live.roomId && live.roomId === roomId);
      const roomState = movePresenceToRoom(live, roomId, socket.clientTelemetry || {}, Boolean(payload.silent) || hadSameRoom);
      if (typeof ack === 'function') {
        const viewerIsOwnerAck = isViewerSupremeOwner(live);
        ack({
          ok: true,
          ...roomState,
          rooms: buildRoomsPayload(viewerIsOwnerAck),
          onlineUsers: buildGlobalOnlineUsers(viewerIsOwnerAck)
        });
      }
    } catch (err) {
      if (typeof ack === 'function') ack({ error: err?.message || 'تعذر الانضمام للغرفة.' });
    }
  });

  socket.on('send_message', async (payload = {}, ack) => {
    try {
      const live = await refreshSocketLiveEntry(socket, userKey, payload?.roomId || 'general');
      if (!live) {
        if (typeof ack === 'function') ack({ error: 'جلسة غير صالحة أو محظورة.', status: 403 });
        return;
      }
      const result = await processIncomingChatMessage(live, payload || {});
      if (result.error) {
        if (typeof ack === 'function') ack({ error: result.error, status: result.status, ...(result.extra || {}) });
        return;
      }
      if (typeof ack === 'function') ack(result.data);
    } catch (err) {
      if (typeof ack === 'function') ack({ error: err?.message || 'فشل إرسال الرسالة.' });
    }
  });

  socket.on('typing', (payload = {}) => {
    try {
      const live = onlinePresenceMap.get(userKey);
      if (!live || isStealthEntry(live)) return;
      const roomId = String(payload.roomId || live.roomId || '').trim();
      if (!roomId || roomId !== live.roomId) return;
      const isTyping = Boolean(payload.isTyping);
      live.typingInRoom = isTyping ? roomId : '';
      live.typingAt = isTyping ? Date.now() : 0;
      broadcastTypingUsers(roomId);
    } catch {
      // ignore
    }
  });

  socket.on('webrtc_signal', (payload = {}) => {
    try {
      const live = onlinePresenceMap.get(userKey);
      if (!live) return;
      const cleanType = ['ready', 'offer', 'answer', 'ice'].includes(payload?.type) ? payload.type : '';
      if (!cleanType) return;
      const targetRoomId = String(payload.roomId || live.roomId || 'general');
      const sigObj = {
        id: `sig_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
        type: cleanType,
        roomId: targetRoomId,
        fromKey: live.key,
        fromName: live.name,
        toKey: String(payload.toKey || ''),
        slot: Number(payload.slot) || 1,
        sdp: payload.sdp || null,
        candidate: payload.candidate || null,
        createdAtMs: Date.now()
      };
      if (sigObj.toKey) emitToUserKey(sigObj.toKey, 'webrtc_signal', sigObj);
      else socket.to(targetRoomId).emit('webrtc_signal', sigObj);
    } catch {
      // ignore
    }
  });

  socket.on('disconnect', () => {
    const set = userSocketsMap.get(userKey);
    if (set) {
      set.delete(socket);
      if (set.size === 0) userSocketsMap.delete(userKey);
    }
    if (!userSocketsMap.has(userKey)) {
      if (String(userKey).startsWith('user:')) {
        lastDisconnectTimeByKey.set(userKey, Date.now());
      }
      lastAcceptedMsgTimeByKey.delete(userKey);
      floodTimestampsByKey.delete(userKey);
      roomActivitySpam.delete(userKey);
      releaseAllUserMicsAndYoutube(userKey);
      if (typeof endConfessionChairIfGuestLeft === 'function') {
        endConfessionChairIfGuestLeft(userKey, null, 'disconnected');
      }
      const disconnectingEntry = onlinePresenceMap.get(userKey);
      if (disconnectingEntry?.roomId) {
        pauseQuizBotIfRoomEmpty(disconnectingEntry.roomId);
      }
      const t = setTimeout(() => {
        socketGraceTimers.delete(userKey);
        const cur = onlinePresenceMap.get(userKey);
        const lastActiveMs = Math.max(Number(cur?.lastHeartbeat) || 0, Number(cur?.lastSeenMs) || 0);
        if (!userSocketsMap.has(userKey) && cur && Date.now() - lastActiveMs >= PRESENCE_GRACE_MS) {
          removeOnlinePresence(userKey);
        }
      }, PRESENCE_GRACE_MS);
      if (typeof t.unref === 'function') t.unref();
      socketGraceTimers.set(userKey, t);
    }
  });
});

// ==========================================
// QUIET ROOM MESSAGE RETENTION (KEEP NEWEST 500 PER ROOM)
// ==========================================
const ROOM_MESSAGE_RETENTION_CAP = 500;
const ROOM_PRUNE_EVERY_N_MESSAGES = 50;
const ROOM_PRUNE_MIN_INTERVAL_MS = 20000;
const roomPruneCounterMap = new Map();
const roomPruneInFlight = new Set();
const roomLastPrunedAtMap = new Map();

async function pruneRoomMessagesQuietly(roomId) {
  // Zero extra runtime reads: db.js automatically caps messages in RAM to newest 500 without scanning Firestore.
  const rid = String(roomId || '').trim();
  if (rid) roomLastPrunedAtMap.set(rid, Date.now());
  return;
  if (!rid || roomPruneInFlight.has(rid)) return;
  roomPruneInFlight.add(rid);
  try {
    const mode = db.getStorageStatus?.()?.mode || 'client';
    if (mode !== 'admin' && mode !== 'client') return;

    let sortedDocs = [];
    if (mode === 'admin') {
      const adminApp = require('firebase-admin/app');
      const adminFs = require('firebase-admin/firestore');
      const appInstance = adminApp.getApps()[0];
      if (!appInstance) return;
      const fsAdminDb = adminFs.getFirestore(appInstance, db.FIRESTORE_DATABASE_ID);
      const snap = await fsAdminDb.collection('messages').where('room_id', '==', rid).get();
      if (snap.size <= ROOM_MESSAGE_RETENTION_CAP) {
        roomLastPrunedAtMap.set(rid, Date.now());
        return;
      }
      sortedDocs = snap.docs
        .map((d) => {
          const data = d.data() || {};
          return {
            ref: d.ref,
            idStr: String(d.id),
            ts: Number(data.created_at_ms) || 0,
            numId: Number(data.id) || Number(d.id) || 0
          };
        })
        .sort((a, b) => a.ts - b.ts || a.numId - b.numId || a.idStr.localeCompare(b.idStr));

      const excess = sortedDocs.slice(0, sortedDocs.length - ROOM_MESSAGE_RETENTION_CAP);
      for (let i = 0; i < excess.length; i += 150) {
        const chunk = excess.slice(i, i + 150);
        const batch = fsAdminDb.batch();
        for (const item of chunk) batch.delete(item.ref);
        await batch.commit();
        if (i + 150 < excess.length) {
          await new Promise((r) => setTimeout(r, 120));
        }
      }
    } else {
      const fbApp = require('firebase/app');
      const fbFs = require('firebase/firestore');
      const appInstance = fbApp.getApps()[0];
      if (!appInstance) return;
      const fsClientDb = fbFs.getFirestore(appInstance, db.FIRESTORE_DATABASE_ID);
      const snap = await fbFs.getDocs(
        fbFs.query(fbFs.collection(fsClientDb, 'messages'), fbFs.where('room_id', '==', rid))
      );
      if (snap.size <= ROOM_MESSAGE_RETENTION_CAP) {
        roomLastPrunedAtMap.set(rid, Date.now());
        return;
      }
      sortedDocs = snap.docs
        .map((d) => {
          const data = d.data() || {};
          return {
            ref: d.ref,
            idStr: String(d.id),
            ts: Number(data.created_at_ms) || 0,
            numId: Number(data.id) || Number(d.id) || 0
          };
        })
        .sort((a, b) => a.ts - b.ts || a.numId - b.numId || a.idStr.localeCompare(b.idStr));

      const excess = sortedDocs.slice(0, sortedDocs.length - ROOM_MESSAGE_RETENTION_CAP);
      for (let i = 0; i < excess.length; i += 150) {
        const chunk = excess.slice(i, i + 150);
        const batch = fbFs.writeBatch(fsClientDb);
        for (const item of chunk) batch.delete(item.ref);
        await batch.commit();
        if (i + 150 < excess.length) {
          await new Promise((r) => setTimeout(r, 120));
        }
      }
    }
    roomLastPrunedAtMap.set(rid, Date.now());
  } catch (err) {
    console.warn(`[RoomPrune ${rid}] Skipped quiet cleanup:`, err?.message || err);
  } finally {
    roomPruneInFlight.delete(rid);
  }
}

function scheduleQuietRoomPruneCheck(roomId) {
  const rid = String(roomId || '').trim();
  if (!rid) return;
  const nextCount = (roomPruneCounterMap.get(rid) || 0) + 1;
  roomPruneCounterMap.set(rid, nextCount);
  if (nextCount % ROOM_PRUNE_EVERY_N_MESSAGES !== 0) return;
  if (roomPruneInFlight.has(rid)) return;
  const timer = setTimeout(() => {
    pruneRoomMessagesQuietly(rid);
  }, 2000);
  if (typeof timer.unref === 'function') timer.unref();
}

// ==========================================
// STARTUP
// ==========================================
function isQuotaErrorLike(err) {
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

function scheduleDbInitRetry(err) {
  if (dbFirestoreHydrated || isShuttingDown || dbInitRetryTimer) return;
  dbInitRetryAttempts += 1;
  const isQuota = isQuotaErrorLike(err) || Boolean(db.getFirestoreHealth?.()?.quotaExhausted);
  // Quota exhaustion probes once every 5 minutes (1 single read); transient errors back off gently
  const delayMs = isQuota
    ? 5 * 60 * 1000
    : Math.min(5 * 60 * 1000, 30 * 1000 * Math.pow(2, Math.min(dbInitRetryAttempts - 1, 3)));
  dbNextInitRetryAt = new Date(Date.now() + delayMs).toISOString();
  console.warn(
    `[Firebase Retry] Scheduling automatic reconnection attempt #${dbInitRetryAttempts} in ${Math.round(delayMs / 1000)}s (${isQuota ? 'daily quota exhausted' : 'transient error'}).`
  );
  dbInitRetryTimer = setTimeout(() => {
    dbInitRetryTimer = null;
    dbNextInitRetryAt = null;
    if (!dbFirestoreHydrated && !isShuttingDown) {
      runDbInitAttempt();
    }
  }, delayMs);
  if (typeof dbInitRetryTimer.unref === 'function') dbInitRetryTimer.unref();
}

function runDbInitAttempt() {
  if (dbFirestoreHydrated || dbInitPromise) return dbInitPromise;
  dbInitPromise = db
    .init({
      onMessageAdded(msg) {
        if (!io || !msg || !msg.room_id) return;
        const lightMsg = toLightMessageCopy(msg);
        if (msg.is_ghost_only) {
          emitToUserKey(msg.sender_key, 'new_message', lightMsg);
        } else {
          io.to(msg.room_id).emit('new_message', lightMsg);
        }
        scheduleQuietRoomPruneCheck(msg.room_id);
      },
      onMessageUpdated(msg) {
        if (!io || !msg || !msg.room_id) return;
        io.to(msg.room_id).emit('message_updated', toLightMessageCopy(msg));
      },
      onMessageDeleted(msgId, roomId) {
        if (!io || !roomId) return;
        io.to(roomId).emit('message_deleted', { id: msgId, roomId });
      },
      onRoomCleared(roomId) {
        if (!io || !roomId) return;
        io.to(roomId).emit('room_cleared', { roomId });
      },
      onRoomClearedAll() {
        if (!io) return;
        for (const r of db.getAllRooms()) {
          io.to(r.id).emit('room_cleared', { roomId: r.id });
        }
      },
      onPrivateMessage(pm) {
        if (!io || !pm) return;
        const lightPm = toLightPrivateMessageCopy(pm);
        if (pm.from_key) emitToUserKey(pm.from_key, 'private_message', lightPm);
        if (pm.to_key && pm.to_key !== pm.from_key) emitToUserKey(pm.to_key, 'private_message', lightPm);
      },
      onNotification(notif) {
        if (!io || !notif) return;
        if (notif.target_key === '*') {
          io.emit('notification', notif);
        } else if (notif.target_key) {
          emitToUserKey(notif.target_key, 'notification', notif);
        }
      },
      onEmojisChanged(emojis) {
        if (!io) return;
        io.emit('emojis', toLightEmojisList(emojis || db.getAllCustomEmojis()));
      },
      onFramesChanged() {
        if (!io) return;
        io.emit('frames_catalog', toLightFramesList(getEffectiveFramesCatalog()));
      },
      onGiftsChanged(gifts) {
        if (!io) return;
        io.emit('gifts_catalog', toLightGiftsList(gifts || db.getGiftsCatalog()));
      },
      onUsersChanged() {
        scheduleBroadcastPersistentMembers();
      },
      onRanksChanged(ranks) {
        if (!io) return;
        io.emit('ranks', toLightRanksList(ranks || db.getAllRanks()));
      },
      onSettingsChanged(settings) {
        const syncedIconVer = Number(settings?.iconUpdatedAt) || 0;
        if (syncedIconVer > 0 && syncedIconVer !== cachedIconVersion) {
          invalidateDynamicAppIconCache();
          rebuildCachedIconVersionOutputs(syncedIconVer);
        }
        reconcileQuizBotWithSettings(settings);
        if (!io) return;
        io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings(settings)));
      }
    })
    .then(() => {
      dbReady = true;
      dbFirestoreHydrated = Boolean(db.getFirestoreHealth?.()?.firestoreHydrated);
      dbInitRetryAttempts = 0;
      dbNextInitRetryAt = null;
      if (dbInitRetryTimer) {
        clearTimeout(dbInitRetryTimer);
        dbInitRetryTimer = null;
      }
      const bootIconVer = Number(db.getSiteSettings()?.iconUpdatedAt) || 0;
      if (bootIconVer > 0 && bootIconVer !== cachedIconVersion) {
        rebuildCachedIconVersionOutputs(bootIconVer);
      }

      // Sync RAM chat levels with freshly hydrated Firestore records so no user stays at pre-hydration level 1
      for (const [uidStr, st] of userLevelStateRamMap.entries()) {
        if (!st || st.dirtyLevel || st.dirtyClicks) continue;
        const freshRow = /^\d+$/.test(uidStr) ? db.findUserById(Number(uidStr)) : null;
        if (freshRow) {
          st.level = Math.max(1, Math.floor(Number(freshRow.chat_level) || 1));
          st.clicks = Math.max(0, Math.floor(Number(freshRow.level_clicks) || 0));
        }
      }

      // Restore Quiz Bot state seamlessly from persisted Firebase settings after server boot/restart
      restoreQuizBotOnStartup();

      // Safely remove ONLY old offline inflated duplicate Owner account (activity_points > 1B or coins > 1T) after full Firestore hydration
      if (dbFirestoreHydrated && typeof db.cleanupDuplicateOwnerAccount === 'function') {
        db.cleanupDuplicateOwnerAccount({ activeUserKeys: Array.from(onlinePresenceMap.keys()) })
          .then((res) => {
            if (res && Array.isArray(res.deleted) && res.deleted.length > 0 && io) {
              scheduleBroadcastPersistentMembers();
              broadcastGlobalOnlineUsers();
              emitAdminSyncEvent('users_updated', {
                reason: 'owner_dedup',
                deletedIds: res.deleted.map((d) => d.id)
              });
            }
          })
          .catch((err) => {
            console.error('[OwnerDedup] Cleanup check failed:', err?.message || err);
          });
      }

      if (!backgroundLoopsStarted) {
        backgroundLoopsStarted = true;
        // Anti-AFK Policy: passive 5-minute online presence reward removed; rewards occur exclusively on genuine text chat activity.
        startVirtualMembersLoop();
        startMuteExpiryMonitor();
        startPresenceSweeper();
        startScheduledMessagesLoop();
      }

      if (io) {
        io.emit('rooms', buildRoomsPayload(false));
        io.emit('ranks', toLightRanksList(db.getAllRanks()));
        io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings(db.getSiteSettings())));
        scheduleBroadcastPersistentMembers();
      }
    })
    .catch((err) => {
      dbInitPromise = null;
      // Local fallback keeps the chat online 24/7 with cached/default rooms while retrying Firestore in background
      if (db.getStorageStatus?.()?.initialized) {
        dbReady = true;
        if (!backgroundLoopsStarted) {
          backgroundLoopsStarted = true;
          startVirtualMembersLoop();
          startMuteExpiryMonitor();
          startPresenceSweeper();
          startScheduledMessagesLoop();
        }
        if (io) {
          io.emit('rooms', buildRoomsPayload(false));
          io.emit('ranks', toLightRanksList(db.getAllRanks()));
          io.emit('settings', toLightSettingsCopy(db.getPublicSiteSettings(db.getSiteSettings())));
          scheduleBroadcastPersistentMembers();
        }
      }
      console.error('Background Firebase initialization error:', err?.message || err);
      scheduleDbInitRetry(err);
    });
  return dbInitPromise;
}

function start() {
  server.on('error', (err) => {
    console.error('Fatal server listen error:', err);
    process.exit(1);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Asil Arab Chat Server (Socket.io + Real-Time) listening on http://0.0.0.0:${PORT}`);
    scheduleQuizBotStartupRestore();
  });

  runDbInitAttempt();
}

let isShuttingDown = false;
async function gracefulShutdown(signal) {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`Received ${signal}, flushing pending Firestore writes...`);
  try {
    server.close(() => {});
    if (typeof flushDirtyChatLevelsToFirestore === 'function') {
      await flushDirtyChatLevelsToFirestore({ maxWaitMs: 2500 });
    }
    if (typeof db.flushWrites === 'function') {
      await db.flushWrites({ waitJson: false, maxWaitMs: 3000 });
    }
  } catch {
    // ignore
  }
  process.exit(0);
}
process.on('unhandledRejection', (reason) => {
  console.error('[UnhandledRejection Guard]', reason?.stack || reason);
});

process.on('uncaughtException', (err) => {
  console.error('[UncaughtException Guard]', err?.stack || err);
});

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

start();

