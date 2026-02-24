const pool = require('./db');

(async () => {
  try {
    const res = await pool.query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
    console.log("Tables in pos_db:");
    console.table(res.rows);
  } catch (err) {
    console.error("Error:", err);
  } finally {
    pool.end();
  }
})();
