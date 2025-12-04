<template>
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- 视频播放区域 -->
    <div class="lg:col-span-2">
      <div
        class="relative bg-black rounded-xl overflow-hidden shadow-2xl"
        :class="{ 'fullscreen': isFullscreen }"
        @click="togglePlay"
      >
        <!-- 视频元素 -->
        <video
          ref="videoRef"
          class="w-full h-auto"
          @timeupdate="handleTimeUpdate"
          @loadedmetadata="handleLoadedMetadata"
          @ended="handleVideoEnded"
          @click="togglePlay"
          playsinline
        >
          <source
            src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
            type="video/mp4"
          />
          您的浏览器不支持视频播放。
        </video>

        <!-- 播放/暂停按钮 -->
        <div v-if="!isPlaying && !isFullscreen" class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
          <button
            @click.stop="togglePlay"
            class="w-20 h-20 bg-indigo-600 bg-opacity-90 rounded-full flex items-center justify-center text-white text-4xl hover:bg-indigo-700 transition-all transform hover:scale-110 shadow-lg"
          >
            ▶
          </button>
        </div>

        <!-- 控制条 -->
        <div
          class="playback-controls absolute bottom-0 left-0 right-0"
          :class="{ 'opacity-0': !showControls && !isFullscreen }"
          @mouseenter="showControls = true"
          @mouseleave="showControls = false"
        >
          <!-- 播放/暂停 -->
          <button
            @click.stop="togglePlay"
            class="text-white hover:text-indigo-400 transition-colors"
            :title="isPlaying ? '暂停' : '播放'"
          >
            <span class="text-2xl">{{ isPlaying ? '⏸' : '▶' }}</span>
          </button>

          <!-- 进度条 -->
          <div class="flex-1 mx-4 relative">
            <!-- 进度条容器 -->
            <div class="relative">
              <!-- 章节标记点 -->
              <div class="absolute top-0 left-0 w-full h-4 -mt-2">
                <div
                  v-for="(chapter, index) in chapters"
                  :key="index"
                  :style="{ left: `${Math.min(100, Math.max(0, (chapter.time / (duration || 100)) * 100))}%` }"
                  class="absolute top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-indigo-400 rounded-full cursor-pointer hover:w-3 hover:h-3 hover:bg-indigo-300 transition-all relative group"
                  @click.stop="jumpToChapter(chapter.time)"
                >
                  <!-- 章节信息提示 -->
                  <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-white text-gray-800 text-sm rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                    <div class="font-medium">{{ chapter.title }}</div>
                    <div class="text-xs text-gray-500">{{ formatTime(chapter.time) }}</div>
                    <!-- 三角形箭头 -->
                    <div class="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white"></div>
                  </div>
                </div>
              </div>

              <input
                type="range"
                ref="progressBarRef"
                :min="0"
                :max="duration || 100"
                :value="currentTime"
                @input="handleProgressChange"
                @click.stop
                class="progress-bar w-full"
              />
            </div>
            <div class="flex justify-between text-xs text-gray-300 mt-1">
              <span>{{ formatTime(currentTime) }}</span>
              <span>{{ formatTime(duration) }}</span>
            </div>
          </div>

          <!-- 音量控制 -->
          <div class="flex items-center gap-2 group">
            <button
              @click.stop="toggleMute"
              class="text-white hover:text-indigo-400 transition-colors"
              :title="isMuted ? '取消静音' : '静音'"
            >
              <span class="text-xl">{{ isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊' }}</span>
            </button>
            <input
              type="range"
              ref="volumeBarRef"
              min="0"
              max="1"
              step="0.01"
              :value="isMuted ? 0 : volume"
              @input="handleVolumeChange"
              @click.stop
              class="progress-bar w-24"
            />
          </div>

          <!-- 倍速控制 -->
          <div class="relative has-tooltip">
            <button
              @click.stop="toggleSpeedMenu"
              class="text-white hover:text-indigo-400 transition-colors px-3 py-1 bg-white bg-opacity-10 rounded hover:bg-opacity-20"
            >
              {{ playbackRate }}×
            </button>
            <div class="tooltip">播放速度</div>

            <div v-if="showSpeedMenu" class="absolute bottom-full right-0 mb-2 bg-white text-gray-800 rounded-lg shadow-lg overflow-hidden w-20 z-10">
              <button
                v-for="rate in playbackRates"
                :key="rate"
                @click.stop="setPlaybackRate(rate)"
                class="w-full text-left px-3 py-2 hover:bg-indigo-50 transition-colors text-sm"
                :class="{ 'bg-indigo-100 text-indigo-700': playbackRate === rate }"
              >
                {{ rate }}×
              </button>
            </div>
          </div>

          <!-- 画中画 -->
          <button
            @click.stop="togglePiP"
            class="text-white hover:text-indigo-400 transition-colors has-tooltip"
            :title="isInPiP ? '退出画中画' : '进入画中画'"
          >
            <span class="text-xl">🖼️</span>
            <div class="tooltip">画中画模式</div>
          </button>

          <!-- 全屏 -->
          <button
            @click.stop="toggleFullscreen"
            class="text-white hover:text-indigo-400 transition-colors has-tooltip"
            :title="isFullscreen ? '退出全屏' : '进入全屏'"
          >
            <span class="text-xl">{{ isFullscreen ? '⬜' : '⛶' }}</span>
            <div class="tooltip">全屏模式</div>
          </button>
        </div>
      </div>

      <!-- 键盘快捷键提示 -->
      <div class="mt-4 bg-white bg-opacity-10 backdrop-blur-sm rounded-lg p-4 text-white">
        <h3 class="font-semibold mb-2">⌨️ 键盘快捷键</h3>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          <div><kbd class="px-2 py-1 bg-white bg-opacity-20 rounded">空格</kbd> 播放/暂停</div>
          <div><kbd class="px-2 py-1 bg-white bg-opacity-20 rounded">←/→</kbd> ±10秒</div>
          <div><kbd class="px-2 py-1 bg-white bg-opacity-20 rounded">M</kbd> 静音</div>
          <div><kbd class="px-2 py-1 bg-white bg-opacity-20 rounded">N</kbd> 添加笔记</div>
        </div>
      </div>
    </div>

    <!-- 侧边栏：章节和笔记 -->
    <div class="lg:col-span-1 space-y-6">
      <!-- 章节列表 -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <h2 class="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>📚</span> 章节列表
        </h2>
        <div class="space-y-1 max-h-60 overflow-y-auto pr-2">
          <div
            v-for="(chapter, index) in chapters"
            :key="index"
            @click="jumpToChapter(chapter.time)"
            class="chapter-item"
            :class="{ 'active': isCurrentChapter(index) }"
          >
            <div class="font-medium text-gray-800">{{ chapter.title }}</div>
            <div class="text-xs text-gray-500">{{ formatTime(chapter.time) }}</div>
          </div>
        </div>
      </div>

      <!-- 笔记功能 -->
      <div class="bg-white rounded-xl shadow-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>📝</span> 笔记
          </h2>
          <button
            @click="showNoteModal = true"
            class="btn-primary text-sm"
          >
            + 添加笔记
          </button>
        </div>
        <div class="space-y-2 max-h-60 overflow-y-auto pr-2">
          <div v-if="notes.length === 0" class="text-center text-gray-500 py-4">
            暂无笔记，按 N 键添加
          </div>
          <div v-else>
            <div v-for="(note, index) in notes" :key="index" class="note-item">
              <div class="text-sm text-gray-600 mb-1">
                {{ formatTime(note.timestamp) }}
              </div>
              <div class="text-sm text-gray-800 mb-2">{{ note.content }}</div>
              <button
                @click="jumpToNote(note.timestamp)"
                class="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
              >
                跳转到此处
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加笔记模态框 -->
    <div v-if="showNoteModal" class="modal-backdrop" @click.self="showNoteModal = false">
      <div class="modal-content p-6">
        <h3 class="text-lg font-bold text-gray-800 mb-4">添加笔记</h3>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-2">
            当前时间：{{ formatTime(currentTime) }}
          </label>
          <textarea
            v-model="newNoteContent"
            placeholder="输入笔记内容..."
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none h-32"
            @keydown.esc="showNoteModal = false"
          ></textarea>
        </div>
        <div class="flex gap-3 justify-end">
          <button
            @click="showNoteModal = false"
            class="btn-secondary"
          >
            取消
          </button>
          <button
            @click="saveNote"
            class="btn-primary"
            :disabled="!newNoteContent.trim()"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'

const videoRef = ref(null)
const progressBarRef = ref(null)
const volumeBarRef = ref(null)

// 播放状态
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const volume = ref(1)
const isMuted = ref(false)
const playbackRate = ref(1)
const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2]

// UI 状态
const showControls = ref(true)
const isFullscreen = ref(false)
const showSpeedMenu = ref(false)
const isInPiP = ref(false)
const showNoteModal = ref(false)
const newNoteContent = ref('')

// 章节数据
const chapters = ref([
  { title: '开始', time: 0 },
  { title: '第一章：介绍', time: 60 },
  { title: '第二章：主要内容', time: 180 },
  { title: '第三章：深入探讨', time: 300 },
  { title: '总结', time: 420 }
])

// 笔记数据
const notes = ref([])

// 格式化时间
const formatTime = (seconds) => {
  if (isNaN(seconds)) return '00:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

// 检查是否为当前章节
const isCurrentChapter = (index) => {
  const chapter = chapters.value[index]
  const nextChapter = chapters.value[index + 1]
  return currentTime.value >= chapter.time &&
         (!nextChapter || currentTime.value < nextChapter.time)
}

// 播放/暂停
const togglePlay = () => {
  if (!videoRef.value) return
  if (isPlaying.value) {
    videoRef.value.pause()
  } else {
    videoRef.value.play()
  }
  isPlaying.value = !isPlaying.value
}

// 时间更新
const handleTimeUpdate = () => {
  if (!videoRef.value) return
  currentTime.value = videoRef.value.currentTime

  // 保存播放位置到 localStorage
  localStorage.setItem('videoPlayerPosition', currentTime.value.toString())
}

// 视频加载完成
const handleLoadedMetadata = () => {
  if (!videoRef.value) return
  duration.value = videoRef.value.duration

  // 恢复播放位置（3秒内）
  const savedPosition = parseFloat(localStorage.getItem('videoPlayerPosition') || '0')
  if (savedPosition > 0 && savedPosition < duration.value - 3) {
    videoRef.value.currentTime = savedPosition
    currentTime.value = savedPosition
  }
}

// 视频结束
const handleVideoEnded = () => {
  isPlaying.value = false
  localStorage.removeItem('videoPlayerPosition')
}

// 进度条改变
const handleProgressChange = (event) => {
  if (!videoRef.value) return
  const newTime = parseFloat(event.target.value)
  videoRef.value.currentTime = newTime
  currentTime.value = newTime
}

// 音量改变
const handleVolumeChange = (event) => {
  if (!videoRef.value) return
  const newVolume = parseFloat(event.target.value)
  videoRef.value.volume = newVolume
  volume.value = newVolume
  isMuted.value = newVolume === 0
}

// 静音切换
const toggleMute = () => {
  if (!videoRef.value) return
  videoRef.value.muted = !videoRef.value.muted
  isMuted.value = videoRef.value.muted
}

// 倍速菜单
const toggleSpeedMenu = () => {
  showSpeedMenu.value = !showSpeedMenu.value
}

// 设置倍速
const setPlaybackRate = (rate) => {
  if (!videoRef.value) return
  videoRef.value.playbackRate = rate
  playbackRate.value = rate
  showSpeedMenu.value = false
}

// 画中画
const togglePiP = async () => {
  if (!videoRef.value) return

  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture()
      isInPiP.value = false
    } else if (videoRef.value.requestPictureInPicture) {
      await videoRef.value.requestPictureInPicture()
      isInPiP.value = true
    }
  } catch (error) {
    console.error('画中画模式失败:', error)
  }
}

