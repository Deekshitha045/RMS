# School Financial Receipt System

Full-stack school finance application for fee receipts and salary receipts.

## Stack

- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express
- Database: MySQL
- PDF generation: Puppeteer
- Upload parsing: Multer + xlsx

## Project Layout

- `backend/` Express API, database bootstrap, controllers, services, and MySQL access
- `frontend/` React app with authenticated dashboard, forms, and lists
- `database/schema.sql` MySQL schema
- `backend/samples/` generated sample Excel workbook

## Setup

1. Create a MySQL database named `school_receipt_system`.
2. Copy `backend/.env.example` to `backend/.env` and fill in your MySQL credentials and JWT secret.
3. Copy `frontend/.env.example` to `frontend/.env` if you want to override the API URL.
4. Install dependencies from the repository root:

```bash
npm install
```

5. Start the backend and frontend in separate terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

6. Seed the default admin user if needed:

```bash
npm run seed:admin --workspace backend
```

7. Generate the sample Excel file for bulk payroll testing:

```bash
npm run generate:sample-excel --workspace backend
```

## Default Login

- Username: `admin`
- Password: `admin123`

## API

- `POST /login`
- `POST /fees`
- `GET /fees`
- `GET /fees/:id`
- `PUT /fees/:id`
- `POST /salary/manual`
- `POST /salary/upload`
- `GET /salary`
- `GET /salary/:id`

Additional download routes are available for PDF and ZIP exports.

## Notes

- Fee PDFs are written to `backend/uploads/fees/`
- Salary PDFs are written to `backend/uploads/salary/`
- Bulk upload accepts Excel or CSV and validates empty values, numeric fields, and duplicate employee/month pairs.