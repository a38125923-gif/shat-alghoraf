(function (global) {
  'use strict';

  const MAX_ORIGINAL_IMAGE_BYTES = 8 * 1024 * 1024;
  const MAX_GIF_BYTES = Math.round(2.5 * 1024 * 1024);
  const MAX_EMOJI_GIF_BYTES = 4 * 1024 * 1024;
  const MAX_FRAME_GIF_BYTES = 5 * 1024 * 1024;
  const MAX_STATIC_BYTES = 100 * 1024;
  const MAX_LOGO_BYTES = 220 * 1024;
  const DEFAULT_COMPRESS_QUALITY = 0.75;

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

  function isPngBytes(bytes) {
    return Boolean(
      bytes &&
      bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
    );
  }

  function isApngHeaderBytes(bytes) {
    if (!bytes || bytes.length < 24 || !isPngBytes(bytes)) return false;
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

  function isWebpBytes(bytes) {
    return Boolean(
      bytes &&
      bytes.length >= 12 &&
      readAscii(bytes, 0, 4) === 'RIFF' &&
      readAscii(bytes, 8, 4) === 'WEBP'
    );
  }

  function isAnimatedWebpBytes(bytes) {
    if (!bytes || bytes.length < 21 || !isWebpBytes(bytes)) return false;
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

  async function detectMediaSignatureInfo(file) {
    if (!file) return null;
    const t = String(file.type || '').toLowerCase().split(';')[0].trim();
    const name = String(file.name || '');

    if (isSvgFile(file)) {
      return { isAnimated: false, isGif: false, isWebp: false, isSvg: true, mimeType: 'image/svg+xml', ext: 'svg' };
    }

    try {
      if (typeof file.slice === 'function') {
        const probeSize = Math.min(Number(file.size) || 524288, 524288);
        const buf = await file.slice(0, probeSize).arrayBuffer();
        const bytes = new Uint8Array(buf);
        if (bytes.length >= 6) {
          const sig = readAscii(bytes, 0, 6);
          if (sig === 'GIF87a' || sig === 'GIF89a') {
            return { isAnimated: true, isGif: true, isWebp: false, isSvg: false, mimeType: 'image/gif', ext: 'gif' };
          }
        }
        if (isWebpBytes(bytes)) {
          const animWebp = isAnimatedWebpBytes(bytes);
          return { isAnimated: animWebp, isGif: animWebp, isWebp: true, isSvg: false, mimeType: 'image/webp', ext: 'webp' };
        }
        if (isApngHeaderBytes(bytes)) {
          return { isAnimated: true, isGif: true, isWebp: false, isSvg: false, mimeType: 'image/png', ext: 'png' };
        }
        if (isPngBytes(bytes)) {
          return { isAnimated: false, isGif: false, isWebp: false, isSvg: false, mimeType: 'image/png', ext: 'png' };
        }
        if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
          return { isAnimated: false, isGif: false, isWebp: false, isSvg: false, mimeType: 'image/jpeg', ext: 'jpg' };
        }
      }
    } catch {
      // ignore signature probe failure
    }

    if (t === 'image/gif' || /\.gif$/i.test(name)) {
      return { isAnimated: true, isGif: true, isWebp: false, isSvg: false, mimeType: 'image/gif', ext: 'gif' };
    }
    if (t === 'image/webp' || /\.webp$/i.test(name)) {
      return { isAnimated: false, isGif: false, isWebp: true, isSvg: false, mimeType: 'image/webp', ext: 'webp' };
    }
    if (t === 'image/apng' || /\.apng$/i.test(name)) {
      return { isAnimated: true, isGif: true, isWebp: false, isSvg: false, mimeType: 'image/png', ext: 'png' };
    }
    if (t === 'image/png' || /\.png$/i.test(name)) {
      return { isAnimated: false, isGif: false, isWebp: false, isSvg: false, mimeType: 'image/png', ext: 'png' };
    }
    if (t === 'image/jpeg' || t === 'image/jpg' || /\.(jpe?g)$/i.test(name)) {
      return { isAnimated: false, isGif: false, isWebp: false, isSvg: false, mimeType: 'image/jpeg', ext: 'jpg' };
    }
    return null;
  }

  async function detectAnimatedImageInfo(file) {
    const info = await detectMediaSignatureInfo(file);
    if (!info || !info.isAnimated) return null;
    return info;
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

  async function renderFixedSquarePng(decoded, squareSize) {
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

  async function renderTransparentLogoPng(decoded, opts = {}) {
    const maxWidth = Number(opts.maxWidth) || 512;
    const maxHeight = Number(opts.maxHeight) || 512;
    const maxBytes = Number(opts.maxBytes) || MAX_LOGO_BYTES;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      releaseCanvas(canvas);
      throw new Error('المتصفح لا يدعم معالجة الصور.');
    }
    try {
      const scaleFactors = [1, 0.8, 0.65, 0.5, 0.38];
      let best = null;
      for (const factor of scaleFactors) {
        const capW = Math.max(96, Math.round(maxWidth * factor));
        const capH = Math.max(96, Math.round(maxHeight * factor));
        const scale = Math.min(1, capW / decoded.width, capH / decoded.height);
        const w = Math.max(1, Math.round(decoded.width * scale));
        const h = Math.max(1, Math.round(decoded.height * scale));
        canvas.width = w;
        canvas.height = h;
        ctx.clearRect(0, 0, w, h);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(decoded.source, 0, 0, w, h);

        const pngBlob = await canvasToBlobAsync(canvas, 'image/png', 0.92);
        if (!best || pngBlob.size < best.blob.size) {
          best = { blob: pngBlob, mimeType: 'image/png', ext: 'png', width: w, height: h };
        }
        if (pngBlob.size <= maxBytes) {
          return { blob: pngBlob, mimeType: 'image/png', ext: 'png', width: w, height: h };
        }
      }
      if (best) return best;
      throw new Error('تعذر تجهيز شعار الموقع بصيغة PNG.');
    } finally {
      releaseCanvas(canvas);
    }
  }

  async function renderCompressedProportional(decoded, opts = {}) {
    if (opts.allowJpegFallback === false) {
      return renderTransparentLogoPng(decoded, opts);
    }

    const maxWidth = Number(opts.maxWidth) || 600;
    const maxHeight = Number(opts.maxHeight) || 600;
    const maxBytes = Number(opts.maxBytes) || MAX_STATIC_BYTES;
    const baseQuality = Number(opts.quality) || DEFAULT_COMPRESS_QUALITY;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      releaseCanvas(canvas);
      throw new Error('المتصفح لا يدعم معالجة الصور.');
    }

    try {
      const initScale = Math.min(1, maxWidth / decoded.width, maxHeight / decoded.height);
      const initW = Math.max(1, Math.round(decoded.width * initScale));
      const initH = Math.max(1, Math.round(decoded.height * initScale));
      canvas.width = initW;
      canvas.height = initH;
      ctx.clearRect(0, 0, initW, initH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(decoded.source, 0, 0, initW, initH);

      let sourceHasAlpha = false;
      try {
        const checkData = ctx.getImageData(0, 0, initW, initH).data;
        sourceHasAlpha = hasAnyTransparentPixels(checkData);
      } catch {
        sourceHasAlpha = false;
      }

      const scaleFactors = [1, 0.85, 0.7, 0.55];
      const qualities = [baseQuality, 0.65, 0.55, 0.45];

      if (sourceHasAlpha) {
        let bestAlpha = null;
        for (const factor of scaleFactors) {
          const capW = Math.max(120, Math.round(maxWidth * factor));
          const capH = Math.max(120, Math.round(maxHeight * factor));
          const scale = Math.min(1, capW / decoded.width, capH / decoded.height);
          const w = Math.max(1, Math.round(decoded.width * scale));
          const h = Math.max(1, Math.round(decoded.height * scale));
          canvas.width = w;
          canvas.height = h;
          ctx.clearRect(0, 0, w, h);
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(decoded.source, 0, 0, w, h);

          for (const q of qualities) {
            try {
              const webpBlob = await canvasToBlobAsync(canvas, 'image/webp', q);
              if (webpBlob && String(webpBlob.type || '').toLowerCase() === 'image/webp') {
                if (!bestAlpha || webpBlob.size < bestAlpha.blob.size) {
                  bestAlpha = { blob: webpBlob, mimeType: 'image/webp', ext: 'webp', width: w, height: h };
                }
                if (webpBlob.size <= maxBytes) {
                  return { blob: webpBlob, mimeType: 'image/webp', ext: 'webp', width: w, height: h };
                }
              }
            } catch {
              // ignore WebP unsupported
            }
          }

          try {
            const pngBlob = await canvasToBlobAsync(canvas, 'image/png', 0.9);
            if (!bestAlpha || pngBlob.size < bestAlpha.blob.size) {
              bestAlpha = { blob: pngBlob, mimeType: 'image/png', ext: 'png', width: w, height: h };
            }
            if (pngBlob.size <= maxBytes) {
              return { blob: pngBlob, mimeType: 'image/png', ext: 'png', width: w, height: h };
            }
          } catch {
            // ignore
          }
        }
        if (bestAlpha) return bestAlpha;
      }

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
    emoji: { kind: 'bypass', maxBytes: MAX_EMOJI_GIF_BYTES },
    frame: { kind: 'bypass', maxBytes: MAX_FRAME_GIF_BYTES },
    wallpaper: { kind: 'proportional', maxWidth: 800, maxHeight: 800, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY },
    cover: { kind: 'proportional', maxWidth: 800, maxHeight: 800, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY },
    avatar: { kind: 'proportional', maxWidth: 300, maxHeight: 300, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY },
    bot_avatar: { kind: 'proportional', maxWidth: 300, maxHeight: 300, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY },
    logo: { kind: 'proportional', maxWidth: 512, maxHeight: 512, maxBytes: MAX_LOGO_BYTES, preserveAlpha: true, allowJpegFallback: false },
    chat_image: { kind: 'proportional', maxWidth: 600, maxHeight: 600, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY },
    news: { kind: 'proportional', maxWidth: 600, maxHeight: 600, maxBytes: MAX_STATIC_BYTES, quality: DEFAULT_COMPRESS_QUALITY }
  };

  function buildPassthroughResult(file, mediaInfo) {
    const rawType = String(file.type || '').toLowerCase().split(';')[0].trim();
    const rawName = String(file.name || '').trim();
    const targetMime = mediaInfo?.mimeType || rawType || 'image/png';
    const targetExt = mediaInfo?.ext || (targetMime === 'image/webp' ? 'webp' : (targetMime === 'image/gif' ? 'gif' : 'png'));
    const expectedExtRe = new RegExp(`\\.${targetExt}$`, 'i');
    const needsTypeOrNameFix = Boolean(
      mediaInfo?.mimeType && (rawType !== mediaInfo.mimeType || !rawName || !expectedExtRe.test(rawName))
    );
    const outFile = needsTypeOrNameFix
      ? buildOutputFile(file, rawName || 'media', targetExt, targetMime)
      : file;
    return {
      file: outFile,
      blob: outFile,
      fileName: outFile.name || rawName || `media.${targetExt}`,
      mimeType: targetMime,
      isGif: Boolean(mediaInfo?.isAnimated),
      isAnimated: Boolean(mediaInfo?.isAnimated),
      isWebp: Boolean(mediaInfo?.isWebp),
      bypassed: true,
      width: 0,
      height: 0,
      sizeBytes: outFile.size || file.size || 0
    };
  }

  async function processImage(file, presetName = 'chat_image') {
    if (!file) throw new Error('لم يتم اختيار أي ملف.');
    const origBytes = Number(file.size) || 0;
    if (origBytes > MAX_ORIGINAL_IMAGE_BYTES) {
      throw new Error('حجم الصورة الأصلية يتجاوز الحد الأقصى المسموح (8 ميجابايت). يرجى اختيار صورة أصغر.');
    }

    const spec = PRESETS[presetName] || PRESETS.chat_image;
    const mediaInfo = await detectMediaSignatureInfo(file);

    // Strict exclusion: NEVER compress or re-encode GIF, WebP (animated or static), APNG, frames/wings, or owner emojis/stickers.
    if (spec.kind === 'bypass') {
      const cap = spec.maxBytes || MAX_FRAME_GIF_BYTES;
      if (origBytes > cap) {
        throw new Error(
          presetName === 'frame'
            ? 'حجم الإطار يجب ألا يتجاوز 5 ميجابايت.'
            : 'حجم الفيس أو الملصق يجب ألا يتجاوز 4 ميجابايت.'
        );
      }
      return buildPassthroughResult(file, mediaInfo);
    }

    if (mediaInfo && (mediaInfo.isAnimated || mediaInfo.isGif)) {
      if (origBytes > MAX_GIF_BYTES) {
        throw new Error('حجم الصورة المتحركة يجب أن يكون أقل من 2.5 ميجابايت.');
      }
      return buildPassthroughResult(file, mediaInfo);
    }

    if (mediaInfo && mediaInfo.isWebp) {
      return buildPassthroughResult(file, mediaInfo);
    }

    if (mediaInfo && mediaInfo.isSvg && (presetName === 'rank_icon' || presetName === 'logo')) {
      if (origBytes <= MAX_LOGO_BYTES) {
        return buildPassthroughResult(file, mediaInfo);
      }
    }

    let decoded = null;
    try {
      decoded = await decodeImage(file);

      // Preserve existing crisp transparent PNG logo without unnecessary re-encoding or JPEG conversion
      if (presetName === 'logo' && mediaInfo?.mimeType === 'image/png' && decoded.width <= spec.maxWidth && decoded.height <= spec.maxHeight && origBytes <= spec.maxBytes) {
        return buildPassthroughResult(file, mediaInfo);
      }

      const rendered = spec.kind === 'square_png'
        ? await renderFixedSquarePng(decoded, spec.size)
        : await renderCompressedProportional(decoded, spec);

      const outFile = buildOutputFile(rendered.blob, file.name, rendered.ext, rendered.mimeType);
      return {
        file: outFile,
        blob: rendered.blob,
        fileName: outFile.name || `upload.${rendered.ext}`,
        mimeType: rendered.mimeType,
        isGif: false,
        isAnimated: false,
        isWebp: rendered.mimeType === 'image/webp',
        bypassed: false,
        width: rendered.width,
        height: rendered.height,
        sizeBytes: rendered.blob.size
      };
    } catch (err) {
      const msg = String(err?.message || '').trim();
      throw new Error(msg || 'تعذر معالجة الصورة أو ضغطها في المتصفح.');
    } finally {
      if (decoded && typeof decoded.close === 'function') {
        try { decoded.close(); } catch { /* ignore */ }
      }
    }
  }

  global.AsilMediaResizer = {
    MAX_ORIGINAL_IMAGE_BYTES,
    MAX_GIF_BYTES,
    MAX_EMOJI_GIF_BYTES,
    MAX_FRAME_GIF_BYTES,
    MAX_STATIC_BYTES,
    MAX_LOGO_BYTES,
    DEFAULT_COMPRESS_QUALITY,
    PRESETS,
    detectMediaSignatureInfo,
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
