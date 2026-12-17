import Link from 'next/link';

// Navigasi halaman; params = filter aktif yang harus ikut terbawa
export default function Halaman({ halaman, total, params }) {
  if (total <= 1) return null;
  const href = (h) => {
    const p = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== ''));
    return `?${new URLSearchParams({ ...p, halaman: h })}`;
  };
  const gaya = 'tombol !h-8 !px-3 !text-xs';
  return (
    <div className="mb-4 flex items-center justify-center gap-3">
      {halaman > 1 ? <Link className={gaya} href={href(halaman - 1)}>← Sebelumnya</Link> : <span className={`${gaya} opacity-40`}>← Sebelumnya</span>}
      <span className="kecil">Halaman {halaman} dari {total}</span>
      {halaman < total ? <Link className={gaya} href={href(halaman + 1)}>Berikutnya →</Link> : <span className={`${gaya} opacity-40`}>Berikutnya →</span>}
    </div>
  );
}