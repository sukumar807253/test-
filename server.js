const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Setup Route - Table-ah fresh-ah create panna
app.get('/setup', async (req, res) => {
  try {
    await pool.query('DROP TABLE IF EXISTS members'); // Old table-ah delete pannum
    await pool.query(`
      CREATE TABLE members (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(15),
        loan_amount NUMERIC(10, 2),
        status VARCHAR(20) DEFAULT 'Active'
      );
    `);
    res.status(200).send("Table 'members' successfully created with status column!");
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/members', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM members ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/members', async (req, res) => {
  const { name, phone, loan_amount, status } = req.body;
  try {
    // Forcefully targeting public schema
    const result = await pool.query(
      'INSERT INTO public.members (name, phone, loan_amount, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, phone, loan_amount, status || 'Active']
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error("POST Error:", err.message);
    res.status(500).json({ error: err.message });
  }
});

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

app.delete('/members/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM members WHERE id = $1', [req.params.id]);
    res.send("Deleted!");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, () => console.log('Backend running on port 5000'));