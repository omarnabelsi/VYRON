<template>
  <nav class="navbar" :class="{ scrolled: isScrolled }">
    <div class="nav-blur"></div>
    <div class="container nav-container">
      <NuxtLink to="/" class="logo">
        <span class="logo-icon">V</span>
        <div class="logo-copy">
          <strong>VYRON</strong>
          <span>Startup Gaming Platform</span>
        </div>
      </NuxtLink>

      <div class="nav-links">
        <NuxtLink to="/" class="nav-link" :class="{ active: isActive('/') }">Home</NuxtLink>
        <NuxtLink to="/store" class="nav-link" :class="{ active: isStoreRoute }">Store</NuxtLink>
        <NuxtLink to="/library" class="nav-link" :class="{ active: isActive('/library') }">
          Library
          <span v-if="libraryCount > 0" class="badge">{{ libraryCount }}</span>
        </NuxtLink>
        <NuxtLink
          v-if="isLoggedIn && isAdmin"
          to="/admin"
          class="nav-link admin-link"
          :class="{ active: isActive('/admin') || route.path.startsWith('/admin/') }"
        >
          Admin Panel
        </NuxtLink>
      </div>

      <div class="nav-actions">
        <ThemeToggle />

        <template v-if="isLoggedIn">
          <NuxtLink to="/profile" class="profile-link">
            <span class="avatar">{{ userInitials }}</span>
            <span>{{ displayName }}</span>
          </NuxtLink>
          <button class="btn btn-secondary nav-btn" @click="handleLogout">Logout</button>
        </template>

        <template v-else>
          <NuxtLink to="/login" class="nav-link action">Sign In</NuxtLink>
          <NuxtLink to="/signup" class="btn btn-primary nav-btn">Get Started</NuxtLink>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
const route = useRoute()
const router = useRouter()

const { libraryCount } = useLibrary()
const { user, profile, isLoggedIn, isAdmin, logout } = useAuth()

const isScrolled = ref(false)

const isActive = (path) => route.path === path
const isStoreRoute = computed(() => route.path.startsWith('/store') || route.path.startsWith('/game'))

const displayName = computed(() => profile.value?.username || user.value?.user_metadata?.username || 'Player')
const userInitials = computed(() => displayName.value.slice(0, 2).toUpperCase())

const handleLogout = async () => {
  await logout()
  router.push('/')
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 24
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style scoped>
.navbar {
  position: fixed;
  inset: 0 0 auto;
  z-index: 110;
  padding: 16px 0;
  transition: padding 0.35s ease;
}

.navbar.scrolled {
  padding: 10px 0;
}

.nav-blur {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  border-bottom: 1px solid transparent;
  backdrop-filter: blur(0px);
  -webkit-backdrop-filter: blur(0px);
  background: transparent;
  transition: all 0.35s ease;
}

.navbar.scrolled .nav-blur {
  border-bottom-color: var(--glass-border);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  background: color-mix(in srgb, var(--bg-primary) 74%, transparent);
}

.nav-container {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--gradient);
  color: #fff;
  display: grid;
  place-items: center;
  font-family: 'Sora', sans-serif;
  box-shadow: var(--shadow-glow);
}

.logo-copy {
  display: flex;
  flex-direction: column;
  line-height: 1;
}

.logo-copy strong {
  font-family: 'Sora', sans-serif;
  letter-spacing: 0.04em;
}

.logo-copy span {
  color: var(--text-muted);
  font-size: 11px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  border: 1px solid var(--glass-border);
  border-radius: 14px;
  background: color-mix(in srgb, var(--bg-secondary) 82%, transparent);
  padding: 5px;
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 10px;
  color: var(--text-secondary);
  transition: all 0.25s ease;
  font-size: 14px;
}

.nav-link:hover,
.nav-link.active {
  color: var(--text-primary);
  background: var(--bg-tertiary);
}

.nav-link.active {
  box-shadow: inset 0 0 0 1px var(--glass-border-hover);
}

.admin-link {
  color: var(--accent);
  font-weight: 600;
}

.admin-link:hover,
.admin-link.active {
  background: color-mix(in srgb, var(--accent) 22%, transparent);
  color: var(--text-primary);
}

.badge {
  min-width: 18px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 11px;
  text-align: center;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.nav-btn {
  padding: 9px 14px;
  font-size: 13px;
  min-height: auto;
}

.profile-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 12px;
  border: 1px solid var(--glass-border);
  background: var(--glass-bg);
}

.avatar {
  width: 25px;
  height: 25px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-size: 11px;
  color: #fff;
  background: var(--gradient);
}

@media (max-width: 1024px) {
  .logo-copy span,
  .profile-link span:last-child,
  .nav-link.action {
    display: none;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: center;
  }

  .nav-container {
    flex-wrap: wrap;
  }
}
</style>
