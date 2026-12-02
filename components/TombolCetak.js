'use client';

export default function TombolCetak() {
  return <button className="noprint" onClick={() => window.print()}>Cetak / Simpan PDF</button>;
}