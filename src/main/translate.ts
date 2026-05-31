// MyMemory 免费翻译 API — 无需注册，无需 API Key
// 文档: https://mymemory.translated.net/doc/spec.php

export async function translateText(text: string): Promise<string> {
  if (!text.trim()) return ''

  const params = new URLSearchParams({
    q: text,
    langpair: 'en|zh-CN'  // 默认英译中，MyMemory 会自动检测源语言
  })

  const url = `https://api.mymemory.translated.net/get?${params}`

  const res = await fetch(url)
  if (!res.ok) throw new Error(`API 请求失败 (${res.status})`)

  const json = await res.json() as any
  if (json.responseStatus !== 200) {
    throw new Error(`翻译失败: ${json.responseDetails || '未知错误'}`)
  }

  return json.responseData.translatedText
}
