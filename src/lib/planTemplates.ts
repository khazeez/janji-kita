import { eventName } from '@/lib/invitation';
import { toWibInput } from '@/lib/eventTime';
import type { EventCategory } from '@/lib/eventCategory';
import type { InvitationEvent } from '@/types/interface';
import type { PlanInput, PlanKind } from '@/types/plan';

interface Template {
  /** [berapa hari sebelum acara, tugas] */
  tasks: [number, string][];
  /** [jenis vendor, kata kunci pencarian]; jenisnya sekaligus jadi pos budget */
  vendors: [string, string][];
  /** [berapa menit dari mulai acara, kegiatan]; acaranya sendiri diambil dari undangan */
  rundown: [number, string][];
}

const TEMPLATES: Record<EventCategory, Template> = {
  wedding: {
    tasks: [
      [180, 'Sepakati anggaran bersama keluarga'],
      [175, 'Tentukan mau pakai WO atau urus sendiri'],
      [170, 'Pilih gedung atau lokasi'],
      [150, 'Pilih katering dan ikut tes rasa'],
      [140, 'Pesan fotografer dan videografer'],
      [120, 'Pilih perias dan busana'],
      [100, 'Kumpulkan daftar tamu dari kedua keluarga'],
      [90, 'Siapkan berkas nikah: KTP, KK, akta, dan pas foto'],
      [75, 'Siapkan cincin, mahar, atau seserahan'],
      [60, 'Daftarkan pernikahan ke KUA atau Catatan Sipil'],
      [45, 'Lengkapi undangan, lalu minta keluarga mengecek namanya'],
      [30, 'Kirim undangan ke semua tamu'],
      [21, 'Coba busana untuk terakhir kali'],
      [14, 'Colek tamu yang belum menjawab'],
      [10, 'Kabari katering jumlah porsinya'],
      [7, 'Kumpul terakhir dengan panitia dan vendor'],
      [3, 'Lunasi vendor'],
      [2, 'Kirim link check-in ke penerima tamu'],
      [1, 'Tidur yang cukup. Ini juga tugas.'],
    ],
    vendors: [
      ['Wedding organizer', 'wedding organizer'],
      ['Gedung atau lokasi', 'gedung pernikahan'],
      ['Katering', 'katering pernikahan'],
      ['Dekorasi', 'dekorasi pernikahan'],
      ['Rias dan busana', 'MUA rias pengantin'],
      ['Foto dan video', 'fotografer pernikahan'],
      ['Hiburan dan MC', 'MC dan musik pernikahan'],
      ['Cincin dan mahar', 'toko cincin kawin'],
      ['Suvenir', 'suvenir pernikahan'],
    ],
    rundown: [[-180, 'Rias dan persiapan busana'], [-60, 'Penerima tamu dan vendor siap di tempat'], [-30, 'Keluarga berkumpul'], [60, 'Foto keluarga']],
  },
  birthday: {
    tasks: [
      [45, 'Tentukan tema dan jumlah tamu'], [40, 'Pilih tempat'], [30, 'Pesan makanan'], [21, 'Lengkapi dan kirim undangan'],
      [14, 'Pesan kue'], [10, 'Beli dekorasi dan bingkisan'], [5, 'Colek tamu yang belum menjawab'], [3, 'Pastikan jumlah makanan'], [1, 'Pasang dekorasi'],
    ],
    vendors: [
      ['Event organizer', 'event organizer ulang tahun'],
      ['Tempat', 'tempat acara ulang tahun'],
      ['Makanan dan minuman', 'katering ulang tahun'],
      ['Kue', 'toko kue ulang tahun'],
      ['Dekorasi', 'dekorasi ulang tahun'],
      ['Hiburan', 'badut dan MC ulang tahun'],
      ['Foto dan video', 'fotografer ulang tahun'],
      ['Bingkisan', 'bingkisan ulang tahun'],
    ],
    rundown: [[-90, 'Tempat dan dekorasi siap'], [-15, 'Tamu mulai datang'], [30, 'Permainan'], [60, 'Tiup lilin dan potong kue'], [75, 'Makan bersama'], [120, 'Bagikan bingkisan']],
  },
  circumcision: {
    tasks: [
      [60, 'Pilih dokter atau klinik khitan'], [45, 'Pilih tempat syukuran'], [40, 'Pesan katering'], [30, 'Pesan tenda dan kursi'],
      [25, 'Siapkan baju si kecil'], [21, 'Lengkapi dan kirim undangan'], [14, 'Hubungi ustaz atau pengisi acara'],
      [7, 'Colek tamu yang belum menjawab'], [5, 'Kabari katering jumlah porsinya'], [1, 'Temani si kecil supaya tenang'],
    ],
    vendors: [
      ['Dokter atau klinik', 'klinik khitan'],
      ['Katering', 'katering syukuran'],
      ['Tenda dan kursi', 'sewa tenda dan kursi'],
      ['Dekorasi', 'dekorasi khitanan'],
      ['Pengisi acara', 'hiburan acara khitanan'],
      ['Foto dan video', 'fotografer acara'],
      ['Bingkisan', 'bingkisan syukuran'],
    ],
    rundown: [[-90, 'Tenda dan konsumsi siap'], [-15, 'Tamu mulai datang'], [15, 'Pembacaan doa'], [45, 'Makan bersama'], [90, 'Foto keluarga']],
  },
  gathering: {
    tasks: [
      [30, 'Tentukan jumlah tamu'], [25, 'Hubungi pengisi acara'], [21, 'Pesan makanan'], [14, 'Lengkapi dan kirim undangan'],
      [10, 'Siapkan tikar, kursi, dan pengeras suara'], [5, 'Colek tamu yang belum menjawab'], [3, 'Pastikan jumlah makanan'], [1, 'Bersihkan dan tata tempat'],
    ],
    vendors: [
      ['Makanan dan minuman', 'katering syukuran'],
      ['Tenda dan kursi', 'sewa tenda dan kursi'],
      ['Pengisi acara', 'penceramah'],
      ['Perlengkapan', 'sewa sound system'],
      ['Bingkisan', 'bingkisan syukuran'],
    ],
    rundown: [[-60, 'Tempat dan konsumsi siap'], [-15, 'Tamu mulai datang'], [15, 'Sambutan tuan rumah'], [30, 'Doa bersama'], [60, 'Makan bersama']],
  },
  corporate: {
    tasks: [
      [60, 'Sepakati tujuan acara dan anggaran'], [55, 'Pilih tempat'], [45, 'Pastikan pembicara dan MC'], [35, 'Pesan konsumsi'],
      [30, 'Lengkapi dan kirim undangan'], [21, 'Siapkan materi dan spanduk'], [14, 'Cek proyektor, suara, dan internet'],
      [7, 'Colek peserta yang belum menjawab'], [5, 'Pastikan jumlah konsumsi'], [2, 'Bagi tugas panitia'], [1, 'Gladi bersih'],
    ],
    vendors: [
      ['Event organizer', 'event organizer perusahaan'],
      ['Tempat', 'tempat acara kantor'],
      ['Konsumsi', 'katering kantor'],
      ['Pembicara dan MC', 'MC profesional'],
      ['Peralatan', 'sewa sound system dan proyektor'],
      ['Materi cetak', 'percetakan spanduk'],
      ['Dokumentasi', 'fotografer acara kantor'],
      ['Suvenir', 'suvenir perusahaan'],
    ],
    rundown: [[-120, 'Panitia dan peralatan siap'], [-30, 'Registrasi peserta'], [10, 'Sambutan'], [30, 'Acara utama'], [120, 'Istirahat dan makan'], [180, 'Foto bersama dan penutup']],
  },
  other: {
    tasks: [
      [30, 'Tentukan tempat dan jumlah tamu'], [21, 'Pesan makanan'], [14, 'Lengkapi dan kirim undangan'], [7, 'Bagi tugas panitia'],
      [5, 'Colek tamu yang belum menjawab'], [3, 'Pastikan jumlah makanan'], [1, 'Siapkan tempat'],
    ],
    vendors: [
      ['Event organizer', 'event organizer'],
      ['Tempat', 'tempat acara'],
      ['Makanan dan minuman', 'katering'],
      ['Dekorasi', 'dekorasi acara'],
      ['Perlengkapan', 'sewa sound system'],
      ['Foto dan video', 'fotografer acara'],
    ],
    rundown: [[-60, 'Tempat siap'], [-15, 'Tamu mulai datang'], [15, 'Sambutan'], [45, 'Makan bersama'], [90, 'Foto bersama']],
  },
};

