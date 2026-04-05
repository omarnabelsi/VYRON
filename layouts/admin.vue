<template>
  <div class="admin-layout">
    <AdminSidebar
      :collapsed="sidebarCollapsed"
      :mobile-open="mobileOpen"
      @toggle-collapse="toggleCollapse"
      @close-mobile="mobileOpen = false"
    />

    <Transition name="overlay-fade">
      <button v-if="mobileOpen" class="mobile-overlay" @click="mobileOpen = false" aria-label="Close menu"></button>
    </Transition>

    <div class="admin-main" :class="{ collapsed: sidebarCollapsed }">
      <AdminTopbar
        :notifications="notifications"
        @toggle-sidebar="toggleSidebar"
      />

      <main class="admin-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup>
const { initAuth } = useAuth()
const { initTheme } = useTheme()
const { notifications, refreshNotifications } = useAdmin()

const sidebarCollapsed = useState('admin-sidebar-collapsed', () => false)
const mobileOpen = ref(false)

const toggleCollapse = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value
}

const toggleSidebar = () => {
  if (window.innerWidth <= 1024) {
    mobileOpen.value = !mobileOpen.value
    return
  }

  toggleCollapse()
}

onMounted(async () => {
  initTheme()
  await initAuth()
  await refreshNotifications()
})
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  display: flex;
  background: linear-gradient(180deg, #f8f7f1 0%, #f0efe6 100%);
}

.admin-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  transition: margin-left 0.25s ease;
}

.admin-content {
  flex: 1;
  padding: 24px;
}

.mobile-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 46, 51, 0.45);
  border: none;
  z-index: 20;
}

.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.2s ease;
}

.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}

@media (max-width: 1024px) {
  .admin-content {
    padding: 16px;
  }
}
</style>
