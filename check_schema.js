const pool = require('./db');

(async () => {
  try {
    const check = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'products'
    `);
    console.log("Columns in 'products' table:");
    check.rows.forEach(r => console.log(`- ${r.column_name} (${r.data_type})`));
  } catch (err) {
    console.error(err);
  } finally {
    pool.end();
  }
})();
