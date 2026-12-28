export const MESSAGE_TEMPLATES = [
  {
    id: 'formal',
    name: 'Formal & Resmi',
    template: (name: string, groom: string, bride: string, link: string) => 
`Assalamualaikum Wr. Wb.
Kepada Yth. ${name}

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami:

*${groom} & ${bride}*

Informasi lengkap acara dapat dilihat melalui undangan digital berikut:
${link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih.
Wassalamualaikum Wr. Wb.`
  },
  {
    id: 'casual',
    name: 'Santai & Friendly',
    template: (name: string, groom: string, bride: string, link: string) =>
`Halo ${name}! 👋

Kabar gembira nih! Kami ${groom} & ${bride} akan menikah dan kami ingin kamu hadir di momen spesial kami! 💕

Cek info lengkap acaranya di sini ya:
${link}

Ditunggu kehadirannya! 🎉
See you! ✨`
  },
  {
    id: 'elegant',
    name: 'Elegan & Modern',
    template: (name: string, groom: string, bride: string, link: string) =>
`Dear ${name},

We are delighted to invite you to celebrate our wedding:

✨ *${groom} & ${bride}* ✨

Please visit our digital invitation for complete details:
${link}

Your presence and blessing would mean the world to us.

With love,
${groom} & ${bride}`
  },
  {
    id: 'simple',
    name: 'Singkat & Padat',
    template: (name: string, groom: string, bride: string, link: string) =>
`Hi ${name},

Kami ${groom} & ${bride} menikah!

Undangan digital:
${link}

Ditunggu ya! 🙏💕`
  }
];

/** Nomor lokal (08xx) menjadi format internasional untuk wa.me */
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  // Excel membuang angka 0 di depan: 812xxx
  return digits.startsWith('8') ? '62' + digits : digits;
}
