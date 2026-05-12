import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getUsers, saveUser } from '../utils/localStorage'
import { createUser as createUserUtil } from '../utils/auth'
import { useAuth } from '../context/AuthContext'
import { CheckSquare, Vote, PenSquare, CheckCircle2, XCircle } from 'lucide-react'

function simpleUUID() {
  return `u_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`
}

export default function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('voter') // 'voter' or 'creator'
  const [errors, setErrors] = useState({})
  const nav = useNavigate()
  const { login } = useAuth()

  function validate() {
    const newErrors = {}
    if (!name.trim()) newErrors.name = 'Full name is required.'
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      newErrors.email = 'Valid email is required.'
    }
    if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    const users = getUsers()
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      setErrors({ form: 'An account with this email already exists.' })
      return
    }

    const newUser = createUserUtil({ name, email, password, role })
    if (!newUser.id) newUser.id = simpleUUID()
    saveUser(newUser)

    login(newUser)

    if (newUser.role === 'creator') nav('/creator')
    else if (newUser.role === 'admin') nav('/admin')
    else nav('/voter')
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left Panel (Hidden on Mobile) */}
      <div 
        className="hidden-mobile" 
        style={{
          flex: 1,
          background: 'linear-gradient(145deg, #0d47a1 0%, #0071e3 60%, #34aadc 100%)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--sp-12)'
        }}
      >
        {/* Floating Background Circles */}
        <div className="floating-circle" style={{ width: 140, height: 140, top: '15%', left: '10%', animationDuration: '12s' }} />
        <div className="floating-circle" style={{ width: 200, height: 200, top: '60%', right: '-5%', animationDuration: '14s' }} />
        <div className="floating-circle" style={{ width: 80, height: 80, bottom: '20%', left: '20%', animationDuration: '9s' }} />
        <div className="floating-circle" style={{ width: 120, height: 120, top: '40%', right: '15%', animationDuration: '11s' }} />

        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <h1 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 38, 
            color: 'white', 
            lineHeight: 1.25, 
            maxWidth: 380, 
            margin: '0 auto 40px auto' 
          }}>
            Your voice. Your vote. Your future.
          </h1>

          {/* Feature Pills */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 460 }}>
            {['🗳 One vote per poll', '🔒 Public & private polls', '📊 Real-time results'].map((text, i) => (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.15)',
                color: 'white',
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                fontSize: 14,
                fontWeight: 500,
                backdropFilter: 'blur(4px)'
              }}>
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={{
        flex: 1,
        background: 'var(--white)',
        padding: 'var(--sp-8)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflowY: 'auto'
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Logo Mark */}
          <div className="hidden-desktop" style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <CheckSquare size={32} color="var(--accent)" strokeWidth={2.5} />
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 500, margin: 0, color: 'var(--text-primary)' }}>
              Create your account
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 8, margin: 0 }}>
              Get started and make your voice heard.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ marginBottom: 16 }}>
              <label className="label">Full Name</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  type="text" 
                  value={name} 
                  onChange={e => {setName(e.target.value); setErrors(prev => ({...prev, name: null, form: null}))}} 
                  placeholder="Ex. Jane Doe" 
                  onBlur={() => {
                    if(!name.trim()) setErrors(prev => ({...prev, name: 'Full name is required.'}))
                  }}
                  style={{ paddingRight: 40 }}
                />
                <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                   {errors.name && <XCircle size={16} color="var(--danger)" />}
                   {!errors.name && name && <CheckCircle2 size={16} color="var(--success)" />}
                </div>
              </div>
              {errors.name && <div className="dropdown-anim" style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4 }}>{errors.name}</div>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  type="email" 
                  value={email} 
                  onChange={e => {setEmail(e.target.value); setErrors(prev => ({...prev, email: null, form: null}))}} 
                  placeholder="Ex. jane@example.com" 
                  onBlur={() => {
                    if(!email) setErrors(prev => ({...prev, email: 'Email is required.'}))
                  }}
                  style={{ paddingRight: 40 }}
                />
                <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                   {errors.email && <XCircle size={16} color="var(--danger)" />}
                   {!errors.email && email && <CheckCircle2 size={16} color="var(--success)" />}
                </div>
              </div>
              {errors.email && <div className="dropdown-anim" style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4 }}>{errors.email}</div>}
            </div>

            <div style={{ marginBottom: 16 }}>
              <label className="label">Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  type="password" 
                  value={password} 
                  onChange={e => {setPassword(e.target.value); setErrors(prev => ({...prev, password: null}))}} 
                  placeholder="6+ characters" 
                  onBlur={() => {
                    if(password.length < 6) setErrors(prev => ({...prev, password: 'Password must be at least 6 characters.'}))
                  }}
                  style={{ paddingRight: 40 }}
                />
                <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                   {errors.password && <XCircle size={16} color="var(--danger)" />}
                   {!errors.password && password && <CheckCircle2 size={16} color="var(--success)" />}
                </div>
              </div>
              {errors.password && <div className="dropdown-anim" style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4 }}>{errors.password}</div>}
            </div>

            <div style={{ marginBottom: 24 }}>
              <label className="label" style={{ marginBottom: 12 }}>I want to be a...</label>
              <div style={{ display: 'flex', gap: 16 }}>
                
                {/* Voter Role Card */}
                <div 
                  onClick={() => setRole('voter')}
                  style={{
                    flex: 1,
                    cursor: 'pointer',
                    padding: 20,
                    borderRadius: 'var(--radius-lg)',
                    border: role === 'voter' ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                    background: role === 'voter' ? '#f0f7ff' : 'var(--surface)',
                    transition: 'all 0.2s ease',
                    userSelect: 'none'
                  }}
                >
                  <Vote size={24} color={role === 'voter' ? 'var(--accent)' : 'var(--text-tertiary)'} style={{ transition: 'color 0.2s' }} />
                  <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginTop: 12 }}>Voter</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Browse and vote on polls</div>
                </div>

                {/* Creator Role Card */}
                <div 
                  onClick={() => setRole('creator')}
                  style={{
                    flex: 1,
                    cursor: 'pointer',
                    padding: 20,
                    borderRadius: 'var(--radius-lg)',
                    border: role === 'creator' ? '2px solid var(--accent)' : '1.5px solid var(--border)',
                    background: role === 'creator' ? '#f0f7ff' : 'var(--surface)',
                    transition: 'all 0.2s ease',
                    userSelect: 'none'
                  }}
                >
                  <PenSquare size={24} color={role === 'creator' ? 'var(--accent)' : 'var(--text-tertiary)'} style={{ transition: 'color 0.2s' }} />
                  <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginTop: 12 }}>Creator</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>Create and manage polls</div>
                </div>
              </div>
            </div>

            {errors.form && (
              <div className="dropdown-anim" style={{ 
                background: '#fde8e8', color: 'var(--danger)', padding: 12, 
                borderRadius: 'var(--radius-sm)', fontSize: 14, marginBottom: 16, textAlign: 'center' 
              }}>
                {errors.form}
              </div>
            )}

            <button className="btn-primary" type="submit" style={{ width: '100%', height: 50, fontSize: 16 }}>
              Create account
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 32, fontSize: 15, color: 'var(--text-secondary)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>Log in</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
