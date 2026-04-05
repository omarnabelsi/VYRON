<template>
  <Teleport to="body">
    <Transition name="toast">
      <div v-if="visible" class="toast" :class="type">
        <div class="toast-glow"></div>
        <div class="toast-progress" :style="{ animationDuration: duration + 'ms' }"></div>

        <div class="toast-icon">
          <svg v-if="type === 'success'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          <svg v-else-if="type === 'error'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="15" y1="9" x2="9" y2="15"/>
            <line x1="9" y1="9" x2="15" y2="15"/>
          </svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
        </div>

        <div class="toast-content">
          <span class="toast-title">{{ title }}</span>
          <span class="toast-message">{{ message }}</span>
        </div>

        <button class="toast-close" @click="closeToast">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const props = defineProps({
  message: String,
  type: {
    type: String,
    default: 'success'
  },
  duration: {
    type: Number,
    default: 4000
  }
})

const emit = defineEmits(['close'])
const visible = ref(false)
let timeout = null

const title = computed(() => {
  switch (props.type) {
    case 'success': return 'Success!'
    case 'error': return 'Error'
    case 'warning': return 'Warning'
    default: return 'Info'
  }
})

const closeToast = () => {
  visible.value = false
  clearTimeout(timeout)
  setTimeout(() => emit('close'), 300)
}

onMounted(() => {
  visible.value = true
  timeout = setTimeout(() => {
    visible.value = false
    setTimeout(() => emit('close'), 300)
  }, props.duration)
})

onUnmounted(() => {
  clearTimeout(timeout)
})
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: 32px;
  right: 32px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px 20px;
  min-width: 320px;
  max-width: 420px;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  z-index: 1000;
  overflow: hidden;
}

.toast-glow {
  position: absolute;
  top: 0;
  left: 0;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  filter: blur(40px);
  opacity: 0.3;
  pointer-events: none;
}

.toast.success .toast-glow {
  background: #22C55E;
}

.toast.error .toast-glow {
  background: #EF4444;
}

.toast.warning .toast-glow,
.toast.info .toast-glow {
  background: var(--accent);
}

.toast-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--accent);
  animation: progress-shrink linear forwards;
}

.toast.success .toast-progress {
  background: #22C55E;
}

.toast.error .toast-progress {
  background: #EF4444;
}

@keyframes progress-shrink {
  from { width: 100%; }
  to { width: 0%; }
}

.toast.success {
  border-color: rgba(34, 197, 94, 0.3);
}

.toast.error {
  border-color: rgba(239, 68, 68, 0.3);
}

.toast-icon {
  flex-shrink: 0;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toast.success .toast-icon {
  background: rgba(34, 197, 94, 0.15);
  color: #22C55E;
}

.toast.error .toast-icon {
  background: rgba(239, 68, 68, 0.15);
  color: #EF4444;
}

.toast.warning .toast-icon,
.toast.info .toast-icon {
  background: var(--gradient-subtle);
  color: var(--accent);
}

.toast-icon svg {
  width: 22px;
  height: 22px;
}

.toast-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-top: 2px;
}

.toast-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
}

.toast-message {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}

.toast-close {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  background: transparent;
  border: none;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toast-close:hover {
  background: rgba(255, 255, 255, 0.1);
}

.toast-close svg {
  width: 16px;
  height: 16px;
  color: var(--text-muted);
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(100px);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(100px) scale(0.9);
}

@media (max-width: 768px) {
  .toast {
    left: 16px;
    right: 16px;
    bottom: 16px;
    min-width: auto;
    max-width: none;
  }

  .toast-enter-from {
    transform: translateY(100px);
  }

  .toast-leave-to {
    transform: translateY(100px) scale(0.9);
  }
}
</style>
