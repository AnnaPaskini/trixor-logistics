import path from 'path';
import { defineConfig, loadEnv, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

import captcha from './api/captcha';

// Vercel serves /api directly. Use the same handler for local development and preview.
function serveCaptcha({ middlewares }: Pick<ViteDevServer, 'middlewares'>) {
    middlewares.use('/api/captcha', async (req, res, next) => {
        try {
            const chunks = [];
            let size = 0;
            for await (const chunk of req) {
                size += chunk.length;
                if (size > 8192) {
                    res.writeHead(413).end();
                    return;
                }
                chunks.push(chunk);
            }
            const result = await captcha.fetch(new Request(new URL(req.url!, 'http://localhost'), {
                method: req.method,
                headers: { 'Content-Type': req.headers['content-type'] || '' },
                body: size ? Buffer.concat(chunks) : undefined,
            }));
            res.writeHead(result.status, Object.fromEntries(result.headers)).end(await result.text());
        } catch (error) {
            next(error);
        }
    });
}

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), {
        name: 'local-captcha',
        configureServer: serveCaptcha,
        configurePreviewServer: serveCaptcha,
      }],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
