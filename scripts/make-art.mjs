// Vẽ đồ họa của thiệp vào public/art (hoa màu nước, dấu sáp, giấy, vàng lá, nơ). Chạy: node scripts/make-art.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const OUT = new URL('../public/art/', import.meta.url);
const mono = `data:image/png;base64,${fs.readFileSync(new URL('monogram-am.png', OUT)).toString('base64')}`;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const images = await page.evaluate(async (mono) => {
  let seed = 1;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2832 * rnd());
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const out = {};
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; return [c, x]; };
  const deform = (pts, amount, depth) => { for (let d = 0; d < depth; d++) { const n = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); n.push(p, [(p[0] + q[0]) / 2 + gauss() * l * amount, (p[1] + q[1]) / 2 + gauss() * l * amount]); }); pts = n; } return pts; };
  const trace = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
  // Một mảng màu nước: nhiều lớp mỏng méo khác nhau, viền đọng màu đậm hơn.
  const wash = (x, pts, rgb, strength = 1, layers = 16) => {
    const base = deform(pts, 0.09, 2);
    for (let i = 0; i < layers; i++) { trace(x, deform(base, 0.16, 2)); x.fillStyle = `rgba(${rgb},${0.055 * strength})`; x.fill(); }
    trace(x, base); x.strokeStyle = `rgba(${rgb},${0.34 * strength})`; x.lineWidth = 1.5; x.stroke();
  };
  const place = (pts, ox, oy, a, sx = 1, sy = 1) => pts.map(([px, py]) => { const X = px * sx, Y = py * sy; return [ox + X * Math.cos(a) - Y * Math.sin(a), oy + X * Math.sin(a) + Y * Math.cos(a)]; });
  const petal = (L, W) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([W * Math.sin(Math.PI * t ** 0.95) ** 0.62 * (0.92 + rnd() * 0.16), -L * t]); } for (let i = 7; i > 0; i--) { const t = i / 8; p.push([-W * Math.sin(Math.PI * t ** 0.95) ** 0.62 * (0.92 + rnd() * 0.16), -L * t]); } return p; };
  const BLUES = ['112,146,219', '136,168,230', '92,124,204', '158,186,237', '120,132,214'], DEEP = '52,78,168', STEM = '112,122,92';
  const floret = (x, cx, cy, r, tilt, squash = 0.8, n = 5) => {
    const a0 = rnd() * 6.28;
    const order = Array.from({ length: n }, (_, i) => a0 + (i / n) * 6.2832 + gauss() * 0.1).sort(() => rnd() - 0.5);
    for (const a of order) {
      const L = r * (0.88 + rnd() * 0.24), W = r * (0.36 + rnd() * 0.08), c = pick(BLUES);
      const at = (p) => place(place(p, 0, 0, a), cx, cy, tilt, 1, squash);
      wash(x, at(petal(L, W)), c, 0.95);
      wash(x, at(petal(L * 0.55, W * 0.5)), DEEP, 0.42, 9);
      for (let k = -1; k <= 1; k++) { const q = at([[0, -L * 0.12], [k * W * 0.35, -L * (0.7 + rnd() * 0.12)]]); x.beginPath(); x.moveTo(...q[0]); x.lineTo(...q[1]); x.strokeStyle = `rgba(${DEEP},.2)`; x.lineWidth = 1; x.stroke(); }
    }
    wash(x, place(petal(r * 0.26, r * 0.13), cx, cy + r * 0.1, 0), '40,56,130', 1.2, 10);
    for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(cx + gauss() * r * 0.08, cy + gauss() * r * 0.07, r * 0.026 + 0.8, 0, 7); x.fillStyle = 'rgba(250,240,200,.95)'; x.fill(); }
  };
  const bud = (x, cx, cy, r, a) => { wash(x, place(petal(r * 1.5, r * 0.42), cx, cy, a), pick(BLUES), 1.1); wash(x, place(petal(r * 1.3, r * 0.25), cx, cy, a + 0.3), DEEP, 0.5, 9); wash(x, place(petal(r * 0.5, r * 0.24), cx, cy, a), STEM, 1.2, 9); };
  const stroke = (x, p, w0, w1, rgb = STEM) => { for (let s = 0; s < 40; s++) { const t = s / 40, u = (s + 1) / 40; const at = (k) => { const i = 1 - k; return [i * i * p[0][0] + 2 * i * k * p[1][0] + k * k * p[2][0], i * i * p[0][1] + 2 * i * k * p[1][1] + k * k * p[2][1]]; }; x.beginPath(); x.moveTo(...at(t)); x.lineTo(...at(u)); x.lineWidth = (w0 + (w1 - w0) * t) * (0.85 + rnd() * 0.3); x.strokeStyle = `rgba(${rgb},${0.62 + rnd() * 0.25})`; x.stroke(); } };
  const leaf = (x, cx, cy, L, a) => { wash(x, place(petal(L, L * 0.085), cx, cy, a), pick(['134,150,112', '112,134,118', '150,160,126']), 1.1); };
  // Hạt giấy: độ đậm thay đổi nhẹ theo từng vùng
  const grain = (x, w, h) => { const [n, nx] = canvas(w, h); const [s, sx] = canvas(Math.ceil(w / 26), Math.ceil(h / 26)); const d = sx.createImageData(s.width, s.height); for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = rnd() * 88; sx.putImageData(d, 0, 0); nx.imageSmoothingQuality = 'high'; nx.drawImage(s, 0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.drawImage(n, 0, 0); x.globalCompositeOperation = 'source-over'; };
  const save = (name, c, q = 0.86) => { out[name] = c.toDataURL('image/webp', q); };

  const sprig = (name, sd, lean, count) => {
    seed = sd; const w = 720, h = 1080, [c, x] = canvas(w, h);
    const p = [[360 - lean * 60, h - 10], [360 - lean * 90, 560], [360 + lean * 150, 70]];
    const at = (k) => { const i = 1 - k; return [i * i * p[0][0] + 2 * i * k * p[1][0] + k * k * p[2][0], i * i * p[0][1] + 2 * i * k * p[1][1] + k * k * p[2][1]]; };
    for (const [t, s] of [[0.1, -1], [0.17, 1], [0.26, -1], [0.33, 1]]) { const [lx, ly] = at(t); leaf(x, lx, ly, 210 + rnd() * 90, s * (0.5 + rnd() * 0.35)); }
    stroke(x, p, 8, 3);
    const heads = [];
    for (let i = 0; i < count; i++) { const t = 0.4 + 0.58 * (i / (count - 1)), side = i % 2 ? 1 : -1, [sx, sy] = at(t), k = 1 - (t - 0.4) / 0.62; const reach = 46 + 105 * k + rnd() * 26, a = side * (0.85 + rnd() * 0.4); const ex = sx + Math.sin(a) * reach, ey = sy - Math.cos(a) * reach * 0.8; stroke(x, [[sx, sy], [sx + (ex - sx) * 0.4, sy - 6], [ex, ey]], 4, 2.5); heads.push([ex, ey, 34 + 62 * k, a, t]); }
    const tip = at(1); bud(x, tip[0], tip[1] + 12, 28, lean * 0.3);
    heads.reverse().forEach(([ex, ey, r, a, t]) => t > 0.8 ? bud(x, ex, ey, r * 0.95, a * 0.8) : floret(x, ex, ey, r, a * 0.5, 0.74 + rnd() * 0.2));
    grain(x, w, h); save(name, c);
  };
  sprig('sprig-a.webp', 11, 1, 10);
  sprig('sprig-b.webp', 57, -0.7, 8);
  { // Một bông đơn
    seed = 23; const [c, x] = canvas(460, 900); stroke(x, [[250, 890], [205, 560], [230, 230]], 7, 4); leaf(x, 226, 640, 200, -0.7); leaf(x, 224, 560, 170, 0.75);
    floret(x, 230, 200, 172, 0.1, 0.86, 7); floret(x, 230, 200, 118, 0.4, 0.86, 6); grain(x, 460, 900); save('flower.webp', c);
  }
  { seed = 5; const [c, x] = canvas(120, 150); wash(x, place(petal(120, 42), 60, 138, 0), BLUES[0], 1.3); wash(x, place(petal(70, 20), 60, 138, 0), DEEP, 0.5, 9); save('petal.webp', c); }
  for (const [i, sd] of [[1, 31], [2, 47], [3, 71]]) { seed = sd; const [c, x] = canvas(420, 360); const pts = Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * 6.2832; return [210 + Math.cos(a) * 150 * (0.85 + rnd() * 0.3), 180 + Math.sin(a) * 118 * (0.85 + rnd() * 0.3)]; }); wash(x, pts, '150,192,228', 0.8, 18); grain(x, 420, 360); save(`blot-${i}.webp`, c, 0.8); }

  { // Hộp quà màu nước, nơ xanh
    seed = 91; const [c, x] = canvas(640, 620), L = 'rgba(38,78,132,.8)';
    const ell = (cx, cy, rx, ry, a = 0, b = 6.2832, n = 26) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * (i / (n - 1)); return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
    const line = (p, w = 3) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.strokeStyle = L; x.lineWidth = w; x.stroke(); };
    const dense = (p) => p.flatMap((q, i) => { const n = p[(i + 1) % p.length], k = Math.max(1, Math.round(Math.hypot(n[0] - q[0], n[1] - q[1]) / 30)); return Array.from({ length: k }, (_, j) => [q[0] + (n[0] - q[0]) * j / k, q[1] + (n[1] - q[1]) * j / k]); });
    const fill = (p, rgb, s) => { p = dense(p); trace(x, p); x.fillStyle = '#fbfaf6'; x.fill(); wash(x, p, rgb, s, 16); };
    const body = [...ell(320, 500, 205, 62, 0, Math.PI), [115, 300], ...ell(320, 300, 205, 62, Math.PI, 0)]; fill(body, '168,200,228', 0.8); line([[115, 300], ...ell(320, 500, 205, 62, Math.PI, 0), [525, 300]]);
    for (const [a, b] of [[215, 285], [385, 455]]) { const y = (v) => 62 * Math.sqrt(1 - ((v - 320) / 205) ** 2); const r = [[a, 290 + y(a)], [b, 290 + y(b)], [b, 500 + y(b)], [a, 500 + y(a)]]; fill(r, '84,122,200', 0.9); line([r[0], r[3]], 2); line([r[1], r[2]], 2); }
    const lid = [...ell(320, 300, 224, 68, 0, Math.PI), [96, 250], ...ell(320, 250, 224, 68, Math.PI, 6.2832), [544, 300]]; fill(lid, '188,214,236', 0.8); line([[96, 250], ...ell(320, 300, 224, 68, Math.PI, 0), [544, 250]]); line(ell(320, 250, 224, 68, 0, 6.2832, 60));
    const loop = (s) => [[320, 232], [320 + s * 60, 150], [320 + s * 150, 92], [320 + s * 214, 112], [320 + s * 214, 176], [320 + s * 150, 222], [320 + s * 60, 240]];
    const tail = (s) => [[320, 236], [320 + s * 50, 262], [320 + s * 118, 306], [320 + s * 168, 290], [320 + s * 120, 246], [320 + s * 50, 230]];
    const smooth = (p) => { const r = []; p.forEach((q, i) => { const n = p[(i + 1) % p.length], m = p[(i + 2) % p.length]; const a = [(q[0] + n[0]) / 2, (q[1] + n[1]) / 2], b = [(n[0] + m[0]) / 2, (n[1] + m[1]) / 2]; for (let t = 0; t < 1; t += 0.2) { const u = 1 - t; r.push([u * u * a[0] + 2 * u * t * n[0] + t * t * b[0], u * u * a[1] + 2 * u * t * n[1] + t * t * b[1]]); } }); return r; };
    for (const s of [-1, 1]) { const t = smooth(tail(s)); fill(t, '84,122,200', 0.9); line([...t, t[0]], 2.4); }
    for (const s of [-1, 1]) { const t = smooth(loop(s)); fill(t, '104,146,218', 0.95); line([...t, t[0]], 2.6); wash(x, smooth([[320 + s * 40, 214], [320 + s * 120, 150], [320 + s * 180, 146], [320 + s * 120, 196]]), DEEP, 0.55, 10); }
    const k = ell(320, 226, 34, 30); fill(k, '84,122,200', 1); line([...k, k[0]], 2.6); save('gift.webp', c);
  }
  { // Vàng lá
    seed = 8; const [c, x] = canvas(900, 640); for (let i = 0; i < 46; i++) { const big = i < 12, r = big ? 11 + rnd() * 17 : 2 + rnd() * 5, cx = 450 + gauss() * 215, cy = 320 + gauss() * 140; if (cx < 30 || cx > 870 || cy < 30 || cy > 610) continue; const n = 7 + Math.floor(rnd() * 4), pts = deform(Array.from({ length: n }, (_, k) => { const a = (k / n) * 6.28; return [cx + Math.cos(a) * r * (0.5 + rnd() * 0.7), cy + Math.sin(a) * r * (0.5 + rnd() * 0.7)]; }), 0.16, 2); const g = x.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#dcb778'); g.addColorStop(0.45, '#a9763c'); g.addColorStop(0.6, '#e6c78f'); g.addColorStop(1, '#8f5f2f'); trace(x, pts); x.fillStyle = g; x.fill(); } save('gold.webp', c);
  }
  { // Dấu sáp đồng: dựng độ cao rồi chiếu sáng
    seed = 77; const N = 560, H = new Float32Array(N * N), A = new Float32Array(N * N);
    const im = new Image(); im.src = mono; await im.decode(); const [m, mx] = canvas(N, N); mx.filter = 'blur(2.2px)'; mx.drawImage(im, N / 2 - 112, N / 2 - 112, 224, 224); const md = mx.getImageData(0, 0, N, N).data;
    const wob = Array.from({ length: 7 }, (_, i) => [i + 2, rnd() * 6.28, 9 / (i + 1.4) * (0.6 + rnd())]); const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) { const dx = i - N / 2, dy = y - N / 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); let R = 236; for (const [f, ph, k] of wob) R += Math.sin(a * f + ph) * k; const edge = sm(R, R - 44, r), dish = sm(172, 156, r), ring = Math.exp(-(((r - 146) / 3.4) ** 2)); H[y * N + i] = edge * 34 - dish * 20 + ring * 7 + (md[(y * N + i) * 4 + 3] / 255) * 10 * (r < 140 ? 1 : 0) + Math.sin(a * 5 + r * 0.03) * 1.6 * edge * sm(150, 210, r); A[y * N + i] = sm(R + 1, R - 2, r); }
    const [c, x] = canvas(N, N), d = x.createImageData(N, N);
    for (let y = 1; y < N - 1; y++) for (let i = 1; i < N - 1; i++) { const k = y * N + i, nx = H[k - 1] - H[k + 1], ny = H[k - N] - H[k + N], l = Math.hypot(nx, ny, 2.2), X = nx / l, Y = ny / l, Z = 2.2 / l; const diff = Math.max(0, X * -0.5 + Y * -0.62 + Z * 0.6), sp = Math.max(0, X * -0.3 + Y * -0.38 + Z * 0.875) ** 26; const v = 0.34 + diff * 0.98; d.data[k * 4] = 158 * v + sp * 92; d.data[k * 4 + 1] = 100 * v + sp * 78; d.data[k * 4 + 2] = 62 * v + sp * 62; d.data[k * 4 + 3] = A[k] * 255; }
    x.putImageData(d, 0, 0); save('seal.webp', c, 0.9);
  }
  { // Giấy thủ công, lặp liền mạch
    seed = 19; const N = 640, H = new Float32Array(N * N); for (const [g, amp] of [[20, 1.5], [44, 1.7], [128, 0.55]]) { const v = Float32Array.from({ length: g * g }, rnd), s = N / g; for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) { const gx = i / s, gy = y / s, ix = Math.floor(gx), iy = Math.floor(gy); let fx = gx - ix, fy = gy - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const q = (a, b) => v[((b % g) * g) + (a % g)]; H[y * N + i] += amp * ((q(ix, iy) * (1 - fx) + q(ix + 1, iy) * fx) * (1 - fy) + (q(ix, iy + 1) * (1 - fx) + q(ix + 1, iy + 1) * fx) * fy); } }
    const [c, x] = canvas(N, N), d = x.createImageData(N, N); for (let y = 0; y < N; y++) for (let i = 0; i < N; i++) { const k = y * N + i, h = H[y * N + ((i + 2) % N)] - H[k] + H[((y + 2) % N) * N + i] - H[k], v = Math.max(-11, Math.min(7, h * 15)); d.data.set([247 + v, 245 + v, 240 + v, 255], k * 4); } x.putImageData(d, 0, 0); save('paper.webp', c, 0.8);
  }
  return out;
}, mono);
for (const [name, url] of Object.entries(images)) fs.writeFileSync(new URL(name, OUT), Buffer.from(url.split(',')[1], 'base64'));
const loop = (s) => `M200 62c${s * 14}-30 ${s * 52}-52 ${s * 74}-38c${s * 20} 14 ${s * -4} 42 ${s * -30} 44c${s * -20} 1 ${s * -36}-2 ${s * -44}-6M200 60c${s * 18}-18 ${s * 44}-32 ${s * 60}-24`;
fs.writeFileSync(new URL('bow.svg', OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 130" fill="none" stroke="#7ea6da" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${loop(1)}${loop(-1)}M192 58c4-8 14-8 17 0c2 8-2 14-8 14s-11-6-9-14ZM196 72c-6 20-20 36-34 48M199 73c-3 20-12 38-22 52M205 72c6 20 18 36 32 46M202 73c4 20 14 38 24 50M240 66c40-6 90 8 156-4M160 66c-40-6-90 8-156-4M244 69c38-2 84 9 128 2M156 69c-38-2-84 9-128 2"/></svg>`);
await browser.close();
