<template>
  <div
    class="msg-enter flex gap-2.5"
    :class="isUser ? 'flex-row-reverse' : 'flex-row'"
  >
    <!-- 头像 -->
    <div
      class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm"
      :class="isUser ? 'bg-violet-600' : 'bg-amber-500'"
    >
      {{ isUser ? '👤' : (settings.mode === 'youth' ? '🐱' : '🐶') }}
    </div>

    <!-- 消息内容 -->
    <div
      class="max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed"
      :class="bubbleClass"
    >
      <div v-if="!isUser && isStreaming && !content" class="flex gap-1 items-center py-1">
        <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0s"></span>
        <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.15s"></span>
        <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.3s"></span>
      </div>
      <div v-else class="whitespace-pre-wrap">
        {{ content }}
        <span v-if="isStreaming && isLast" class="typing-cursor ml-0.5">▊</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { settings } from '../stores/settings.js'

const props = defineProps({
  role: String,
  content: String,
  isStreaming: Boolean,
  isLast: Boolean,
})

const isUser = computed(() => props.role === 'user')

const bubbleClass = computed(() => {
  if (isUser.value) {
    return 'bg-violet-600 text-white rounded-tr-sm'
  }
  return settings.mode === 'youth'
    ? 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700'
    : 'bg-amber-50 text-gray-800 rounded-tl-sm border border-amber-200'
})
</script>
