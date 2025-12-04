<template>
  <div class="bg-white rounded-lg shadow-2xl overflow-hidden">
    <!-- 视频容器 -->
    <div class="relative bg-black" ref="videoContainer">
      <video
        ref="videoElement"
        class="w-full"
        @timeupdate="handleTimeUpdate"
        @loadedmetadata="handleLoadedMetadata"
        @ended="handleVideoEnded"
      >
        <source src="https://media.w3.org/2010/05/sintel/trailer_hd.mp4" type="video/mp4">
        您的浏览器不支持视频播放。
      </video>



      <!-- 播放/暂停覆盖层 -->
      <div
        v-if="showPlayOverlay"
        class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 cursor-pointer"
        @click="togglePlay"
      >
        <div class="text-white text-8xl">
          {{ isPlaying ? '⏸️' : '▶️' }}
        </div>
      </div>

      <!-- 控制条 -->
      <div
        class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4 transition-opacity duration-300"
        :class="{ 'opacity-0': !showControls && isPlaying, 'opacity-100': showControls || !isPlaying }"
        @mouseenter="showControls = true"
        @mouseleave="showControls = false"
      >
        <!-- 进度条 -->
        <div class="mb-3">
          <div
            class="progress-bar relative"
            @click="handleProgressClick"
          >
            <div
              class="progress-filled"
              :style="{ width: `${progress}%` }"
            ></div>

            <!-- 章节标记点 -->
            <div
              v-for="chapter in chapters"
              :key="`marker-${chapter.id}`"
              class="absolute w-2 h-2 bg-red-500 rounded-full -top-0.5 cursor-pointer transition-all duration-200 hover:w-3 hover:h-3 hover:-top-1"
              :style="{ left: `${(chapter.time / duration) * 100}%` }"
              @click="seekTo(chapter.time)"
              :title="`${chapter.title} - ${formatTime(chapter.time)}`"
            ></div>

            <div
              class="absolute w-3 h-3 bg-white rounded-full -top-1"
              :style="{ left: `calc(${progress}% - 6px)` }"
              :class="{ 'opacity-0': showPlayOverlay }"
            ></div>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="flex items-center justify-between text-white">
          <!-- 左侧控制 -->
          <div class="flex items-center space-x-3">
            <!-- 播放/暂停 -->
            <button
              class="video-control p-2"
              @click="togglePlay"
              :title="isPlaying ? '暂停' : '播放'"
            >
              <span class="text-xl">{{ isPlaying ? '⏸️' : '▶️' }}</span>
            </button>

            <!-- 时间显示 -->
            <span class="text-sm font-mono">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>

            <!-- 音量控制 -->
            <div class="flex items-center space-x-2">
              <button
                class="video-control p-2"
                @click="toggleMute"
                :title="isMuted ? '取消静音' : '静音'"
              >
                <span class="text-xl">{{ isMuted || volume === 0 ? '🔇' : volume < 0.5 ? '🔉' : '🔊' }}</span>
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                v-model="volume"
                @input="handleVolumeChange"
                class="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
              >
            </div>
          </div>

          <!-- 右侧控制 -->
          <div class="flex items-center space-x-3">
            <!-- 倍速 -->
            <select
              v-model="playbackRate"
              @change="handlePlaybackRateChange"
              class="bg-gray-800 bg-opacity-50 border border-gray-600 rounded px-2 py-1 text-sm text-white cursor-pointer hover:bg-opacity-70 transition-all"
              :title="'倍速: ' + playbackRate + '×'"
            >
              <option value="0.5">0.5×</option>
              <option value="0.75">0.75×</option>
              <option value="1">1×</option>
              <option value="1.25">1.25×</option>
              <option value="1.5">1.5×</option>
              <option value="2">2×</option>
            </select>

            <!-- 画中画 -->
            <button
              class="video-control p-2"
              @click="togglePiP"
              :disabled="!supportsPiP"
              :title="'画中画'"
            >
              <span class="text-xl">🖼️</span>
            </button>

            <!-- 全屏 -->
            <button
              class="video-control p-2"
              @click="toggleFullscreen"
              :title="isFullscreen ? '退出全屏' : '全屏'"
            >
              <span class="text-xl">{{ isFullscreen ? '↘️' : '↗️' }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 侧边栏：章节列表和笔记 -->
    <div class="grid grid-cols-1 md:grid-cols-3">
      <!-- 章节列表 -->
      <div class="p-4 border-r border-gray-200 bg-gray-50">
        <h3 class="text-lg font-semibold text-gray-800 mb-3">章节列表</h3>
        <ul class="space-y-2">
          <li
            v-for="chapter in chapters"
            :key="chapter.id"
            class="p-2 rounded cursor-pointer transition-all duration-200"
            :class="{ 'bg-blue-100 text-blue-800': isCurrentChapter(chapter), 'hover:bg-gray-100': !isCurrentChapter(chapter) }"
            @click="seekTo(chapter.time)"
          >
            <div class="flex items-center justify-between">
              <span class="font-medium">{{ chapter.title }}</span>
              <span class="text-xs text-gray-500 font-mono">{{ formatTime(chapter.time) }}</span>
            </div>
          </li>
        </ul>
      </div>

      <!-- 笔记 -->
      <div class="p-4 md:col-span-2 bg-gray-50">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-lg font-semibold text-gray-800">笔记</h3>
          <button
            class="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition-colors"
            @click="showNoteModal = true"
            :title="'按 N 键添加笔记'"
          >
            + 添加笔记
          </button>
        </div>
        <div
          v-if="notes.length === 0"
          class="text-center text-gray-500 py-8"
        >
          <p>暂无笔记，点击上方按钮或按 N 键添加笔记</p>
        </div>
        <ul
          v-else
          class="space-y-3 max-h-96 overflow-y-auto"
        >
          <li
            v-for="note in notes"
            :key="note.id"
            class="p-3 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
          >
            <div class="flex items-start justify-between mb-2">
              <span class="text-xs text-blue-600 font-mono cursor-pointer hover:underline" @click="seekTo(note.time)">
                {{ formatTime(note.time) }}
              </span>
              <button
                class="text-red-500 hover:text-red-700 text-sm"
                @click="deleteNote(note.id)"
              >
                删除
              </button>
            </div>
            <p class="text-gray-700">{{ note.content }}</p>
          </li>
        </ul>
      </div>
    </div>

    <!-- 笔记模态框 -->
    <div
      v-if="showNoteModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
        <div class="p-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-800">添加笔记</h3>
          <p class="text-xs text-gray-500 font-mono mt-1">时间戳: {{ formatTime(currentTime) }}</p>
        </div>
        <div class="p-4">
          <textarea
            v-model="newNoteContent"
            placeholder="输入笔记内容..."
            class="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            rows="4"
            ref="noteTextarea"
          ></textarea>
        </div>
        <div class="p-4 border-t border-gray-200 flex justify-end space-x-2">
          <button
            class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded text-sm transition-colors"
            @click="showNoteModal = false; newNoteContent = ''"
          >
            取消
          </button>
          <button
            class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded text-sm transition-colors"
            @click="saveNote"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'

// 视频元素和容器引用
const videoElement = ref(null)
const videoContainer = ref(null)
const noteTextarea = ref(null)

// 播放状态
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)
const progress = computed(() => {
  if (duration.value === 0) return 0
  return (currentTime.value / duration.value) * 100
})

