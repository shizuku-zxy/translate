import { createRequire } from 'node:module'
import { join } from 'path'
import { app } from 'electron'

// 动态 require，避免 Rollup 打包 tesseract.js
const req = createRequire(import.meta.url)
const Tesseract: typeof import('tesseract.js') = req('tesseract.js')

export interface OCRResult {
  text: string
  confidence: number
}

let workerCache: any = null
let workerLang = ''

// 打包后从 resources 目录读，开发时从项目目录读
const tessdataPath = app.isPackaged
  ? join(process.resourcesPath, 'tessdata')
  : join(__dirname, '../../tessdata')

async function getWorker(langs: string): Promise<any> {
  if (workerCache && workerLang === langs) {
    return workerCache
  }
  if (workerCache) {
    await workerCache.terminate()
  }
  workerCache = await Tesseract.createWorker(langs, 1, {
    langPath: tessdataPath
  })
  workerLang = langs
  return workerCache
}

export async function recognizeText(imageBase64: string): Promise<OCRResult> {
  const buffer = Buffer.from(imageBase64, 'base64')

  // chi_sim 模式下同时识别中文和英文字符
  const worker = await getWorker('chi_sim')
  const { data } = await worker.recognize(buffer)

  return {
    text: data.text.replace(/\s{2,}/g, '\n').trim(),
    confidence: data.confidence
  }
}

export async function destroyWorker(): Promise<void> {
  if (workerCache) {
    await workerCache.terminate()
    workerCache = null
    workerLang = ''
  }
}
