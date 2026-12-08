'use client';
import { useEffect, useState } from 'react';

export default function JamLive({ zona }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const f = (opsi) => (now ? new Intl.DateTimeFormat('id-ID', { timeZone: zona, ...opsi }).format(now) : '');
  const sapa = () => {
    const j = Number(f({ hour: '2-digit', hourCycle: 'h23' }));
    return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam';
  };
  return (
    <div>
      <p className="text-xs text-white/80">{now ? sapa() : '\u00a0'}</p>
      <span className="block text-4xl font-bold leading-tight tracking-tight tabular-nums sm:text-5xl">{now ? f({ hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--.--.--'}</span>
      <p className="mt-0.5 text-sm text-white/85">{now ? f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '\u00a0'}</p>
    </div>
  );
}