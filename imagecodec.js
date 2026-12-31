// Minimal baseline JPEG (SOF0) decoder + PNG encoder, zero dependencies.
const zlib = require('zlib');

const ZZ = [0,1,8,16,9,2,3,10,17,24,32,25,18,11,4,5,12,19,26,33,40,48,41,34,27,20,13,6,7,14,21,28,35,42,49,56,57,50,43,36,29,22,15,23,30,37,44,51,58,59,52,45,38,31,39,46,53,60,61,54,47,55,62,63];

// IDCT via separable float transform
const COS = [];
for (let x = 0; x < 8; x++) { COS.push([]); for (let u = 0; u < 8; u++) COS[x].push(Math.cos((2 * x + 1) * u * Math.PI / 16) * (u === 0 ? Math.SQRT1_2 : 1) / 2); }

function decodeJpeg(buf) {
  if (buf[0] !== 0xFF || buf[1] !== 0xD8) throw new Error('not jpeg');
  let p = 2;
  const qt = [], huff = { 0: [], 1: [] };
  let frame = null, restart = 0;
  const comps = {};
  while (p < buf.length) {
    if (buf[p] !== 0xFF) { p++; continue; }
    const m = buf[p + 1]; p += 2;
    if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7) || m === 0xFF) continue;
    if (m === 0xD9) break;
    const len = buf.readUInt16BE(p);
    const end = p + len;
    if (m === 0xDB) {
      let q = p + 2;
      while (q < end) {
        const pq = buf[q] >> 4, tq = buf[q] & 15; q++;
        const t = new Int32Array(64);
        for (let i = 0; i < 64; i++) { t[ZZ[i]] = pq ? buf.readUInt16BE(q + 2 * i) : buf[q + i]; }
        q += pq ? 128 : 64;
        qt[tq] = t;
      }
    } else if (m === 0xC0 || m === 0xC1) {
      const precision = buf[p + 2];
      if (precision !== 8) throw new Error('unsupported precision');
      frame = { h: buf.readUInt16BE(p + 3), w: buf.readUInt16BE(p + 5), comps: [] };
      const n = buf[p + 7];
      for (let i = 0; i < n; i++) {
        const id = buf[p + 8 + 3 * i], s = buf[p + 9 + 3 * i];
        frame.comps.push({ id, hs: s >> 4, vs: s & 15, tq: buf[p + 10 + 3 * i] });
      }
    } else if (m >= 0xC2 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
      throw new Error('unsupported jpeg type');
    } else if (m === 0xC4) {
      let q = p + 2;
      while (q < end) {
        const tc = buf[q] >> 4, th = buf[q] & 15; q++;
        const counts = []; let total = 0;
        for (let i = 0; i < 16; i++) { counts.push(buf[q + i]); total += buf[q + i]; }
        q += 16;
        const vals = buf.subarray(q, q + total); q += total;
        // build lookup: map (len, code) -> val
        const table = new Map(); let code = 0, k = 0;
        for (let l = 1; l <= 16; l++) { for (let i = 0; i < counts[l - 1]; i++) { table.set((l << 16) | code, vals[k++]); code++; } code <<= 1; }
        huff[tc][th] = table;
      }
    } else if (m === 0xDD) {
      restart = buf.readUInt16BE(p + 2);
    } else if (m === 0xDA) {
      if (!frame) throw new Error('no frame');
      const n = buf[p + 2];
      const scan = [];
      for (let i = 0; i < n; i++) {
        const id = buf[p + 3 + 2 * i], t = buf[p + 4 + 2 * i];
        scan.push({ id, td: t >> 4, ta: t & 15 });
      }
      p = end;
      decodeScan(buf, p, frame, scan, qt, huff, restart);
      break;
    }
    p = end;
  }
  if (!frame) throw new Error('no frame');
  return toRgb(frame);
}

