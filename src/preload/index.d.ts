interface TranslateResponse {
  success: boolean
  data?: string
  error?: string
}

interface ScreenshotData {
  imageBase64: string
  bounds: { x: number; y: number; width: number; height: number }
}

interface ScreenshotResponse {
  success: boolean
  data?: ScreenshotData
  error?: string
}

interface OCRData {
  text: string
  confidence: number
}

interface OCRResponse {
  success: boolean
  data?: OCRData
  error?: string
}

interface ElectronAPI {
  translate(text: string): Promise<TranslateResponse>
  captureScreenshot(): Promise<ScreenshotResponse>
  recognizeOCR(imageBase64: string): Promise<OCRResponse>
  hideWindow(): Promise<void>
  minimizeWindow(): Promise<void>
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
