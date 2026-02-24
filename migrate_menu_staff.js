const pool = require('./db');
const bcrypt = require('bcrypt');

const sampleProducts = [
  { name: 'Margherita Pizza', price: 12.99, stock: 50, category: 'Pizza', image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500&q=80', description: 'Classic cheese and tomato pizza' },
  { name: 'Pepperoni Pizza', price: 14.99, stock: 40, category: 'Pizza', image_url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&q=80', description: 'Topped with generous slices of pepperoni' },
  { name: 'Veg Burger', price: 8.99, stock: 100, category: 'Burgers', image_url: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?w=500&q=80', description: 'Delicious vegetable patty with fresh greens' },
  { name: 'Double Bacon Burger', price: 13.99, stock: 60, category: 'Burgers', image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&q=80', description: 'Juicy beef patties with crispy bacon' },
  { name: 'French Fries', price: 4.99, stock: 150, category: 'Sides', image_url: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=500&q=80', description: 'Crispy golden french fries' },
  { name: 'Coca Cola', price: 2.50, stock: 200, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80', description: 'Chilled carbonated soft drink' },
  { name: 'Cold Coffee', price: 4.50, stock: 80, category: 'Drinks', image_url: 'https://images.unsplash.com/photo-1517701550927-30cfcb64ac45?w=500&q=80', description: 'Refreshing iced coffee' },
  { name: 'Chocolate Cake', price: 6.50, stock: 30, category: 'Desserts', image_url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=500&q=80', description: 'Rich chocolate layer cake' }
];

(async () => {
  try {
    // 1. Staff Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS staff (
        id SERIAL PRIMARY KEY,
        staff_id VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Add columns to existing products table if they don't exist
    await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100) DEFAULT 'Food';");
    await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url TEXT;");
    await pool.query("ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;");
    
    // Seed Staff
    const staffCheck = await pool.query("SELECT * FROM staff WHERE staff_id = 'STAFF-100'");
    if (staffCheck.rows.length === 0) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash('1234', salt);
      await pool.query("INSERT INTO staff (staff_id, name, password) VALUES ($1, $2, $3)", ['STAFF-100', 'John Doe', hash]);
      console.log("Seeded basic staff login: ID=STAFF-100, PW=1234");
    }

    // Seed Food Items
    await pool.query("DELETE FROM products"); // Clear old generic items
    for (const p of sampleProducts) {
      await pool.query(
        'INSERT INTO products (name, price, stock, category, image_url, description) VALUES ($1, $2, $3, $4, $5, $6)',
        [p.name, p.price, p.stock, p.category, p.image_url, p.description]
      );
    }
    console.log("Restaurant menu products seeded successfully.");
  } catch (err) {
    console.error("Error migrating DB:", err);
  } finally {
    pool.end();
  }
})();