function decodeScan(buf, p, frame, scan, qt, huff, restart) {
  const comps = frame.comps;
  const maxH = Math.max(...comps.map(c => c.hs)), maxV = Math.max(...comps.map(c => c.vs));
  for (const c of comps) {
    c.bw = Math.ceil(Math.ceil(frame.w * c.hs / maxH) / 8);
    c.bh = Math.ceil(Math.ceil(frame.h * c.vs / maxV) / 8);
    c.data = new Uint8Array(c.bw * 8 * c.bh * 8);
    c.pred = 0;
    const s = scan.find(x => x.id === c.id);
    c.dc = s ? huff[0][s.td] : null; c.ac = s ? huff[1][s.ta] : null;
  }
  const interleaved = scan.length > 1;
  let bitBuf = 0, bitCnt = 0;
  const readBit = () => {
    if (bitCnt === 0) {
      if (p >= buf.length) return 0;
      let b = buf[p++];
      if (b === 0xFF) { const n = buf[p]; if (n === 0x00) p++; else return 0; }
      bitBuf = b; bitCnt = 8;
    }
    bitCnt--;
    return (bitBuf >> bitCnt) & 1;
  };
  const decodeHuff = table => {
    let code = 0;
    for (let l = 1; l <= 16; l++) { code = (code << 1) | readBit(); const v = table.get((l << 16) | code); if (v !== undefined) return v; }
    throw new Error('bad huffman');
  };
  const receive = n => { let v = 0; for (let i = 0; i < n; i++) v = (v << 1) | readBit(); return v; };
  const extend = (v, n) => (n === 0 ? 0 : v < (1 << (n - 1)) ? v - (1 << n) + 1 : v);
  const block = new Float64Array(64), tmp = new Float64Array(64);
  const decodeBlock = (c, bx, by) => {
    block.fill(0);
    const t = decodeHuff(c.dc); const diff = t ? extend(receive(t), t) : 0;
    c.pred += diff; block[0] = c.pred * qt[c.tq][0];
    let k = 1;
    while (k < 64) {
      const rs = decodeHuff(c.ac), r = rs >> 4, s = rs & 15;
      if (s === 0) { if (r === 15) { k += 16; continue; } break; }
      k += r; if (k > 63) break;
      block[ZZ[k]] = extend(receive(s), s) * qt[c.tq][ZZ[k]];
      k++;
    }
    // IDCT
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { let s = 0; for (let u = 0; u < 8; u++) s += COS[x][u] * block[y * 8 + u]; tmp[y * 8 + x] = s; }
    const stride = c.bw * 8;
    for (let x = 0; x < 8; x++) for (let y = 0; y < 8; y++) {
      let s = 0; for (let v = 0; v < 8; v++) s += COS[y][v] * tmp[v * 8 + x];
      let val = Math.round(s + 128); if (val < 0) val = 0; else if (val > 255) val = 255;
      c.data[(by * 8 + y) * stride + bx * 8 + x] = val;
    }
  };
  const mcusX = interleaved ? Math.ceil(frame.w / (8 * maxH)) : Math.ceil(comps[0].bw / comps[0].hs);
  const mcusY = interleaved ? Math.ceil(frame.h / (8 * maxV)) : Math.ceil(comps[0].bh / comps[0].vs);
  let count = 0;
  const handleRestart = () => {
    // skip to next marker RSTn
    bitCnt = 0;
    while (p < buf.length - 1) { if (buf[p] === 0xFF && buf[p + 1] >= 0xD0 && buf[p + 1] <= 0xD7) { p += 2; break; } p++; }
    for (const c of comps) c.pred = 0;
  };
  for (let my = 0; my < mcusY; my++) for (let mx = 0; mx < mcusX; mx++) {
    if (restart && count > 0 && count % restart === 0) handleRestart();
    if (interleaved) {
      for (const c of comps) for (let v = 0; v < c.vs; v++) for (let hh = 0; hh < c.hs; hh++) decodeBlock(c, mx * c.hs + hh, my * c.vs + v);
    } else {
      const c = comps.find(x => x.id === scan[0].id);
      decodeBlock(c, mx, my);
    }
    count++;
  }
  frame.maxH = maxH; frame.maxV = maxV;
}

