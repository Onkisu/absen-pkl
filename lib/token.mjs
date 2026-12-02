import { createHmac, timingSafeEqual } from 'node:crypto';

const sign = (data, secret) => createHmac('sha256', secret).update(data).digest('base64url');

export function buatToken(uid, secret, umurDetik) {
  const data = `${uid}.${Math.floor(Date.now() / 1000) + umurDetik}`;
  return `${data}.${sign(data, secret)}`;
}

export function bacaToken(token, secret) {
  const [uid, exp, sig] = String(token || '').split('.');
  if (!sig) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`${uid}.${exp}`, secret));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return Number(exp) > Date.now() / 1000 ? Number(uid) : null;
}
