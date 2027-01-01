import supabase from '@/lib/supabase/client';
import { transformKeys } from '@/lib/utils';

export async function getProductInvitation() {
  const { data, error } = await supabase.from('PRODUCT').select(`*`);

  if (error) {
    console.error('Error fetching data product:', error);
    throw new Error('Gagal memuat produk');
  }

  const transformedData = transformKeys(data);

  return transformedData;
}

// ============================================
// INSERT MESSAGES
// ============================================

export async function insertMessages(data: {
  invitationId: string;
  guestName: string;
  attendanceStatus: 'ATTENDING' | 'NOT_ATTENDING' | 'MAYBE';
  guestCount: number;
  message?: string;
  ipAddress?: string;
}) {
  try {
    // Validasi input
    if (!data.invitationId || !data.guestName.trim()) {
      return {
        success: false,
        error: 'Invitation ID dan nama tamu wajib diisi',
      };
    }

    // Insert ke database
    const { data: result, error } = await supabase
      .from('GUEST_BOOK')
      .insert([
        {
          INVITATION_ID: data.invitationId,
          GUEST_NAME: data.guestName.trim(),
          ATTENDANCE_STATUS: data.attendanceStatus,
          GUEST_COUNT: data.guestCount,
          MESSAGE: data.message?.trim() || null,
          IP_ADDRESS: data.ipAddress || null,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('❌ Error inserting guest book:', error);
      return {
        success: false,
        error: error.message || 'Gagal menyimpan data',
      };
    }

    // Transform ke camelCase
    const transformedData = transformKeys(result);

    return {
      success: true,
      data: transformedData,
    };
  } catch (err) {
    console.error('❌ Unexpected error:', err);
    return {
      success: false,
      error: 'Terjadi kesalahan yang tidak terduga',
    };
  }
}

// ============================================
// GET GUEST BOOK
// ============================================

export async function getGuestBook(invitationId: string) {
  try {
    if (!invitationId) {
      return {
        success: false,
        error: 'Invitation ID wajib diisi',
      };
    }

    // Query database
    const { data, error } = await supabase
      .from('GUEST_BOOK')
      .select('*')
      .eq('INVITATION_ID', invitationId)
      .order('CREATED_AT', { ascending: true });

    if (error) {
      console.error('❌ Error fetching guest book:', error);
      return {
        success: false,
        error: error.message || 'Gagal mengambil data',
      };
    }

    // Transform ke camelCase
    const transformedData = transformKeys(data);

    return {
      success: true,
      data: transformedData,
    };
  } catch (err) {
    console.error('❌ Unexpected error:', err);
    return {
      success: false,
      error: 'Terjadi kesalahan yang tidak terduga',
    };
  }
}

export async function getProductByName(productName: string) {
  const decodedName = decodeURIComponent(productName);
  const { data, error } = await supabase
    .from('PRODUCT')
    .select('*')
    .eq('PRODUCT_NAME', decodedName)
    .single();

  if (error) {
    console.error('Error fetching product:', error);
    return { data: null, error };
  }

  const transformedData = transformKeys(data);

  return { data: transformedData, error: null };
}
