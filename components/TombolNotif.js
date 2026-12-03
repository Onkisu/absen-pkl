'use client';
import { useState } from 'react';
import { simpanLangganan } from '@/app/siswa/notif-actions';

export default function TombolNotif({ kunci }) {
  const [info, setInfo] = useState('');

  async function aktifkan() {
    try {
      if (!('serviceWorker' in navigator) || !('PushManager' in window))
        return setInfo('Browser belum mendukung. Di iPhone, pasang dulu ke Home Screen lalu buka dari ikonnya.');
      if ((await Notification.requestPermission()) !== 'granted') return setInfo('Izin notifikasi ditolak.');
      await navigator.serviceWorker.register('/sw.js');
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: kunci });
      await simpanLangganan(sub.toJSON());
      setInfo('Pengingat aktif di perangkat ini.');
    } catch {
      setInfo('Gagal mengaktifkan notifikasi.');
    }
  }

  return (
    <div className="kartu">
      <button className="besar" onClick={aktifkan}>🔔 Aktifkan Pengingat</button>
      {info && <p>{info}</p>}
    </div>
  );
}