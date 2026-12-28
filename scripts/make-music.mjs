// Tạo nhạc nền: Canon cung Rê trưởng của Pachelbel (đã hết bản quyền), tiếng hộp nhạc. Chạy: node scripts/make-music.mjs
import { chromium } from '@playwright/test';
import fs from 'node:fs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto('http://127.0.0.1:5183/favicon.svg'); // AudioEncoder cần trang http://localhost
const result = await page.evaluate(async () => {
  const rate = 44100, beat = 0.92, bars = 6, total = beat * 8 * bars;
  const ctx = new OfflineAudioContext(2, Math.ceil(total * rate), rate);
  const out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
  const wet = ctx.createConvolver(), len = rate * 2, ir = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; }
  wet.buffer = ir; const send = ctx.createGain(); send.gain.value = 0.16; send.connect(wet).connect(out);
  const note = (midi, at, volume, length) => {
    const time = at % total; // nốt cuối vòng ngân sang đầu vòng để lặp cho liền
    for (const [k, v, d] of [[1, 1, 1], [2, 0.32, 0.6], [4.02, 0.14, 0.25]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 440 * 2 ** ((midi - 69) / 12) * k;
      g.gain.setValueAtTime(0, time); g.gain.linearRampToValueAtTime(volume * v, time + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, time + length * d);
      o.connect(g); g.connect(out); g.connect(send); o.start(time); o.stop(time + length * d + 0.02);
    }
  };
  const bass = [50, 45, 47, 42, 43, 38, 43, 45];
  const chords = [[62, 66, 69], [61, 64, 69], [62, 66, 71], [61, 66, 69], [62, 67, 71], [62, 66, 69], [62, 67, 71], [61, 64, 69]];
  const high = [78, 76, 74, 73, 71, 69, 71, 73], low = [74, 73, 71, 69, 67, 66, 67, 64];
  const run = [[78, 81], [76, 73], [74, 78], [73, 69], [71, 74], [69, 78], [71, 79], [76, 73]];
  for (let bar = 0; bar < bars; bar++) for (let i = 0; i < 8; i++) {
    const t = (bar * 8 + i) * beat, [a, b, c] = chords[i];
    note(bass[i], t, 0.2, 2.4);
    if (bar > 0) [a, b, c, b].forEach((n, k) => note(n, t + k * beat / 4, 0.055, 1.1)); else note(b, t, 0.07, 1.8);
    if (bar === 0 || bar === 5) note(high[i], t, 0.17, 2.4);
    else if (bar === 1 || bar === 4) { note(high[i], t, 0.16, 2.2); note(low[i], t, 0.09, 2.2); }
    else run[i].forEach((n, k) => { note(n, t + k * beat / 2, 0.15, 1.6); if (bar === 3) note(low[i] + (k ? 0 : 12), t + (k + 0.5) * beat / 2, 0.06, 1); });
  }
  const audio = await ctx.startRendering();
  let peak = 0; for (let c = 0; c < 2; c++) for (const v of audio.getChannelData(c)) peak = Math.max(peak, Math.abs(v));
  const chunks = [];
  const encoder = new AudioEncoder({ output: (chunk) => { const u = new Uint8Array(chunk.byteLength); chunk.copyTo(u); chunks.push(u); }, error: (err) => { throw err; } });
  const config = { codec: 'mp4a.40.2', sampleRate: rate, numberOfChannels: 2, bitrate: 128000, aac: { format: 'adts' } };
  if (!(await AudioEncoder.isConfigSupported(config)).supported) return { error: 'AAC không được hỗ trợ' };
  encoder.configure(config);
  for (let i = 0; i < audio.length; i += 4096) {
    const n = Math.min(4096, audio.length - i), data = new Float32Array(n * 2);
    for (let c = 0; c < 2; c++) data.set(audio.getChannelData(c).subarray(i, i + n).map(v => v / peak * 0.85), c * n);
    encoder.encode(new AudioData({ format: 'f32-planar', sampleRate: rate, numberOfFrames: n, numberOfChannels: 2, timestamp: Math.round(i / rate * 1e6), data }));
  }
  await encoder.flush();
  let s = ''; for (const u of chunks) for (let i = 0; i < u.length; i += 1000) s += String.fromCharCode(...u.subarray(i, i + 1000));
  return { data: btoa(s), seconds: audio.duration, peak };
});
await browser.close();
if (result.error) throw new Error(result.error);
fs.writeFileSync(new URL('../public/audio/canon.aac', import.meta.url), Buffer.from(result.data, 'base64'));
console.log(`canon.aac ${result.seconds.toFixed(1)} giây, đỉnh ${result.peak.toFixed(2)}`);
