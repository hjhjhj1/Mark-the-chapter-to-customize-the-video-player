<template>
  <div class="min-h-screen py-8">
    <div class="max-w-7xl mx-auto px-4">
      <h1 class="text-4xl font-bold text-white text-center mb-8 drop-shadow-lg">
        🎬 可标记章节的视频播放器
      </h1>
      
      <VideoPlayer />
    </div>
  </div>
</template>

<script setup>
import VideoPlayer from './components/VideoPlayer.vue'
</script>