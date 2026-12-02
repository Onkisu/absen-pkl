'use client';
import { useState, useTransition } from 'react';

export default function TombolAbsen({ jenis, label, action }) {
  const [status, setStatus] = useState('');
  const [mencari, setMencari] = useState(false);
  const [pending, start] = useTransition();

  function klik() {
    if (!window.isSecureContext || !navigator.geolocation)
      return setStatus('GPS butuh HTTPS (atau localhost) dan browser yang mendukung lokasi.');
    setMencari(true);
    setStatus('Mengambil lokasi…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const f = new FormData();
        f.set('jenis', jenis);
        f.set('lat', coords.latitude);
        f.set('lng', coords.longitude);
        f.set('akurasi', coords.accuracy);
        setStatus('');
        setMencari(false);
        start(() => action(f));
      },
      (e) => {
        setMencari(false);
        setStatus(e.code === 1 ? 'Izin lokasi ditolak. Aktifkan di pengaturan browser.' : 'Gagal ambil lokasi, coba lagi.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }

  return (
    <>
      <button className="besar" onClick={klik} disabled={mencari || pending}>{pending ? 'Menyimpan…' : label}</button>
      {status && <p>{status}</p>}
    </>
  );
}
