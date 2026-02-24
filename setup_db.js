const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const setupDatabase = async () => {
  // Connect to default 'postgres' database to create the new db
  const client = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: 'postgres',
  });

  try {
    await client.connect();
    const dbName = process.env.DB_NAME || 'pos_db';
    
    // Check if db exists
    const res = await client.query(`SELECT datname FROM pg_catalog.pg_database WHERE lower(datname) = lower('${dbName}')`);
    if (res.rowCount === 0) {
      console.log(`Creating database ${dbName}...`);
      await client.query(`CREATE DATABASE "${dbName}"`);
      console.log('Database created successfully.');
    } else {
      console.log('Database already exists.');
    }
  } catch (err) {
    console.error('Error creating database:', err.stack);
  } finally {
    await client.end();
  }

  // Connect to the newly created pos_db and run init.sql
  const posClient = new Client({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'pos_db',
  });

  try {
    await posClient.connect();
    const sqlPath = path.join(__dirname, 'init.sql');
    const sqlFile = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('Running init.sql...');
    await posClient.query(sqlFile);
    console.log('Tables created successfully.');
  } catch (err) {
    console.error('Error creating tables:', err.stack);
  } finally {
    await posClient.end();
  }
};

setupDatabase();
