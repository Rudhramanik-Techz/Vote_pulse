// ===== USERS =====
export function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('vp_users') || '[]')
  } catch (e) {
    return []
  }
}

export function saveUser(user) {
  const users = getUsers()
  users.push(user)
  localStorage.setItem('vp_users', JSON.stringify(users))
  return user
}

export function updateUser(id, updates) {
  const users = getUsers()
  const idx = users.findIndex(u => u.id === id)
  if (idx === -1) return null
  users[idx] = { ...users[idx], ...updates }
  localStorage.setItem('vp_users', JSON.stringify(users))
  return users[idx]
}

// ===== POLLS =====
export function getPolls() {
  try {
    return JSON.parse(localStorage.getItem('vp_polls') || '[]')
  } catch (e) {
    return []
  }
}

export function savePoll(poll) {
  const polls = getPolls()
  polls.push(poll)
  localStorage.setItem('vp_polls', JSON.stringify(polls))
  return poll
}

export function updatePoll(id, updates) {
  const polls = getPolls()
  const idx = polls.findIndex(p => p.id === id)
  if (idx === -1) return null
  polls[idx] = { ...polls[idx], ...updates }
  localStorage.setItem('vp_polls', JSON.stringify(polls))
  return polls[idx]
}

export function deletePoll(id) {
  const polls = getPolls()
  const filtered = polls.filter(p => p.id !== id)
  localStorage.setItem('vp_polls', JSON.stringify(filtered))
}

// ===== VOTES =====
export function getVotes() {
  try {
    return JSON.parse(localStorage.getItem('vp_votes') || '[]')
  } catch (e) {
    return []
  }
}

export function saveVote(vote) {
  const votes = getVotes()
  const voteWithId = {
    id: vote.id || crypto.randomUUID(),
    pollId: vote.pollId,
    userId: vote.userId,
    candidateId: vote.candidateId,
    timestamp: vote.timestamp || Date.now(),
  }
  votes.push(voteWithId)
  localStorage.setItem('vp_votes', JSON.stringify(votes))
  return voteWithId
}

export function hasVoted(userId, pollId) {
  const votes = getVotes()
  return votes.some(v => v.userId === userId && v.pollId === pollId)
}

// ===== SESSION =====
export function getCurrentSession() {
  try {
    const raw = sessionStorage.getItem('vp_session')
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    return null
  }
}

export function clearSession() {
  sessionStorage.removeItem('vp_session')
}
