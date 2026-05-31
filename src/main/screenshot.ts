import { BrowserWindow, desktopCapturer, screen, ipcMain } from 'electron'
import { getMainWindow } from './window'

export interface ScreenshotResult {
  imageBase64: string
  bounds: { x: number; y: number; width: number; height: number }
}

function createOverlay(): Promise<{ x: number; y: number; width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const { width, height } = screen.getPrimaryDisplay().size

    const overlay = new BrowserWindow({
      x: 0, y: 0,
      width, height,
      fullscreen: true,
      transparent: true,
      frame: false,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false
      }
    })

    overlay.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><style>
  * { margin:0; padding:0; }
  html, body { background: transparent !important; overflow: hidden; }
  canvas { display:block; cursor:crosshair; }
</style></head>
<body>
<canvas id="c"></canvas>
<script>
const { ipcRenderer } = require('electron')
const canvas = document.getElementById('c')
const ctx = canvas.getContext('2d')
canvas.width = ${width}
canvas.height = ${height}

let startX, startY, endX, endY
let dragging = false

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = 'rgba(0,0,0,0.15)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  if (dragging || (startX !== undefined && endX !== undefined)) {
    var x = Math.min(startX, endX)
    var y = Math.min(startY, endY)
    var w = Math.abs(endX - startX)
    var h = Math.abs(endY - startY)

    // 清除选区内的遮罩
    ctx.clearRect(x, y, w, h)

    // 蓝色边框
    ctx.strokeStyle = '#4a9eff'
    ctx.lineWidth = 2
    ctx.strokeRect(x, y, w, h)

    // 四角 L 形标记（朝内）
    var L = 16, T = 2
    ctx.fillStyle = '#4a9eff'
    // 左上：向右 + 向下
    ctx.fillRect(x, y, L, T);         ctx.fillRect(x, y, T, L)
    // 右上：向左 + 向下
    ctx.fillRect(x + w - L, y, L, T); ctx.fillRect(x + w - T, y, T, L)
    // 左下：向右 + 向上
    ctx.fillRect(x, y + h - T, L, T); ctx.fillRect(x, y + h - L, T, L)
    // 右下：向左 + 向上
    ctx.fillRect(x + w - L, y + h - T, L, T); ctx.fillRect(x + w - T, y + h - L, T, L)

    // 尺寸标签（居中显示在选框上方或下方）
    var label = w + ' x ' + h
    ctx.font = 'bold 13px Microsoft YaHei'
    var tw = ctx.measureText(label).width
    var lx = x + (w - tw) / 2
    var ly = y - 8 > 20 ? y - 8 : y + h + 18
    ctx.fillText(label, lx, ly)
  }
}

canvas.addEventListener('mousedown', function(e) {
  startX = e.clientX; startY = e.clientY
  endX = e.clientX; endY = e.clientY
  dragging = true
  draw()
})

canvas.addEventListener('mousemove', function(e) {
  if (!dragging) return
  endX = e.clientX; endY = e.clientY
  draw()
})

canvas.addEventListener('mouseup', function() {
  dragging = false
  var x = Math.min(startX, endX)
  var y = Math.min(startY, endY)
  var w = Math.abs(endX - startX)
  var h = Math.abs(endY - startY)
  if (w < 5 || h < 5) { draw(); return }
  ipcRenderer.send('overlay:selected', { x: x, y: y, width: w, height: h })
  window.close()
})

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') {
    ipcRenderer.send('overlay:cancelled')
    window.close()
  }
})

draw()
</script>
</body></html>
    `)}`)

    ipcMain.once('overlay:selected', (_e, bounds) => {
      resolve(bounds)
    })
    ipcMain.once('overlay:cancelled', () => {
      reject(new Error('用户取消截图'))
    })

    overlay.on('closed', () => {
      reject(new Error('用户取消截图'))
    })
  })
}

export async function captureRegion(): Promise<ScreenshotResult> {
  const win = getMainWindow()

  if (win) win.hide()

  try {
    const bounds = await createOverlay()

    const sources = await desktopCapturer.getSources({
      types: ['screen'],
      thumbnailSize: screen.getPrimaryDisplay().size
    })

    if (sources.length === 0) {
      throw new Error('未找到屏幕源')
    }

    const fullImage = sources[0].thumbnail
    const cropped = fullImage.crop(bounds)
    const imageBase64 = cropped.toPNG().toString('base64')

    return { imageBase64, bounds }
  } finally {
    if (win) win.show()
  }
}
