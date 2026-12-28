import '@fontsource/fleur-de-leah/400.css';
import '@fontsource/playfair-display/400.css';
import '@fontsource/playfair-display/600.css';
import '@fontsource/mulish/400.css';
import '@fontsource/mulish/600.css';
import './base.css';
import './page.css';
import './wishes.css';
import { $, assetUrl, chrome, countdownMarkup, dateParts, dots, e, guestName, icon, image, place, rsvpForm } from './helpers.js';
import { wedding } from './config.js';

const { groom, bride, images: img } = wedding;
document.title = `Thiệp cưới ${groom} & ${bride}`;
const pic = (file, className) => `<img class="${className}" src="${assetUrl(`/art/${file}`)}" alt="" aria-hidden="true">`;
const photo = (item, options = {}) => image(item.src, { position: item.position, ...options });
const bow = pic('bow.svg', 'bow');
const longName = guestName.length > 16 ? ' is-long' : '';
const FIRST_PHOTOS = 8;

const eventCard = (event) => {
  const day = dateParts(event.date);
  return `<article class="event-card">
    <h3 class="event-title">${e(event.title)}</h3>
    <p class="event-time">${e(event.time)}, ${e(day.weekday)}</p>
    <p class="event-date"><span>Tháng ${day.month}</span><strong>${day.day}</strong><span>Năm ${day.year}</span></p>
    <p class="event-lunar">(${e(event.lunar)})</p>
    <h3>Tổ chức tại</h3>
    <p class="event-venue">${e(event.venue)}</p><p class="event-address">${place(event.address)}</p>
    ${event.mapUrl ? `<a class="map-card" href="${e(event.mapUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Chỉ đường tới ${e(event.venue)}">${pic('map.svg', '')}<span class="button">${icon('map')} Mở bản đồ</span></a>` : ''}
  </article>`;
};
const albumItem = (item, i) => `<button class="album-item" data-photo="${i}" aria-label="Xem ảnh ${i + 1}">${photo(item, { alt: '' })}</button>`;

