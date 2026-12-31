<script setup>
defineProps({ name: { type: String, required: true } })
</script>

<template>
  <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
    <path v-if="name === 'x'" fill="currentColor" stroke="none" fill-rule="evenodd"
      d="M18.9 2H22l-7.2 8.24L23.3 22h-6.66l-5.22-7.15L5.16 22H2.04l7.9-9.03L1.8 2h6.83l4.73 6.5zM17.73 20h1.85L7.66 3.86H5.67z" />
    <path v-else-if="name === 'arrow'" d="M3 12h17m-7-7 7 7-7 7" />
    <path v-else-if="name === 'up-right'" d="M5 19 19 5M6 5h13v13" stroke-width="2" />
    <path v-else-if="name === 'advance'" d="m4 4 7 8-7 8m8-16 7 8-7 8" stroke-width="2.4" />
    <path v-else-if="name === 'down'" d="m4 6 8 6 8-6m-16 6 8 6 8-6" />
    <path v-else-if="name === 'play'" d="M6 3.5 20 12 6 20.5z" fill="currentColor" stroke="none" />
    <path v-else-if="name === 'left'" d="m15 4-8 8 8 8" />
    <path v-else-if="name === 'right'" d="m9 4 8 8-8 8" />
    <path v-else-if="name === 'close'" d="m4 4 16 16M4 20 20 4" />
    <path v-else-if="name === 'menu'" d="M2 5h20M2 12h20M2 19h20" />
    <path v-else-if="name === 'plus'" d="M3 12h18M12 3v18" />
  </svg>
</template>
