<template>
  <div class="profile-page">
    <section class="profile-header">
      <div class="header-bg"></div>
      <div class="container header-content">
        <div class="profile-card">
          <div class="avatar">
            <span>{{ userInitials }}</span>
            <div class="avatar-glow"></div>
          </div>
          <div class="profile-info">
            <h1 class="profile-name">{{ displayName }}</h1>
            <p class="profile-email">{{ displayEmail }}</p>
            <div class="profile-stats">
              <div class="stat">
                <span class="stat-value">{{ library.length }}</span>
                <span class="stat-label">Games</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat">
                <span class="stat-value">{{ totalValue }}</span>
                <span class="stat-label">Value</span>
              </div>
              <div class="stat-divider"></div>
              <div class="stat">
                <span class="stat-value">{{ memberSince }}</span>
                <span class="stat-label">Member Since</span>
              </div>
            </div>
          </div>
          <button class="edit-btn" @click="showEditModal = true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Edit Profile
          </button>
        </div>
      </div>
    </section>

    <section class="profile-content container">
      <div class="content-tabs">
        <button
          class="tab"
          :class="{ active: activeTab === 'library' }"
          @click="activeTab = 'library'"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
          My Library
        </button>
        <button
          class="tab"
          :class="{ active: activeTab === 'settings' }"
          @click="activeTab = 'settings'"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
          Settings
        </button>
      </div>

      <div v-if="activeTab === 'library'" class="tab-content">
        <div v-if="library.length > 0" class="library-grid">
          <NuxtLink
            v-for="game in library"
            :key="game.id"
            :to="`/game/${game.id}`"
            class="library-card"
          >
            <div class="card-image">
              <NuxtImg
                :src="game.image"
                :alt="game.title"
                format="webp"
                quality="90"
                placeholder="blur"
                loading="lazy"
              />
              <div class="card-overlay">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              </div>
            </div>
            <div class="card-info">
              <h3>{{ game.title }}</h3>
              <span class="category">{{ game.category }}</span>
            </div>
          </NuxtLink>
        </div>
        <div v-else class="empty-library">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
          <h3>No Games Yet</h3>
          <p>Start adding games to your library</p>
          <NuxtLink to="/store" class="btn btn-primary">Browse Store</NuxtLink>
        </div>
      </div>

      <div v-if="activeTab === 'settings'" class="tab-content settings-content">
        <div class="settings-section">
          <h3>Account Settings</h3>
          <div class="settings-card">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Theme</span>
                <span class="setting-value">{{ isDark ? 'Dark Mode' : 'Light Mode' }}</span>
              </div>
              <ThemeToggle />
            </div>
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Email Notifications</span>
                <span class="setting-value">Receive updates about new games</span>
              </div>
              <label class="toggle">
                <input type="checkbox" v-model="notifications" />
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        <div class="settings-section">
          <h3>Danger Zone</h3>
          <div class="settings-card danger">
            <div class="setting-item">
              <div class="setting-info">
                <span class="setting-label">Sign Out</span>
                <span class="setting-value">Sign out from your account</span>
              </div>
              <button class="btn btn-danger" @click="handleLogout">Sign Out</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <Teleport to="body">
      <Transition name="modal">
        <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
          <div class="edit-modal">
            <div class="modal-header">
              <h2>Edit Profile</h2>
              <button class="close-btn" @click="showEditModal = false">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            <form @submit.prevent="handleUpdateProfile" class="modal-form">
              <div class="form-group">
                <label>Username</label>
                <input v-model="editForm.username" type="text" />
              </div>
              <div class="form-group">
                <label>Email</label>
                <input v-model="editForm.email" type="email" />
              </div>
              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" @click="showEditModal = false">Cancel</button>
                <button type="submit" class="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <Toast
      v-if="showToast"
      :message="toastMessage"
      @close="showToast = false"
    />
  </div>
</template>

<script setup>
const router = useRouter()
const { user, profile, isLoggedIn, authReady, logout, updateProfile } = useAuth()
const { library } = useLibrary()
const { isDark } = useTheme()

const activeTab = ref('library')
const showEditModal = ref(false)
const notifications = ref(true)
const showToast = ref(false)
const toastMessage = ref('')

const editForm = reactive({ username: '', email: '' })

const displayName = computed(() => profile.value?.username || user.value?.user_metadata?.username || 'Guest')
const displayEmail = computed(() => profile.value?.email || user.value?.email || '')

const userInitials = computed(() => {
  if (!displayName.value) return 'G'
  return displayName.value.slice(0, 2).toUpperCase()
})

const totalValue = computed(() => {
  const total = library.value.reduce((sum, game) => {
    if (game.price === 'Free') return sum
    const price = parseFloat(game.price.replace('$', ''))
    return sum + (isNaN(price) ? 0 : price)
  }, 0)
  return `$${total.toFixed(0)}`
})

const memberSince = computed(() => {
  if (!profile.value?.created_at) return '2026'
  return new Date(profile.value.created_at).getFullYear().toString()
})

watch(showEditModal, (val) => {
  if (val && (profile.value || user.value)) {
    editForm.username = profile.value?.username || user.value?.user_metadata?.username || ''
    editForm.email = profile.value?.email || user.value?.email || ''
  }
})

const handleUpdateProfile = async () => {
  const result = await updateProfile({
    username: editForm.username,
    email: editForm.email
  })
  if (result.success) {
    showEditModal.value = false
    toastMessage.value = 'Profile updated successfully!'
    showToast.value = true
  }
}

const handleLogout = async () => {
  await logout()
  router.push('/login')
}

