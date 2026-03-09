const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();

// 1. CORS Setup - Vercel URL-ah allow panna
app.use(cors({
  origin: 'https://test-kappa-ashen-71.vercel.app' 
}));

app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false } // Render Postgres-ku ithu rumba mukkiyam
});

// Setup Route - Table create panna
app.get('/setup', async (req, res) => {
  try {
    await pool.query('CREATE TABLE IF NOT EXISTS members (id SERIAL PRIMARY KEY, name VARCHAR(100) NOT NULL, phone VARCHAR(15), loan_amount NUMERIC(10, 2), status VARCHAR(20) DEFAULT \'Active\')');
    res.status(200).send("Table 'members' ready!");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all members
app.get('/members', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM members ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new member
app.post('/members', async (req, res) => {
  const { name, phone, loan_amount, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO members (name, phone, loan_amount, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, phone, loan_amount, status || 'Active']
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update member
app.put('/members/:id', async (req, res) => {
  const { id } = req.params;
  const { name, phone, loan_amount, status } = req.body;
  try {
    await pool.query(
      'UPDATE members SET name=$1, phone=$2, loan_amount=$3, status=$4 WHERE id=$5',
      [name, phone, loan_amount, status, id]
    );
    res.send("Updated!");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete member
app.delete('/members/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM members WHERE id = $1', [req.params.id]);
    res.send("Deleted!");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Dynamic Port - Render-ku ithu kandippa venum
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));