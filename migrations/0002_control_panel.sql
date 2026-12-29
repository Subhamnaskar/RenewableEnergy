-- The admin is a separate account (scope -1) that runs the control panel and signs in on its own page.
-- The role column only allows teacher or student, so the admin's row is marked with is_admin instead.
-- Blocked people can't sign in.
ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN blocked INTEGER NOT NULL DEFAULT 0;
-- There is only ever one admin.
CREATE UNIQUE INDEX one_admin ON users(is_admin) WHERE is_admin = 1;

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- What admins changed, newest kept.
CREATE TABLE admin_log (
  id INTEGER PRIMARY KEY,
  admin TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
