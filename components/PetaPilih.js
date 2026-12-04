'use client';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';

const INDONESIA = [-2.5, 118];

export default function PetaPilih({ lat, lng, radius, onPilih }) {
  const wadah = useRef(null);
  const peta = useRef(null);
  const pilih = useRef(onPilih);
  pilih.current = onPilih;
  const [siap, setSiap] = useState(false);
  const [cari, setCari] = useState('');
  const [hasil, setHasil] = useState([]);
  const [info, setInfo] = useState('');

  useEffect(() => {
    let batal = false;
    import('leaflet').then(({ default: L }) => {
      if (batal) return;
      const map = L.map(wadah.current).setView(INDONESIA, 5);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      map.on('click', (e) => {
        const p = e.latlng.wrap();
        pilih.current(p.lat.toFixed(6), p.lng.toFixed(6));
      });
      peta.current = { L, map, lapis: L.layerGroup().addTo(map), pertama: true };
      setSiap(true);
    });
    return () => {
      batal = true;
      peta.current?.map.remove();
      peta.current = null;
    };
  }, []);

  useEffect(() => {
    const p = peta.current;
    if (!siap || !p) return;
    p.lapis.clearLayers();
    const titik = [Number(lat), Number(lng)];
    if (lat === '' || lng === '' || !titik.every(Number.isFinite)) return;
    p.L.circle(titik, { radius: Number(radius) || 0, color: '#6366f1' }).addTo(p.lapis);
    p.L.circleMarker(titik, { radius: 7, color: '#fff', weight: 2, fillColor: '#e11d48', fillOpacity: 1 }).addTo(p.lapis);
    p.map.setView(titik, p.pertama ? 17 : p.map.getZoom());
    p.pertama = false;
  }, [lat, lng, radius, siap]);

  async function jalankanCari() {
    if (!cari.trim()) return;
    setInfo('Mencari…');
    setHasil([]);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=id&q=${encodeURIComponent(cari)}`);
      if (!r.ok) throw new Error();
      const data = await r.json();
      setHasil(data);
      setInfo(data.length ? '' : 'Tidak ketemu. Coba nama jalan atau daerah, lalu klik titiknya di peta.');
    } catch {
      setInfo('Pencarian gagal, coba lagi.');
    }
  }

  function ambil(h) {
    if (peta.current) peta.current.pertama = true;
    onPilih(Number(h.lat).toFixed(6), Number(h.lon).toFixed(6));
    setHasil([]);
  }

  return (
    <div style={{ gridColumn: '1/-1' }}>
      <div className="cari">
        <input value={cari} placeholder="Cari alamat / nama tempat" onChange={(e) => setCari(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); jalankanCari(); } }} />
        <button type="button" onClick={jalankanCari}>Cari</button>
      </div>
      {info && <p className="kecil">{info}</p>}
      {hasil.map((h) => (
        <button type="button" className="saran" key={h.place_id} onClick={() => ambil(h)}>{h.display_name}</button>
      ))}
      <div ref={wadah} className="peta" />
      <span className="kecil">Klik peta untuk menaruh titik. Lingkaran = radius absen.</span>
    </div>
  );
}