<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import AppHeader from '@/components/AppHeader.vue'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const auth = useAuth()

const showHeader = computed(() => route.name !== 'login' && auth.isAuthenticated.value)
</script>

<template>
  <div class="layout">
    <AppHeader v-if="showHeader" />

    <main :class="['content', { 'content--auth': !showHeader }]">
      <RouterView />
    </main>
  </div>
</template>

<style>
:root {
  color: #0f172a;
  background: #eef3f8;
  font-family: "Segoe UI", sans-serif;
  line-height: 1.5;
  font-weight: 400;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
}

a,
button,
input,
select {
  font: inherit;
}

#app,
.layout {
  min-height: 100vh;
}

.content {
  padding: 28px;
}

.content--auth {
  padding: 0;
}
</style>

