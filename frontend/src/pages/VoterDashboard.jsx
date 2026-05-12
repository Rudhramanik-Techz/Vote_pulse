import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getPolls, getVotes } from '../utils/localStorage'
import { Search, Lock, Users, TrendingUp, CalendarDays } from 'lucide-react'
import EmptyState from '../components/EmptyState'

const formatDate = (dateString) => {
  if (!dateString) return 'No end date'
  const options = { month: 'short', day: 'numeric' }
  return `Ends ${new Date(dateString).toLocaleDateString(undefined, options)}`
}

export default function VoterDashboard() {
  const { currentUser } = useAuth()
  const nav = useNavigate()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState('all') // 'all' or 'myVotes'
  const [isFocused, setIsFocused] = useState(false)

  const allPolls = getPolls()
  const allVotes = getVotes()
  const myVotes = allVotes.filter(v => v.userId === currentUser?.id)
  const myVotePollIds = myVotes.map(v => v.pollId)

  const activePolls = allPolls.filter(p => !p.endDate || p.endDate >= new Date().toISOString().split('T')[0])
  const accessiblePolls = activePolls.filter(p => !p.isPrivate || myVotePollIds.includes(p.id))
  
  const filteredPolls = searchQuery
    ? accessiblePolls.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : accessiblePolls

  const myVotedPolls = filteredPolls.filter(p => myVotePollIds.includes(p.id))
  const displayPolls = activeTab === 'myVotes' ? myVotedPolls : filteredPolls

  const handleVoteClick = (pollId) => nav(`/voter/poll/${pollId}`)

  const getVoteCandidate = (pollId) => {
    const vote = myVotes.find(v => v.pollId === pollId)
    if (!vote) return null
    const poll = allPolls.find(p => p.id === pollId)
    const candidate = poll?.candidates?.find(c => c.id === vote.candidateId)
    return candidate?.name
  }

  return (
    <div className="page" style={{ paddingBottom: 'var(--sp-16)' }}>
      
      {/* Hero Section */}
      <div style={{ background: 'linear-gradient(160deg, #f5f5f7 0%, #e8f0fe 100%)', padding: '48px 0' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 40, color: 'var(--text-primary)' }}>
            Discover Polls
          </h1>
          <p style={{ margin: '8px 0 0 0', fontSize: 18, color: 'var(--text-secondary)' }}>
            Find and participate in public voting events
          </p>

          <div style={{ 
            maxWidth: 560, margin: '32px auto 0 auto', position: 'relative',
            background: 'var(--white)', height: 52, borderRadius: 'var(--radius-full)',
            border: isFocused ? '1.5px solid var(--accent)' : '1.5px solid var(--border)',
            boxShadow: isFocused ? '0 0 0 3px rgba(0,113,227,0.12)' : 'var(--shadow-sm)',
            display: 'flex', alignItems: 'center', transition: 'var(--transition)'
          }}>
            <Search size={20} color="var(--text-tertiary)" style={{ marginLeft: 16 }} />
            <input 
              style={{
                background: 'transparent', border: 'none', outline: 'none',
                width: '100%', height: '100%', padding: '0 16px',
                fontSize: 16, color: 'var(--text-primary)', fontFamily: 'var(--font-sans)'
              }}
              placeholder="Search polls by title..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
          </div>

          {/* Pill Tabs */}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 32 }}>
            <button
              onClick={() => setActiveTab('all')}
              style={{
                padding: '10px 24px', borderRadius: 'var(--radius-full)',
                background: activeTab === 'all' ? 'var(--white)' : 'transparent',
                color: activeTab === 'all' ? 'var(--accent)' : 'var(--text-secondary)',
                boxShadow: activeTab === 'all' ? 'var(--shadow-xs)' : 'none',
                border: activeTab === 'all' ? '1px solid var(--accent)' : '1px solid transparent',
                fontWeight: 600, fontSize: 15, cursor: 'pointer', transition: 'var(--transition)'
              }}
            >
              All Polls
            </button>
            <button
              onClick={() => setActiveTab('myVotes')}
              style={{
                padding: '10px 24px', borderRadius: 'var(--radius-full)',
                background: activeTab === 'myVotes' ? 'var(--white)' : 'transparent',
                color: activeTab === 'myVotes' ? 'var(--accent)' : 'var(--text-secondary)',
                boxShadow: activeTab === 'myVotes' ? 'var(--shadow-xs)' : 'none',
                border: activeTab === 'myVotes' ? '1px solid var(--accent)' : '1px solid transparent',
                fontWeight: 600, fontSize: 15, cursor: 'pointer', transition: 'var(--transition)'
              }}
            >
              My Votes
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ marginTop: 40 }}>
        {displayPolls.length === 0 ? (
          <EmptyState 
            icon={Search} 
            title="No polls found"
            subtitle="Try adjusting your search query or tab selection."
          />
        ) : (
          <div className="polls-grid">
            {displayPolls.map(poll => {
              const hasVoted = myVotePollIds.includes(poll.id)
              const pollVotes = allVotes.filter(v => v.pollId === poll.id).length
              const votedCandidate = getVoteCandidate(poll.id)
              const title = poll.title || 'Untitled'
              const description = poll.description || ''
              const candidatesCount = poll.candidates ? poll.candidates.length : 0

              return (
                <div key={poll.id} className="card" style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
                  
                  {poll.isPrivate && (
                    <div style={{ position: 'absolute', top: 12, right: 12, background: 'var(--accent)', color: 'white', padding: 6, borderRadius: 'var(--radius-full)', display: 'flex' }}>
                      <Lock size={12} strokeWidth={3} />
                    </div>
                  )}

                  <div style={{ padding: '24px 24px 16px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <h3 style={{ fontSize: 17, fontWeight: 600, color: 'var(--text-primary)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', paddingRight: poll.isPrivate ? 24 : 0 }}>
                      {title}
                    </h3>
                    <p style={{ fontSize: 14, color: 'var(--text-secondary)', margin: '8px 0 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', flex: 1 }}>
                      {description}
                    </p>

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

                  <div style={{ padding: '0 24px 24px 24px' }}>
                    {!hasVoted ? (
                      <button 
                        className="btn-primary" 
                        style={{ width: '100%' }}
                        onClick={() => handleVoteClick(poll.id)}
                      >
                        Cast Vote
                      </button>
                    ) : (
                      <div style={{ background: '#f9fbff', padding: 16, borderRadius: 'var(--radius-md)', textAlign: 'center', border: '1px solid var(--border)' }}>
                        <div className="badge badge-green" style={{ display: 'inline-flex', marginBottom: 4 }}>
                          ✓ Voted
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                          You voted for <strong style={{ color: 'var(--text-primary)' }}>{votedCandidate}</strong>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
