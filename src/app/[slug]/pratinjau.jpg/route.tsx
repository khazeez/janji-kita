import { ImageResponse } from 'next/og';
import { cardTools, type CardTools } from '@/lib/cardImage';
import { invitationState } from '@/lib/invitationState';
import { previewContent } from '@/lib/preview';
import { SITE_URL } from '@/lib/site';
import { getDataInvitationUser } from '@/models/invitationDetail';
import { kontras } from '@/lib/kontras';

const [WIDTH, HEIGHT, ART] = [1200, 630, 500];

const PAPER = { r: 255, g: 253, b: 246 };

/** Foto sendiri hanya diambil dari penyimpanan aplikasi; selain itu dipakai gambar temanya */
async function loadArt(photo: string, theme: string, tools: CardTools) {
  const own = process.env.R2_PUBLIC_URL && photo.startsWith(`${process.env.R2_PUBLIC_URL}/`);
  const sources = [
    ...(own ? [() => fetch(photo, { signal: AbortSignal.timeout(6000) })] : []),
    () => tools.asset(`/images/pratinjau/${encodeURIComponent(theme)}.jpg`),
    () => tools.asset('/images/pratinjau/coretan.jpg'),
  ];
  for (const load of sources) {
    try {
      const res = await load();
      if (!res.ok) continue;
      const art = await res.arrayBuffer();
      // Warna latar hanya pemanis; tanpa itu gambarnya tetap dipakai
      return { art, tone: await tools.tone(art).catch(() => PAPER) };
    } catch (error) {
      console.error('Error loading preview art:', error);
    }
  }
  return { art: null, tone: PAPER };
}

/** Kartu 1200×630 untuk WhatsApp dan media sosial: gambar di kiri, nama dan tanggal di kanan */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const data = await getDataInvitationUser((await params).slug.toLowerCase());
  if (!data || invitationState(data) !== 'active') return Response.redirect(new URL('/og.jpg', SITE_URL));

  const { label, title, date, photo, theme } = previewContent(data);
  const tools = await cardTools(new URL(req.url).origin);
  const { art, tone } = await loadArt(photo, theme, tools);
  const background = `#${[tone.r, tone.g, tone.b].map((n) => n.toString(16).padStart(2, '0')).join('')}`;
  const longest = Math.max(...title.split(' ').map((word) => word.length));
  const size = Math.min(title.length > 40 ? 56 : title.length > 22 ? 72 : 96, Math.floor(1000 / longest));

  const card = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: `0 64px 0 ${ART + 64}px`, background, color: kontras(background) }}>
        <div style={{ fontSize: 30, opacity: 0.85 }}>{label}</div>
        <div style={{ fontSize: size, lineHeight: 1.1, marginTop: 20, letterSpacing: '-0.02em', lineClamp: 4, display: 'block' }}>{title}</div>
        {date && <div style={{ fontSize: 32, marginTop: 28 }}>{date}</div>}
      </div>
    ),
    { width: WIDTH, height: HEIGHT }
  );
  const image = await tools.compose(await card.arrayBuffer(), art, ART, HEIGHT);
  return new Response(image, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800' },
  });
}
