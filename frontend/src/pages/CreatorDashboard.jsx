import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPolls, getVotes, deletePoll } from '../utils/localStorage'
import { Plus, BarChart3, TrendingUp, Users, Calendar, MoreHorizontal, CalendarDays, Lock, Globe, Check, Trash2, Edit2, X } from 'lucide-react'
import EmptyState from '../components/EmptyState'

// Helper to format date
const formatDate = (dateString) => {
  if (!dateString) return 'No end date'
  const options = { month: 'short', day: 'numeric' }
  return `Ends ${new Date(dateString).toLocaleDateString(undefined, options)}`
}

export default function CreatorDashboard() {
  const { currentUser } = useAuth()
  const nav = useNavigate()
  
  const [polls, setPolls] = useState([])
  const [votes, setVotes] = useState([])
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [activePoll, setActivePoll] = useState(null)
  const [dropdownOpenId, setDropdownOpenId] = useState(null)
  const dropdownRefs = useRef({})

  useEffect(() => {
    loadData()
    
    // Close dropdown on outside click
    const handleClickOutside = (e) => {
      let clickedInside = false
      Object.values(dropdownRefs.current).forEach(ref => {
        if (ref && ref.contains(e.target)) clickedInside = true
      })
      if (!clickedInside) setDropdownOpenId(null)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const loadData = () => {
    const session = JSON.parse(sessionStorage.getItem('vp_session') || 'null')
    const allPolls = JSON.parse(localStorage.getItem('vp_polls') || '[]')
    const allVotes = JSON.parse(localStorage.getItem('vp_votes') || '[]')
    
    setPolls(allPolls.filter(p => p.creatorId === session?.userId))
    setVotes(allVotes)
  }

  const handleDelete = (pollId) => {
    if (confirm("Are you sure you want to delete this poll? This action cannot be undone.")) {
      deletePoll(pollId)
      loadData()
      if (activePoll?.id === pollId) setDrawerOpen(false)
    }
    setDropdownOpenId(null)
  }

  const today = new Date().toISOString().split('T')[0]
  const isPollActive = (poll) => !poll.endDate || poll.endDate >= today

  const myVotes = votes.filter(v => polls.some(p => p.id === v.pollId))
  const activePollsCount = polls.filter(isPollActive).length
  
  // This month logic
  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()
  const thisMonthPolls = polls.filter(p => {
    const d = new Date(p.createdAt || new Date())
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear
  }).length

  const openResults = (poll) => {
    setActivePoll(poll)
    setDrawerOpen(true)
  }

  // Calculate vote percentages for drawer
  const getResults = (poll) => {
    if (!poll) return []
    const pollVotes = votes.filter(v => v.pollId === poll.id)
    const total = pollVotes.length
    return poll.candidates.map(c => {
      const count = pollVotes.filter(v => v.candidateId === c.id).length
      return {
        ...c,
        count,
        percentage: total > 0 ? Math.round((count / total) * 100) : 0
      }
    }).sort((a,b) => b.count - a.count)
  }

  return (
    <div className="page" style={{ paddingBottom: 'var(--sp-16)' }}>
      
      {/* Page Header */}
      <div style={{ background: 'var(--white)', borderBottom: '1px solid var(--border)', padding: '32px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 32, color: 'var(--text-primary)' }}>
              Your Polls
            </h1>
            <p style={{ margin: '4px 0 0 0', fontSize: 16, color: 'var(--text-secondary)' }}>
              Manage and track your voting polls
            </p>
          </div>
          <button className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={() => nav('/creator/create')}>
            <Plus size={18} /> Create Poll
          </button>
        </div>
      </div>

      <div className="container">
        {/* Stats Strip */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', 
          gap: 20, 
          marginTop: 32, 
          marginBottom: 24 
        }}>
          {[
            { label: 'Total Polls', value: polls.length, icon: BarChart3 },
            { label: 'Active Polls', value: activePollsCount, icon: TrendingUp },
            { label: 'Total Votes', value: myVotes.length, icon: Users },
            { label: 'This Month', value: thisMonthPolls, icon: Calendar }
          ].map((stat, i) => (
            <div key={i} className="card" style={{ padding: 28, transition: 'var(--transition)' }}>
              <div style={{ 
                width: 36, height: 36, borderRadius: 8, 
                background: 'rgba(0,113,227,0.1)', 
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: 'var(--accent)'
              }}>
                <stat.icon size={20} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--accent)', marginTop: 16, lineHeight: 1 }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginTop: 6, fontWeight: 600 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        {/* Polls Grid */}
        {polls.length === 0 ? (
          <EmptyState 
            icon={BarChart3} 
            title="No polls yet"
            subtitle="It looks like you haven't created any polls. Set up your first poll to get started."
            actionLabel="+ Create your first poll"
            onAction={() => nav('/creator/create')}
          />
        ) : (
          <div className="polls-grid">
            {polls.map(poll => {
              const active = isPollActive(poll)
              const pollVotes = votes.filter(v => v.pollId === poll.id).length
              const title = poll.title || 'Untitled'
              const description = poll.description || ''
              const candidatesCount = poll.candidates ? poll.candidates.length : 0

              return (
                <div key={poll.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: 4, background: active ? 'var(--accent)' : 'var(--danger)' }} />
                  
                  <div style={{ padding: 24, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-primary)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {title}
                    </h3>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '8px 0 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                      {description}
                    </p>

                    <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                      {poll.isPrivate ? (
                        <div className="badge badge-gray"><Lock size={12} /> Private</div>
                      ) : (
                        <div className="badge badge-blue"><Globe size={12} /> Public</div>
                      )}
                      
                      {active ? (
                        <div className="badge badge-green"><Check size={12} /> Active</div>
                      ) : (
                        <div className="badge badge-red"><X size={12} /> Ended</div>
                      )}
                    </div>

                    <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', margin: '16px 0', padding: '16px 0', display: 'flex', gap: 16 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                        <Users size={16} /> {candidatesCount} candidates
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>
                        <TrendingUp size={16} /> {pollVotes} votes
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 500 }}>
                      <CalendarDays size={14} /> {formatDate(poll.endDate)}
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface-2)' }}>
                    <button className="btn-ghost" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => openResults(poll)}>
                      View Results
                    </button>
                    
                    <div style={{ position: 'relative' }} ref={el => dropdownRefs.current[poll.id] = el}>
                      <button 
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}
                        onClick={() => setDropdownOpenId(dropdownOpenId === poll.id ? null : poll.id)}
                      >
                        <MoreHorizontal size={20} />
                      </button>

                      {dropdownOpenId === poll.id && (
                        <div className="dropdown-anim" style={{
                          position: 'absolute', bottom: '100%', right: 0, marginBottom: 8,
                          background: 'white', border: '1px solid var(--border)', borderRadius: 8,
                          boxShadow: 'var(--shadow-md)', minWidth: 140, overflow: 'hidden', padding: '4px 0', zIndex: 10
                        }}>
                          <button 
                            disabled
                            style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 14, display: 'flex', gap: 8, alignItems: 'center', color: 'var(--text-tertiary)', cursor: 'not-allowed' }}
                          >
                            <Edit2 size={14} /> Edit (Soon)
                          </button>
                          <div style={{ height: 1, background: 'var(--border)', margin: '4px 0' }} />
                          <button 
                            onClick={() => handleDelete(poll.id)}
                            style={{ width: '100%', padding: '10px 16px', background: 'none', border: 'none', textAlign: 'left', fontSize: 14, display: 'flex', gap: 8, alignItems: 'center', color: 'var(--danger)', cursor: 'pointer' }}
                            onMouseEnter={e => e.currentTarget.style.background = '#fde8e8'}
                            onMouseLeave={e => e.currentTarget.style.background = 'none'}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Slide-in Drawer overlay */}
      {drawerOpen && (
        <div 
          className="dropdown-anim"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 998 }}
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Slide-in Drawer */}
      <div 
        style={{
          position: 'fixed', top: 0, right: 0, width: '100%', maxWidth: 420, height: '100vh', 
          background: 'var(--white)', boxShadow: 'var(--shadow-lg)', zIndex: 999,
          transform: drawerOpen ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s cubic-bezier(0.25,0.1,0.25,1)',
          display: 'flex', flexDirection: 'column'
        }}
      >
        <div style={{ padding: '24px 32px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: 20, fontWeight: 700, margin: 0, color: 'var(--text-primary)', display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {activePoll?.title}
          </h2>
          <button onClick={() => setDrawerOpen(false)} style={{ background: 'var(--surface-2)', border: 'none', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text-primary)' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 32 }}>
          <h3 style={{ fontSize: 15, textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)', marginBottom: 24 }}>Results</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {getResults(activePoll).map(c => (
              <div key={c.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{c.name}</span>
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>{c.count} ({c.percentage}%)</span>
                </div>
                <div style={{ height: 8, background: 'var(--surface-2)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div 
                    style={{ 
                      height: '100%', 
                      background: 'var(--accent)', 
                      borderRadius: 'var(--radius-full)', 
                      width: drawerOpen ? `${c.percentage}%` : '0%',
                      transition: 'width 1s cubic-bezier(0.25,0.1,0.25,1) 0.1s' 
                    }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ padding: 24, borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
          <div style={{ fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center' }}>
            Total votes cast: <strong>{activePoll ? votes.filter(v => v.pollId === activePoll.id).length : 0}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
