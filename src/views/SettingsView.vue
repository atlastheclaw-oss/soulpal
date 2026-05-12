<template>
  <div class="min-h-screen bg-gray-950 px-4 py-6">
    <div class="max-w-md mx-auto">
      <!-- 头部 -->
      <div class="flex items-center justify-between mb-6">
        <router-link to="/" class="text-gray-400 hover:text-white text-sm transition-colors">
          ← {{ t('back') }}
        </router-link>
        <h1 class="text-lg font-bold">⚙️ {{ t('settingsTitle') }}</h1>
        <div class="w-12"></div>
      </div>

      <!-- 设置项 -->
      <div class="space-y-5">

        <!-- 模式 -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <label class="text-sm font-medium text-gray-300 mb-3 block">{{ t('modeLabel') }}</label>
          <div class="flex gap-3">
            <button
              @click="settings.mode = 'youth'"
              class="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
              :class="settings.mode === 'youth' ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              🐱 {{ t('youth') }}
            </button>
            <button
              @click="settings.mode = 'elder'"
              class="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
              :class="settings.mode === 'elder' ? 'bg-amber-500 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              🐶 {{ t('elder') }}
            </button>
          </div>
        </div>

        <!-- 语言 -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <label class="text-sm font-medium text-gray-300 mb-3 block">{{ t('langLabel') }}</label>
          <div class="flex gap-3">
            <button
              @click="settings.lang = 'zh'"
              class="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
              :class="settings.lang === 'zh' ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              中文
            </button>
            <button
              @click="settings.lang = 'en'"
              class="flex-1 py-2.5 rounded-lg text-sm font-medium transition-all"
              :class="settings.lang === 'en' ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              English
            </button>
          </div>
        </div>

        <!-- AI Provider -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <label class="text-sm font-medium text-gray-300 mb-3 block">{{ t('providerLabel') }}</label>
          <div class="flex gap-2">
            <button
              v-for="p in providers"
              :key="p.id"
              @click="settings.provider = p.id"
              class="flex-1 py-2 rounded-lg text-xs font-medium transition-all"
              :class="settings.provider === p.id ? 'bg-violet-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'"
            >
              {{ p.name }}
            </button>
          </div>
        </div>

        <!-- 模型名称 -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <label class="text-sm font-medium text-gray-300 mb-2 block">{{ t('modelLabel') }}</label>
          <input
            v-model="settings.models[settings.provider]"
            class="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-violet-500 transition-colors"
          />
        </div>

        <!-- API Key -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <label class="text-sm font-medium text-gray-300 mb-2 block">{{ t('apiKeyLabel') }}</label>
          <div class="flex gap-2">
            <input
              v-model="settings.apiKey"
              :type="showKey ? 'text' : 'password'"
              :placeholder="t('apiKeyPlaceholder')"
              class="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-violet-500 transition-colors"
            />
            <button
              @click="showKey = !showKey"
              class="px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-sm text-gray-400 hover:text-white transition-colors"
            >
              {{ showKey ? '🙈' : '👁️' }}
            </button>
          </div>

          <!-- 测试连接 -->
          <button
            @click="testConn"
            :disabled="!settings.apiKey || testing"
            class="mt-3 w-full py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-40"
            :class="testResult === 'success'
              ? 'bg-green-600 text-white'
              : testResult === 'fail'
                ? 'bg-red-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'"
          >
            {{ testing ? '⏳ ...' : testResult === 'success' ? t('testSuccess') : testResult === 'fail' ? t('testFail') : t('testConnection') }}
          </button>
        </div>

        <!-- 清除数据 -->
        <div class="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <button
            @click="clearAll"
            class="w-full py-2.5 rounded-lg text-sm font-medium bg-red-900/40 text-red-400 hover:bg-red-900/60 border border-red-800/50 transition-all"
          >
            🗑️ {{ t('clearData') }}
          </button>
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { settings } from '../stores/settings.js'
import { clearChat } from '../stores/chat.js'
import { clearMemories } from '../stores/memory.js'
import { resetMood } from '../stores/sentiment.js'
import { testConnection } from '../services/llm.js'
import { useI18n } from '../composables/useI18n.js'

const { t } = useI18n()

const providers = [
  { id: 'deepseek', name: 'DeepSeek' },
  { id: 'openai', name: 'OpenAI' },
  { id: 'gemini', name: 'Gemini' },
]

const showKey = ref(false)
const testing = ref(false)
const testResult = ref(null) // null | 'success' | 'fail'

async function testConn() {
  testing.value = true
  testResult.value = null
  const ok = await testConnection(settings.provider, settings.apiKey, settings.models[settings.provider])
  testResult.value = ok ? 'success' : 'fail'
  testing.value = false
  setTimeout(() => { testResult.value = null }, 3000)
}

function clearAll() {
  if (confirm(t('clearDataConfirm'))) {
    clearChat()
    clearMemories()
    resetMood()
    alert(t('dataCleared'))
  }
}
</script>
