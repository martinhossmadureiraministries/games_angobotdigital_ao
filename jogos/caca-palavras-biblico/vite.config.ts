import path from 'path'
import { fileURLToPath } from 'url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import pkg from './package.json'

const root = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  // Caminhos relativos: o jogo abre igual na web, no Android e no Windows.
  base: './',
  plugins: [react(), tailwindcss()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': path.resolve(root, 'src') } },
  test: { environment: 'happy-dom' },
})
