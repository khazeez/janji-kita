import { getAdminClient } from '@/lib/supabase/admin';

interface CreateTransactionPayload {
  trx: {
    userId: string | undefined;
    invitationId: string | undefined;
    productId: string | undefined;
    promoId?: string | undefined;
    originalAmount: number | undefined;
    discountAmount: number | undefined;
    finalAmount: number | undefined;
    gatewayOrderId: string | undefined;
    packageTier: string;
  };
}

export async function createTransaction({ trx }: CreateTransactionPayload) {
  const admin = getAdminClient();
  const { data, error } = await admin
    .from('TRANSACTIONS')
    .insert({
      USER_ID: trx.userId,
      INVITATION_ID: trx.invitationId,
      PRODUCT_ID: trx.productId,
      PROMO_ID: trx.promoId ?? null,
      ORIGINAL_AMOUNT: trx.originalAmount,
      DISCOUNT_AMOUNT: trx.discountAmount,
      FINAL_AMOUNT: trx.finalAmount,
      GATEWAY_ORDER_ID: trx.gatewayOrderId,
      PACKAGE_TIER: trx.packageTier,
      PAYMENT_STATUS: 'INITIATED',
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function getTransactionsByUserId(userId: string) {
  const admin = getAdminClient();
  const { data, error } = await admin
    .from('TRANSACTIONS')
    .select(`
      TRANSACTION_ID,
      USER_ID,
      INVITATION_ID,
      PRODUCT_ID,
      PROMO_ID,
      ORIGINAL_AMOUNT,
      DISCOUNT_AMOUNT,
      FINAL_AMOUNT,
      PAYMENT_STATUS,
      PAYMENT_METHOD,
      GATEWAY_ORDER_ID,
      PACKAGE_TIER,
      KIND,
      ITEM_ID,
      QUANTITY,
      GATEWAY_TRANSACTION_ID,
      PAYMENT_PROOF_URL,
      PAID_AT,
      CANCELLED_AT,
      REFUNDED_AT,
      EXPIRED_AT,
      CREATED_AT,
      UPDATED_AT
    `)
    .eq('USER_ID', userId)
    .order('CREATED_AT', { ascending: false });

  if (error) {
    console.error('Error fetching transactions:', error);
    throw new Error(error.message);
  }

  return data;
}
