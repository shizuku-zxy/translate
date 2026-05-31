import { create } from 'zustand'

export type TabType = 'text' | 'screenshot'

interface AppState {
  activeTab: TabType
  inputText: string
  translatedText: string
  isTranslating: boolean
  error: string
  screenshotBase64: string
  isCapturing: boolean
  ocrText: string
  isOCRing: boolean

  setActiveTab: (tab: TabType) => void
  setInputText: (text: string) => void
  setTranslatedText: (text: string) => void
  setIsTranslating: (v: boolean) => void
  setError: (err: string) => void
  setScreenshotBase64: (b64: string) => void
  setIsCapturing: (v: boolean) => void
  setOCRText: (text: string) => void
  setIsOCRing: (v: boolean) => void
  resetScreenshot: () => void
}

export const useStore = create<AppState>((set) => ({
  activeTab: 'text',
  inputText: '',
  translatedText: '',
  isTranslating: false,
  error: '',
  screenshotBase64: '',
  isCapturing: false,
  ocrText: '',
  isOCRing: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setInputText: (text) => set({ inputText: text, error: '' }),
  setTranslatedText: (text) => set({ translatedText: text }),
  setIsTranslating: (v) => set({ isTranslating: v }),
  setError: (err) => set({ error: err }),
  setScreenshotBase64: (b64) => set({ screenshotBase64: b64, error: '', translatedText: '', ocrText: '' }),
  setIsCapturing: (v) => set({ isCapturing: v }),
  setOCRText: (text) => set({ ocrText: text }),
  setIsOCRing: (v) => set({ isOCRing: v }),
  resetScreenshot: () => set({ screenshotBase64: '', ocrText: '', translatedText: '', error: '' }),
}))
