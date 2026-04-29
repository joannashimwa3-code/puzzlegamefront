<template>
  <Teleport to="body">
    <div v-if="show" class="modal-backdrop" @click.self="$emit('skip')">
      <div class="modal-box">
        <div class="modal-title">SOLVED!</div>
        <div class="modal-sub">Puzzle complete</div>

        <div class="modal-stats">
          <div class="modal-stat">
            <div class="modal-stat-label">Time</div>
            <div class="modal-stat-val">{{ formattedTime }}</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-label">Moves</div>
            <div class="modal-stat-val">{{ moves }}</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-label">Score</div>
            <div class="modal-stat-val">{{ score?.toLocaleString() }}</div>
          </div>
          <div class="modal-stat">
            <div class="modal-stat-label">Difficulty</div>
            <div class="modal-stat-val">{{ capitalise(difficulty) }}</div>
          </div>
        </div>

        <input
          ref="nameRef"
          v-model="playerName"
          class="name-input"
          placeholder="Your name"
          maxlength="30"
          @keydown.enter="submit"
        />

        <p v-if="submitError" class="submit-error">{{ submitError }}</p>

        <div class="modal-btns">
          <button class="btn primary" :disabled="submitting" @click="submit">
            {{ submitting ? 'Saving…' : 'Save Score' }}
          </button>
          <button class="btn" @click="$emit('skip')">Skip</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { postScore } from '../api.js'

const props = defineProps({
  show: Boolean,
  formattedTime: String,
  moves: Number,
  score: Number,
  difficulty: String,
  seconds: Number,
})

const emit = defineEmits(['skip', 'saved'])

const playerName = ref('')
const submitting = ref(false)
const submitError = ref('')
const nameRef = ref(null)

watch(() => props.show, (val) => {
  if (val) {
    playerName.value = ''
    submitError.value = ''
    setTimeout(() => nameRef.value?.focus(), 50)
  }
})

function capitalise(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''
}

async function submit() {
  if (submitting.value) return
  submitting.value = true
  submitError.value = ''
  try {
    await postScore({
      playerName: playerName.value.trim() || 'Anonymous',
      score: props.score,
      time: props.seconds,
      moves: props.moves,
      difficulty: props.difficulty,
    })
    emit('saved')
  } catch {
    submitError.value = 'Could not save score. Try again.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
  padding: 20px;
}
.modal-box {
  background: var(--surface);
  border: 1px solid var(--surface3);
  border-radius: 14px;
  padding: 28px;
  max-width: 380px;
  width: 100%;
  text-align: center;
}
.modal-title {
  font-size: 36px;
  font-weight: 800;
  color: var(--accent);
  margin-bottom: 4px;
  letter-spacing: -2px;
}
.modal-sub {
  font-family: 'Space Mono', monospace;
  font-size: 10px;
  color: var(--muted);
  letter-spacing: 3px;
  text-transform: uppercase;
  margin-bottom: 20px;
}
.modal-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-bottom: 20px;
}
.modal-stat {
  background: var(--surface2);
  border-radius: 8px;
  padding: 10px;
}
.modal-stat-label {
  font-family: 'Space Mono', monospace;
  font-size: 9px;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 2px;
  margin-bottom: 3px;
}
.modal-stat-val {
  font-size: 20px;
  font-weight: 700;
  font-family: 'Space Mono', monospace;
  color: var(--accent2);
}
.name-input {
  width: 100%;
  background: var(--surface2);
  border: 1px solid var(--surface3);
  border-radius: 8px;
  padding: 10px 14px;
  color: var(--text);
  font-family: 'Space Mono', monospace;
  font-size: 13px;
  margin-bottom: 10px;
  outline: none;
  transition: border-color 0.15s;
}
.name-input:focus {
  border-color: var(--accent);
}
.submit-error {
  font-family: 'Space Mono', monospace;
  font-size: 11px;
  color: var(--danger);
  margin-bottom: 10px;
}
.modal-btns {
  display: flex;
  gap: 10px;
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
.btn:hover { background: var(--surface3); }
.btn.primary {
  background: var(--accent);
  color: #0d0d0f;
  border-color: var(--accent);
  font-weight: 700;
}
.btn.primary:hover { background: #cfe03a; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
