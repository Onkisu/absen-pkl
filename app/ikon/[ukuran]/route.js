import { ImageResponse } from 'next/og';

export async function GET(_req, { params }) {
  const s = Number((await params).ukuran);
  if (![180, 192, 512].includes(s)) return new Response('Not found', { status: 404 });
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg,#6366f1,#a855f7)', color: '#fff', fontSize: s * 0.32 }}>
        PKL
      </div>
    ),
    { width: s, height: s }
  );
}