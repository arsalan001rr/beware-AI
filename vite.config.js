import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import analyzeHandler from './api/analyze.js';
import chatHandler from './api/chat.js';
import liveTokenHandler from './api/live-token.js';
import trustCheckHandler from './api/trustcheck.js';
import ipLookupHandler from './api/ip-lookup.js';
import cyberTraceHandler from './api/cybertrace.js';
import familyHandler from './api/family.js';

function localApiPlugin() {
  return {
    name: 'pause-and-check-local-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const key of ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_LIVE_MODEL']) {
        if (env[key] && !process.env[key]) {
          process.env[key] = env[key];
        }
      }

      const mount = (route, handler) => {
        server.middlewares.use(route, async (req, res, next) => {
          try {
            await handler(req, res);
          } catch (err) {
            next(err);
          }
        });
      };

      mount('/api/analyze', analyzeHandler);
      mount('/api/chat', chatHandler);
      mount('/api/live-token', liveTokenHandler);
      mount('/api/trustcheck', trustCheckHandler);
      mount('/api/ip-lookup', ipLookupHandler);
      mount('/api/cybertrace', cyberTraceHandler);
      mount('/api/family', familyHandler);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
