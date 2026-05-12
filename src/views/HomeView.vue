<template>
  <div class="min-h-screen flex flex-col items-center justify-center px-4 py-12">
    <!-- Logo -->
    <div class="text-center mb-10">
      <div class="text-6xl mb-4">🐾</div>
      <h1 class="text-4xl md:text-5xl font-black bg-gradient-to-r from-violet-400 to-amber-400 bg-clip-text text-transparent">
        {{ t('appName') }}
      </h1>
      <p class="text-gray-400 mt-3 text-sm md:text-base">{{ t('appSlogan') }}</p>
    </div>

    <!-- 模式选择卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-lg w-full mb-8">
      <!-- 赛博猫 -->
      <button
        @click="selectMode('youth')"
        class="group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
        :class="settings.mode === 'youth'
          ? 'bg-violet-600/20 border-2 border-violet-500 shadow-lg shadow-violet-500/20'
          : 'bg-gray-800/60 border-2 border-gray-700 hover:border-violet-500/50'"
      >
        <div class="text-4xl mb-3">🐱</div>
        <h3 class="text-lg font-bold text-white mb-1">{{ t('youthMode') }}</h3>
        <p class="text-xs text-gray-400">{{ t('youthDesc') }}</p>
        <div v-if="settings.mode === 'youth'" class="absolute top-3 right-3 text-violet-400 text-sm">✓</div>
      </button>

      <!-- 陪伴犬 -->
      <button
        @click="selectMode('elder')"
        class="group relative overflow-hidden rounded-2xl p-6 text-left transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer"
        :class="settings.mode === 'elder'
          ? 'bg-amber-500/20 border-2 border-amber-400 shadow-lg shadow-amber-500/20'
          : 'bg-gray-800/60 border-2 border-gray-700 hover:border-amber-400/50'"
      >
        <div class="text-4xl mb-3">🐶</div>
        <h3 class="text-lg font-bold text-white mb-1">{{ t('elderMode') }}</h3>
        <p class="text-xs text-gray-400">{{ t('elderDesc') }}</p>
        <div v-if="settings.mode === 'elder'" class="absolute top-3 right-3 text-amber-400 text-sm">✓</div>
      </button>
    </div>

    <!-- API Key 提示 -->
    <div v-if="!settings.apiKey" class="mb-6 text-center">
      <p class="text-amber-400 text-sm mb-2">⚠️ {{ t('noApiKey') }}</p>
      <router-link
        to="/settings"
        class="text-violet-400 hover:text-violet-300 text-sm underline underline-offset-4"
      >
        {{ t('configApiKey') }} →
      </router-link>
    </div>

    <!-- 开始按钮 -->
    <router-link
      to="/chat"
      class="px-8 py-3 rounded-full font-bold text-white transition-all hover:scale-105 active:scale-95 shadow-lg"
      :class="settings.mode === 'youth'
        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-violet-500/30'
        : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-amber-500/30'"
    >
      {{ t('start') }} →
    </router-link>

    <!-- 设置入口 -->
    <router-link
      to="/settings"
      class="mt-6 text-gray-500 hover:text-gray-300 text-xs transition-colors"
    >
      ⚙️ {{ t('settings') }}
    </router-link>
  </div>
</template>

<script setup>
import { settings } from '../stores/settings.js'
import { useI18n } from '../composables/useI18n.js'

const { t } = useI18n()

function selectMode(mode) {
  settings.mode = mode
}
</script>
