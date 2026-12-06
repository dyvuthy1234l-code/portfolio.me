import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { sendTelegramNotification } from './api/telegram.js';

function telegramDevApiPlugin(mode) {
  return {
    name: 'telegram-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/telegram', async (req, res, next) => {
        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }
        if (req.method !== 'POST') {
          next();
          return;
        }

        try {
          const chunks = [];
          for await (const chunk of req) {
            chunks.push(chunk);
          }
          const raw = Buffer.concat(chunks).toString('utf8');
          const payload = raw ? JSON.parse(raw) : {};
          // Reload env fresh from .env/.env.local so new Telegram keys take effect immediately
          const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') };
          const result = await sendTelegramNotification(payload, env);

          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-store');
          res.end(JSON.stringify(result.body));
        } catch {
          res.statusCode = 400;
          res.setHeader('Content-Type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, code: 'BAD_JSON', error: 'Invalid JSON payload.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), telegramDevApiPlugin(mode)],
  server: {
    port: 5173,
    strictPort: false,
  },
}));