// 全屏
const toggleFullscreen = () => {
  const container = videoRef.value.parentElement
  if (!container) return

  if (!document.fullscreenElement) {
    container.requestFullscreen().then(() => {
      isFullscreen.value = true
    }).catch(err => {
      console.error('全屏失败:', err)
    })
  } else {
    document.exitFullscreen().then(() => {
      isFullscreen.value = false
    })
  }
}

// 跳转到章节
const jumpToChapter = (time) => {
  if (!videoRef.value) return
  videoRef.value.currentTime = time
  currentTime.value = time
  if (!isPlaying.value) {
    videoRef.value.play()
    isPlaying.value = true
  }
}

// 跳转到笔记时间
const jumpToNote = (timestamp) => {
  jumpToChapter(timestamp)
}

// 保存笔记
const saveNote = () => {
  if (!newNoteContent.value.trim()) return

  notes.value.push({
    timestamp: currentTime.value,
    content: newNoteContent.value.trim()
  })

  newNoteContent.value = ''
  showNoteModal.value = false

  // 保存笔记到 localStorage
  localStorage.setItem('videoPlayerNotes', JSON.stringify(notes.value))
}

// 键盘事件
const handleKeyDown = (event) => {
  // 避免在输入框中触发快捷键
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
    return
  }

  switch (event.key) {
    case ' ':
      event.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      event.preventDefault()
      if (videoRef.value) {
        videoRef.value.currentTime = Math.max(0, videoRef.value.currentTime - 10)
      }
      break
    case 'ArrowRight':
      event.preventDefault()
      if (videoRef.value) {
        videoRef.value.currentTime = Math.min(duration.value, videoRef.value.currentTime + 10)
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

// 生命周期
onMounted(() => {
  // 从 localStorage 加载笔记
  const savedNotes = localStorage.getItem('videoPlayerNotes')
  if (savedNotes) {
    try {
      notes.value = JSON.parse(savedNotes)
    } catch (e) {
      console.error('加载笔记失败:', e)
    }
  }

  // 监听键盘事件
  window.addEventListener('keydown', handleKeyDown)

  // 监听画中画状态变化
  document.addEventListener('enterpictureinpicture', () => {
    isInPiP.value = true
  })

  document.addEventListener('leavepictureinpicture', () => {
    isInPiP.value = false
  })

  // 监听全屏状态变化
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })

  // 点击其他地方关闭倍速菜单
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.relative.has-tooltip')) {
      showSpeedMenu.value = false
    }
  })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('enterpictureinpicture', () => {})
  document.removeEventListener('leavepictureinpicture', () => {})
  document.removeEventListener('fullscreenchange', () => {})
})
</script>