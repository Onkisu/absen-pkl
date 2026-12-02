export const keMenit = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));

export function menitSekarang(tz = process.env.APP_TIMEZONE || 'Asia/Jakarta', d = new Date()) {
  return keMenit(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d));
}

// 0 kalau masih dalam toleransi; kalau lewat, dihitung dari jam masuk
export function menitTerlambat(sekarang, jamMasuk, toleransi) {
  const selisih = sekarang - keMenit(jamMasuk);
  return selisih > toleransi ? selisih : 0;
}