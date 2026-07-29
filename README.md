# School Financial Management System (SFMS)

A complete, enterprise-grade **School Financial Management System (Financial Suite)** built with **React (Vite), Express.js, and Node.js**, featuring hybrid dual-engine database support (**MySQL/TiDB** with automatic local **SQLite fallback**).

---

## 🌟 Key System Modules & Features

1. **Main Financial Dashboard**: Live summary metrics (Students, Staff, Collections, Outstanding Fees, Overdue Amounts, Payroll Expenses) with quick action shortcuts, recent transaction feeds, and financial charts.
2. **Student Management**: Full CRUD, admission profile timelines, status tracking (`Active`, `Inactive`, `Graduated`, `Transferred`), class/section filters, parent contact mapping, and financial history.
3. **Parent Portal Accounts & Management**: Admin management of parent accounts (`/parents`), linking guardian credentials to student profiles, and multi-child relationship mapping.
4. **Parent Self-Service Portal**: Dedicated parent interface (`/parent/login`) allowing parents to view linked children, track fee assignments & installment due dates, pay fees online, download PDF receipts, and update notification preferences.
5. **Employee & Payroll Management**: Staff management (Teaching, Administrative, Technical, Support, Contract Staff), basic salary configurations, HRA/DA/TA allowances, tax deductions, and masked bank account security.
6. **Fee Structure & Categories**: Customizable fee itemization (Tuition, Term, Admission, Exam, Lab, Library, Computer, Smart Class, Maintenance, Sports, Transport) per Class and Academic Year.
7. **Fee Receipt Generation & PDF Slips**: Automated student & fee structure fetching, balance computation, unique receipt numbering (`FEE-YYYY-XXXX`), instant PDF receipt generation, and receipt sharing.
8. **Pending & Overdue Payment Tracking**: Overdue timeline tracking, late fee fine calculations, fine waiver logging, automated payment reminders via SMS/Notifications, and direct payment collection links.
9. **Multi-Installment Payment System**: Term 1, Term 2, and Term 3 installment fee division, installment timeline tracking, and partial payment support.
10. **Discounts & Scholarships**: Rule-based discount concessions (Percentage, Fixed Amount, Sibling Concession, Merit Scholarship, Staff Child Waiver, Financial Need Grant) with approval workflows.
11. **Refund Management**: Full or partial fee refund processing against completed receipts with excess refund protection and audit trail logging.
12. **Receipt Cancellation**: Soft cancellation (`status = 'Cancelled'`) preserving complete financial audit trails.
13. **Salary Receipt & Payslip Generation**: Employee payroll computation (Basic, HRA, DA, TA, PF, Tax, PT) with duplicate month slip prevention and PDF payslip output (`SAL-YYYY-XXXX`).
14. **Bulk Excel Salary Upload**: Interactive Excel import with side-by-side valid/invalid row preview and error report download.
15. **Advanced Analytics & AI Financial Insights**: Predictive AI insights, revenue growth trends, fee collection anomaly detection, pending dues risk alerts, and salary expenditure compliance monitoring.
16. **Real-Time Activity Timeline**: System-wide activity stream tracking payments, student enrollments, salary approvals, database backups, and user actions.
17. **Financial & Administrative Reports**: Printable and CSV/Excel-exportable reports for Fee Collections, Class-wise Distribution, Pending Fees, Payroll Expenses, and Income vs. Expense Summaries.
18. **Public QR Receipt Verification**: Public receipt verification portal (`/verify-receipt/:token`) for validating authenticity of fee & salary receipts.
19. **System Notifications**: In-app header bell dropdown with unread counter badges, status alerts, and direct page links.
20. **Academic Year Management**: Multi-session configuration (`2024-2025`, `2025-2026`, `2026-2027`) with single active session enforcement.
21. **User Management & RBAC**: Role-based access control supporting **Super Admin**, **Admin**, **Accountant**, **Auditor or Viewer**, and **Parent** (blocking unauthorized backend API actions with HTTP 403).
22. **Audit Trail Logs**: Immutable activity logging for all financial transactions, edits, refunds, cancellations, logins, and settings changes.
23. **Database Backup & Restore**: Automated database snapshot generation, download, and Super Admin restore confirmation dialog.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, TailwindCSS, Lucide Icons, React Router v7, Axios, Date-fns, Progressive Web App (PWA) support
- **Backend**: Node.js, Express.js, Zod Validation, PDFKit, XLSX Engine, BcryptJS, JWT Authentication
- **Database**: Dual-engine support — MySQL / TiDB with automatic fallback to local SQLite (`backend/school_receipt_system.sqlite`)

---

## 🚀 Quick Setup & Execution Guide

### Prerequisites
- Node.js (v20+ recommended)
- npm package manager

### Environment Configuration (`backend/.env`)
```env
NODE_ENV=development
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=school_receipt_system
JWT_SECRET=super-secret-key-at-least-16-characters-long
DEFAULT_ADMIN_USERNAME=admin
DEFAULT_ADMIN_PASSWORD=admin123
SCHOOL_NAME="Springfield Public School"
SCHOOL_TAGLINE="Receipt and payroll operations"
RESEND_API_KEY=re_dummy_api_key_value
EMAIL_FROM=noreply@example.com
```

### Installation & Startup Commands

```bash
# 1. Install Workspace Dependencies
npm install

# 2. Run Backend & Frontend Concurrently (Dev Mode)
npm run dev

# Or run backend / frontend individually
npm run dev:backend
npm run dev:frontend

# 3. Seed Comprehensive Realistic Demo Data
node backend/src/scripts/seedDemoData.js
```

---

## 🔐 Default Demo Login Credentials

### Admin Portal Credentials (`/login`)

| Role | Username / Login | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin` | `admin123` | Complete system control, backups, RBAC, settings |
| **Admin** | `admin` | `admin123` | Full administrative, financial, & student access |
| **Accountant** | `accountant` | `admin123` | Fee receipts, salary slips, pending payments |
| **Auditor / Viewer**| `auditor` | `admin123` | Read-only reporting view (Mutations blocked) |

### Parent Portal Credentials (`/parent/login`)

| Student / Child | Parent Name | Email / Mobile | Password | Linked Children |
| :--- | :--- | :--- | :--- | :--- |
| Rahul & Riya Sharma | Ramesh Sharma | `ramesh.sharma@example.com` or `9876543210` | `Parent@123` | STU-1001 (Class 10), STU-1005 (Class 6) |
| Priya Patel | Suresh Patel | `suresh.patel@example.com` or `9876543211` | `Parent@123` | STU-1002 (Class 10) |
| Ananya Sen | Debasis Sen | `debasis.sen@example.com` or `9876543212` | `Parent@123` | STU-1003 (Class 9) |
| Vikram Singh | Kuldip Singh | `kuldip.singh@example.com` or `9876543213` | `Parent@123` | STU-1004 (Class 5) |

---

## 📊 Database Architecture & Auto Migration

The system automatically initializes all **26 required database tables** on backend launch (users, students, employees, parent accounts, fee categories, fee structures, installments, receipts, salary slips, discounts, refunds, audit logs, AI insights, activity timeline, backups, settings).

If a MySQL connection is unavailable, the backend gracefully switches to the local SQLite database file `backend/school_receipt_system.sqlite`.