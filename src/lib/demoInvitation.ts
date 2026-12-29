import type { AllInvitationData, Product } from '@/types/interface';
import { CATEGORY_INFO, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { DEMO_ID } from '@/lib/invitation';

const TITLES: Partial<Record<EventCategory, string>> = {
  gathering: 'Syukuran Rumah Baru', corporate: 'Gathering Akhir Tahun', other: 'Reuni Angkatan 2010',
};

/** Contoh pernikahan untuk tema agama dan adat: [pria, wanita, orang tua pria, orang tua wanita, upacara, tempat] */
const WEDDINGS: Record<string, [string, string, string, string, string, string]> = {
  Bali: ['Made Aditya', 'Ayu Laksmi', 'Bapak Wayan & Ibu Ketut', 'Bapak Nyoman & Ibu Kadek', 'Pawiwahan', 'Griya Santi'],
  Jawa: ['Bagas Pramudya', 'Sekar Kinanthi', 'Bapak Suryo Hadikusumo & Ibu Retno Wulandari', 'Bapak Harjono & Ibu Sri Lestari', 'Akad Nikah', 'Masjid Agung Mataram'],
  Manga: ['Raka Aditya', 'Naya Kirana', 'Bapak Hendra & Ibu Lestari', 'Bapak Yusuf & Ibu Amalia', 'Akad Nikah', 'Masjid Al-Ikhlas'],
  'Pecel Lele': ['Rizky Maulana', 'Putri Ayu', 'Bapak Slamet & Ibu Yanti', 'Bapak Joko & Ibu Sumiati', 'Akad Nikah', 'Masjid Baiturrahman'],
  Hindu: ['Arjuna Wijaya', 'Dewi Saraswati', 'Bapak Surya & Ibu Ratna', 'Bapak Bayu & Ibu Laksmi', 'Pawiwahan', 'Pura Agung'],
  Katolik: ['Yohanes Adi', 'Maria Clara', 'Bapak Petrus & Ibu Anna', 'Bapak Paulus & Ibu Teresia', 'Pemberkatan Nikah', 'Gereja Katedral'],
};

/** Tema yang contohnya diisi selengkap undangan sungguhan */
const FULL: Record<string, { mosque: string; hall: string; home: string; ceremony?: string }> = {
  Jawa: { mosque: 'Jl. Melati No. 8, Kotagede, Yogyakarta', hall: 'Pendopo Sekar Jagad', home: 'Jl. Kenanga No. 21, Kotagede, Yogyakarta', ceremony: 'Upacara Panggih' },
  'Pecel Lele': { mosque: 'Jl. Mawar No. 5, Lamongan', hall: 'Halaman Rumah Putri', home: 'Jl. Flamboyan No. 12, Lamongan' },
  Manga: { mosque: 'Jl. Anggrek No. 3, Bandung', hall: 'Studio Cerita', home: 'Jl. Dahlia No. 17, Bandung' },
};
const PHOTOS = [81, 53, 73, 31, 22, 105].map((n) => `/images/opt/imam${n}.webp`);

/** Isi contoh untuk memperlihatkan tema di katalog */
export function demoInvitation(product: Product, category: EventCategory): AllInvitationData {
  const isWedding = category === 'wedding';
  const { titleFor } = CATEGORY_INFO[category];
  const custom = isWedding ? WEDDINGS[product.productName] : undefined;
  const full = isWedding ? FULL[product.productName] : undefined;
  const nick = (name: string) => name.split(' ')[0];
  const now = new Date();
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
      ...base, dataId: '', isDeleted: false, galleryPhotos: full ? PHOTOS : [], loveStory: [],
      ...(full && { groomPhotoUrl: '/images/groom.webp', bridePhotoUrl: '/images/bride.webp', groomInstagram: `contoh.${nick(custom![0]).toLowerCase()}`, brideInstagram: `contoh.${nick(custom![1]).toLowerCase()}` }),
      groomFullName: custom ? custom[0] : isWedding ? 'Ahmad Fauzan' : titleFor ? 'Raka Pratama' : '',
      groomNickName: custom ? nick(custom[0]) : isWedding ? 'Fauzan' : titleFor ? 'Raka' : '',
      groomParentName: custom ? custom[2] : isWedding || titleFor ? 'Bapak Ahmad & Ibu Siti' : '',
      brideFullName: custom ? custom[1] : isWedding ? 'Nurul Aisyah' : '',
      brideNickName: custom ? nick(custom[1]) : isWedding ? 'Aisyah' : '',
      brideParentName: custom ? custom[3] : isWedding ? 'Bapak Abdullah & Ibu Fatimah' : '',
    },
    invitationEvent: full
      ? [
        event('1', 'AKAD', '08:00', '09:30', custom![5], custom![4], full.mosque),
        ...(full.ceremony ? [event('2', 'OTHER', '10:00', '11:00', full.hall, full.ceremony, full.home)] : []),
        event('3', 'RESEPSI', '11:00', '14:00', full.hall, undefined, full.home),
      ]
      : isWedding
      ? [event('1', 'AKAD', '08:00', '10:00', custom ? custom[5] : 'Masjid Agung Al-Falah', custom?.[4]), event('2', 'RESEPSI', '11:00', '14:00', 'Gedung Permata')]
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
