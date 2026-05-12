import React, { useState } from 'react'
import { Lock } from 'lucide-react'
import { getVotes } from '../utils/localStorage'

function ResultsModal({ poll, onClose }){
  if(!poll) return null
  const votes = getVotes()
  const pollVotes = votes.filter(v => v.pollId === poll.id)
  const votesByCandidate = {}
  pollVotes.forEach(v => {
    votesByCandidate[v.candidateId] = (votesByCandidate[v.candidateId] || 0) + 1
  })

  return (
    <div onClick={onClose} style={{position:'fixed',inset:0,background:'rgba(10,10,30,0.4)',display:'grid',placeItems:'center',zIndex:1000}}>
      <div onClick={e => e.stopPropagation()} className="card" style={{maxWidth:500,width:'90%',maxHeight:'80vh',overflow:'auto',borderRadius: 'var(--radius-md)'}}>
        <h3 style={{marginTop:0}}>Results: {poll.title}</h3>
        <div>
          {poll.candidates.map(c => {
            const count = votesByCandidate[c.id] || 0
            const pct = pollVotes.length ? Math.round((count / pollVotes.length) * 100) : 0
            return (
              <div key={c.id} style={{marginBottom:12}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:4}}>
                  <span style={{fontWeight:600}}>{c.name}</span>
                  <span style={{color:'var(--text-secondary)'}}>{count} vote{count!==1?'s':''} ({pct}%)</span>
                </div>
                <div style={{background:'var(--border)',height:8,borderRadius:4,overflow:'hidden'}}>
                  <div style={{background:'var(--accent)',height:'100%',width:`${pct}%`,transition:'width 0.3s'}} />
                </div>
              </div>
            )
          })}
        </div>
        <div style={{marginTop:16,display:'flex',justifyContent:'flex-end',gap:8}}>
          <button onClick={onClose} style={{background:'var(--surface-2)',border:'none',padding:8,borderRadius:6,cursor:'pointer'}}>Close</button>
        </div>
      </div>
    </div>
  )
}

export default function PollCard({ poll, showResults = true }){
  const [resultsOpen, setResultsOpen] = useState(false)
  const votes = getVotes()
  const pollVotes = votes.filter(v => v.pollId === poll?.id).length
  const descSnippet = (poll?.description || '').slice(0, 50) + (poll?.description?.length > 50 ? '...' : '')
  const formatDate = (d) => d ? new Date(d).toLocaleDateString() : '-'

  return (
    <>
      <article
        className="card"
        style={{
          borderRadius: 'var(--radius-md)',
          border:'1px solid var(--border)',
          background:'white',
          padding:16,
          display:'flex',
          flexDirection:'column',
          gap:12,
          height:'100%',
        }}
      >
        <div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'start',marginBottom:8}}>
            <h3 style={{margin:0,fontSize:16,fontWeight:700}}>{poll?.title}</h3>
            <div style={{display:'flex',gap:6}}>
              <div
                style={{
                  background: poll?.isPrivate ? 'var(--surface-2)' : 'var(--accent)',
                  color: poll?.isPrivate ? '#374151' : 'white',
                  padding:'4px 10px',
                  borderRadius:6,
                  fontSize:12,
                  fontWeight:600,
                  display:'flex',
                  alignItems:'center',
                  gap:4,
                }}
              >
                {poll?.isPrivate && <Lock size={14} />}
                {poll?.isPrivate ? 'Private' : 'Public'}
              </div>
            </div>
          </div>
          <p style={{margin:0,fontSize:14,color:'var(--text-secondary)'}}>{descSnippet}</p>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,background:'var(--surface)',padding:10,borderRadius: 'var(--radius-sm)'}}>
          <div>
            <div style={{fontSize:12,color:'var(--text-secondary)'}}>Candidates</div>
            <div style={{fontSize:16,fontWeight:700}}>{poll?.candidates?.length || 0}</div>
          </div>
          <div>
            <div style={{fontSize:12,color:'var(--text-secondary)'}}>Votes</div>
            <div style={{fontSize:16,fontWeight:700}}>{pollVotes}</div>
          </div>
        </div>

        <div style={{fontSize:12,color:'var(--text-secondary)',display:'flex',justifyContent:'space-between'}}>
          <span>{formatDate(poll?.startDate)}</span>
          <span>to</span>
          <span>{formatDate(poll?.endDate)}</span>
        </div>

        {showResults && (
          <button
            onClick={() => setResultsOpen(true)}
            style={{background:'var(--accent)',color:'white',border:'none',padding:8,borderRadius:6,cursor:'pointer',fontWeight:600}}
          >
            View Results
          </button>
        )}
      </article>

      <ResultsModal poll={resultsOpen ? poll : null} onClose={() => setResultsOpen(false)} />
    </>
  )
}
