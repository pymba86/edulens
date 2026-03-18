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
  <div :class="['layout', { 'layout--with-sidebar': showHeader }]">
    <AppHeader v-if="showHeader" />

    <main :class="['content', { 'content--auth': !showHeader }]">
      <RouterView :key="route.fullPath" />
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
  background: #eef3f8;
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

.layout--with-sidebar {
  display: grid;
  grid-template-columns: minmax(248px, 280px) minmax(0, 1fr);
}

.content {
  min-width: 0;
  padding: 28px;
}

.content--auth {
  padding: 0;
}

@media (max-width: 960px) {
  .layout--with-sidebar {
    grid-template-columns: 1fr;
  }

  .content {
    padding: 24px 20px 28px;
  }

  .content--auth {
    padding: 0;
  }
}
</style>
