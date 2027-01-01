import { ImageResponse } from 'next/og';
import sharp from 'sharp';
import { invitationState } from '@/lib/invitationState';
import { previewContent } from '@/lib/preview';
import { SITE_URL } from '@/lib/site';
import { getDataInvitationUser } from '@/models/invitationDetail';
import { kontras } from '@/theme/kit/gayaSusun';

const [WIDTH, HEIGHT, ART] = [1200, 630, 500];

/** Foto sendiri hanya diambil dari penyimpanan aplikasi; selain itu dipakai gambar temanya */
async function loadArt(photo: string, theme: string, origin: string) {
  const own = process.env.R2_PUBLIC_URL && photo.startsWith(`${process.env.R2_PUBLIC_URL}/`) ? photo : '';
  for (const url of [own, `${origin}/images/pratinjau/${encodeURIComponent(theme)}.jpg`, `${origin}/images/pratinjau/coretan.jpg`]) {
    if (!url) continue;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      return await sharp(Buffer.from(await res.arrayBuffer())).rotate()
        .resize(ART, HEIGHT, { fit: 'cover', position: 'attention' }).toBuffer();
    } catch (error) {
      console.error('Error loading preview art:', error);
    }
  }
  return null;
}

/** Kartu 1200×630 untuk WhatsApp dan media sosial: gambar di kiri, nama dan tanggal di kanan */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const data = await getDataInvitationUser((await params).slug.toLowerCase());
  if (!data || invitationState(data) !== 'active') return Response.redirect(new URL('/og.jpg', SITE_URL));

  const { label, title, date, photo, theme } = previewContent(data);
  const art = await loadArt(photo, theme, new URL(req.url).origin);
  const { dominant } = art ? await sharp(art).stats() : { dominant: { r: 255, g: 253, b: 246 } };
  const background = `#${[dominant.r, dominant.g, dominant.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  const longest = Math.max(...title.split(' ').map((word) => word.length));
  const size = Math.min(title.length > 40 ? 56 : title.length > 22 ? 72 : 96, Math.floor(1000 / longest));

  const text = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 64px', background, color: kontras(background) }}>
        <div style={{ fontSize: 30, opacity: 0.85 }}>{label}</div>
        <div style={{ fontSize: size, lineHeight: 1.1, marginTop: 20, letterSpacing: '-0.02em', lineClamp: 4, display: 'block' }}>{title}</div>
        {date && <div style={{ fontSize: 32, marginTop: 28 }}>{date}</div>}
      </div>
    ),
    { width: WIDTH - ART, height: HEIGHT }
  );
  const image = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background } })
    .composite([...(art ? [{ input: art, left: 0, top: 0 }] : []), { input: Buffer.from(await text.arrayBuffer()), left: ART, top: 0 }])
    .jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
  });
}
