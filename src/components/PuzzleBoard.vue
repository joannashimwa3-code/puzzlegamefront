<template>
  <div class="board-wrap">
    <div
      class="board"
      :style="{
        gridTemplateColumns: `repeat(${size}, ${tileSize}px)`,
        gridTemplateRows: `repeat(${size}, ${tileSize}px)`,
      }"
    >
      <div
        v-for="(val, idx) in tiles"
        :key="idx"
        class="tile"
        :class="{
          empty: val === 0,
          movable: movableIndices.has(idx),
          won: isWon,
        }"
        :style="{ width: tileSize + 'px', height: tileSize + 'px', fontSize: fontSize + 'px' }"
        @click="$emit('move', idx)"
      >
        <span v-if="val !== 0">{{ val }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tiles: Array,
  size: Number,
  movableIndices: Set,
  isWon: Boolean,
})

defineEmits(['move'])

const tileSize = computed(() => ({ 3: 90, 4: 70, 5: 56 }[props.size] ?? 56))
const fontSize = computed(() => ({ 3: 26, 4: 20, 5: 15 }[props.size] ?? 15))
</script>

<style scoped>
.board-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}
.board {
  display: grid;
  gap: 4px;
  background: var(--empty-bg);
  border-radius: 10px;
  padding: 4px;
  border: 2px solid var(--surface3);
}
.tile {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  font-family: 'Space Mono', monospace;
  font-weight: 700;
  background: var(--tile-bg);
  border: 1px solid var(--tile-border);
  color: var(--tile-text);
  transition: transform 0.1s, background 0.15s, box-shadow 0.15s;
  user-select: none;
  cursor: default;
}
.tile.movable {
  background: var(--tile-hover);
  box-shadow: 0 0 0 1px var(--accent2);
  cursor: pointer;
}
.tile.movable:hover {
  background: var(--tile-hover-bright);
  box-shadow: 0 0 0 1px var(--accent);
  transform: scale(1.03);
  z-index: 2;
}
.tile.movable:active {
  transform: scale(0.97);
}
.tile.empty {
  background: var(--empty-bg);
  border-color: transparent;
  cursor: default;
}
.tile.won {
  animation: winpulse 0.5s ease forwards;
}
@keyframes winpulse {
  0%   { background: var(--tile-bg); }
  50%  { background: #1a3320; box-shadow: 0 0 0 2px var(--accent2); }
  100% { background: var(--tile-bg); }
}
</style>
