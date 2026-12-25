import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { GET } from './api/weather.js'

// Runs api/weather.js while developing, the same way Vercel runs it online.
function weatherApi() {
  return {
    name: 'weather-api',
    configureServer(server) {
      server.middlewares.use('/api/weather', async (req, res) => {
        const response = await GET({ url: req.originalUrl })
        res.statusCode = response.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await response.text())
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, import.meta.dirname, '')
  process.env.OPENWEATHER_API_KEY ??= env.OPENWEATHER_API_KEY ?? ''

  return { plugins: [react(), weatherApi()] }
})
