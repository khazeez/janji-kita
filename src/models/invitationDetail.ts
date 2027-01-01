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

export async function getDataInvitationUser(slug: string) {
  const { data, error } = await getAdminClient()
    .from('INVITATION')
    .select(INVITATION_DETAIL_SELECT)
    .eq('INVITATION_URL', slug)
    .eq('IS_DELETED', false)
    .single();

  if (error) {
    console.error('Error fetching invitation:', error);
    return null;
  }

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
