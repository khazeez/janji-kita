// Hanya untuk server. Isi undangan (nama, alamat, rekening) tidak bisa dibaca dengan kunci publik,
// supaya tidak ada yang bisa mengambil data semua undangan sekaligus.
import { getAdminClient } from '@/lib/supabase/admin';
import { transformDataInvitationResponse } from '@/lib/utils';

/** Select string bersama untuk query invitation detail (digunakan oleh getDataInvitationUserBySlug dan getDataInvitationUserById) */
const INVITATION_DETAIL_SELECT = `
  INVITATION_ID,
  USER_ID,
  PRODUCT_ID,
  INVITATION_URL,
  PROJECT_NAME,
  EVENT_CATEGORY,
  EVENT_TITLE,
  INVITATION_STATUS,
  PUBLISHED_AT,
  EXPIRED_AT,
  PACKAGE_TIER,
  VIEW_COUNT,
  IS_DELETED,
  CREATED_AT,
  UPDATED_AT,
  DELETED_AT,
  PRODUCT!INVITATION_PRODUCT_ID_fkey(
    PRODUCT_ID,
    PRODUCT_NAME,
    COVER_IMAGE,
    SEGMENTATION,
    TIER,
    BASE_PRICE_NO_PHOTO,
    BASE_PRICE_WITH_PHOTO,
    PROMO_PRICE_NO_PHOTO,
    PROMO_PRICE_WITH_PHOTO,
    FEATURES,
    IS_PROMO,
    IS_NEW,
    IS_ACTIVE
  ),
  INVITATION_DATA_USER!INVITATION_DATA_USER_INVITATION_ID_fkey(
    DATA_ID,
    INVITATION_ID,
    GROOM_FULL_NAME,
    GROOM_NICK_NAME,
    GROOM_PARENT_NAME,
    GROOM_INSTAGRAM,
    GROOM_PHOTO_URL,
    BRIDE_FULL_NAME,
    BRIDE_NICK_NAME,
    BRIDE_PARENT_NAME,
    BRIDE_INSTAGRAM,
    BRIDE_PHOTO_URL,
    GALLERY_PHOTOS,
    LOVE_STORY,
    LAYOUT
  ),
  INVITATION_DOCUMENT!INVITATION_DOCUMENT_INVITATION_ID_fkey(DRAFT, REVISION, UPDATED_AT),
  INVITATION_EVENT!INVITATION_EVENT_INVITATION_ID_fkey(
    EVENT_ID,
    INVITATION_ID,
    EVENT_TYPE,
    EVENT_NAME,
    LOCATION,
    LOCATION_DETAIL,
    MAPS_URL,
    START_TIME,
    END_TIME
  ),
  INVITATION_GIFT!INVITATION_GIFT_INVITATION_ID_fkey(
    GIFT_ID,
    INVITATION_ID,
    ADDRESS,
    INVITATION_GIFT_BANK!INVITATION_GIFT_BANK_GIFT_ID_fkey(
      GIFT_BANK_ID,
      GIFT_ID,
      ACCOUNT,
      OWNER
    ),
    INVITATION_GIFT_WALLET!INVITATION_GIFT_WALLET_GIFT_ID_fkey(
      GIFT_WALLET_ID,
      GIFT_ID,
      ADDRESS,
      OWNER
    )
  )
`;

const DENGAN_TERBITAN = INVITATION_DETAIL_SELECT.replace('REVISION, UPDATED_AT)', 'REVISION, UPDATED_AT, PUBLISHED)');
type Baris = Record<string, unknown>;
const ISI = ['EVENT_CATEGORY', 'EVENT_TITLE', 'PRODUCT_ID', 'PRODUCT', 'INVITATION_DATA_USER', 'INVITATION_EVENT', 'INVITATION_GIFT'];
const dokumenDari = (row: Baris) => row.INVITATION_DOCUMENT as { DRAFT: unknown; PUBLISHED?: Baris | null } | null;

/** Salinan isi yang dibekukan saat undangan diterbitkan atau diperbarui */
const potret = (row: Baris) => ({ ...Object.fromEntries(ISI.map((k) => [k, row[k] ?? null])), DRAFT: dokumenDari(row)?.DRAFT ?? null });
/** Urutan kunci dari database tidak tetap */
const urut = (v: unknown): unknown => (Array.isArray(v) ? v.map(urut) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, urut(x)])) : v);

/** Undangan untuk pemiliknya, beserta salinan isinya saat ini. `berubah`: tamu masih melihat versi sebelumnya. */
export async function getUntukTerbit(id: string) {
  const { data, error } = await getAdminClient().from('INVITATION').select(DENGAN_TERBITAN).eq('INVITATION_ID', id).eq('IS_DELETED', false).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const row = data as unknown as Baris;
  const isi = potret(row);
  const terbit = dokumenDari(row)?.PUBLISHED;
  delete (row.INVITATION_DOCUMENT as Baris | null)?.PUBLISHED;
  return { data: transformDataInvitationResponse(row), isi, punyaSalinan: !!terbit, berubah: !!terbit && JSON.stringify(urut(terbit)) !== JSON.stringify(urut(isi)) };
}

/** Untuk tamu: yang tampil adalah salinan terbitnya. Undangan lama yang belum punya salinan memakai isi terkini. */
export async function getDataInvitationUser(slug: string) {
  const { data: mentah, error } = await getAdminClient()
    .from('INVITATION')
    .select(DENGAN_TERBITAN)
    .eq('INVITATION_URL', slug)
    .eq('IS_DELETED', false)
    .single();

  if (error) {
    if (error.code !== 'PGRST116') console.error('Error fetching invitation:', error);
    return null;
  }
  const row = mentah as unknown as Baris;
  const terbit = dokumenDari(row)?.PUBLISHED;
  const { DRAFT, ...isi } = terbit || { DRAFT: dokumenDari(row)?.DRAFT };
  const data = { ...row, ...isi, PROJECT_NAME: null, INVITATION_DOCUMENT: { DRAFT } };

  const dataCamelCase = transformDataInvitationResponse(data);

  return dataCamelCase;
}

export async function getDataInvitationUserById(id: string) {
  const { data, error } = await getAdminClient()
    .from('INVITATION')
    .select(INVITATION_DETAIL_SELECT)
    .eq('INVITATION_ID', id)
    .eq('IS_DELETED', false)
    .single();

  if (error) {
    console.error('Error fetching invitation:', error);
    return null;
  }

  const dataCamelCase = transformDataInvitationResponse(data);

  return dataCamelCase;
}

/** Dipanggil hanya dengan id akun yang sudah diperiksa sesinya */
export async function getDataInvitationUserByUserId(userId: string) {
  const { data, error } = await getAdminClient()
    .from('INVITATION')
    .select(INVITATION_DETAIL_SELECT)
    .eq('USER_ID', userId)
    .eq('IS_DELETED', false);

  if (error) throw new Error(error.message);

  const dataCamelCase = transformDataInvitationResponse(data ?? []);

  return dataCamelCase;
}
