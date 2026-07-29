import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import StudentProfilePage from './pages/StudentProfilePage';
import EmployeesPage from './pages/EmployeesPage';
import EmployeeProfilePage from './pages/EmployeeProfilePage';
import FeeFormPage from './pages/FeeFormPage';
import FeePreviewPage from './pages/FeePreviewPage';
import FeeListPage from './pages/FeeListPage';
import FeeOptionsPage from './pages/FeeOptionsPage';
import SalaryOptionsPage from './pages/SalaryOptionsPage';
import SalaryBulkUploadPage from './pages/SalaryBulkUploadPage';
import SalaryFormPage from './pages/SalaryFormPage';
import SalaryPreviewPage from './pages/SalaryPreviewPage';
import SalaryListPage from './pages/SalaryListPage';
import FeeStructuresPage from './pages/FeeStructuresPage';
import PendingPaymentsPage from './pages/PendingPaymentsPage';
import DiscountsPage from './pages/DiscountsPage';
import RefundsPage from './pages/RefundsPage';
import ReportsPage from './pages/ReportsPage';
import NotificationsPage from './pages/NotificationsPage';
import AcademicYearsPage from './pages/AcademicYearsPage';
import UserManagementPage from './pages/UserManagementPage';
import AuditLogsPage from './pages/AuditLogsPage';
import BackupRestorePage from './pages/BackupRestorePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import SettingsPage from './pages/SettingsPage';
import AppShell from './components/AppShell';
import PwaInstallPrompt from './components/PwaInstallPrompt';

// New Advanced Feature Pages
import PublicVerificationPage from './pages/PublicVerificationPage';
import ParentLoginPage from './pages/ParentPortal/ParentLoginPage';
import ParentAppShell from './pages/ParentPortal/ParentAppShell';
import ParentDashboard from './pages/ParentPortal/ParentDashboard';
import MyChildrenPage from './pages/ParentPortal/MyChildrenPage';
import ParentFeePage from './pages/ParentPortal/ParentFeePage';
import ParentReceiptsPage from './pages/ParentPortal/ParentReceiptsPage';
import ParentNotificationsPage from './pages/ParentPortal/ParentNotificationsPage';
import ParentProfilePage from './pages/ParentPortal/ParentProfilePage';

import AdvancedAnalyticsPage from './pages/AdvancedAnalyticsPage';
import AiInsightsPage from './pages/AiInsightsPage';
import ActivityTimelinePage from './pages/ActivityTimelinePage';
import ParentManagementPage from './pages/ParentManagementPage';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function ParentProtectedRoute({ children }) {
  const { token, user } = useAuth();
  if (!token || user?.role !== 'Parent') return <Navigate to="/parent/login" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Public Unauthenticated Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-receipt/:token" element={<PublicVerificationPage />} />
          <Route path="/verify-receipt" element={<PublicVerificationPage />} />

          {/* Parent Portal Routes */}
          <Route path="/parent/login" element={<ParentLoginPage />} />
          <Route
            path="/parent"
            element={
              <ParentProtectedRoute>
                <ParentAppShell />
              </ParentProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/parent/dashboard" replace />} />
            <Route path="dashboard" element={<ParentDashboard />} />
            <Route path="children" element={<MyChildrenPage />} />
            <Route path="pay-fees" element={<ParentFeePage />} />
            <Route path="receipts" element={<ParentReceiptsPage />} />
            <Route path="notifications" element={<ParentNotificationsPage />} />
            <Route path="profile" element={<ParentProfilePage />} />
          </Route>

          {/* Admin Application Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="students/:id" element={<StudentProfilePage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="employees/:id" element={<EmployeeProfilePage />} />
            <Route path="fees" element={<FeeOptionsPage />} />
            <Route path="fees/list" element={<FeeListPage />} />
            <Route path="fee-form" element={<FeeFormPage />} />
            <Route path="fee-preview" element={<FeePreviewPage />} />
            <Route path="fees/new" element={<FeeFormPage />} />
            <Route path="fees/edit/:id" element={<FeeFormPage />} />
            <Route path="salary" element={<SalaryOptionsPage />} />
            <Route path="salary/upload" element={<SalaryBulkUploadPage />} />
            <Route path="salary-form" element={<SalaryFormPage />} />
            <Route path="salary-preview" element={<SalaryPreviewPage />} />
            <Route path="salary/manual" element={<SalaryFormPage />} />
            <Route path="salary/edit/:id" element={<SalaryFormPage />} />
            <Route path="salary/list" element={<SalaryListPage />} />
            <Route path="fee-structures" element={<FeeStructuresPage />} />
            <Route path="pending-payments" element={<PendingPaymentsPage />} />
            <Route path="discounts" element={<DiscountsPage />} />
            <Route path="refunds" element={<RefundsPage />} />
            <Route path="analytics" element={<AdvancedAnalyticsPage />} />
            <Route path="ai-insights" element={<AiInsightsPage />} />
            <Route path="activities" element={<ActivityTimelinePage />} />
            <Route path="parents" element={<ParentManagementPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="academic-years" element={<AcademicYearsPage />} />
            <Route path="users" element={<UserManagementPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            <Route path="backup-restore" element={<BackupRestorePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
        <PwaInstallPrompt />
      </AuthProvider>
    </ThemeProvider>
  );
}