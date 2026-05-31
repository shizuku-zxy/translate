import { useStore, TabType } from './store'

export default function App() {
  const activeTab = useStore((s) => s.activeTab)
  const inputText = useStore((s) => s.inputText)
  const translatedText = useStore((s) => s.translatedText)
  const isTranslating = useStore((s) => s.isTranslating)
  const error = useStore((s) => s.error)
  const screenshotBase64 = useStore((s) => s.screenshotBase64)
  const isCapturing = useStore((s) => s.isCapturing)
  const ocrText = useStore((s) => s.ocrText)
  const isOCRing = useStore((s) => s.isOCRing)

  const setActiveTab = useStore((s) => s.setActiveTab)
  const setInputText = useStore((s) => s.setInputText)
  const setTranslatedText = useStore((s) => s.setTranslatedText)
  const setIsTranslating = useStore((s) => s.setIsTranslating)
  const setError = useStore((s) => s.setError)
  const setScreenshotBase64 = useStore((s) => s.setScreenshotBase64)
  const setIsCapturing = useStore((s) => s.setIsCapturing)
  const setOCRText = useStore((s) => s.setOCRText)
  const setIsOCRing = useStore((s) => s.setIsOCRing)
  const resetScreenshot = useStore((s) => s.resetScreenshot)

  // === 文本翻译 ===
  const handleTranslate = async () => {
    const text = inputText.trim()
    if (!text) return
    setIsTranslating(true)
    setError('')
    setTranslatedText('')
    const res = await window.electronAPI.translate(text)
    if (res.success && res.data) {
      setTranslatedText(res.data)
    } else {
      setError(res.error || '翻译失败')
    }
    setIsTranslating(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') handleTranslate()
  }

  // === 截图 → OCR ===
  const handleCapture = async () => {
    setIsCapturing(true)
    setError('')
    const res = await window.electronAPI.captureScreenshot()
    if (!res.success || !res.data) {
      setError(res.error || '截图失败')
      setIsCapturing(false)
      return
    }
    const b64 = res.data.imageBase64
    setScreenshotBase64(b64)
    setIsCapturing(false)

    // 截图完成后自动 OCR
    setIsOCRing(true)
    const ocrRes = await window.electronAPI.recognizeOCR(b64)
    if (ocrRes.success && ocrRes.data) {
      setOCRText(ocrRes.data.text)
    } else {
      setError(ocrRes.error || 'OCR识别失败')
    }
    setIsOCRing(false)
  }

  // === 截图翻译：翻译 OCR 文字 ===
  const handleScreenshotTranslate = async () => {
    const text = ocrText.trim()
    if (!text) return
    setIsTranslating(true)
    setError('')
    setTranslatedText('')
    const res = await window.electronAPI.translate(text)
    if (res.success && res.data) {
      setTranslatedText(res.data)
    } else {
      setError(res.error || '翻译失败')
    }
    setIsTranslating(false)
  }

  const tabs: { key: TabType; label: string }[] = [
    { key: 'text', label: '文本翻译' },
    { key: 'screenshot', label: '截图翻译' }
  ]

  return (
    <div className="app">
      <div className="titlebar" style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}>
        <span className="titlebar-text">快捷翻译</span>
        <div className="titlebar-actions" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <button className="titlebar-btn" onClick={() => window.electronAPI.minimizeWindow()}>—</button>
          <button className="titlebar-btn close" onClick={() => window.electronAPI.hideWindow()}>✕</button>
        </div>
      </div>

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t.key} className={`tab-btn ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="content">
        {activeTab === 'text' ? (
          <>
            <textarea className="input-area" value={inputText} onChange={(e) => setInputText(e.target.value)} onKeyDown={handleKeyDown} placeholder="在此粘贴或输入文本…&#10;Ctrl+Enter 翻译" rows={6} />
            <button className="translate-btn" onClick={handleTranslate} disabled={isTranslating || !inputText.trim()}>
              {isTranslating ? '翻译中...' : '翻译为中文'}
            </button>
          </>
        ) : (
          <>
            <button className="capture-btn" onClick={handleCapture} disabled={isCapturing || isOCRing}>
              {isCapturing ? '截图中...' : '框选区域截图'}
            </button>

            {screenshotBase64 && (
              <div className="screenshot-preview">
                <img src={`data:image/png;base64,${screenshotBase64}`} alt="截图预览" />
              </div>
            )}

            {isOCRing && <div className="ocr-loading">OCR 识别中...</div>}

            {ocrText && (
              <>
                <textarea
                  className="ocr-textarea"
                  value={ocrText}
                  onChange={(e) => setOCRText(e.target.value)}
                  placeholder="OCR识别结果（可编辑修正）"
                  rows={3}
                />
                <button className="translate-btn" onClick={handleScreenshotTranslate} disabled={isTranslating || !ocrText.trim()}>
                  {isTranslating ? '翻译中...' : '翻译为中文'}
                </button>
              </>
            )}

            {screenshotBase64 && !ocrText && !isOCRing && (
              <div className="ocr-retry">
                <span>未识别到文字</span>
                <button className="link-btn" onClick={async () => {
                  setIsOCRing(true)
                  const r = await window.electronAPI.recognizeOCR(screenshotBase64)
                  if (r.success && r.data) setOCRText(r.data.text)
                  else setError(r.error || '重试失败')
                  setIsOCRing(false)
                }}>重试</button>
                <button className="link-btn" onClick={resetScreenshot}>重新截图</button>
              </div>
            )}
          </>
        )}

        {error && <div className="error-msg">{error}</div>}

        {translatedText && (
          <div className="result-box">
            <div className="result-label">翻译结果</div>
            <div className="result-text">{translatedText}</div>
          </div>
        )}
      </div>
    </div>
  )
}
