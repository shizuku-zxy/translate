import { app, Menu, Tray, nativeImage } from 'electron'
import { join } from 'path'
import { setQuitting, showMainWindow, toggleMainWindow } from './window'

let tray: Tray | null = null

/**
 * 系统托盘常驻:
 * - 窗口 ✕ 后隐藏,可从托盘「显示主窗口」找回
 * - 托盘「退出」走正常退出流程(app.quit → 窗口放行关闭)
 */
export function createTray(): void {
  if (tray) return

  const icon = nativeImage.createFromPath(join(__dirname, '../../resources/icon.png'))
  const trayIcon = icon.isEmpty() ? icon : icon.resize({ width: 16, height: 16 })

  tray = new Tray(trayIcon)
  tray.setToolTip('快捷翻译')
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: '显示主窗口', click: () => showMainWindow() },
      { type: 'separator' },
      {
        label: '退出',
        click: () => {
          setQuitting()
          app.quit()
        }
      }
    ])
  )
  tray.on('double-click', () => toggleMainWindow())
}
