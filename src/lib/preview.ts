import { createHash } from 'node:crypto';
import { formatEventDate } from '@/lib/eventTime';
import { getInvitationView } from '@/lib/invitation';
import type { AllInvitationData } from '@/types/interface';

/** Isi kartu yang muncul saat link undangan dibagikan */
export function previewContent(data: AllInvitationData) {
  const view = getInvitationView(data);
  const event = view.events[0];
  return {
    label: view.isWedding ? 'Undangan pernikahan' : 'Undangan',
    title: view.title,
    date: event ? formatEventDate(event.startTime) : '',
    photo: view.photos[0] || '',
    theme: (data.product?.productName || '').toLowerCase().replace(/ /g, '-'),
  };
}

/** Berganti hanya kalau isi kartunya berganti, supaya WhatsApp mengambil gambar yang baru */
export const previewVersion = (data: AllInvitationData) =>
  createHash('sha1').update(JSON.stringify(previewContent(data))).digest('hex').slice(0, 10);
