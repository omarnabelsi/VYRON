<template>
  <Teleport to="body">
    <Transition name="fade">
      <div v-if="show" class="modal-wrap" @click.self="emit('close')">
        <div class="modal-card" :class="size">
          <header class="modal-head">
            <div>
              <h3>{{ title }}</h3>
              <p v-if="description">{{ description }}</p>
            </div>
            <button type="button" class="close-btn" @click="emit('close')" aria-label="Close modal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </header>

          <div class="modal-body">
            <slot />
          </div>

          <footer class="modal-actions" v-if="!hideActions">
            <slot name="footer">
              <button type="button" class="btn btn-cancel" @click="emit('close')">{{ cancelText }}</button>
              <button type="button" class="btn btn-confirm" :disabled="loading" @click="emit('confirm')">
                {{ loading ? 'Saving...' : confirmText }}
              </button>
            </slot>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'md'
  },
  confirmText: {
    type: String,
    default: 'Save'
  },
  cancelText: {
    type: String,
    default: 'Cancel'
  },
  loading: {
    type: Boolean,
    default: false
  },
  hideActions: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close', 'confirm'])
</script>

<style scoped>
.modal-wrap {
  position: fixed;
  inset: 0;
  background: rgba(19, 46, 51, 0.55);
  display: grid;
  place-items: center;
  z-index: 120;
  padding: 16px;
}

.modal-card {
  width: min(560px, 100%);
  background: #f0efe6;
  border: 1px solid rgba(19, 46, 51, 0.2);
  border-radius: 16px;
  box-shadow: 0 20px 44px rgba(19, 46, 51, 0.24);
  overflow: hidden;
}

.modal-card.sm {
  width: min(420px, 100%);
}

.modal-card.lg {
  width: min(760px, 100%);
}

.modal-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 16px 12px;
  border-bottom: 1px solid rgba(19, 46, 51, 0.12);
}

.modal-head h3 {
  font-size: 18px;
  color: #132e33;
  margin-bottom: 2px;
}

.modal-head p {
  font-size: 13px;
  color: #617170;
}

.close-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(19, 46, 51, 0.22);
  background: transparent;
  color: #132e33;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.close-btn svg {
  width: 14px;
  height: 14px;
}

.modal-body {
  padding: 16px;
  max-height: min(70vh, 560px);
  overflow: auto;
}

.modal-actions {
  padding: 12px 16px 16px;
  border-top: 1px solid rgba(19, 46, 51, 0.12);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  min-height: 38px;
  border-radius: 10px;
  border: 1px solid transparent;
  padding: 0 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn-cancel {
  background: transparent;
  border-color: rgba(19, 46, 51, 0.24);
  color: #132e33;
}

.btn-confirm {
  background: #e06d3a;
  color: #f0efe6;
}

.btn-confirm:disabled {
  opacity: 0.75;
  cursor: not-allowed;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
