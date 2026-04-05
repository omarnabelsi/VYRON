<template>
  <article class="stat-card">
    <div class="card-head">
      <p class="label">{{ label }}</p>
      <span class="icon" :class="tone">
        <slot name="icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="8" />
          </svg>
        </slot>
      </span>
    </div>

    <p class="value">{{ value }}</p>

    <p v-if="hint" class="hint" :class="tone">{{ hint }}</p>
  </article>
</template>

<script setup>
defineProps({
  label: {
    type: String,
    required: true
  },
  value: {
    type: [String, Number],
    required: true
  },
  hint: {
    type: String,
    default: ''
  },
  tone: {
    type: String,
    default: 'neutral'
  }
})
</script>

<style scoped>
.stat-card {
  background: #f0efe6;
  border: 1px solid rgba(19, 46, 51, 0.14);
  border-radius: 14px;
  padding: 18px;
  box-shadow: 0 8px 18px rgba(19, 46, 51, 0.06);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.label {
  font-size: 13px;
  font-weight: 500;
  color: #617170;
}

.icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(19, 46, 51, 0.08);
  color: #132e33;
}

.icon :deep(svg) {
  width: 16px;
  height: 16px;
}

.value {
  font-size: clamp(24px, 3vw, 30px);
  line-height: 1.1;
  font-weight: 700;
  color: #132e33;
}

.hint {
  margin-top: 8px;
  font-size: 12px;
  color: #617170;
}

.hint.success,
.icon.success {
  color: #1f8d64;
}

.hint.warning,
.icon.warning {
  color: #e06d3a;
}

.hint.neutral,
.icon.neutral {
  color: #3d5356;
}
</style>
