import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Signup from './pages/Signup'
import VoterDashboard from './pages/VoterDashboard'
import CreatorDashboard from './pages/CreatorDashboard'
import AdminDashboard from './pages/AdminDashboard'
import PollDetail from './pages/PollDetail'
import CreatePoll from './pages/CreatePoll'
import Profile from './pages/Profile'
import ScrollToTop from './components/ScrollToTop'

function RedirectToDashboard(){
  const sessionRaw = sessionStorage.getItem('vp_session')
  if(!sessionRaw) return <Navigate to="/login" replace />
  
  let session
  try {
    session = JSON.parse(sessionRaw)
  } catch(e) {
    return <Navigate to="/login" replace />
  }

  if(session.role === 'admin') return <Navigate to="/admin" replace />
  if(session.role === 'creator') return <Navigate to="/creator" replace />
  return <Navigate to="/voter" replace />
}

function RedirectIfAuth({ children }) {
  const session = JSON.parse(sessionStorage.getItem('vp_session') || 'null')
  if (session) {
    const map = { voter:'/voter', creator:'/creator', admin:'/admin' }
    return <Navigate to={map[session.role]} replace />
  }
  return children
}

export default function App() {
  return (
    <div className="app-root">
      <ScrollToTop />
      <Navbar />
      <main className="app-content">
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<RedirectToDashboard />} />

          {/* Public routes */}
          <Route path="/login" element={<RedirectIfAuth><Login /></RedirectIfAuth>} />
          <Route path="/signup" element={<RedirectIfAuth><Signup /></RedirectIfAuth>} />

          {/* Voter routes */}
          <Route 
            path="/voter" 
            element={
              <ProtectedRoute allowedRole="voter">
                <VoterDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/voter/poll/:id" 
            element={
              <ProtectedRoute allowedRole="voter">
                <PollDetail />
              </ProtectedRoute>
            } 
          />

          {/* Creator routes */}
          <Route 
            path="/creator" 
            element={
              <ProtectedRoute allowedRole="creator">
                <CreatorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/creator/create" 
            element={
              <ProtectedRoute allowedRole="creator">
                <CreatePoll />
              </ProtectedRoute>
            } 
          />

          {/* Admin routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />

          {/* Profile (any authenticated role) */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } 
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