// 音量控制
const volume = ref(1)
const isMuted = ref(false)

// 倍速控制
const playbackRate = ref(1)

// 全屏状态
const isFullscreen = ref(false)

// 画中画
const supportsPiP = ref(false)
const isInPiP = ref(false)

// 控制条显示
const showControls = ref(true)
const showPlayOverlay = ref(false)

// 章节列表
const chapters = ref([
  { id: 1, title: '章节 1', time: 0 },
  { id: 2, title: '章节 2', time: 10 },
  { id: 3, title: '章节 3', time: 20 },
  { id: 4, title: '章节 4', time: 30 },
])

// 笔记
const notes = ref([])
const showNoteModal = ref(false)
const newNoteContent = ref('')

// 格式化时间
const formatTime = (seconds) => {
  if (isNaN(seconds)) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// 播放/暂停切换
const togglePlay = () => {
  if (isPlaying.value) {
    videoElement.value.pause()
  } else {
    videoElement.value.play()
  }
  isPlaying.value = !isPlaying.value
}

// 跳转
const seekTo = (time) => {
  videoElement.value.currentTime = time
}

// 处理进度条点击
const handleProgressClick = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()
  const pos = (e.clientX - rect.left) / rect.width
  seekTo(pos * duration.value)
}

// 音量控制
const handleVolumeChange = () => {
  videoElement.value.volume = volume.value
  isMuted.value = volume.value === 0
}

const toggleMute = () => {
  if (isMuted.value) {
    videoElement.value.volume = volume.value || 0.5
    isMuted.value = false
  } else {
    videoElement.value.volume = 0
    isMuted.value = true
  }
}

// 倍速控制
const handlePlaybackRateChange = () => {
  videoElement.value.playbackRate = playbackRate.value
}

// 全屏控制
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    videoContainer.value.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

// 画中画控制
const togglePiP = async () => {
  if (document.pictureInPictureElement) {
    await document.exitPictureInPicture()
  } else if (document.pictureInPictureEnabled) {
    await videoElement.value.requestPictureInPicture()
  }
}

