# Sweety – Blood Glucose Tracker

Sweety is a full-stack blood glucose tracking application built using **React, Node.js, Express, and PostgreSQL**.

It helps users record daily blood glucose readings, review historical reports, and optionally maintain additional health records such as blood pressure, meals, physical activity, and lifestyle context.

The application also provides analytics that help users explore patterns across their recorded data. These comparisons are informational and are not intended to provide medical diagnoses or treatment recommendations.

---

## 1. Features

### Core features

- User registration and login.
- Secure password hashing.
- Cookie-based JWT authentication.
- Record up to four blood glucose readings per day:
  - Morning
  - After breakfast
  - After lunch
  - After dinner
- Add, view, update, and delete glucose readings.
- Filter readings by date and date range.
- Prevent duplicate readings for the same time slot on a given day.
- Daily, month-to-date, and previous-month reports.
- Report summaries containing:
  - Total readings
  - Highest reading
  - Lowest reading
  - Average reading

### Additional health tracking

These features extend the core glucose tracking workflow but are optional.

- **Blood pressure:** Record systolic pressure, diastolic pressure, pulse, timestamp, and measurement setting.
- **Daily context:** Record sleep, sleep quality, stress, hydration, and whether the user felt unwell.
- **Meal tracking:** Record meal type, description, carbohydrate level, and estimated carbohydrates.
- **Activity tracking:** Record activity type, duration, and intensity.

### Analytics and insights

- Daily glucose trends.
- Glucose distribution by time slot.
- Blood pressure summaries.
- Lifestyle, meal, and activity summaries.
- Statistical correlations between available health records.
- Data sufficiency indicators for exploratory comparisons.

Analytics are calculated using database queries and statistical calculations in JavaScript. The current implementation does not use a predictive AI or machine learning model.

---

## 2. Technology Stack

| Layer               | Technologies                     |
| ------------------- | -------------------------------- |
| Frontend            | React 19, Vite                   |
| Styling             | Tailwind CSS                     |
| Charts              | Recharts                         |
| Icons               | Lucide React                     |
| Backend             | Node.js, Express 5               |
| Database            | PostgreSQL                       |
| Authentication      | JSON Web Tokens, HTTP cookies    |
| Password security   | bcrypt                           |
| Validation          | Zod                              |
| Security middleware | Helmet, CORS                     |
| API testing tools   | PowerShell, Supertest dependency |

---

## 3. Project Structure

```text
Sweety/
│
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
│   │   └── server.js
│   ├── tests/
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── database/
│   ├── schema.sql
│   └── migrations/
│       └── 001_create_blood_pressure_readings.sql
│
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
│
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

Install the following before running the project:

- Node.js and npm
- PostgreSQL
- pgAdmin (optional, for database management)
- Git (optional)

---

## 5. Database Setup

1. Start PostgreSQL.
2. Open pgAdmin and connect to your local PostgreSQL server.
3. Create a database named:

```sql
CREATE DATABASE sweety_db;
```

4. Open the Query Tool for `sweety_db`.
5. Execute the SQL file:

```text
database/schema.sql
```

6. Execute the blood pressure migration:

```text
database/migrations/001_create_blood_pressure_readings.sql
```

The database schema contains the tables required for user authentication, glucose readings, and additional health tracking.

---

## 6. Backend Setup

Open a terminal in the project directory:

```powershell
cd backend
npm install
```

Create your local environment file:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with your PostgreSQL credentials and a secure JWT secret.

Example configuration:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety_db
DB_USER=postgres
DB_PASSWORD=your_local_password

JWT_SECRET=your_secure_secret
NODE_ENV=development
```

Start the backend in development mode:

```powershell
npm run dev
```

The API runs at:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/api/health
```

A successful response confirms that the API and database connection are working.

---

## 7. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite development URL shown in the terminal. By default:

```text
http://localhost:5173
```

To create a production build:

```powershell
npm run build
```

---

## 8. Demo Accounts

The project includes a demo data seeding script:

```powershell
cd backend
node scripts/seedDemoData.js
```

The script creates four demo accounts and synthetic health records for demonstrating the application's features.

| Account         | Email                    |
| --------------- | ------------------------ |
| Demo User One   | sweety.demo1@example.com |
| Demo User Two   | sweety.demo2@example.com |
| Demo User Three | sweety.demo3@example.com |
| Demo User Four  | sweety.demo4@example.com |

**Demo password for all four accounts:**

```text
SweetyDemo@2026
```

The seeded records cover glucose readings, blood pressure, daily context, meals, and physical activity.

All demo records are synthetic and must not be treated as real patient information.

---

## 9. API Overview

All protected endpoints require an authenticated session.

| Module           | Endpoint              | Purpose                                   |
| ---------------- | --------------------- | ----------------------------------------- |
| Health           | `GET /api/health`     | Check API and database status             |
| Authentication   | `/api/auth`           | Registration, login, logout, current user |
| Glucose readings | `/api/readings`       | Manage glucose readings                   |
| Reports          | `/api/reports`        | Generate glucose reports                  |
| Blood pressure   | `/api/blood-pressure` | Manage blood pressure records             |
| Daily context    | `/api/context`        | Manage daily lifestyle context            |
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

---

## 10. Security and Validation

- Passwords are hashed using bcrypt.
- Authentication uses JWT stored in an HTTP cookie.
- Protected API routes verify the authenticated user.
- User-specific database queries prevent access to another user's records.
- Request payloads are validated using Zod.
- Duplicate glucose time slots are prevented.
- Glucose readings are restricted to the configured valid range.
- Blood pressure and other optional records have input validation.
- Helmet and CORS middleware are configured in the backend.

---

## 11. Testing and Verification

The application was manually verified through API and frontend workflows.

The verification included:

- Registration and login.
- Authentication and protected routes.
- Glucose reading creation, retrieval, updating, and deletion.
- Duplicate reading prevention.
- Date and date-range filtering.
- Daily and monthly report generation.
- Blood pressure CRUD operations.
- Daily context operations.
- Meal CRUD operations.
- Activity CRUD operations.
- Input validation.
- Multi-user data isolation.
- Analytics API response and frontend visualization.

The optional-feature API verification completed with **23 passed checks and 0 failed checks**.

The backend package currently has a placeholder `npm test` script; the above verification results refer to the executed manual API checks, not an automated Jest test run.

---

## 12. Important Medical Disclaimer

Sweety is a personal health-record tracking and visualization application. It is not a medical diagnostic system.

- Statistical correlations do not establish causation.
- Analytics are based on the records entered by the user.
- Insufficient data can make comparisons unreliable.
- Blood glucose and blood pressure interpretations should be discussed with qualified healthcare professionals.
- The application does not recommend medication changes or replace professional medical advice.

---

## 13. Future Enhancements

Potential future improvements include:

- Automated backend integration tests.
- Exportable PDF health reports.
- More advanced trend analysis.
- Optional machine learning-based exploratory insights.
- Improved data visualization and reporting.
- Deployment with production-grade configuration.

---

## 14. Author

Developed as a full-stack software engineering project demonstrating REST API development, relational database design, authentication, validation, frontend integration, and data analytics.
