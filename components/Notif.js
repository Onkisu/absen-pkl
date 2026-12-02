export default function Notif({ sp }) {
  return (
    <>
      {sp.ok && <p className="ok">{sp.ok}</p>}
      {sp.error && <p className="error">{sp.error}</p>}
    </>
  );
}
