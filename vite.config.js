import { defineConfig } from 'vite'

export default defineConfig(({ command }) => ({
  appType: 'mpa',
  build: {
    rollupOptions: {
      input: command === 'serve'
        ? { main: 'index.html', dev: 'dev.html' }
        : { main: 'index.html' },
    },
  },
}))
