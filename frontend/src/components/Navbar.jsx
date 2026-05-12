import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LogOut, CheckSquare, Menu, X, User } from 'lucide-react'

export default function Navbar() {
  const { currentUser, logout } = useAuth()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
    setDropdownOpen(false)
  }, [location.pathname, location.search])

  const isActive = (path) => {
    const isExact = location.pathname === path.split('?')[0]
    if(path.includes('?')) {
      return isExact && location.search === '?' + path.split('?')[1]
    }
    return isExact && !location.search
  }

  const getLinks = () => {
    if (!currentUser) return []
    if (currentUser.role === 'voter') {
      return [
        { label: 'Explore', path: '/voter' },
        { label: 'My Votes', path: '/voter?tab=myvotes' }
      ]
    }
    if (currentUser.role === 'creator') {
      return [
        { label: 'My Polls', path: '/creator' },
        { label: 'Create Poll', path: '/creator/create' }
      ]
    }
    if (currentUser.role === 'admin') {
      return [
        { label: 'Dashboard', path: '/admin' },
        // Simulate other tabs pointing to Admin Dashboard since there's no actual separate routes
        { label: 'Polls', path: '/admin?tab=polls' }, 
        { label: 'Users', path: '/admin?tab=users' }
      ]
    }
    return []
  }

  const links = getLinks()

  const nav = useNavigate()

  function handleLogout() {
    logout()
    nav('/login')
  }

  const navLinkStyle = (active) => ({
    textDecoration: 'none',
    fontSize: 14,
    fontWeight: active ? 500 : 400,
    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
    transition: 'color 0.15s, font-weight 0.15s',
  })

  const Avatar = ({ user, size = 34 }) => {
    const initials = user?.name?.slice(0, 1).toUpperCase() || '?'
    return (
      <div style={{
        width: size, height: size, borderRadius: '50%',
        background: user?.avatar ? `url(${user.avatar}) center/cover` : 'var(--surface-2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 13, fontWeight: 600, color: 'var(--text-primary)',
        cursor: 'pointer'
      }}>
        {!user?.avatar && initials}
      </div>
    )
  }

  return (
    <>
      <header style={{
        height: 52,
        position: 'sticky', top: 0, zIndex: 1000,
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'saturate(180%) blur(20px)',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
        display: 'flex', alignItems: 'center',
        padding: '0 var(--sp-6)'
      }}>
        <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', width:'100%', maxWidth:1080, margin:'0 auto'}}>
          
          {/* Left: Logo */}
          <Link to="/" style={{display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none'}}>
            <CheckSquare size={20} color="var(--accent)" strokeWidth={2.5} />
            <div style={{fontSize: 18, fontWeight: 600, color: 'var(--text-primary)'}}>VotePulse</div>
          </Link>

          {/* Center: Desktop Links */}
          <nav className="hidden-mobile" style={{display: 'flex', gap: 32}}>
            {links.map((link, idx) => {
              const active = isActive(link.path)
              return (
                <Link 
                  key={idx} 
                  to={link.path} 
                  style={navLinkStyle(active)}
                  onMouseEnter={(e) => !active && (e.target.style.color = 'var(--text-primary)')}
                  onMouseLeave={(e) => !active && (e.target.style.color = 'var(--text-secondary)')}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>

          {/* Right: Auth & Avatar */}
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            {currentUser ? (
              <div className="hidden-mobile" style={{position: 'relative'}} ref={dropdownRef}>
                <div onClick={() => setDropdownOpen(!dropdownOpen)}>
                  <Avatar user={currentUser} />
                </div>
                {dropdownOpen && (
                  <div className="dropdown-anim" style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: 8,
                    background: 'var(--white)', borderRadius: 12,
                    boxShadow: 'var(--shadow-lg)', minWidth: 180,
                    border: '1px solid var(--border)', overflow: 'hidden', padding: '4px 0'
                  }}>
                    <Link to="/profile" style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '0 16px', height: 40, textDecoration: 'none',
                      color: 'var(--text-primary)', fontSize: 14, fontWeight: 500,
                      transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <User size={16} /> Profile
                    </Link>
                    <div style={{height: 1, background: 'var(--border)', margin: '4px 0'}} />
                    <button onClick={handleLogout} style={{
                      width: '100%', display: 'flex', alignItems: 'center', gap: 8,
                      padding: '0 16px', height: 40, background: 'none', border: 'none',
                      color: 'var(--danger)', fontSize: 14, fontWeight: 500, cursor: 'pointer',
                      textAlign: 'left', transition: 'background 0.15s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden-mobile" style={{display: 'flex', gap: 12}}>
                <Link to="/login" className="btn-ghost" style={{height: 34, fontSize: 14, padding: '0 16px', display: 'inline-flex', alignItems: 'center'}}>Log in</Link>
                <Link to="/signup" className="btn-primary" style={{height: 34, fontSize: 14, padding: '0 16px', display: 'inline-flex', alignItems: 'center'}}>Sign up</Link>
              </div>
            )}

            {/* Mobile Hamburger */}
            <button className="hidden-desktop" onClick={() => setMobileMenuOpen(true)} style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex', color: 'var(--text-primary)'}}>
              <Menu size={24} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="hidden-desktop dropdown-anim" style={{
          position: 'fixed', inset: 0, zIndex: 2000,
          background: 'var(--off-white)', display: 'flex', flexDirection: 'column'
        }}>
          <div style={{height: 52, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '0 var(--sp-6)', borderBottom: '1px solid var(--border)'}}>
            <button onClick={() => setMobileMenuOpen(false)} style={{background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: 'var(--text-primary)'}}>
              <X size={24} />
            </button>
          </div>
          <div style={{padding: 'var(--sp-6)', display: 'flex', flexDirection: 'column', gap: 24, flex: 1}}>
            {links.map((link, idx) => (
              <Link key={idx} to={link.path} style={{textDecoration: 'none', fontSize: 20, fontWeight: 600, color: 'var(--text-primary)'}}>
                {link.label}
              </Link>
            ))}
            {!currentUser && (
              <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 'auto'}}>
                <Link to="/login" className="btn-ghost" style={{textAlign: 'center', height: 44, display: 'flex', alignItems:'center', justifyContent: 'center'}}>Log in</Link>
                <Link to="/signup" className="btn-primary" style={{textAlign: 'center', height: 44, display: 'flex', alignItems:'center', justifyContent: 'center'}}>Sign up</Link>
              </div>
            )}
            {currentUser && (
              <div style={{marginTop: 'auto', borderTop: '1px solid var(--border)', paddingTop: 24, display: 'flex', flexDirection: 'column', gap: 16}}>
                <Link to="/profile" style={{display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none', color: 'var(--text-primary)', fontWeight: 500}}>
                  <Avatar user={currentUser} size={40} />
                  <span>Profile</span>
                </Link>
                <button onClick={handleLogout} style={{background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: 12, color: 'var(--danger)', fontWeight: 500, fontSize: 16, cursor: 'pointer', padding: 0}}>
                  <LogOut size={20} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
