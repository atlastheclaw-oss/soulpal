import { reactive, watch } from 'vue'
import { sendMessage as sendToLLM, extractMemoryFromChat } from '../services/llm.js'
import { settings, personas } from './settings.js'
import { addMemories, formatMemoriesForPrompt } from './memory.js'
import { updateMood } from './sentiment.js'

const STORAGE_KEY = 'soulpal_chat'

// 加载聊天记录
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

export const chatState = reactive({
  messages: load(),
  isLoading: false,
  isStreaming: false,
  streamText: '',
})

// 自动保存聊天记录
watch(() => chatState.messages, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

// 构建 system prompt
function buildSystemPrompt() {
  const persona = personas[settings.mode]?.[settings.lang] || personas.youth.zh
  return persona
}

// 发送消息
export async function sendMessage(userText) {
  if (!userText.trim() || chatState.isLoading) return
  if (!settings.apiKey) {
    chatState.messages.push({
      role: 'assistant',
      content: settings.lang === 'zh'
        ? '⚠️ 请先在设置中配置 API Key 才能开始对话哦~'
        : '⚠️ Please configure your API Key in settings first~',
    })
    return
  }

  // 添加用户消息
  chatState.messages.push({ role: 'user', content: userText })

  // 更新情绪
  updateMood(userText)

  // 检索相关记忆
  const memoryContext = formatMemoriesForPrompt(userText)

  // 构建完整 system prompt（含记忆）
  const systemPrompt = buildSystemPrompt() + memoryContext

  // 准备消息历史（取最近 20 条）
  const recentMessages = chatState.messages.slice(-20).map(m => ({
    role: m.role,
    content: m.content,
  }))

  chatState.isLoading = true
  chatState.isStreaming = true
  chatState.streamText = ''

  try {
    // 添加占位消息
    const placeholderIdx = chatState.messages.length
    chatState.messages.push({ role: 'assistant', content: '' })

    // 流式调用 LLM
    await sendToLLM(
      settings.provider,
      settings.apiKey,
      settings.models[settings.provider],
      systemPrompt,
      recentMessages,
      (chunk) => {
        chatState.streamText += chunk
        chatState.messages[placeholderIdx].content = chatState.streamText
      }
    )

    // 记忆提取（异步，不阻塞 UI）
    extractMemoryFromChat(
      settings.provider,
      settings.apiKey,
      settings.models[settings.provider],
      userText,
      chatState.streamText
    ).then(extracted => {
      if (extracted && extracted.length > 0) {
        addMemories(extracted)
      }
    }).catch(() => {
      // 记忆提取失败不影响对话
    })

  } catch (err) {
    chatState.messages.push({
      role: 'assistant',
      content: `❌ ${err.message}`,
    })
  } finally {
    chatState.isLoading = false
    chatState.isStreaming = false
    chatState.streamText = ''
  }
}

// 清除聊天记录
export function clearChat() {
  chatState.messages.splice(0, chatState.messages.length)
}
