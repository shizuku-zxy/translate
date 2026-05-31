import { app, ipcMain } from 'electron'
import { createWindow } from './window'
import { translateText } from './translate'
import { captureRegion } from './screenshot'
import { recognizeText } from './ocr'

app.whenReady().then(() => {
  const win = createWindow()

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

app.on('window-all-closed', () => {})
