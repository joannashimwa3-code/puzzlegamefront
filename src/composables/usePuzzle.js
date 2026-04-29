import { ref, computed, onUnmounted } from 'vue'

export function usePuzzle() {
  const SIZE_MAP = { easy: 3, medium: 4, hard: 5 }

  const difficulty = ref('easy')
  const tiles = ref([])
  const emptyIdx = ref(0)
  const moves = ref(0)
  const seconds = ref(0)
  const gameActive = ref(false)
  const isWon = ref(false)
  const initTiles = ref([]) // saved for restart

  let timerInterval = null

  // ── Helpers ──────────────────────────────────────────────────────────────
  const size = computed(() => SIZE_MAP[difficulty.value])

  const goal = computed(() =>
    Array.from({ length: size.value ** 2 }, (_, i) =>
      i === size.value ** 2 - 1 ? 0 : i + 1
    )
  )

  function isSolvable(arr) {
    const n = size.value
    const flat = arr.filter((x) => x !== 0)
    let inv = 0
    for (let i = 0; i < flat.length; i++)
      for (let j = i + 1; j < flat.length; j++)
        if (flat[i] > flat[j]) inv++
    if (n % 2 === 1) return inv % 2 === 0
    const emptyRow = Math.floor(arr.indexOf(0) / n)
    const rowFromBottom = n - emptyRow
    return rowFromBottom % 2 === 0 ? inv % 2 === 1 : inv % 2 === 0
  }

  function shuffled() {
    const g = goal.value
    let arr
    do {
      arr = [...g]
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
      }
    } while (!isSolvable(arr) || arr.join() === g.join())
    return arr
  }

  // ── Timer ─────────────────────────────────────────────────────────────────
  function startTimer() {
    if (timerInterval) return
    timerInterval = setInterval(() => { seconds.value++ }, 1000)
  }

  function stopTimer() {
    clearInterval(timerInterval)
    timerInterval = null
  }

  onUnmounted(stopTimer)

  // ── Score formula ─────────────────────────────────────────────────────────
  const score = computed(() => {
    if (!gameActive.value && !isWon.value) return null
    const base = { easy: 1000, medium: 3000, hard: 8000 }[difficulty.value]
    const timeBonus = Math.max(0, base - seconds.value * 3)
    const moveBonus = Math.max(0, base - moves.value * 5)
    return Math.round((timeBonus + moveBonus) / 2)
  })

  const formattedTime = computed(() => {
    const s = seconds.value
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  })

  // ── Movable tiles ─────────────────────────────────────────────────────────
  const movableIndices = computed(() => {
    const n = size.value
    const ei = emptyIdx.value
    const er = Math.floor(ei / n)
    const ec = ei % n
    return new Set(
      tiles.value.reduce((acc, v, i) => {
        if (v === 0) return acc
        const r = Math.floor(i / n)
        const c = i % n
        const adjacent =
          (r === er && Math.abs(c - ec) === 1) ||
          (c === ec && Math.abs(r - er) === 1)
        if (adjacent) acc.push(i)
        return acc
      }, [])
    )
  })

  // ── Game actions ──────────────────────────────────────────────────────────
  function newGame() {
    stopTimer()
    seconds.value = 0
    moves.value = 0
    gameActive.value = false
    isWon.value = false
    const t = shuffled()
    tiles.value = t
    initTiles.value = [...t]
    emptyIdx.value = t.indexOf(0)
  }

  function restartGame() {
    stopTimer()
    seconds.value = 0
    moves.value = 0
    gameActive.value = false
    isWon.value = false
    tiles.value = [...initTiles.value]
    emptyIdx.value = tiles.value.indexOf(0)
  }

  function setDifficulty(d) {
    difficulty.value = d
    newGame()
  }

  function moveTile(idx) {
    if (!movableIndices.value.has(idx) || isWon.value) return
    if (!gameActive.value) {
      gameActive.value = true
      startTimer()
    }
    const t = [...tiles.value]
    ;[t[idx], t[emptyIdx.value]] = [t[emptyIdx.value], t[idx]]
    tiles.value = t
    emptyIdx.value = idx
    moves.value++

    if (tiles.value.join() === goal.value.join()) {
      stopTimer()
      isWon.value = true
      gameActive.value = false
    }
  }

  return {
    difficulty,
    size,
    tiles,
    emptyIdx,
    moves,
    seconds,
    formattedTime,
    score,
    gameActive,
    isWon,
    movableIndices,
    newGame,
    restartGame,
    setDifficulty,
    moveTile,
  }
}
