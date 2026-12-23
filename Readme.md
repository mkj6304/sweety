# Sweety – Blood Glucose Tracker

Sweety is a full-stack health-record tracking application built with React, Node.js, Express, and PostgreSQL.

It allows users to record blood glucose readings, review daily and monthly reports, and optionally maintain additional health records such as blood pressure, meals, physical activity, and lifestyle context.

The application also provides analytics for exploring patterns across recorded data. These comparisons are informational and are not intended to provide medical diagnoses or treatment recommendations.

**Live application:** https://sweety-tawny.vercel.app  
**Backend API:** https://sweety-health-monitoring.onrender.com/api  
**API health check:** https://sweety-health-monitoring.onrender.com/api/health

---

## 1. Features

### Core assignment features

- User registration and login.
- Password hashing using bcrypt.
- Cookie-based JWT authentication.
- Record up to four glucose readings per day:
  - Morning
  - After breakfast
  - After lunch
  - After dinner
- Create, view, update, and delete glucose readings.
- Filter readings by date.
- Prevent duplicate readings for the same time slot on a given day.
- Daily, month-to-date, and previous-month reports.
- Report summaries containing:
  - Total readings
  - Highest reading
  - Lowest reading
  - Average reading

### Additional health tracking

These features extend the core glucose tracking workflow and are optional.

- **Blood pressure:** Systolic pressure, diastolic pressure, pulse, measurement time, and setting.
- **Daily context:** Sleep duration, sleep quality, stress, hydration, and whether the user felt unwell.
- **Meal tracking:** Meal type, description, carbohydrate level, and estimated carbohydrates.
- **Activity tracking:** Activity type, duration, and intensity.

### Analytics and insights

- Daily glucose trends.
- Glucose distribution by time slot.
- Blood pressure summaries.
- Lifestyle, meal, and activity summaries.
- Statistical correlations between available health records.
- Data sufficiency indicators for exploratory comparisons.

Analytics use database queries and statistical calculations in JavaScript. The current implementation does not use a predictive AI or machine-learning model.

---

## 2. Technology Stack

| Layer               | Technologies                  |
| ------------------- | ----------------------------- |
| Frontend            | React 19, Vite                |
| Styling             | Tailwind CSS                  |
| Charts              | Recharts                      |
| Icons               | Lucide React                  |
| Backend             | Node.js, Express 5            |
| Database            | PostgreSQL                    |
| Authentication      | JSON Web Tokens, HTTP cookies |
| Password security   | bcrypt                        |
| Validation          | Zod                           |
| Security middleware | Helmet, CORS                  |
| API verification    | PowerShell                    |

---

## 3. Project Structure

```text
Sweety/
├── backend/
│   ├── scripts/
│   │   └── seedDemoData.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   └── test-core.ps1
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql
│   └── migrations/
│       └── 001_create_blood_pressure_readings.sql
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

Install:

- Node.js and npm
- PostgreSQL
- Git
- pgAdmin (optional, for database management)

---

## 5. Database Setup

1. Start PostgreSQL.
2. Open pgAdmin and connect to your local PostgreSQL server.
3. Create a database:

```sql
CREATE DATABASE sweety_db;
```

4. Open the Query Tool for `sweety_db`.
5. Execute `database/schema.sql`.
6. Execute `database/migrations/001_create_blood_pressure_readings.sql`.

The initial schema creates the users, glucose readings, daily context, meal logs, and activity logs tables. The migration creates the blood pressure readings table.

---

## 6. Backend Setup

Open a terminal in the project root:

```powershell
cd backend
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your local PostgreSQL credentials and a private JWT secret.

Example:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety_db
DB_USER=postgres
DB_PASSWORD=your_local_password

