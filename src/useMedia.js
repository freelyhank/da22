import { onUnmounted, ref } from 'vue'

// Choose the URL before Vue creates the <img>. WebKit otherwise starts fetching
// the fallback before the dynamic <picture> is assembled, even in portrait mode.
export function useMedia(query) {
  const media = window.matchMedia(query)
  const matches = ref(media.matches)
  const update = () => { matches.value = media.matches }
  media.addEventListener('change', update)
  onUnmounted(() => media.removeEventListener('change', update))
  return matches
}
