(function (global) {
  'use strict';

  const MAX_GIF_BYTES = Math.round(2.5 * 1024 * 1024);
  const MAX_EMOJI_GIF_BYTES = 4 * 1024 * 1024;
  const MAX_FRAME_GIF_BYTES = 5 * 1024 * 1024;
  const MAX_STATIC_BYTES = 300 * 1024;

  function isSvgFile(file) {
    if (!file) return false;
    const t = String(file.type || '').toLowerCase();
    return t === 'image/svg+xml' || /\.svg$/i.test(String(file.name || ''));
  }

  function readAscii(bytes, start, len) {
    let s = '';
    const end = Math.min(bytes.length, start + len);
    for (let i = start; i < end; i += 1) {
      s += String.fromCharCode(bytes[i]);
    }
    return s;
  }

  function hasAsciiFourCC(bytes, fourcc, startOffset = 0) {
    const c0 = fourcc.charCodeAt(0);
    const c1 = fourcc.charCodeAt(1);
    const c2 = fourcc.charCodeAt(2);
    const c3 = fourcc.charCodeAt(3);
    for (let i = startOffset; i <= bytes.length - 4; i += 1) {
      if (bytes[i] === c0 && bytes[i + 1] === c1 && bytes[i + 2] === c2 && bytes[i + 3] === c3) {
        return true;
      }
    }
    return false;
  }

  function isApngHeaderBytes(bytes) {
    if (!bytes || bytes.length < 24) return false;
    const isPng =
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
    if (!isPng) return false;
    let offset = 8;
    while (offset + 8 <= bytes.length) {
      const len =
        ((bytes[offset] << 24) >>> 0) +
        (bytes[offset + 1] << 16) +
        (bytes[offset + 2] << 8) +
        bytes[offset + 3];
      const type = readAscii(bytes, offset + 4, 4);
      if (type === 'acTL') return true;
      if (type === 'IDAT' || type === 'IEND') return false;
      const nextOffset = offset + 12 + len;
      if (nextOffset <= offset || nextOffset > bytes.length) break;
      offset = nextOffset;
    }
    return hasAsciiFourCC(bytes, 'acTL', 8);
  }

  function isAnimatedWebpBytes(bytes) {
    if (!bytes || bytes.length < 21) return false;
    if (readAscii(bytes, 0, 4) !== 'RIFF' || readAscii(bytes, 8, 4) !== 'WEBP') return false;
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const chunkId = readAscii(bytes, offset, 4);
      const chunkLen =
        bytes[offset + 4] |
        (bytes[offset + 5] << 8) |
        (bytes[offset + 6] << 16) |
        ((bytes[offset + 7] << 24) >>> 0);
      if (chunkId === 'VP8X' && offset + 9 <= bytes.length && (bytes[offset + 8] & 0x02) !== 0) {
        return true;
      }
      if (chunkId === 'ANIM' || chunkId === 'ANMF') {
        return true;
      }
      const padded = chunkLen + (chunkLen & 1);
      const nextOffset = offset + 8 + padded;
      if (nextOffset <= offset + 8 || nextOffset > bytes.length) break;
      offset = nextOffset;
    }
    return hasAsciiFourCC(bytes, 'ANIM', 12) || hasAsciiFourCC(bytes, 'ANMF', 12);
  }

  async function detectAnimatedImageInfo(file) {
    if (!file) return null;
    const t = String(file.type || '').toLowerCase().split(';')[0].trim();
    const name = String(file.name || '');
    try {
      if (typeof file.slice === 'function') {
        const probeSize = Math.min(Number(file.size) || 524288, 524288);
        const buf = await file.slice(0, probeSize).arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes.length >= 6) {
          const sig = readAscii(bytes, 0, 6);
          if (sig === 'GIF87a' || sig === 'GIF89a') {
            return { isAnimated: true, mimeType: 'image/gif', ext: 'gif' };
          }
        }
        if (isAnimatedWebpBytes(bytes)) {
          return { isAnimated: true, mimeType: 'image/webp', ext: 'webp' };
        }
        if (isApngHeaderBytes(bytes)) {
          return { isAnimated: true, mimeType: 'image/png', ext: 'png' };
        }
        if (t === 'image/gif') {
          return { isAnimated: true, mimeType: 'image/gif', ext: 'gif' };
        }
        if (t === 'image/apng') {
          return { isAnimated: true, mimeType: 'image/png', ext: 'png' };
        }
        return null;
      }
    } catch {
      // ignore signature probe failure
    }
    if (t === 'image/gif' || /\.gif$/i.test(name)) {
      return { isAnimated: true, mimeType: 'image/gif', ext: 'gif' };
    }
    if (t === 'image/apng' || /\.apng$/i.test(name)) {
      return { isAnimated: true, mimeType: 'image/png', ext: 'png' };
    }
    return null;
  }

  async function isGifFile(file) {
    const info = await detectAnimatedImageInfo(file);
    return Boolean(info);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة من الجهاز.'));
      reader.readAsDataURL(file);
    });
  }

  function loadHtmlImageFromFile(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      let objUrl = '';
      try {
        objUrl = URL.createObjectURL(file);
      } catch {
        objUrl = '';
      }
      const cleanupObj = () => {
        if (objUrl) {
          try { URL.revokeObjectURL(objUrl); } catch { /* ignore */ }
          objUrl = '';
        }
      };
      img.onload = () => {
        cleanupObj();
        resolve({
          source: img,
          width: img.naturalWidth || img.width || 1,
          height: img.naturalHeight || img.height || 1,
          close: () => {
            try { img.src = ''; } catch { /* ignore */ }
          }
        });
      };
      img.onerror = async () => {
        cleanupObj();
        try {
          const dataUrl = await readFileAsDataUrl(file);
          const fallbackImg = new Image();
          fallbackImg.onload = () => {
            resolve({
              source: fallbackImg,
              width: fallbackImg.naturalWidth || fallbackImg.width || 1,
              height: fallbackImg.naturalHeight || fallbackImg.height || 1,
              close: () => {
                try { fallbackImg.src = ''; } catch { /* ignore */ }
              }
            });
          };
          fallbackImg.onerror = () => reject(new Error('ملف الصورة غير مدعوم أو تالف.'));
          fallbackImg.src = dataUrl;
        } catch (err) {
          reject(err || new Error('تعذر تحميل الصورة.'));
        }
      };
      if (objUrl) {
        img.src = objUrl;
      } else {
        readFileAsDataUrl(file).then((u) => { img.src = u; }).catch(reject);
      }
    });
  }

  async function decodeImage(file) {
    if (typeof global.createImageBitmap === 'function' && !isSvgFile(file)) {
      try {
        const bitmap = await global.createImageBitmap(file);
        if (bitmap && bitmap.width > 0 && bitmap.height > 0) {
          return {
            source: bitmap,
            width: bitmap.width,
            height: bitmap.height,
            close: () => {
              try { bitmap.close(); } catch { /* ignore */ }
            }
          };
        }
      } catch {
        // Fallback cleanly to HTMLImageElement
      }
    }
    return loadHtmlImageFromFile(file);
  }

  function releaseCanvas(canvas) {
    if (!canvas) return;
    try {
      canvas.width = 0;
      canvas.height = 0;
    } catch {
      // ignore
    }
  }

  function canvasToBlobAsync(canvas, mimeType, quality) {
    return new Promise((resolve, reject) => {
      try {
        canvas.toBlob(
          (blob) => {
            if (blob && blob.size > 0) resolve(blob);
            else reject(new Error('تعذر ضغط الصورة في المتصفح.'));
          },
          mimeType,
          quality
        );
      } catch (err) {
        reject(err);
      }
    });
  }

  function buildOutputFile(blob, baseName, ext, mimeType) {
    const cleanBase = String(baseName || 'image')
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9\u0600-\u06FF_-]+/g, '_')
      .slice(0, 40) || 'image';
    const fileName = `${cleanBase}.${ext}`;
    if (typeof File === 'function') {
      try {
        return new File([blob], fileName, { type: mimeType, lastModified: Date.now() });
      } catch {
        // Older mobile browsers
      }
    }
    return blob;
  }

  function hasAnyTransparentPixels(data) {
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 245) return true;
    }
    return false;
  }

  function knockoutOpaqueWhiteFrameBackground(ctx, size) {
    const imgData = ctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    if (hasAnyTransparentPixels(d)) return;

    const isNearWhite = (idx) =>
      d[idx] >= 242 && d[idx + 1] >= 242 && d[idx + 2] >= 242 && d[idx + 3] >= 240;

    const total = size * size;
    const visited = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const trySeed = (x, y) => {
      if (x < 0 || y < 0 || x >= size || y >= size) return;
      const p = y * size + x;
      if (visited[p]) return;
      if (isNearWhite(p * 4)) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    // Seed from outer edges and center circle (so avatar center isn't blocked if JPEG had white center)
    for (let i = 0; i < size; i += 1) {
      trySeed(i, 0);
      trySeed(i, size - 1);
      trySeed(0, i);
      trySeed(size - 1, i);
    }
    const mid = Math.floor(size / 2);
    for (let dy = -6; dy <= 6; dy += 2) {
      for (let dx = -6; dx <= 6; dx += 2) {
        trySeed(mid + dx, mid + dy);
      }
    }

    if (tail === 0) return;

    while (head < tail) {
      const p = queue[head++];
      const idx = p * 4;
      d[idx + 3] = 0;
      const x = p % size;
      const y = (p - x) / size;

      if (x > 0) trySeed(x - 1, y);
      if (x + 1 < size) trySeed(x + 1, y);
      if (y > 0) trySeed(x, y - 1);
      if (y + 1 < size) trySeed(x, y + 1);
    }
    ctx.putImageData(imgData, 0, 0);
  }

  async function renderFixedSquarePng(decoded, squareSize, options = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = squareSize;
    canvas.height = squareSize;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      releaseCanvas(canvas);
      throw new Error('المتصفح لا يدعم معالجة الصور.');
    }
    try {
      ctx.clearRect(0, 0, squareSize, squareSize);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const scale = Math.min(squareSize / decoded.width, squareSize / decoded.height);
      const drawW = Math.max(1, Math.round(decoded.width * scale));
      const drawH = Math.max(1, Math.round(decoded.height * scale));
      const dx = Math.floor((squareSize - drawW) / 2);
      const dy = Math.floor((squareSize - drawH) / 2);
      ctx.drawImage(decoded.source, dx, dy, drawW, drawH);

      if (options.knockoutWhiteFrame) {
        knockoutOpaqueWhiteFrameBackground(ctx, squareSize);
      }

      const blob = await canvasToBlobAsync(canvas, 'image/png', 0.92);
      return {
        blob,
        mimeType: 'image/png',
        ext: 'png',
        width: squareSize,
        height: squareSize
      };
    } finally {
      releaseCanvas(canvas);
    }
  }

  async function renderCompressedProportional(decoded, opts = {}) {
    const maxWidth = Number(opts.maxWidth) || 800;
    const maxHeight = Number(opts.maxHeight) || 800;
    const maxBytes = Number(opts.maxBytes) || MAX_STATIC_BYTES;
    const preserveAlphaIfPngFits = Boolean(opts.preserveAlpha);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      releaseCanvas(canvas);
      throw new Error('المتصفح لا يدعم معالجة الصور.');
    }

    try {
      if (preserveAlphaIfPngFits) {
        const alphaScale = Math.min(1, maxWidth / decoded.width, maxHeight / decoded.height);
        const aw = Math.max(1, Math.round(decoded.width * alphaScale));
        const ah = Math.max(1, Math.round(decoded.height * alphaScale));
        canvas.width = aw;
        canvas.height = ah;
        ctx.clearRect(0, 0, aw, ah);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decoded.source, 0, 0, aw, ah);
        const checkData = ctx.getImageData(0, 0, aw, ah).data;
        if (hasAnyTransparentPixels(checkData)) {
          const pngBlob = await canvasToBlobAsync(canvas, 'image/png', 0.92);
          if (pngBlob.size <= maxBytes) {
            return { blob: pngBlob, mimeType: 'image/png', ext: 'png', width: aw, height: ah };
          }
        }
      }

      const scaleFactors = [1, 0.82, 0.65, 0.5];
      const qualities = [0.86, 0.76, 0.66, 0.56, 0.45];
      let best = null;

      for (const factor of scaleFactors) {
        const capW = Math.max(120, Math.round(maxWidth * factor));
        const capH = Math.max(120, Math.round(maxHeight * factor));
        const scale = Math.min(1, capW / decoded.width, capH / decoded.height);
        const w = Math.max(1, Math.round(decoded.width * scale));
        const h = Math.max(1, Math.round(decoded.height * scale));
        canvas.width = w;
        canvas.height = h;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decoded.source, 0, 0, w, h);

        for (const q of qualities) {
          const blob = await canvasToBlobAsync(canvas, 'image/jpeg', q);
          if (!best || blob.size < best.blob.size) {
            best = { blob, mimeType: 'image/jpeg', ext: 'jpg', width: w, height: h };
          }
          if (blob.size <= maxBytes) {
            return { blob, mimeType: 'image/jpeg', ext: 'jpg', width: w, height: h };
          }
        }
      }
      if (best) return best;
      throw new Error('تعذر ضغط الصورة بالحجم المطلوب.');
    } finally {
      releaseCanvas(canvas);
    }
  }

  const PRESETS = {
    rank_icon: { kind: 'square_png', size: 64 },
    emoji: { kind: 'square_png', size: 64 },
    frame: { kind: 'square_png', size: 250, knockoutWhiteFrame: true },
    wallpaper: { kind: 'proportional', maxWidth: 800, maxHeight: 1100, maxBytes: MAX_STATIC_BYTES },
    cover: { kind: 'proportional', maxWidth: 800, maxHeight: 600, maxBytes: MAX_STATIC_BYTES },
    avatar: { kind: 'proportional', maxWidth: 400, maxHeight: 400, maxBytes: MAX_STATIC_BYTES },
    bot_avatar: { kind: 'proportional', maxWidth: 400, maxHeight: 400, maxBytes: MAX_STATIC_BYTES },
    logo: { kind: 'proportional', maxWidth: 320, maxHeight: 320, maxBytes: MAX_STATIC_BYTES, preserveAlpha: true },
    chat_image: { kind: 'proportional', maxWidth: 900, maxHeight: 900, maxBytes: MAX_STATIC_BYTES },
    news: { kind: 'proportional', maxWidth: 800, maxHeight: 800, maxBytes: MAX_STATIC_BYTES }
  };

  async function processImage(file, presetName = 'chat_image') {
    if (!file) throw new Error('لم يتم اختيار أي ملف.');
    if (presetName === 'frame' && (file.size || 0) > MAX_FRAME_GIF_BYTES) {
      throw new Error('حجم الإطار يجب ألا يتجاوز 5 ميجابايت.');
    }
    const animatedInfo = await detectAnimatedImageInfo(file);
    if (animatedInfo) {
      const gifLimit = presetName === 'frame'
        ? MAX_FRAME_GIF_BYTES
        : (presetName === 'emoji' ? MAX_EMOJI_GIF_BYTES : MAX_GIF_BYTES);
      if (file.size > gifLimit) {
        throw new Error(
          presetName === 'frame'
            ? 'حجم الإطار المتحرك يجب ألا يتجاوز 5 ميجابايت.'
            : presetName === 'emoji'
              ? 'حجم الفيس المتحرك يجب ألا يتجاوز 4 ميجابايت.'
              : 'حجم الصورة المتحركة يجب أن يكون أقل من 2.5 ميجابايت.'
        );
      }
      const rawType = String(file.type || '').toLowerCase().split(';')[0].trim();
      const rawName = String(file.name || '').trim();
      const expectedExtRe = new RegExp(`\\.${animatedInfo.ext}$`, 'i');
      const needsTypeOrNameFix =
        rawType !== animatedInfo.mimeType || !rawName || !expectedExtRe.test(rawName);
      const outFile = needsTypeOrNameFix
        ? buildOutputFile(file, rawName || 'animated', animatedInfo.ext, animatedInfo.mimeType)
        : file;
      return {
        file: outFile,
        blob: outFile,
        fileName: outFile.name || `animated.${animatedInfo.ext}`,
        mimeType: animatedInfo.mimeType,
        isGif: true,
        isAnimated: true,
        width: 0,
        height: 0,
        sizeBytes: outFile.size || file.size
      };
    }

    if (isSvgFile(file) && (presetName === 'frame' || presetName === 'rank_icon' || presetName === 'emoji' || presetName === 'logo')) {
      if (file.size <= MAX_STATIC_BYTES) {
        return {
          file,
          blob: file,
          fileName: file.name || 'graphic.svg',
          mimeType: 'image/svg+xml',
          isGif: false,
          width: 0,
          height: 0,
          sizeBytes: file.size
        };
      }
    }

    const spec = PRESETS[presetName] || PRESETS.chat_image;
    const decoded = await decodeImage(file);
    try {
      const rendered = spec.kind === 'square_png'
        ? await renderFixedSquarePng(decoded, spec.size, { knockoutWhiteFrame: Boolean(spec.knockoutWhiteFrame) })
        : await renderCompressedProportional(decoded, spec);

      const outFile = buildOutputFile(rendered.blob, file.name, rendered.ext, rendered.mimeType);
      return {
        file: outFile,
        blob: rendered.blob,
        fileName: outFile.name || `upload.${rendered.ext}`,
        mimeType: rendered.mimeType,
        isGif: false,
        width: rendered.width,
        height: rendered.height,
        sizeBytes: rendered.blob.size
      };
    } finally {
      decoded.close();
    }
  }

  global.AsilMediaResizer = {
    MAX_GIF_BYTES,
    MAX_EMOJI_GIF_BYTES,
    MAX_FRAME_GIF_BYTES,
    MAX_STATIC_BYTES,
    detectAnimatedImageInfo,
    isGifFile,
    processImage,
    processRankIcon: (f) => processImage(f, 'rank_icon'),
    processEmoji: (f) => processImage(f, 'emoji'),
    processFrame: (f) => processImage(f, 'frame'),
    processWallpaper: (f) => processImage(f, 'wallpaper'),
    processCover: (f) => processImage(f, 'cover'),
    processAvatar: (f) => processImage(f, 'avatar'),
    processBotAvatar: (f) => processImage(f, 'bot_avatar'),
    processLogo: (f) => processImage(f, 'logo'),
    processChatImage: (f) => processImage(f, 'chat_image'),
    processNewsImage: (f) => processImage(f, 'news')
  };
})(typeof window !== 'undefined' ? window : globalThis);
