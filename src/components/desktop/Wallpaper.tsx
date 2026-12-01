import { useEffect, useRef } from 'react';

export type WallpaperKind = 'coast' | 'sky';
export function Wallpaper({ kind, clouds }: {kind: WallpaperKind; clouds: boolean}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    const w = 480, h = 280;
    const paint = (color: string, x: number, y: number, a: number, b: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, a, b);
    };
    const palette = ['#86baf0', '#91c3f1', '#9bcaf4', '#a6d1f5', '#b2d9f8', '#c0e1fa', '#cde7fa', '#ddedfc'];
    palette.forEach((color, i) => paint(color, 0, i * 22, w, 22));
    paint('#e7f1fb', 0, 176, w, h - 176);
    if (kind === 'sky') return;
    const shore = (x: number) => Math.floor((214 + 7 * Math.sin(x / 34) + 25 * Math.cos((x + 64) / 85)) / 2) * 2;
    for (let x = 0; x < w; x += 2) {
      const coast = shore(x);
      paint('#7bbad7', x, 178, 2, h);
      paint('#69abc9', x, 188, 2, h);
      paint('#5b9dc0', x, 208, 2, h);
      paint('#9dd1da', x, coast - 4, 2, h);
      paint('#e1f0e7', x, coast, 2, h);
      paint('#f8dcae', x, coast + 3, 2, h);
      paint('#edca9f', x, coast + 13, 2, h);
      paint('#d9ae89', x, coast + 24, 2, h);
    }
    let seed = 61;
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 720; i++) {
      const x = Math.floor(rand() * w), y = 179 + Math.floor(rand() * 101);
      const width = 1 + Math.floor(rand() * 12);
      if (y < shore(x) - 7 && y < shore(x + width) - 7) paint(i % 3 ? '#8cc6dc' : '#b0d9e5', x, y, width, 1);
      if (y > shore(x) + 8 && y > shore(x + width) + 8) paint(i % 3 ? '#f6d6a7' : '#d9b391', x, y, Math.ceil(width / 2), 1);
    }
    for (let x = 343; x < 465; x += 3) {
      const y = 177 - Math.floor(rand() * 5);
      paint('#9ab8cb', x, y, 3, 178 - y);
    }
    paint('#85a9bd', 419, 155, 1, 23);
    paint('#b8ccd7', 418, 155, 3, 2);
  }, [kind]);
  return <div className={'wallpaper ' + (clouds ? 'animated' : '')} aria-hidden="true">
    <canvas ref={canvas} width="480" height="280" />
    {['one', 'two', 'three', 'four', 'five'].map(cloud => <div key={cloud} className={'cloud ' + cloud}><i /></div>)}
  </div>;
}
