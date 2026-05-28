// 生成 DeepSeek Monitor 应用图标 (256x256 PNG)
// 设计：深绿渐变背景 + 白色 "D" 字母 + 发光圆环
const zlib = require('zlib');
const fs = require('fs');

function crc32(buf) {
  let c;
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    table[n] = c;
  }
  c = -1;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}

function createIcon(size = 256) {
  const w = size, h = size;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  const cx = w / 2, cy = h / 2, r = w * 0.42;

  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const off = y * (w * 4 + 1) + 1 + x * 4;
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const angle = Math.atan2(dy, dx);

      // 深绿渐变背景
      const bgBright = 0.08 + (1 - dist / (w * 0.7)) * 0.12;
      // 带一点蓝色调的深色
      raw[off] = Math.round(8 * bgBright * 255) & 0xFF;       // R
      raw[off + 1] = Math.round((60 + 40 * bgBright) * 255) & 0xFF; // G
      raw[off + 2] = Math.round((40 + 30 * bgBright) * 255) & 0xFF; // B
      raw[off + 3] = 255;

      // 外圈发光环
      const ringWidth = w * 0.035;
      const ringDist = Math.abs(dist - r * 0.85);
      if (ringDist < ringWidth * 2) {
        const alpha = Math.max(0, 1 - ringDist / (ringWidth * 2));
        raw[off] = Math.round(raw[off] * (1 - alpha * 0.4) + 52 * alpha * 255);
        raw[off + 1] = Math.round(raw[off + 1] * (1 - alpha * 0.4) + 211 * alpha * 255);
        raw[off + 2] = Math.round(raw[off + 2] * (1 - alpha * 0.4) + 153 * alpha * 255);
      }

      // 画 "D" 字母
      const charW = w * 0.22, charH = h * 0.44;
      const cxL = cx - w * 0.03;
      const dLeft = Math.abs(x - (cxL - charW * 0.35));
      const dTop = Math.abs(y - (cy - charH * 0.5));
      const dBot = Math.abs(y - (cy + charH * 0.5));

      // 竖线部分
      if (x >= cxL - charW * 0.40 && x <= cxL - charW * 0.20 && y >= cy - charH * 0.5 && y <= cy + charH * 0.5) {
        const blend = 0.88;
        raw[off] = Math.round(raw[off] * (1 - blend) + 230 * blend);
        raw[off + 1] = Math.round(raw[off + 1] * (1 - blend) + 240 * blend);
        raw[off + 2] = Math.round(raw[off + 2] * (1 - blend) + 255 * blend);
      }

      // 圆弧部分 - 用半圆检测
      if (x >= cxL - charW * 0.25 && dist > 0) {
        const arcR = charH * 0.5;
        const arcCx = cxL + charW * 0.05, arcCy = cy;
        const arcDist = Math.sqrt((x - arcCx) ** 2 + (y - arcCy) ** 2);
        const arcWidth = charW * 0.22;
        if (Math.abs(arcDist - arcR) < arcWidth && x >= arcCx - arcR * 0.3) {
          const blend = 0.88;
          raw[off] = Math.round(raw[off] * (1 - blend) + 230 * blend);
          raw[off + 1] = Math.round(raw[off + 1] * (1 - blend) + 240 * blend);
          raw[off + 2] = Math.round(raw[off + 2] * (1 - blend) + 255 * blend);
        }
      }

      // 抗锯齿过渡
      if (raw[off] > 200) {
        raw[off] = Math.min(255, raw[off]);
        raw[off + 1] = Math.min(255, raw[off + 1]);
        raw[off + 2] = Math.min(255, raw[off + 2]);
      }
    }
  }

  const deflated = zlib.deflateSync(raw);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA

  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, makeChunk('IHDR', ihdr), makeChunk('IDAT', deflated), makeChunk('IEND', Buffer.alloc(0))]);
}

// 生成 256x256 PNG
const png = createIcon(256);
fs.writeFileSync('resources/icon.png', png);
console.log('icon.png created:', png.length, 'bytes');

// 生成 32x32 PNG for tray
const trayPng = createIcon(32);
fs.writeFileSync('resources/tray-icon.png', trayPng);
console.log('tray-icon.png created:', trayPng.length, 'bytes');

// 生成 ICO (嵌入 256x256 PNG)
const icoHeader = Buffer.alloc(6);
icoHeader.writeUInt16LE(0, 0);    // reserved
icoHeader.writeUInt16LE(1, 2);    // type: ICO
icoHeader.writeUInt16LE(1, 4);    // count: 1

const icoEntry = Buffer.alloc(16);
icoEntry.writeUInt8(0, 0);    // width (0=256)
icoEntry.writeUInt8(0, 1);    // height
icoEntry.writeUInt8(0, 2);    // colors
icoEntry.writeUInt8(0, 3);    // reserved
icoEntry.writeUInt16LE(1, 4); // planes
icoEntry.writeUInt32LE(32, 6); // bpp
icoEntry.writeUInt32LE(png.length, 8); // image size
icoEntry.writeUInt32LE(22, 12); // offset

fs.writeFileSync('resources/icon.ico', Buffer.concat([icoHeader, icoEntry, png]));
console.log('icon.ico created:', (icoHeader.length + icoEntry.length + png.length), 'bytes');
