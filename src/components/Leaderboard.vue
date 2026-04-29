<template>
  <div class="leaderboard">
    <!-- Difficulty filter tabs -->
    <div class="lb-filter">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="lb-tab"
        :class="{ active: activeFilter === tab.value }"
        @click="setFilter(tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="loading" class="lb-empty">Loading...</div>

    <!-- Error state -->
    <div v-else-if="error" class="lb-empty lb-error">{{ error }}</div>

    <!-- Empty state -->
    <div v-else-if="scores.length === 0" class="lb-empty">
      No scores yet.<br />Play a game!
    </div>

    <!-- Scores list -->
    <div v-else>
      <div
        v-for="(entry, i) in scores"
        :key="entry._id"
        class="lb-row"
      >
        <span class="lb-rank" :class="rankClass(i)">{{ i + 1 }}</span>
        <span class="lb-name">{{ entry.playerName }}</span>
        <span class="lb-diff">{{ entry.difficulty }}</span>
        <span class="lb-score">{{ entry.score.toLocaleString() }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { fetchScores } from '../api.js'

const tabs = [
  { label: 'All', value: null },
  { label: 'Easy', value: 'easy' },
  { label: 'Med', value: 'medium' },
  { label: 'Hard', value: 'hard' },
]

const activeFilter = ref(null)
const scores = ref([])
const loading = ref(false)
const error = ref(null)

async function loadScores() {
  loading.value = true
  error.value = null
  try {
    scores.value = await fetchScores(activeFilter.value)
  } catch {
    error.value = 'Could not load scores.'
  } finally {
    loading.value = false
  }
}

function setFilter(val) {
  activeFilter.value = val
}

function rankClass(i) {
  return { gold: i === 0, silver: i === 1, bronze: i === 2 }
}

// Reload whenever filter changes
watch(activeFilter, loadScores)
onMounted(loadScores)

// Expose reload so parent can trigger after score submission
defineExpose({ reload: loadScores })
</script>

<style scoped>
.lb-filter {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}
.lb-tab {
  flex: 1;
  font-family: 'Space Mono', monospace;
  font-size: 9px;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid var(--surface3);
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  transition: all 0.12s;
}
.lb-tab.active {
  background: var(--surface3);
  color: var(--text);
}
.lb-tab:hover:not(.active) {
  color: var(--text);
}
.lb-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 0;
  border-bottom: 1px solid var(--surface3);
  font-size: 12px;
}
.lb-row:last-child {
  border-bottom: none;
}
.lb-rank {
  font-family: 'Space Mono', monospace;
  font-size: 10px;
  color: var(--muted);
  width: 20px;
  text-align: right;
  flex-shrink: 0;
}
.lb-rank.gold   { color: #ffd700; }
.lb-rank.silver { color: #c0c0c0; }
.lb-rank.bronze { color: #cd7f32; }
.lb-name {
  flex: 1;
  font-weight: 600;
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.lb-diff {
  font-family: 'Space Mono', monospace;
  font-size: 9px;
  padding: 1px 6px;
  border-radius: 4px;
  background: var(--surface3);
  color: var(--muted);
  flex-shrink: 0;
}
.lb-score {
  font-family: 'Space Mono', monospace;
  font-size: 10px;
  color: var(--accent);
  flex-shrink: 0;
}
.lb-empty {
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: var(--muted);
  text-align: center;
  padding: 20px 0;
  line-height: 1.7;
}
.lb-error {
  color: var(--danger);
}
</style>
