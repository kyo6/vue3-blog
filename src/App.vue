<script setup>
import { RouterView, useRoute } from 'vue-router'
import { computed, onMounted, watch } from 'vue'
import FrameHeader from '@/components/layout/header.vue'
import { useThemeStore } from '@/stores/theme'
import { useFontStore } from '@/stores/font'

const themeStore = useThemeStore()
const fontStore = useFontStore()
const route = useRoute()

const isWorksRoute = computed(
  () => route.path === '/works' || route.path.startsWith('/works/')
)

watch(
  isWorksRoute,
  (active) => {
    document.documentElement.classList.toggle('works-route', active)
  },
  { immediate: true }
)

onMounted(() => {
  themeStore.initFromStorage()
  themeStore.setupListeners()
  fontStore.initFromStorage()
})
</script>

<template>
  <FrameHeader :works-theme="isWorksRoute" />
  <RouterView />
</template>

<style>
html.works-route,
html.works-route body {
  background-color: #14181f;
}
</style>
