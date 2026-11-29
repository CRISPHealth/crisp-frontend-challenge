import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: "./test/setupTests.js",
    coverage: {
      provider: 'v8', // default
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/main.jsx', 'src/App.jsx', 'src/store.js', 'src/**/*.d.js', 'src/test/**'],
    },
  },
})
