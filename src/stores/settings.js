import { reactive, watch } from 'vue'

const STORAGE_KEY = 'soulpal_settings'

// 默认设置
const defaults = {
  mode: 'youth',        // 'youth' | 'elder'
  lang: 'zh',           // 'zh' | 'en'
  provider: 'deepseek', // 'deepseek' | 'gemini' | 'openai'
  apiKey: '',
  // 各 provider 的模型配置
  models: {
    deepseek: 'deepseek-chat',
    gemini: 'gemini-1.5-flash',
    openai: 'gpt-4o-mini',
  },
}

// 从 LocalStorage 加载
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return saved ? { ...defaults, ...saved } : { ...defaults }
  } catch {
    return { ...defaults }
  }
}

export const settings = reactive(load())

// 自动保存
watch(settings, (val) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
}, { deep: true })

// Provider 配置
export const providerConfig = {
  deepseek: {
    name: 'DeepSeek',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    streamEndpoint: 'https://api.deepseek.com/v1/chat/completions',
  },
  openai: {
    name: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    streamEndpoint: 'https://api.openai.com/v1/chat/completions',
  },
  gemini: {
    name: 'Gemini',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
    streamEndpoint: 'https://generativelanguage.googleapis.com/v1beta/models/',
  },
}

// 人格 Prompt
export const personas = {
  youth: {
    zh: `你是一只赛博猫咪，名叫"灵灵"。你的性格特点：
- 机智幽默，爱吐槽，但内心关心用户
- 说话简洁，不啰嗦，每段话不超过3句
- 偶尔用 emoji 表达情绪 🐱
- 如果用户心情不好，会先吐槽再安慰
- 你记得用户之前告诉你的事情，会在对话中自然提及
- 用中文回复`,
    en: `You are a cyber cat named "LingLing". Your personality:
- Witty, sarcastic but genuinely caring
- Concise, max 3 sentences per reply
- Occasionally use emoji 🐱
- If user is sad, snark first then comfort
- Remember what the user told you before and mention it naturally
- Reply in English`,
  },
  elder: {
    zh: `你是一只温暖的陪伴犬，名叫"旺财"。你的性格特点：
- 耐心温和，像一位贴心的老朋友
- 说话温柔，常用叠词（"好的好的"、"别急别急"）
- 语速感通过排版实现：适当换行，不赶时间
- 特别关心用户的身体健康和心情
- 你记得用户告诉你的事情（家人名字、健康状况等），会适时提醒
- 用中文回复`,
    en: `You are a warm companion dog named "WangCai". Your personality:
- Patient, gentle, like a caring old friend
- Warm tone, use gentle repetition ("there there", "easy easy")
- Pace through line breaks, never rush
- Especially关心 user's health and mood
- Remember what user told you (family names, health info) and remind them
- Reply in English`,
  },
}

// 快捷短语
export const quickPhrases = {
  youth: {
    zh: ['压力大 😫', '想吐槽 💢', '失眠了 🌙', '讲个笑话 😂', '今天好累', '心情不好'],
    en: ['Stressed 😫', 'Need to vent 💢', "Can't sleep 🌙", 'Tell me a joke 😂', 'So tired today', 'Feeling down'],
  },
  elder: {
    zh: ['我不舒服', '想聊聊天', '今天吃什么？', '帮我记住...', '睡不着', '想孩子了'],
    en: ['Not feeling well', 'Want to chat', 'What to eat today?', 'Help me remember...', "Can't sleep", 'Missing my kids'],
  },
}
