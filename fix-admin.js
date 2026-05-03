require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function fixAdminPassword() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grocerydealdb2',
    port: process.env.DB_PORT || 3306
  });

  try {
    const password = 'password123';
    const hash = await bcrypt.hash(password, 10);
    console.log(`Generated new hash for admin: ${hash}`);

    const [result] = await pool.query(
      'UPDATE user SET password_hash = ?, role = "admin" WHERE Email = "pranav@gmail.com"',
      [hash]
    );

    console.log(`Rows affected: ${result.affectedRows}`);
    if (result.affectedRows === 0) {
      console.log('Admin user not found by email, trying by ID 1...');
      const [result2] = await pool.query(
        'UPDATE user SET password_hash = ?, role = "admin" WHERE User_ID = 1',
        [hash]
      );
      console.log(`Rows affected (by ID): ${result2.affectedRows}`);
    }

    process.exit(0);
  } catch (err) {
    console.error('Error fixing password:', err);
    process.exit(1);
  }
}

fixAdminPassword();
