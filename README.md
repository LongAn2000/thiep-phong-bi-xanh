# Thiệp cưới Long An & Hồng Mây (phong bì xanh)

Phong bì xanh gắn sáp đồng, hoa màu nước.

Bố cục mobile first: thiệp là một cột tối đa 480px ở giữa. Bản tranh vẽ minh họa với nội dung mẫu lưu ở git tag `illustrated`. Nhạc tạo bằng `scripts/make-music.mjs`.

## Chạy
- Bấm đúp `start.cmd`, hoặc `npm install` rồi `npm run dev` (http://localhost:5183).
- `?name=Anh%20Nam` ghi tên khách lên thiệp và điền sẵn khi xác nhận.
- Kiểm tra: `npm run test:ui` (cần Google Chrome).

## Chỉnh nội dung
- `src/config.js`: tên, ngày giờ, địa chỉ, bản đồ, ảnh, album, nhạc, tài khoản mừng cưới.
- Lời kể và các tiêu đề: `src/main.js`. Nút, form, nhạc: `src/helpers.js`, `src/app.js`.
- Màu: `src/base.css`; bố cục: `src/page.css`. Tranh: `public/art/`, vẽ lại bằng `node scripts/make-art.mjs`.
- `rsvpEndpoint` đang để trống: xác nhận và lời chúc chỉ lưu trên máy khách (bản dùng thử).
  Muốn nhận thật thì điền URL Apps Script (đuôi `/exec`).
- `public/share.jpg` là ảnh xem trước khi gửi link; đổi tên hoặc ngày thì làm lại ảnh này.

## Deploy
`npm run build` tạo thư mục `dist/` cho địa chỉ `/thiep-phong-bi-xanh/`.
Đẩy lên nhánh `main` của kho `longan2000/thiep-phong-bi-xanh` (bật GitHub Pages, nguồn GitHub Actions),
workflow `.github/workflows/deploy.yml` tự đăng. Đổi tên kho thì sửa `vite.config.js` và các link trong `index.html`.
