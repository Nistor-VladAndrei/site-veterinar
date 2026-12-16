import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

/**
 * DEV ONLY: a local test endpoint for the appointment form.
 * It is registered on the dev server only (never in the production build)
 * and simply logs the payload to the terminal. To use it, set
 *   VITE_APPOINTMENT_ENDPOINT=/__dev/appointment
 * in .env.local (a pet named "eroare" returns HTTP 500). See README.md → "Appointment form".
 */
function devAppointmentEndpoint(): Plugin {
  return {
    name: 'dev-appointment-endpoint',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__dev/appointment', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        let body = ''
        req.on('data', (c) => (body += c))
        req.on('end', () => {
          console.log('\n[dev] Solicitare programare primită:\n', body, '\n')
          const fail = /"nume":"eroare"/i.test(body)
          setTimeout(() => {
            res.statusCode = fail ? 500 : 200
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: !fail }))
          }, 900)
        })
      })
    },
  }
}

export default defineConfig(({ command }) => ({
  // '/' at a domain root; '/site-veterinar/' on GitHub Pages (set in the workflow).
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), devAppointmentEndpoint()],
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'motion/react', 'three', '@react-three/fiber', '@react-three/drei'],
  },
  build: {
    target: 'es2022',
    // The lazily-loaded 3D chunk is intentionally large (desktop-only, after idle).
    chunkSizeWarningLimit: 1400,
    rollupOptions: {
      // studio.html is the internal 3D "render studio" used to pre-render
      // assets; it is only served in dev and never shipped.
      // Three.js & co. are split automatically at the lazy import() of
      // HeroCanvas, so phones and reduced-motion visitors never download them.
      input: {
        main: resolve(__dirname, 'index.html'),
        medic: resolve(__dirname, 'medic/index.html'),
        cabinet: resolve(__dirname, 'cabinet/index.html'),
      },
    },
  },
  server: command === 'serve' ? { port: 5173 } : undefined,
}))
