import { ImageResponse } from 'next/og';
import { loadOgFonts } from '@/lib/og-fonts';

export const size = { width: 512, height: 512 };
export const contentType = 'image/png';

/**
 * Иконка — тот же знак, что в шапке: буква в круге. На 16×16 в кириллице
 * читается только простая форма, поэтому никакой обводки и деталей —
 * плотный чёрный круг и светлая литера.
 */
export default async function Icon() {
  const fonts = await loadOgFonts();

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#c4c3b6',
      }}
    >
      <div
        style={{
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: '#000000',
          color: '#c4c3b6',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'Playfair Display',
          fontSize: 260,
          lineHeight: 1,
          paddingBottom: 22,
        }}
      >
        Л
      </div>
    </div>,
    { ...size, fonts },
  );
}
