const pool = require('./db');

const updates = [
  ['uploads/margherita.jpg', 'Margherita Pizza'],
  ['uploads/pepperoni.jpg', 'Pepperoni Pizza'],
  ['uploads/vegburger.jpg', 'Veg Burger'],
  ['uploads/baconburger.jpg', 'Double Bacon Burger'],
  ['uploads/fries.jpg', 'French Fries'],
  ['uploads/cola.jpg', 'Coca Cola'],
  ['uploads/coldcoffee.jpg', 'Cold Coffee'],
  ['uploads/cake.jpg', 'Chocolate Cake']
];

(async () => {
  try {
    for (const [url, name] of updates) {
      await pool.query('UPDATE products SET image_url = $1 WHERE name = $2', [url, name]);
    }
    console.log('Images mapped to DB');
  } catch (err) {
    console.error('Migration error:', err);
  } finally {
    pool.end();
  }
})();
