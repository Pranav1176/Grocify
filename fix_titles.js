const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, 'public');
const files = fs.readdirSync(publicDir).filter(f => f.endsWith('.html'));

for (const file of files) {
  const filePath = path.join(publicDir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  // Replace anything between <title> and </title> with Grocify
  content = content.replace(/<title>.*?<\/title>/g, '<title>Grocify</title>');
  fs.writeFileSync(filePath, content);
}
console.log('Fixed all titles.');
