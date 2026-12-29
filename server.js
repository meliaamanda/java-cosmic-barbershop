require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT || 3000);
app.use(express.json());
app.use(express.static(__dirname));

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'java_cosmic_barbershop',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const validText = value => typeof value === 'string' && value.trim().length > 0;

// BARBER: READ
app.get('/api/barbers', asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, rating, experience_years, photo_url, status FROM barbers ORDER BY id DESC');
  res.json(rows);
}));

// BARBER: CREATE
app.post('/api/barbers', asyncRoute(async (req, res) => {
  const { name, rating = 5, experience_years = 0, photo_url = '', status = 'Available' } = req.body;
  if (!validText(name) || !Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 5 || !Number.isInteger(Number(experience_years)) || Number(experience_years) < 0 || !['Available', 'Unavailable'].includes(status)) {
    return res.status(400).json({ message: 'Data barber tidak valid. Periksa nama, rating, pengalaman, dan status.' });
  }
  const [result] = await pool.execute(
    'INSERT INTO barbers (name, rating, experience_years, photo_url, status) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), Number(rating), Number(experience_years), photo_url || null, status]
  );
  res.status(201).json({ message: 'Barber berhasil ditambahkan.', id: result.insertId });
}));

// BARBER: UPDATE
app.put('/api/barbers/:id', asyncRoute(async (req, res) => {
  const { name, rating, experience_years, photo_url = '', status } = req.body;
  if (!validText(name) || !Number.isFinite(Number(rating)) || Number(rating) < 0 || Number(rating) > 5 || !Number.isInteger(Number(experience_years)) || Number(experience_years) < 0 || !['Available', 'Unavailable'].includes(status)) {
    return res.status(400).json({ message: 'Data barber tidak valid.' });
  }
  const [result] = await pool.execute(
    'UPDATE barbers SET name=?, rating=?, experience_years=?, photo_url=?, status=? WHERE id=?',
    [name.trim(), Number(rating), Number(experience_years), photo_url || null, status, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Barber tidak ditemukan.' });
  res.json({ message: 'Data barber berhasil diperbarui.' });
}));

// BARBER: DELETE
app.delete('/api/barbers/:id', asyncRoute(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM barbers WHERE id=?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Barber tidak ditemukan.' });
  res.json({ message: 'Barber berhasil dihapus.' });
}));

// SERVICE: READ
app.get('/api/services', asyncRoute(async (_req, res) => {
  const [rows] = await pool.query('SELECT id, name, price, icon, description, status FROM services ORDER BY id DESC');
  res.json(rows);
}));

// SERVICE: CREATE
app.post('/api/services', asyncRoute(async (req, res) => {
  const { name, price, icon = '✂', description = '', status = 'Active' } = req.body;
  if (!validText(name) || !Number.isInteger(Number(price)) || Number(price) < 0 || !['Active', 'Inactive'].includes(status)) {
    return res.status(400).json({ message: 'Data layanan tidak valid. Periksa nama, harga, dan status.' });
  }
  const [result] = await pool.execute(
    'INSERT INTO services (name, price, icon, description, status) VALUES (?, ?, ?, ?, ?)',
    [name.trim(), Number(price), icon || '✂', description || null, status]
  );
  res.status(201).json({ message: 'Layanan berhasil ditambahkan.', id: result.insertId });
}));

// SERVICE: UPDATE
app.put('/api/services/:id', asyncRoute(async (req, res) => {
  const { name, price, icon = '✂', description = '', status } = req.body;
  if (!validText(name) || !Number.isInteger(Number(price)) || Number(price) < 0 || !['Active', 'Inactive'].includes(status)) {
    return res.status(400).json({ message: 'Data layanan tidak valid.' });
  }
  const [result] = await pool.execute(
    'UPDATE services SET name=?, price=?, icon=?, description=?, status=? WHERE id=?',
    [name.trim(), Number(price), icon || '✂', description || null, status, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
  res.json({ message: 'Layanan berhasil diperbarui.' });
}));

// SERVICE: DELETE
app.delete('/api/services/:id', asyncRoute(async (req, res) => {
  const [result] = await pool.execute('DELETE FROM services WHERE id=?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Layanan tidak ditemukan.' });
  res.json({ message: 'Layanan berhasil dihapus.' });
}));

app.get('/api/health', asyncRoute(async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Terjadi kesalahan pada server atau database.' });
});

app.listen(PORT, () => console.log(`BARBERO berjalan di http://localhost:${PORT}`));
