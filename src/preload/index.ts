import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  translate: (text: string) => ipcRenderer.invoke('translate', text),
  captureScreenshot: () => ipcRenderer.invoke('screenshot:capture'),
  recognizeOCR: (imageBase64: string) => ipcRenderer.invoke('ocr:recognize', imageBase64),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
})
