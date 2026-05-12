import { reactive, computed } from 'vue'

// 情绪状态机
export const sentiment = reactive({
  mood: 0, // -10 到 +10
})

// 情绪关键词
const positiveWords = [
  '开心', '高兴', '快乐', '太好了', '哈哈', '嘿嘿', '棒', '赞', '爱', '喜欢',
  '感谢', '谢谢', '幸福', '美好', '期待', '兴奋', '成功', '通过', '升职', '加薪',
  'happy', 'great', 'love', 'awesome', 'nice', 'good', 'thanks', 'excited', 'amazing',
  '哈哈', '嘿嘿', '嘻嘻', '哇', '太棒了', '真好', '不错', '666', '绝了',
]

const negativeWords = [
  '难过', '伤心', '痛苦', '累', '烦', '焦虑', '害怕', '孤独', '无聊', '压力',
  '失眠', '睡不着', '头疼', '不舒服', '生病', '感冒', '发烧', '失望', '绝望', '崩溃',
  'sad', 'tired', 'stressed', 'anxious', 'lonely', 'bored', 'sick', 'pain', 'worried',
  '烦死了', '受不了', '不想', '不想活', '想哭', '好累', '太难了', '完蛋了', '糟糕',
]

// 根据文本更新情绪
export function updateMood(text) {
  if (!text) return

  const lower = text.toLowerCase()
  let delta = 0

  positiveWords.forEach(w => {
    if (lower.includes(w)) delta += 1
  })
  negativeWords.forEach(w => {
    if (lower.includes(w)) delta -= 1
  })

  // 限制范围
  sentiment.mood = Math.max(-10, Math.min(10, sentiment.mood + delta))
}

// 设置情绪（由 LLM 提取结果调用）
export function setMood(value) {
  sentiment.mood = Math.max(-10, Math.min(10, value))
}

// 计算情绪表情
export const moodEmoji = computed(() => {
  const m = sentiment.mood
  if (m >= 5) return '😍'  // 非常开心
  if (m >= 2) return '😊'  // 开心
  if (m >= -1) return '😐' // 中性
  if (m >= -4) return '😟' // 关切
  return '😢'              // 难过
})

// 情绪等级名称
export const moodLabel = computed(() => {
  const m = sentiment.mood
  if (m >= 5) return '非常开心'
  if (m >= 2) return '心情不错'
  if (m >= -1) return '平静'
  if (m >= -4) return '有点担心'
  return '很心疼你'
})

// 重置情绪
export function resetMood() {
  sentiment.mood = 0
}
