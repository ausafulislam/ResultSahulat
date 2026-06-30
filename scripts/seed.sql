-- Run after schema.sql to create the first admin user.
-- Generate a bcrypt hash first using:
--   node -e "console.log(require('bcryptjs').hashSync('your-password-here', 10))"

-- Then replace the hash below and run:
INSERT INTO admin_users (username, password_hash, role)
VALUES ('admin', '$2b$10$...REPLACE_WITH_REAL_HASH...', 'admin');
