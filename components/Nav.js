'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { keluar } from '@/app/login/actions';

export default function Nav({ judul, menu }) {
  const path = usePathname();
  return (
    <>
    <header className="sticky top-0 z-30 border-b border-line bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 flex-none place-items-center rounded-lg bg-linear-to-br from-brand to-brand2 text-[11px] font-bold text-white shadow-sm shadow-brand/30">PKL</span>
          <span className="truncate text-sm font-semibold">{judul}</span>
        </div>
        {/* Desktop: menu di atas */}
        <nav className="hidden items-center gap-1 sm:flex">
          {menu.map(([href, label]) => (
            <Link key={href} href={href} className={`rounded-lg px-3 py-1.5 text-[13px] font-medium no-underline transition ${path === href ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-soft hover:text-fg'}`}>{label}</Link>
          ))}
        </nav>
        <form action={keluar}><button className="!h-8 !bg-none !bg-soft !px-3 !text-xs !text-fg !shadow-none hover:!bg-badbg hover:!text-badfg">Keluar</button></form>
      </div>
    </header>
      {/* HP: menu melayang di bawah (di luar header, karena backdrop-blur membuat fixed ikut header) */}
      <nav className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-card/90 p-1.5 shadow-xl shadow-black/10 backdrop-blur-md [scrollbar-width:none] sm:hidden">
        {menu.map(([href, label]) => (
          <Link key={href} href={href} className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-center text-xs font-medium no-underline transition ${path === href ? 'bg-linear-to-br from-brand to-brand2 text-white shadow shadow-brand/30' : 'text-muted'}`}>{label}</Link>
        ))}
      </nav>
    </>
  );
}