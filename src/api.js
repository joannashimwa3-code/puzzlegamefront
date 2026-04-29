// All communication with the backend API lives here.
// During local dev, Vite proxies /api → http://localhost:3001
// In production, set VITE_API_BASE_URL in your .env file

const BASE = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api`
  : '/api'

/**
 * Fetch leaderboard scores.
 * @param {string|null} difficulty - 'easy' | 'medium' | 'hard' | null (all)
 * @returns {Promise<Array>}
 */
export async function fetchScores(difficulty = null) {
  const params = new URLSearchParams({ limit: '10' })
  if (difficulty) params.set('difficulty', difficulty)

  const res = await fetch(`${BASE}/scores?${params}`)
  if (!res.ok) throw new Error('Failed to fetch scores')
  const json = await res.json()
  return json.data
}

/**
 * Submit a completed game score.
 * @param {{ playerName: string, score: number, time: number, moves: number, difficulty: string }} payload
 * @returns {Promise<Object>}
 */
export async function postScore(payload) {
  const res = await fetch(`${BASE}/scores`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Failed to submit score')
  const json = await res.json()
  return json.data
}
