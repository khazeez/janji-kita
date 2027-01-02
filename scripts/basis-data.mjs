// Membangun database kosong di memori dari semua migrasi. Dipakai tes dan `npm run dev:test`.
import { readdirSync, readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const DIR = new URL('../supabase/migrations/', import.meta.url);

/** `sampai`: berhenti sebelum migrasi ini, untuk menguji perpindahan data lama */
export async function buatBasisData({ sampai } = {}) {
  const db = new PGlite({ parsers: { 1082: (value) => value } }); // tanggal tetap teks, sama seperti Supabase
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role BYPASSRLS;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
    CREATE SCHEMA auth;
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT NULL::uuid';
    CREATE TABLE auth.users (id uuid PRIMARY KEY, email varchar, phone text, encrypted_password varchar, raw_app_meta_data jsonb, raw_user_meta_data jsonb);
  `);
  const semua = readdirSync(DIR).filter((f) => f.endsWith('.sql')).sort();
  const jalankan = async (files) => { for (const f of files) await db.exec(readFileSync(new URL(f, DIR), 'utf8')).catch((e) => { throw new Error(`${f}: ${e.message}`); }); };
  const batas = sampai ? semua.findIndex((f) => f.startsWith(sampai)) : semua.length;
  await jalankan(semua.slice(0, batas));
  return { db, lanjut: () => jalankan(semua.slice(batas)) };
}
