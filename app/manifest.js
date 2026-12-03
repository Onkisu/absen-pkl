export default function manifest() {
  return {
    name: 'Absen PKL',
    short_name: 'Absen PKL',
    start_url: '/',
    display: 'standalone',
    background_color: '#0b0d17',
    theme_color: '#6366f1',
    icons: [192, 512].map((s) => ({ src: `/ikon/${s}`, sizes: `${s}x${s}`, type: 'image/png' })),
  };
}