$('#app').innerHTML = `
  <main id="invitation">
    <header class="spread paper hero" id="home">
      <div class="hero-top">
        <h1 class="arc"><svg viewBox="0 0 640 190" role="img" aria-label="Our wedding day"><path id="arc" d="M40 176Q320 28 600 176" fill="none"/><text text-anchor="middle"><textPath href="#arc" startOffset="50%">Our wedding day</textPath></text></svg></h1>
        ${bow}
      </div>
      <div class="stage">
        ${pic('gold.webp', 'gold')}
        ${pic('sprig-a.webp', 'sprig sprig-1')}${pic('sprig-b.webp', 'sprig sprig-2')}
        <button class="envelope" id="envelope" aria-expanded="false" aria-label="Mở thiệp">
          <svg class="env-back" viewBox="0 0 600 400" aria-hidden="true"><rect width="600" height="400" rx="5" fill="#9cc2de"/></svg>
          <svg class="env-flap" viewBox="0 0 600 236" aria-hidden="true"><path class="flap-face" d="M0 0H600L312 228q-12 9-24 0Z"/></svg>
          <span class="env-card">${photo(img.envelope, { eager: true })}<span><b>${e(groom)} <i>&amp;</i> ${e(bride)}</b>${dots(wedding.date)}</span></span>
          <svg class="env-pocket" viewBox="0 0 600 400" aria-hidden="true"><path fill="#c5ddef" d="M0 5 312 214 0 400Z"/><path fill="#c5ddef" d="M600 5 288 214 600 400Z"/><path fill="#dfeef8" d="M0 400 286 192q14-10 28 0L600 400Z"/></svg>
          ${pic('seal.webp', 'env-seal')}
        </button>
      </div>
      <p class="hero-hint" id="hero-hint">${guestName ? `Gửi <b>${e(guestName)}</b>, chạm để mở thiệp` : 'Chạm vào dấu sáp để mở thiệp'}</p>
    </header>

    <section class="spread wide-photo" aria-label="Ảnh cưới">${photo(img.hero, { eager: true })}</section>

    <section class="spread paper names" id="invite">
      ${bow}
      <div class="families">
        ${wedding.families.map(f => `<div><h3>${e(f.title)}</h3>${f.parents.map(name => `<p>${e(name)}</p>`).join('')}</div>`).join(pic('flower.webp', 'families-flower'))}
      </div>
      <h2 class="couple"><span>${e(groom)}</span><i>&amp;</i><span>${e(bride)}</span></h2>
      <p class="lead">Thân mời</p>
      <strong class="guest-name${longName}">${e(guestName || 'Bạn thân mến')}</strong>
      <p class="lead">đến nâng ly chung vui<br>cùng hai gia đình chúng mình</p>
      ${pic('sprig-a.webp', 'sprig names-left')}${pic('sprig-b.webp', 'sprig names-right')}
      <div class="events">${wedding.events.map(eventCard).join('')}</div>
    </section>

    <section class="spread paper pair" id="couple">
      ${bow}
      <figure class="snap snap-groom"><div>${photo(img.groom, { alt: `Chú rể ${groom}` })}</div><figcaption>Chú rể<b>${e(groom)}</b></figcaption></figure>
      <h2 class="script reveal">Two of us</h2>
      <figure class="snap snap-bride"><div>${photo(img.bride, { alt: `Cô dâu ${bride}` })}</div><figcaption>Cô dâu<b>${e(bride)}</b></figcaption></figure>
      ${pic('sprig-a.webp', 'sprig pair-a')}${pic('sprig-b.webp', 'sprig pair-b')}
    </section>

    <section class="spread wide-photo count-photo" aria-label="Đếm ngày">
      ${photo(img.countdown)}
      <p id="countdown-lead"></p>
      <div class="countdown" id="countdown" role="timer">${countdownMarkup}</div>
    </section>

    <section class="spread paper story-text" id="story">
      <h2 class="script">Seven years ${pic('flower.webp', 'story-flower')}</h2>
      <blockquote>${wedding.story.map(text => `<p>${e(text)}</p>`).join('')}</blockquote>
    </section>

    <section class="spread sky" id="day">
      ${photo(img.calendar)}
      <div class="calendar"><h2 id="calendar-month"></h2><div class="calendar-grid" id="calendar-grid"></div></div>
    </section>

    <section class="spread paper timeline" id="timeline">
      <h2 class="script">The big day</h2>
      <ol>${wedding.timeline.map((item, i) => `<li><span class="blot" style="--blot:url('${assetUrl(`/art/blot-${i % 3 + 1}.webp`)}')"><span class="line-art" style="--art:url('${assetUrl(`/art/${item.icon}.svg`)}')"></span></span><strong>${e(item.time)}</strong><h3>${e(item.title)}</h3><p>${dots(item.date)}</p></li>`).join('')}</ol>
    </section>

    <section class="spread paper album" id="album">
      <h2 class="script">${pic('flower.webp', 'album-flower')} Sweet moments</h2>
      <div class="album-grid" id="album-grid">${wedding.album.slice(0, FIRST_PHOTOS).map(albumItem).join('')}</div>
      <button class="button button-line" id="more-photos">Xem thêm ${wedding.album.length - FIRST_PHOTOS} ảnh</button>
    </section>

    <section class="spread paper rsvp" id="rsvp">
      <p class="rsvp-lead">Bạn báo trước giúp tụi mình một tiếng, để hôm ấy ai cũng có chỗ ngồi thật tươm tất nhé.</p>
      ${pic('sprig-a.webp', 'sprig rsvp-a')}${pic('sprig-b.webp', 'sprig rsvp-b')}
      <div class="rsvp-card"><h2>Bạn đến được chứ?</h2>${rsvpForm}</div>
    </section>

    <section class="spread paper gift" id="gift">
      <h2 class="script">With love</h2>
      <button class="gift-box" id="open-gift" aria-haspopup="dialog" aria-label="Mở hộp mừng cưới">${pic('gift.webp', '')}</button>
      <p>Bạn đến là tụi mình vui rồi. Nếu ở xa mà vẫn muốn gửi chút yêu thương, bạn chạm vào hộp quà nhé.</p>
    </section>

    <footer class="spread closing" id="thanks">
      ${photo(img.closing)}
      <div class="closing-card"><p>${e(wedding.thankYou)}</p>${pic('seal.webp', 'closing-seal')}<b>${e(groom)} &amp; ${e(bride)}</b></div>
    </footer>
  </main>
  ${chrome}`;

const { reducedMotion, startMusic } = await import('./app.js');

// Phong bì: bấm để mở nắp, thiệp trượt lên và cánh hoa bay ra.
const envelope = $('#envelope');
const petals = () => {
  if (reducedMotion) return;
  for (let i = 0; i < 18; i++) {
    const petal = new Image();
    petal.src = assetUrl('/art/petal.webp');
    petal.className = 'petal';
    petal.alt = '';
    petal.style.width = `${14 + Math.random() * 20}px`;
    envelope.append(petal);
    const x = (Math.random() - 0.5) * Math.min(innerWidth, 480), turn = Math.random() * 720 - 360;
    petal.animate([
      { transform: 'translate(-50%, 0) rotate(0) scale(.3)', opacity: 0 },
      { transform: `translate(${x * 0.6}px, ${-160 - Math.random() * 180}px) rotate(${turn * 0.5}deg) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${x}px, ${160 + Math.random() * 200}px) rotate(${turn}deg) scale(.9)`, opacity: 0 },
    ], { duration: 2600 + Math.random() * 1800, delay: 650 + Math.random() * 500, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'both' }).finished.then(() => petal.remove());
  }
};
envelope.addEventListener('click', () => {
  if (envelope.classList.contains('is-open')) { $('#invite').scrollIntoView(); return; }
  envelope.classList.add('is-open');
  envelope.setAttribute('aria-expanded', 'true');
  envelope.setAttribute('aria-label', 'Xem thiệp');
  $('#hero-hint').innerHTML = `<a href="#invite">Xem thiệp ${icon('down')}</a>`;
  startMusic();
  petals();
});

$('#more-photos').addEventListener('click', event => {
  $('#album-grid').insertAdjacentHTML('beforeend', wedding.album.slice(FIRST_PHOTOS).map((item, i) => albumItem(item, i + FIRST_PHOTOS)).join(''));
  event.currentTarget.remove();
});
