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

// 中英合并识别:纯中文/纯英文/中英混排均覆盖(tessdata 已同时内置 chi_sim + eng)
const OCR_LANGS = ['chi_sim', 'eng']

async function getWorker(langs: string[]): Promise<any> {
  const key = langs.join('+')
  if (workerCache && workerLang === key) {
    return workerCache
  }
  if (workerCache) {
    await workerCache.terminate()
  }
  workerCache = await Tesseract.createWorker(langs, 1, {
    langPath: tessdataPath
  })
  workerLang = key
  return workerCache
}

export async function recognizeText(imageBase64: string): Promise<OCRResult> {
  const buffer = Buffer.from(imageBase64, 'base64')

  const worker = await getWorker(OCR_LANGS)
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
