const mysql = require('mysql2/promise');
require('dotenv').config();

const images = {
  'Toor Dal': 'https://loremflickr.com/400/300/lentils,food/all',
  'Green Tea': 'https://loremflickr.com/400/300/greentea,cup/all',
  'Olive Oil': 'https://loremflickr.com/400/300/oliveoil,bottle/all',
  'Honey': 'https://loremflickr.com/400/300/honey,jar/all',
  'Oats': 'https://loremflickr.com/400/300/oats,bowl/all',
  'Peanut Butter': 'https://loremflickr.com/400/300/peanutbutter,jar/all',
  'Basmati Rice': 'https://loremflickr.com/400/300/rice,bowl/all',
  'Pasta': 'https://loremflickr.com/400/300/pasta,food/all',
  'Dark Chocolate': 'https://loremflickr.com/400/300/darkchocolate,food/all',
  'Almond Milk': 'https://loremflickr.com/400/300/almondmilk,glass/all',
  'Sugar': 'https://loremflickr.com/400/300/sugar,cubes/all',
  'Milk': 'https://loremflickr.com/400/300/milk,bottle/all',
  'Sunflower Oil': 'https://loremflickr.com/400/300/cookingoil,bottle/all',
  'Wheat Flour': 'https://loremflickr.com/400/300/flour,bag/all'
};

async function checkImages() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grocerydealdb2',
  });

  for (const [name, url] of Object.entries(images)) {
    // adding a random cache buster so loremflickr doesn't repeat same image
    const finalUrl = url + '?random=' + Math.floor(Math.random() * 1000);
    await pool.query('UPDATE product SET image_url = ? WHERE Product_name = ?', [finalUrl, name]);
  }
  
  // Also fix "Grocify" in app.js
  const fs = require('fs');
  const appJsPath = './public/js/app.js';
  let appJs = fs.readFileSync(appJsPath, 'utf8');
  appJs = appJs.replace(/<span>Grocery<\/span>Deals/g, '<span>Groci</span>fy');
  fs.writeFileSync(appJsPath, appJs);

  console.log('Fixed DB images and app.js logo');
  process.exit(0);
}

checkImages();
