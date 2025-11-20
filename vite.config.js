import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  server: {
    headers: {
      'Content-Security-Policy': [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.cloudfront.net https://*.midtrans.com https://*.veritrans.co.id https://*.mixpanel.com https://*.google-analytics.com https://*.gtflabs.io https://snap-assets.al-pc-id-b.cdn.gtflabs.io/snap/v4/assets/*.js",
        "style-src 'self' 'unsafe-inline' https://*.cloudfront.net https://*.midtrans.com https://*.gtflabs.io",
        "img-src 'self' data: https: https://*.cloudfront.net https://*.midtrans.com https://*.gtflabs.io",
        "connect-src 'self' http://localhost:5121 https://*.midtrans.com https://*.veritrans.co.id https://*.mixpanel.com https://*.google-analytics.com https://*.gtflabs.io",
        "frame-src https://*.midtrans.com https://*.veritrans.co.id https://*.gtflabs.io",
        "font-src 'self' data: https://*.cloudfront.net https://*.gtflabs.io"
      ].join('; ')
    }
  }
})
