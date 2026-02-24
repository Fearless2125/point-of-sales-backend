const pool = require('./db');

const sampleProducts = [
  { name: 'Margherita Pizza', price: 12.99, stock: 50 },
  { name: 'Pepperoni Pizza', price: 14.99, stock: 40 },
  { name: 'Classic Cheeseburger', price: 9.99, stock: 100 },
  { name: 'Double Bacon Burger', price: 13.99, stock: 60 },
  { name: 'Coca Cola', price: 2.50, stock: 200 },
  { name: 'Orange Juice', price: 3.00, stock: 150 },
  { name: 'Iced Coffee', price: 4.50, stock: 80 },
  { name: 'Chocolate Cake', price: 6.50, stock: 30 },
  { name: 'Vanilla Ice Cream', price: 4.00, stock: 50 }
];

(async () => {
  try {
    for (const p of sampleProducts) {
      // Avoid duplicate names if run multiple times
      const check = await pool.query('SELECT * FROM products WHERE name = $1', [p.name]);
      if (check.rows.length === 0) {
        await pool.query(
          'INSERT INTO products (name, price, stock) VALUES ($1, $2, $3)',
          [p.name, p.price, p.stock]
        );
        console.log(`Added ${p.name}`);
      }
    }
    console.log("Sample products seeded successfully.");
  } catch (err) {
    console.error("Error seeding products:", err);
  } finally {
    pool.end();
  }
})();
