import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 站点从域名根路径提供，base 保持 '/'
const port = Number(process.env.PORT) || 5173
const entry = (file: string) => fileURLToPath(new URL(`./${file}`, import.meta.url))

export default defineConfig({
  base: '/',
  plugins: [react()],
  // 多页面：主页与事记页是两个独立的静态入口，刷新子页不会 404
  build: {
    rollupOptions: {
      input: {
        main: entry('index.html'),
        timeline: entry('timeline.html'),
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port,
    allowedHosts: true,
  },
})
