// Mode uji: `npm run dev:test`
// Menjalankan aplikasi dengan Supabase tiruan (Postgres di memori) dan akun uji.
// Tidak menyentuh database, pembayaran, atau penyimpanan asli. Data hilang saat dihentikan.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import { PGlite } from '@electric-sql/pglite';

const APP_PORT = 3100;
const DB_PORT = 54399;
const APP_URL = `http://localhost:${APP_PORT}`;
const DB_URL = `http://localhost:${DB_PORT}`;
const USER_ID = '11111111-1111-4111-8111-111111111111';
const INVITATION_ID = '22222222-2222-4222-8222-222222222222';
const PRODUCT_ID = '55555555-5555-4555-8555-555555555555';

const user = {
  id: USER_ID,
  email: 'uji@example.com',
  aud: 'authenticated',
  role: 'authenticated',
  user_metadata: { full_name: 'Akun Uji' },
};
const products = ['Glasses', 'Adat'].map((name, i) => ({
  PRODUCT_ID: PRODUCT_ID.slice(0, -1) + (5 + i),
  PRODUCT_NAME: name,
  COVER_IMAGE: '/images/opt/wedding3.webp',
  SEGMENTATION: 'Gold',
  PRODUCT_TYPE: 'web',
  TIER: 'gold',
  BASE_PRICE_NO_PHOTO: 50000,
  BASE_PRICE_WITH_PHOTO: 75000,
  PROMO_PRICE_NO_PHOTO: 50000,
  PROMO_PRICE_WITH_PHOTO: 75000,
  FEATURES: [],
  IS_PROMO: false,
  IS_NEW: true,
  IS_ACTIVE: true,
  IS_DELETED: false,
  DESCRIPTION: 'Tema contoh untuk mode uji',
}));
const now = new Date();
const inDays = (days) => new Date(now.getTime() + days * 86400000).toISOString();
const event = (id, type, location) => ({
  EVENT_ID: id,
  INVITATION_ID,
  EVENT_TYPE: type,
  LOCATION: location,
  LOCATION_DETAIL: 'Jl. Contoh No. 1',
  MAPS_URL: '',
  START_TIME: inDays(30),
  END_TIME: inDays(30.2),
});
const invitation = {
  INVITATION_ID,
  USER_ID,
  PRODUCT_ID: products[0].PRODUCT_ID,
  INVITATION_URL: 'budi-siti',
  INVITATION_STATUS: 'published',
  PUBLISHED_AT: now.toISOString(),
  EXPIRED_AT: inDays(180),
  VIEW_COUNT: 0,
  IS_DELETED: false,
  CREATED_AT: now.toISOString(),
  UPDATED_AT: now.toISOString(),
  PRODUCT: products[0],
  INVITATION_DATA_USER: {
    DATA_ID: INVITATION_ID,
    INVITATION_ID,
    GROOM_FULL_NAME: 'Budi Contoh',
    GROOM_NICK_NAME: 'Budi',
    GROOM_PARENT_NAME: 'Bapak & Ibu Contoh',
    BRIDE_FULL_NAME: 'Siti Contoh',
    BRIDE_NICK_NAME: 'Siti',
    BRIDE_PARENT_NAME: 'Bapak & Ibu Contoh',
    GALLERY_PHOTOS: [],
    LOVE_STORY: [],
  },
  INVITATION_EVENT: [event('1', 'AKAD', 'Masjid Contoh'), event('2', 'RESEPSI', 'Gedung Contoh')],
  INVITATION_GIFT: { GIFT_ID: '1', INVITATION_ID, ADDRESS: '', INVITATION_GIFT_BANK: [], INVITATION_GIFT_WALLET: [] },
};

