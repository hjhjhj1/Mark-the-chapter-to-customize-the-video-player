<template>
  <div class="max-w-7xl mx-auto p-4">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- 视频播放区域 -->
      <div class="lg:col-span-2">
        <div class="bg-black rounded-lg overflow-hidden shadow-2xl relative" @mouseenter="showControls = true" @mouseleave="showControls = false">
          <!-- 视频元素 -->
          <video
            ref="videoElement"
            class="w-full h-full"
            :src="src"
            @timeupdate="onTimeUpdate"
            @loadedmetadata="onLoadedMetadata"
            @ended="onVideoEnded"
            @play="isPlaying = true"
            @pause="isPlaying = false"
          ></video>

          <!-- 控制条 -->
          <div
            class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 transition-opacity duration-300"
            :class="{ 'opacity-0 pointer-events-none': !showControls && isPlaying }"
          >
            <!-- 进度条 -->
            <div class="mb-3 relative">
              <!-- 章节标记点 -->
              <div
                v-for="chapter in chapters"
                :key="chapter.id"
                class="absolute top-1/2 transform -translate-y-1/2 w-2 h-2 bg-blue-400 rounded-full cursor-pointer"
                :style="{ left: getChapterPosition(chapter) + '%' }"
                :title="chapter.title"
              >
                <!-- 章节信息提示 -->
                <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-800 text-white px-3 py-2 rounded-lg text-sm opacity-0 hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                  {{ chapter.title }}
                  <div class="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-l-transparent border-r-4 border-r-transparent border-t-4 border-t-gray-800"></div>
                </div>
              </div>

              <input
                type="range"
                class="w-full h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                min="0"
                max="100"
                v-model="progress"
                @input="onProgressChange"
              />
            </div>

            <!-- 控制按钮 -->
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <!-- 播放/暂停 -->
                <button @click="togglePlay" class="hover:text-blue-400 transition-colors">
                  <svg v-if="!isPlaying" class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <svg v-else class="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                  </svg>
                </button>

                <!-- 时间显示 -->
                <span class="text-sm text-gray-300">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>

                <!-- 音量控制 -->
                <div class="flex items-center space-x-3 group">
                  <button @click="toggleMute" class="hover:text-blue-400 transition-colors w-8 h-8 flex items-center justify-center">
                    <svg v-if="!isMuted && volume > 0.5" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z" />
                    </svg>
                    <svg v-else-if="!isMuted && volume > 0" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7 9v6h4l5 5V4l-5 5H7z" />
                    </svg>
                    <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z" />
                    </svg>
                  </button>
                  <input
                    type="range"
                    class="w-0 group-hover:w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider transition-all duration-300"
                    min="0"
                    max="1"
                    step="0.1"
                    v-model="volume"
                    @input="onVolumeChange"
                  />
                </div>

                <!-- 倍速 -->
                <div class="relative group">
                  <button class="hover:text-blue-400 transition-colors text-sm">
                    {{ playbackRate }}×
                  </button>
                  <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-gray-800 rounded-lg shadow-lg hidden group-hover:block">
                    <button
                      v-for="rate in [0.5, 0.75, 1, 1.25, 1.5, 2]"
                      :key="rate"
                      @click="setPlaybackRate(rate)"
                      class="block px-3 py-2 text-sm hover:bg-gray-700 w-24 text-center"
                      :class="{ 'text-blue-400': rate === playbackRate }"
                    >
                      {{ rate }}×
                    </button>
                  </div>
                </div>
              </div>

              <div class="flex items-center space-x-4">
                <!-- 画中画 -->
                <button
                  v-if="supportsPictureInPicture"
                  @click="togglePictureInPicture"
                  class="hover:text-blue-400 transition-colors"
                  title="画中画"
                >
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M19 7h-8v6h8V7zm2-4H3c-1.1 0-2 .9-2 2v14c0 1.1.9 1.98 2 1.98h18c1.1 0 2-.88 2-1.98V5c0-1.1-.9-2-2-2zm0 16.01H3V4.98h18v14.03z" />
                  </svg>
                </button>

                <!-- 全屏 -->
                <button @click="toggleFullscreen" class="hover:text-blue-400 transition-colors">
                  <svg v-if="!isFullscreen" class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
                  </svg>
                  <svg v-else class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 章节列表 -->
      <div class="lg:col-span-1">
        <div class="bg-gray-800 rounded-lg shadow-xl p-4">
          <h3 class="text-lg font-semibold mb-4 text-blue-400">章节列表</h3>
          <div class="space-y-2 max-h-[500px] overflow-y-auto">
            <div
              v-for="chapter in chapters"
              :key="chapter.id"
              @click="jumpToChapter(chapter)"
              class="p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-700"
              :class="{ 'bg-blue-900/30 border-l-4 border-blue-400': isCurrentChapter(chapter) }"
            >
              <div class="text-sm font-medium">{{ chapter.title }}</div>
              <div class="text-xs text-gray-400">{{ formatTime(chapter.startTime) }}</div>
            </div>
          </div>
        </div>

        <!-- 笔记列表 -->
        <div class="bg-gray-800 rounded-lg shadow-xl p-4 mt-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-semibold text-blue-400">笔记</h3>
            <button
              @click="showNoteModal = true"
              class="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm transition-colors"
            >
              添加笔记
            </button>
          </div>
          <div class="space-y-3 max-h-[300px] overflow-y-auto">
            <div v-for="note in notes" :key="note.id" class="p-3 bg-gray-700 rounded-lg">
              <div class="text-xs text-gray-400 mb-1">{{ formatTime(note.timestamp) }}</div>
              <div class="text-sm">{{ note.content }}</div>
            </div>
            <div v-if="notes.length === 0" class="text-center text-gray-400 py-4 text-sm">
              暂无笔记，按 N 键添加
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 笔记弹窗 -->
    <div
      v-if="showNoteModal"
      class="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
      @click.self="showNoteModal = false"
    >
      <div class="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <h3 class="text-lg font-semibold mb-4">添加笔记</h3>
        <div class="mb-4">
          <label class="block text-sm text-gray-400 mb-2">时间: {{ formatTime(currentTime) }}</label>
          <textarea
            v-model="newNoteContent"
            class="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="4"
            placeholder="输入笔记内容..."
            @keyup.enter="addNote"
          ></textarea>
        </div>
        <div class="flex justify-end space-x-3">
          <button
            @click="showNoteModal = false"
            class="px-4 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 transition-colors"
          >
            取消
          </button>
          <button
            @click="addNote"
            class="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  chapters: {
    type: Array,
    default: () => []
  }
})

