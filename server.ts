import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function isValidSupabaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') {
      return true;
    }
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    );
  } catch {
    return false;
  }
}

function isSameOriginRequest(req: express.Request): boolean {
  const origin = req.get('origin');
  if (!origin) {
    return true;
  }

  const forwardedHost = req.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || req.get('host');
  if (!host) {
    return false;
  }

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.post('/api/auth/auto-login', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');

    if (req.get('x-requested-with') !== 'fetch' || !isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Requisição não autorizada.' });
      return;
    }

    const supabaseUrl = (
      process.env.VITE_SUPABASE_URL ||
      process.env.SUPABASE_URL ||
      ''
    ).trim();
    const supabaseAnonKey = (
      process.env.VITE_SUPABASE_ANON_KEY ||
      process.env.SUPABASE_ANON_KEY ||
      ''
    ).trim();
    const appEmail = (process.env.APP_EMAIL || '').trim();
    const appPassword = process.env.APP_PASSWORD || '';

    if (
      !isValidSupabaseUrl(supabaseUrl) ||
      !supabaseAnonKey ||
      !appEmail ||
      !appPassword
    ) {
      res.status(503).json({ error: 'Não foi possível conectar à nuvem' });
      return;
    }

    try {
      const supabase = createClient(supabaseUrl, supabaseAnonKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      });

      const { data, error } = await supabase.auth.signInWithPassword({
        email: appEmail,
        password: appPassword,
      });

      if (error || !data.session) {
        res.status(401).json({ error: 'Não foi possível conectar à nuvem' });
        return;
      }

      res.json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });
    } catch {
      res.status(502).json({ error: 'Não foi possível conectar à nuvem' });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build não encontrado.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void createApp();
