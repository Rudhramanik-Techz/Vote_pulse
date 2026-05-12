import React from 'react'

export default function CandidateCard({ candidate, isSelected, onSelect, disabled }){
  return (
    <div
      onClick={() => !disabled && onSelect?.(candidate.id)}
      style={{
        borderRadius: 'var(--radius-md)',
        border:`2px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
        background: isSelected ? '#f0f7ff' : 'white',
        padding:16,
        display:'flex',
        gap:16,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        transition:'all 0.2s',
      }}
    >
      <input
        type="radio"
        checked={isSelected || false}
        onChange={() => onSelect?.(candidate?.id)}
        disabled={disabled}
        style={{cursor: disabled ? 'not-allowed' : 'pointer',marginTop:2}}
      />
      <div style={{flex:1}}>
        <div style={{fontWeight:600,fontSize:16}}>{candidate?.name}</div>
        {candidate?.bio && (
          <div style={{fontSize:14,color:'var(--text-secondary)',marginTop:6}}>{candidate?.bio}</div>
        )}
      </div>
    </div>
  )
}
