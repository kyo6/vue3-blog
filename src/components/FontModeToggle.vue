<script setup>
import { onMounted, ref } from 'vue'
import { FONT_MODES, useFontStore } from '@/stores/font'

const fontStore = useFontStore()
const available = ref(true)

onMounted(async () => {
  if (!document.fonts?.check) return
  try {
    await document.fonts.ready
    available.value = document.fonts.check('16px "Hiragino Sans GB"')
  } catch {
    available.value = true
  }
})

const hint = (item) =>
  item.value === 'hiragino' && !available.value
    ? '本机未安装冬青黑体，切换后仍会回落到系统黑体'
    : `切换到 ${item.label}`
</script>

<template>
  <div class="font-toggle" role="group" aria-label="正文字体">
    <button
      v-for="item in FONT_MODES"
      :key="item.value"
      type="button"
      class="font-toggle-btn"
      :class="{
        'is-active': fontStore.mode === item.value,
        'is-missing': item.value === 'hiragino' && !available
      }"
      :title="hint(item)"
      :aria-pressed="fontStore.mode === item.value"
      @click="fontStore.setMode(item.value)"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<style scoped>
.font-toggle {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--art-rule);
  border-radius: 999px;
  font-family: var(--art-sans);
}

.font-toggle-btn {
  padding: 2px 9px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--art-muted);
  font-size: 12px;
  line-height: 1.6;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition:
    color 0.18s ease,
    background-color 0.18s ease;
}

.font-toggle-btn:hover {
  color: var(--art-h3);
}

.font-toggle-btn.is-active {
  background: var(--art-accent-soft);
  color: var(--art-h3);
}

.font-toggle-btn.is-missing {
  opacity: 0.45;
  text-decoration: line-through;
}
</style>
