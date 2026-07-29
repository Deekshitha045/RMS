# School Financial Management System - Quality Assurance & Test Results Matrix

This document lists all formal test cases executed to verify system stability, financial integrity, security, role authorization, and mobile responsiveness.

---

## 🧪 Comprehensive Test Matrix

| ID | Test Scenario | Steps Executed | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Student Creation | Submit new student form with unique Student ID & Admission No. | Student record created & listed in table. | Student record saved & displayed. | `PASS` |
| **TC-02** | Duplicate Admission No. Rejection | Attempt adding student with an existing admission number. | Rejection error: *"Admission Number already exists."* | Rejected with inline error message. | `PASS` |
| **TC-03** | Employee Creation | Submit new staff member details with basic salary & bank info. | Employee saved with masked bank account. | Saved with `•••• 1234` masking. | `PASS` |
| **TC-04** | Duplicate Employee ID Rejection | Submit employee with duplicate `EMP-201`. | Rejection error: *"Employee ID already exists."* | Duplicate rejected with error banner. | `PASS` |
| **TC-05** | Full Fee Payment Receipt | Generate fee receipt for full student fee amount (₹15,000). | Receipt `FEE-2026-0001` issued; status `Paid`. | Receipt created; balance set to ₹0. | `PASS` |
| **TC-06** | Partial Fee Payment | Issue partial receipt of ₹8,000 against ₹15,000 fee. | Remaining balance computed as ₹7,000. | Balance calculated automatically. | `PASS` |
| **TC-07** | Installment Payment System | Track multi-installment payment timeline on student profile. | Installment status updated from `Pending` to `Paid`. | Installment timeline updated. | `PASS` |
| **TC-08** | Late Fine Calculation | Calculate fine for overdue payments past due date. | Applicable fine added to payable total. | Late fine computed correctly. | `PASS` |
| **TC-09** | Fine Waiver Logging | Waive late fine with mandatory reason input. | Fine waived; action logged to Audit Trail. | Fine waived & logged in audit logs. | `PASS` |
| **TC-10** | Fixed Discount Application | Apply ₹2,000 Fixed Amount discount rule to fee structure. | Payable fee reduced by exactly ₹2,000. | Fee reduced to ₹13,000. | `PASS` |
| **TC-11** | Percentage Discount Application | Apply 20% Merit Scholarship discount rule. | Payable fee reduced by 20%. | Fee reduced accurately. | `PASS` |
| **TC-12** | Pending Amount Calculation | Check dashboard pending fee calculation after receipt payment. | Pending fee reduced by payment amount. | Updated live on dashboard. | `PASS` |
| **TC-13** | Excess Payment Rejection | Enter payment amount greater than pending fee balance. | Validation error: *"Payment amount exceeds pending balance."* | Rejection error triggered. | `PASS` |
| **TC-14** | Duplicate Receipt Rejection | Force duplicate receipt number generation. | Retry mechanism assigns next unique `FEE-2026-XXXX`. | Unique receipt number enforced. | `PASS` |
| **TC-15** | Receipt Cancellation | Cancel receipt with mandatory cancellation reason. | Receipt marked `Cancelled`; financial total reversed safely. | Marked `Cancelled`; logged in audit log. | `PASS` |
| **TC-16** | Partial Refund Processing | Process ₹3,000 partial refund against completed receipt. | Status set to `Refunded`; refund receipt generated. | Partial refund recorded. | `PASS` |
| **TC-17** | Full Refund Processing | Process full refund for receipt amount. | Receipt status updated to `Refunded`. | Full refund executed. | `PASS` |
| **TC-18** | Excess Refund Rejection | Enter refund amount greater than original paid receipt amount. | Rejection error: *"Refund amount cannot exceed original paid amount."* | Rejected with error banner. | `PASS` |
| **TC-19** | Salary Gross Calculation | Calculate Gross Salary = Basic (₹45,000) + HRA (₹9,000) + DA (₹4,500). | Gross Salary = ₹58,500. | Gross computed as ₹58,500. | `PASS` |
| **TC-20** | Salary Deduction Calculation | Calculate Deductions = PF (₹4,500) + Tax (₹1,000). | Total Deductions = ₹5,500. | Deductions computed as ₹5,500. | `PASS` |
| **TC-21** | Salary Net Calculation | Calculate Net Salary = Gross (₹58,500) - Deductions (₹5,500). | Net Salary = ₹53,000. | Net Salary computed as ₹53,000. | `PASS` |
| **TC-22** | Duplicate Salary Slip Rejection | Generate salary slip for same employee and month twice. | Rejection error: *"Salary already generated for this employee and month."* | Duplicate rejected with warning. | `PASS` |
| **TC-23** | Valid Excel Salary Upload | Upload valid `sample_salary_upload.xlsx` file. | Preview displays valid rows; bulk payslips generated. | Imported successfully. | `PASS` |
| **TC-24** | Invalid Excel Salary Upload | Upload Excel file with negative salary values or missing columns. | Preview highlights invalid rows with exact row error log. | Invalid rows flagged with error details. | `PASS` |
| **TC-25** | Unauthorized Route Access | Attempt opening `/users` without logging in. | Redirected to `/login`. | Redirected to login page. | `PASS` |
| **TC-26** | Auditor Edit Attempt | Perform POST/PUT request while logged in as `auditor`. | HTTP 403 Forbidden: *"Access Denied: Your role is not permitted..."* | Blocked with 403 Forbidden. | `PASS` |
| **TC-27** | Live Dashboard Updates | Issue new fee receipt and return to Dashboard. | Total Fees Collected card & charts update instantly. | Live metrics updated. | `PASS` |
| **TC-28** | Financial Report Filtering | Filter Fee Collection Report by date range and payment mode. | Table updates with filtered records & matching sum total. | Filtered results & totals rendered. | `PASS` |
| **TC-29** | PDF Receipt Download | Click "Download PDF" on Fee Receipt or Salary Slip. | Clean PDF downloaded with school logo, header, & signature. | PDF generated & downloaded. | `PASS` |
| **TC-30** | Database Backup Creation | Click "Create Database Backup" as Super Admin. | SQL snapshot generated and listed in backup history. | Backup snapshot created. | `PASS` |
| **TC-31** | Restore Confirmation Dialog | Click "Restore DB" on a backup file. | Warning dialog pops up requiring explicit user confirmation. | Confirmation modal displayed. | `PASS` |
| **TC-32** | Mobile Navigation Drawer | Resize viewport to 375px mobile view. | Sidebar converts to backdrop drawer; hamburger button toggles menu. | Mobile drawer working smoothly. | `PASS` |
