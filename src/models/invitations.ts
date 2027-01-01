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
