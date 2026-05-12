import { reactive, watch } from 'vue'

const STORAGE_KEY = 'soulpal_memories'
const MAX_MEMORIES = 200

// 从 LocalStorage 加载记忆
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
  } catch {
    return []
  }
}

export const memories = reactive(load())

// 自动保存
watch(memories, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

// 添加记忆（去重、限数）
export function addMemory(content, type = 'fact') {
  if (!content || typeof content !== 'string') return
  const trimmed = content.trim()
  if (trimmed.length < 3) return

  // 简单去重：检查是否已有相同内容
  const exists = memories.some(m => m.content === trimmed)
  if (exists) return

  memories.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    type,
    content: trimmed,
    date: new Date().toISOString(),
  })

  // 超过上限时删除最旧的
  while (memories.length > MAX_MEMORIES) {
    memories.pop()
  }
}

// 批量添加记忆
export function addMemories(items) {
  if (!Array.isArray(items)) return
  items.forEach(item => {
    if (typeof item === 'string') addMemory(item)
    else if (item.content) addMemory(item.content, item.type)
  })
}

// 检索相关记忆（简单关键词匹配）
export function retrieveMemories(query, topK = 5) {
  if (!query || memories.length === 0) return []

  // 中文分词简单方案：按标点和空格拆分
  const keywords = query
    .replace(/[，。！？、；：""''（）\[\]【】,.!?;:'"()\s]+/g, ' ')
    .split(' ')
    .filter(w => w.length >= 2)

  if (keywords.length === 0) return memories.slice(0, topK)

  // 计算每个记忆的匹配分数
  const scored = memories.map(m => {
    let score = 0
    keywords.forEach(kw => {
      if (m.content.includes(kw)) score++
    })
    return { ...m, score }
  })

  return scored
    .filter(m => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
}

// 格式化记忆为 prompt 注入
export function formatMemoriesForPrompt(query) {
  const relevant = retrieveMemories(query)
  if (relevant.length === 0) return ''
  return '\n\n你记住的关于用户的事：\n' + relevant.map(m => `- ${m.content}`).join('\n')
}

// 清除所有记忆
export function clearMemories() {
  memories.splice(0, memories.length)
}
