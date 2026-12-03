import { GET } from './ikon/[ukuran]/route';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function Icon() {
  return GET(null, { params: { ukuran: '180' } });
}