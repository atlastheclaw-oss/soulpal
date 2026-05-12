<template>
  <div class="pet-avatar flex flex-col items-center">
    <!-- SVG 宠物 -->
    <div class="pet-breathe cursor-pointer" @click="$emit('pet')">
      <!-- 赛博猫 -->
      <svg v-if="mode === 'youth'" width="120" height="120" viewBox="0 0 120 120">
        <!-- 耳朵 -->
        <polygon points="25,45 35,15 50,40" :fill="earColor" stroke="#333" stroke-width="2"/>
        <polygon points="95,45 85,15 70,40" :fill="earColor" stroke="#333" stroke-width="2"/>
        <polygon points="30,42 38,22 48,40" fill="#ff9999"/>
        <polygon points="90,42 82,22 72,40" fill="#ff9999"/>
        <!-- 脸 -->
        <ellipse cx="60" cy="65" rx="38" ry="35" :fill="faceColor" stroke="#333" stroke-width="2"/>
        <!-- 眼睛 -->
        <g :transform="eyeTransform">
          <ellipse cx="43" cy="60" rx="6" :ry="eyeHeight" fill="#333"/>
          <ellipse cx="77" cy="60" rx="6" :ry="eyeHeight" fill="#333"/>
          <circle cx="45" cy="58" r="2" fill="white" opacity="0.8"/>
          <circle cx="79" cy="58" r="2" fill="white" opacity="0.8"/>
        </g>
        <!-- 嘴巴 -->
        <path :d="mouthPath" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
        <!-- 鼻子 -->
        <ellipse cx="60" cy="72" rx="4" ry="3" fill="#ff9999"/>
        <!-- 胡须 -->
        <line x1="20" y1="65" x2="38" y2="68" stroke="#666" stroke-width="1.5"/>
        <line x1="20" y1="72" x2="38" y2="72" stroke="#666" stroke-width="1.5"/>
        <line x1="82" y1="68" x2="100" y2="65" stroke="#666" stroke-width="1.5"/>
        <line x1="82" y1="72" x2="100" y2="72" stroke="#666" stroke-width="1.5"/>
        <!-- 赛博装饰 -->
        <circle cx="60" cy="48" r="3" fill="#00ff88" opacity="0.8">
          <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite"/>
        </circle>
      </svg>

      <!-- 陪伴犬 -->
      <svg v-else width="120" height="120" viewBox="0 0 120 120">
        <!-- 耳朵（下垂） -->
        <ellipse cx="28" cy="55" rx="15" ry="25" :fill="earColor" stroke="#333" stroke-width="2" transform="rotate(-15, 28, 55)"/>
        <ellipse cx="92" cy="55" rx="15" ry="25" :fill="earColor" stroke="#333" stroke-width="2" transform="rotate(15, 92, 55)"/>
        <!-- 脸 -->
        <ellipse cx="60" cy="65" rx="36" ry="34" :fill="faceColor" stroke="#333" stroke-width="2"/>
        <!-- 眼睛 -->
        <g>
          <ellipse cx="44" cy="60" rx="6" :ry="eyeHeight" fill="#333"/>
          <ellipse cx="76" cy="60" rx="6" :ry="eyeHeight" fill="#333"/>
          <circle cx="46" cy="58" r="2.5" fill="white" opacity="0.7"/>
          <circle cx="78" cy="58" r="2.5" fill="white" opacity="0.7"/>
        </g>
        <!-- 鼻子 -->
        <ellipse cx="60" cy="72" rx="6" ry="4" fill="#333"/>
        <!-- 嘴巴 -->
        <path :d="mouthPath" fill="none" stroke="#333" stroke-width="2" stroke-linecap="round"/>
        <!-- 舌头（开心时） -->
        <ellipse v-if="mood >= 2" cx="60" cy="84" rx="5" ry="7" fill="#ff6b6b" opacity="0.9"/>
      </svg>
    </div>

    <!-- 心情指示 -->
    <div class="mt-2 flex items-center gap-1.5">
      <span class="mood-pulse text-lg">{{ moodEmoji }}</span>
      <span class="text-xs text-gray-400">{{ moodLabel }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { settings } from '../stores/settings.js'
import { sentiment, moodEmoji, moodLabel } from '../stores/sentiment.js'

defineEmits(['pet'])

const mode = computed(() => settings.mode)
const mood = computed(() => sentiment.mood)

// 猫脸颜色（根据情绪变化）
const faceColor = computed(() => {
  const m = mood.value
  if (m >= 3) return '#ffe0b2'  // 暖黄
  if (m >= -2) return '#e0e0e0' // 中灰
  return '#b3cde0'              // 冷蓝
})

const earColor = computed(() => {
  const m = mood.value
  if (m >= 3) return '#ffcc80'
  if (m >= -2) return '#ccc'
  return '#9fb8d0'
})

// 眼睛高度（开心时眯眼）
const eyeHeight = computed(() => {
  const m = mood.value
  if (m >= 5) return 3    // 眯眼笑
  if (m >= 2) return 5    // 微笑
  if (m >= -3) return 6   // 正常
  return 4                // 担忧
})

// 嘴巴路径
const mouthPath = computed(() => {
  const m = mood.value
  if (m >= 3) return 'M 48,78 Q 60,90 72,78'   // 开心
  if (m >= -1) return 'M 48,80 L 72,80'         // 中性
  return 'M 48,84 Q 60,76 72,84'                // 难过
})

// 眼睛变换（开心时微闭）
const eyeTransform = computed(() => {
  if (mood.value >= 5) return 'translate(0, 2)'
  return ''
})
</script>
