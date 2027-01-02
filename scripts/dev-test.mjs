// Mode uji: `npm run dev:test`
// Menjalankan aplikasi dengan Supabase, penyimpanan foto, dan pembayaran tiruan. Databasenya dibangun di memori dari semua migrasi.
// Tidak menyentuh layanan asli. Data hilang saat dihentikan. `-- --baru` = akun yang belum punya undangan.
import { spawn } from 'node:child_process';
import http from 'node:http';
import { createHmac, randomUUID } from 'node:crypto';
import { buatBasisData } from './basis-data.mjs';
import { buatPostgrest } from './postgrest-uji.mjs';

const APP_PORT = 3100;
const DB_PORT = 54399;
const APP_URL = `http://localhost:${APP_PORT}`;
const DB_URL = `http://localhost:${DB_PORT}`;
const USER_ID = '11111111-1111-4111-8111-111111111111';
const INVITATION_ID = '22222222-2222-4222-8222-222222222222';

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

const inDays = (days) => new Date(Date.now() + days * 86400000).toISOString();

// Data contoh dimasukkan sebelum migrasi studio, supaya perpindahan hak akun lama ikut teruji
const { db, lanjut } = await buatBasisData({ sampai: '00022' });
await db.exec("SET TIME ZONE 'UTC'");
const isi = (tabel, baris) => db.query(
  `INSERT INTO "${tabel}" (${Object.keys(baris).map((k) => `"${k}"`).join(', ')}) VALUES (${Object.keys(baris).map((_, i) => `$${i + 1}`).join(', ')})`, Object.values(baris));
for (const u of [user, friend]) await isi('PROFILE', { USER_ID: u.id, EMAIL: u.email, FULL_NAME: u.user_metadata.full_name, LOGIN_METHOD: 'google' });

