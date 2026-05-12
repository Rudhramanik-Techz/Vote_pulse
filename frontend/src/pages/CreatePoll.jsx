import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { savePoll } from '../utils/localStorage'
import { ArrowLeft, Plus, Trash2, Globe, Lock, CheckCircle2, XCircle } from 'lucide-react'

function simpleUUID() {
  return `p_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`
}

export default function CreatePoll() {
  const { currentUser } = useAuth()
  const nav = useNavigate()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0])
  const [endDate, setEndDate] = useState('')
  const [isPrivate, setIsPrivate] = useState(false)
  const [password, setPassword] = useState('')
  
  const [candidates, setCandidates] = useState([
    { id: simpleUUID(), name: '', bio: '' },
    { id: simpleUUID(), name: '', bio: '' }
  ])
  
  const [errors, setErrors] = useState({})

  function handleAddCandidate() {
    if (candidates.length >= 10) return
    setCandidates([...candidates, { id: simpleUUID(), name: '', bio: '' }])
  }

  function handleRemoveCandidate(id) {
    if (candidates.length <= 2) return
    setCandidates(candidates.filter(c => c.id !== id))
  }

  function updateCandidate(id, field, value) {
    setCandidates(candidates.map(c => c.id === id ? { ...c, [field]: value } : c))
  }

  function validate() {
    const newErrors = {}
    if (!title.trim()) newErrors.title = 'Title is required.'
    if (isPrivate && !password.trim()) newErrors.password = 'Password is required for private polls.'
    
    const validCandidates = candidates.filter(c => c.name.trim())
    if (validCandidates.length < 2) {
      newErrors.candidates = 'At least 2 candidates with names are required.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    const session = JSON.parse(sessionStorage.getItem('vp_session') || '{}')

    const newPoll = {
      id: crypto.randomUUID(),
      title,
      description,
      creatorId: session.userId,
      creatorName: session.name,
      candidates: candidates.filter(c => c.name.trim() !== ''),
      isPrivate,
      password: isPrivate ? btoa(password) : null,
      startDate,
      endDate: endDate || null,
      createdAt: new Date().toISOString(),
      status: 'active'
    }

    const existing = JSON.parse(localStorage.getItem('vp_polls') || '[]')
    localStorage.setItem('vp_polls', JSON.stringify([...existing, newPoll]))
    
    alert('Poll created!') // Using alert as fallback for toast.success
    nav('/creator')
  }

  return (
    <div className="page" style={{ paddingBottom: 'var(--sp-16)' }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'center' }}>
        <div className="card" style={{ width: '100%', maxWidth: 720, padding: 40, marginTop: 32 }}>
          
          <Link to="/creator" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'var(--text-secondary)', fontWeight: 500, fontSize: 14, marginBottom: 24 }}>
            <ArrowLeft size={16} /> Back to dashboard
          </Link>

          <h1 style={{ margin: '0 0 32px 0', fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-primary)' }}>
            Create a Poll
          </h1>

          {errors.form && (
            <div className="dropdown-anim" style={{ background: '#fde8e8', color: 'var(--danger)', padding: 12, borderRadius: 'var(--radius-sm)', fontSize: 14, marginBottom: 24 }}>
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            
            {/* Title */}
            <div style={{ marginBottom: 20 }}>
              <label className="label">Poll Title</label>
              <div style={{ position: 'relative' }}>
                <input 
                  className="input" 
                  value={title} 
                  onChange={e => { setTitle(e.target.value); setErrors({...errors, title: null}) }} 
                  placeholder="What are we voting on?"
                  onBlur={() => { if(!title.trim()) setErrors({...errors, title: 'Title is required.'}) }}
                  style={{ paddingRight: 40 }}
                />
                <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                   {errors.title && <XCircle size={16} color="var(--danger)" />}
                   {!errors.title && title.trim() && <CheckCircle2 size={16} color="var(--success)" />}
                </div>
              </div>
              {errors.title && <div className="dropdown-anim" style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4 }}>{errors.title}</div>}
            </div>

            {/* Description */}
            <div style={{ marginBottom: 24 }}>
              <label className="label">Description (Optional)</label>
              <textarea 
                className="input" 
                rows={4} 
                value={description} 
                onChange={e => setDescription(e.target.value)} 
                placeholder="Add more details about this poll..."
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Dates */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
              <div>
                <label className="label">Start Date</label>
                <input 
                  className="input" 
                  type="date"
                  value={startDate} 
                  onChange={e => setStartDate(e.target.value)} 
                />
              </div>
              <div>
                <label className="label">End Date (Optional)</label>
                <input 
                  className="input" 
                  type="date"
                  value={endDate} 
                  onChange={e => setEndDate(e.target.value)} 
                  min={startDate}
                />
              </div>
            </div>

            {/* Visibility Toggle */}
            <div style={{ marginBottom: 24 }}>
              <label className="label" style={{ marginBottom: 12 }}>Visibility</label>
              <div style={{ display: 'inline-flex', background: 'var(--surface)', padding: 4, borderRadius: 'var(--radius-full)' }}>
                <button 
                  type="button"
                  onClick={() => setIsPrivate(false)}
                  style={{
                    padding: '8px 24px', border: 'none', borderRadius: 'var(--radius-full)',
                    background: !isPrivate ? 'var(--white)' : 'transparent',
                    boxShadow: !isPrivate ? 'var(--shadow-sm)' : 'none',
                    fontWeight: 600, fontSize: 14, color: !isPrivate ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'var(--transition)'
                  }}
                >
                  <Globe size={16} /> Public
                </button>
                <button 
                  type="button"
                  onClick={() => setIsPrivate(true)}
                  style={{
                    padding: '8px 24px', border: 'none', borderRadius: 'var(--radius-full)',
                    background: isPrivate ? 'var(--white)' : 'transparent',
                    boxShadow: isPrivate ? 'var(--shadow-sm)' : 'none',
                    fontWeight: 600, fontSize: 14, color: isPrivate ? 'var(--text-primary)' : 'var(--text-secondary)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, transition: 'var(--transition)'
                  }}
                >
                  <Lock size={16} /> Private
                </button>
              </div>

              {isPrivate && (
                <div className="dropdown-anim" style={{ marginTop: 16 }}>
                  <label className="label">Access Password</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      className="input" 
                      type="text" 
                      value={password} 
                      onChange={e => { setPassword(e.target.value); setErrors({...errors, password: null}) }} 
                      placeholder="Enter a secure password"
                      onBlur={() => { if(!password.trim()) setErrors({...errors, password: 'Password is required for private polls.'}) }}
                      style={{ paddingRight: 40 }}
                    />
                    <div style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', display: 'flex' }}>
                       {errors.password && <XCircle size={16} color="var(--danger)" />}
                       {!errors.password && password.trim() && <CheckCircle2 size={16} color="var(--success)" />}
                    </div>
                  </div>
                  {errors.password && <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 4 }}>{errors.password}</div>}
                </div>
              )}
            </div>

            <div style={{ height: 1, background: 'var(--border)', margin: '32px 0' }} />

            {/* Candidates */}
            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <label className="label" style={{ margin: 0 }}>Candidates / Options</label>
                <span style={{ fontSize: 13, color: 'var(--text-tertiary)' }}>{candidates.length} / 10 max</span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {candidates.map((c, index) => (
                  <div key={c.id} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                      <input 
                        className="input" 
                        value={c.name} 
                        onChange={e => updateCandidate(c.id, 'name', e.target.value)} 
                        placeholder={`Option ${index + 1}`} 
                      />
                      <input 
                        className="input" 
                        style={{ padding: '10px 14px', fontSize: 14 }}
                        value={c.bio} 
                        onChange={e => updateCandidate(c.id, 'bio', e.target.value)} 
                        placeholder="Short bio or description (optional)" 
                      />
                    </div>
                    {candidates.length > 2 && (
                      <button 
                        type="button"
                        onClick={() => handleRemoveCandidate(c.id)}
                        style={{ 
                          width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          background: '#fde8e8', color: 'var(--danger)', border: 'none', borderRadius: 'var(--radius-sm)',
                          cursor: 'pointer', flexShrink: 0
                        }}
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              
              {errors.candidates && <div className="dropdown-anim" style={{ color: 'var(--danger)', fontSize: 13, marginTop: 12 }}>{errors.candidates}</div>}

              {candidates.length < 10 && (
                <button 
                  type="button"
                  className="btn-secondary"
                  onClick={handleAddCandidate}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 16, padding: '10px 20px' }}
                >
                  <Plus size={16} /> Add Option
                </button>
              )}
            </div>

            <button className="btn-primary" type="submit" style={{ width: '100%', height: 50, marginTop: 32, fontSize: 16 }}>
              Create Poll
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}
