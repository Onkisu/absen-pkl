'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { keluar } from '@/app/login/actions';

export default function Nav({ judul, menu }) {
  const path = usePathname();
  return (
    <header>
      <div className="atas">
        <div className="merek"><span className="logo">PKL</span>{judul}</div>
        <form action={keluar}><button>Keluar</button></form>
      </div>
      <nav>
        {menu.map(([href, label]) => (
          <Link key={href} href={href} className={path === href ? 'aktif' : undefined}>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
