import { getCloudflareContext } from '@opennextjs/cloudflare';

/** Menyusun kartu pratinjau. Di Cloudflare memakai layanan Images, karena `sharp` tidak jalan di Workers. */
export interface CardTools {
  /** Berkas dari folder public */
  asset: (path: string) => Promise<Response>;
  /** Warna latar yang senada dengan gambarnya */
  tone: (art: ArrayBuffer) => Promise<{ r: number; g: number; b: number }>;
  /** `card` sudah seukuran kartu; gambarnya ditempel di kiri selebar `width` */
  compose: (card: ArrayBuffer, art: ArrayBuffer | null, width: number, height: number) => Promise<ArrayBuffer>;
}

interface CloudflareImage {
  transform: (options: Record<string, unknown>) => CloudflareImage;
  draw: (image: CloudflareImage, options: Record<string, unknown>) => CloudflareImage;
  output: (options: Record<string, unknown>) => Promise<{ response: () => Response }>;
}
interface Bindings {
  IMAGES?: { input: (stream: ReadableStream) => CloudflareImage };
  ASSETS?: { fetch: (url: string) => Promise<Response> };
}

function bindings(): Bindings {
  try {
    return getCloudflareContext().env as Bindings;
  } catch {
    return {}; // bukan di Cloudflare
  }
}

const stream = (data: ArrayBuffer) => new Response(data).body!;

export async function cardTools(origin: string): Promise<CardTools> {
  const { IMAGES, ASSETS } = bindings();
  if (IMAGES && ASSETS) {
    return {
      asset: (path) => ASSETS.fetch(new URL(path, origin).href),
      tone: async (art) => {
        const one = await IMAGES.input(stream(art)).transform({ width: 1, height: 1, fit: 'cover' }).output({ format: 'rgba' });
        const [r, g, b] = new Uint8Array(await one.response().arrayBuffer());
        return { r, g, b };
      },
      compose: async (card, art, width, height) => {
        let image = IMAGES.input(stream(card));
        if (art) image = image.draw(IMAGES.input(stream(art)).transform({ width, height, fit: 'cover', gravity: 'auto' }), { left: 0, top: 0 });
        return (await image.output({ format: 'image/jpeg', quality: 82 })).response().arrayBuffer();
      },
    };
  }

  const { default: sharp } = await import('sharp');
  const crop = (art: ArrayBuffer, width: number, height: number) =>
    sharp(Buffer.from(art)).rotate().resize(width, height, { fit: 'cover', position: 'attention' }).toBuffer();
  return {
    asset: (path) => fetch(new URL(path, origin), { signal: AbortSignal.timeout(6000) }),
    tone: async (art) => (await sharp(Buffer.from(art)).stats()).dominant,
    compose: async (card, art, width, height) => {
      const image = sharp(Buffer.from(card)).composite(art ? [{ input: await crop(art, width, height), left: 0, top: 0 }] : []);
      return new Uint8Array(await image.jpeg({ quality: 82 }).toBuffer()).buffer;
    },
  };
}
