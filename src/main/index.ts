import { app, ipcMain } from 'electron'
import { createWindow, showMainWindow } from './window'
import { createTray } from './tray'
import { translateText } from './translate'
import { captureRegion } from './screenshot'
import { recognizeText, destroyWorker } from './ocr'

// 单实例锁:重复启动时唤起已有窗口,避免堆积不可见的僵尸进程
const gotSingleInstanceLock = app.requestSingleInstanceLock()

if (!gotSingleInstanceLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    showMainWindow()
  })

  app.whenReady().then(() => {
    const win = createWindow()
    createTray()

    ipcMain.handle('translate', async (_event, text: string) => {
      try {
        const result = await translateText(text)
        return { success: true, data: result }
      } catch (err: any) {
        return { success: false, error: err.message || '翻译失败' }
      }
    })

    ipcMain.handle('screenshot:capture', async () => {
      try {
        const result = await captureRegion()
        return { success: true, data: result }
      } catch (err: any) {
        return { success: false, error: err.message || '截图失败' }
      }
    })

    ipcMain.handle('ocr:recognize', async (_event, imageBase64: string) => {
      try {
        const result = await recognizeText(imageBase64)
        return { success: true, data: result }
      } catch (err: any) {
        return { success: false, error: err.message || 'OCR识别失败' }
      }
    })

    ipcMain.handle('window:hide', () => win.hide())
    ipcMain.handle('window:minimize', () => win.minimize())
  })

  // 由托盘「退出」走正常关闭流程:setQuitting → app.quit → 窗口放行 → 全部关闭
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })

  // 退出时回收 OCR worker,避免进程残留
  app.on('will-quit', () => {
    destroyWorker().catch(() => {})
  })
}
