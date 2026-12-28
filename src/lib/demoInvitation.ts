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
  Hindu: ['Arjuna Wijaya', 'Dewi Saraswati', 'Bapak Surya & Ibu Ratna', 'Bapak Bayu & Ibu Laksmi', 'Pawiwahan', 'Pura Agung'],
  Katolik: ['Yohanes Adi', 'Maria Clara', 'Bapak Petrus & Ibu Anna', 'Bapak Paulus & Ibu Teresia', 'Pemberkatan Nikah', 'Gereja Katedral'],
};

/** Isi contoh untuk memperlihatkan tema di katalog */
export function demoInvitation(product: Product, category: EventCategory): AllInvitationData {
  const isWedding = category === 'wedding';
  const { titleFor } = CATEGORY_INFO[category];
  const custom = isWedding ? WEDDINGS[product.productName] : undefined;
  const nick = (name: string) => name.split(' ')[0];
  const now = new Date();
  const day = toWibInput(new Date(now.getTime() + 60 * 86400000).toISOString()).slice(0, 10);
  const base = { invitationId: DEMO_ID, createdAt: now.toISOString(), updatedAt: now.toISOString() };
  const event = (id: string, type: 'AKAD' | 'RESEPSI' | 'OTHER', from: string, to: string, location: string, eventName?: string) => ({
    ...base, eventId: id, eventType: type, eventName, location, locationDetail: 'Jl. Merdeka No. 123, Jakarta Pusat',
    mapsUrl: 'https://maps.google.com', startTime: fromWibInput(`${day}T${from}`), endTime: fromWibInput(`${day}T${to}`),
  });
  return {
    ...base,
    userId: '', invitationUrl: '', invitationStatus: 'draft', viewCount: 0, isDeleted: false, product,
    eventCategory: category,
    eventTitle: isWedding ? null : titleFor?.('Raka') || TITLES[category],
    invitationDataUser: {
      ...base, dataId: '', isDeleted: false, galleryPhotos: [], loveStory: [],
      groomFullName: custom ? custom[0] : isWedding ? 'Ahmad Fauzan' : titleFor ? 'Raka Pratama' : '',
      groomNickName: custom ? nick(custom[0]) : isWedding ? 'Fauzan' : titleFor ? 'Raka' : '',
      groomParentName: custom ? custom[2] : isWedding || titleFor ? 'Bapak Ahmad & Ibu Siti' : '',
      brideFullName: custom ? custom[1] : isWedding ? 'Nurul Aisyah' : '',
      brideNickName: custom ? nick(custom[1]) : isWedding ? 'Aisyah' : '',
      brideParentName: custom ? custom[3] : isWedding ? 'Bapak Abdullah & Ibu Fatimah' : '',
    },
    invitationEvent: isWedding
      ? [event('1', 'AKAD', '08:00', '10:00', custom ? custom[5] : 'Masjid Agung Al-Falah', custom?.[4]), event('2', 'RESEPSI', '11:00', '14:00', 'Gedung Permata')]
      : [event('1', 'OTHER', '10:00', '13:00', 'Gedung Permata')],
    invitationGift: {
      ...base, giftId: '', address: '', invitationGiftWallet: [],
      invitationGiftBank: category === 'corporate' || category === 'other' ? [] : [{
        ...base, giftId: '', giftBankId: '1', owner: 'GROOM',
        account: [{ bankName: 'BCA', accountNumber: '1234567890', accountName: 'Nama Pemilik' }],
      }],
    },
  };
}
