// node scripts/cloudflare.mjs          → build saja
// node scripts/cloudflare.mjs kirim    → build lalu unggah ke Cloudflare (perlu `npx wrangler login` sekali)
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

const SECRETS = ['SUPABASE_SERVICE_ROLE_KEY', 'R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET', 'R2_PUBLIC_URL', 'SUMOPOD_API_KEY', 'SUMOPOD_WEBHOOK_SECRET'];
const NEXT_ENV = '.open-next/cloudflare/next-env.mjs';

function run(script, args, env = {}) {
  const { status } = spawnSync(process.execPath, [script, ...args], { stdio: 'inherit', env: { ...process.env, WRANGLER_HIDE_BANNER: 'true', ...env } });
  if (status !== 0) process.exit(status ?? 1);
}
const openNext = (args, env) => run('node_modules/@opennextjs/cloudflare/dist/cli/index.js', args, env);
const wrangler = (...args) => run('node_modules/wrangler/bin/wrangler.js', args);

rmSync('.open-next', { recursive: true, force: true });
openNext(['build'], {
  UNTUK_CLOUDFLARE: '1',
  NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --require ./scripts/tautan-windows.cjs`.trim(),
});

// OpenNext menanam seluruh isi .env ke berkas yang diunggah. Yang rahasia dibuang; nilainya dikirim sebagai secret.
const publicOnly = readFileSync(NEXT_ENV, 'utf8').replace(/^export const (\w+) = (\{.*\});$/gm, (_, name, json) =>
  `export const ${name} = ${JSON.stringify(Object.fromEntries(Object.entries(JSON.parse(json)).filter(([key]) => key.startsWith('NEXT_PUBLIC_'))))};`);
writeFileSync(NEXT_ENV, publicOnly);
rmSync('.open-next/server-functions/default/.env', { force: true });
// Halaman yang sudah jadi disalin ke berkas statis, tempat cache membacanya
openNext(['populateCache', 'local']);

if (process.argv[2] === 'kirim') {
  const env = parseEnv(readFileSync('.env', 'utf8'));
  const missing = SECRETS.filter((key) => !env[key]);
  if (missing.length) {
    console.error(`Belum diisi di .env: ${missing.join(', ')}`);
    process.exit(1);
  }
  const folder = mkdtempSync(join(tmpdir(), 'cf-'));
  process.on('exit', () => rmSync(folder, { recursive: true, force: true }));
  const file = join(folder, 'rahasia.json');
  writeFileSync(file, JSON.stringify(Object.fromEntries(SECRETS.map((key) => [key, env[key]]))));
  wrangler('deploy', '--secrets-file', file);
}
