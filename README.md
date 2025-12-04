# 🎬 可标记章节的视频播放器

一个功能强大的 Vue 3 视频播放器，支持章节标记、自定义控制条、笔记功能等。

## ✨ 功能特性

### 🎮 自定义控制条
- **播放/暂停**：点击播放按钮或空格键控制播放
- **进度条**：可点击跳转，实时显示播放进度
- **时间显示**：当前时间和总时长
- **音量控制**：滑块调节音量，支持静音切换
- **倍速播放**：0.5× - 2× 多种倍速选择
- **全屏模式**：一键进入/退出全屏
- **画中画模式**：右下角按钮进入 PIP 模式

### 📚 章节列表
- 预定义章节，点击可跳转对应时间点
- 当前播放章节自动高亮显示
- 支持自定义章节配置

### 📝 笔记功能
- 播放时按 `N` 键快速添加笔记
- 笔记自动记录当前时间戳
- 点击笔记可跳转到对应播放位置
- 笔记数据保存在 localStorage 中

### ⌨️ 键盘快捷键
- `空格键`：播放/暂停
- `←/→` 箭头键：快退/快进 10 秒
- `M` 键：静音/取消静音
- `N` 键：打开笔记添加窗口

### 📌 记忆播放
- 自动记录上次播放位置到 localStorage
- 下次打开自动续播（3 秒内）

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

服务器将在 `http://localhost:32066` 启动

### 生产构建
```bash
npm run build
```

### 预览生产构建
```bash
npm run preview
```

### 运行测试
```bash
npm run test
```

## 🛠️ 技术栈

- **Vue 3** - 渐进式 JavaScript 框架
- **Composition API** - Vue 3 新的组合式 API
- **Vite** - 下一代前端构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **Playwright** - 端到端测试框架

## 📁 项目结构

```
video-chapter-player/
├─ build/                # 生产构建产物
├─ public/               # 静态资源
├─ src/                  # 源代码
│  ├─ components/        # Vue 组件
│  │  └─ VideoPlayer.vue # 视频播放器核心组件
│  ├─ App.vue            # 根组件
│  ├─ main.js            # 应用入口
│  └─ style.css          # 全局样式
├─ tests/                # 测试文件
│  └─ video-player.spec.js # Playwright 测试
├─ .gitignore           # Git 忽略文件
├─ package.json         # 项目配置
├─ vite.config.js       # Vite 配置
├─ tailwind.config.js   # Tailwind CSS 配置
├─ postcss.config.js    # PostCSS 配置
└─ README.md            # 项目说明
```

## 🎨 自定义配置

### 修改视频源
在 `src/components/VideoPlayer.vue` 中修改视频源：

```vue
<source 
  src="your-video-url.mp4" 
  type="video/mp4"
/>
```

### 自定义章节
在 `src/components/VideoPlayer.vue` 中修改章节数据：

```javascript
const chapters = ref([
  { title: '章节标题', time: 0 },
  // 更多章节...
])
```

## 📝 License

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！