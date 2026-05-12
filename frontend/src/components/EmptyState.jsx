import React from 'react'

export default function EmptyState({ icon: Icon, title, subtitle, actionLabel, onAction }) {
  return (
    <div className="fadeUp" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 20px', textAlign: 'center' }}>
      {Icon && <Icon size={56} color="var(--text-tertiary)" strokeWidth={1.5} />}
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--text-primary)', margin: '16px 0 0 0' }}>
        {title}
      </h3>
      <p style={{ fontSize: 15, color: 'var(--text-secondary)', margin: '8px 0 0 0', maxWidth: 400 }}>
        {subtitle}
      </p>
      {actionLabel && onAction && (
        <button className="btn-primary" onClick={onAction} style={{ marginTop: 24 }}>
          {actionLabel}
        </button>
      )}
    </div>
  )
}
