import { Navigate, Outlet } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth.js'

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
