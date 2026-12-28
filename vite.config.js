import { defineConfig } from 'vite';

export default defineConfig(({ command, isPreview }) => ({
  // Bản build chạy ở https://longan2000.github.io/thiep-phong-bi-xanh/; khi sửa ở máy thì ở gốc '/'.
  base: command === 'build' || isPreview ? '/thiep-phong-bi-xanh/' : '/',
  // Keep CSS syntax older iPhones understand, e.g. (max-width: …) instead of (width <= …).
  build: { cssTarget: ['chrome87', 'edge88', 'firefox78', 'safari14', 'ios14'] },
}));