// 检查当前章节
const isCurrentChapter = (chapter) => {
  const chapterIndex = chapters.value.findIndex(c => c.id === chapter.id)
  if (chapterIndex === chapters.value.length - 1) {
    return currentTime.value >= chapter.time
  }
  return currentTime.value >= chapter.time && currentTime.value < chapters.value[chapterIndex + 1].time
}

// 保存笔记
const saveNote = () => {
  if (newNoteContent.value.trim()) {
    notes.value.unshift({
      id: Date.now(),
      time: currentTime.value,
      content: newNoteContent.value.trim()
    })
    // 保存到 localStorage
    localStorage.setItem('videoNotes', JSON.stringify(notes.value))
    newNoteContent.value = ''
    showNoteModal.value = false
  }
}

// 删除笔记
const deleteNote = (id) => {
  notes.value = notes.value.filter(note => note.id !== id)
  localStorage.setItem('videoNotes', JSON.stringify(notes.value))
}

// 处理视频时间更新
const handleTimeUpdate = () => {
  currentTime.value = videoElement.value.currentTime
}

// 处理视频元数据加载
const handleLoadedMetadata = () => {
  duration.value = videoElement.value.duration

  // 检查是否有记忆播放位置
  const savedTime = localStorage.getItem('videoLastTime')
  if (savedTime) {
    const lastTime = parseFloat(savedTime)
    // 如果上次播放位置在视频时长的 3 秒内，则自动续播
    if (lastTime < duration.value - 3) {
      seekTo(lastTime)
    }
  }
}

// 处理视频结束
const handleVideoEnded = () => {
  isPlaying.value = false
  // 视频结束后清除记忆播放位置
  localStorage.removeItem('videoLastTime')
}

// 键盘快捷键
const handleKeyPress = (e) => {
  // 如果焦点在输入框中，则不处理快捷键
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
    return
  }

  switch (e.code) {
    case 'Space':
      e.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      e.preventDefault()
      seekTo(Math.max(0, currentTime.value - 10))
      break
    case 'ArrowRight':
      e.preventDefault()
      seekTo(Math.min(duration.value, currentTime.value + 10))
      break
    case 'KeyM':
      e.preventDefault()
      toggleMute()
      break
    case 'KeyN':
      e.preventDefault()
      showNoteModal.value = true
      // 延迟聚焦到文本框，确保模态框已渲染
      setTimeout(() => {
        if (noteTextarea.value) {
          noteTextarea.value.focus()
        }
      }, 100)
      break
  }
}

// 自动隐藏控制条
let hideControlsTimeout
const resetHideControlsTimeout = () => {
  if (hideControlsTimeout) {
    clearTimeout(hideControlsTimeout)
  }
  showControls.value = true
  if (isPlaying.value) {
    hideControlsTimeout = setTimeout(() => {
      showControls.value = false
    }, 3000)
  }
}

// 监听播放状态变化
watch(isPlaying, (newValue) => {
  if (newValue) {
    resetHideControlsTimeout()
  } else {
    showControls.value = true
    if (hideControlsTimeout) {
      clearTimeout(hideControlsTimeout)
    }
  }
})

// 监听鼠标移动，重置控制条隐藏计时器
const handleMouseMove = () => {
  resetHideControlsTimeout()
}

// 生命周期
onMounted(() => {
  // 检查画中画支持
  supportsPiP.value = 'pictureInPictureEnabled' in document

  // 加载保存的笔记
  const savedNotes = localStorage.getItem('videoNotes')
  if (savedNotes) {
    notes.value = JSON.parse(savedNotes)
  }

  // 事件监听
  videoContainer.value.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('keydown', handleKeyPress)

  // 全屏事件监听
  document.addEventListener('fullscreenchange', () => {
    isFullscreen.value = !!document.fullscreenElement
  })

  // 画中画事件监听
  if (supportsPiP.value) {
    videoElement.value.addEventListener('enterpictureinpicture', () => {
      isInPiP.value = true
    })

    videoElement.value.addEventListener('leavepictureinpicture', () => {
      isInPiP.value = false
    })
  }

  // 记忆播放位置 - 定时保存
  setInterval(() => {
    if (isPlaying.value && currentTime.value > 0) {
      localStorage.setItem('videoLastTime', currentTime.value.toString())
    }
  }, 5000) // 每 5 秒保存一次
})

onBeforeUnmount(() => {
  // 清除事件监听
  if (videoContainer.value) {
    videoContainer.value.removeEventListener('mousemove', handleMouseMove)
  }
  document.removeEventListener('keydown', handleKeyPress)

  // 清除计时器
  if (hideControlsTimeout) {
    clearTimeout(hideControlsTimeout)
  }
})
</script>
