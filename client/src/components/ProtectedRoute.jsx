import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isAuthenticated } from '../utils/auth.js'

function ProtectedRoute({ children }) {
  const location = useLocation()

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children ?? <Outlet />
}

export default ProtectedRoute
