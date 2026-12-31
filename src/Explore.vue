<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { cities, features, questions, text } from './content'
import { useMedia } from './useMedia'
import map from './assets/ring-bay.webp'
import mapMobile from './assets/ring-bay-mobile.webp'
import Icon from './Icon.vue'

defineProps({ game: String })
const selected = ref(0)
const feature = computed(() => features[selected.value])
const city = ref(cities[0])
const portrait = useMedia('(orientation: portrait)')
const narrow = useMedia('(max-width: 760px)')
const terrain = ref(null)
const showMap = ref(false)

// Wait until the player approaches Ring Bay before fetching its four textures.
let observer
onMounted(() => {
  if (!window.IntersectionObserver) {
    showMap.value = true
    return
  }
  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    showMap.value = true
    observer.disconnect()
  }, { rootMargin: '460px 0px' })
  observer.observe(terrain.value)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <section id="gameplay" class="section" aria-labelledby="gameplay-title">
    <div class="layout split">
      <div class="strategy">
        <p class="kicker">{{ text.sections.gameplay }}</p>
        <h2 id="gameplay-title">{{ text.gameplay }}</h2>
        <div v-for="(item, i) in features" :key="item.name" class="feature" :class="{ current: i === selected }">
          <h3>
            <button :aria-expanded="i === selected" :aria-controls="'strategy-' + i" @click="selected = i">
              <span aria-hidden="true">0{{ i + 1 }}</span> {{ item.name }} <Icon name="right" />
            </button>
          </h3>
          <p v-show="i === selected" :id="'strategy-' + i">{{ item.copy }}</p>
        </div>
      </div>
      <div class="still">
        <img loading="lazy" fetchpriority="low" width="1536" height="960"
          :src="narrow && feature.mobile ? feature.mobile : feature.image" :alt="feature.alt">
      </div>
    </div>
  </section>

  <section id="world" class="section" aria-labelledby="world-title">
    <div class="layout split">
      <div ref="terrain" class="terrain" role="group" :aria-label="text.map">
        <img class="relief" width="1500" height="1050" :src="showMap ? (narrow ? mapMobile : map) : undefined" alt="">
        <button v-for="location in cities" :key="location.id" class="pin" :class="location.id"
          :aria-pressed="location.id === city.id" @click="city = location">
          <img class="tower" :src="showMap ? location.tower : undefined" alt="" width="288" height="288">
          <span>{{ location.name }}</span>
        </button>
      </div>
      <div class="briefing">
        <p class="kicker">{{ text.sections.world }}</p>
        <h2 id="world-title">{{ text.world }}</h2>
        <div aria-live="polite">
          <img loading="lazy" fetchpriority="low" width="1024" height="480" :class="city.id"
            :src="portrait && city.portrait ? city.portrait : city.image" :alt="city.alt">
          <h3>{{ city.name }}</h3>
          <span>{{ city.role }}</span>
          <p>{{ city.description }}</p>
        </div>
      </div>
    </div>
  </section>

  <section id="faq" class="section" aria-labelledby="faq-title">
    <div class="layout split">
      <div>
        <p class="kicker">{{ text.sections.faq }}</p>
        <h2 id="faq-title">{{ text.faq }}</h2>
      </div>
      <div class="questions">
        <details v-for="item in questions" :key="item.question">
          <summary>{{ item.question }}<Icon name="plus" /></summary>
          <p>{{ item.answer }}</p>
        </details>
      </div>
    </div>
  </section>
  <section class="join">
    <img loading="lazy" fetchpriority="low" src="./assets/citadel.webp" width="1024" height="480" alt="">
    <h2>{{ text.final }}</h2>
    <a class="action primary" :href="game || undefined" target="_blank" rel="noopener noreferrer">
      {{ text.play }} <Icon name="advance" />
    </a>
  </section>
</template>
