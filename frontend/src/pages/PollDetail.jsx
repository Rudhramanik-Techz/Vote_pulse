import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPolls, getUsers, saveVote, getVotes } from '../utils/localStorage'
import { ArrowLeft, Lock, Check } from 'lucide-react'

function simpleUUID() {
  return `v_${Date.now()}_${Math.floor(Math.random() * 9000 + 1000)}`
}

export default function PollDetail() {
  const { id } = useParams()
  const { currentUser } = useAuth()
  const nav = useNavigate()
  
  const [poll, setPoll] = useState(null)
  const [creator, setCreator] = useState(null)
  const [loading, setLoading] = useState(true)
  
  const [unlocked, setUnlocked] = useState(false)
  const [passwordInput, setPasswordInput] = useState('')
  const [passwordError, setPasswordError] = useState(false)
  
  const [selectedCandidate, setSelectedCandidate] = useState(null)
  const [hasVoted, setHasVoted] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  
  const [results, setResults] = useState([])

  useEffect(() => {
    const allPolls = getPolls()
    const p = allPolls.find(x => x.id === id)
    if (!p) {
      nav('/voter')
      return
    }
    setPoll(p)
    
    const users = getUsers()
    const c = users.find(u => u.id === p.creatorId)
    setCreator(c)

    const allVotes = getVotes()
    const existingVote = allVotes.find(v => v.pollId === p.id && v.userId === currentUser.id)
    if (existingVote) {
      setHasVoted(true)
      setUnlocked(true)
      calculateResults(p, allVotes)
    } else {
      if (!p.isPrivate) setUnlocked(true)
    }
    
    setLoading(false)
  }, [id, currentUser.id, nav])

  const calculateResults = (p, allVotes) => {
    const pollVotes = allVotes.filter(v => v.pollId === p.id)
    const total = pollVotes.length
    const res = p.candidates.map(c => {
      const count = pollVotes.filter(v => v.candidateId === c.id).length
      return {
        ...c,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }
    }).sort((a,b) => b.count - a.count)
    setResults(res)
  }

  const handleUnlock = (e) => {
    e.preventDefault()
    if (passwordInput === poll.password) {
      setUnlocked(true)
      setPasswordError(false)
    } else {
      setPasswordError(true)
      setTimeout(() => setPasswordError(false), 500)
    }
  }

  const handleVote = () => {
    if (!selectedCandidate || hasVoted) return
    
    const vote = {
      id: simpleUUID(),
      pollId: poll.id,
      userId: currentUser.id,
      candidateId: selectedCandidate,
      createdAt: new Date().toISOString()
    }
    saveVote(vote)
    setHasVoted(true)
    setShowSuccess(true)
    calculateResults(poll, getVotes())
  }

  if (loading || !poll) return null

  const isExpired = poll.endDate && poll.endDate < new Date().toISOString().split('T')[0]

  return (
    <div className="page" style={{ paddingBottom: 'var(--sp-16)' }}>
      
      {/* Password Gate Modal */}
      {!unlocked && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 20
        }}>
          <div className="card dropdown-anim" style={{ width: '100%', maxWidth: 380, padding: 32, textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, background: '#f0f7ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px auto', color: 'var(--accent)' }}>
              <Lock size={32} />
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, margin: 0, color: 'var(--text-primary)' }}>
              This poll is private
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, margin: '8px 0 24px 0' }}>
              You need a password to view and vote on this poll.
            </p>
            <form onSubmit={handleUnlock}>
              <input 
                type="password"
                className="input"
                style={{ 
                  borderColor: passwordError ? 'var(--danger)' : 'transparent',
                  transform: passwordError ? 'translateX(4px)' : 'translateX(0)',
                  transition: 'border-color 0.2s, transform 0.1s'
                }}
                placeholder="Enter password"
                value={passwordInput}
                onChange={e => {setPasswordInput(e.target.value); setPasswordError(false)}}
                autoFocus
              />
              {passwordError && (
                <div style={{ color: 'var(--danger)', fontSize: 13, marginTop: 8, textAlign: 'left' }}>
                  Incorrect password
                </div>
              )}
              <button className="btn-primary" type="submit" style={{ width: '100%', marginTop: 24 }}>
                Enter Poll
              </button>
            </form>
            <Link to="/voter" style={{ display: 'block', marginTop: 16, color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 14 }}>
              Cancel and go back
            </Link>
          </div>
        </div>
      )}

      <div className="container" style={{ maxWidth: 680, paddingTop: 32 }}>
        <Link to="/voter" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, textDecoration: 'none', color: 'var(--text-secondary)', fontWeight: 500, fontSize: 14 }}>
          <ArrowLeft size={16} /> Back to polls
        </Link>

        <h1 style={{ marginTop: 24, marginBottom: 0, fontFamily: 'var(--font-display)', fontSize: 36, color: 'var(--text-primary)', lineHeight: 1.2 }}>
          {poll.title}
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
            {creator?.name?.charAt(0).toUpperCase() || '?'}
          </div>
          <div style={{ fontSize: 15, color: 'var(--text-secondary)' }}>
            by <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{creator?.name || poll.creatorName}</strong>
          </div>
          {isExpired && (
            <div className="badge badge-red" style={{ marginLeft: 'auto' }}>
              Ended
            </div>
          )}
        </div>

        {poll.description && (
          <div style={{ background: 'var(--surface)', borderRadius: 'var(--radius-md)', padding: 24, fontSize: 16, lineHeight: 1.7, color: 'var(--text-primary)', margin: '32px 0' }}>
            {poll.description}
          </div>
        )}

        {!hasVoted && !isExpired && unlocked && (
          <div style={{ marginTop: 40 }}>
            <label className="label" style={{ fontSize: 14, marginBottom: 16 }}>Choose a candidate</label>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {poll.candidates.map(c => {
                const isSelected = selectedCandidate === c.id
                return (
                  <div 
                    key={c.id} 
                    className="card"
                    onClick={() => setSelectedCandidate(c.id)}
                    style={{ 
                      padding: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16,
                      border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
                      background: isSelected ? '#f0f7ff' : 'var(--white)',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ 
                      width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                      background: isSelected ? 'var(--accent)' : 'var(--surface-2)',
                      color: isSelected ? 'white' : 'var(--text-primary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, fontWeight: 600, transition: 'all 0.15s'
                    }}>
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</div>
                      {c.bio && <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 4 }}>{c.bio}</div>}
                    </div>

                    <div style={{ 
                      width: 22, height: 22, borderRadius: '50%', flexShrink: 0,
                      border: isSelected ? '6px solid var(--accent)' : '2px solid var(--border)',
                      transition: 'all 0.15s ease'
                    }} />
                  </div>
                )
              })}
            </div>

            <button 
              className="btn-primary" 
              onClick={handleVote}
              disabled={!selectedCandidate}
              style={{ 
                width: '100%', height: 52, fontSize: 17, marginTop: 32,
                opacity: selectedCandidate ? 1 : 0.4, cursor: selectedCandidate ? 'pointer' : 'not-allowed'
              }}
            >
              Cast My Vote
            </button>
          </div>
        )}

        {/* Results View (Post-vote or Expired) */}
        {(hasVoted || isExpired) && unlocked && (
          <div className="dropdown-anim" style={{ marginTop: 40 }}>
            {showSuccess && (
              <div style={{ textAlign: 'center', marginBottom: 40, animation: 'dropdownFadeIn 0.5s ease forwards' }}>
                <div style={{ 
                  width: 64, height: 64, background: '#e6f9ee', borderRadius: '50%', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', 
                  margin: '0 auto 16px auto', color: '#1a7a3c' 
                }}>
                  <Check size={32} strokeWidth={3} />
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, margin: 0, color: 'var(--text-primary)' }}>Vote cast!</h2>
                <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginTop: 8 }}>Thank you for participating.</p>
              </div>
            )}

            {!showSuccess && isExpired && !hasVoted && (
              <div style={{ textAlign: 'center', marginBottom: 32, padding: 24, background: 'var(--surface)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: 16, color: 'var(--text-secondary)' }}>This poll has ended. You can view the final results below.</div>
              </div>
            )}

            <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', marginBottom: 24 }}>
              {isExpired ? 'Final Results' : 'Current Results'}
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: 32, background: 'var(--white)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
              {results.map(c => {
                const userVotedForThis = hasVoted && getVotes().find(v => v.pollId === poll.id && v.userId === currentUser.id)?.candidateId === c.id
                return (
                  <div key={c.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {c.name}
                        {userVotedForThis && <div className="badge badge-green" style={{ transform: 'scale(0.85)', transformOrigin: 'left center' }}>Your Vote</div>}
                      </span>
                      <span style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{c.count} ({c.percentage}%)</span>
                    </div>
                    <div style={{ height: 10, background: 'var(--surface-2)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          height: '100%', 
                          background: 'var(--accent)', 
                          borderRadius: 'var(--radius-full)', 
                          width: `${c.percentage}%`,
                          transition: 'width 1s cubic-bezier(0.25,0.1,0.25,1) 0.2s' 
                        }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
