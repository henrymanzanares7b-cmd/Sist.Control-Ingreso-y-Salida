const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const db = require('./db');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ------------------- EMPLEADOS -------------------
app.get('/api/empleados', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM empleados ORDER BY id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/empleados', async (req, res) => {
  const { nombre, codigo, pin, dept, tipo, turno, estado } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO empleados (nombre, codigo, pin, dept, tipo, turno, estado) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [nombre, codigo, pin, dept, tipo, turno, estado]
    );
    const [newEmp] = await db.query('SELECT * FROM empleados WHERE id = ?', [result.insertId]);
    res.status(201).json(newEmp[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/empleados/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, codigo, pin, dept, tipo, turno, estado } = req.body;
  try {
    await db.query(
      'UPDATE empleados SET nombre=?, codigo=?, pin=?, dept=?, tipo=?, turno=?, estado=? WHERE id=?',
      [nombre, codigo, pin, dept, tipo, turno, estado, id]
    );
    const [updated] = await db.query('SELECT * FROM empleados WHERE id = ?', [id]);
    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/empleados/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM empleados WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- ASISTENCIAS -------------------
app.get('/api/asistencias', async (req, res) => {
  const { fecha } = req.query;
  let query = 'SELECT * FROM asistencias';
  const params = [];
  if (fecha) {
    query += ' WHERE fecha = ?';
    params.push(fecha);
  }
  try {
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/asistencias', async (req, res) => {
  const { empId, fecha, tipo, hora, metodo } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO asistencias (empId, fecha, tipo, hora, metodo) VALUES (?, ?, ?, ?, ?)',
      [empId, fecha, tipo, hora, metodo]
    );
    const [newAtt] = await db.query('SELECT * FROM asistencias WHERE id = ?', [result.insertId]);
    res.status(201).json(newAtt[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- PERMISOS -------------------
app.get('/api/permisos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM permisos ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/permisos', async (req, res) => {
  const { empId, inicio, fin, tipo, motivo, estado } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO permisos (empId, inicio, fin, tipo, motivo, estado) VALUES (?, ?, ?, ?, ?, ?)',
      [empId, inicio, fin, tipo, motivo, estado || 'Aprobado']
    );
    const [newPerm] = await db.query('SELECT * FROM permisos WHERE id = ?', [result.insertId]);
    res.status(201).json(newPerm[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/permisos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM permisos WHERE id = ?', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- QR -------------------
app.get('/api/qr/:codigo', async (req, res) => {
  const { codigo } = req.params;
  try {
    const [rows] = await db.query('SELECT * FROM empleados WHERE codigo = ?', [codigo]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Empleado no encontrado' });
    }
    const empleado = rows[0];
    // Generar QR con el código del empleado (podría ser también JSON)
    const qrData = empleado.codigo; // o JSON.stringify({ codigo: empleado.codigo, nombre: empleado.nombre })
    const qrBuffer = await QRCode.toBuffer(qrData, { type: 'png', margin: 2, width: 200 });
    res.setHeader('Content-Type', 'image/png');
    res.send(qrBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ------------------- INICIO -------------------
app.listen(port, () => {
  console.log(`Servidor corriendo en http://localhost:${port}`);
});