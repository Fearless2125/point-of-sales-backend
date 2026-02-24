const pool = require('./db');

const seedProducts = [
  { name: 'Chocolate Cake', price: 6.50, category: 'Desserts', stock: 50, image_url: 'cake.jpg' },
  { name: 'Cold Coffee', price: 4.50, category: 'Drinks', stock: 60, image_url: 'coldcoffee.jpg' },
  { name: 'Coca Cola', price: 2.50, category: 'Drinks', stock: 100, image_url: 'cola.jpg' },
  { name: 'French Fries', price: 3.50, category: 'Burgers', stock: 80, image_url: 'fries.jpg' },
  { name: 'Double Bacon Burger', price: 8.50, category: 'Burgers', stock: 40, image_url: 'baconburger.jpg' },
  { name: 'Veg Burger', price: 6.50, category: 'Burgers', stock: 45, image_url: 'vegburger.jpg' },
  { name: 'Pepperoni Pizza', price: 12.00, category: 'Pizza', stock: 30, image_url: 'pepperoni.jpg' },
  { name: 'Margherita Pizza', price: 10.00, category: 'Pizza', stock: 35, image_url: 'margherita.jpg' },
];

(async () => {
  try {
    // Modify existing table safely without creating a new one
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS category VARCHAR(100);`);
    await pool.query(`ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url VARCHAR(255);`);
    
    // Clear old products to avoid duplicates in POS_System
    await pool.query('DELETE FROM products;');

    for (const p of seedProducts) {
      await pool.query(
        'INSERT INTO products (name, price, category, stock, image_url) VALUES ($1, $2, $3, $4, $5)',
        [p.name, p.price, p.category, p.stock, p.image_url]
      );
      console.log(`Added ${p.name}`);
    }
    console.log("Database seeded successfully with new structure.");
  } catch (err) {
    console.error("Error seeding database:", err);
  } finally {
    pool.end();
  }
})();
