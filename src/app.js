// Phần tương tác: lịch, đếm ngày, nhạc, xem ảnh, xác nhận tham dự, mừng cưới, lời chúc nổi.
import { $, $$, assetUrl, dateParts, icon, toDate } from './helpers.js';
import { initWishes } from './wishes.js';
import { wedding, rsvpEndpoint } from './config.js';

const date = dateParts(wedding.date);
const firstDay = (toDate(`${date.year}-${String(date.month).padStart(2, '0')}-01`).getUTCDay() + 6) % 7;
const daysInMonth = new Date(Date.UTC(Number(date.year), date.month, 0)).getUTCDate();
const eventDays = wedding.events.filter(event => event.date.slice(0, 7) === wedding.date.slice(0, 7)).map(event => Number(event.date.slice(-2)));
$('#calendar-month').textContent = `Tháng ${date.month}, ${date.year}`;
$('#calendar-grid').innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => `<b>${day}</b>`).join('') + '<span></span>'.repeat(firstDay) + Array.from({ length: daysInMonth }, (_, i) => `<span class="${eventDays.includes(i + 1) ? 'wedding-day' : ''}"><em>${i + 1}</em></span>`).join('');

// Reveals are progressive enhancement: the content stays visible if unsupported.
export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reducedMotion) {
  document.documentElement.classList.add('has-reveals');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.08 });
  $$('.reveal').forEach(element => observer.observe(element));
}

let toastTimer;
function toast(message) {
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 4500);
}

const audio = $('#background-music');
const musicButton = $('#toggle-music');
function syncMusic() {
  const playing = !audio.paused;
  musicButton.innerHTML = icon(playing ? 'music' : 'mute');
  musicButton.setAttribute('aria-label', playing ? 'Tắt nhạc' : 'Bật nhạc');
  musicButton.setAttribute('aria-pressed', String(playing));
  musicButton.classList.toggle('playing', playing);
}
audio.volume = 0.35;
audio.addEventListener('play', syncMusic);
audio.addEventListener('pause', syncMusic);
if (!wedding.music) { musicButton.hidden = true; audio.removeAttribute('src'); }
musicButton.addEventListener('click', async () => {
  if (!audio.paused) { audio.pause(); return; }
  try { await audio.play(); } catch { toast('Chưa phát được nhạc. Bạn thử bật lại nhé.'); }
});
export function startMusic() {
  if (wedding.music) audio.play().catch(() => syncMusic());
}
document.addEventListener('pointerdown', event => {
  if (!event.target.closest('#toggle-music')) startMusic();
}, {once:true});

const ceremony = wedding.events.find(event => event.date === wedding.date) || wedding.events[0];
const countdownTarget = new Date(`${wedding.date}T${ceremony?.time || '00:00'}:00+07:00`).getTime();
function updateCountdown() {
  // Qua giờ cưới thì đồng hồ đếm xuôi: hai đứa đã về chung một nhà được bao lâu.
  const married = Date.now() >= countdownTarget;
  const remaining = Math.floor(Math.abs(countdownTarget - Date.now()) / 1000);
  const units = {days:Math.floor(remaining / 86400), hours:Math.floor(remaining / 3600) % 24, minutes:Math.floor(remaining / 60) % 60, seconds:remaining % 60};
  for (const [key,value] of Object.entries(units)) $(`[data-count="${key}"]`).textContent = String(value).padStart(2,'0');
  $('#countdown-lead').textContent = married ? 'Tụi mình đã về chung nhà được' : 'Còn bấy lâu nữa là tới ngày cưới';
  $('#countdown').setAttribute('aria-label', married ? 'Thời gian đã về chung một nhà' : 'Thời gian còn lại đến ngày cưới');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Xem ảnh lớn: bấm ảnh có data-photo, chuyển bằng nút, phím mũi tên hoặc vuốt.
let activePhoto = 0;
function showPhoto(index) {
  activePhoto = (index + wedding.album.length) % wedding.album.length;
  $('#lightbox-image').src = assetUrl(wedding.album[activePhoto].src);
  $('#lightbox-image').alt = `Ảnh cưới ${activePhoto + 1}`;
  $('#lightbox-count').textContent = `${activePhoto + 1} / ${wedding.album.length}`;
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-photo]');
  if (!button) return;
  showPhoto(Number(button.dataset.photo));
  $('#lightbox').showModal();
});
$$('[data-step]').forEach(button => button.addEventListener('click', () => showPhoto(activePhoto + Number(button.dataset.step))));
let swipeStart = 0;
$('#lightbox').addEventListener('touchstart', event => { swipeStart = event.changedTouches[0].clientX; }, { passive: true });
$('#lightbox').addEventListener('touchend', event => {
  const delta = event.changedTouches[0].clientX - swipeStart;
  if (Math.abs(delta) > 50) showPhoto(activePhoto + (delta > 0 ? -1 : 1));
}, { passive: true });
document.addEventListener('keydown', event => {
  if (!$('#lightbox').open) return;
  if (event.key === 'ArrowLeft') showPhoto(activePhoto - 1);
  if (event.key === 'ArrowRight') showPhoto(activePhoto + 1);
});
$$('[data-close-dialog]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
$$('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
}));


