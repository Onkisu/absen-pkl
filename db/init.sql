CREATE TABLE jurusan (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL UNIQUE
);
CREATE TABLE kelas (
  id SERIAL PRIMARY KEY,
  jurusan_id INT NOT NULL REFERENCES jurusan(id),
  nama TEXT NOT NULL UNIQUE
);
CREATE TABLE tempat_pkl (
  id SERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  alamat TEXT NOT NULL DEFAULT '',
  latitude DOUBLE PRECISION NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude DOUBLE PRECISION NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  radius_m INT NOT NULL DEFAULT 100 CHECK (radius_m BETWEEN 10 AND 5000),
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  nama TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','siswa')),
  kelas_id INT REFERENCES kelas(id),
  tempat_id INT REFERENCES tempat_pkl(id),
  aktif BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE absensi (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  tempat_id INT NOT NULL REFERENCES tempat_pkl(id),
  tanggal DATE NOT NULL,
  masuk_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  masuk_lat DOUBLE PRECISION NOT NULL,
  masuk_lng DOUBLE PRECISION NOT NULL,
  masuk_jarak_m INT NOT NULL,
  pulang_at TIMESTAMPTZ,
  pulang_lat DOUBLE PRECISION,
  pulang_lng DOUBLE PRECISION,
  pulang_jarak_m INT,
  UNIQUE (user_id, tanggal)
);
CREATE TABLE laporan (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id),
  tanggal DATE NOT NULL,
  kegiatan TEXT NOT NULL,
  foto TEXT NOT NULL,
  dibuat_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, tanggal)
);
