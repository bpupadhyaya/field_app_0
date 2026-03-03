import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { setTokenProvider } from './api/client'
import { Layout } from './components/Layout'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider, useAuth } from './context/AuthContext'
import { AccessAdminPage } from './pages/AccessAdminPage'
import { EmployeeCreatePage } from './pages/EmployeeCreatePage'
import { EmployeeListPage } from './pages/EmployeeListPage'
import { EmployeeSearchPage } from './pages/EmployeeSearchPage'
import { EquipmentCreatePage } from './pages/EquipmentCreatePage'
import { EquipmentCheckoutPage } from './pages/EquipmentCheckoutPage'
import { EquipmentListPage } from './pages/EquipmentListPage'
import { EquipmentSearchPage } from './pages/EquipmentSearchPage'
import { LoginPage } from './pages/LoginPage'
import { PaymentHistoryPage } from './pages/PaymentHistoryPage'
import { UserAdminPage } from './pages/UserAdminPage'
import './styles.css'

function AppRoutes() {
  const { auth } = useAuth()
  setTokenProvider(() => auth.token)

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/employees/new" replace />} />
        <Route path="employees/new" element={<EmployeeCreatePage />} />
        <Route path="employees/list" element={<EmployeeListPage />} />
        <Route path="employees/search" element={<EmployeeSearchPage />} />

        <Route path="equipments/new" element={<EquipmentCreatePage />} />
        <Route path="equipments/list" element={<EquipmentListPage />} />
        <Route path="equipments/search" element={<EquipmentSearchPage />} />
        <Route path="equipments/:id/buy" element={<EquipmentCheckoutPage />} />
        <Route path="payments/history" element={<PaymentHistoryPage />} />

        <Route path="access" element={<AccessAdminPage />} />
        <Route path="users" element={<UserAdminPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </React.StrictMode>,
)
