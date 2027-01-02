// PostgREST kecil di atas PGlite, hanya untuk mode uji: filter, urutan, relasi bersarang, dan fungsi yang dipakai aplikasi.
// Permintaan dengan kunci publik dijalankan sebagai `anon`, jadi aturan RLS-nya ikut teruji.
const BUKAN_FILTER = ['select', 'order', 'offset', 'limit', 'on_conflict', 'columns'];
const q = (nama) => `"${nama.trim().replace(/"/g, '')}"`;
const OPERATOR = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' };

/** Memecah "A,B(C,D),E" di koma terluar saja */
function pecah(teks) {
  const hasil = ['']; let dalam = 0;
  for (const c of teks) {
    if (c === '(') dalam++;
    if (c === ')') dalam--;
    if (c === ',' && !dalam) hasil.push(''); else hasil[hasil.length - 1] += c;
  }
  return hasil.map((t) => t.trim()).filter(Boolean);
}

export async function buatPostgrest(db) {
  const relasi = (await db.query(`
    SELECT c.conname AS nama, a.relname AS anak, b.relname AS induk,
      (SELECT attname FROM pg_attribute WHERE attrelid = c.conrelid AND attnum = c.conkey[1]) AS kolom,
      (SELECT attname FROM pg_attribute WHERE attrelid = c.confrelid AND attnum = c.confkey[1]) AS tujuan,
      EXISTS (SELECT 1 FROM pg_index i WHERE i.indrelid = c.conrelid AND i.indisunique AND i.indkey::text = c.conkey[1]::text) AS satu
    FROM pg_constraint c JOIN pg_class a ON a.oid = c.conrelid JOIN pg_class b ON b.oid = c.confrelid
    WHERE c.contype = 'f' AND c.connamespace = 'public'::regnamespace`)).rows;

  /** Kolom pilihan sebagai pasangan json_build_object; relasi menjadi subquery */
  function bentuk(tabel, select, alias = 't') {
    const kolom = pecah(select || '*');
    if (kolom.length === 1 && kolom[0] === '*') return `to_json(${alias})`;
    // '*' bersama relasi: kolom barisnya digabung dengan hasil relasinya
    const semua = kolom.includes('*');
    const objek = `json_build_object(${kolom.filter((k) => k !== '*').map((k) => {
      const sarang = k.match(/^(?:(\w+):)?(\w+)(?:!(\w+))?\s*\(([\s\S]*)\)$/);
      if (!sarang) return `'${k.replace(/\W/g, '')}', ${alias}.${q(k)}`;
      const [, sebutan, lain, kunci, isi] = sarang;
      const r = relasi.find((x) => (!kunci || kunci === 'inner' || x.nama === kunci) && ((x.anak === tabel && x.induk === lain) || (x.induk === tabel && x.anak === lain)));
      if (!r) throw new Error(`Relasi ${tabel} ke ${lain} tidak ada`);
      const a = `${alias}_${lain.toLowerCase()}`, keInduk = r.anak === tabel;
      const sambung = keInduk ? `${a}.${q(r.tujuan)} = ${alias}.${q(r.kolom)}` : `${a}.${q(r.kolom)} = ${alias}.${q(r.tujuan)}`;
      const nilai = bentuk(lain, isi, a);
      return `'${sebutan || lain}', (SELECT ${keInduk || r.satu ? nilai : `coalesce(json_agg(${nilai}), '[]')`} FROM ${q(lain)} ${a} WHERE ${sambung})`;
    }).join(', ')})`;
    return semua ? `(to_jsonb(${alias}) || ${objek}::jsonb)::json` : objek;
  }

  async function jalankan(req, jalur, params, teks) {
    const nilai = [];
    const ikat = (v) => `$${nilai.push(v)}`;
    const syarat = (k, v) => {
      if (v.startsWith('not.')) return `NOT (${syarat(k, v.slice(4))})`;
      const [, op, isi] = v.match(/^(\w+)\.([\s\S]*)$/);
      if (OPERATOR[op]) return `t.${q(k)} ${OPERATOR[op]} ${ikat(isi)}`;
      if (op === 'in') return `t.${q(k)}::text = ANY(${ikat(isi.slice(1, -1).split(',').map((x) => x.replace(/^"|"$/g, '')))})`;
      if (op === 'is') return `t.${q(k)} IS ${{ null: 'NULL', true: 'TRUE', false: 'FALSE' }[isi]}`;
      if (op === 'ilike' || op === 'like') return `t.${q(k)} ${op} ${ikat(isi.replaceAll('*', '%'))}`;
      throw new Error(`Filter belum didukung di mode uji: ${k}=${v}`);
    };
    const di = () => {
      const semua = [...params].filter(([k]) => !BUKAN_FILTER.includes(k)).map(([k, v]) => (k === 'or'
        ? `(${pecah(v.slice(1, -1)).map((s) => syarat(s.slice(0, s.indexOf('.')), s.slice(s.indexOf('.') + 1))).join(' OR ')})` : syarat(k, v)));
      return semua.length ? ` WHERE ${semua.join(' AND ')}` : '';
    };

    if (jalur.startsWith('rpc/')) {
      const nama = jalur.slice(4), isi = JSON.parse(teks || '{}');
      const tipe = (await db.query(`SELECT unnest(proargnames) AS nama, format_type(unnest(proargtypes::oid[]), NULL) AS tipe FROM pg_proc WHERE proname = $1 AND pronamespace = 'public'::regnamespace`, [nama])).rows;
      if (!tipe.length) throw new Error(`Fungsi ${nama} tidak ada`);
      const arg = Object.entries(isi).map(([k, v]) => `${k.replace(/\W/g, '')} => ${ikat(v)}::${tipe.find((t) => t.nama === k).tipe}`);
      return { sql: `SELECT ${q(nama)}(${arg.join(', ')}) AS hasil`, nilai, rpc: true };
    }
    const tabel = jalur, pilih = bentuk(tabel, params.get('select')), arah = req.headers.prefer || '';
    if (req.method === 'GET' || req.method === 'HEAD') {
      const urut = params.get('order')?.split(',').map((o) => `t.${q(o.split('.')[0])}${o.includes('.desc') ? ' DESC NULLS LAST' : ''}`).join(', ');
      const dari = `FROM ${q(tabel)} t${di()}`;
      const jumlah = arah.includes('count=exact') ? `SELECT count(*)::int AS n ${dari}` : null;
      return { sql: `SELECT ${pilih} AS baris ${dari}${urut ? ` ORDER BY ${urut}` : ''} LIMIT ${Math.min(Number(params.get('limit') || 1000), 1000)} OFFSET ${Number(params.get('offset') || 0)}`, nilai, jumlah };
    }
    const isi = teks ? JSON.parse(teks) : null;
    let ubah;
    if (req.method === 'POST') {
      const kunci = [...new Set([isi].flat().flatMap(Object.keys))], kolom = kunci.map(q).join(', '), bentrok = params.get('on_conflict');
      const saat = arah.includes('ignore-duplicates') ? 'NOTHING' : `UPDATE SET ${kunci.map((k) => `${q(k)} = excluded.${q(k)}`).join(', ')}`;
      ubah = `INSERT INTO ${q(tabel)} (${kolom}) SELECT ${kolom} FROM json_populate_recordset(NULL::${q(tabel)}, ${ikat(JSON.stringify([isi].flat()))}::json)${/resolution=/.test(arah) ? ` ON CONFLICT ${bentrok ? `(${bentrok.split(',').map(q).join(', ')})` : ''} DO ${saat}` : ''} RETURNING *`;
    } else if (req.method === 'PATCH') {
      const badan = ikat(JSON.stringify(isi));
      ubah = `UPDATE ${q(tabel)} t SET ${Object.keys(isi).map((k) => `${q(k)} = b.${q(k)}`).join(', ')} FROM json_populate_record(NULL::${q(tabel)}, ${badan}::json) b${di()} RETURNING t.*`;
    } else ubah = `DELETE FROM ${q(tabel)} t${di()} RETURNING t.*`;
    return { sql: `WITH t AS (${ubah}) SELECT ${pilih} AS baris FROM t`, nilai };
  }

  /** Hasilnya `{status, data, jumlah}` seperti jawaban PostgREST */
  return async function jawab(req, jalur, params, teks, publik) {
    try {
      const { sql, nilai, rpc, jumlah } = await jalankan(req, jalur, params, teks);
      const { baris, n } = await db.transaction(async (tx) => {
        await tx.exec(`SET LOCAL ROLE ${publik ? 'anon' : 'service_role'}`);
        return { baris: (await tx.query(sql, nilai)).rows, n: jumlah ? (await tx.query(jumlah, nilai)).rows[0].n : undefined };
      });
      if (rpc) return { status: 200, data: baris[0].hasil === '' ? null : baris[0].hasil };
      const data = baris.map((b) => b.baris);
      if (!(req.headers.accept || '').includes('pgrst.object')) return { status: 200, data, jumlah: n };
      if (data.length === 1) return { status: 200, data: data[0] };
      return { status: 406, data: { code: 'PGRST116', details: `The result contains ${data.length} rows`, message: 'Bukan satu baris' } };
    } catch (e) {
      if (e.code !== '23505') console.error('[mode uji]', req.method, jalur, e.message);
      return { status: e.code === '23505' ? 409 : 400, data: { code: e.code, message: e.message, details: e.detail ?? null, hint: null } };
    }
  };
}
