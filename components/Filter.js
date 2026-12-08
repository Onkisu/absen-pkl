export default function Filter({ tanggal, kelas, pilih }) {
  return (
    <form className="kartu isian">
      <label>Tanggal<input type="date" name="tanggal" defaultValue={tanggal} /></label>
      <label>Kelas
        <select name="kelas" defaultValue={pilih ?? ''}>
          <option value="">Semua kelas</option>
          {kelas.map((k) => <option key={k.id} value={k.id}>{k.nama}</option>)}
        </select>
      </label>
      <button>Tampilkan</button>
    </form>
  );
}
