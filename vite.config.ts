import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Use '/' for Vercel/custom domain; use '/AI-Resume-Builder/' for GitHub Pages
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: {
    open: true,
    port: 5173,
  },
})
