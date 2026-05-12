import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getUsers, getPolls, getVotes, deletePoll } from '../utils/localStorage'
import { LogOut, LayoutDashboard, Vote, Users as UsersIcon, FileText, TrendingUp, CheckSquare, Trash2, Calendar, Search } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import EmptyState from '../components/EmptyState'

export default function AdminDashboard() {
  const { currentUser, logout } = useAuth()
  const nav = useNavigate()
  
  const [activeTab, setActiveTab] = useState('Overview')
  const [pollsFilter, setPollsFilter] = useState('All')
  const [pollSearchQuery, setPollSearchQuery] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const users = getUsers()
  const polls = getPolls()
  const votes = getVotes()

  const voters = users.filter(u => u.role === 'voter')
  const creators = users.filter(u => u.role === 'creator')
  
  const todayStr = new Date().toISOString().split('T')[0]
  const todayVotes = votes.filter(v => v.createdAt && v.createdAt.startsWith(todayStr)).length
  const activePollsCount = polls.filter(p => !p.endDate || p.endDate >= todayStr).length

  function handleDeletePoll(pollId) {
    deletePoll(pollId)
    setDeleteConfirm(null)
  }

  const filteredPolls = polls.filter(p => {
    if (pollSearchQuery && !p.title.toLowerCase().includes(pollSearchQuery.toLowerCase())) return false
    if (pollsFilter === 'Active') return !p.endDate || p.endDate >= todayStr
    if (pollsFilter === 'Ended') return p.endDate && p.endDate < todayStr
    if (pollsFilter === 'Private') return p.isPrivate
    return true
  })

  // Bar chart data (Last 7 days)
  const barChartData = useMemo(() => {
    const data = []
    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' })
      const count = votes.filter(v => v.createdAt && v.createdAt.startsWith(dateStr)).length
      data.push({ name: dayName, votes: count })
    }
    return data
  }, [votes])

  // Pie chart data
  const pieData = [
    { name: 'Voters', value: voters.length, color: 'var(--accent)' },
    { name: 'Creators', value: creators.length, color: '#8b5cf6' }
  ]

  const SidebarItem = ({ icon: Icon, label, isActive, onClick }) => (
    <div 
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 20px', borderRadius: 10, margin: '2px 12px',
        background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
        color: isActive ? 'white' : 'rgba(255,255,255,0.65)',
        fontWeight: 500, fontSize: 14, cursor: 'pointer',
        transition: 'all 0.15s'
      }}
      onMouseEnter={e => { if(!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.07)' }}
      onMouseLeave={e => { if(!isActive) e.currentTarget.style.background = 'transparent' }}
    >
      <Icon size={18} />
      {label}
    </div>
  )

  const StatCard = ({ label, value, icon: Icon, trend }) => (
    <div className="card" style={{ padding: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(0,113,227,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <Icon size={20} />
        </div>
        {trend && (
          <div style={{ background: '#e6f9ee', color: '#1a7a3c', padding: '4px 10px', borderRadius: 'var(--radius-full)', fontSize: 12, fontWeight: 600 }}>
            {trend}
          </div>
        )}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 44, color: 'var(--text-primary)', marginTop: 16, lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginTop: 8, fontWeight: 600 }}>
        {label}
      </div>
    </div>
  )

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--off-white)', overflow: 'hidden' }}>
      
      {/* Sidebar */}
      <div style={{ width: 240, background: '#1d1d1f', color: 'white', padding: '32px 0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '0 24px', marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'white' }}>
            <CheckSquare size={24} color="var(--accent)" strokeWidth={2.5} />
            <div style={{ fontSize: 20, fontWeight: 700 }}>VotePulse</div>
          </div>
          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
            Admin: {currentUser?.name}
          </div>
        </div>

        <div style={{ padding: '0 24px', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.35)', marginBottom: 8, fontWeight: 600 }}>
          Overview
        </div>
        <SidebarItem icon={LayoutDashboard} label="Dashboard" isActive={activeTab === 'Overview'} onClick={() => setActiveTab('Overview')} />
        
        <div style={{ padding: '0 24px', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'rgba(255,255,255,0.35)', marginTop: 24, marginBottom: 8, fontWeight: 600 }}>
          Management
        </div>
        <SidebarItem icon={Vote} label="Polls" isActive={activeTab === 'Polls'} onClick={() => setActiveTab('Polls')} />
        <SidebarItem icon={UsersIcon} label="Users" isActive={activeTab === 'Users'} onClick={() => setActiveTab('Users')} />

        <div style={{ marginTop: 'auto' }}>
          <div 
            onClick={() => { logout(); nav('/login') }}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '12px 20px', borderRadius: 10, margin: '2px 12px',
              color: 'var(--danger)', fontWeight: 500, fontSize: 14, cursor: 'pointer',
              transition: 'all 0.15s'
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,59,48,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <LogOut size={18} /> Sign Out
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: 40, overflowY: 'auto' }}>
        
        {activeTab === 'Overview' && (
          <div className="dropdown-anim">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
              <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-primary)' }}>Overview</h1>
              <div style={{ color: 'var(--text-secondary)', fontSize: 15 }}>
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
              <StatCard label="Total Polls" value={polls.length} icon={FileText} trend="+12 this week" />
              <StatCard label="Active Polls" value={activePollsCount} icon={TrendingUp} />
              <StatCard label="Total Voters" value={voters.length} icon={UsersIcon} trend="+5 this week" />
              <StatCard label="Votes Today" value={todayVotes} icon={Calendar} trend="+24% vs yesterday" />
            </div>

            <div className="card" style={{ marginTop: 24, padding: 32 }}>
              <h3 style={{ margin: '0 0 24px 0', fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>Voting activity</h3>
              <div style={{ height: 240, width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.06)" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-secondary)', fontSize: 13 }} dy={10} />
                    <Tooltip 
                      cursor={{ fill: 'var(--surface)' }}
                      contentStyle={{ borderRadius: 'var(--radius-md)', border: 'none', boxShadow: 'var(--shadow-md)' }}
                    />
                    <Bar dataKey="votes" fill="var(--accent)" radius={[6, 6, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginTop: 24 }}>
              <div className="card" style={{ padding: 28 }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>Recent Polls</h3>
                <div style={{ display: 'flex', flexDirection: 'column', maxHeight: 320, overflowY: 'auto', paddingRight: 8 }}>
                  {polls.slice(-6).reverse().map((p, i) => (
                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: i !== 5 ? '1px solid var(--border)' : 'none' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{p.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>by {p.creatorName}</div>
                      </div>
                      <div className="badge badge-gray">
                        {votes.filter(v => v.pollId === p.id).length} votes
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card" style={{ padding: 28 }}>
                <h3 style={{ margin: '0 0 20px 0', fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>Users</h3>
                <div style={{ height: 200, display: 'flex', justifyContent: 'center' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%" cy="50%"
                        innerRadius={60} outerRadius={90}
                        paddingAngle={2}
                        dataKey="value"
                        stroke="none"
                      >
                        {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: 'var(--radius-sm)', border: 'none', boxShadow: 'var(--shadow-sm)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 16 }}>
                  {pieData.map(d => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.color }} />
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}><strong style={{ color: 'var(--text-primary)' }}>{d.value}</strong> {d.name}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Polls' && (
          <div className="dropdown-anim">
            <h1 style={{ margin: '0 0 24px 0', fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-primary)' }}>Manage Polls</h1>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'center' }}>
              <div style={{ position: 'relative', width: 280 }}>
                <Search size={16} color="var(--text-tertiary)" style={{ position: 'absolute', top: 12, left: 12 }} />
                <input 
                  className="input" 
                  placeholder="Search polls..." 
                  value={pollSearchQuery}
                  onChange={e => setPollSearchQuery(e.target.value)}
                  style={{ paddingLeft: 36, height: 40 }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {['All', 'Active', 'Ended', 'Private'].map(f => (
                  <button
                    key={f}
                    onClick={() => setPollsFilter(f)}
                    style={{
                      padding: '8px 16px', borderRadius: 'var(--radius-full)', border: 'none',
                      background: pollsFilter === f ? 'var(--accent)' : 'var(--surface-2)',
                      color: pollsFilter === f ? 'white' : 'var(--text-secondary)',
                      fontWeight: 600, fontSize: 13, cursor: 'pointer', transition: 'var(--transition)'
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'var(--surface)' }}>
                  <tr>
                    {['Poll Title', 'Creator', 'Type', 'Candidates', 'Votes', 'Status', 'Action'].map(t => (
                      <th key={t} style={{ padding: '14px 20px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredPolls.map(p => {
                    const isActive = !p.endDate || p.endDate >= todayStr
                    return (
                    <tr key={p.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '16px 20px', fontWeight: 500, color: 'var(--text-primary)' }}>
                        <div style={{ display: '-webkit-box', WebkitLineClamp: 1, WebkitBoxOrient: 'vertical', overflow: 'hidden', maxWidth: 220 }}>
                          {p.title}
                        </div>
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>{p.creatorName}</td>
                      <td style={{ padding: '16px 20px' }}>
                        {p.isPrivate ? <span className="badge badge-gray">Private</span> : <span className="badge badge-blue">Public</span>}
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>{p.candidates?.length || 0}</td>
                      <td style={{ padding: '16px 20px', fontWeight: 600, color: 'var(--text-primary)' }}>{votes.filter(v => v.pollId === p.id).length}</td>
                      <td style={{ padding: '16px 20px' }}>
                        {isActive ? <span className="badge badge-green">Active</span> : <span className="badge badge-red">Ended</span>}
                      </td>
                      <td style={{ padding: '16px 20px' }}>
                        <button onClick={() => setDeleteConfirm(p)} className="btn-danger" style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  )})}
                  {filteredPolls.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ padding: 0 }}>
                        <EmptyState 
                          icon={Search}
                          title="No polls found"
                          subtitle="There are no polls matching your current filters."
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'Users' && (
          <div className="dropdown-anim">
            <h1 style={{ margin: '0 0 24px 0', fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--text-primary)' }}>Manage Users</h1>
            
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'var(--surface)' }}>
                  <tr>
                    {['Name', 'Email', 'Role', 'Member Since', 'Activity'].map(t => (
                      <th key={t} style={{ padding: '14px 20px', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border)' }}>
                        {t}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => {
                    const activityCount = u.role === 'voter' 
                      ? votes.filter(v => v.userId === u.id).length 
                      : polls.filter(p => p.creatorId === u.id).length

                    return (
                    <tr key={u.id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 600, color: 'var(--text-primary)' }}>
                          {u.name?.charAt(0).toUpperCase()}
                        </div>
                        <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{u.name}</span>
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>{u.email}</td>
                      <td style={{ padding: '16px 20px' }}>
                        {u.role === 'admin' && <span className="badge" style={{ background: '#fef3c7', color: '#92400e' }}>Admin</span>}
                        {u.role === 'creator' && <span className="badge" style={{ background: '#dbeafe', color: '#0c4a6e' }}>Creator</span>}
                        {u.role === 'voter' && <span className="badge" style={{ background: '#e0e7ff', color: '#1e40af' }}>Voter</span>}
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>
                        {new Date(parseInt(u.id.split('_')[1]) || Date.now()).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '16px 20px', color: 'var(--text-secondary)', fontSize: 14 }}>
                        {u.role === 'voter' ? `${activityCount} votes` : u.role === 'creator' ? `${activityCount} polls` : '-'}
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="dropdown-anim" style={{ position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(2px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 400, padding: 32 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, margin: 0, color: 'var(--text-primary)' }}>
              Delete this poll?
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, margin: '8px 0 24px 0' }}>
              "{deleteConfirm.title}" will be permanently removed. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn-danger" onClick={() => handleDeletePoll(deleteConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
