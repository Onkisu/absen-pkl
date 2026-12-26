'use client';

export default function TombolHapus({ id, nama, action, label = 'Hapus siswa ini', pesan }) {
  return (
    <form action={action} className="mt-3 border-t border-line pt-3"
      onSubmit={(e) => { if (!confirm(pesan ?? `Hapus ${nama} beserta SEMUA absen, selfie, dan laporannya? Tidak bisa dibatalkan.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button className="!bg-none !bg-badbg !text-badfg !shadow-none">{label}</button>
    </form>
  );
}