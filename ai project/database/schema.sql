-- Canonical table definitions are in backend/app/models.py; create via SQLAlchemy or migrations.
CREATE DATABASE IF NOT EXISTS campus CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campus;
-- On API startup SQLAlchemy creates normalized tables, foreign keys and uniqueness constraints.
