import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { getUsers } from '../utils/localStorage'
import { useAuth } from '../context/AuthContext'
import { CheckSquare, CheckCircle2, XCircle } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const nav = useNavigate()
  const { login } = useAuth()

  function validate() {
    const newErrors = {}
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      newErrors.email = 'Valid email is required.'
    }
    if (!password) {
      newErrors.password = 'Password is required.'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    // admin hardcoded for demo
    if (email === 'admin@votepulse.com' && password === 'admin123') {
      login({ id: 'admin', role: 'admin', name: 'Administrator' })
      return nav('/admin')
    }

    const users = getUsers()
    const hash = btoa(password || '')
    const user = users.find(u => u.email.toLowerCase() === (email || '').toLowerCase() && u.passwordHash === hash)
    
    if (!user) {
      setErrors({ form: 'Invalid email or password.' })
      return
    }

    login(user)

    if (user.role === 'creator') nav('/creator')
    else if (user.role === 'admin') nav('/admin')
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
        padding: 'var(--sp-12)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{ width: '100%', maxWidth: 400 }}>
          {/* Logo Mark */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 48 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <CheckSquare size={32} color="var(--accent)" strokeWidth={2.5} />
              <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)' }}>VotePulse</span>
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 500, margin: 0, color: 'var(--text-primary)' }}>
              Welcome back
            </h2>
            <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 8, margin: 0 }}>
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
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
                  onChange={e => {setPassword(e.target.value); setErrors(prev => ({...prev, password: null, form: null}))}} 
                  placeholder="••••••••" 
                  onBlur={() => {
                    if(!password) setErrors(prev => ({...prev, password: 'Password is required.'}))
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

            <div style={{ textAlign: 'right', marginBottom: 16 }}>
              <Link to="#" style={{ fontSize: 13, color: 'var(--text-secondary)', textDecoration: 'none' }}>
                Forgot password?
              </Link>
            </div>

            {errors.form && (
              <div className="dropdown-anim" style={{ 
                background: '#fde8e8', color: 'var(--danger)', padding: 12, 
                borderRadius: 'var(--radius-sm)', fontSize: 14, marginBottom: 16, textAlign: 'center' 
              }}>
                {errors.form}
              </div>
            )}

            <button className="btn-primary" type="submit" style={{ width: '100%', height: 50, fontSize: 16, marginTop: 8 }}>
              Sign in
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 32, fontSize: 15, color: 'var(--text-secondary)' }}>
            Don't have an account? <Link to="/signup" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
