const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { chargers: [], reservations: [], bills: [], nextId: 1, nextBillId: 1 };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// Ensure seed
const ensureSeed = () => {
  const data = readData();
  if (!data.chargers || data.chargers.length === 0) {
    data.chargers = [
      { id: 1, type: 'fast', status: 'available' },
      { id: 2, type: 'fast', status: 'available' },
      { id: 3, type: 'slow', status: 'available' }
    ];
  }
  data.nextId = data.nextId || 1;
  data.nextBillId = data.nextBillId || 1;
  writeData(data);
};

ensureSeed();

module.exports = {
  getStatus() {
    const data = readData();
    return { chargers: data.chargers, reservations: data.reservations };
  },

  getReservations() {
    return readData().reservations;
  },

  createReservation({ vehicleId, chargerId, duration }) {
    const data = readData();
    const charger = data.chargers.find(c => c.id === chargerId);
    if (!charger) throw new Error('charger not found');
    if (charger.status !== 'available') throw new Error('charger not available');

    const reservation = { id: data.nextId++, vehicleId, chargerId, duration: duration || 0, start: Date.now(), confirmed: 0 };
    data.reservations.push(reservation);
    charger.status = 'occupied';
    writeData(data);
    return reservation;
  },

  deleteReservation(id) {
    const data = readData();
    const idx = data.reservations.findIndex(r => r.id === id);
    if (idx === -1) return false;
    const [removed] = data.reservations.splice(idx, 1);
    const charger = data.chargers.find(c => c.id === removed.chargerId);
    if (charger) charger.status = 'available';
    writeData(data);
    return true;
  },

  confirmReservation(id) {
    const data = readData();
    const resv = data.reservations.find(r => r.id === id);
    if (!resv) throw new Error('reservation not found');
    if (resv.confirmed) return { reservation: resv, bill: null };

    const charger = data.chargers.find(c => c.id === resv.chargerId);
    const rate = charger.type === 'fast' ? 1.0 : 0.5;
    const amount = (resv.duration || 0) * rate;

    resv.confirmed = 1;
    const bill = { id: data.nextBillId++, reservationId: id, amount, paid: 0, created_at: Date.now() };
    data.bills = data.bills || [];
    data.bills.push(bill);
    writeData(data);
    return { reservation: resv, bill };
  },

  getBills() {
    return readData().bills || [];
  },

  payBill(id) {
    const data = readData();
    const bill = (data.bills || []).find(b => b.id === id);
    if (!bill) throw new Error('bill not found');
    bill.paid = 1;
    writeData(data);
    return bill;
  },

  reset() {
    const data = readData();
    data.reservations = [];
    data.bills = [];
    data.chargers = data.chargers.map(c => ({ ...c, status: 'available' }));
    data.nextId = 1;
    data.nextBillId = 1;
    writeData(data);
  }
};
