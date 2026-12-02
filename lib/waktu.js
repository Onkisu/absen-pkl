export const TZ = process.env.APP_TIMEZONE || 'Asia/Jakarta';

export const hariIni = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());

export const jam = (d) =>
  d ? new Intl.DateTimeFormat('id-ID', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(d) : '-';

export const tanggalValid = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
