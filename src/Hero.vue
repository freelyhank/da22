<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { cities, text } from './content'
import { useMedia } from './useMedia'
import Icon from './Icon.vue'

defineProps({ game: String })
const index = ref(0)
const city = computed(() => cities[index.value])
const portrait = useMedia('(orientation: portrait)')
const music = ref(null)
const sound = ref(false)
const musicError = ref(false)
const dialog = ref(null)
const trailer = ref(null)
const filmOpen = ref(false)
const filmError = ref(false)

function changeCity(step, event) {
  index.value = (index.value + step + cities.length) % cities.length
  event?.currentTarget.querySelectorAll('.thumb')[index.value].focus({ preventScroll: true })
}

async function syncAudio() {
  if (document.hidden) trailer.value?.pause()
  if (!sound.value || filmOpen.value || document.hidden) {
    music.value.pause()
    return
  }
  try {
    musicError.value = false
    music.value.volume = 0.35
    await music.value.play()
  } catch (error) {
    if (error.name === 'AbortError') return
    musicError.value = true
    sound.value = false
  }
}

function watchTrailer() {
  filmError.value = false
  filmOpen.value = true
  syncAudio()
  dialog.value.showModal()
}

function stopTrailer() {
  trailer.value?.pause()
  filmOpen.value = false
  syncAudio()
}

onMounted(() => document.addEventListener('visibilitychange', syncAudio))
onUnmounted(() => document.removeEventListener('visibilitychange', syncAudio))
</script>

<template>
  <section id="home" class="hero" aria-labelledby="game-title" tabindex="-1">
    <div class="panorama">
      <Transition name="scene" type="transition">
        <picture :key="city.id" :class="city.id">
          <img :src="portrait && city.portrait ? city.portrait : city.image" :alt="city.alt" fetchpriority="high">
        </picture>
      </Transition>
    </div>
    <div class="hero-body layout">
      <h1 id="game-title" :aria-label="text.name">
        <img class="insignia" src="./assets/wings.webp" alt="" width="840" height="264">
        <img alt="Nightfalls" width="2349" height="408" fetchpriority="high"
          sizes="(orientation: portrait) min(89vw, 560px, 56svh), (max-width: 1100px) 49vw, min(43vw, 790px)"
          srcset="./assets/nightfalls-small.webp 1175w, ./assets/nightfalls.webp 2349w" src="./assets/nightfalls.webp">
        <span>Protocol</span>
      </h1>
      <div class="network">
        <span class="network-intro">{{ text.networkIntro }}</span> <strong class="x-layer">
          <img src="./assets/x-layer.svg" alt="" width="39" height="30">{{ text.network }}
        </strong>
        <img class="okx" src="./assets/okx.svg" :alt="text.okx" width="100" height="30">
      </div>
      <p>{{ text.tagline }}</p>
      <div class="calls">
        <a class="action primary" :href="game || undefined" target="_blank" rel="noopener noreferrer">
          {{ text.play }} <Icon name="advance" />
        </a>
        <button class="action watch" aria-haspopup="dialog" @click="watchTrailer">
          <Icon name="play" /> {{ text.trailer }}
        </button>
      </div>
    </div>

    <div class="hero-base bar">
      <div class="sound">
        <audio ref="music" :src="'./media/watchfires.mp3'" loop preload="none"></audio>
        <button :aria-pressed="sound" @click="sound = !sound; syncAudio()">
          <span class="levels" aria-hidden="true"><i v-for="n in 7" :key="n"></i></span>
          {{ sound ? text.soundOn : text.soundOff }}
        </button>
        <span v-if="musicError" role="alert">{{ text.audioError }}</span>
      </div>
      <a class="scroll" href="#gameplay">
        {{ text.scroll }}
        <Icon name="down" />
      </a>
      <div class="cities" role="group" :aria-label="text.scenes"
        @keydown.left.prevent="changeCity(-1, $event)" @keydown.right.prevent="changeCity(1, $event)">
        <button class="step" :aria-label="text.previous" @click="changeCity(-1)"><Icon name="left" /></button>
        <button v-for="(location, n) in cities" :key="location.id" class="thumb" :aria-label="location.name"
          :aria-pressed="index === n" :title="location.name" @click="index = n">
          <img :src="location.thumbnail" alt="" width="260" height="146">
        </button>
        <button class="step" :aria-label="text.next" @click="changeCity(1)"><Icon name="right" /></button>
      </div>
    </div>
    <dialog ref="dialog" aria-labelledby="film-title" @close="stopTrailer"
      @click.self="dialog.close()">
      <div class="cinema">
        <div class="film-header">
          <h2 id="film-title">{{ text.film }}</h2>
          <button :aria-label="text.closeFilm" autofocus @click="dialog.close()"><Icon name="close" /></button>
        </div>
        <p v-if="filmError" role="alert">{{ text.filmError }}</p>
        <video v-else-if="filmOpen" ref="trailer" controls autoplay playsinline
          :aria-label="text.film" :src="'./media/ring-bay.mp4'" @error="filmError = true">
          <track kind="captions" :src="'./media/ring-bay.vtt'" srclang="en" label="English">
        </video>
      </div>
    </dialog>
  </section>
</template>