JWT_SECRET=your_private_random_secret
NODE_ENV=development
```

Start the development server:

```powershell
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/health
```

A successful health response confirms that the API can communicate with PostgreSQL.

For production deployment, configure `DATABASE_URL`, `JWT_SECRET`, and `NODE_ENV` in the hosting provider. Do not commit production credentials.

---

## 7. Frontend Setup

Open another terminal from the project root:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite development URL, normally:

```text
http://localhost:5173
```

Create a production build:

```powershell
npm run build
```

The frontend API configuration is located in:

```text
frontend/src/services/api.js
```

The current deployed configuration points to the Render backend.

---

## 8. Demo Accounts and Sample Data

The project includes a demo-data script:

```powershell
cd backend
node scripts/seedDemoData.js
```

Run this against a local database after applying the schema and migration.

The script creates four demo accounts if they do not already exist and generates synthetic records covering approximately 120 days.

| Demo account    | Email                    |
| --------------- | ------------------------ |
| Demo User One   | sweety.demo1@example.com |
| Demo User Two   | sweety.demo2@example.com |
| Demo User Three | sweety.demo3@example.com |
| Demo User Four  | sweety.demo4@example.com |

Password for accounts newly created by the script:

```text
SweetyDemo@2026
```

**Important:** If a demo account already exists, the script does not reset its password. Existing user records are preserved.

The script uses a database transaction and avoids duplicating records where supported by the schema or its timestamp checks. It does not delete existing user or health records.

All generated records are synthetic demonstration data, not actual patient information.

---

## 9. API Overview

All protected endpoints require an authenticated session.

| Module           | Endpoint              | Purpose                                   |
| ---------------- | --------------------- | ----------------------------------------- |
| Health           | `GET /api/health`     | Check API and database connectivity       |
| Authentication   | `/api/auth`           | Registration, login, logout, current user |
| Glucose readings | `/api/readings`       | Manage glucose readings                   |
| Reports          | `/api/reports`        | Generate glucose reports                  |
| Blood pressure   | `/api/blood-pressure` | Manage blood pressure records             |
| Daily context    | `/api/context`        | Manage lifestyle context                  |
| Meals            | `/api/meals`          | Manage meal records                       |
| Activities       | `/api/activities`     | Manage activity records                   |
| Analytics        | `/api/analytics`      | Generate combined health analytics        |

### Example report request

```http
GET /api/reports?type=daily&date=2026-12-22
```

Supported report types:

- `daily`
- `month-to-date`
- `previous-month`

### Example analytics request

```http
GET /api/analytics?startDate=2026-12-01&endDate=2026-12-22
```

The application also includes an API documentation page accessible from its frontend navigation.

---

## 10. Security and Validation

- Passwords are hashed using bcrypt.
- Authentication uses JWT stored in an HTTP cookie.
- Protected API routes verify the authenticated user.
- User-specific database queries restrict access to each user's records.
- Request payloads are validated using Zod.
- Duplicate glucose time slots are prevented.
- Glucose readings are restricted to the configured database and application validation range.
- Blood pressure and optional health records have input validation.
- Helmet and CORS middleware are configured in the backend.

---

## 11. Testing and Verification

A PowerShell API verification script is included:

```text
backend/tests/test-core.ps1
```

### Run the verification script

First, ensure that:

1. PostgreSQL is running.
2. The database schema and migration have been applied.
3. The backend server is running on port 5000.
4. The demo account exists and its password is `SweetyDemo@2026`.

Then run:

```powershell
cd backend
.\tests\test-core.ps1
```

The script verifies:

- Login and current-user authentication.
- Glucose reading creation.
- Reading retrieval and date filtering.
- Duplicate time-slot rejection.
- Invalid input rejection.
- Daily and monthly report endpoints.
- Reading update and deletion.
- Logout.

The script uses a dedicated historical test date and attempts to clean up the readings it creates. It does not intentionally modify existing readings.

The backend package currently has a placeholder `npm test` command. The included PowerShell script is a manual API verification script, not an automated Jest test suite.

---

## 12. Medical Disclaimer

Sweety is a personal health-record tracking and visualization application. It is not a medical diagnostic system.

- Statistical correlations do not establish causation.
- Analytics depend on the information entered by users.
- Insufficient data can make comparisons unreliable.
- Blood glucose and blood pressure interpretations should be discussed with qualified healthcare professionals.
- The application does not recommend medication changes or replace professional medical advice.

---

## 13. Assumptions and Future Improvements

### Assumptions

- A user can record at most one glucose reading per configured time slot per day.
- The four configured glucose slots are Morning, After Breakfast, After Lunch, and After Dinner.
- Additional health records are optional and do not block the core glucose-tracking workflow.
- Demo data is synthetic and is provided only to demonstrate application functionality.
- Analytics are informational and do not establish medical causation.

### Potential future improvements

- Automated backend integration tests.
- Pagination for reading history.
- Additional trend visualizations.
- Docker-based development setup.
- Optional doctor or healthcare-professional access with appropriate authorization.
- More advanced reporting and exploratory analytics.
- Improved accessibility and responsive UI refinements.

---

## 14. Author

Developed as a full-stack software engineering project demonstrating REST API development, relational database design, authentication, validation, frontend integration, and data analytics.
