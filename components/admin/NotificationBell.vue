<template>
  <div class="notification-wrap" ref="rootRef">
    <button type="button" class="bell-btn" @click="toggleOpen" aria-label="Open notifications">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 01-3.46 0" />
      </svg>
      <span v-if="unreadCount > 0" class="badge">{{ unreadCount }}</span>
    </button>

    <Transition name="drop">
      <div v-if="open" class="dropdown">
        <header class="dropdown-header">
          <p>Notifications</p>
          <button type="button" @click="markAllSeen">Mark all read</button>
        </header>

        <ul v-if="localItems.length" class="dropdown-list">
          <li v-for="item in localItems" :key="item.id" :class="{ seen: item.read }">
            <p class="title">{{ item.title }}</p>
            <p class="message">{{ item.description }}</p>
          </li>
        </ul>

        <p v-else class="empty">No alerts yet.</p>
      </div>
    </Transition>
  </div>
</template>

<script setup>
const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

const rootRef = ref(null)
const open = ref(false)
const localItems = ref([])

watch(
  () => props.items,
  (items) => {
    localItems.value = (items || []).map((item) => ({ ...item }))
  },
  { immediate: true }
)

const unreadCount = computed(() => localItems.value.filter((item) => !item.read).length)

const toggleOpen = () => {
  open.value = !open.value
}

const markAllSeen = () => {
  localItems.value = localItems.value.map((item) => ({ ...item, read: true }))
}

const onClickOutside = (event) => {
  if (!rootRef.value) return
  if (rootRef.value.contains(event.target)) return
  open.value = false
}

onMounted(() => {
  window.addEventListener('click', onClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('click', onClickOutside)
})
</script>

<style scoped>
.notification-wrap {
  position: relative;
}

.bell-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid rgba(19, 46, 51, 0.2);
  background: #f0efe6;
  display: grid;
  place-items: center;
  color: #132e33;
  cursor: pointer;
  position: relative;
}

.bell-btn svg {
  width: 17px;
  height: 17px;
}

.badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: #e06d3a;
  color: #f0efe6;
  font-size: 10px;
  display: grid;
  place-items: center;
}

.dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 300px;
  background: #f0efe6;
  border: 1px solid rgba(19, 46, 51, 0.18);
  border-radius: 12px;
  box-shadow: 0 12px 26px rgba(19, 46, 51, 0.12);
  overflow: hidden;
}

.dropdown-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  border-bottom: 1px solid rgba(19, 46, 51, 0.1);
}

.dropdown-header p {
  font-size: 13px;
  font-weight: 700;
  color: #132e33;
}

.dropdown-header button {
  border: none;
  background: transparent;
  font-size: 12px;
  color: #e06d3a;
  cursor: pointer;
}

.dropdown-list {
  list-style: none;
  max-height: 280px;
  overflow-y: auto;
}

.dropdown-list li {
  padding: 12px;
  border-bottom: 1px solid rgba(19, 46, 51, 0.08);
  background: rgba(224, 109, 58, 0.08);
}

.dropdown-list li.seen {
  background: transparent;
}

.dropdown-list li:last-child {
  border-bottom: none;
}

.title {
  font-size: 13px;
  font-weight: 600;
  color: #132e33;
  margin-bottom: 2px;
}

.message {
  font-size: 12px;
  color: #617170;
}

.empty {
  padding: 18px 12px;
  color: #617170;
  font-size: 12px;
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 768px) {
  .dropdown {
    width: min(92vw, 300px);
    right: -44px;
  }
}
</style>
