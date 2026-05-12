// LLM 统一接口：适配 DeepSeek / OpenAI / Gemini
// DeepSeek 和 OpenAI 使用兼容的 OpenAI API 格式
// Gemini 使用原生 REST API

/**
 * 发送聊天消息（流式）
 * @param {string} provider - 'deepseek' | 'openai' | 'gemini'
 * @param {string} apiKey
 * @param {string} model
 * @param {string} systemPrompt
 * @param {Array} messages - [{role, content}]
 * @param {function} onChunk - 流式回调
 */
export async function sendMessage(provider, apiKey, model, systemPrompt, messages, onChunk) {
  if (provider === 'gemini') {
    return sendGemini(apiKey, model, systemPrompt, messages, onChunk)
  }
  return sendOpenAICompat(provider, apiKey, model, systemPrompt, messages, onChunk)
}

// OpenAI 兼容格式（DeepSeek + OpenAI）
async function sendOpenAICompat(provider, apiKey, model, systemPrompt, messages, onChunk) {
  const endpoints = {
    deepseek: 'https://api.deepseek.com/v1/chat/completions',
    openai: 'https://api.openai.com/v1/chat/completions',
  }

  const endpoint = endpoints[provider]
  if (!endpoint) throw new Error(`Unknown provider: ${provider}`)

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages,
    ],
    stream: true,
    temperature: 0.8,
    max_tokens: 1024,
  }

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  })

  if (!resp.ok) {
    const err = await resp.text()
    if (resp.status === 401) throw new Error('API Key 无效，请检查设置')
    if (resp.status === 429) throw new Error('请求太频繁，请稍后再试')
    throw new Error(`API 错误 (${resp.status}): ${err.slice(0, 100)}`)
  }

  // 读取 SSE 流
  const reader = resp.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data: ')) continue
      const data = trimmed.slice(6)
      if (data === '[DONE]') return

      try {
        const parsed = JSON.parse(data)
        const delta = parsed.choices?.[0]?.delta?.content
        if (delta) onChunk(delta)
      } catch {
        // 跳过解析失败的行
      }
    }
  }
}

// Gemini API
async function sendGemini(apiKey, model, systemPrompt, messages, onChunk) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse&key=${apiKey}`

  // Gemini 的消息格式不同
  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }))

  const body = {
    contents,
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature: 0.8,
      maxOutputTokens: 1024,
    },
  }

  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!resp.ok) {
    const err = await resp.text()
    if (resp.status === 400) throw new Error('API Key 无效或请求格式错误')
    if (resp.status === 429) throw new Error('请求太频繁，请稍后再试')
    throw new Error(`Gemini API 错误 (${resp.status}): ${err.slice(0, 100)}`)
  }

  // 读取 SSE 流
  const reader = resp.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data: ')) continue
      const data = trimmed.slice(6)

      try {
        const parsed = JSON.parse(data)
        const text = parsed.candidates?.[0]?.content?.parts?.[0]?.text
        if (text) onChunk(text)
      } catch {
        // 跳过
      }
    }
  }
}

/**
 * 从对话中提取记忆
 * 使用一次轻量 LLM 调用
 */
export async function extractMemoryFromChat(provider, apiKey, model, userMsg, assistantMsg) {
  const prompt = `从以下对话中提取用户的关键个人信息、偏好、重要事实或情绪状态。
只提取值得长期记住的信息，忽略闲聊。
以 JSON 数组格式输出，每个元素是一个字符串。如果没有值得记住的信息，输出空数组 []。

用户：${userMsg}
助手：${assistantMsg}

输出格式示例：["用户喜欢喝拿铁咖啡", "用户最近工作压力很大"]`

  try {
    let response = ''

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 256 },
        }),
      })
      if (!resp.ok) return []
      const data = await resp.json()
      response = data.candidates?.[0]?.content?.parts?.[0]?.text || ''
    } else {
      const endpoints = {
        deepseek: 'https://api.deepseek.com/v1/chat/completions',
        openai: 'https://api.openai.com/v1/chat/completions',
      }
      const resp = await fetch(endpoints[provider], {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3,
          max_tokens: 256,
        }),
      })
      if (!resp.ok) return []
      const data = await resp.json()
      response = data.choices?.[0]?.message?.content || ''
    }

    // 提取 JSON 数组
    const match = response.match(/\[[\s\S]*?\]/)
    if (!match) return []
    const parsed = JSON.parse(match[0])
    return Array.isArray(parsed) ? parsed.filter(x => typeof x === 'string') : []
  } catch {
    return []
  }
}

/**
 * 测试 API Key 连接
 */
export async function testConnection(provider, apiKey, model) {
  try {
    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: 'Hi' }] }],
          generationConfig: { maxOutputTokens: 5 },
        }),
      })
      return resp.ok
    } else {
      const endpoints = {
        deepseek: 'https://api.deepseek.com/v1/chat/completions',
        openai: 'https://api.openai.com/v1/chat/completions',
      }
      const resp = await fetch(endpoints[provider], {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 5,
        }),
      })
      return resp.ok
    }
  } catch {
    return false
  }
}
