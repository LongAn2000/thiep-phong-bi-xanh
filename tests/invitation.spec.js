import { test, expect } from '@playwright/test';

const open = (page, query = '?intro=0') => page.goto(`/${query}`, { waitUntil: 'domcontentloaded' });

test('bấm phong bì thì thiệp mở ra', async ({ page }) => {
  await open(page, '?name=Lan');
  await expect(page.locator('#home')).toContainText('Gửi Lan');
  await page.getByRole('button', { name: 'Mở thiệp' }).click();
  await expect(page.locator('#envelope')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('#hero-hint')).toContainText('Xem thiệp');
});

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`không cuộn ngang ở ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await open(page);
    await page.evaluate(() => document.fonts.ready);
    // overflow-x được cắt ở html/body nên đo trực tiếp xem người dùng có kéo ngang được không và nội dung có tràn mép không.
    const result = await page.evaluate(() => {
      scrollTo(500, 0);
      const w = document.documentElement.clientWidth;
      const outside = [...document.querySelectorAll('h1,h2,h3,p,button,a,.event-card,.rsvp-card,.closing-card,.countdown')]
        .filter(el => { const r = el.getBoundingClientRect(); return r.width && !el.closest('dialog') && (r.left < -1 || r.right > w + 1); })
        .map(el => el.className || el.tagName);
      return { x: scrollX, outside };
    });
    expect(result).toEqual({ x: 0, outside: [] });
  });
}

test('trên máy tính thiệp là một cột cỡ điện thoại ở giữa', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const boxes = await page.locator('.spread').evaluateAll(els => els.map(el => { const r = el.getBoundingClientRect(); return [r.left, r.width]; }));
  const side = await page.evaluate(() => (document.documentElement.clientWidth - 480) / 2);
  expect(boxes.length).toBeGreaterThan(7);
  for (const box of boxes) expect(box).toEqual([side, 480]);
});

test('đủ hai buổi tiệc, gia đình và nút chỉ đường', async ({ page }) => {
  await open(page);
  await expect(page.locator('.event-card')).toHaveCount(2);
  await expect(page.locator('.event-card').nth(0)).toContainText('Duyên An');
  await expect(page.locator('.event-card').nth(1)).toContainText('Nhà Đa Năng Supe');
  await expect(page.locator('.map-card')).toHaveCount(2);
  for (const name of ['Phạm Văn Bắc', 'Trần Thị Hải Yến', 'Nguyễn Thị Thúy']) await expect(page.locator('.families')).toContainText(name);
  for (const name of ['Minh Quân', 'Thu Hà']) expect(await page.locator('body').innerHTML()).not.toContain(name);
});

test('tên khách mời được hiển thị an toàn và điền sẵn vào xác nhận', async ({ page }) => {
  const name = '<img src=x onerror=alert(1)>';
  await open(page, `?intro=0&name=${encodeURIComponent(name)}`);
  await expect(page.locator('.guest-name')).toHaveText(name);
  await expect(page.locator('.guest-name img')).toHaveCount(0);
  await expect(page.locator('#rsvp-name')).toHaveValue(name);
});

test('tên khách mặc định là "Bạn thân mến"', async ({ page }) => {
  await open(page);
  await expect(page.locator('.guest-name').first()).toHaveText('Bạn thân mến');
});

test('đếm ngược trước ngày cưới', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-27T15:00:00+07:00'));
  await open(page);
  await expect(page.locator('[data-count=days]')).toHaveText('01');
  await expect(page.locator('#countdown-lead')).toContainText('tới ngày cưới');
});

test('sau ngày cưới đếm thời gian đã về chung một nhà', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-08T15:00:00+07:00'));
  await open(page);
  await expect(page.locator('#countdown-lead')).toContainText('về chung nhà');
  await expect(page.locator('[data-count=days]')).toHaveText('10');
});

test('xác nhận tham dự chỉ lưu trên máy, không gửi ra ngoài', async ({ page }) => {
  const outside = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (request.method() !== 'GET' || (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1')) outside.push(request.url());
  });
  await open(page);
  await page.locator('#rsvp-name').fill('Anh Nam');
  await page.locator('#rsvp-note').fill('Chúc hai bạn trăm năm hạnh phúc');
  await page.getByRole('button', { name: 'Gửi cho tụi mình' }).click();
  await expect(page.locator('#toast')).toContainText('chỉ lưu trên thiết bị này');
  await expect(page.locator('#rsvp-status')).toContainText('Anh Nam: tụi mình chờ bạn');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('thiep-phong-bi-xanh:rsvp')).name)).toBe('Anh Nam');
  expect(outside).toEqual([]);
});

test('album mở thêm ảnh, phóng to và chuyển ảnh', async ({ page }) => {
  await open(page);
  await page.locator('#more-photos').click();
  await expect(page.locator('.album-item')).toHaveCount(38);
  await page.locator('.album-item').first().click();
  await expect(page.locator('#lightbox-count')).toHaveText('1 / 38');
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#lightbox-count')).toHaveText('38 / 38');
  await page.keyboard.press('Escape');
  await expect(page.locator('#lightbox')).toBeHidden();
});

test('hộp mừng cưới hiện cả hai tài khoản', async ({ page }) => {
  await open(page);
  await page.locator('#open-gift').click();
  const dialog = page.locator('#gift-dialog');
  await expect(dialog).toContainText('9966834597');
  await expect(dialog).toContainText('6839812027');
  await expect(dialog.locator('.gift-qr')).toHaveCount(2);
});

test('không có tệp nào bị 404', async ({ page }) => {
  const bad = [];
  page.on('response', response => { if (response.status() >= 400) bad.push(response.url()); });
  page.on('requestfailed', request => { if (!/\.aac/.test(request.url())) bad.push(request.url()); });
  await page.goto('/?intro=0', { waitUntil: 'networkidle' });
  // Tải hết ảnh lười và thử mọi tệp mà trang tham chiếu (kể cả url() trong CSS và mask).
  const missing = await page.evaluate(async () => {
    const urls = new Set();
    const add = text => { for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) urls.add(new URL(m[1], location.href).href); };
    document.querySelectorAll('img[src], audio[src], a[download]').forEach(el => urls.add(el.src || el.href));
    document.querySelectorAll('link[rel=icon], link[rel=preload]').forEach(el => urls.add(el.href));
    document.querySelectorAll('[style]').forEach(el => add(el.getAttribute('style')));
    for (const sheet of document.styleSheets) for (const rule of sheet.cssRules) add(rule.cssText);
    const results = await Promise.all([...urls].filter(u => u.startsWith(location.origin)).map(async u => {
      const r = await fetch(u, { method: 'HEAD' });
      // Vite trả index.html cho đường dẫn không tồn tại, nên kiểm tra cả loại nội dung.
      return !r.ok || r.headers.get('content-type')?.includes('text/html') ? u : null;
    }));
    return results.filter(Boolean);
  });
  expect(missing).toEqual([]);
  expect(bad).toEqual([]);
});
