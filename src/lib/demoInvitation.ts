import type { AllInvitationData, Product } from '@/types/interface';
import { CATEGORY_INFO, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { DEMO_ID } from '@/lib/invitation';
import { temaDasar } from '@/theme/varian';

const TITLES: Partial<Record<EventCategory, string>> = {
  gathering: 'Syukuran Rumah Baru', corporate: 'Gathering Akhir Tahun', other: 'Reuni Angkatan 2010',
};

/** Contoh pernikahan per tema: [pria, wanita, orang tua pria, orang tua wanita, upacara, tempat] */
const WEDDINGS: Record<string, [string, string, string, string, string, string]> = {
  Bali: ['Made Aditya', 'Ayu Laksmi', 'Bapak Wayan & Ibu Ketut', 'Bapak Nyoman & Ibu Kadek', 'Pawiwahan', 'Griya Santi'],
  Jawa: ['Bagas Pramudya', 'Sekar Kinanthi', 'Bapak Suryo Hadikusumo & Ibu Retno Wulandari', 'Bapak Harjono & Ibu Sri Lestari', 'Akad Nikah', 'Masjid Agung Mataram'],
  Manga: ['Raka Aditya', 'Naya Kirana', 'Bapak Hendra & Ibu Lestari', 'Bapak Yusuf & Ibu Amalia', 'Akad Nikah', 'Masjid Al-Ikhlas'],
  'Pecel Lele': ['Rizky Maulana', 'Putri Ayu', 'Bapak Slamet & Ibu Yanti', 'Bapak Joko & Ibu Sumiati', 'Akad Nikah', 'Masjid Baiturrahman'],
  Coretan: ['Dimas Prakoso', 'Alya Rahma', 'Bapak Agus & Ibu Wati', 'Bapak Rahmat & Ibu Nia', 'Akad Nikah', 'Masjid Al-Hidayah'],
  Robotika: ['Bima Satria', 'Kirana Putri', 'Bapak Edi & Ibu Sari', 'Bapak Doni & Ibu Lina', 'Akad Nikah', 'Masjid An-Nur'],
  Minang: ['Rafli Chaniago', 'Annisa Koto', 'Bapak Syafril & Ibu Yusnida', 'Bapak Zulkifli & Ibu Ermawati', 'Akad Nikah', 'Masjid Raya Sumbar'],
  Hindu: ['Arjuna Wijaya', 'Dewi Saraswati', 'Bapak Surya & Ibu Ratna', 'Bapak Bayu & Ibu Laksmi', 'Pawiwahan', 'Pura Agung'],
  Katolik: ['Yohanes Adi', 'Maria Clara', 'Bapak Petrus & Ibu Anna', 'Bapak Paulus & Ibu Teresia', 'Pemberkatan Nikah', 'Gereja Katedral'],
};

const DEFAULT_WEDDING: (typeof WEDDINGS)[string] = ['Ahmad Fauzan', 'Nurul Aisyah', 'Bapak Ahmad & Ibu Siti', 'Bapak Abdullah & Ibu Fatimah', 'Akad Nikah', 'Masjid Agung Al-Falah'];

/** Tempat acaranya, kalau berbeda dari biasanya */
const DEFAULT_PLACE: { mosque: string; hall: string; home: string; ceremony?: string } = { mosque: 'Jl. Merdeka No. 123, Jakarta Pusat', hall: 'Gedung Permata', home: 'Jl. Kemuning No. 9, Jakarta Selatan' };
const PLACES: Record<string, typeof DEFAULT_PLACE> = {
  Jawa: { mosque: 'Jl. Melati No. 8, Kotagede, Yogyakarta', hall: 'Pendopo Sekar Jagad', home: 'Jl. Kenanga No. 21, Kotagede, Yogyakarta', ceremony: 'Upacara Panggih' },
  'Pecel Lele': { mosque: 'Jl. Mawar No. 5, Lamongan', hall: 'Halaman Rumah Putri', home: 'Jl. Flamboyan No. 12, Lamongan' },
  Manga: { mosque: 'Jl. Anggrek No. 3, Bandung', hall: 'Studio Cerita', home: 'Jl. Dahlia No. 17, Bandung' },
};
/** Orang di foto contoh berhijab, jadi tidak dipasang di tema agama lain. Temanya memakai bingkai inisial. */
const WITHOUT_PHOTOS = ['Bali', 'Hindu', 'Katolik'];
const PHOTOS = [81, 53, 73, 31, 22, 105].map((n) => `/images/opt/imam${n}.webp`);

const story = (year: number) => [
  { id: '1', title: 'Pertama bertemu', date: `Juni ${year - 5}`, description: 'Dikenalkan teman di acara reuni. Awalnya cuma membahas parkiran, lalu ngobrol sampai tempatnya tutup.' },
  { id: '2', title: 'Mulai serius', date: `Agustus ${year - 2}`, description: 'Kami saling mengenalkan keluarga. Ternyata ibu kami sudah lama satu grup arisan.' },
  { id: '3', title: 'Lamaran', date: `Januari ${year}`, description: 'Cincinnya sempat salah ukuran, tapi jawabannya tetap iya.' },
];

/** Isi contoh untuk memperlihatkan tema di katalog */
export function demoInvitation(product: Product, category: EventCategory, now = new Date()): AllInvitationData {
  const isWedding = category === 'wedding';
  const { titleFor } = CATEGORY_INFO[category];
  const name = product.productName || '';
  const dasar = temaDasar(name);
  const custom = isWedding ? WEDDINGS[dasar] || DEFAULT_WEDDING : undefined;
  const full = isWedding ? PLACES[dasar] || DEFAULT_PLACE : undefined;
  const hasPhotos = isWedding && !WITHOUT_PHOTOS.includes(dasar);
  // Foto pertama berbeda-beda supaya katalog tidak seragam
  const start = [...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 5;
  const nick = (name: string) => name.split(' ')[0];
  const day = toWibInput(new Date(now.getTime() + 60 * 86400000).toISOString()).slice(0, 10);
  const base = { invitationId: DEMO_ID, createdAt: now.toISOString(), updatedAt: now.toISOString() };
  const event = (id: string, type: 'AKAD' | 'RESEPSI' | 'OTHER', from: string, to: string, location: string, eventName?: string, locationDetail = 'Jl. Merdeka No. 123, Jakarta Pusat') => ({
    ...base, eventId: id, eventType: type, eventName, location, locationDetail,
    mapsUrl: 'https://maps.google.com', startTime: fromWibInput(`${day}T${from}`), endTime: fromWibInput(`${day}T${to}`),
  });
  return {
    ...base,
    userId: '', invitationUrl: '', invitationStatus: 'draft', viewCount: 0, isDeleted: false, product,
    eventCategory: category,
    eventTitle: isWedding ? null : titleFor?.('Raka') || TITLES[category],
    invitationDataUser: {
      ...base, dataId: '', isDeleted: false, galleryPhotos: hasPhotos ? [...PHOTOS.slice(start), ...PHOTOS.slice(0, start)] : [], loveStory: isWedding ? story(now.getFullYear()) : [],
      ...(hasPhotos && { groomPhotoUrl: '/images/groom.webp', bridePhotoUrl: '/images/bride.webp' }),
      ...(custom && { groomInstagram: `contoh.${nick(custom[0]).toLowerCase()}`, brideInstagram: `contoh.${nick(custom[1]).toLowerCase()}` }),
      groomFullName: custom ? custom[0] : titleFor ? 'Raka Pratama' : '',
      groomNickName: custom ? (custom === DEFAULT_WEDDING ? 'Fauzan' : nick(custom[0])) : titleFor ? 'Raka' : '',
      groomParentName: custom ? custom[2] : titleFor ? 'Bapak Ahmad & Ibu Siti' : '',
      brideFullName: custom ? custom[1] : '',
      brideNickName: custom ? (custom === DEFAULT_WEDDING ? 'Aisyah' : nick(custom[1])) : '',
      brideParentName: custom ? custom[3] : '',
    },
    invitationEvent: full
      ? [
        event('1', 'AKAD', '08:00', '09:30', custom![5], custom![4], full.mosque),
        ...(full.ceremony ? [event('2', 'OTHER', '10:00', '11:00', full.hall, full.ceremony, full.home)] : []),
        event('3', 'RESEPSI', '11:00', '14:00', full.hall, undefined, full.home),
      ]
      : [event('1', 'OTHER', '10:00', '13:00', 'Gedung Permata')],
    invitationGift: {
      ...base, giftId: '', address: full?.home || '',
      invitationGiftWallet: full ? [{ ...base, giftId: '', giftWalletId: '1', owner: 'BRIDE', address: [{ walletName: 'GoPay', walletNumber: '081234567890', walletHolder: custom![1] }] }] : [],
      invitationGiftBank: category === 'corporate' || category === 'other' ? [] : [{
        ...base, giftId: '', giftBankId: '1', owner: 'GROOM',
        account: [{ bankName: 'BCA', accountNumber: '1234567890', accountName: full ? custom![0] : 'Nama Pemilik' }],
      }],
    },
  };
}