// Lưu xác nhận trên máy khách; còn được gửi về Google Sheet nếu có rsvpEndpoint.
const storage = {
  read(key, fallback) { try { return JSON.parse(localStorage.getItem(`thiep-phong-bi-xanh:${key}`)) ?? fallback; } catch { return fallback; } },
  write(key, value) {
    try { localStorage.setItem(`thiep-phong-bi-xanh:${key}`, JSON.stringify(value)); return true; }
    catch { toast('Trình duyệt chưa cho phép lưu dữ liệu. Bạn kiểm tra chế độ riêng tư hoặc dung lượng nhé.'); return false; }
  },
};
const status = (saved) => { $('#rsvp-status').textContent = `${saved.name}: ${saved.attending === 'yes' ? 'tụi mình chờ bạn ở bữa tiệc' : 'tụi mình đã nhận được lời nhắn'}.`; };
const saved = storage.read('rsvp', null);
if (saved && typeof saved.name === 'string') { status(saved); if (!$('#rsvp-name').value) $('#rsvp-name').value = saved.name; }
const form = $('#rsvp-form');
form.addEventListener('change', () => { $('#rsvp-guests-field').hidden = form.elements.attending.value !== 'yes'; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const name = $('#rsvp-name').value.trim();
  if (!name) { $('#rsvp-name').setCustomValidity('Bạn nhập tên trước nhé.'); $('#rsvp-name').reportValidity(); return; }
  const attending = form.elements.attending.value;
  const response = { name, attending, guests: attending === 'yes' ? Number($('#rsvp-guests').value) : 0, note: $('#rsvp-note').value.trim(), createdAt: new Date().toISOString() };
  if (!storage.write('rsvp', response)) return;
  status(response);
  if (response.note) wishes.add(name, response.note);
  $('#rsvp-note').value = '';
  if (!rsvpEndpoint) { toast('Bản dùng thử: xác nhận mới chỉ lưu trên thiết bị này, chưa gửi tới cô dâu chú rể.'); return; }
  // Gửi về Google Sheet qua Apps Script. text/plain để trình duyệt không chặn CORS.
  fetch(rsvpEndpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(response) })
    .then(() => toast('Đã gửi xác nhận tới cô dâu chú rể. Cảm ơn bạn!'))
    .catch(() => toast('Chưa gửi được, bạn kiểm tra mạng rồi gửi lại giúp mình nhé.'));
});
$('#rsvp-name').addEventListener('input', event => event.target.setCustomValidity(''));

$('#open-gift').addEventListener('click', () => $('#gift-dialog').showModal());
$$('[data-copy-gift]').forEach(button => button.addEventListener('click', async () => {
  const gift = wedding.gifts[Number(button.dataset.copyGift)];
  try { await navigator.clipboard.writeText(gift.account); toast(`Đã sao chép số tài khoản của ${gift.name}.`); }
  catch { toast(`Số tài khoản của ${gift.name}: ${gift.account}`); }
}));

// Lời chúc nổi ở góc dưới trái
const wishes = initWishes({ endpoint: rsvpEndpoint });
