/**
 * Sinh icon PWA cho Cẩm nang AI Y tế (thuần Node.js, không cần thư viện ngoài).
 * Chạy: node scripts/generate-pwa-icons.mjs
 *
 * Thiết kế: nền teal chuyển sắc tràn viền (an toàn cho maskable) + chữ thập
 * trắng bo góc ở giữa. Xuất ra public/icons/*.png và public/favicon.ico.
 */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ICONS_DIR = join(ROOT, "public", "icons");

// teal-700 (#0f766e) trên → teal-500 (#14b8a6) dưới.
const BG_TOP = [15, 118, 110];
const BG_BOTTOM = [20, 184, 166];
const CROSS = [255, 255, 255];

/** Khoảng cách có dấu tới hình chữ nhật bo góc (tâm gốc tọa độ). */
function sdRoundRect(px, py, hx, hy, r) {
  const qx = Math.abs(px) - hx + r;
  const qy = Math.abs(py) - hy + r;
  const ax = Math.max(qx, 0);
  const ay = Math.max(qy, 0);
  return Math.hypot(ax, ay) + Math.min(Math.max(qx, qy), 0) - r;
}

/** true nếu điểm (px,py) tương đối tâm nằm trong chữ thập. */
function insideCross(px, py, size) {
  const t = size * 0.17; // nửa độ dày cánh
  const l = size * 0.31; // nửa chiều dài cánh
  const r = size * 0.075; // bo góc đầu cánh
  const d1 = sdRoundRect(px, py, t, l, r); // thanh dọc
  const d2 = sdRoundRect(px, py, l, t, r); // thanh ngang
  return Math.min(d1, d2) <= 0;
}

/** Vẽ icon size×size, khử răng cưa bằng supersampling 2×2. */
function renderIcon(size) {
  const px = Buffer.alloc(size * size * 4);
  const sub = [-0.25, 0.25];
  for (let y = 0; y < size; y++) {
    const f = size <= 1 ? 0 : y / (size - 1);
    const bg = [0, 1, 2].map((i) =>
      Math.round(BG_TOP[i] + (BG_BOTTOM[i] - BG_TOP[i]) * f),
    );
    for (let x = 0; x < size; x++) {
      let cover = 0;
      for (const oy of sub) {
        for (const ox of sub) {
          if (insideCross(x + ox - size / 2, y + oy - size / 2, size)) cover++;
        }
      }
      const a = cover / 4;
      const o = (y * size + x) * 4;
      px[o] = Math.round(bg[0] + (CROSS[0] - bg[0]) * a);
      px[o + 1] = Math.round(bg[1] + (CROSS[1] - bg[1]) * a);
      px[o + 2] = Math.round(bg[2] + (CROSS[2] - bg[2]) * a);
      px[o + 3] = 255;
    }
  }
  return px;
}

// --- Ghi PNG tối giản (RGBA 8-bit) ---

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(size, pixels) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0; // filter None
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- Gói favicon.ico (chứa entry PNG 16 + 32, trình duyệt hiện đại đọc được) ---

function encodeIco(png16, png32) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(2, 4);
  const entries = [16, 32].map((s, i) => {
    const png = i === 0 ? png16 : png32;
    const e = Buffer.alloc(16);
    e[0] = s;
    e[1] = s;
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(png.length, 8);
    e.writeUInt32LE(6 + 32 + (i === 0 ? 0 : png16.length), 12);
    return e;
  });
  return Buffer.concat([header, ...entries, png16, png32]);
}

// --- Chạy ---

mkdirSync(ICONS_DIR, { recursive: true });

const targets = [
  ["icon-16x16.png", 16],
  ["icon-32x32.png", 32],
  ["apple-touch-icon-180x180.png", 180],
  ["icon-192x192.png", 192],
  ["icon-512x512.png", 512],
];

const made = {};
for (const [name, size] of targets) {
  const png = encodePng(size, renderIcon(size));
  writeFileSync(join(ICONS_DIR, name), png);
  made[size] = png;
  console.log(`Đã tạo icons/${name} (${(png.length / 1024).toFixed(1)} KB)`);
}

writeFileSync(join(ROOT, "public", "favicon.ico"), encodeIco(made[16], made[32]));
console.log("Đã tạo favicon.ico");

// Tự kiểm: đọc lại, xác thực chữ ký PNG + kích thước IHDR.
const SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
for (const [name, size] of targets) {
  const buf = readFileSync(join(ICONS_DIR, name));
  const ok =
    buf.subarray(0, 8).equals(SIG) &&
    buf.readUInt32BE(16) === size &&
    buf.readUInt32BE(20) === size;
  if (!ok) {
    console.error(`LỖI: ${name} không hợp lệ`);
    process.exit(1);
  }
}
console.log("Kiểm tra PNG: tất cả hợp lệ.");
