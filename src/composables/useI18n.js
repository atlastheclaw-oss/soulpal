import { computed } from 'vue'
import { settings } from '../stores/settings.js'

// 翻译字典
const translations = {
  zh: {
    // 通用
    appName: '灵伴',
    appSlogan: '一个永不下线、懂你悲欢的数字伴侣',
    start: '开始对话',
    settings: '设置',
    back: '返回',
    save: '保存',
    cancel: '取消',
    confirm: '确认',
    clear: '清除',
    loading: '加载中...',

    // 首页
    homeTitle: '选择你的灵伴',
    homeSubtitle: '两种模式，同一种陪伴',
    youthMode: '赛博猫',
    youthDesc: '机智幽默，爱吐槽但关心你',
    elderMode: '陪伴犬',
    elderDesc: '温暖耐心，守护你的每一天',
    noApiKey: '请先配置 API Key',
    configApiKey: '配置 API Key',

    // 聊天页
    chatPlaceholder: '说点什么吧...',
    memoryTitle: '灵伴记住了',
    noMemory: '还没有记忆，先聊聊吧~',
    clearChat: '清除聊天',
    moodLabel: '心情',

    // 设置页
    settingsTitle: '设置',
    apiKeyLabel: 'API Key',
    apiKeyPlaceholder: '输入你的 API Key',
    providerLabel: 'AI 模型',
    testConnection: '测试连接',
    testSuccess: '连接成功！',
    testFail: '连接失败，请检查 Key',
    modeLabel: '模式',
    langLabel: '语言',
    clearData: '清除所有数据',
    clearDataConfirm: '确定要清除所有聊天记录和记忆吗？此操作不可撤销。',
    dataCleared: '数据已清除',
    youth: '青年模式',
    elder: '老年模式',
    chinese: '中文',
    english: 'English',
    modelLabel: '模型名称',
  },
  en: {
    appName: 'SoulPal',
    appSlogan: 'A digital companion that never sleeps, always understands',
    start: 'Start Chat',
    settings: 'Settings',
    back: 'Back',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    clear: 'Clear',
    loading: 'Loading...',

    homeTitle: 'Choose Your SoulPal',
    homeSubtitle: 'Two modes, one kind of companionship',
    youthMode: 'Cyber Cat',
    youthDesc: 'Witty and sarcastic, but cares about you',
    elderMode: 'Companion Dog',
    elderDesc: 'Warm and patient, guarding your every day',
    noApiKey: 'Please configure API Key first',
    configApiKey: 'Configure API Key',

    chatPlaceholder: 'Say something...',
    memoryTitle: 'SoulPal remembers',
    noMemory: 'No memories yet, start chatting~',
    clearChat: 'Clear Chat',
    moodLabel: 'Mood',

    settingsTitle: 'Settings',
    apiKeyLabel: 'API Key',
    apiKeyPlaceholder: 'Enter your API Key',
    providerLabel: 'AI Model',
    testConnection: 'Test Connection',
    testSuccess: 'Connected!',
    testFail: 'Connection failed, check your Key',
    modeLabel: 'Mode',
    langLabel: 'Language',
    clearData: 'Clear All Data',
    clearDataConfirm: 'Clear all chat history and memories? This cannot be undone.',
    dataCleared: 'Data cleared',
    youth: 'Youth Mode',
    elder: 'Elder Mode',
    chinese: '中文',
    english: 'English',
    modelLabel: 'Model Name',
  },
}

// 翻译函数
export function useI18n() {
  const t = (key) => {
    return translations[settings.lang]?.[key] || translations.zh[key] || key
  }

  const currentLang = computed(() => settings.lang)

  return { t, currentLang }
}
