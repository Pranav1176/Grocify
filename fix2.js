const http = require('https');
const mysql = require('mysql2/promise');
require('dotenv').config();

const images = {
  'Toor Dal': '1585996895885-e1352e505043',
  'Green Tea': '1556679343-c7306c1976bc',
  'Olive Oil': '1474979266404-7eaacdc948fb',
  'Honey': '1587049352851-8d4e8913478d', // verified honey jar
  'Oats': '1517673400267-0251440c45dc',
  'Peanut Butter': '1584916201218-f4242ceb4809', // let's use peanut butter
  'Basmati Rice': '1586201375761-83865001e31c',
  'Pasta': '1551462147-ff29053bfc14',
  'Dark Chocolate': '1481391319762-47dff72954d9',
  'Almond Milk': '1550583724-b2692b85b150',
  'Sugar': '1581428982868-e410dd40d0f4',
  'Milk': '1563636619-e9143da7973b',
  'Sunflower Oil': '1474979266404-7eaacdc948fb',
  'Wheat Flour': '1509440159596-0249088772ff'
};

async function checkImages() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grocerydealdb2',
  });

  // Use a generic food image if specific ones fail or are wrong
  const genericFood = '1495102033644-24545bc61738'; // generic healthy food

  for (const [name, id] of Object.entries(images)) {
    const url = `https://images.unsplash.com/photo-${id}?w=400&q=80`;
    await pool.query('UPDATE product SET image_url = ? WHERE Product_name = ?', [url, name]);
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
