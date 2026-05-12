import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children, allowedRole }) {
  const session = JSON.parse(sessionStorage.getItem('vp_session') || 'null')
  
  if (!session) return <Navigate to="/login" replace />
  
  if (allowedRole && session.role !== allowedRole) {
    const redirectMap = { voter: '/voter', creator: '/creator', admin: '/admin' }
    return <Navigate to={redirectMap[session.role] || '/login'} replace />
  }
  
  return children
}