function toRgb(frame) {
  const { w, h, comps } = frame;
  const out = Buffer.alloc(w * h * 3);
  const sample = (c, x, y) => {
    const sx = Math.min(c.bw * 8 - 1, Math.floor(x * c.hs / frame.maxH));
    const sy = Math.min(c.bh * 8 - 1, Math.floor(y * c.vs / frame.maxV));
    return c.data[sy * c.bw * 8 + sx];
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 3;
    if (comps.length === 1) { const g = sample(comps[0], x, y); out[o] = out[o + 1] = out[o + 2] = g; continue; }
    const Y = sample(comps[0], x, y), Cb = sample(comps[1], x, y) - 128, Cr = sample(comps[2], x, y) - 128;
    const cl = v => v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
    out[o] = cl(Y + 1.402 * Cr); out[o + 1] = cl(Y - 0.344136 * Cb - 0.714136 * Cr); out[o + 2] = cl(Y + 1.772 * Cb);
  }
  return { w, h, rgb: out };
}

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(b) { let c = -1; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function encodePng(w, h, rgb) {
  const raw = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) { raw[y * (1 + w * 3)] = 0; rgb.copy(raw, y * (1 + w * 3) + 1, y * w * 3, (y + 1) * w * 3); }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
function jpegToPng(buf) {
  if (buf[0] === 0x89 && buf[1] === 0x50) return buf;
  const { w, h, rgb } = decodeJpeg(buf);
  return encodePng(w, h, rgb);
}
module.exports = { jpegToPng, decodeJpeg, encodePng, decodePng, compositeOverlay };

// ---- PNG decoder (8-bit, non-interlaced, colour types 0/2/3/4/6) -> RGBA ----
function decodePng(buf) {
  if (!(buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47)) throw new Error('not png');
  let p = 8, w = 0, h = 0, depth = 0, ctype = 0, interlace = 0, plte = null, trns = null;
  const idat = [];
  while (p + 8 <= buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('ascii', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { w = data.readUInt32BE(0); h = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; interlace = data[12]; }
    else if (type === 'PLTE') plte = data;
    else if (type === 'tRNS') trns = data;
    else if (type === 'IDAT') idat.push(data);
    else if (type === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || interlace !== 0) throw new Error('unsupported png');
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype];
  if (!channels) throw new Error('unsupported png colour type');
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * channels, out = Buffer.alloc(h * stride);
  let q = 0;
  for (let y = 0; y < h; y++) {
    const f = raw[q++];
    for (let x = 0; x < stride; x++) {
      const v = raw[q + x];
      const a = x >= channels ? out[y * stride + x - channels] : 0;
      const b = y > 0 ? out[(y - 1) * stride + x] : 0;
      const c = x >= channels && y > 0 ? out[(y - 1) * stride + x - channels] : 0;
      let add = 0;
      if (f === 1) add = a;
      else if (f === 2) add = b;
      else if (f === 3) add = (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      out[y * stride + x] = (v + add) & 255;
    }
    q += stride;
  }
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0, n = w * h; i < n; i++) {
    const s = i * channels, d = i * 4;
    if (ctype === 6) { out.copy(rgba, d, s, s + 4); }
    else if (ctype === 2) { out.copy(rgba, d, s, s + 3); rgba[d + 3] = 255; }
    else if (ctype === 0) { rgba[d] = rgba[d + 1] = rgba[d + 2] = out[s]; rgba[d + 3] = 255; }
    else if (ctype === 4) { rgba[d] = rgba[d + 1] = rgba[d + 2] = out[s]; rgba[d + 3] = out[s + 1]; }
    else { const k = out[s]; rgba[d] = plte[k * 3]; rgba[d + 1] = plte[k * 3 + 1]; rgba[d + 2] = plte[k * 3 + 2]; rgba[d + 3] = trns && k < trns.length ? trns[k] : 255; }
  }
  return { w, h, rgba };
}

// Draws an RGBA overlay on top of a JPEG or PNG image and returns a PNG.
// The overlay is scaled (nearest) if its size differs from the image.
function compositeOverlay(imgBuf, overlayPng) {
  let w, h, rgb;
  if (imgBuf[0] === 0x89 && imgBuf[1] === 0x50) {
    const d = decodePng(imgBuf); w = d.w; h = d.h; rgb = Buffer.alloc(w * h * 3);
    for (let i = 0; i < w * h; i++) { rgb[i * 3] = d.rgba[i * 4]; rgb[i * 3 + 1] = d.rgba[i * 4 + 1]; rgb[i * 3 + 2] = d.rgba[i * 4 + 2]; }
  } else ({ w, h, rgb } = decodeJpeg(imgBuf));
  const ov = decodePng(overlayPng);
  const out = Buffer.from(rgb);
  for (let y = 0; y < h; y++) {
    const sy = ov.h === h ? y : Math.min(ov.h - 1, Math.floor(y * ov.h / h));
    for (let x = 0; x < w; x++) {
      const sx = ov.w === w ? x : Math.min(ov.w - 1, Math.floor(x * ov.w / w));
      const s = (sy * ov.w + sx) * 4, al = ov.rgba[s + 3];
      if (!al) continue;
      const d = (y * w + x) * 3;
      for (let k = 0; k < 3; k++) out[d + k] = al === 255 ? ov.rgba[s + k] : Math.round((ov.rgba[s + k] * al + out[d + k] * (255 - al)) / 255);
    }
  }
  return encodePng(w, h, out);
}
