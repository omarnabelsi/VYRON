<template>
  <button class="theme-toggle" @click="handleToggle" :class="{ active: isAnimating }">
    <div class="toggle-track">
      <div class="toggle-icons">
        <div class="icon moon" :class="{ active: isDark }">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
          </svg>
        </div>
        <div class="icon sun" :class="{ active: !isDark }">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3" stroke="currentColor" stroke-width="2"/>
            <line x1="12" y1="21" x2="12" y2="23" stroke="currentColor" stroke-width="2"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" stroke="currentColor" stroke-width="2"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" stroke="currentColor" stroke-width="2"/>
            <line x1="1" y1="12" x2="3" y2="12" stroke="currentColor" stroke-width="2"/>
            <line x1="21" y1="12" x2="23" y2="12" stroke="currentColor" stroke-width="2"/>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" stroke="currentColor" stroke-width="2"/>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" stroke="currentColor" stroke-width="2"/>
          </svg>
        </div>
      </div>
      <div class="toggle-thumb" :class="{ light: !isDark }">
        <div class="thumb-glow"></div>
      </div>
    </div>
  </button>
</template>

<script setup>
const { isDark, toggleTheme } = useTheme()
const isAnimating = ref(false)

const handleToggle = () => {
  isAnimating.value = true
  toggleTheme()
  setTimeout(() => {
    isAnimating.value = false
  }, 500)
}
</script>

<style scoped>
.theme-toggle {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 30px;
  transition: all 0.3s ease;
}

.theme-toggle:hover {
  background: rgba(255, 255, 255, 0.05);
}

.theme-toggle.active .toggle-thumb {
  animation: bounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.toggle-track {
  position: relative;
  width: 60px;
  height: 32px;
  background: var(--bg-tertiary);
  border-radius: 50px;
  padding: 4px;
  border: 1px solid var(--glass-border);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.toggle-icons {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 8px;
  pointer-events: none;
}

.icon {
  width: 16px;
  height: 16px;
  opacity: 0.3;
  transition: all 0.3s ease;
}

.icon.active {
  opacity: 1;
}

.icon svg {
  width: 100%;
  height: 100%;
}

.icon.moon {
  color: var(--accent);
}

.icon.sun {
  color: #FFC107;
}

.toggle-thumb {
  position: relative;
  width: 24px;
  height: 24px;
  background: var(--gradient);
  border-radius: 50%;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--shadow-glow);
}

.toggle-thumb.light {
  transform: translateX(28px);
  background: linear-gradient(135deg, #FFC107, #FFD54F);
  box-shadow: 0 0 20px rgba(255, 193, 7, 0.4);
}

.thumb-glow {
  position: absolute;
  inset: -4px;
  background: inherit;
  border-radius: 50%;
  filter: blur(8px);
  opacity: 0.5;
  z-index: -1;
}

@media (max-width: 768px) {
  .toggle-track {
    width: 52px;
    height: 28px;
  }

  .toggle-thumb {
    width: 20px;
    height: 20px;
  }

  .toggle-thumb.light {
    transform: translateX(24px);
  }
}
</style>
