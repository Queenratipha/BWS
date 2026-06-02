const bcrypt = require('bcryptjs');
const db = require('./db');

async function seed() {
  const username = 'admin';
  const password = 'Admin@DAB2026!';
  const hashed = await bcrypt.hash(password, 12);
  try {
    await db.query('INSERT INTO users (Username, Password) VALUES (?, ?)', [username, hashed]);
    console.log('Admin user created.');
    console.log('Username: admin');
    console.log('Password: Admin@DAB2026!');
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      console.log('Admin user already exists.');
    } else {
      console.error(err.message);
    }
  }
  process.exit();
}

seed();
