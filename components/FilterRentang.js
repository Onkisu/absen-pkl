export default function FilterRentang({ r, kelas, children }) {
  return (
    <form className="kartu isian">
      <label>Cari nama / NIS / NISN<input type="search" name="cari" defaultValue={r.cari} placeholder="Ketik lalu Tampilkan" /></label>
      <label>Kelas
        <select name="kelas" defaultValue={r.kelas ?? ''}>
          <option value="">Semua kelas</option>
          {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </label>
      <label>Dari<input type="date" name="dari" defaultValue={r.dari} /></label>
      <label>Sampai<input type="date" name="sampai" defaultValue={r.sampai} /></label>
      <button>Tampilkan</button>
      {children}
    </form>
  );
}