export const EVENT_CATEGORIES = ['wedding', 'birthday', 'circumcision', 'gathering', 'corporate', 'other'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

interface CategoryInfo {
  label: string;
  hint: string;
  /** Kalau diisi, pengguna cukup mengetik nama orang dan nama acaranya dibuat dari sini */
  titleFor?: (name: string) => string;
  nameLabel: string;
  namePlaceholder: string;
  /** Sebutan untuk orang di undangan, dipakai di editor dan tema */
  personLabel: string;
  /** Salam pembuka di undangan */
  salam: boolean;
  /** Latar tema saat belum ada foto */
  background: string;
}

export const CATEGORY_INFO: Record<EventCategory, CategoryInfo> = {
  wedding: {
    label: 'Pernikahan', hint: 'Akad, resepsi, atau pemberkatan',
    nameLabel: 'Nama panggilan mempelai pria', namePlaceholder: 'Budi', personLabel: 'Mempelai', salam: true,
    background: 'radial-gradient(circle at 30% 20%, #7c4a5c, #2b1a24 70%)',
  },
  birthday: {
    label: 'Ulang tahun', hint: 'Anak, sweet seventeen, atau dewasa', titleFor: (name) => `Ulang Tahun ${name}`,
    nameLabel: 'Nama yang berulang tahun', namePlaceholder: 'Raka', personLabel: 'Yang berulang tahun', salam: false,
    background: 'radial-gradient(circle at 30% 20%, #b4532a, #3a1a2e 70%)',
  },
  circumcision: {
    label: 'Khitanan', hint: 'Tasyakuran khitan', titleFor: (name) => `Khitanan ${name}`,
    nameLabel: 'Nama anak', namePlaceholder: 'Raka', personLabel: 'Yang dikhitan', salam: true,
    background: 'radial-gradient(circle at 30% 20%, #1f6b5a, #0f2a2b 70%)',
  },
  gathering: {
    label: 'Syukuran', hint: 'Aqiqah, rumah baru, atau pengajian',
    nameLabel: 'Nama acara', namePlaceholder: 'Syukuran Rumah Baru', personLabel: 'Tuan rumah', salam: true,
    background: 'radial-gradient(circle at 30% 20%, #6b6a2c, #24260f 70%)',
  },
  corporate: {
    label: 'Acara kantor', hint: 'Seminar, peluncuran, atau gathering',
    nameLabel: 'Nama acara', namePlaceholder: 'Gathering Akhir Tahun', personLabel: 'Penyelenggara', salam: false,
    background: 'radial-gradient(circle at 30% 20%, #2f5487, #111c33 70%)',
  },
  other: {
    label: 'Lainnya', hint: 'Reuni, arisan, wisuda, dan lain-lain',
    nameLabel: 'Nama acara', namePlaceholder: 'Reuni Angkatan 2010', personLabel: 'Penyelenggara', salam: false,
    background: 'radial-gradient(circle at 30% 20%, #5b4a8a, #1c1733 70%)',
  },
};

export function toCategory(value: unknown): EventCategory {
  return EVENT_CATEGORIES.includes(value as EventCategory) ? (value as EventCategory) : 'wedding';
}
