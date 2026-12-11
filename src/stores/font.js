import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

/**
 * 正文字体实验开关。
 *
 * 只做一件事：给 <html> 打一个 data-font 标记，CSS 侧据此替换 --art-sans。
 * 单一变量原则 —— 除了 font-family，字号、行高、栏宽一律不动，这样读感差异才可归因。
 *
 * 优先级：URL 参数（?font=hiragino） > localStorage > 默认 system。
 */
const STORAGE_KEY = 'blog-font'

export const FONT_MODES = [
  {
    value: 'system',
    label: '苹方',
    stack: "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Segoe UI', sans-serif"
  },
  {
    value: 'hiragino',
    label: '冬青',
    stack: "'Hiragino Sans GB', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  }
]

const VALID = FONT_MODES.map((m) => m.value)

export const useFontStore = defineStore('font', () => {
  const mode = ref('system')

  function apply() {
    document.documentElement.dataset.font = mode.value
  }

  function setMode(value) {
    if (!VALID.includes(value)) return
    mode.value = value
    localStorage.setItem(STORAGE_KEY, value)
  }

  function toggle() {
    setMode(mode.value === 'hiragino' ? 'system' : 'hiragino')
  }

  function initFromStorage() {
    const param = new URLSearchParams(window.location.search).get('font')
    if (VALID.includes(param)) {
      setMode(param)
      return
    }
    const stored = localStorage.getItem(STORAGE_KEY)
    mode.value = VALID.includes(stored) ? stored : 'system'
  }

  // 只负责把状态同步到 DOM；持久化只发生在用户显式选择时，
  // 否则 immediate 的首次执行会把已存的偏好冲掉。
  watch(mode, apply, { immediate: true })

  return { mode, setMode, toggle, initFromStorage }
})
