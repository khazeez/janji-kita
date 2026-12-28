import ProductsProvider from '@/components/catalogue/ProductsProvider';
import { getPublicProducts } from '@/lib/products';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';

export default async function CatalogueLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${siteFont} kertas-kotak`}>
      <Navbar />
      <main className='min-h-dvh px-5 pb-16 pt-24 sm:px-8 lg:pt-28'>
        <ProductsProvider products={await getPublicProducts()}>{children}</ProductsProvider>
      </main>
      <Footer />
    </div>
  );
}
