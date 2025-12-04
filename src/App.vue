<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
    <!-- 页面标题 -->
    <header class="bg-gray-800 border-b border-gray-700 py-6">
      <div class="max-w-7xl mx-auto px-4">
        <h1 class="text-3xl font-bold text-center text-white">
          🎬 自定义视频播放器
        </h1>
        <p class="text-center text-gray-400 mt-2">
          支持章节标记、笔记记录、键盘快捷键等功能
        </p>
      </div>
    </header>

    <!-- 主内容 -->
    <main class="py-8">
      <VideoPlayer :src="videoSrc" :chapters="chapters" />
    </main>

    <!-- 快捷键说明 -->
    <footer class="bg-gray-800 border-t border-gray-700 py-8 mt-12">
      <div class="max-w-7xl mx-auto px-4">
        <h2 class="text-xl font-semibold text-center text-white mb-6">
          ⌨️ 键盘快捷键
        </h2>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div class="bg-gray-700 rounded-lg p-4">
            <kbd class="bg-gray-600 px-3 py-1 rounded text-sm">空格</kbd>
            <p class="text-sm text-gray-400 mt-2">播放/暂停</p>
          </div>
          <div class="bg-gray-700 rounded-lg p-4">
            <kbd class="bg-gray-600 px-3 py-1 rounded text-sm">←</kbd>
            <p class="text-sm text-gray-400 mt-2">后退 10 秒</p>
          </div>
          <div class="bg-gray-700 rounded-lg p-4">
            <kbd class="bg-gray-600 px-3 py-1 rounded text-sm">→</kbd>
            <p class="text-sm text-gray-400 mt-2">前进 10 秒</p>
          </div>
          <div class="bg-gray-700 rounded-lg p-4">
            <kbd class="bg-gray-600 px-3 py-1 rounded text-sm">M</kbd>
            <p class="text-sm text-gray-400 mt-2">静音/取消静音</p>
          </div>
          <div class="bg-gray-700 rounded-lg p-4 md:col-span-2">
            <kbd class="bg-gray-600 px-3 py-1 rounded text-sm">N</kbd>
            <p class="text-sm text-gray-400 mt-2">添加笔记</p>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import VideoPlayer from './components/VideoPlayer.vue'

// 示例视频URL（使用公共测试视频）
const videoSrc = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'

// 示例章节数据
const chapters = [
  {
    id: 1,
    title: '开场介绍',
    startTime: 0,
    endTime: 30
  },
  {
    id: 2,
    title: '主要角色登场',
    startTime: 30,
    endTime: 120
  },
  {
    id: 3,
    title: '冒险开始',
    startTime: 120,
    endTime: 240
  },
  {
    id: 4,
    title: '精彩战斗',
    startTime: 240,
    endTime: 360
  },
  {
    id: 5,
    title: '故事高潮',
    startTime: 360,
    endTime: 480
  },
  {
    id: 6,
    title: '结局',
    startTime: 480,
    endTime: 596
  }
]
</script>