export const vendorTypes = (category: EventCategory) => TEMPLATES[category].vendors;

const DAY = 86400000;
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY;

/** Hari ini (WIB), "2026-05-01" */
export const today = () => toWibInput(new Date().toISOString()).slice(0, 10);
export const addDays = (date: string, days: number) => new Date((dayNumber(date) + days) * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => dayNumber(to) - dayNumber(from);

/** Acara yang tanggalnya sudah diisi, urut dari yang paling awal */
export const datedEvents = (events: InvitationEvent[] | undefined) =>
  (events || [])
    .filter((e) => e.startTime && !Number.isNaN(Date.parse(e.startTime)))
    .sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));

/** Isi awal planner, disesuaikan dengan jenis dan tanggal acara */
export function buildTemplate(kind: PlanKind, category: EventCategory, allEvents: InvitationEvent[] | undefined): PlanInput[] {
  const template = TEMPLATES[category];
  const events = datedEvents(allEvents);
  if (kind === 'BUDGET') return [...template.vendors.map(([title]) => ({ title })), { title: 'Biaya tak terduga' }];

  if (kind === 'RUNDOWN') {
    if (!events.length) return template.rundown.map(([, title]) => ({ title }));
    const start = Date.parse(events[0].startTime);
    return [
      ...template.rundown.map(([minutes, title]) => ({ title, at: start + minutes * 60000 })),
      ...events.map((e) => ({ title: e.eventName?.trim() || e.eventType !== 'OTHER' ? eventName(e) : 'Acara dimulai', at: Date.parse(e.startTime) })),
    ]
      .sort((a, b) => a.at - b.at)
      .map(({ title, at }) => {
        const [dueDate, startTime] = toWibInput(new Date(at).toISOString()).split('T');
        return { title, dueDate, startTime };
      });
  }

  const now = today();
  const eventDate = events.length ? toWibInput(events[0].startTime).slice(0, 10) : '';
  const daysLeft = eventDate ? daysBetween(now, eventDate) : -1;
  if (daysLeft < 0) return template.tasks.map(([, title]) => ({ title }));

  // Waktunya sudah mepet: tugas yang seharusnya sudah lewat dibagi rata mulai hari ini, bukan langsung terlambat semua
  const late = template.tasks.filter(([days]) => days > daysLeft).length;
  const catchUp = Math.min(14, Math.floor(daysLeft / 2));
  let previous = now;
  return template.tasks.map(([days, title], i) => {
    const ideal = days > daysLeft ? addDays(now, Math.floor((i * catchUp) / late)) : addDays(eventDate, -days);
    // Urutannya dijaga: undangan tidak mungkin dikirim sebelum dilengkapi
    if (ideal > previous) previous = ideal;
    return { title, dueDate: previous };
  });
}
