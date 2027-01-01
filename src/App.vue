<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { loadLinks, parseLinks } from './config'
import { text } from './content'
import Brand from './Brand.vue'
import Icon from './Icon.vue'
import Hero from './Hero.vue'
import Explore from './Explore.vue'

const links = ref(parseLinks(null))
const failed = ref(false)
const menu = ref(false)
const menuButton = ref(null)
const header = ref(null)
const active = ref('home')

async function refreshLinks() {
  failed.value = false
  links.value = await loadLinks()
  failed.value = !links.value.game || !links.value.twitter
}

function closeMenu(event) {
  if (!menu.value) return
  menu.value = false
  if (event?.key === 'Escape') menuButton.value.focus()
}

function toggleMenu() {
  // Touch activation in WebKit does not automatically focus the button.
  menuButton.value.focus({ preventScroll: true })
  menu.value = !menu.value
}

function dismissOutside(event) {
  if (!header.value.contains(event.target)) closeMenu()
}

function updateNavigation() {
  if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
    active.value = 'faq'
    return
  }
  const threshold = Math.max(header.value.offsetHeight, innerHeight * 0.32)
  active.value = Object.keys(text.sections).findLast(id =>
    document.getElementById(id).getBoundingClientRect().top <= threshold
  ) || 'home'
}

onMounted(() => {
  refreshLinks()
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  updateNavigation()
  window.addEventListener('scroll', updateNavigation, { passive: true })
  window.addEventListener('resize', updateNavigation)
  document.addEventListener('pointerdown', dismissOutside)
  document.addEventListener('focusin', dismissOutside)
})

onUnmounted(() => {
  window.removeEventListener('scroll', updateNavigation)
  window.removeEventListener('resize', updateNavigation)
  document.removeEventListener('pointerdown', dismissOutside)
  document.removeEventListener('focusin', dismissOutside)
})
</script>

<template>
  <a class="skip" href="#home">{{ text.skip }}</a>
  <header ref="header" :class="{ expanded: menu }" @keydown.esc="closeMenu">
    <div class="bar">
      <Brand @click="closeMenu" />
      <div class="header-actions">
        <a class="twitter" :href="links.twitter || undefined" :title="links.handle"
          :aria-label="text.social + ' ' + links.handle" target="_blank" rel="noopener noreferrer">
          <Icon name="x" />
        </a>
        <a class="action compact" :href="links.game || undefined" target="_blank" rel="noopener noreferrer">
          {{ text.play }} <Icon name="up-right" />
        </a>
        <button ref="menuButton" class="menu-toggle" aria-controls="navigation"
          :aria-label="menu ? text.closeMenu : text.menu" :aria-expanded="menu" @click="toggleMenu">
          <Icon :name="menu ? 'close' : 'menu'" />
        </button>
      </div>
      <nav id="navigation" :aria-label="text.navigation">
        <a v-for="(label, id) in text.sections" :key="id" :href="'#' + id"
          :aria-current="active === id ? 'location' : undefined" @click="closeMenu">{{ label }}</a>
      </nav>
    </div>
  </header>
  <div v-if="failed" class="notice" role="alert">
    {{ text.linksError }} <button @click="refreshLinks">{{ text.retry }}</button>
  </div>
  <main>
    <Hero :game="links.game" />
    <Explore :game="links.game" />
  </main>
  <footer>
    <div class="bar">
      <Brand />
      <div class="footer-info">
        <p class="contract"><strong>{{ text.contractLabel }}</strong> <code>{{ text.contractAddress }}</code></p>
        <small>© {{ new Date().getFullYear() }} {{ text.name }}</small>
      </div>
      <a class="twitter" :href="links.twitter || undefined" :aria-label="text.social + ' ' + links.handle"
        target="_blank" rel="noopener noreferrer">
        <Icon name="x" /> {{ links.handle }}
      </a>
      <a class="to-top" href="#home" :aria-label="text.top"><Icon name="arrow" /></a>
    </div>
  </footer>
</template>