if (!process.argv.includes('--baru')) {
  const glasses = (await db.query(`SELECT "PRODUCT_ID" FROM "PRODUCT" WHERE "PRODUCT_NAME" = 'Glasses'`)).rows[0].PRODUCT_ID;
  const undangan = async (id, slug, kategori, judul, status, dibuat, acara) => {
    const draf = status === 'draft', nikah = kategori === 'wedding';
    await isi('INVITATION', {
      INVITATION_ID: id, USER_ID, PRODUCT_ID: glasses, INVITATION_URL: slug, EVENT_CATEGORY: kategori, EVENT_TITLE: judul, INVITATION_STATUS: status,
      PACKAGE_TIER: draf ? null : nikah ? 'gold' : 'silver', PUBLISHED_AT: draf ? null : inDays(dibuat), EXPIRED_AT: draf ? null : inDays(dibuat + 180), CREATED_AT: inDays(dibuat),
    });
    const orang = (n, lengkap) => (nikah ? { [`${n}_FULL_NAME`]: `${lengkap} Contoh`, [`${n}_NICK_NAME`]: lengkap, [`${n}_PARENT_NAME`]: 'Bapak & Ibu Contoh' } : { [`${n}_FULL_NAME`]: '', [`${n}_NICK_NAME`]: '', [`${n}_PARENT_NAME`]: '' });
    await isi('INVITATION_DATA_USER', { INVITATION_ID: id, ...orang('GROOM', 'Budi'), ...orang('BRIDE', 'Siti'), GALLERY_PHOTOS: '[]', LOVE_STORY: '[]' });
    for (const [jenis, tempat] of nikah ? [['AKAD', 'Masjid Contoh'], ['RESEPSI', 'Gedung Contoh']] : [['OTHER', 'Gedung Contoh']]) {
      await isi('INVITATION_EVENT', { INVITATION_ID: id, EVENT_TYPE: jenis, LOCATION: tempat, LOCATION_DETAIL: 'Jl. Contoh No. 1', MAPS_URL: '', START_TIME: inDays(acara), END_TIME: inDays(acara + 0.2) });
    }
    await isi('INVITATION_GIFT', { INVITATION_ID: id, ADDRESS: '' });
  };
  const ULTAH = '33333333-3333-4333-8333-333333333333', REUNI = '44444444-4444-4444-8444-444444444444', RUMAH = '77777777-7777-4777-8777-777777777777';
  await undangan(INVITATION_ID, 'budi-siti', 'wedding', null, 'published', 0, 30);
  await undangan(ULTAH, 'ulang-tahun-raka', 'birthday', 'Ulang Tahun Raka', 'draft', -1, 60);
  await undangan(REUNI, 'reuni-angkatan', 'other', 'Reuni Angkatan 2010', 'expired', -200, -150);
  await undangan(RUMAH, 'syukuran-rumah', 'other', 'Syukuran Rumah Baru', 'published', -5, 20);

  for (const [n, id, status, hari, kelas, harga] of [
    [1, ULTAH, 'INITIATED', -1, null, 75000], [2, INVITATION_ID, 'PAID', -3, 'gold', 75000], [3, REUNI, 'EXPIRED', -200, 'silver', 75000], [4, RUMAH, 'PENDING', 0, 'gold', 70000],
  ]) await isi('TRANSACTIONS', {
    USER_ID, INVITATION_ID: id, PRODUCT_ID: glasses, ORIGINAL_AMOUNT: harga, FINAL_AMOUNT: harga, PAYMENT_STATUS: status, PACKAGE_TIER: kelas,
    PAYMENT_METHOD: status === 'PAID' ? 'QRIS' : null, GATEWAY_ORDER_ID: `UJI-ORDER-000${n}`, CREATED_AT: inDays(hari), UPDATED_AT: inDays(hari),
  });
  for (const [kode, nama, kelompok, maks, jawaban, hadir] of [
    ['UJTAMU2222', 'Ahmad Setiawan', 'Keluarga', 4, 'ATTENDING', 3], ['UJTAMU3333', 'Rina Wijaya', 'Kantor', 2, 'PENDING', null],
    ['UJTAMU4444', 'Dewi Lestari', 'Teman kuliah', 2, 'MAYBE', 1], ['UJTAMU5555', 'Joko Susilo', 'Tetangga', 2, 'NOT_ATTENDING', 0],
  ]) await isi('INVITATION_GUEST', { INVITATION_ID, GUEST_CODE: kode, GUEST_NAME: nama, GUEST_GROUP: kelompok, MAX_PAX: maks, RSVP_STATUS: jawaban, RSVP_PAX: hadir });
  for (const [nama, hadir, jumlah, pesan, hari] of [
    ['Tante Rini', 'ATTENDING', 3, 'Selamat ya Budi dan Siti! Semoga jadi keluarga yang sakinah, mawaddah, warahmah. Tante, Om, dan adik-adik pasti datang, sudah tidak sabar ketemu semuanya di gedung nanti.', -2],
    ['Dimas', 'MAYBE', 1, 'Diusahakan ya bro, lagi nunggu jadwal kantor.', -0.2], ['Muhammad Fathurrahman Al-Farisi', 'NOT_ATTENDING', 0, '', -0.04],
  ]) await isi('GUEST_BOOK', { INVITATION_ID, GUEST_NAME: nama, ATTENDANCE_STATUS: hadir, GUEST_COUNT: jumlah, MESSAGE: pesan, CREATED_AT: inDays(hari) });
}
await lanjut();
// Harga contoh supaya alur beli bisa dicoba; harga asli diisi pemilik situs
await db.exec(`UPDATE "SHOP_ITEM" SET "PRICE" = "QUANTITY" * 10000`);
const postgrest = await buatPostgrest(db);

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
function sessionCookie(user) {
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400;
  const token = [b64({ alg: 'HS256', typ: 'JWT' }), b64({ sub: user.id, exp, role: 'authenticated' }), b64('uji')].join('.');
  const session = { access_token: token, refresh_token: 'uji', token_type: 'bearer', expires_in: 604800, expires_at: exp, user };
  return `sb-localhost-auth-token=base64-${b64(session)}; Path=/; SameSite=Lax`;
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

// Penyimpanan foto tiruan, di memori
const berkas = new Map();
function simpanan(req, res, kunci, isiBerkas) {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PUT, DELETE', 'Access-Control-Allow-Headers': '*' };
  if (req.method === 'PUT') berkas.set(kunci, { isi: isiBerkas, jenis: req.headers['content-type'] });
  if (req.method === 'DELETE') berkas.delete(kunci);
  if (req.method !== 'GET') return res.writeHead(200, cors).end();
  const ada = berkas.get(kunci);
  return ada ? res.writeHead(200, { ...cors, 'Content-Type': ada.jenis }).end(ada.isi) : res.writeHead(404, cors).end();
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, DB_URL);
  if (url.pathname === '/login') {
    res.writeHead(302, { 'Set-Cookie': sessionCookie(url.searchParams.get('akun') === 'teman' ? friend : user), Location: `${APP_URL}${url.searchParams.get('ke') || '/dashboard'}` });
    return res.end();
  }
  const send = (status, data, lain) => {
    res.writeHead(status, {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': APP_URL,
      'Access-Control-Allow-Headers': req.headers['access-control-request-headers'] || '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      ...lain,
    });
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify(data));
  };
  try {
    const potongan = [];
    for await (const chunk of req) potongan.push(chunk);
    const mentah = Buffer.concat(potongan);
    if (url.pathname.startsWith('/simpan/')) return simpanan(req, res, decodeURIComponent(url.pathname), mentah);
    if (req.method === 'OPTIONS') return send(200, {});
    const text = mentah.toString();
    if (url.pathname.startsWith('/sumopod/')) return await sumopod(req, res, url.pathname.slice('/sumopod'.length), text);
    if (url.pathname === '/auth/v1/user') {
      const token = (req.headers.authorization || '').replace('Bearer ', '');
      if (token.split('.').length !== 3) return send(401, { message: 'Belum login' });
      const { sub } = JSON.parse(Buffer.from(token.split('.')[1], 'base64url'));
      return send(200, sub === friend.id ? friend : user);
    }
    if (url.pathname.startsWith('/auth/')) return send(200, {});
    if (!url.pathname.startsWith('/rest/v1/')) return send(404, { message: 'Tidak ada di mode uji' });
    const { status, data, jumlah } = await postgrest(req, url.pathname.slice('/rest/v1/'.length), url.searchParams, text, req.headers.apikey !== 'uji-server');
    return send(status, data, jumlah === undefined ? {} : { 'Content-Range': `*/${jumlah}`, 'Access-Control-Expose-Headers': 'Content-Range' });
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
      SUPABASE_SERVICE_ROLE_KEY: 'uji-server',
      // Kosongkan layanan asli supaya mode uji tidak bisa menagih atau mengunggah
      NEXT_PUBLIC_IS_PRODUCTION: 'false',
      SUMOPOD_API_URL: `${DB_URL}/sumopod`,
      SUMOPOD_API_KEY: 'uji',
      SUMOPOD_WEBHOOK_SECRET: WEBHOOK_SECRET,
      R2_ACCOUNT_ID: 'uji',
      R2_ACCESS_KEY_ID: 'uji',
      R2_SECRET_ACCESS_KEY: 'uji',
      R2_BUCKET: 'uji',
      R2_ENDPOINT: `${DB_URL}/simpan`,
      PASSWORD_DB_SUPABASE: 'uji',
    },
  });
  console.log(`\n  MODE UJI: buka ${DB_URL}/login untuk langsung masuk dashboard\n`);
  app.on('exit', (code) => process.exit(code ?? 0));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => app.kill());
});
