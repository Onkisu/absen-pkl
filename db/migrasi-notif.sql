CREATE TABLE IF NOT EXISTS push_sub (
  endpoint TEXT PRIMARY KEY,
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sub JSONB NOT NULL
);
CREATE TABLE IF NOT EXISTS pengingat_terkirim (
  user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tanggal DATE NOT NULL,
  jenis TEXT NOT NULL,
  PRIMARY KEY (user_id, tanggal, jenis)
);