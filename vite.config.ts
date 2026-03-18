import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import compression from 'vite-plugin-compression'
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

// https://vite.dev/config/
export default defineConfig({
  build: {
    sourcemap: true, // 빌드 시 소스 맵 생성
    modulePreload: {
      polyfill: true,
    },
    // 2. 너무 작은 에셋을 인라인화하지 않도록 설정 (선택 사항)
    assetsInlineLimit: 4096, // 4kb 미만만 인라인화
  },
  plugins: [react(),
    cssInjectedByJsPlugin(),
    compression({
      algorithm: 'gzip',
      ext: '.gz',
    }),
    // 또는 더 강력한 Brotli 압축 (선택 사항)
    compression({
      algorithm: 'brotliCompress',
      ext: '.br',
    })
  ],
  
  
})
