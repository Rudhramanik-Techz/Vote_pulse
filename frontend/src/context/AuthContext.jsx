import React, { createContext, useContext, useState, useEffect } from 'react'
import { getUsers, saveUser } from '../utils/localStorage'
import { verifyUser, createUser as createUserUtil } from '../utils/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const raw = sessionStorage.getItem('vp_session')
    if (raw) {
      try {
        const sessionData = JSON.parse(raw)
        const users = getUsers()
        const fullUser = users.find(u => u.id === sessionData.userId)
        if (fullUser) {
          setCurrentUser(fullUser)
        } else if (sessionData.role === 'admin') {
          setCurrentUser({ id: 'admin', role: 'admin', name: 'Administrator' })
        }
      } catch (e) {}
    }
    setLoading(false)
  }, [])

  function login(user) {
    setCurrentUser(user)
    sessionStorage.setItem('vp_session', JSON.stringify({ userId: user.id, role: user.role, name: user.name }))
  }

  function logout() {
    sessionStorage.removeItem('vp_session')
    setCurrentUser(null)
  }

  function signup({ name, email, password, role = 'voter' }) {
    const users = getUsers()
    const newUser = createUserUtil({ name, email, password, role })
    saveUser(newUser)
    login(newUser)
    return { ok: true, user: newUser }
  }

  return (
    <AuthContext.Provider value={{ currentUser, login, logout, signup, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
