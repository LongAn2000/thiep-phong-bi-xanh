// Tiện ích dùng chung cho phần dựng trang (main.js) và phần tương tác (app.js).
import { wedding } from './config.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const e = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
export const assetUrl = (path) => path.startsWith('/') && !path.startsWith('//') ? `${import.meta.env.BASE_URL}${path.slice(1)}` : path;
export const icons = {
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  music: '<path d="M9 18V5l12-2v13M9 9l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>',
  mute: '<path d="M9 18V5l12-2v10M9 9l12-2M17 17l5 5M22 17l-5 5"/><ellipse cx="6" cy="18" rx="3" ry="3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13"/><path d="M12 8H8a3 3 0 1 1 3-3l1 3ZM12 8h4a3 3 0 1 0-3-3l-1 3Z"/>',
  map: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
  home: '<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3Z"/>',
};
export const icon = (name, extra = '') => `<svg class="icon ${extra}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

// Tên khách mời lấy từ ?name=…
export const guestName = (new URLSearchParams(location.search).get('name') || '').replace(/\s+/g, ' ').trim().slice(0, 40);
export const toDate = (iso) => new Date(`${iso}T12:00:00+07:00`);
export const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
export const dots = (iso, mark = '.') => iso.split('-').reverse().join(mark);
export const dateParts = (iso) => {
  const [year, month, day] = iso.split('-');
  return { year, month: Number(month), day, weekday: cap(new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'Asia/Ho_Chi_Minh' }).format(toDate(iso))) };
};
// Địa chỉ chỉ xuống dòng sau dấu phẩy, không cắt đôi tên riêng.
export const place = (text) => e(text).split(', ').map(part => part.replaceAll(' ', '\u00a0')).join(', ');
export const image = (src, { position = '50% 50%', alt = `Ảnh cưới ${wedding.groom} và ${wedding.bride}`, eager = false } = {}) => `<img src="${e(assetUrl(src))}" alt="${e(alt)}" style="object-position:${position}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

export const countdownMarkup = [['days', 'Ngày'], ['hours', 'Giờ'], ['minutes', 'Phút'], ['seconds', 'Giây']].map(([key, label]) => `<div><strong data-count="${key}">00</strong><span>${label}</span></div>`).join('');

export const rsvpForm = `<form id="rsvp-form" class="rsvp-form">
  <label for="rsvp-name">Tên của bạn</label><input id="rsvp-name" name="name" autocomplete="name" required maxlength="80" placeholder="Ví dụ: Ngọc Anh" value="${e(guestName)}">
  <fieldset><legend>Hôm ấy bạn có đến không?</legend>
    <label class="choice"><input type="radio" name="attending" value="yes" checked><span>Mình sẽ đến</span></label>
    <label class="choice"><input type="radio" name="attending" value="no"><span>Mình bận mất rồi</span></label></fieldset>
  <div id="rsvp-guests-field"><label for="rsvp-guests">Bạn đi mấy người?</label><select id="rsvp-guests" name="guests">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${i + 1} người</option>`).join('')}</select></div>
  <label for="rsvp-note">Lời chúc</label><textarea id="rsvp-note" name="note" rows="3" maxlength="500" placeholder="Viết đôi lời cho cô dâu chú rể…"></textarea>
  <button class="button" type="submit">Gửi cho tụi mình</button>
  <p id="rsvp-status" class="rsvp-status" aria-live="polite"></p>
</form>`;

// Nút nổi, nhạc, xem ảnh lớn, hộp mừng cưới
export const chrome = `
  <nav class="bottom-bar" aria-label="Điều hướng thiệp">
    <button id="toggle-music" aria-label="Bật nhạc" aria-pressed="false">${icon('mute')}</button>
    <a class="bar-main" href="#rsvp">${icon('check')} Xác nhận tham dự</a>
    <a href="#gift" aria-label="Hộp mừng cưới">${icon('gift')}</a>
  </nav>
  <audio id="background-music" src="${e(assetUrl(wedding.music))}" loop preload="none"></audio>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <dialog class="lightbox" id="lightbox" aria-label="Ảnh cưới phóng to">
    <button class="round-button dialog-close" data-close-dialog aria-label="Đóng ảnh">${icon('close')}</button>
    <button class="round-button lightbox-prev" data-step="-1" aria-label="Ảnh trước">${icon('left')}</button>
    <div class="lightbox-stage"><img id="lightbox-image" alt="Ảnh cưới phóng to"></div>
    <button class="round-button lightbox-next" data-step="1" aria-label="Ảnh sau">${icon('right')}</button>
    <p class="lightbox-count" id="lightbox-count"></p>
  </dialog>
  <dialog class="form-dialog gift-dialog" id="gift-dialog" aria-labelledby="gift-dialog-title">
    <button class="round-button dialog-close" data-close-dialog aria-label="Đóng">${icon('close')}</button>
    <h2 id="gift-dialog-title">Hộp mừng cưới</h2>
    <div class="gift-accounts">${wedding.gifts.map((gift, index) => `<article class="gift-account" aria-label="Mừng cưới ${e(gift.role)} ${e(gift.name)}">
      <p class="gift-role">${e(gift.role)}</p><h3 class="gift-person">${e(gift.name)}</h3>
      ${gift.qrImage ? `<img class="gift-qr" src="${e(assetUrl(gift.qrImage))}" alt="Mã QR mừng cưới ${e(gift.name)}" loading="lazy"><a class="download-qr" href="${e(assetUrl(gift.qrImage))}" download="qr-mung-cuoi-${index + 1}.png" aria-label="Tải mã QR ${e(gift.name)}">${icon('download')} Lưu mã QR</a>` : `<div class="qr-placeholder">${icon('gift')}<span>Trân trọng cảm ơn</span><small>Mã QR sẽ được cập nhật</small></div>`}
      ${gift.bank ? `<p class="gift-bank">${e(gift.bank)}</p>` : ''}
      ${gift.holder ? `<p class="gift-holder">${e(gift.holder)}</p>` : ''}
      ${gift.account ? `<button class="copy-account" data-copy-gift="${index}" aria-label="Sao chép số tài khoản ${e(gift.name)}"><span>${e(gift.account)}</span><small>Chạm để chép số</small></button>` : ''}
    </article>`).join('')}</div>
  </dialog>`;
