# MediSlot – Clinic Appointment Booking System

**Course:** ITUE301 – Advanced Web Development Frameworks  
**Exam:** Practical Examination Set B  
**Roll Number:** 24CS074  

## Project Overview & Technology Stack

MediSlot is a full-stack MERN clinic appointment booking platform supporting patient registration/login, doctor availability management, server-validated appointment booking with slot-clash prevention, in-memory caching, and asynchronous event-driven reminder processing.

- **Frontend:** React 19, Vite 6, React Router DOM, Context API (`AuthContext`), Lucide React icons, CSS
- **Backend:** Node.js, Express.js, Mongoose, MongoDB Atlas (`Prac_EXAM_AWDF`), JWT (`jsonwebtoken`), `bcrypt`, `cors`, `dotenv`, `node-cache`, Node.js `EventEmitter`

---

## 1. Backend Setup & Run Instructions

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables by copying `backend/.env.example` to `backend/.env` and setting your MongoDB Atlas URI, JWT secret, and port (`5000`).
4. Seed initial doctors and the doctor login account:
   ```bash
   npm run seed
   ```
5. Start the Express server:
   ```bash
   npm start
   ```
   The API will run at `http://localhost:5000`.

---

## 2. MongoDB Atlas Configuration

- **Database Name:** `Prac_EXAM_AWDF` (passed via `mongoose.connect(process.env.MONGO_URI, { dbName: 'Prac_EXAM_AWDF' })` in `backend/config/db.js`).
- **Collections (exact names without pluralization):**
  - `User`
  - `Doctor`
  - `Appointment`
- **Indexes:**
  - `{ doctorId: 1, date: 1, timeSlot: 1 }` on `Appointment`
  - `{ patientId: 1, date: -1 }` on `Appointment`

---

## 3. REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a new patient (`role` forced to `patient`, password hashed with `bcrypt`). |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return a 1-hour JWT (`{ id, role }`). |
| `GET` | `/api/v1/doctors` | Public | List all doctors (`name`, `specialization`, `consultationFee`, `isAvailable`). |
| `PATCH` | `/api/v1/doctors/:id` | Doctor (JWT) | Toggle a doctor's `isAvailable` status. |
| `POST` | `/api/v1/appointments` | Patient (JWT) | Book an appointment after strict input validation and clash checking. |
| `GET` | `/api/v1/appointments/my` | Patient (JWT) | List logged-in patient's appointments sorted by `date` descending with doctor details. |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner (JWT) | Cancel a `booked` appointment owned by the authenticated user. |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor (JWT) | Advance appointment status strictly along the state machine. |

---

## 4. Booking Business Rules

- **Allowed Time Slots:** `09:00`, `09:30`, `10:00`, `10:30`, `11:00`, `11:30`, `12:00`, `12:30`.
- **Allowed Visit Types:** `in-person`, `video`.
- **Date Normalization & Past-Date Check:** Dates are normalized to UTC midnight (`00:00:00.000Z`) and compared against the clinic's local calendar date; past dates are rejected with `400`.
- **Doctor Validation:** Nonexistent or unavailable doctors (`isAvailable: false`) are rejected with `400`.
- **Slot Clash Rule:** A slot is considered occupied (`409 Conflict`) only if a non-cancelled (`status !== 'cancelled'`) appointment exists for the same `doctorId`, `date`, and `timeSlot`. Cancelled slots can be booked again.
- **Server-Side Fee Calculation:**
  - `in-person`: `consultationFee`
  - `video`: `Math.round(consultationFee * 0.8)`
  - Any fee sent by the client is ignored.
- **Appointment Number:** Generated server-side as `MS-<timestamp>-<4-random-digits>`.
- **Status State Machine:**
  - `booked` → `checked-in` → `in-consultation` → `completed`
  - `booked` → `cancelled`
  - All skipped, backward, or invalid transitions return `400`.
- **Concurrency Limitation (Check-Then-Insert):** Because cancelled appointments must allow rebooking on the same `(doctorId, date, timeSlot)`, a non-unique compound index is used with a `findOne` check before `create`. Under simultaneous concurrent requests for the same slot, two requests could both pass the `findOne` check before either inserts, unless a partial unique index (`partialFilterExpression: { status: { $ne: 'cancelled' } }`) or database transaction is used.

