require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ============================================
// Database Connection Pool
// ============================================
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'grocerydealdb2',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test DB connection
pool.getConnection()
  .then(conn => { console.log('✅ MySQL connected'); conn.release(); })
  .catch(err => console.error('❌ MySQL connection error:', err.message));

// ============================================
// JWT Middleware
// ============================================
const JWT_SECRET = process.env.JWT_SECRET || 'grocery_deals_secret';

function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch { return res.status(401).json({ error: 'Invalid token' }); }
}

function adminMiddleware(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}

function vendorOrAdminMiddleware(req, res, next) {
  if (req.user.role !== 'admin' && req.user.role !== 'vendor') return res.status(403).json({ error: 'Vendor or Admin access required' });
  next();
}

// ============================================
// AUTH ROUTES
// ============================================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, mobile, address, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email, and password are required' });

    const [existing] = await pool.query('SELECT User_ID FROM user WHERE Email = ?', [email]);
    if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' });

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO user (User_Name, mobile_no, Email, Address, password_hash, role) VALUES (?, ?, ?, ?, ?, ?)',
      [name, mobile || 0, email, address || '', password_hash, 'customer']
    );

    const token = jwt.sign({ id: result.insertId, email, role: 'customer', name }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: { id: result.insertId, name, email, role: 'customer' } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const [users] = await pool.query('SELECT * FROM user WHERE Email = ?', [email]);
    if (users.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const user = users[0];
    if (!user.password_hash) return res.status(401).json({ error: 'Account not set up for login. Please register.' });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user.User_ID, email: user.Email, role: user.role || 'customer', name: user.User_Name, vendor_id: user.vendor_id },
      JWT_SECRET, { expiresIn: '7d' }
    );
    res.json({ token, user: { id: user.User_ID, name: user.User_Name, email: user.Email, role: user.role || 'customer', vendor_id: user.vendor_id } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT User_ID, User_Name, mobile_no, Email, Address, role, vendor_id, created_at FROM user WHERE User_ID = ?', [req.user.id]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(users[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// PRODUCT ROUTES
// ============================================
app.get('/api/products', async (req, res) => {
  try {
    const { search, category, sort, limit } = req.query;
    let sql = 'SELECT * FROM product WHERE 1=1';
    const params = [];

    if (search) { sql += ' AND (Product_name LIKE ? OR brand LIKE ? OR description LIKE ?)'; params.push(`%${search}%`, `%${search}%`, `%${search}%`); }
    if (category) { sql += ' AND Category = ?'; params.push(category); }

    if (sort === 'price_asc') sql += ' ORDER BY price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY price DESC';
    else if (sort === 'name') sql += ' ORDER BY Product_name ASC';
    else sql += ' ORDER BY Product_id DESC';

    if (limit) { sql += ' LIMIT ?'; params.push(parseInt(limit)); }

    const [products] = await pool.query(sql, params);
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/products/categories', async (req, res) => {
  try {
    const [cats] = await pool.query('SELECT DISTINCT Category FROM product ORDER BY Category');
    res.json(cats.map(c => c.Category));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM product WHERE Product_id = ?', [req.params.id]);
    if (products.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(products[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/products', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { Product_name, brand, Category, description, price, stock, weight, image_url } = req.body;
    const [result] = await pool.query(
      'INSERT INTO product (Product_name, brand, Category, description, price, stock, weight, image_url) VALUES (?,?,?,?,?,?,?,?)',
      [Product_name, brand, Category, description || '', price || 0, stock || 0, weight || '', image_url || '']
    );
    res.status(201).json({ id: result.insertId, message: 'Product created' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/products/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { Product_name, brand, Category, description, price, stock, weight, image_url } = req.body;
    await pool.query(
      'UPDATE product SET Product_name=?, brand=?, Category=?, description=?, price=?, stock=?, weight=?, image_url=? WHERE Product_id=?',
      [Product_name, brand, Category, description, price, stock, weight, image_url, req.params.id]
    );
    res.json({ message: 'Product updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/products/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM product WHERE Product_id = ?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// VENDOR ROUTES
// ============================================
app.get('/api/vendors', async (req, res) => {
  try {
    const [vendors] = await pool.query('SELECT * FROM vendor ORDER BY Vendor_name');
    res.json(vendors);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/vendors/:id', async (req, res) => {
  try {
    const [vendors] = await pool.query('SELECT * FROM vendor WHERE Vendor_id = ?', [req.params.id]);
    if (vendors.length === 0) return res.status(404).json({ error: 'Vendor not found' });
    res.json(vendors[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/vendors', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { Vendor_id, Vendor_name, store_name, location, rating, contact } = req.body;
    await pool.query(
      'INSERT INTO vendor (Vendor_id, Vendor_name, store_name, location, rating, contact) VALUES (?,?,?,?,?,?)',
      [Vendor_id, Vendor_name, store_name, location, rating || 4.0, contact || '']
    );
    res.status(201).json({ message: 'Vendor created' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/vendors/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { Vendor_name, store_name, location, rating, contact } = req.body;
    await pool.query(
      'UPDATE vendor SET Vendor_name=?, store_name=?, location=?, rating=?, contact=? WHERE Vendor_id=?',
      [Vendor_name, store_name, location, rating, contact, req.params.id]
    );
    res.json({ message: 'Vendor updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/vendors/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    await pool.query('DELETE FROM vendor WHERE Vendor_id = ?', [req.params.id]);
    res.json({ message: 'Vendor deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// DEAL ROUTES
// ============================================
app.get('/api/deals', async (req, res) => {
  try {
    const { active, product_id, vendor_id, sort } = req.query;
    let sql = `SELECT d.*, p.Product_name, p.brand, p.Category, p.image_url, p.weight,
               v.Vendor_name, v.store_name, v.location as vendor_location,
               ROUND(d.Price - (d.Price * d.Discount / 100), 2) as final_price
               FROM deals d
               LEFT JOIN product p ON d.Product_id = p.Product_id
               LEFT JOIN vendor v ON d.Vendor_id = v.Vendor_id WHERE 1=1`;
    const params = [];

    if (active === 'true') { sql += ' AND d.End_date >= CURDATE() AND d.Start_date <= CURDATE()'; }
    if (active === 'false') { sql += ' AND d.End_date < CURDATE()'; }
    if (product_id) { sql += ' AND d.Product_id = ?'; params.push(product_id); }
    if (vendor_id) { sql += ' AND d.Vendor_id = ?'; params.push(vendor_id); }

    if (sort === 'discount_desc') sql += ' ORDER BY d.Discount DESC';
    else if (sort === 'price_asc') sql += ' ORDER BY final_price ASC';
    else if (sort === 'price_desc') sql += ' ORDER BY final_price DESC';
    else sql += ' ORDER BY d.Deal_id DESC';

    const [deals] = await pool.query(sql, params);
    res.json(deals);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/deals/best', async (req, res) => {
  try {
    const [deals] = await pool.query(`
      SELECT bd.*, p.Product_name, p.brand, p.Category, p.image_url, p.weight, p.price as original_price,
             v.Vendor_name, v.store_name, v.location as vendor_location
      FROM best_deal1 bd
      LEFT JOIN product p ON bd.Product_id = p.Product_id
      LEFT JOIN deals d ON d.Product_id = bd.Product_id AND ROUND(d.Price - (d.Price * d.Discount / 100), 2) = bd.Best_price
      LEFT JOIN vendor v ON d.Vendor_id = v.Vendor_id
      GROUP BY bd.Deal_id
      ORDER BY bd.Deal_id DESC
    `);
    res.json(deals);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/deals', authMiddleware, vendorOrAdminMiddleware, async (req, res) => {
  try {
    let { Price, Discount, Start_date, End_date, Product_id, Vendor_id } = req.body;
    if (req.user.role === 'vendor') Vendor_id = req.user.vendor_id; // Force own vendor_id

    const [result] = await pool.query(
      'INSERT INTO deals (Price, Discount, Start_date, End_date, Product_id, Vendor_id) VALUES (?,?,?,?,?,?)',
      [Price, Discount, Start_date, End_date, Product_id, Vendor_id]
    );
    res.status(201).json({ id: result.insertId, message: 'Deal created' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/deals/:id', authMiddleware, vendorOrAdminMiddleware, async (req, res) => {
  try {
    let { Price, Discount, Start_date, End_date, Product_id, Vendor_id } = req.body;
    if (req.user.role === 'vendor') {
      const [existing] = await pool.query('SELECT Vendor_id FROM deals WHERE Deal_id = ?', [req.params.id]);
      if (existing.length === 0 || existing[0].Vendor_id !== req.user.vendor_id) return res.status(403).json({ error: 'Unauthorized to edit this deal' });
      Vendor_id = req.user.vendor_id; // Force own vendor_id
    }

    await pool.query(
      'UPDATE deals SET Price=?, Discount=?, Start_date=?, End_date=?, Product_id=?, Vendor_id=? WHERE Deal_id=?',
      [Price, Discount, Start_date, End_date, Product_id, Vendor_id, req.params.id]
    );
    res.json({ message: 'Deal updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/deals/:id', authMiddleware, vendorOrAdminMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'vendor') {
      const [existing] = await pool.query('SELECT Vendor_id FROM deals WHERE Deal_id = ?', [req.params.id]);
      if (existing.length === 0 || existing[0].Vendor_id !== req.user.vendor_id) return res.status(403).json({ error: 'Unauthorized to delete this deal' });
    }
    await pool.query('DELETE FROM deals WHERE Deal_id = ?', [req.params.id]);
    res.json({ message: 'Deal deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// ORDER ROUTES
// ============================================
app.post('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { items, address } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ error: 'No items in order' });

    const amount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const [result] = await pool.query(
      'INSERT INTO orders (Amount, Order_Date, User_id, status, address) VALUES (?, CURDATE(), ?, ?, ?)',
      [amount, req.user.id, 'pending', address || '']
    );

    for (const item of items) {
      await pool.query(
        'INSERT INTO order_details (Order_ID, Product_Name, Brand, Quantity) VALUES (?, ?, ?, ?)',
        [result.insertId, item.name, item.brand || '', item.quantity]
      );
      // Reduce stock
      await pool.query('UPDATE product SET stock = stock - ? WHERE Product_id = ?', [item.quantity, item.product_id]);
    }

    res.status(201).json({ order_id: result.insertId, amount, message: 'Order placed successfully' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const [orders] = await pool.query(
      'SELECT * FROM orders WHERE User_id = ? ORDER BY Order_id DESC', [req.user.id]
    );
    for (const order of orders) {
      const [details] = await pool.query('SELECT * FROM order_details WHERE Order_ID = ?', [order.Order_id]);
      order.items = details;
    }
    res.json(orders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/orders/all', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [orders] = await pool.query(`
      SELECT o.*, u.User_Name, u.Email
      FROM orders o
      LEFT JOIN user u ON o.User_id = u.User_ID
      ORDER BY o.Order_id DESC
    `);
    for (const order of orders) {
      const [details] = await pool.query('SELECT * FROM order_details WHERE Order_ID = ?', [order.Order_id]);
      order.items = details;
    }
    res.json(orders);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/orders/:id/status', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE orders SET status = ? WHERE Order_id = ?', [status, req.params.id]);
    res.json({ message: 'Order status updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// USER MANAGEMENT (Admin)
// ============================================
app.get('/api/users', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [users] = await pool.query('SELECT User_ID, User_Name, mobile_no, Email, Address, role, created_at FROM user ORDER BY User_ID');
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const { User_Name, mobile_no, Email, Address, role } = req.body;
    await pool.query(
      'UPDATE user SET User_Name=?, mobile_no=?, Email=?, Address=?, role=? WHERE User_ID=?',
      [User_Name, mobile_no, Email, Address, role, req.params.id]
    );
    res.json({ message: 'User updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/users/:id', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    if (req.params.id == req.user.id) return res.status(400).json({ error: 'Cannot delete yourself' });
    await pool.query('DELETE FROM user WHERE User_ID = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// Update own profile
app.put('/api/profile', authMiddleware, async (req, res) => {
  try {
    const { User_Name, mobile_no, Address } = req.body;
    await pool.query(
      'UPDATE user SET User_Name=?, mobile_no=?, Address=? WHERE User_ID=?',
      [User_Name, mobile_no, Address, req.user.id]
    );
    res.json({ message: 'Profile updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// ANALYTICS ROUTES
// ============================================
app.get('/api/analytics/summary', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM user');
    const [[{ totalProducts }]] = await pool.query('SELECT COUNT(*) as totalProducts FROM product');
    const [[{ totalOrders }]] = await pool.query('SELECT COUNT(*) as totalOrders FROM orders');
    const [[{ totalRevenue }]] = await pool.query('SELECT COALESCE(SUM(Amount), 0) as totalRevenue FROM orders');
    const [[{ totalVendors }]] = await pool.query('SELECT COUNT(*) as totalVendors FROM vendor');
    const [[{ activeDeals }]] = await pool.query('SELECT COUNT(*) as activeDeals FROM deals WHERE End_date >= CURDATE()');
    const [[{ lowStock }]] = await pool.query('SELECT COUNT(*) as lowStock FROM product WHERE stock < 20');

    res.json({ totalUsers, totalProducts, totalOrders, totalRevenue, totalVendors, activeDeals, lowStock });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/analytics/revenue-chart', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT DATE_FORMAT(Order_Date, '%Y-%m') as month, SUM(Amount) as revenue, COUNT(*) as orders
      FROM orders
      GROUP BY DATE_FORMAT(Order_Date, '%Y-%m')
      ORDER BY month
    `);
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/analytics/top-products', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT od.Product_Name, SUM(od.Quantity) as total_sold
      FROM order_details od
      GROUP BY od.Product_Name
      ORDER BY total_sold DESC
      LIMIT 10
    `);
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/analytics/category-distribution', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT Category, COUNT(*) as count FROM product GROUP BY Category ORDER BY count DESC
    `);
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/analytics/inventory', authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [data] = await pool.query(`
      SELECT Product_id, Product_name, brand, stock,
        CASE
          WHEN stock = 0 THEN 'out_of_stock'
          WHEN stock < 20 THEN 'low'
          WHEN stock < 50 THEN 'medium'
          ELSE 'high'
        END as status
      FROM product ORDER BY stock ASC
    `);
    res.json(data);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// SPA Fallback — serve index.html for non-API routes
// ============================================
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    const page = req.path.substring(1) || 'index';
    const filePath = path.join(__dirname, 'public', `${page}.html`);
    res.sendFile(filePath, err => {
      if (err) res.sendFile(path.join(__dirname, 'public', 'index.html'));
    });
  }
});

// ============================================
// Start Server
// ============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Grocify server running at http://localhost:${PORT}`);
});
