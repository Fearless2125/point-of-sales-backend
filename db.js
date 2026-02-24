const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  connectionString: `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/POS_System`
});

module.exports = pool;
