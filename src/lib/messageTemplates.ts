export const MESSAGE_TEMPLATES = [
  {
    id: 'formal',
    name: 'Formal & Resmi',
    template: (name: string, event: string, link: string) => 
`Assalamualaikum Wr. Wb.
Kepada Yth. ${name}

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk hadir di acara kami:

*${event}*

Informasi lengkap acara dapat dilihat melalui undangan digital berikut:
${link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.

Terima kasih.
Wassalamualaikum Wr. Wb.`
  },
  {
    id: 'casual',
    name: 'Santai & Friendly',
    template: (name: string, event: string, link: string) =>
`Halo ${name}! 👋

Kami mengundang kamu ke acara *${event}*. Semoga kamu bisa datang! 🎉

Cek info lengkap acaranya di sini ya:
${link}

Sampai ketemu di sana! ✨`
  },
  {
    id: 'elegant',
    name: 'Elegan & Modern',
    template: (name: string, event: string, link: string) =>
`Dear ${name},

We are delighted to invite you to our event:

✨ *${event}* ✨

Please visit our digital invitation for complete details:
${link}

We would love to see you there.`
  },
  {
    id: 'simple',
    name: 'Singkat & Padat',
    template: (name: string, event: string, link: string) =>
`Hi ${name},

Kamu diundang ke acara *${event}*.

Undangan digital:
${link}

Ditunggu ya! 🙏`
  }
];

/** Nomor lokal (08xx) menjadi format internasional untuk wa.me */
export function toWhatsAppNumber(phone: string) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  // Excel membuang angka 0 di depan: 812xxx
  return digits.startsWith('8') ? '62' + digits : digits;
}
