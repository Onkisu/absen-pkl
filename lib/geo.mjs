// Jarak antar dua koordinat (meter), rumus haversine
export function jarakMeter(lat1, lng1, lat2, lng2) {
  const rad = (d) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}

export const AKURASI_MAKS_M = 100;

export function cekLokasi(tempat, lat, lng, akurasi) {
  if (![lat, lng, akurasi].every(Number.isFinite) || Math.abs(lat) > 90 || Math.abs(lng) > 180 || akurasi < 0)
    return { ok: false, pesan: 'Lokasi tidak valid.' };
  if (akurasi > AKURASI_MAKS_M)
    return { ok: false, pesan: `Sinyal GPS kurang akurat (±${Math.round(akurasi)} m). Coba di area terbuka.` };
  const jarak = Math.round(jarakMeter(lat, lng, tempat.latitude, tempat.longitude));
  if (jarak > tempat.radius_m)
    return { ok: false, jarak, pesan: `Kamu ${jarak} m dari ${tempat.nama}. Batasnya ${tempat.radius_m} m.` };
  return { ok: true, jarak };
}
