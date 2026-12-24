import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '../components/layouts/AppShell'
import { ForbiddenPage } from '../portals/shared/ForbiddenPage'
import { NotFoundPage } from '../portals/shared/NotFoundPage'
import { PlaceholderPage } from '../portals/shared/PlaceholderPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route
            path="/login"
            element={<PlaceholderPage title="Business login" />}
          />
          <Route
            path="/register"
            element={<PlaceholderPage title="Business registration" />}
          />
          <Route
            path="/forgot-password"
            element={<PlaceholderPage title="Forgot password" />}
          />
          <Route
            path="/reset-password"
            element={<PlaceholderPage title="Reset password" />}
          />
          <Route
            path="/portal/login"
            element={<PlaceholderPage title="Supplier login" />}
          />

          <Route
            path="/owner"
            element={<Navigate to="/owner/dashboard" replace />}
          />
          <Route
            path="/owner/*"
            element={<PlaceholderPage title="Owner portal" />}
          />
          <Route
            path="/manager"
            element={<Navigate to="/manager/dashboard" replace />}
          />
          <Route
            path="/manager/*"
            element={<PlaceholderPage title="Manager portal" />}
          />
          <Route
            path="/inventory"
            element={<Navigate to="/inventory/dashboard" replace />}
          />
          <Route
            path="/inventory/*"
            element={<PlaceholderPage title="Inventory portal" />}
          />
          <Route
            path="/pos"
            element={<Navigate to="/pos/new-sale" replace />}
          />
          <Route
            path="/pos/*"
            element={<PlaceholderPage title="Cashier POS" />}
          />
          <Route
            path="/supplier"
            element={<Navigate to="/supplier/dashboard" replace />}
          />
          <Route
            path="/supplier/*"
            element={<PlaceholderPage title="Supplier portal" />}
          />

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
