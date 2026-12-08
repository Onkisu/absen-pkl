'use client';
import { useEffect, useRef, useState, useTransition } from 'react';

export default function TombolAbsen({ jenis, label, action }) {
  const [status, setStatus] = useState('');
  const [buka, setBuka] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [pending, start] = useTransition();
  const video = useRef(null);
  const stream = useRef(null);

  function matikan() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  }
  useEffect(() => matikan, []);
  useEffect(() => {
    if (buka && video.current) video.current.srcObject = stream.current;
  }, [buka]);

  async function bukaKamera() {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia || !navigator.geolocation)
      return setStatus('Butuh HTTPS, kamera, dan GPS yang didukung browser.');
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 960 } },
        audio: false,
      });
      setStatus('');
      setBuka(true);
    } catch {
      setStatus('Izin kamera ditolak atau kamera tidak ditemukan. Aktifkan di pengaturan browser.');
    }
  }

  function tutup() {
    matikan();
    setBuka(false);
    setSibuk(false);
  }

  async function ambil() {
    const v = video.current;
    if (!v?.videoWidth) return setStatus('Kamera belum siap, tunggu sebentar.');
    setSibuk(true);
    setStatus('Mengambil lokasi…');
    const skala = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(v.videoWidth * skala);
    c.height = Math.round(v.videoHeight * skala);
    c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.8));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const f = new FormData();
        f.set('jenis', jenis);
        f.set('lat', coords.latitude);
        f.set('lng', coords.longitude);
        f.set('akurasi', coords.accuracy);
        f.set('selfie', blob, 'selfie.jpg');
        tutup();
        setStatus('');
        start(() => action(f));
      },
      (e) => {
        setSibuk(false);
        setStatus(e.code === 1 ? 'Izin lokasi ditolak. Aktifkan di pengaturan browser.' : 'Gagal ambil lokasi, coba lagi.');
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  }

    return (
    <>
      {!buka && (
        <button className="besar relative !bg-white !bg-none !text-indigo-700 !shadow-lg !shadow-black/20" onClick={bukaKamera} disabled={pending}>{pending ? 'Menyimpan…' : `${label} (selfie)`}</button>
      )}
      {buka && (
        <div className="kamera relative">
          <video ref={video} autoPlay playsInline muted />
          <p className="kecil">Pastikan wajah terlihat jelas.</p>
          <button className="besar !bg-white !bg-none !text-indigo-700" onClick={ambil} disabled={sibuk}>{sibuk ? 'Memproses…' : `Ambil foto & ${label}`}</button>
          <button type="button" className="batal" onClick={tutup} disabled={sibuk}>Batal</button>
        </div>
      )}
      {status && <p className="relative mt-2 rounded-lg bg-black/25 px-3 py-2 text-xs">{status}</p>}
    </>
  );
}
