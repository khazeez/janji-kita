// Mode uji: `npm run dev:test`
// Menjalankan aplikasi dengan Supabase tiruan (Postgres di memori) dan akun uji.
// Tidak menyentuh database, pembayaran, atau penyimpanan asli. Data hilang saat dihentikan.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import { createHmac, randomUUID } from 'node:crypto';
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
  email_confirmed_at: '2026-01-01T00:00:00Z',
  aud: 'authenticated',
  role: 'authenticated',
  user_metadata: { full_name: 'Akun Uji' },
};
// Akun kedua untuk mencoba edit bersama: buka /login?akun=teman
const friend = { ...user, id: '88888888-8888-4888-8888-888888888888', email: 'teman@example.com', user_metadata: { full_name: 'Teman Uji' } };
// Pembagian kelas sama seperti di database asli (migrasi 00011)
const SILVER = ['Coretan', 'Origami', 'Monokrom', 'Poster', 'Glasses', 'Aurora'];
const PLATINUM = ['Jawa', 'Manga', 'Petualangan', 'Kinetik', 'Lorong'];
const products = [
  ['Glasses', 'modern', '/images/tema/glasses.webp'],
  ['Traditional', 'adat', '/tidak-ada.webp'],
  ['Aurora', 'modern', '/images/tema/aurora.webp'],
  ['Beludru', 'elegant', '/images/tema/beludru.webp'],
  ['Coretan', 'rustic', '/images/tema/coretan.webp'],
  ['Petualangan', 'modern', '/images/tema/petualangan.webp'],
  ['Poster', 'minimalis', '/images/tema/poster.webp'],
  ['Samudra', 'modern', '/images/tema/samudra.webp'],
  ['Monokrom', 'minimalis', '/images/tema/monokrom.webp'],
  ['Shinobi', 'modern', '/images/tema/shinobi.webp'],
  ['Gulungan', 'rustic', '/images/tema/gulungan.webp'],
  ['Robotika', 'modern', '/images/tema/robotika.webp'],
  ['Origami', 'minimalis', '/images/tema/origami.webp'],
  ['Lorong', 'modern', '/images/tema/lorong.webp'],
  ['Jawa', 'adat', '/images/tema/jawa.webp'],
  ['Minang', 'adat', '/images/tema/minang.webp'],
  ['Bali', 'adat', '/images/tema/bali.webp'],
  ['Islami', 'elegant', '/images/tema/islami.webp'],
  ['Hindu', 'elegant', '/images/tema/hindu.webp'],
  ['Katolik', 'elegant', '/images/tema/katolik.webp'],
  ['Pahlawan', 'modern', '/images/tema/pahlawan.webp'],
  ['Kinetik', 'modern', '/images/tema/kinetik.webp'],
  ['Manga', 'modern', '/images/tema/manga.webp'],
  ['Pecel Lele', 'rustic', '/images/tema/pecel-lele.webp'],
  ['Coretan Kapur', 'rustic', '/images/tema/coretan-kapur.webp'],
  ['Beludru Zamrud', 'elegant', '/images/tema/beludru-zamrud.webp'],
  ['Aurora Malam', 'modern', '/images/tema/aurora-malam.webp'],
  ['Poster Merah', 'minimalis', '/images/tema/poster-merah.webp'],
  ['Origami Malam', 'minimalis', '/images/tema/origami-malam.webp'],
  ['Islami Zamrud', 'elegant', '/images/tema/islami-zamrud.webp'],
  ['Katolik Putih', 'elegant', '/images/tema/katolik-putih.webp'],
  ['Bali Senja', 'adat', '/images/tema/bali-senja.webp'],
  ['Jawa Gadung', 'adat', '/images/tema/jawa-gadung.webp'],
  ['Gulungan Indigo', 'rustic', '/images/tema/gulungan-indigo.webp'],
  ['Shinobi Fajar', 'modern', '/images/tema/shinobi-fajar.webp'],
  ['Glasses Putih', 'modern', '/images/tema/glasses-putih.webp'],
  ['Minang Hitam', 'adat', '/images/tema/minang-hitam.webp'],
  ['Hindu Merak', 'elegant', '/images/tema/hindu-merak.webp'],
  ['Petualangan Senja', 'modern', '/images/tema/petualangan-senja.webp'],
].map(([name, segmentation, cover], i) => ({
  PRODUCT_ID: PRODUCT_ID.slice(0, -2) + (55 + i),
  PRODUCT_NAME: name,
  COVER_IMAGE: cover,
  SEGMENTATION: segmentation,
  PRODUCT_TYPE: 'web',
  TIER: SILVER.includes(name.split(' ')[0]) ? 'silver' : PLATINUM.includes(name.split(' ')[0]) ? 'platinum' : 'gold',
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
  EVENT_CATEGORY: 'wedding',
  EVENT_TITLE: null,
  INVITATION_STATUS: 'published',
  PACKAGE_TIER: 'gold',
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

// Undangan lain supaya semua status di dashboard terlihat
const variant = (id, slug, category, title, status, createdDays, eventDays) => ({
  ...structuredClone(invitation),
  INVITATION_ID: id,
  INVITATION_URL: slug,
  EVENT_CATEGORY: category,
  EVENT_TITLE: title,
  INVITATION_STATUS: status,
  PACKAGE_TIER: status === 'draft' ? null : 'silver',
  PUBLISHED_AT: status === 'draft' ? null : inDays(createdDays),
  EXPIRED_AT: status === 'draft' ? null : inDays(createdDays + 180),
  CREATED_AT: inDays(createdDays),
  INVITATION_DATA_USER: {
    ...structuredClone(invitation.INVITATION_DATA_USER), DATA_ID: id, INVITATION_ID: id,
    GROOM_NICK_NAME: '', GROOM_FULL_NAME: '', GROOM_PARENT_NAME: '', BRIDE_NICK_NAME: '', BRIDE_FULL_NAME: '', BRIDE_PARENT_NAME: '',
  },
  INVITATION_EVENT: [{ ...event(id, 'OTHER', 'Gedung Contoh'), INVITATION_ID: id, START_TIME: inDays(eventDays), END_TIME: inDays(eventDays) }],
});
// `npm run dev:test -- --baru` = akun yang belum punya undangan
const invitations = process.argv.includes('--baru') ? [] : [
  invitation,
  variant('33333333-3333-4333-8333-333333333333', 'ulang-tahun-raka', 'birthday', 'Ulang Tahun Raka', 'draft', -1, 60),
  variant('44444444-4444-4444-8444-444444444444', 'reuni-angkatan', 'other', 'Reuni Angkatan 2010', 'expired', -200, -150),
  variant('77777777-7777-4777-8777-777777777777', 'syukuran-rumah', 'other', 'Syukuran Rumah Baru', 'published', -5, 20),
];
const transaction = (n, inv, status, days) => ({
  TRANSACTION_ID: `66666666-6666-4666-8666-66666666666${n}`, USER_ID, INVITATION_ID: inv.INVITATION_ID,
  PRODUCT_ID: products[0].PRODUCT_ID, PROMO_ID: null, ORIGINAL_AMOUNT: 75000, DISCOUNT_AMOUNT: 0, FINAL_AMOUNT: 75000,
  PAYMENT_STATUS: status, PAYMENT_METHOD: status === 'PAID' ? 'QRIS' : null, GATEWAY_ORDER_ID: `UJI-ORDER-000${n}`,
  CREATED_AT: inDays(days), UPDATED_AT: inDays(days),
});
const transactions = invitations.length === 0 ? [] : [
  transaction(1, invitations[1], 'INITIATED', -1),
  transaction(2, invitations[0], 'PAID', -3),
  transaction(3, invitations[2], 'EXPIRED', -200),
  { ...transaction(4, invitations[3], 'PENDING', 0), PACKAGE_TIER: 'gold', ORIGINAL_AMOUNT: 70000, FINAL_AMOUNT: 70000 },
];
let favorites = [];

const db = new PGlite({ parsers: { 1082: (value) => value } }); // tanggal tetap teks, sama seperti Supabase
await db.exec(`
  CREATE TABLE "INVITATION" ("INVITATION_ID" uuid PRIMARY KEY, "USER_ID" uuid, "INVITATION_URL" text,
    "IS_DELETED" boolean DEFAULT false, "UPDATED_AT" timestamptz, "PRODUCT_ID" uuid,
    "INVITATION_STATUS" text, "PUBLISHED_AT" timestamptz, "EXPIRED_AT" timestamptz, "PACKAGE_TIER" text);
  ALTER TABLE "INVITATION" ADD UNIQUE ("INVITATION_URL");
  ${invitations.map((i) => `INSERT INTO "INVITATION" VALUES ('${i.INVITATION_ID}', '${USER_ID}', '${i.INVITATION_URL}');`).join('\n')}
  CREATE TABLE "GUEST_BOOK" ("GUEST_ID" uuid DEFAULT gen_random_uuid(), "INVITATION_ID" uuid, "GUEST_NAME" text,
    "ATTENDANCE_STATUS" text, "GUEST_COUNT" int, "MESSAGE" text, "IP_ADDRESS" text, "SENDER_HASH" text, "CREATED_AT" timestamptz DEFAULT now());
`);
for (const file of ['00003_create_guest_management.sql', '00004_add_event_category.sql', '00005_create_invitation_collaborator.sql', '00007_create_invitation_plan.sql']) {
  await db.exec(readFileSync(new URL(`../supabase/migrations/${file}`, import.meta.url), 'utf8'));
}
await db.exec('ALTER TABLE "INVITATION_GUEST" ADD COLUMN "EVENT_IDS" jsonb'); // migrasi 00014
if (invitations.length) await db.exec(`
  INSERT INTO "INVITATION_GUEST"
    ("INVITATION_ID", "GUEST_CODE", "GUEST_NAME", "PHONE", "GUEST_GROUP", "MAX_PAX", "RSVP_STATUS", "RSVP_PAX") VALUES
    ('${INVITATION_ID}', 'UJTAMU2222', 'Ahmad Setiawan', NULL, 'Keluarga', 4, 'ATTENDING', 3),
    ('${INVITATION_ID}', 'UJTAMU3333', 'Rina Wijaya', NULL, 'Kantor', 2, 'PENDING', NULL),
    ('${INVITATION_ID}', 'UJTAMU4444', 'Dewi Lestari', NULL, 'Teman kuliah', 2, 'MAYBE', 1),
    ('${INVITATION_ID}', 'UJTAMU5555', 'Joko Susilo', NULL, 'Tetangga', 2, 'NOT_ATTENDING', 0);
  INSERT INTO "GUEST_BOOK" ("INVITATION_ID", "GUEST_NAME", "ATTENDANCE_STATUS", "GUEST_COUNT", "MESSAGE", "CREATED_AT") VALUES
    ('${INVITATION_ID}', 'Tante Rini', 'ATTENDING', 3, 'Selamat ya Budi dan Siti! Semoga jadi keluarga yang sakinah, mawaddah, warahmah. Tante, Om, dan adik-adik pasti datang, sudah tidak sabar ketemu semuanya di gedung nanti.', now() - interval '2 days'),
    ('${INVITATION_ID}', 'Dimas', 'MAYBE', 1, 'Diusahakan ya bro, lagi nunggu jadwal kantor.', now() - interval '5 hours'),
    ('${INVITATION_ID}', 'Muhammad Fathurrahman Al-Farisi', 'NOT_ATTENDING', 0, '', now() - interval '1 hour');
`);

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
function sessionCookie(user) {
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400;
  const token = [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: user.id, exp, role: 'authenticated' }), b64('uji')].join('.');
  const session = { access_token: token, refresh_token: 'uji', token_type: 'bearer', expires_in: 604800, expires_at: exp, user };
  return `sb-localhost-auth-token=base64-${b64(session)}; Path=/; SameSite=Lax`;
}

const SQL_TABLES = ['INVITATION', 'INVITATION_GUEST', 'INVITATION_CHECKIN_LINK', 'GUEST_BOOK', 'INVITATION_COLLABORATOR', 'INVITATION_PLAN'];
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
      if (v.startsWith('gte.')) return `${q(k)} >= ${bind(v.slice(4))}`;
      if (v.startsWith('neq.')) return `${q(k)} <> ${bind(v.slice(4))}`;
      if (v.startsWith('in.')) return `${q(k)}::text = ANY(${bind(v.slice(4, -1).split(','))})`;
      if (v === 'is.null') return `${q(k)} IS NULL`;
      if (v === 'not.is.null') return `${q(k)} IS NOT NULL`;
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

/** Tabel isi undangan disimpan sebagai objek bersarang, sama seperti bentuk hasil query aslinya */
function nestedTable(req, table, params, body) {
  const invitationOf = (id) => invitations.find((i) => i.INVITATION_ID === id);
  const giftOf = (id) => invitations.map((i) => i.INVITATION_GIFT).find((g) => g?.GIFT_ID === id);
  const lists = {
    INVITATION_EVENT: { id: 'EVENT_ID', parent: 'INVITATION_ID', list: (v) => invitationOf(v)?.INVITATION_EVENT },
    INVITATION_GIFT_BANK: { id: 'GIFT_BANK_ID', parent: 'GIFT_ID', list: (v) => giftOf(v)?.INVITATION_GIFT_BANK },
    INVITATION_GIFT_WALLET: { id: 'GIFT_WALLET_ID', parent: 'GIFT_ID', list: (v) => giftOf(v)?.INVITATION_GIFT_WALLET },
  };
  const eq = (key) => params.get(key)?.replace(/^eq\./, '');
  if (lists[table]) {
    const { id, parent, list } = lists[table];
    if (req.method === 'POST') {
      return [body].flat().map((row) => {
        const saved = { [id]: crypto.randomUUID(), ...row };
        list(row[parent]).push(saved);
        return saved;
      });
    }
    const all = table === 'INVITATION_EVENT'
      ? invitations.map((i) => i.INVITATION_EVENT) : invitations.map((i) => i.INVITATION_GIFT?.[table] || []);
    return all.flatMap((rows) => {
      const found = rows.filter((r) => [id, parent].every((k) => !eq(k) || r[k] === eq(k)));
      if (req.method === 'PATCH') found.forEach((r) => Object.assign(r, body));
      if (req.method === 'DELETE') found.forEach((r) => rows.splice(rows.indexOf(r), 1));
      return found;
    });
  }
  // INVITATION_DATA_USER dan INVITATION_GIFT: satu baris per undangan
  if (req.method === 'POST') {
    const empty = table === 'INVITATION_GIFT' ? { GIFT_ID: crypto.randomUUID(), INVITATION_GIFT_BANK: [], INVITATION_GIFT_WALLET: [] } : {};
    return [(invitationOf(body.INVITATION_ID)[table] = { ...empty, ...body })];
  }
  const row = eq('GIFT_ID') ? giftOf(eq('GIFT_ID')) : invitationOf(eq('INVITATION_ID'))?.[table];
  if (row && req.method === 'PATCH') Object.assign(row, body);
  return row ? [row] : [];
}
const NESTED = ['INVITATION_DATA_USER', 'INVITATION_EVENT', 'INVITATION_GIFT', 'INVITATION_GIFT_BANK', 'INVITATION_GIFT_WALLET'];

async function getRows(req, table, params, body) {
  if (table === 'PROFILE') return [{ USER_ID, EMAIL: user.email }];
  if (table === 'PRODUCT') {
    const matches = (key, column) => !params.get(key)?.startsWith('eq.') || column === params.get(key).slice(3);
    const search = params.get('or')?.match(/PRODUCT_NAME\.ilike\.%(.*?)%/)?.[1].toLowerCase() || '';
    return products.filter((p) =>
      matches('PRODUCT_NAME', p.PRODUCT_NAME) && matches('PRODUCT_ID', p.PRODUCT_ID) && matches('SEGMENTATION', p.SEGMENTATION) &&
      p.PRODUCT_NAME.toLowerCase().includes(search));
  }
  if (table === 'TRANSACTIONS') {
    if (req.method === 'POST') {
      const at = new Date().toISOString();
      transactions.unshift({ TRANSACTION_ID: randomUUID(), CREATED_AT: at, UPDATED_AT: at, ...body });
      return [transactions[0]];
    }
    const found = transactions.filter((t) => [...params].every(([k, v]) =>
      NOT_FILTERS.includes(k) || (v.startsWith('in.') ? v.slice(4, -1).split(',').includes(t[k]) : v === `eq.${t[k]}`)));
    if (req.method === 'PATCH') found.forEach((t) => Object.assign(t, body));
    return found;
  }
  if (table === 'USER_FAVORITES') {
    const id = body?.PRODUCT_ID || params.get('PRODUCT_ID')?.slice(3);
    if (req.method !== 'GET') favorites = favorites.filter((f) => f.PRODUCT.PRODUCT_ID !== id);
    if (req.method !== 'POST') return favorites;
    favorites.push({ FAVORITE_ID: id, CREATED_AT: new Date().toISOString(), PRODUCT: products.find((p) => p.PRODUCT_ID === id) });
    return favorites.slice(-1);
  }
  if (table === 'INVITATION' && req.method === 'GET' && (params.get('select') || '*') !== 'USER_ID' &&
      !/^INVITATION_ID$/.test(params.get('select') || '')) {
    return invitations.filter((inv) => ['INVITATION_URL', 'INVITATION_ID', 'USER_ID', 'INVITATION_STATUS'].every((k) => {
      const v = params.get(k);
      return !v?.startsWith('eq.') || v.slice(3) === inv[k];
    }));
  }
  if (NESTED.includes(table)) return nestedTable(req, table, params, body);
  if (table === 'INVITATION' && req.method === 'POST') {
    const row = { INVITATION_ID: crypto.randomUUID(), IS_DELETED: false, CREATED_AT: new Date().toISOString(), UPDATED_AT: new Date().toISOString(), VIEW_COUNT: 0, ...body };
    await db.query('INSERT INTO "INVITATION" ("INVITATION_ID", "USER_ID", "INVITATION_URL", "EVENT_CATEGORY", "EVENT_TITLE") VALUES ($1, $2, $3, $4, $5)',
      [row.INVITATION_ID, row.USER_ID, row.INVITATION_URL, row.EVENT_CATEGORY, row.EVENT_TITLE]);
    invitations.push({ ...row, PRODUCT: products.find((p) => p.PRODUCT_ID === row.PRODUCT_ID), INVITATION_EVENT: [], INVITATION_GIFT: null, INVITATION_DATA_USER: null });
    return [row];
  }
  if (!SQL_TABLES.includes(table)) return [];
  const rows = await queryTable(req, table, params, body);
  if (table === 'INVITATION' && req.method === 'PATCH') {
    const target = invitations.find((i) => `eq.${i.INVITATION_ID}` === params.get('INVITATION_ID'));
    if (target) Object.assign(target, body, body.PRODUCT_ID && { PRODUCT: products.find((p) => p.PRODUCT_ID === body.PRODUCT_ID) });
  }
  return rows;
}

// Sumopod tiruan: halaman bayar dengan tombol, lalu webhook bertanda tangan seperti aslinya
const WEBHOOK_SECRET = `whsec_${Buffer.from('rahasia-mode-uji').toString('base64')}`;
const payments = new Map();
async function sumopod(req, res, path, text) {
  if (path === '/api/v1/payments') {
    const order = JSON.parse(text);
    const id = randomUUID();
    payments.set(id, order);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      payment_id: id, order_id: order.order_id, amount: order.amount, status: 'pending',
      payment_link_url: `${DB_URL}/sumopod/pay/${id}`, expires_at: inDays(1),
    }));
  }
  const id = path.split('/').pop();
  const order = payments.get(id);
  if (!order) return res.writeHead(404).end();
  if (req.method === 'POST') {
    const body = JSON.stringify({
      event_type: 'payment.completed',
      data: { payment_id: id, order_id: order.order_id, amount: order.amount, status: 'completed', payment_method: 'qris', paid_at: new Date().toISOString() },
    });
    const at = String(Math.floor(Date.now() / 1000));
    const signature = createHmac('sha256', Buffer.from(WEBHOOK_SECRET.slice(6), 'base64')).update(`${id}.${at}.${body}`).digest('base64');
    const sent = await fetch(`${APP_URL}/api/payment/webhook`, {
      method: 'POST', body,
      headers: { 'Content-Type': 'application/json', 'svix-id': id, 'svix-timestamp': at, 'svix-signature': `v1,${signature}` },
    });
    console.log('[mode uji] webhook pembayaran:', sent.status);
    return res.writeHead(303, { Location: order.success_return_url }).end();
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width"><title>Pembayaran uji</title>
    <body style="font:18px sans-serif;max-width:360px;margin:15vh auto;padding:0 16px;text-align:center">
    <h1>Pembayaran uji</h1><p>Rp${order.amount.toLocaleString('id-ID')}. Tidak ada uang yang ditagih.</p>
    <form method="post"><button style="font:inherit;width:100%;padding:14px">Anggap sudah dibayar</button></form>
    <p><a href="${order.cancel_return_url}">Batal</a></p>`);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, DB_URL);
  if (url.pathname === '/login') {
    res.writeHead(302, { 'Set-Cookie': sessionCookie(url.searchParams.get('akun') === 'teman' ? friend : user), Location: `${APP_URL}/dashboard` });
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
    if (url.pathname.startsWith('/sumopod/')) return await sumopod(req, res, url.pathname.slice('/sumopod'.length), text);
    if (url.pathname === '/auth/v1/user') {
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      if (token.split('.').length !== 3) return send(401, { message: 'Belum login' });
      const { sub } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
      return send(200, sub === friend.id ? friend : user);
    }
    if (url.pathname.startsWith('/auth/')) return send(200, {});
    if (!url.pathname.startsWith('/rest/v1/')) return send(404, { message: 'Tidak ada di mode uji' });

    if (url.pathname === '/rest/v1/rpc/count_invitation_view') {
      const target = invitations.find((i) => i.INVITATION_ID === JSON.parse(text).p_id);
      if (target) target.VIEW_COUNT = (target.VIEW_COUNT || 0) + 1;
      return send(200, null);
    }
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
      SUMOPOD_API_URL: `${DB_URL}/sumopod`,
      SUMOPOD_API_KEY: 'uji',
      SUMOPOD_WEBHOOK_SECRET: WEBHOOK_SECRET,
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
