# Mark-the-chapter-to-customize-the-video-player
# 🎬 可标记章节的自定义视频播放器

一个功能丰富的现代化视频播放器，支持章节标记、笔记记录、键盘快捷键等功能。

## 🛠️ 技术栈

- **Vue 3** - 使用 Composition API
- **Vite** - 快速开发构建工具
- **Tailwind CSS** - 现代化样式框架

## ✨ 核心功能

### 底部控制条
- ✅ 播放/暂停按钮
- ✅ 可点击跳转的进度条
- ✅ 当前时间/总时长显示
- ✅ 音量滑块控制
- ✅ 倍速调节（0.5× - 2×）
- ✅ 全屏模式切换

### 章节管理
- ✅ 章节列表展示
- ✅ 点击章节跳转对应时间点
- ✅ 当前播放章节自动高亮

### 笔记功能
- ✅ 播放时按 `N` 键快速添加笔记
- ✅ 笔记自动记录当前时间戳
- ✅ 笔记弹窗快速编辑
- ✅ 笔记列表展示

### 画中画模式
- ✅ 支持 PIP（Picture-in-Picture）模式
- ✅ 右下角一键切换
- ✅ 关闭画中画自动返回原界面

### 键盘快捷键
- ⌨️ `空格` - 播放/暂停
- ⌨️ `←` - 后退 10 秒
- ⌨️ `→` - 前进 10 秒
- ⌨️ `M` - 静音/取消静音
- ⌨️ `N` - 打开笔记添加弹窗

### 记忆播放
- ✅ 自动记录播放位置（每 5 秒保存一次）
- ✅ 下次打开自动续播
- ✅ 视频结束后不自动续播（保留 3 秒判断）

## 📦 项目结构

```
video-player-with-chapters/
├── src/
│   ├── components/
│   │   └── VideoPlayer.vue      # 视频播放器核心组件
│   ├── App.vue                  # 主应用组件
│   ├── main.js                  # 应用入口
│   └── style.css                # 全局样式
├── index.html                   # HTML 入口
├── vite.config.js              # Vite 配置
├── tailwind.config.js          # Tailwind CSS 配置
├── postcss.config.js           # PostCSS 配置
└── package.json                # 项目依赖
```

## 🚀 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:3000 即可查看效果。

### 构建生产版本

```bash
npm run build
```

### 预览生产构建

```bash
npm run preview
```

## 🎯 使用说明

### 自定义视频源

在 `src/App.vue` 中修改 `videoSrc` 变量：

```javascript
const videoSrc = 'your-video-url.mp4'
```

### 自定义章节

在 `src/App.vue` 中修改 `chapters` 数组：

```javascript
const chapters = [
  {
    id: 1,
    title: '章节标题',
    startTime: 0,      // 开始时间（秒）
    endTime: 30        // 结束时间（秒，可选）
  },
  // 添加更多章节...
]
```

## 🎨 界面特点

- 现代化深色主题设计
- 响应式布局，支持各种屏幕尺寸
- 流畅的动画过渡效果
- 悬停显示音量滑块
- 自动隐藏控制条（播放时 3 秒后隐藏）
- 清晰的视觉层次

## 📝 注意事项

1. 视频文件需要支持 CORS，否则可能无法播放
2. 画中画模式需要浏览器支持
3. 记忆播放使用 localStorage，清除浏览器数据会丢失记录
4. 快捷键在文本框中输入时会被禁用

## 🌐 浏览器兼容性

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

## 📄 License

MIT License
