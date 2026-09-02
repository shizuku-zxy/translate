// MyMemory 免费翻译 API — 无需注册，无需 API Key
// 文档: https://mymemory.translated.net/doc/spec.php
// 免费限制:单次请求约 500 字节;匿名每日额度很低(超额返回占位警告)

const API_TIMEOUT_MS = 15000
const MAX_REQUEST_BYTES = 500
// 配额超限时 MyMemory 在 responseDetails 或译文里返回的占位警告
const QUOTA_MARKERS = [/mymemory warning/i, /all available free translations/i]

function isQuotaMessage(msg: string): boolean {
  return QUOTA_MARKERS.some((m) => m.test(msg))
}

export async function translateText(text: string): Promise<string> {
  const trimmed = text.trim()
  if (!trimmed) return ''

  const byteLength = Buffer.byteLength(trimmed, 'utf8')
  if (byteLength > MAX_REQUEST_BYTES) {
    throw new Error(
      `输入约 ${byteLength} 字节,超出 MyMemory 免费接口单次 500 字节上限,请分小段翻译(约 160 个汉字 / 500 个英文字符)`
    )
  }

  const params = new URLSearchParams({
    q: trimmed,
    langpair: 'en|zh-CN' // 英译中;MyMemory 不自动检测源语言,非英文输入请勿选此项
  })
  const url = `https://api.mymemory.translated.net/get?${params}`

  let res: Response
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(API_TIMEOUT_MS) })
  } catch (err: any) {
    if (err?.name === 'TimeoutError' || err?.name === 'AbortError') {
      throw new Error('请求超时(15 秒),请检查网络后重试')
    }
    throw new Error('无法连接翻译服务,请检查网络')
  }

  if (!res.ok) {
    if (res.status === 403 || res.status === 429) {
      throw new Error('翻译服务繁忙或免费额度已用完(MyMemory 每日限额),请稍后再试')
    }
    throw new Error(`翻译服务请求失败 (HTTP ${res.status})`)
  }

  let json: any
  try {
    json = await res.json()
  } catch {
    throw new Error('翻译服务返回了无法解析的内容,请稍后重试')
  }

  const detail = String(json?.responseDetails || '')
  if (json?.responseStatus !== 200) {
    if (isQuotaMessage(detail)) {
      throw new Error('免费翻译额度已用完(MyMemory 每日限额),请明天再试或更换翻译引擎')
    }
    throw new Error(`翻译失败: ${detail || '未知错误'}`)
  }

  const translated = String(json?.responseData?.translatedText || '').trim()
  // 超额时 MyMemory 可能仍返回 200,但译文是占位警告 → 不能当成功结果展示
  if (isQuotaMessage(translated)) {
    throw new Error('免费翻译额度已用完(MyMemory 每日限额),本次返回占位提示,请明天再试')
  }
  if (!translated) {
    throw new Error('翻译结果为空;当前按「英→中」请求,请确认输入的是英文内容')
  }

  return translated
}