watch(
  () => [authReady.value, isLoggedIn.value],
  ([ready, logged]) => {
    if (ready && !logged) {
      router.push('/login')
    }
  },
  { immediate: true }
)

useHead({ title: 'Profile - VYRON' })
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.profile-header {
  position: relative;
  padding: 160px 0 60px;
  overflow: hidden;
}

.header-bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--bg-secondary) 0%, var(--bg-primary) 100%);
}

.header-bg::before {
  content: '';
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 800px;
  height: 400px;
  background: var(--accent);
  filter: blur(150px);
  opacity: 0.15;
}

.header-content {
  position: relative;
  z-index: 1;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 32px;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
}

.avatar {
  position: relative;
  width: 100px;
  height: 100px;
  background: var(--gradient);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'Sora', sans-serif;
  font-size: 32px;
  font-weight: 700;
  color: white;
  flex-shrink: 0;
}

.avatar-glow {
  position: absolute;
  inset: -8px;
  background: var(--gradient);
  border-radius: 50%;
  filter: blur(20px);
  opacity: 0.4;
  z-index: -1;
}

.profile-info {
  flex: 1;
}

.profile-name {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 4px;
}

.profile-email {
  color: var(--text-secondary);
  font-size: 14px;
  margin-bottom: 20px;
}

.profile-stats {
  display: flex;
  align-items: center;
  gap: 24px;
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-family: 'Sora', sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: var(--accent);
}

.stat-label {
  font-size: 12px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: var(--glass-border);
}

.edit-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: var(--bg-tertiary);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  color: var(--text-primary);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.edit-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.edit-btn svg {
  width: 18px;
  height: 18px;
}

.content-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 32px;
  padding: 6px;
  background: var(--bg-secondary);
  border-radius: 14px;
  width: fit-content;
}

.tab {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 24px;
  background: none;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab svg {
  width: 18px;
  height: 18px;
}

.tab:hover {
  color: var(--text-primary);
}

.tab.active {
  background: var(--bg-tertiary);
  color: var(--text-primary);
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.library-card {
  background: var(--bg-secondary);
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--glass-border);
  transition: all 0.3s ease;
}

.library-card:hover {
  transform: translateY(-4px);
  border-color: var(--accent);
  box-shadow: var(--shadow-glow);
}

.card-image {
  position: relative;
  aspect-ratio: 16/9;
  overflow: hidden;
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: transform 0.4s ease;
}

.library-card:hover .card-image img {
  transform: scale(1.1);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.library-card:hover .card-overlay {
  opacity: 1;
}

.card-overlay svg {
  width: 40px;
  height: 40px;
  color: white;
}

.card-info {
  padding: 14px;
}

.card-info h3 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-info .category {
  font-size: 12px;
  color: var(--text-muted);
}

.empty-library {
  text-align: center;
  padding: 80px 20px;
}

.empty-library svg {
  width: 80px;
  height: 80px;
  color: var(--text-muted);
  opacity: 0.3;
  margin-bottom: 20px;
}

.empty-library h3 {
  font-size: 20px;
  margin-bottom: 8px;
}

.empty-library p {
  color: var(--text-secondary);
  margin-bottom: 24px;
}

.settings-content {
  max-width: 600px;
}

.settings-section {
  margin-bottom: 32px;
}

.settings-section h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  color: var(--text-secondary);
}

.settings-card {
  background: var(--bg-secondary);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  overflow: hidden;
}

.settings-card.danger {
  border-color: rgba(239, 68, 68, 0.3);
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--glass-border);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  font-weight: 500;
  margin-bottom: 4px;
  display: block;
}

.setting-value {
  font-size: 13px;
  color: var(--text-muted);
}

.toggle {
  position: relative;
  width: 48px;
  height: 26px;
  cursor: pointer;
}

.toggle input {
  display: none;
}

.toggle-slider {
  position: absolute;
  inset: 0;
  background: var(--bg-tertiary);
  border-radius: 26px;
  transition: all 0.3s ease;
}

.toggle-slider::before {
  content: '';
  position: absolute;
  width: 20px;
  height: 20px;
  left: 3px;
  top: 3px;
  background: white;
  border-radius: 50%;
  transition: transform 0.3s ease;
}

.toggle input:checked + .toggle-slider {
  background: var(--gradient);
}

.toggle input:checked + .toggle-slider::before {
  transform: translateX(22px);
}

.btn-danger {
  background: rgba(239, 68, 68, 0.1);
  color: #EF4444;
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-danger:hover {
  background: #EF4444;
  color: white;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.85);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.edit-modal {
  width: 90%;
  max-width: 420px;
  background: var(--bg-secondary);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px;
  border-bottom: 1px solid var(--glass-border);
}

.modal-header h2 {
  font-size: 20px;
}

.close-btn {
  width: 36px;
  height: 36px;
  background: var(--bg-tertiary);
  border: none;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.close-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #EF4444;
}

.close-btn svg {
  width: 18px;
  height: 18px;
}

.modal-form {
  padding: 24px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.form-group input {
  width: 100%;
  padding: 14px 16px;
  background: var(--bg-tertiary);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  font-size: 14px;
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: var(--accent);
}

.modal-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 24px;
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .edit-modal,
.modal-leave-to .edit-modal {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .profile-card {
    flex-direction: column;
    text-align: center;
  }

  .profile-stats {
    justify-content: center;
  }

  .edit-btn {
    width: 100%;
    justify-content: center;
  }

  .content-tabs {
    width: 100%;
  }

  .tab {
    flex: 1;
    justify-content: center;
  }
}
</style>