const db = new PGlite();
await db.exec(`
  CREATE TABLE "INVITATION" ("INVITATION_ID" uuid PRIMARY KEY, "USER_ID" uuid, "INVITATION_URL" text,
    "IS_DELETED" boolean DEFAULT false, "UPDATED_AT" timestamptz);
  INSERT INTO "INVITATION" VALUES ('${INVITATION_ID}', '${USER_ID}', 'budi-siti');
  CREATE TABLE "GUEST_BOOK" ("GUEST_ID" uuid DEFAULT gen_random_uuid(), "INVITATION_ID" uuid, "GUEST_NAME" text,
    "ATTENDANCE_STATUS" text, "GUEST_COUNT" int, "MESSAGE" text, "IP_ADDRESS" text, "CREATED_AT" timestamptz DEFAULT now());
`);
await db.exec(readFileSync(new URL('../supabase/migrations/00003_create_guest_management.sql', import.meta.url), 'utf8'));
await db.exec(`
  INSERT INTO "INVITATION_GUEST"
    ("INVITATION_ID", "GUEST_CODE", "GUEST_NAME", "PHONE", "GUEST_GROUP", "MAX_PAX", "RSVP_STATUS", "RSVP_PAX") VALUES
    ('${INVITATION_ID}', 'UJTAMU2222', 'Ahmad Setiawan', NULL, 'Keluarga pria', 4, 'ATTENDING', 3),
    ('${INVITATION_ID}', 'UJTAMU3333', 'Rina Wijaya', NULL, 'Kantor', 2, 'PENDING', NULL),
    ('${INVITATION_ID}', 'UJTAMU4444', 'Dewi Lestari', NULL, 'Teman kuliah', 2, 'MAYBE', 1),
    ('${INVITATION_ID}', 'UJTAMU5555', 'Joko Susilo', NULL, 'Tetangga', 2, 'NOT_ATTENDING', 0);
`);

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
function sessionCookie() {
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400;
  const token = [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: USER_ID, exp, role: 'authenticated' }), b64('uji')].join('.');
  const session = { access_token: token, refresh_token: 'uji', token_type: 'bearer', expires_in: 604800, expires_at: exp, user };
  return `sb-localhost-auth-token=base64-${b64(session)}; Path=/; SameSite=Lax`;
}

const SQL_TABLES = ['INVITATION', 'INVITATION_GUEST', 'INVITATION_CHECKIN_LINK', 'GUEST_BOOK'];
const NOT_FILTERS = ['select', 'order', 'offset', 'limit', 'on_conflict', 'columns'];
const q = (name) => `"${name.trim().replace(/"/g, '')}"`;

/** Sebagian kecil PostgREST: hanya operasi yang dipakai fitur tamu */
async function queryTable(req, table, params, body) {
  const values = [];
  const bind = (v) => `$${values.push(v)}`;
  const select = params.get('select') || '*';
  const columns = select === '*' ? '*' : select.split(',').map(q).join(', ');
  const where = () => {
    const parts = [...params].filter(([k]) => !NOT_FILTERS.includes(k)).map(([k, v]) => {
      if (v.startsWith('eq.')) return `${q(k)} = ${bind(v.slice(3))}`;
      if (v.startsWith('neq.')) return `${q(k)} <> ${bind(v.slice(4))}`;
      if (v === 'is.null') return `${q(k)} IS NULL`;
      throw new Error(`Filter belum didukung di mode uji: ${k}=${v}`);
    });
    return parts.length ? ` WHERE ${parts.join(' AND ')}` : '';
  };
  let sql;
  if (req.method === 'POST') {
    const rows = [body].flat();
    const keys = Object.keys(rows[0]);
    const tuples = rows.map((r) => `(${keys.map((k) => bind(r[k])).join(', ')})`).join(', ');
    const conflict = params.get('on_conflict');
    const action = (req.headers.prefer || '').includes('ignore-duplicates')
      ? 'NOTHING' : `UPDATE SET ${keys.map((k) => `${q(k)} = excluded.${q(k)}`).join(', ')}`;
    sql = `INSERT INTO ${q(table)} (${keys.map(q).join(', ')}) VALUES ${tuples}${conflict ? ` ON CONFLICT (${q(conflict)}) DO ${action}` : ''} RETURNING ${columns}`;
  } else if (req.method === 'PATCH') {
    const set = Object.entries(body).map(([k, v]) => `${q(k)} = ${bind(v)}`).join(', ');
    sql = `UPDATE ${q(table)} SET ${set}${where()} RETURNING ${columns}`;
  } else if (req.method === 'DELETE') {
    sql = `DELETE FROM ${q(table)}${where()} RETURNING ${columns}`;
  } else {
    const order = params.get('order');
    const orderBy = order
      ? ` ORDER BY ${order.split(',').map((o) => `${q(o.split('.')[0])}${o.includes('.desc') ? ' DESC' : ''}`).join(', ')}` : '';
    sql = `SELECT ${columns} FROM ${q(table)}${where()}${orderBy} LIMIT ${Number(params.get('limit') || 1000)} OFFSET ${Number(params.get('offset') || 0)}`;
  }
  return (await db.query(sql, values)).rows;
}

