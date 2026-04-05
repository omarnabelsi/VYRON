<template>
  <aside
    class="admin-sidebar"
    :class="{
      collapsed,
      'mobile-open': mobileOpen
    }"
  >
    <div class="sidebar-header">
      <NuxtLink to="/admin" class="brand" @click="emit('close-mobile')">
        <span class="brand-mark">V</span>
        <span v-if="!collapsed" class="brand-text">VYRON Admin</span>
      </NuxtLink>

      <button
        type="button"
        class="collapse-btn"
        @click="emit('toggle-collapse')"
        :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
    </div>

    <nav class="sidebar-nav" aria-label="Admin navigation">
      <NuxtLink
        v-for="link in links"
        :key="link.path"
        :to="link.path"
        class="nav-link"
        :class="{ active: isActive(link.path) }"
        @click="emit('close-mobile')"
      >
        <span class="nav-icon" v-html="link.icon" aria-hidden="true"></span>
        <span v-if="!collapsed" class="nav-label">{{ link.label }}</span>
      </NuxtLink>
    </nav>
  </aside>
</template>

<script setup>
const props = defineProps({
  collapsed: {
    type: Boolean,
    default: false
  },
  mobileOpen: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['toggle-collapse', 'close-mobile'])
const route = useRoute()

const links = [
  {
    label: 'Dashboard',
    path: '/admin',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h7v7H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 14h7v7H3z"/></svg>'
  },
  {
    label: 'Games',
    path: '/admin/games',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="8" width="18" height="11" rx="4"/><path d="M8 13H6m1-1v2m8-1h.01M18 12h.01"/></svg>'
  },
  {
    label: 'Users',
    path: '/admin/users',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/></svg>'
  },
  {
    label: 'Analytics',
    path: '/admin/analytics',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="6"/><rect x="12" y="7" width="3" height="9"/><rect x="17" y="5" width="3" height="11"/></svg>'
  },
  {
    label: 'Settings',
    path: '/admin/settings',
    icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 0 1 7.04 4.3l.06.06A1.65 1.65 0 0 0 8.92 4H9a1.65 1.65 0 0 0 1-1.51V2a2 2 0 0 1 4 0v.49A1.65 1.65 0 0 0 15 4h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c0 .67.39 1.28 1.01 1.55H21a2 2 0 0 1 0 4h-.59c-.62.27-1.01.88-1.01 1.55z"/></svg>'
  }
]

const isActive = (path) => {
  if (path === '/admin') {
    return route.path === '/admin'
  }

  return route.path.startsWith(path)
}
</script>

<style scoped>
.admin-sidebar {
  width: 248px;
  background: #132e33;
  border-right: 1px solid rgba(184, 194, 192, 0.2);
  color: #f0efe6;
  display: flex;
  flex-direction: column;
  padding: 18px 14px;
  transition: width 0.25s ease, transform 0.25s ease;
  position: relative;
  z-index: 40;
}

.admin-sidebar.collapsed {
  width: 82px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 24px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: inherit;
  min-width: 0;
}

.brand-mark {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: #e06d3a;
  color: #132e33;
  font-family: 'Sora', sans-serif;
  font-weight: 700;
}

.brand-text {
  font-family: 'Sora', sans-serif;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.collapse-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid rgba(184, 194, 192, 0.28);
  background: rgba(240, 239, 230, 0.06);
  color: #f0efe6;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: background 0.2s ease;
}

.collapse-btn:hover {
  background: rgba(240, 239, 230, 0.12);
}

.collapsed .collapse-btn svg {
  transform: rotate(180deg);
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.nav-link {
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  color: rgba(240, 239, 230, 0.86);
  transition: background 0.2s ease, color 0.2s ease;
}

.nav-link:hover {
  background: rgba(240, 239, 230, 0.08);
  color: #f0efe6;
}

.nav-link.active {
  background: rgba(224, 109, 58, 0.2);
  color: #f0efe6;
  border: 1px solid rgba(224, 109, 58, 0.45);
}

.nav-icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.nav-label {
  font-size: 14px;
  font-weight: 500;
}

.collapsed .nav-link {
  justify-content: center;
  padding: 0;
}

@media (max-width: 1024px) {
  .admin-sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    transform: translateX(-100%);
  }

  .admin-sidebar.mobile-open {
    transform: translateX(0);
  }

  .admin-sidebar.collapsed {
    width: 248px;
  }

  .admin-sidebar.collapsed .nav-link {
    justify-content: flex-start;
    padding: 0 12px;
  }

  .admin-sidebar.collapsed .nav-label,
  .admin-sidebar.collapsed .brand-text {
    display: block;
  }
}
</style>
