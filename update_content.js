const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const publicDir = path.join(__dirname, 'public');
const filesToUpdate = [];

function findFiles(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findFiles(fullPath);
    } else if (fullPath.endsWith('.html') || fullPath.endsWith('.js') || fullPath.endsWith('.css')) {
      filesToUpdate.push(fullPath);
    }
  }
}
findFiles(publicDir);
filesToUpdate.push(path.join(__dirname, 'server.js'));

for (const file of filesToUpdate) {
  let content = fs.readFileSync(file, 'utf8');
  
  // Replace names
  content = content.replace(/GroceryDeals/g, 'Grocify');
  content = content.replace(/Grocery Deals/g, 'Grocify');
  content = content.replace(/<span style="color:var\(--primary\)">Grocery<\/span>Deals/g, '<span style="color:var(--primary)">Groci</span>fy');
  content = content.replace(/Grocery Deals server running/g, 'Grocify server running');
  content = content.replace(/Grocery Deals - Shared App Utilities/g, 'Grocify - Shared App Utilities');
  
  fs.writeFileSync(file, content);
}
console.log('Website name updated to Grocify across all files.');

async function updateImages() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grocerydealdb2',
    port: process.env.DB_PORT || 3306
  });

  const updates = [
    { name: 'Sugar', img: 'https://images.unsplash.com/photo-1581428982868-e410dd40d0f4?w=400' }, // actual sugar cubes/bowl
    { name: 'Honey', img: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400' }, // actual honey jar
    { name: 'Wheat Flour', img: 'https://images.unsplash.com/photo-1508338712271-40539c947a8b?w=400' }, // flour
    { name: 'Toor Dal', img: 'https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=400' }, // lentils
    { name: 'Sunflower Oil', img: 'https://images.unsplash.com/photo-1474979266404-7eaacdc948fb?w=400' }, // olive oil is close enough, let's find cooking oil:
    { name: 'Olive Oil', img: 'https://images.unsplash.com/photo-1474979266404-7eaacdc948fb?w=400' }, // actual olive oil
    { name: 'Peanut Butter', img: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?w=400' }, // actual peanut butter jar
    { name: 'Milk', img: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400' }, // actual milk
    { name: 'Oats', img: 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=400' }, // oats
    { name: 'Basmati Rice', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400' }, // rice
    { name: 'Rice', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400' }, // rice
    { name: 'Pasta', img: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400' }, // pasta
    { name: 'Dark Chocolate', img: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=400' }, // chocolate
    { name: 'Almond Milk', img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400' }, // almond milk
    { name: 'Green Tea', img: 'https://images.unsplash.com/photo-1627435601361-ec25f5b1d0e5?w=400' } // green tea bag/cup
  ];

  for (const p of updates) {
    await pool.query('UPDATE product SET image_url = ? WHERE Product_name = ?', [p.img, p.name]);
  }
  
  console.log('Product images updated.');
  process.exit(0);
}

updateImages();
