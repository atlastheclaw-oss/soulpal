<template>
  <div
    class="fixed inset-y-0 right-0 w-72 bg-gray-900/95 backdrop-blur border-l border-gray-700 z-40 transform transition-transform duration-300"
    :class="open ? 'translate-x-0' : 'translate-x-full'"
  >
    <!-- 头部 -->
    <div class="flex items-center justify-between p-4 border-b border-gray-700">
      <h3 class="font-bold text-sm text-violet-300">🧠 {{ title }}</h3>
      <button @click="$emit('close')" class="text-gray-500 hover:text-white text-lg">&times;</button>
    </div>

    <!-- 记忆列表 -->
    <div class="p-4 overflow-y-auto" style="height: calc(100% - 56px)">
      <div v-if="memories.length === 0" class="text-center text-gray-500 text-sm mt-8">
        {{ emptyText }}
      </div>
      <div v-else class="space-y-2">
        <div
          v-for="m in memories"
          :key="m.id"
          class="bg-gray-800/60 rounded-lg p-3 text-xs text-gray-300 border border-gray-700/50"
        >
          <div class="flex items-start gap-2">
            <span class="text-violet-400 flex-shrink-0">•</span>
            <span>{{ m.content }}</span>
          </div>
          <div class="text-gray-600 text-[10px] mt-1.5 text-right">
            {{ formatDate(m.date) }}
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- 遮罩 -->
  <div
    v-if="open"
    class="fixed inset-0 bg-black/40 z-30"
    @click="$emit('close')"
  />
</template>

<script setup>
import { memories } from '../stores/memory.js'
import { useI18n } from '../composables/useI18n.js'

defineProps({
  open: Boolean,
})
defineEmits(['close'])

const { t } = useI18n()

const title = t('memoryTitle')
const emptyText = t('noMemory')

function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`
}
</script>
