import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import FeeFormPage from './pages/FeeFormPage';
import FeePreviewPage from './pages/FeePreviewPage';
import FeeListPage from './pages/FeeListPage';
import FeeOptionsPage from './pages/FeeOptionsPage';
import SalaryOptionsPage from './pages/SalaryOptionsPage';
import SalaryBulkUploadPage from './pages/SalaryBulkUploadPage';
import SalaryFormPage from './pages/SalaryFormPage';
import SalaryPreviewPage from './pages/SalaryPreviewPage';
import SalaryListPage from './pages/SalaryListPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import SettingsPage from './pages/SettingsPage';
import AppShell from './components/AppShell';
import PwaInstallPrompt from './components/PwaInstallPrompt';

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/fees" replace />} />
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
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/fees" replace />} />
        </Route>
      </Routes>
      <PwaInstallPrompt />
    </AuthProvider>
  );
}