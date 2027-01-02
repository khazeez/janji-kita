import type { EventCategory } from './eventCategory';
import { KEBIJAKAN } from './kebijakan';

/** Harganya tertulis di halaman tiap template, jadi tidak ditulis ulang di sini */
export const HARGA_TEMPLATE = `Template dibeli satu per satu, sekali bayar, lalu jadi milikmu. Harganya tertulis di halaman tiap template. Menerbitkan undangan memakai satu kredit, dan akun baru mendapat ${KEBIJAKAN.kreditGratis} kredit gratis.`;

export interface EventPage {
  slug: string;
  category: EventCategory;
  /** Teks link di footer */
  label: string;
  title: string;
  description: string;
  heading: [plain: string, marked: string];
  intro: string;
  story: { title: string; text: string }[];
  /** Tema yang cocok, sesuai nama di katalog */
  themes: string[];
  questions: { question: string; answer: string }[];
  /** Tema untuk tombol contoh */
  example?: string;
  /** Contoh kalimat undangan yang bisa disalin */
  words?: { title: string; text: string }[];
}

/** Halaman per jenis acara di /undangan/<slug> */
export const EVENT_PAGES: EventPage[] = [
  {
    slug: 'pernikahan',
    category: 'wedding',
    label: 'Undangan pernikahan',
    title: 'Undangan Pernikahan Digital, Ada Tema Adat | JanjiKita',
    description: 'Bikin undangan pernikahan digital dengan tema adat, islami, sampai minimalis. Tamu konfirmasi hadir dari HP, kado dan peta sudah di dalamnya.',
    heading: ['Undangan pernikahan digital,', 'tanpa drama percetakan'],
    intro: 'Salah cetak nama bapak mertua? Di sini tinggal ketik ulang. Akad dan resepsi beda gedung juga aman, dua-duanya punya jam dan peta sendiri.',
    story: [
      { title: 'Akad pagi, resepsi malam', text: 'Tulis semua acaranya dalam satu undangan. Tiap acara punya jam, alamat, dan tombol peta sendiri, jadi Tante nggak nyasar ke gedung yang salah.' },
      { title: 'Katering tanya jumlah porsi', text: 'Tamu menjawab datang atau nggak, dan berapa orang, langsung di undangannya. Kamu tinggal lihat totalnya.' },
      { title: 'Yang jauh tetap bisa kasih kado', text: 'Cantumkan rekening, e-wallet, atau alamat rumah. Nggak perlu lagi jawab “transfer ke mana?” satu per satu.' },
    ],
    themes: ['Jawa', 'Minang', 'Bali', 'Islami', 'Katolik', 'Beludru', 'Gulungan', 'Manga'],
    questions: [
      { question: 'Akad dan resepsinya beda hari, bisa?', answer: 'Bisa. Tiap acara punya tanggal, jam, dan lokasi sendiri di undangan yang sama.' },
      { question: 'Bisa pakai nama tiap tamu?', answer: 'Bisa. Tulis atau unggah daftar tamunya dari Excel, lalu tiap orang dapat link undangan dengan namanya sendiri.' },
      { question: 'Belum punya foto prewedding, bagaimana?', answer: 'Santai, fotonya bisa menyusul. Bagian yang belum diisi nggak akan tampil di undangan.' },
      { question: 'Berapa harganya?', answer: HARGA_TEMPLATE },
    ],
  },
  {
    slug: 'ulang-tahun',
    category: 'birthday',
    label: 'Undangan ulang tahun',
    title: 'Undangan Ulang Tahun Digital untuk Anak & Dewasa | JanjiKita',
    description: 'Undangan ulang tahun digital yang seru: ada yang harus dimainkan dulu seperti gim. Isi nama dan tanggalnya, sebar lewat WhatsApp, lalu lihat siapa yang datang.',
    heading: ['Undangan ulang tahun digital', 'yang bikin tamunya ikut main'],
    intro: 'Ada tema yang baru terbuka setelah tamunya mengumpulkan bintang. Anak-anak pasti minta main lagi, orang tuanya jadi ingat tanggalnya.',
    story: [
      { title: 'Kue dan bingkisan, pas jumlahnya', text: 'Orang tua teman sekelas menjawab di undangan, lengkap dengan jumlah yang ikut. Bingkisannya nggak kurang, nggak sisa sekardus.' },
      { title: 'Sebar di grup kelas, selesai', text: 'Satu link cukup untuk grup WhatsApp. Mau lebih personal, tiap teman bisa dapat undangan dengan namanya sendiri.' },
      { title: 'Bukan cuma buat anak-anak', text: 'Sweet seventeen, ulang tahun ke-40, sampai ulang tahun Eyang. Tinggal pilih tema yang cocok dengan orangnya.' },
    ],
    themes: ['Petualangan', 'Coretan', 'Robotika', 'Pahlawan', 'Poster', 'Aurora', 'Samudra', 'Shinobi'],
    questions: [
      { question: 'Tamunya harus pasang aplikasi buat main?', answer: 'Nggak perlu. Semuanya jalan di browser HP, tinggal ketuk link-nya. Yang nggak mau main bisa langsung lihat undangannya.' },
      { question: 'Bisa pasang foto yang ulang tahun?', answer: 'Bisa. Ada tempat untuk foto orangnya dan galeri foto, semuanya boleh dikosongkan dulu.' },
      { question: 'Acaranya minggu depan, masih sempat?', answer: 'Masih. Isi nama, tanggal, dan tempat, undangannya langsung jadi dan bisa disebar begitu diaktifkan.' },
    ],
  },
  {
    slug: 'khitanan',
    category: 'circumcision',
    label: 'Undangan khitanan',
    title: 'Undangan Khitanan Digital, Siap Kirim WhatsApp | JanjiKita',
    description: 'Undangan khitanan digital untuk tasyakuran si kecil. Lengkap dengan salam pembuka, peta rumah, dan konfirmasi hadir supaya nasi boksnya pas.',
    heading: ['Undangan khitanan digital,', 'biar Ayah fokus ke si kecil'],
    intro: 'Si kecil sudah cukup deg-degan. Undangannya nggak usah ikut bikin pusing: isi nama anak, tanggal, dan alamat rumah, lalu kirim ke keluarga dan tetangga.',
    story: [
      { title: 'Salamnya sudah ada', text: 'Undangan khitanan dibuka dengan salam dan kalimat yang sopan untuk keluarga besar.' },
      { title: 'Rumahnya masuk gang?', text: 'Tempel link Google Maps, tamu tinggal ketuk. Nggak ada lagi yang berhenti di depan gang sambil menelepon.' },
      { title: 'Nasi boks yang pas', text: 'Keluarga menjawab datang berapa orang. Kamu pesan sesuai jumlahnya, dengan sedikit lebih buat jaga-jaga.' },
    ],
    themes: ['Islami', 'Pahlawan', 'Petualangan', 'Robotika', 'Samudra', 'Jawa', 'Coretan', 'Gulungan'],
    questions: [
      { question: 'Kakek dan Nenek bisa membukanya?', answer: 'Bisa, asal ada HP dengan internet. Link-nya tinggal diketuk dari WhatsApp, tanpa pasang aplikasi atau bikin akun.' },
      { question: 'Bisa mencantumkan nama orang tua?', answer: 'Bisa. Nama anak dan nama orang tuanya tampil di undangan.' },
      { question: 'Tetangga yang nggak ada di daftar tetap bisa dicatat?', answer: 'Bisa. Di hari acara, tamu tambahan tinggal ditulis langsung di halaman check-in.' },
    ],
  },
  {
    slug: 'syukuran',
    category: 'gathering',
    label: 'Undangan syukuran',
    title: 'Undangan Syukuran, Aqiqah & Pengajian Digital | JanjiKita',
    description: 'Undangan digital untuk syukuran rumah baru, aqiqah, dan pengajian. Tulis nama acaranya, tempel peta rumah, lalu kirim ke keluarga dan tetangga.',
    heading: ['Undangan syukuran digital', 'yang hangat, nggak ribet'],
    intro: 'Rumah baru, aqiqah, atau pengajian bulanan. Nama acaranya kamu tulis sendiri, jadi undangannya nggak terasa seperti undangan orang lain.',
    story: [
      { title: 'Alamat baru, belum ada yang tahu', text: 'Tempel link Google Maps di undangan. Tamu pertama yang datang ke rumah barumu nggak perlu keliling komplek dulu.' },
      { title: 'Lesehan cukup buat berapa orang?', text: 'Lihat jawaban tamu sebelum menggelar tikar. Yang belum menjawab juga kelihatan, tinggal diingatkan.' },
      { title: 'Rencananya ikut rapi', text: 'Ada planner untuk mencatat tugas, vendor, dan biaya. Ustaz, katering, sampai sewa kursi ada di satu tempat.' },
    ],
    themes: ['Islami', 'Aurora', 'Jawa', 'Origami', 'Monokrom', 'Gulungan', 'Minang', 'Coretan'],
    questions: [
      { question: 'Bisa untuk aqiqah?', answer: 'Bisa. Pilih jenis acara Syukuran, lalu tulis nama acaranya, misalnya “Aqiqah Raka”.' },
      { question: 'Acaranya cuma keluarga dekat, perlu daftar tamu?', answer: 'Nggak wajib. Kamu bisa menyebar satu link saja di grup keluarga.' },
      { question: 'Kapan harus bayar?', answer: `Menyusun undangan gratis. Menerbitkannya memakai satu kredit, dan akun baru mendapat ${KEBIJAKAN.kreditGratis} kredit gratis. Template berbayar dibeli sekali.` },
    ],
  },
  {
    slug: 'acara-kantor',
    category: 'corporate',
    label: 'Undangan acara kantor',
    title: 'Undangan Acara Kantor & Seminar Digital + Check-in QR | JanjiKita',
    description: 'Undangan digital untuk seminar, peluncuran produk, dan gathering kantor. Peserta konfirmasi hadir, check-in pakai QR, dan rekapnya diunduh sebagai Excel.',
    heading: ['Undangan acara kantor digital,', 'lengkap sampai absensinya'],
    intro: 'Seminar, peluncuran produk, atau gathering akhir tahun. Undangannya rapi, pesertanya terdata, dan besoknya kamu punya laporan kalau atasan bertanya.',
    story: [
      { title: 'Daftar peserta dari Excel', text: 'Unggah daftar yang sudah ada dari HR atau tim sales. Tiap peserta dapat link dan QR dengan namanya sendiri. Check-in QR tersedia untuk undangan dari kredit berbayar.' },
      { title: 'Meja registrasi tanpa antre', text: 'Panitia memindai QR pakai HP, bisa beberapa HP sekaligus. QR yang sudah dipakai langsung ketahuan.' },
      { title: 'Laporannya sudah jadi', text: 'Selesai acara, unduh rekapnya sebagai Excel: siapa yang datang, jam berapa, dan berapa orang.' },
    ],
    themes: ['Poster', 'Manga', 'Kinetik', 'Monokrom', 'Aurora', 'Robotika', 'Origami', 'Beludru'],
    questions: [
      { question: 'Panitianya harus punya akun?', answer: 'Nggak perlu. Kirim satu link check-in ke panitia, mereka langsung bisa memindai. Link-nya bisa kamu ganti kapan saja.' },
      { question: 'Bisa mencatat peserta yang datang tanpa mendaftar?', answer: 'Bisa. Tulis namanya di halaman check-in, nanti ikut masuk ke rekap.' },
      { question: 'Kalau internet di gedung putus?', answer: 'Peserta yang ada di daftar tetap bisa check-in. Catatannya disimpan di HP dan terkirim begitu sinyal balik, asal halamannya sudah dibuka sebelumnya.' },
    ],
  },
];
