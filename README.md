# Smart Parking EV — Minimal Backend

This workspace adds a minimal Node.js/Express backend to serve `smart-parking-ev.html` and provide simple in-memory API endpoints for reservations.

Quick steps

1. Install Node.js (v16+ recommended).
2. From the workspace root (where `package.json` is), run:

```bash
npm install
npm start
```

3. Open the HTML in your browser (server serves static files):

```
http://localhost:3000/smart-parking-ev.html
```

API endpoints

- `GET /api/status` — returns `chargers` and current `reservations`.
- `GET /api/reservations` — list all reservations.
- `POST /api/reserve` — create a reservation. JSON body: `{ vehicleId, chargerId, duration }`.
- `DELETE /api/reserve/:id` — cancel a reservation.
- `POST /api/reset` — reset in-memory state (useful for testing).

# Smart Parking EV — Minimal Backend (SQLite)

This workspace provides a minimal Node.js/Express backend that serves `smart-parking-ev.html` and persists data using a local SQLite database (`data.sqlite`). It supports reservations, confirmation, and simple billing.

Quick steps

1. Install Node.js (v16+ recommended).
2. From the workspace root (where `package.json` is), run:

```bash
npm install
npm start
```

3. Open the UI in your browser:

```
http://localhost:3000/smart-parking-ev.html
```

API endpoints

- `GET /api/status` — returns `{ chargers, reservations }`.
- `GET /api/reservations` — list all reservations.
- `POST /api/reserve` — create a reservation. JSON body: `{ vehicleId, chargerId, duration }`.
- `DELETE /api/reserve/:id` — cancel a reservation.
- `POST /api/reset` — reset data (clears reservations and bills, makes chargers available).
- `POST /api/confirm/:id` — confirm a reservation and generate a bill.
- `GET /api/bills` — list bills.
- `POST /api/pay/:id` — mark a bill as paid.

Example `curl` usage

```bash
# Check status
curl http://localhost:3000/api/status

# Create a reservation
curl -X POST http://localhost:3000/api/reserve \
  -H 'Content-Type: application/json' \
  -d '{"vehicleId":"ABC123","chargerId":1,"duration":60}'

# Confirm a reservation (creates a bill)
curl -X POST http://localhost:3000/api/confirm/1

# List bills
curl http://localhost:3000/api/bills

# Pay a bill
curl -X POST http://localhost:3000/api/pay/1
```

Notes

- Data is stored in `data.sqlite` in the workspace root and persists across server restarts.
- Billing behaviour: when you confirm a reservation, the server marks it confirmed and creates a bill. Amount is calculated as `duration * rate` where `fast` chargers use rate `1.0` and `slow` chargers use rate `0.5`.

If you'd like a different billing formula, or a web UI for paying bills, I can add it next.
