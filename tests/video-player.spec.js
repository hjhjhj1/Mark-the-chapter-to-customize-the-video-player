import { test, expect } from '@playwright/test'

test('页面加载测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查页面标题
  await expect(page).toHaveTitle('可标记章节的视频播放器')

  // 检查主标题
  await expect(page.locator('h1')).toContainText('可标记章节的视频播放器')

  // 检查视频元素存在
  const video = page.locator('video')
  await expect(video).toBeVisible()

  // 检查控制条存在
  const controls = page.locator('.playback-controls')
  await expect(controls).toBeVisible()
})

test('播放控制测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查播放按钮存在
  const playButton = page.locator('.playback-controls button').first()
  await expect(playButton).toBeVisible()

  // 检查进度条存在
  const progressBar = page.locator('.progress-bar').first()
  await expect(progressBar).toBeVisible()

  // 检查时间显示容器存在
  const timeDisplayContainer = page.locator('.flex.justify-between.text-xs.text-gray-300')
  await expect(timeDisplayContainer).toBeVisible()
})

test('音量控制测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查音量按钮存在
  const volumeButton = page.locator('.playback-controls button').nth(1)
  await expect(volumeButton).toBeVisible()

  // 检查音量滑块存在
  const volumeSlider = page.locator('.progress-bar').nth(1)
  await expect(volumeSlider).toBeVisible()
})

test('倍速控制测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查倍速按钮存在
  const speedButton = page.locator('.playback-controls button').nth(2)
  await expect(speedButton).toBeVisible()

  // 点击倍速按钮打开菜单
  await speedButton.click()

  // 检查倍速选项存在
  const speedOptions = page.locator('.absolute.bottom-full.right-0 button')
  await expect(speedOptions).toHaveCount(6)
})

test('画中画和全屏测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查画中画按钮存在
  const pipButton = page.locator('.playback-controls button').nth(3)
  await expect(pipButton).toBeVisible()

  // 检查全屏按钮存在
  const fullscreenButton = page.locator('.playback-controls button').nth(4)
  await expect(fullscreenButton).toBeVisible()
})

test('章节列表测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查章节列表标题
  const chapterTitle = page.locator('h2:has-text("📚 章节列表")')
  await expect(chapterTitle).toBeVisible()

  // 检查章节项数量
  const chapterItems = page.locator('.chapter-item')
  await expect(chapterItems).toHaveCount(5)

  // 检查第一个章节标题
  await expect(chapterItems.first()).toContainText('开始')
})

test('笔记功能测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查笔记标题
  const noteTitle = page.locator('h2:has-text("📝 笔记")')
  await expect(noteTitle).toBeVisible()

  // 检查添加笔记按钮（使用更可靠的定位）
  const addNoteButton = page.locator('.bg-white.rounded-xl.shadow-lg:nth-child(2) button')
  await expect(addNoteButton).toBeVisible()

  // 点击添加笔记按钮
  await addNoteButton.click()

  // 检查模态框存在
  const modal = page.locator('.modal-backdrop')
  await expect(modal).toBeVisible()

  // 检查笔记输入框
  const noteInput = page.locator('.modal-content textarea')
  await expect(noteInput).toBeVisible()

  // 检查保存按钮
  const saveButton = page.locator('.modal-content button:has-text("保存")')
  await expect(saveButton).toBeVisible()

  // 检查取消按钮
  const cancelButton = page.locator('.modal-content button:has-text("取消")')
  await expect(cancelButton).toBeVisible()

  // 关闭模态框
  await cancelButton.click()
  await expect(modal).not.toBeVisible()
})

test('键盘快捷键提示测试', async ({ page }) => {
  await page.goto('http://localhost:32066')

  // 检查快捷键提示区域
  const shortcutArea = page.locator('.mt-4.bg-white.bg-opacity-10')
  await expect(shortcutArea).toBeVisible()

  // 检查快捷键标题
  await expect(shortcutArea.locator('h3')).toContainText('⌨️ 键盘快捷键')
})