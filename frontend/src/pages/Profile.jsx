import React, { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPolls, getVotes } from '../utils/localStorage'
import { Camera, CheckCircle2, XCircle } from 'lucide-react'

export default function Profile() {
  const { login, logout } = useAuth()
  const nav = useNavigate()
  
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [avatar, setAvatar] = useState('')
  const [stats, setStats] = useState({})
  
  const [nameError, setNameError] = useState(false)
  const [saving, setSaving] = useState(false)

  const fileInputRef = useRef(null)

  useEffect(() => {
    const session = JSON.parse(sessionStorage.getItem('vp_session') || 'null')
    if (!session) {
      nav('/login')
      return
    }

    const users = JSON.parse(localStorage.getItem('vp_users') || '[]')
    const foundUser = users.find(u => u.id === session.userId)
    
    if (!foundUser) {
      logout()
      nav('/login')
      return
    }

    setUser(foundUser)
    setName(foundUser.name || '')
    setBio(foundUser.bio || '')
    setAvatar(foundUser.avatar || '')

    // Compute stats
    const votes = getVotes()
    const polls = getPolls()
    
    let computedStats = {}
    if (foundUser.role === 'voter') {
      computedStats.pollsVoted = votes.filter(v => v.userId === foundUser.id).length
    } else if (foundUser.role === 'creator') {
      const creatorPolls = polls.filter(p => p.creatorId === foundUser.id)
      computedStats.pollsCreated = creatorPolls.length
      computedStats.votesReceived = votes.filter(v => creatorPolls.some(p => p.id === v.pollId)).length
    } else if (foundUser.role === 'admin') {
      computedStats.pollsManaged = polls.length
      computedStats.usersRegistered = users.length
    }
    setStats(computedStats)
  }, [nav, logout])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => {
      const b64 = reader.result
      setAvatar(b64)
      updateUserField('avatar', b64)
    }
    reader.readAsDataURL(file)
  }

  const updateUserField = (field, value) => {
    if (!user) return
    const users = JSON.parse(localStorage.getItem('vp_users') || '[]')
    const idx = users.findIndex(u => u.id === user.id)
    if (idx !== -1) {
      users[idx] = { ...users[idx], [field]: value }
      localStorage.setItem('vp_users', JSON.stringify(users))
      setUser(users[idx])
    }
  }

  const handleSave = () => {
    if (!name.trim()) {
      setNameError(true)
      return
    }
    
    setSaving(true)
    setTimeout(() => {
      const users = JSON.parse(localStorage.getItem('vp_users') || '[]')
      const idx = users.findIndex(u => u.id === user.id)
      
      if (idx !== -1) {
        users[idx] = { ...users[idx], name, bio, avatar }
        localStorage.setItem('vp_users', JSON.stringify(users))
        setUser(users[idx])
        
        // update session
        const session = JSON.parse(sessionStorage.getItem('vp_session') || '{}')
        sessionStorage.setItem('vp_session', JSON.stringify({ ...session, name }))
        
        // trigger context update visually
        login(users[idx])
      }
      
      setSaving(false)
      alert("Profile updated!") // fallback toast
    }, 600)
  }

  const handleSignout = () => {
    logout()
    nav('/login')
  }

  // Loading guard
  if (!user) return null

  const getRoleBadge = (role) => {
    if (role === 'admin') return <span className="badge badge-red">Admin</span>
    if (role === 'creator') return <span className="badge badge-purple" style={{ background: '#f3e8ff', color: '#6b21a8' }}>Creator</span>
    return <span className="badge badge-blue">Voter</span>
  }

  const joinedDate = new Date(parseInt(user.id.split('_')[1]) || Date.now())
  const monthYear = joinedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const validName = name.trim().length > 0

  return (
    <div className="page" style={{ paddingBottom: 'var(--sp-16)' }}>
      <div className="container" style={{ maxWidth: 860, paddingTop: 40 }}>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: 32, alignItems: 'start' }} className="profile-grid">
          
          {/* Left Sidebar */}
          <div className="card fadeUp" style={{ padding: 32, textAlign: 'center', animationDelay: '0.1s' }}>
            
            <div 
              style={{
                width: 120, height: 120, borderRadius: '50%', margin: '0 auto',
                background: avatar ? `url(${avatar}) center/cover` : '#0071e3',
                color: 'white', position: 'relative', overflow: 'hidden', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: 40
              }}
              onClick={() => fileInputRef.current?.click()}
              onMouseEnter={e => e.currentTarget.querySelector('.avatar-overlay').style.opacity = 1}
              onMouseLeave={e => e.currentTarget.querySelector('.avatar-overlay').style.opacity = 0}
            >
              {!avatar && name.charAt(0).toUpperCase()}
              
              <div 
                className="avatar-overlay"
                style={{
                  position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0, transition: 'opacity 0.2s', zIndex: 10
                }}
              >
                <Camera color="white" size={24} />
              </div>
            </div>
            
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: 'none' }} />

            <h2 style={{ fontSize: 20, fontWeight: 600, color: 'var(--text-primary)', margin: '16px 0 0 0' }}>
              {name}
            </h2>
            <div style={{ marginTop: 8 }}>{getRoleBadge(user.role)}</div>
            <div style={{ fontSize: 13, color: 'var(--text-tertiary)', marginTop: 6 }}>
              Member since {monthYear}
            </div>

            <div style={{ marginTop: 24, paddingTop: 24, borderTop: '1px solid var(--border)' }}>
              {user.role === 'voter' && (
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--accent)', lineHeight: 1 }}>{stats.pollsVoted || 0}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 8, fontWeight: 600 }}>Polls Voted</div>
                </div>
              )}
              {user.role === 'creator' && (
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--accent)', lineHeight: 1 }}>{stats.pollsCreated || 0}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 6, fontWeight: 600 }}>Polls Created</div>
                  </div>
                  <div style={{ width: 1, height: 32, background: 'var(--border)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--accent)', lineHeight: 1 }}>{stats.votesReceived || 0}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 6, fontWeight: 600 }}>Votes Received</div>
                  </div>
                </div>
              )}
              {user.role === 'admin' && (
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--accent)', lineHeight: 1 }}>{stats.usersRegistered || 0}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 6, fontWeight: 600 }}>Total Users</div>
                  </div>
                  <div style={{ width: 1, height: 32, background: 'var(--border)' }} />
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--accent)', lineHeight: 1 }}>{stats.pollsManaged || 0}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 6, fontWeight: 600 }}>Total Polls</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Main Area */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <h1 className="fadeUp" style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--text-primary)', animationDelay: '0.2s' }}>
              Edit Profile
            </h1>

            <div className="card fadeUp" style={{ padding: 32, animationDelay: '0.3s' }}>
              
              <div style={{ marginBottom: 20 }}>
                <label className="label">Display Name</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    className="input" 
                    value={name} 
                    onChange={e => {setName(e.target.value); setNameError(false)}} 
                    onBlur={() => { if(!name.trim()) setNameError(true) }}
                    style={{ paddingRight: 40 }}
                  />
                  {/* Validation Icon Micro-interaction */}
                  <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                    {nameError && <XCircle size={16} color="var(--danger)" />}
                    {!nameError && validName && <CheckCircle2 size={16} color="var(--success)" />}
                  </div>
                </div>
                {nameError && <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4, animation: 'dropdownFadeIn 0.2s ease forwards' }}>Display name is required</div>}
              </div>

              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
                  <label className="label" style={{ margin: 0 }}>Bio</label>
                  <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{bio.length} / 150</span>
                </div>
                <textarea 
                  className="input" 
                  rows={4} 
                  value={bio} 
                  onChange={e => setBio(e.target.value.slice(0, 150))} 
                  style={{ resize: 'none' }}
                  placeholder="Tell us a little about yourself"
                />
              </div>

              <div>
                <label className="label">Email Address</label>
                <input 
                  className="input" 
                  value={user.email} 
                  disabled
                  style={{ background: 'var(--surface-2)', cursor: 'not-allowed', color: 'var(--text-secondary)' }}
                />
                <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 6 }}>Your email cannot be changed</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24 }}>
                <button 
                  className="btn-primary" 
                  onClick={handleSave} 
                  disabled={saving}
                  style={{ width: 160, height: 44, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                >
                  {saving ? <div className="spinner" /> : 'Save changes'}
                </button>
              </div>

            </div>

            {/* Danger Zone */}
            <div className="card fadeUp" style={{ padding: 24, border: '1.5px solid #fde8e8', background: '#fff8f8', animationDelay: '0.4s' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 12 }}>Session</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 500, color: 'var(--text-primary)' }}>Sign out</div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>You will be logged out of VotePulse</div>
                </div>
                <button className="btn-ghost" onClick={handleSignout} style={{ color: 'var(--danger)' }}>
                  Sign Out
                </button>
              </div>
            </div>

          </div>
        </div>

      </div>
      
      {/* Basic Mobile Grid override */}
      <style>{`
        @media (max-width: 768px) {
          .profile-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
