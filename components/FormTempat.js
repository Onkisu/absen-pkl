'use client';
import { useState } from 'react';
import PetaPilih from './PetaPilih';
export default function FormTempat({ t, action }) {
  const [lat, setLat] = useState(t?.latitude ?? '');
  const [lng, setLng] = useState(t?.longitude ?? '');
  const [info, setInfo] = useState('');
  const [radius, setRadius] = useState(t?.radius_m ?? 100);
  const [peta, setPeta] = useState(false);

  function lokasiSaya() {
    if (!window.isSecureContext || !navigator.geolocation) return setInfo('Butuh HTTPS atau localhost.');
    setInfo('Mengambil lokasi…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLat(coords.latitude);
        setLng(coords.longitude);
        setInfo(`Akurasi ±${Math.round(coords.accuracy)} m`);
      },
      () => setInfo('Gagal ambil lokasi.'),
      { enableHighAccuracy: true, timeout: 20000 }
    );
  }

  return (
    <form action={action} className="isian">
      {t && <input type="hidden" name="id" value={t.id} />}
      <label>Nama tempat<input name="nama" defaultValue={t?.nama} required /></label>
      <label>Alamat<input name="alamat" defaultValue={t?.alamat} /></label>
      <label>Latitude<input name="latitude" value={lat} onChange={(e) => setLat(e.target.value)} required /></label>
      <label>Longitude<input name="longitude" value={lng} onChange={(e) => setLng(e.target.value)} required /></label>
      <label>Radius (meter)<input name="radius" type="number" min="10" max="5000" value={radius} onChange={(e) => setRadius(e.target.value)} required /></label>
            <label>Jam masuk<input name="jam_masuk" type="time" defaultValue={t?.jam_masuk.slice(0, 5) ?? '08:00'} required /></label>
      <label>Jam pulang<input name="jam_pulang" type="time" defaultValue={t?.jam_pulang.slice(0, 5) ?? '16:00'} required /></label>
      <label>Toleransi telat (menit)<input name="toleransi" type="number" min="0" max="180" defaultValue={t?.toleransi_menit ?? 15} required /></label>
      {t && <label>Aktif<input type="checkbox" name="aktif" defaultChecked={t.aktif} /></label>}
      <button type="button" onClick={lokasiSaya}>Pakai lokasi saya</button>
            <button type="button" onClick={() => setPeta(!peta)}>{peta ? 'Tutup peta' : 'Pilih dari peta'}</button>
      <button>Simpan</button>
      {info && <span className="kecil">{info}</span>}
            {peta && <PetaPilih lat={lat} lng={lng} radius={radius} onPilih={(a, b) => { setLat(a); setLng(b); }} />}
    </form>
  );
}
