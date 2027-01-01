import { redirect } from 'next/navigation';

// Sekarang mengirim dilakukan dari daftar tamu
export default function SendInvitation() {
  redirect('/dashboard/guests?kirim');
}
