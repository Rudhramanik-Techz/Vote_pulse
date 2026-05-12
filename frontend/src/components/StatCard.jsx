import React from 'react'

export default function StatCard({ label, value }){
  return (
    <div
      className="card"
      style={{
        background:'white',
        borderRadius: 'var(--radius-md)',
        border:'1px solid var(--border)',
        padding:16,
        textAlign:'center',
      }}
    >
      <div style={{fontSize:12,color:'var(--text-secondary)',marginBottom:8}}>{label}</div>
      <div style={{fontSize:28,fontWeight:700,color:'var(--accent)'}}>{value}</div>
    </div>
  )
}
