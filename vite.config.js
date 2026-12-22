import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    env: { VITE_OPENWEATHER_API_KEY: 'test-key' },
    restoreMocks: true,
  },
})
