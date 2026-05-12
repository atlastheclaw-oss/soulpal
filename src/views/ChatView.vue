<template>
  <div class="h-screen flex flex-col bg-gray-950">
    <!-- 顶栏 -->
    <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-900/80 backdrop-blur">
      <router-link to="/" class="text-gray-400 hover:text-white text-sm transition-colors">
        ← {{ t('back') }}
      </router-link>
      <div class="flex items-center gap-2">
        <span class="text-lg">{{ settings.mode === 'youth' ? '🐱' : '🐶' }}</span>
        <span class="font-bold text-sm">{{ settings.mode === 'youth' ? '灵灵' : '旺财' }}</span>
      </div>
      <div class="flex items-center gap-3">
        <button @click="showMemory = true" class="text-gray-400 hover:text-white text-sm transition-colors" title="Memory">
          🧠
        </button>
        <router-link to="/settings" class="text-gray-400 hover:text-white text-sm transition-colors">
          ⚙️
        </router-link>
      </div>
    </header>

    <!-- 宠物区域 -->
    <div class="flex justify-center py-4 bg-gradient-to-b from-gray-900/50 to-transparent">
      <PetAvatar @pet="onPetClick" />
    </div>

    <!-- 聊天消息 -->
    <div ref="chatContainer" class="flex-1 overflow-y-auto chat-scroll px-4 py-2 space-y-4">
      <!-- 欢迎消息 -->
      <div v-if="chatState.messages.length === 0" class="text-center text-gray-500 text-sm mt-8">
        <p class="text-2xl mb-2">{{ settings.mode === 'youth' ? '🐱' : '🐶' }}</p>
        <p>{{ welcomeText }}</p>
      </div>

      <!-- 消息列表 -->
      <ChatBubble
        v-for="(msg, i) in chatState.messages"
        :key="i"
        :role="msg.role"
        :content="msg.content"
        :is-streaming="chatState.isStreaming && i === chatState.messages.length - 1"
        :is-last="i === chatState.messages.length - 1"
      />
    </div>

    <!-- 输入区 -->
    <ChatInput
      :disabled="chatState.isLoading"
      :placeholder="t('chatPlaceholder')"
      @send="onSend"
    />

    <!-- 记忆面板 -->
    <MemoryPanel :open="showMemory" @close="showMemory = false" />
  </div>
</template>

<script setup>
import { ref, nextTick, watch, computed } from 'vue'
import { settings } from '../stores/settings.js'
import { chatState, sendMessage } from '../stores/chat.js'
import { useI18n } from '../composables/useI18n.js'
import PetAvatar from '../components/PetAvatar.vue'
import ChatBubble from '../components/ChatBubble.vue'
import ChatInput from '../components/ChatInput.vue'
import MemoryPanel from '../components/MemoryPanel.vue'

const { t } = useI18n()
const chatContainer = ref(null)
const showMemory = ref(false)

const welcomeText = computed(() => {
  if (settings.mode === 'youth') {
    return settings.lang === 'zh'
      ? '喵~ 我是灵灵，你的赛博猫。说点什么吧，我听着呢 🐱'
      : "Meow~ I'm LingLing, your cyber cat. Say something, I'm all ears 🐱"
  }
  return settings.lang === 'zh'
    ? '汪~ 我是旺财，你的陪伴犬。有什么想聊的吗？🐶'
    : "Woof~ I'm WangCai, your companion dog. Want to chat? 🐶"
})

// 自动滚动到底部
watch(() => chatState.messages.length, () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
})

watch(() => chatState.streamText, () => {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight
    }
  })
})

async function onSend(text) {
  await sendMessage(text)
}

function onPetClick() {
  // 摸宠物的反馈
  const greetings = settings.mode === 'youth'
    ? ['喵~ 😻', '咕噜咕噜~', '别摸我...才怪 🐱', '哼，才不是因为喜欢你']
    : ['汪汪！🐶', '摇尾巴~', '蹭蹭你~', '最喜欢你了！❤️']
  const msg = greetings[Math.floor(Math.random() * greetings.length)]
  chatState.messages.push({ role: 'assistant', content: msg })
}
</script>