async function getRows(req, table, params, body) {
  if (table === 'PRODUCT') {
    const name = params.get('PRODUCT_NAME');
    return name?.startsWith('eq.') ? products.filter((p) => p.PRODUCT_NAME === name.slice(3)) : products;
  }
  if (table === 'INVITATION' && req.method === 'GET' && (params.get('select') || '*') !== 'USER_ID' &&
      !/^INVITATION_ID$/.test(params.get('select') || '')) {
    const matches = ['INVITATION_URL', 'INVITATION_ID', 'USER_ID'].every((k) => {
      const v = params.get(k);
      return !v?.startsWith('eq.') || v.slice(3) === invitation[k];
    });
    return matches ? [invitation] : [];
  }
  if (table === 'INVITATION_DATA_USER' && req.method === 'PATCH') {
    return [Object.assign(invitation.INVITATION_DATA_USER, body)];
  }
  if (!SQL_TABLES.includes(table)) return [];
  const rows = await queryTable(req, table, params, body);
  if (table === 'INVITATION' && body?.INVITATION_URL) invitation.INVITATION_URL = body.INVITATION_URL;
  return rows;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, DB_URL);
  if (url.pathname === '/login') {
    res.writeHead(302, { 'Set-Cookie': sessionCookie(), Location: `${APP_URL}/dashboard` });
    return res.end();
  }
  const send = (status, data) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': APP_URL,
      'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    });
    res.end(JSON.stringify(data));
  };
  try {
    if (req.method === 'OPTIONS') return send(200, {});
    let text = '';
    for await (const chunk of req) text += chunk;
    if (url.pathname === '/auth/v1/user') {
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      return token.split('.').length === 3 ? send(200, user) : send(401, { message: 'Belum login' });
    }
    if (url.pathname.startsWith('/auth/')) return send(200, {});
    if (!url.pathname.startsWith('/rest/v1/')) return send(404, { message: 'Tidak ada di mode uji' });

    const rows = await getRows(req, url.pathname.slice('/rest/v1/'.length), url.searchParams, text ? JSON.parse(text) : null);
    if (!(req.headers.accept || '').includes('pgrst.object')) return send(200, rows);
    if (rows.length === 1) return send(200, rows[0]);
    return send(406, { code: 'PGRST116', details: `The result contains ${rows.length} rows`, message: 'Bukan satu baris' });
  } catch (error) {
    console.error('[mode uji]', req.method, url.pathname, error.message);
    send(400, { message: error.message, code: error.code });
  }
});
server.on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? 'Mode uji sudah berjalan di terminal lain.' : error);
  process.exit(1);
});

server.listen(DB_PORT, 'localhost', () => {
  const app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--turbopack', '-H', 'localhost', '-p', String(APP_PORT)], {
    stdio: 'inherit',
    env: {
      ...process.env,
      NEXT_DIST_DIR: '.next-test', // terpisah dari `npm run dev`, jadi keduanya bisa jalan bersamaan
      NEXT_PUBLIC_SUPABASE_URL: DB_URL,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'uji',
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY: 'uji',
      SUPABASE_SERVICE_ROLE_KEY: 'uji',
      // Kosongkan layanan asli supaya mode uji tidak bisa menagih atau mengunggah
      NEXT_PUBLIC_IS_PRODUCTION: 'false',
      NEXT_PUBLIC_MIDTRANS_CLIENT_KEY: 'uji',
      MIDTRANS_CLIENT_KEY: 'uji',
      MIDTRANS_SERVER_KEY: 'uji',
      R2_ACCOUNT_ID: 'uji',
      R2_ACCESS_KEY_ID: 'uji',
      R2_SECRET_ACCESS_KEY: 'uji',
      R2_BUCKET: 'uji',
      S3_API: 'http://localhost:9',
      PASSWORD_DB_SUPABASE: 'uji',
    },
  });
  console.log(`\n  MODE UJI: buka ${DB_URL}/login untuk langsung masuk dashboard\n`);
  app.on('exit', (code) => process.exit(code ?? 0));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => app.kill());
});
