import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const text = (request.nextUrl.searchParams.get('text') ?? '').trim();
  if (!text) {
    return NextResponse.json({ error: 'Parameter text wajib diisi.' }, { status: 400 });
  }

  const clipped = text.slice(0, 300);
  const ttsUrl = new URL('https://translate.google.com/translate_tts');
  ttsUrl.searchParams.set('ie', 'UTF-8');
  ttsUrl.searchParams.set('client', 'tw-ob');
  ttsUrl.searchParams.set('tl', 'id');
  ttsUrl.searchParams.set('q', clipped);

  try {
    const upstream = await fetch(ttsUrl.toString(), {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { error: 'Layanan audio Bahasa Indonesia sedang tidak tersedia.' },
        { status: 502 }
      );
    }

    const audioBuffer = await upstream.arrayBuffer();
    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal mengambil audio Bahasa Indonesia.' },
      { status: 502 }
    );
  }
}
