<script setup>
import { text } from './content'
</script>

<template>
  <a class="brand" href="#home" :aria-label="text.name">
    <img class="emblem" alt="" width="52" height="52" sizes="64px"
      srcset="./assets/crest-small.webp 192w, ./assets/crest.webp 512w" src="./assets/crest.webp">
    <span aria-hidden="true">
      <img src="./assets/wordmark.webp" width="800" height="96" alt="">
      <span>Protocol</span>
    </span>
  </a>
</template>
