const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Serve static files from workspace root so `smart-parking-ev.html` is reachable
app.use(express.static(path.join(__dirname)));
const db = require('./db');

app.get('/api/status', (req, res) => {
  try {
    res.json(db.getStatus());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/reservations', (req, res) => {
  try {
    res.json(db.getReservations());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/reserve', (req, res) => {
  const { vehicleId, chargerId, duration } = req.body;
  if (!vehicleId || !chargerId) return res.status(400).json({ error: 'vehicleId and chargerId required' });
  try {
    const reservation = db.createReservation({ vehicleId, chargerId, duration });
    res.status(201).json(reservation);
  } catch (err) {
    if (err.message === 'charger not found') return res.status(404).json({ error: err.message });
    if (err.message === 'charger not available') return res.status(409).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/reserve/:id', (req, res) => {
  const id = Number(req.params.id);
  try {
    const ok = db.deleteReservation(id);
    if (!ok) return res.status(404).json({ error: 'reservation not found' });
    res.json({ deleted: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Convenience endpoint to reset in-memory state
app.post('/api/reset', (req, res) => {
  try {
    db.reset();
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Confirm a reservation and create a bill
app.post('/api/confirm/:id', (req, res) => {
  const id = Number(req.params.id);
  try {
    const result = db.confirmReservation(id);
    res.json(result);
  } catch (err) {
    if (err.message === 'reservation not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

// Bills
app.get('/api/bills', (req, res) => {
  try {
    res.json(db.getBills());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/pay/:id', (req, res) => {
  const id = Number(req.params.id);
  try {
    const bill = db.payBill(id);
    res.json(bill);
  } catch (err) {
    if (err.message === 'bill not found') return res.status(404).json({ error: err.message });
    res.status(500).json({ error: err.message });
  }
});

// Serve the main HTML at root to avoid "Cannot GET /" when visiting /
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'smart-parking-ev.html'));
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
