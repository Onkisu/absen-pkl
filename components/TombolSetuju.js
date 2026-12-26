import { setujui } from '@/app/iduka/actions';

export default function TombolSetuju({ id, status }) {
  const sudah = status === 'disetujui';
  return (
    <form action={setujui} className="mt-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="ke" value={sudah ? 'belum' : 'disetujui'} />
      <button className={sudah ? '!bg-none !bg-soft !text-fg !shadow-none' : ''}>{sudah ? 'Batalkan persetujuan' : 'Setujui laporan'}</button>
    </form>
  );
}