// Sửa thông tin thiệp tại đây.
// URL Apps Script (đuôi /exec) nhận RSVP. ĐỂ TRỐNG để không ghi nhầm vào Google Sheet của thiệp thật.
export const rsvpEndpoint = '';

const photo = (n, position = '50% 50%') => ({ src: `/photos/album-${n}.webp`, position });

export const wedding = {
  groom: 'Long An',
  bride: 'Hồng Mây',
  date: '2026-11-28',
  families: [
    { title: 'Nhà trai', parents: ['Phạm Văn Bắc', 'Trần Thị Hải Yến'] },
    { title: 'Nhà gái', parents: ['Nguyễn Thị Thúy'] },
  ],
  events: [
    {
      title: 'Tiệc cưới nhà gái', date: '2026-11-27', time: '15:00', lunar: 'Nhằm ngày 19 tháng 10 năm Bính Ngọ',
      venue: 'Nhà gái', address: 'Duyên An, Ý Yên, Ninh Bình', mapUrl: 'https://maps.app.goo.gl/oTZswssGq4yaGwDv5',
    },
    {
      title: 'Tiệc cưới nhà trai', date: '2026-11-28', time: '15:00', lunar: 'Nhằm ngày 20 tháng 10 năm Bính Ngọ',
      venue: 'Nhà Đa Năng Supe', address: 'Lâm Thao, Phú Thọ', mapUrl: 'https://maps.app.goo.gl/N49KBC1yubQxTtqr7',
    },
  ],
  timeline: [
    { title: 'Tiệc cưới nhà gái', date: '2026-11-27', time: '15:00', icon: 'toast' },
    { title: 'Lễ ăn hỏi và lễ vu quy', date: '2026-11-28', time: '7:00', icon: 'rings' },
    { title: 'Tiệc cưới nhà trai và lễ thành hôn', date: '2026-11-28', time: '15:00', icon: 'cloche' },
  ],
  story: [
    '7 năm là một hành trình dài từ bạn bè, trở thành người yêu và bây giờ gấp lại chương mới của một người, mở ra hành trình của hai ta.',
    'Từ hôm nay, ngày mai, sau này… cùng cầm tay nhau, đi hết nắng mưa.',
  ],
  // Số trong photo(…) là số của tệp public/photos/album-N.webp
  images: {
    envelope: photo(2, '50% 15%'), hero: photo(26, '50% 85%'), groom: photo(29, '50% 20%'), bride: photo(3, '50% 15%'),
    countdown: photo(22, '50% 80%'), calendar: photo(20, '50% 100%'), closing: photo(10, '45% 75%'),
  },
  album: [31, 37, 15, 13, 12, 18, 23, 28, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 16, 17, 19, 20, 21, 22, 24, 25, 26, 27, 29, 30, 32, 33, 34, 35, 36, 38].map(n => photo(n, ({ 31: '50% 85%', 37: '50% 30%', 15: '50% 55%', 13: '50% 25%', 18: '50% 60%', 23: '50% 60%', 28: '50% 45%', 1: '50% 20%', 2: '50% 15%', 3: '50% 20%', 4: '50% 15%', 5: '50% 20%', 6: '50% 30%', 7: '50% 30%', 8: '50% 20%', 9: '50% 75%', 10: '50% 70%', 11: '50% 70%', 16: '50% 80%', 17: '50% 80%', 19: '50% 70%', 20: '50% 75%', 22: '50% 75%', 24: '50% 60%', 25: '50% 60%', 26: '50% 70%', 30: '50% 40%', 32: '50% 75%', 33: '50% 75%', 34: '50% 70%', 35: '50% 90%' })[n])),
  music: '/audio/canon.aac', // Canon cung Rê trưởng (Pachelbel), tạo bằng scripts/make-music.mjs. Để trống nếu không muốn có nhạc nền.
  gifts: [
    { name: 'Long An', role: 'Chú rể', qrImage: '/art/qr-long-an.png', bank: 'Vietcombank', holder: 'PHAM LONG AN', account: '9966834597' },
    { name: 'Hồng Mây', role: 'Cô dâu', qrImage: '/art/qr-hong-may.png', bank: 'Techcombank', holder: 'NGUYEN THI HONG MAY', account: '6839812027' },
  ],
  thankYou: 'Sự hiện diện của bạn là niềm hạnh phúc của chúng tớ',
};
