export default function StatusLaporan({ status }) {
  return <span className={`lencana ${status === 'disetujui' ? 'sudah' : 'belum'}`}>{status === 'disetujui' ? 'Disetujui' : 'Belum disetujui'}</span>;
}