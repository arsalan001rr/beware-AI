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
import verifyPaymentHandler from './api/verify-payment.js';
import verifyPhoneHandler from './api/verify-phone.js';
import verifyUrlHandler from './api/verify-url.js';
import adminHandler from './api/admin.js';
import healthHandler from './api/health.js';

function localApiPlugin() {
  return {
    name: 'beware-ai-local-api',
    configureServer(server) {
      const env = loadEnv('development', process.cwd(), '');
      for (const key of [
        'GEMINI_API_KEY',
        'GEMINI_MODEL',
        'GEMINI_LIVE_MODEL',
        'SUPABASE_URL',
        'SUPABASE_SERVICE_ROLE_KEY',
        'UPSTASH_REDIS_REST_URL',
        'UPSTASH_REDIS_REST_TOKEN',
        'GOOGLE_SAFE_BROWSING_API_KEY',
        'IPQS_API_KEY',
        'ADMIN_USERNAME',
        'ADMIN_PASSWORD',
        'ADMIN_SECRET',
        'FAMILY_TOKEN_SECRET',
        'ALLOWED_ORIGINS',
      ]) {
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
      mount('/api/verify-payment', verifyPaymentHandler);
      mount('/api/verify-phone', verifyPhoneHandler);
      mount('/api/verify-url', verifyUrlHandler);
      mount('/api/admin', adminHandler);
      mount('/api/health', healthHandler);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
});
