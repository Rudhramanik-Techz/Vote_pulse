import React, { useState } from 'react'

export default function PasswordModal({ open, onClose, onConfirm }){
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleConfirm(){
    if(!password){
      setError('Password is required')
      return
    }
    onConfirm(password)
    setPassword('')
    setError('')
  }

  function handleClose(){
    setPassword('')
    setError('')
    onClose()
  }

  if(!open) return null

  return (
    <div onClick={handleClose} style={{position:'fixed',inset:0,display:'grid',placeItems:'center',background:'rgba(10,10,30,0.3)',zIndex:1000}}>
      <div onClick={e => e.stopPropagation()} className="card" style={{width:360,borderRadius: 'var(--radius-md)'}}>
        <h3 style={{marginTop:0}}>Enter Poll Password</h3>
        <p style={{fontSize:14,color:'var(--text-secondary)'}}>This poll is private. Enter the password to continue.</p>
        <input
          type="password"
          value={password}
          onChange={e => {setPassword(e.target.value); setError('')}}
          placeholder="Password"
          style={{width:'100%',padding:10,marginTop:12,borderRadius: 'var(--radius-sm)',border:'1px solid var(--border)',fontFamily: 'var(--font-sans)'}}
          onKeyDown={e => e.key === 'Enter' && handleConfirm()}
        />
        {error && <div style={{color:'var(--danger)',marginTop:8,fontSize:13}}>{error}</div>}
        <div style={{marginTop:16,display:'flex',justifyContent:'flex-end',gap:8}}>
          <button onClick={handleClose} style={{background:'var(--surface-2)',border:'none',padding:8,borderRadius:6,cursor:'pointer'}}>Cancel</button>
          <button onClick={handleConfirm} style={{background:'var(--accent)',color:'white',border:'none',padding:8,borderRadius:6,cursor:'pointer',fontWeight:600}}>Unlock</button>
        </div>
      </div>
    </div>
  )
}
