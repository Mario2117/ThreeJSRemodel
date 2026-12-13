import { defineConfig } from 'vite'

export default defineConfig({
  publicDir: false,
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/room-studio-handoff/references/**', '**/room-studio-handoff/*.{md,txt}'] }
  }
})
