const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function fixVendorLogin() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grocerydealdb2',
  });

  // 1. Fix password
  const password_hash = await bcrypt.hash('password123', 10);
  await pool.query('UPDATE user SET password_hash = ? WHERE Email = ?', [password_hash, 'vendor1@grocify.com']);
  console.log('Fixed vendor password.');

  // 2. Fix the website title (logo) in app.js
  const fs = require('fs');
  const appJsPath = './public/js/app.js';
  let appJs = fs.readFileSync(appJsPath, 'utf8');
  // Replace <span>Groci</span>fy with Grocify
  appJs = appJs.replace(/<span>Groci<\/span>fy/g, 'Grocify');
  fs.writeFileSync(appJsPath, appJs);
  console.log('Fixed logo in app.js.');

  process.exit(0);
}

fixVendorLogin();
