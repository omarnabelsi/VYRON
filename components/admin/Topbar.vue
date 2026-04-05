<template>
  <header class="admin-topbar">
    <div class="left">
      <button type="button" class="menu-btn" @click="emit('toggle-sidebar')" aria-label="Toggle navigation">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </button>

      <div>
        <p class="eyebrow">Control Panel</p>
        <h1 class="title">{{ pageTitle }}</h1>
      </div>
    </div>

    <div class="right">
      <NotificationBell :items="notifications" />

      <div class="profile-chip">
        <div class="avatar">{{ initials }}</div>
        <div class="meta">
          <p class="name">{{ displayName }}</p>
          <p class="role">{{ displayRole }}</p>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
const props = defineProps({
  notifications: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['toggle-sidebar'])
const route = useRoute()
const { profile } = useAuth()

const titleMap = {
  '/admin': 'Dashboard Overview',
  '/admin/games': 'Games Management',
  '/admin/users': 'User Management',
  '/admin/analytics': 'Analytics',
  '/admin/settings': 'Platform Settings'
}

const pageTitle = computed(() => titleMap[route.path] || 'Admin')
const displayName = computed(() => profile.value?.username || profile.value?.email || 'Admin')
const displayRole = computed(() => (profile.value?.role || 'user').toUpperCase())

const initials = computed(() => {
  const base = displayName.value || 'AD'
  return base.slice(0, 2).toUpperCase()
})
</script>

<style scoped>
.admin-topbar {
  height: 74px;
  border-bottom: 1px solid rgba(184, 194, 192, 0.28);
  background: rgba(240, 239, 230, 0.88);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 35;
}

.left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-btn {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  border: 1px solid rgba(19, 46, 51, 0.2);
  background: #f0efe6;
  color: #132e33;
  cursor: pointer;
  transition: background 0.2s ease;
}

.menu-btn:hover {
  background: #e9e7dd;
}

.eyebrow {
  font-size: 12px;
  color: #617170;
  line-height: 1;
}

.title {
  font-size: 20px;
  color: #132e33;
  font-weight: 700;
  line-height: 1.1;
}

.right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.profile-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px;
  border: 1px solid rgba(19, 46, 51, 0.18);
  border-radius: 12px;
  background: #f0efe6;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #132e33;
  color: #f0efe6;
  display: grid;
  place-items: center;
  font-size: 12px;
  font-weight: 700;
}

.meta {
  line-height: 1.15;
}

.name {
  font-size: 13px;
  font-weight: 600;
  color: #132e33;
}

.role {
  font-size: 11px;
  color: #617170;
}

@media (max-width: 768px) {
  .admin-topbar {
    height: auto;
    min-height: 68px;
    padding: 10px 14px;
  }

  .title {
    font-size: 16px;
  }

  .profile-chip .meta {
    display: none;
  }
}
</style>