---

## 5. Richardson Maturity Model (Level 2)

This API follows **Richardson Maturity Model Level 2** because it organizes endpoints around domain resources (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/auth`) rather than a single RPC endpoint. It also uses standard HTTP verbs (`GET`, `POST`, `PATCH`) paired with accurate semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`) to communicate operation outcomes.

---

## 6. Frontend Setup & Production Bundle Measurement

1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies and start the Vite dev server on port `5173`:
   ```bash
   npm install
   npm run dev
   ```
3. Environment variable in `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```

### Production Build Performance (Lazy Loading Comparison)

Measured from `npm run build` (`vite v6.4.6`):

| Build type | Main JS bundle size |
| :--- | :--- |
| Before lazy loading | 292.24 kB (gzip: 90.83 kB) |
| After lazy loading | 290.50 kB (gzip: 90.87 kB) |

- **Before lazy loading main bundle:** `dist/assets/index-aIUyAYGv.js` (`292.24 kB`, `gzip: 90.83 kB`)
- **After lazy loading main bundle:** `dist/assets/index-BeUPxpKN.js` (`290.50 kB`, `gzip: 90.87 kB`)
- **Separate `DoctorPanel` chunk:** `dist/assets/DoctorPanel-B45MMhhQ.js` (`3.33 kB`, `gzip: 1.33 kB`)

**Interpretation:** Moving `DoctorPanel` to `React.lazy(() => import('./pages/DoctorPanel'))` splits the `3.33 kB` doctor dashboard code out of the main bundle (`292.24 kB` → `290.50 kB`). Because `<ProtectedRoute requiredRole="doctor">` checks authentication and role before rendering `<Suspense>`, patients and unauthenticated visitors never download `DoctorPanel-B45MMhhQ.js`; it is fetched on demand only when an authenticated doctor opens `/doctor`.

---

## 7. Caching Performance (`GET /api/v1/doctors`)

`backend/config/cache.js` configures a shared `NodeCache` instance (`stdTTL: 60`, key `doctors:all`). `GET /api/v1/doctors` returns `X-Cache: HIT` from memory or queries MongoDB on `X-Cache: MISS`, and `PATCH /api/v1/doctors/:id` invalidates `doctors:all` upon availability updates.

### Measured Server Response Times (`requestLogger`)

| Run | Cache MISS (ms) | Cache HIT (ms) |
| :--- | :--- | :--- |
| Measurement 1 | 116 ms | 6 ms |
| Measurement 2 | 90 ms | 4 ms |
| Measurement 3 | 56 ms | 4 ms |
| **Average** | **87.33 ms** | **4.67 ms** |

**Interpretation:** Serving `GET /api/v1/doctors` from `node-cache` reduced average server response time from `87.33 ms` (MongoDB Atlas query) to `4.67 ms` (in-memory hit), cutting latency by ~94.7%.

---

## 8. Event-Driven Asynchronous Processing (`EventEmitter`)

`backend/events/appointmentEvents.js` exports a shared `AppointmentEmitter` instance, and `backend/listeners/reminderListener.js` registers a non-blocking `appointment-booked` listener once at server startup. When `POST /api/v1/appointments` saves a booking, it emits `appointment-booked` and immediately returns `HTTP 201` (`347 ms`) while the simulated 2000 ms SMS reminder completes asynchronously in the background.

---

## 9. Scaling Analysis

With three backend instances behind a load balancer, in-process `node-cache` stores separate caches per instance and causes stale reads after invalidation, so it should be replaced with a shared **Redis** cache. Similarly, Node's in-process `EventEmitter` is not durable across crashes or shared across instances, so reminder jobs should move to a durable distributed message queue (such as **RabbitMQ** or **BullMQ** on Redis). To eliminate check-then-insert slot-clash race conditions under concurrent requests, enforce a **partial unique compound index** on `(doctorId, date, timeSlot)` where `status !== 'cancelled'` in MongoDB. Together, shared database constraints, distributed caching, and external queues keep backend instances **stateless** and horizontally scalable.

