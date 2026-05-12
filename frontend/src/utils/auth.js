import { getUsers } from './localStorage'

export function verifyUser(email, password) {
  const users = getUsers()
  const hash = btoa(password || '')
  return users.find(u => u.email === email && u.passwordHash === hash) || null
}

export function createUser({ name, email, password, role = 'voter' }) {
  const id = `u_${Date.now()}_${Math.floor(Math.random()*9000+1000)}`
  const passwordHash = btoa(password || '')
  return { id, name, email, passwordHash, role, avatar: null, bio: '' }
}
