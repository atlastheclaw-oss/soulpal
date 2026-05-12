<template>
  <div class="border-t bg-white/5 backdrop-blur p-3">
    <!-- 快捷短语 -->
    <div class="flex gap-2 overflow-x-auto pb-2 mb-2 scrollbar-none">
      <button
        v-for="phrase in phrases"
        :key="phrase"
        @click="$emit('send', phrase)"
        class="flex-shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all hover:scale-105 active:scale-95"
        :class="settings.mode === 'youth'
          ? 'border-violet-500/40 text-violet-300 hover:bg-violet-500/20'
          : 'border-amber-500/40 text-amber-700 hover:bg-amber-100'"
      >
        {{ phrase }}
      </button>
    </div>

    <!-- 输入框 -->
    <div class="flex gap-2">
      <input
        v-model="text"
        @keydown.enter.prevent="send"
        :placeholder="placeholder"
        class="flex-1 bg-gray-800/60 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-violet-500 transition-colors"
        :disabled="disabled"
      />
      <button
        @click="send"
        :disabled="!text.trim() || disabled"
        class="px-4 py-2.5 rounded-xl font-medium text-sm transition-all disabled:opacity-30"
        :class="settings.mode === 'youth'
          ? 'bg-violet-600 hover:bg-violet-500 text-white'
          : 'bg-amber-500 hover:bg-amber-400 text-white'"
      >
        {{ settings.lang === 'zh' ? '发送' : 'Send' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { settings, quickPhrases } from '../stores/settings.js'

const props = defineProps({
  disabled: Boolean,
  placeholder: String,
})

const emit = defineEmits(['send'])
const text = ref('')

const phrases = computed(() => quickPhrases[settings.mode]?.[settings.lang] || [])

function send() {
  if (!text.value.trim() || props.disabled) return
  emit('send', text.value.trim())
  text.value = ''
}
</script>
