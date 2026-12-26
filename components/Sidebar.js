'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { keluar } from '@/app/login/actions';

const IKON = {
  home: 'M3 12l9-9 9 9M5 10v10h14V10',
  gedung: 'M4 21V5l8-2v18M12 9h8v12M7 9h2M7 13h2M7 17h2',
  dokumen: 'M7 3h8l4 4v14H7zM15 3v4h4M10 13h6M10 17h6',
  grafik: 'M4 20V10m6 10V4m6 16v-7M2 20h20',
  pin: 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z',
  siswa: 'M16 8a4 4 0 11-8 0 4 4 0 018 0zM4 21a8 8 0 0116 0',
  kunci: 'M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z',
  kelas: 'M3 8l9-4 9 4-9 4-9-4zM7 10v5c0 1 2.2 3 5 3s5-2 5-3v-5',
};

const Ikon = ({ nama }) => (
  <svg viewBox="0 0 24 24" className="size-[18px] flex-none" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={IKON[nama]} />
  </svg>
);

const Logo = () => (
  <span className="grid size-8 flex-none place-items-center rounded-lg bg-linear-to-br from-brand to-brand2 text-[11px] font-bold text-white shadow-sm shadow-brand/30">PKL</span>
);

export default function Sidebar({ judul, peran, menu }) {
  const path = usePathname();
  const aktif = (href) => (href === '/admin' || href === '/iduka' ? path === href : path === href || path.startsWith(`${href}/`));
  return (
    <>
      {/* Desktop: sidebar kiri */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-card md:flex">
        <div className="flex items-center gap-2.5 px-4 py-4">
          <Logo />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold">{judul}</p>
            <p className="kecil">{peran}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-2">
          {menu.map(([href, label, ikon]) => (
            <Link key={href} href={href}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium no-underline transition ${aktif(href) ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-soft hover:text-fg'}`}>
              <Ikon nama={ikon} />{label}
            </Link>
          ))}
        </nav>
        <form action={keluar} className="border-t border-line p-3">
          <button className="!h-9 w-full !bg-none !bg-soft !text-xs !text-fg !shadow-none hover:!bg-badbg hover:!text-badfg">Keluar</button>
        </form>
      </aside>

      {/* HP: header ringkas + menu melayang di bawah */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-card/80 px-4 py-2.5 backdrop-blur-md md:hidden">
        <div className="flex min-w-0 items-center gap-2.5"><Logo /><span className="truncate text-sm font-semibold">{judul}</span></div>
        <form action={keluar}><button className="!h-8 !bg-none !bg-soft !px-3 !text-xs !text-fg !shadow-none hover:!bg-badbg hover:!text-badfg">Keluar</button></form>
      </header>
      <nav className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-card/90 p-1.5 shadow-xl shadow-black/10 backdrop-blur-md [scrollbar-width:none] md:hidden">
        {menu.map(([href, label]) => (
          <Link key={href} href={href}
            className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-center text-xs font-medium no-underline transition ${aktif(href) ? 'bg-linear-to-br from-brand to-brand2 text-white shadow shadow-brand/30' : 'text-muted'}`}>{label}</Link>
        ))}
      </nav>
    </>
  );
}