<template>
  <div class="app">
    <header>
      <h1>SHIFT</h1>
      <p class="tagline">— slide puzzle —</p>
    </header>

    <main class="wrapper">
      <!-- Left: Game panel -->
      <section class="panel">
        <div class="panel-title">Game Board</div>

        <!-- Stats bar -->
        <div class="stats">
          <div class="stat">
            <div class="stat-label">Time</div>
            <div class="stat-val">{{ formattedTime }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Moves</div>
            <div class="stat-val">{{ moves }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">Score</div>
            <div class="stat-val">{{ score ?? '—' }}</div>
          </div>
        </div>

        <!-- Difficulty selector -->
        <div class="diff-btns">
          <button
            v-for="d in difficulties"
            :key="d.value"
            class="diff-btn"
            :class="{ active: difficulty === d.value }"
            @click="setDifficulty(d.value)"
          >
            {{ d.label }}
          </button>
        </div>

        <!-- Puzzle board -->
        <PuzzleBoard
          :tiles="tiles"
          :size="size"
          :movable-indices="movableIndices"
          :is-won="isWon"
          @move="moveTile"
        />

        <!-- Controls -->
        <div class="controls">
          <button class="btn primary" @click="newGame">New Game</button>
          <button class="btn" @click="restartGame">Restart</button>
        </div>
      </section>

      <!-- Right: Leaderboard panel -->
      <aside class="panel">
        <div class="panel-title">Leaderboard</div>
        <Leaderboard ref="leaderboardRef" />
      </aside>
    </main>

    <!-- Win modal -->
    <WinModal
      :show="isWon && showModal"
      :formatted-time="formattedTime"
      :moves="moves"
      :score="score"
      :difficulty="difficulty"
      :seconds="seconds"
      @skip="showModal = false"
      @saved="onScoreSaved"
    />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { usePuzzle } from './composables/usePuzzle.js'
import PuzzleBoard from './components/PuzzleBoard.vue'
import Leaderboard from './components/Leaderboard.vue'
import WinModal from './components/WinModal.vue'

const difficulties = [
  { label: 'Easy 3×3', value: 'easy' },
  { label: 'Med 4×4', value: 'medium' },
  { label: 'Hard 5×5', value: 'hard' },
]

const {
  difficulty, size, tiles, emptyIdx,
  moves, seconds, formattedTime, score,
  gameActive, isWon, movableIndices,
  newGame, restartGame, setDifficulty, moveTile,
} = usePuzzle()

const showModal = ref(false)
const leaderboardRef = ref(null)

// Show win modal when puzzle is solved
watch(isWon, (won) => {
  if (won) showModal.value = true
})

function onScoreSaved() {
  showModal.value = false
  leaderboardRef.value?.reload()
}

// Start first game on mount
newGame()
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;700;800&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #0d0d0f;
  --surface: #16161a;
  --surface2: #1e1e24;
  --surface3: #26262e;
  --accent: #e8ff47;
  --accent2: #47ffb8;
  --text: #f0f0f0;
  --muted: #888;
  --danger: #ff4757;
  --tile-bg: #1e1e24;
  --tile-border: #2a2a35;
  --tile-hover: #26263a;
  --tile-hover-bright: #2e2e48;
  --tile-text: #f0f0f0;
  --empty-bg: #0d0d0f;
}

body {
  background: var(--bg);
  color: var(--text);
  font-family: 'Syne', sans-serif;
  min-height: 100vh;
}

.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  min-height: 100vh;
}

header { text-align: center; margin-bottom: 24px; }

h1 {
  font-size: clamp(28px, 5vw, 48px);
  font-weight: 800;
  letter-spacing: -2px;
  color: var(--accent);
  text-transform: uppercase;
  line-height: 1;
  margin-bottom: 4px;
}

.tagline {
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: var(--muted);
  letter-spacing: 3px;
  text-transform: uppercase;
}

.wrapper {
  width: 100%;
  max-width: 900px;
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 20px;
}

@media (max-width: 700px) {
  .wrapper { grid-template-columns: 1fr; }
}

.panel {
  background: var(--surface);
  border: 1px solid var(--surface3);
  border-radius: 12px;
  padding: 20px;
}

.panel-title {
  font-family: 'Space Mono', monospace;
  font-size: 10px;
  letter-spacing: 3px;
  text-transform: uppercase;
  color: var(--muted);
  margin-bottom: 14px;
  border-bottom: 1px solid var(--surface3);
  padding-bottom: 10px;
}

.stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 16px;
}

.stat {
  background: var(--surface2);
  border-radius: 8px;
  padding: 10px 12px;
  text-align: center;
}

.stat-label {
  font-family: 'Space Mono', monospace;
  font-size: 9px;
  letter-spacing: 2px;
  color: var(--muted);
  text-transform: uppercase;
  margin-bottom: 4px;
}

.stat-val {
  font-size: 22px;
  font-weight: 700;
  color: var(--accent);
  font-family: 'Space Mono', monospace;
  line-height: 1;
}

.diff-btns {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
}

.diff-btn {
  flex: 1;
  font-family: 'Space Mono', monospace;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 7px 8px;
  border-radius: 6px;
  border: 1px solid var(--surface3);
  background: var(--surface2);
  color: var(--muted);
  cursor: pointer;
  transition: all 0.15s;
}

.diff-btn.active {
  background: var(--accent);
  color: #0d0d0f;
  border-color: var(--accent);
  font-weight: 700;
}

.diff-btn:hover:not(.active) {
  background: var(--surface3);
  color: var(--text);
}

.controls {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.btn {
  flex: 1;
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 9px 16px;
  border-radius: 7px;
  border: 1px solid var(--surface3);
  background: var(--surface2);
  color: var(--text);
  cursor: pointer;
  transition: all 0.15s;
}

.btn:hover { background: var(--surface3); border-color: var(--accent); }

.btn.primary {
  background: var(--accent);
  color: #0d0d0f;
  border-color: var(--accent);
  font-weight: 700;
}

.btn.primary:hover { background: #cfe03a; }
</style>
