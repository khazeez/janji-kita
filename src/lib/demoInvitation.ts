import type { AllInvitationData, Product } from '@/types/interface';
import { CATEGORY_INFO, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { DEMO_ID } from '@/lib/invitation';

const TITLES: Partial<Record<EventCategory, string>> = {
  gathering: 'Syukuran Rumah Baru', corporate: 'Gathering Akhir Tahun', other: 'Reuni Angkatan 2010',
};

/** Isi contoh untuk memperlihatkan tema di katalog */
export function demoInvitation(product: Product, category: EventCategory): AllInvitationData {
  const isWedding = category === 'wedding';
  const { titleFor } = CATEGORY_INFO[category];
  const now = new Date();
  const day = toWibInput(new Date(now.getTime() + 60 * 86400000).toISOString()).slice(0, 10);
  const base = { invitationId: DEMO_ID, createdAt: now.toISOString(), updatedAt: now.toISOString() };
  const event = (id: string, type: 'AKAD' | 'RESEPSI' | 'OTHER', from: string, to: string, location: string) => ({
    ...base, eventId: id, eventType: type, location, locationDetail: 'Jl. Merdeka No. 123, Jakarta Pusat',
    mapsUrl: 'https://maps.google.com', startTime: fromWibInput(`${day}T${from}`), endTime: fromWibInput(`${day}T${to}`),
  });
  return {
    ...base,
    userId: '', invitationUrl: '', invitationStatus: 'draft', viewCount: 0, isDeleted: false, product,
    eventCategory: category,
    eventTitle: isWedding ? null : titleFor?.('Raka') || TITLES[category],
    invitationDataUser: {
      ...base, dataId: '', isDeleted: false, galleryPhotos: [], loveStory: [],
      groomFullName: isWedding ? 'Ahmad Fauzan' : titleFor ? 'Raka Pratama' : '',
      groomNickName: isWedding ? 'Fauzan' : titleFor ? 'Raka' : '',
      groomParentName: isWedding || titleFor ? 'Bapak Ahmad & Ibu Siti' : '',
      brideFullName: isWedding ? 'Nurul Aisyah' : '',
      brideNickName: isWedding ? 'Aisyah' : '',
      brideParentName: isWedding ? 'Bapak Abdullah & Ibu Fatimah' : '',
    },
    invitationEvent: isWedding
      ? [event('1', 'AKAD', '08:00', '10:00', 'Masjid Agung Al-Falah'), event('2', 'RESEPSI', '11:00', '14:00', 'Gedung Permata')]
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
