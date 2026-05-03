-- ============================================
-- Online Grocery Deal Management System
-- Enhanced Database Schema
-- Database: grocerydealdb2
-- ============================================

-- Add password and role to user table for authentication
ALTER TABLE `user` ADD COLUMN `password_hash` VARCHAR(255) DEFAULT NULL;
ALTER TABLE `user` ADD COLUMN `role` ENUM('customer','admin') DEFAULT 'customer';
ALTER TABLE `user` ADD COLUMN `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add enriched fields to product table
ALTER TABLE `product` ADD COLUMN `description` TEXT DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `price` DECIMAL(10,2) DEFAULT 0.00;
ALTER TABLE `product` ADD COLUMN `stock` INT DEFAULT 100;
ALTER TABLE `product` ADD COLUMN `image_url` VARCHAR(500) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `weight` VARCHAR(50) DEFAULT NULL;
ALTER TABLE `product` ADD COLUMN `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

-- Add status and address to orders
ALTER TABLE `orders` ADD COLUMN `status` ENUM('pending','confirmed','shipped','delivered','cancelled') DEFAULT 'pending';
ALTER TABLE `orders` ADD COLUMN `address` VARCHAR(500) DEFAULT NULL;

-- Add rating to vendor
ALTER TABLE `vendor` ADD COLUMN `rating` DECIMAL(2,1) DEFAULT 4.0;
ALTER TABLE `vendor` ADD COLUMN `contact` VARCHAR(20) DEFAULT NULL;

-- Set default password for existing users (password: "password123")
UPDATE `user` SET password_hash = '$2a$10$7eFqloHGpF.btjuMz0gbq.N0Ls3YL..2BiYi1ckL90.FqY5OPvEkO' WHERE password_hash IS NULL OR User_ID = 1;

-- Make Pranav an admin
UPDATE `user` SET role = 'admin' WHERE User_ID = 1;

-- Add descriptions, prices, stock, and weights to existing products
UPDATE `product` SET description = 'Premium long-grain Basmati rice, perfect for biryani and pulao.', price = 55.00, stock = 150, weight = '1 kg', image_url = 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400' WHERE Product_id = 1;
UPDATE `product` SET description = 'Pure refined sunflower oil, rich in Vitamin E.', price = 120.00, stock = 80, weight = '1 L', image_url = 'https://images.unsplash.com/photo-1474979266404-7eaacdc948fb?w=400' WHERE Product_id = 2;
UPDATE `product` SET description = 'Fresh toned milk, pasteurized and homogenized.', price = 48.00, stock = 200, weight = '500 ml', image_url = 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400' WHERE Product_id = 3;
UPDATE `product` SET description = 'Fine grain sulphurless white sugar.', price = 60.00, stock = 120, weight = '1 kg', image_url = 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=400' WHERE Product_id = 4;
UPDATE `product` SET description = 'Whole wheat atta made from finest MP wheat.', price = 65.00, stock = 90, weight = '1 kg', image_url = 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400' WHERE Product_id = 5;

-- Insert additional products
INSERT INTO `product` (Product_name, brand, Category, description, price, stock, weight, image_url) VALUES
('Toor Dal', 'Tata Sampann', 'Pulses', 'Unpolished toor dal, rich in protein.', 140.00, 75, '1 kg', 'https://images.unsplash.com/photo-1585996895885-e1352e505043?w=400'),
('Green Tea', 'Organic India', 'Beverages', 'Tulsi green tea bags, antioxidant rich.', 180.00, 60, '25 bags', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400'),
('Olive Oil', 'Borges', 'Oil', 'Extra virgin olive oil, cold pressed.', 450.00, 40, '500 ml', 'https://images.unsplash.com/photo-1474979266404-7eaacdc948fb?w=400'),
('Honey', 'Dabur', 'Sweeteners', 'Pure raw honey, natural immunity booster.', 250.00, 55, '500 g', 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400'),
('Oats', 'Quaker', 'Grains', 'Rolled oats, high in fiber.', 120.00, 100, '1 kg', 'https://images.unsplash.com/photo-1517673400267-0251440c45dc?w=400'),
('Peanut Butter', 'Pintola', 'Spreads', 'All-natural crunchy peanut butter.', 320.00, 45, '350 g', 'https://images.unsplash.com/photo-1598511796432-32663d0875bd?w=400'),
('Basmati Rice', 'Daawat', 'Grains', 'Traditional Basmati rice with long grains.', 95.00, 110, '1 kg', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400'),
('Pasta', 'Barilla', 'Grains', 'Durum wheat semolina pasta.', 85.00, 70, '500 g', 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=400'),
('Dark Chocolate', 'Amul', 'Snacks', 'Premium 75% dark chocolate.', 100.00, 90, '150 g', 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?w=400'),
('Almond Milk', 'Sofit', 'Dairy', 'Unsweetened almond milk, dairy-free.', 160.00, 35, '1 L', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400');

-- Insert additional active deals
INSERT INTO `deals` (Price, Discount, Start_date, End_date, Product_id, Vendor_id) VALUES
(130.00, 12, '2026-04-15', '2026-06-15', 6, 'V1'),
(170.00, 8, '2026-04-20', '2026-06-20', 7, 'V2'),
(420.00, 15, '2026-05-01', '2026-07-01', 8, 'V3'),
(230.00, 10, '2026-05-01', '2026-06-30', 9, 'V4'),
(110.00, 5, '2026-04-25', '2026-06-25', 10, 'V5'),
(50.00, 10, '2026-05-01', '2026-06-30', 1, 'V3'),
(115.00, 12, '2026-05-01', '2026-06-30', 2, 'V1'),
(45.00, 6, '2026-05-01', '2026-06-15', 3, 'V2'),
(55.00, 8, '2026-05-01', '2026-06-30', 4, 'V1'),
(60.00, 10, '2026-05-01', '2026-06-30', 5, 'V4'),
(88.00, 8, '2026-05-01', '2026-06-30', 12, 'V2'),
(310.00, 5, '2026-05-01', '2026-06-30', 11, 'V3'),
(80.00, 15, '2026-05-01', '2026-07-15', 13, 'V5'),
(92.00, 10, '2026-05-01', '2026-06-30', 14, 'V1'),
(148.00, 8, '2026-05-01', '2026-06-30', 15, 'V4');

-- Update best_deal1 with more entries
INSERT INTO `best_deal1` (Product_id, Best_price) VALUES
(5, 60), (6, 130), (7, 170), (8, 420), (9, 230), (10, 110);

-- Set ratings on vendors
UPDATE `vendor` SET rating = 4.5, contact = '9876543210' WHERE Vendor_id = 'V1';
UPDATE `vendor` SET rating = 4.2, contact = '9876543211' WHERE Vendor_id = 'V2';
UPDATE `vendor` SET rating = 4.7, contact = '9876543212' WHERE Vendor_id = 'V3';
UPDATE `vendor` SET rating = 4.0, contact = '9876543213' WHERE Vendor_id = 'V4';
UPDATE `vendor` SET rating = 4.3, contact = '9876543214' WHERE Vendor_id = 'V5';
