// ===========================================
// db.js - Verbind met PostgreSQL (Supabase)
// ===========================================
// LET OP: In Railway zet je DATABASE_URL, in Supabase kopieer je de
// connection string onder "Project Settings" -> "Database".

const { Pool } = require("pg");

//const pool = new Pool({ <-- deze voor RENDER;
//  connectionString: process.env.DATABASE_URL,
//  ssl: {
//    rejectUnauthorized: false, // nodig voor Render
//  },
//});


const useSSL = process.env.PGSSLMODE === "require";
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error('DATABASE_URL ontbreekt. Zorg dat backend/.env bestaat.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: useSSL ? { rejectUnauthorized: false } : false,
});

module.exports = pool;

const masked = (process.env.DATABASE_URL || '').replace(/:(.*?)@/, ':***@');
console.log('DATABASE_URL =', masked || '(LEEG)');
(async () => {
  try {
    const { rows } = await pool.query('select 1 as ok');
    console.log('DB ok:', rows[0].ok === 1);
  } catch (e) {
    console.error('Kon niet loggen naar DB:', e.message);
  }
})();