const videoElement = ref(null)
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(1)
const isMuted = ref(false)
const playbackRate = ref(1)
const showControls = ref(true)
const isFullscreen = ref(false)
const supportsPictureInPicture = ref(false)
const notes = ref([])
const showNoteModal = ref(false)
const newNoteContent = ref('')

const progress = computed({
  get() {
    return duration.value > 0 ? (currentTime.value / duration.value) * 100 : 0
  },
  set(value) {
    const newTime = (value / 100) * duration.value
    currentTime.value = newTime
    if (videoElement.value) {
      videoElement.value.currentTime = newTime
    }
  }
})

const formatTime = (seconds) => {
  if (isNaN(seconds)) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

const togglePlay = () => {
  if (!videoElement.value) return
  if (isPlaying.value) {
    videoElement.value.pause()
  } else {
    videoElement.value.play()
  }
}

const onTimeUpdate = () => {
  if (videoElement.value) {
    currentTime.value = videoElement.value.currentTime
  }
}

const onLoadedMetadata = () => {
  if (videoElement.value) {
    duration.value = videoElement.value.duration
    // 记忆播放
    const savedTime = localStorage.getItem(`video_${props.src}_time`)
    if (savedTime && Math.abs(parseFloat(savedTime) - duration.value) > 3) {
      videoElement.value.currentTime = parseFloat(savedTime)
      currentTime.value = parseFloat(savedTime)
    }
  }
}

const onVideoEnded = () => {
  isPlaying.value = false
}

const onProgressChange = () => {
  if (videoElement.value) {
    videoElement.value.currentTime = currentTime.value
  }
}

const toggleMute = () => {
  if (!videoElement.value) return
  isMuted.value = !isMuted.value
  videoElement.value.muted = isMuted.value
}

const onVolumeChange = () => {
  if (videoElement.value) {
    videoElement.value.volume = volume.value
    isMuted.value = volume.value === 0
  }
}

const setPlaybackRate = (rate) => {
  playbackRate.value = rate
  if (videoElement.value) {
    videoElement.value.playbackRate = rate
  }
}

const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

const togglePictureInPicture = async () => {
  if (!videoElement.value) return
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture()
    } else {
      await videoElement.value.requestPictureInPicture()
    }
  } catch (error) {
    console.error('画中画模式失败:', error)
  }
}

const getChapterPosition = (chapter) => {
    if (!video.value || !video.value.duration) return 0;
    return (chapter.startTime / video.value.duration) * 100;
  }

const isCurrentChapter = (chapter) => {
  return currentTime.value >= chapter.startTime &&
    (!chapter.endTime || currentTime.value < chapter.endTime)
}

const jumpToChapter = (chapter) => {
  if (video.value) {
    video.value.currentTime = chapter.startTime
    currentTime.value = chapter.startTime
    if (!isPlaying.value) {
      video.value.play()
    }
  }
}

const addNote = () => {
  if (newNoteContent.value.trim()) {
    notes.value.push({
      id: Date.now(),
      timestamp: currentTime.value,
      content: newNoteContent.value.trim()
    })
    newNoteContent.value = ''
    showNoteModal.value = false
  }
}

const handleKeyPress = (event) => {
  if (event.target.tagName === 'TEXTAREA') return

  switch (event.key) {
    case ' ':
      event.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      event.preventDefault()
      if (videoElement.value) {
        videoElement.value.currentTime = Math.max(0, currentTime.value - 10)
      }
      break
    case 'ArrowRight':
      event.preventDefault()
      if (videoElement.value) {
        videoElement.value.currentTime = Math.min(duration.value, currentTime.value + 10)
      }
      break
    case 'm':
    case 'M':
      event.preventDefault()
      toggleMute()
      break
    case 'n':
    case 'N':
      event.preventDefault()
      showNoteModal.value = true
      break
  }
}

onMounted(() => {
  supportsPictureInPicture.value = !!document.pictureInPictureEnabled
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })
  document.addEventListener('keydown', handleKeyPress)

  // 定时保存播放位置
  const saveInterval = setInterval(() => {
    if (videoElement.value && !isNaN(videoElement.value.currentTime)) {
      localStorage.setItem(`video_${props.src}_time`, videoElement.value.currentTime.toString())
    }
  }, 5000)

  onUnmounted(() => {
    clearInterval(saveInterval)
  })
})

onUnmounted(() => {
  document.removeEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })
  document.removeEventListener('keydown', handleKeyPress)
})

watch(isPlaying, (value) => {
  if (value) {
    setTimeout(() => {
      showControls.value = false
    }, 3000)
  } else {
    showControls.value = true
  }
})
</script>

<style scoped>
.slider::-webkit-slider-thumb {
  appearance: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  transition: all 0.2s;
}

.slider::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.slider::-moz-range-thumb {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.slider::-moz-range-thumb:hover {
  transform: scale(1.2);
}
</style>