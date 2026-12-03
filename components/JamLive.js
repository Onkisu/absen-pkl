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
      <div>{now ? sapa() : '\u00a0'}</div>
      <span className="jamlive">{now ? f({ hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '--.--.--'}</span>
      <h3>{now ? f({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '\u00a0'}</h3>
    </div>
  );
}