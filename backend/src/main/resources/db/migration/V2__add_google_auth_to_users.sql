ALTER TABLE users MODIFY COLUMN password_hash VARCHAR(100) NULL;
ALTER TABLE users ADD COLUMN google_sub VARCHAR(255) NULL;
CREATE UNIQUE INDEX uk_users_google_sub ON users (google_sub);
