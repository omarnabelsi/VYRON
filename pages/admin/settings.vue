<template>
  <section class="settings-page">
    <article class="panel">
      <header>
        <h2>Platform Settings</h2>
        <p>Control product behavior and appearance.</p>
      </header>

      <form class="settings-form" @submit.prevent="handleSave">
        <label>
          Site Name
          <input v-model="form.site_name" type="text" required />
        </label>

        <label>
          Admin Contact Email
          <input v-model="form.admin_email" type="email" placeholder="admin@vyron.gg" />
        </label>

        <label>
          Theme
          <select v-model="form.theme">
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        <div class="toggle-list">
          <label class="toggle-item">
            <input v-model="form.feature_flags.maintenance_mode" type="checkbox" />
            <div class="toggle-copy">
              <span>Maintenance mode</span>
              <small>Shows a maintenance screen to regular visitors while admins keep access.</small>
            </div>
          </label>

          <label class="toggle-item">
            <input v-model="form.feature_flags.beta_checkout" type="checkbox" />
            <span>Enable beta checkout</span>
          </label>

          <label class="toggle-item">
            <input v-model="form.feature_flags.recommendations_enabled" type="checkbox" />
            <span>Enable recommendations</span>
          </label>
        </div>

        <button type="submit" class="save-btn" :disabled="isSaving">
          {{ isSaving ? 'Saving...' : 'Save Settings' }}
        </button>
      </form>
    </article>

    <article class="panel">
      <header>
        <h2>Admin Profile</h2>
        <p>Current administrator details.</p>
      </header>

      <div class="profile-card">
        <div class="avatar">{{ initials }}</div>
        <div>
          <p class="name">{{ profile?.username || 'Admin user' }}</p>
          <p class="email">{{ profile?.email || user?.email || 'Unknown email' }}</p>
          <p class="role">Role: {{ profile?.role || 'user' }}</p>
        </div>
      </div>
    </article>

    <Toast
      v-if="showToast"
      :message="toastMessage"
      :type="toastType"
      @close="showToast = false"
    />
  </section>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'admin-client'
})

const { settings, fetchSettings, saveSettings } = useAdmin()
const { profile, user } = useAuth()
const { setTheme } = useTheme()

const isSaving = ref(false)
const showToast = ref(false)
const toastType = ref('success')
const toastMessage = ref('')

const form = reactive({
  site_name: 'VYRON',
  admin_email: '',
  theme: 'system',
  feature_flags: {
    maintenance_mode: false,
    beta_checkout: true,
    recommendations_enabled: true
  }
})

const syncForm = () => {
  Object.assign(form, {
    site_name: settings.value.site_name || 'VYRON',
    admin_email: settings.value.admin_email || '',
    theme: settings.value.theme || 'system',
    feature_flags: {
      maintenance_mode: Boolean(settings.value.feature_flags?.maintenance_mode),
      beta_checkout: Boolean(settings.value.feature_flags?.beta_checkout),
      recommendations_enabled: Boolean(settings.value.feature_flags?.recommendations_enabled)
    }
  })
}

const handleSave = async () => {
  isSaving.value = true

  const payload = {
    site_name: form.site_name,
    admin_email: form.admin_email,
    theme: form.theme,
    feature_flags: {
      maintenance_mode: form.feature_flags.maintenance_mode,
      beta_checkout: form.feature_flags.beta_checkout,
      recommendations_enabled: form.feature_flags.recommendations_enabled
    }
  }

  const result = await saveSettings(payload)
  isSaving.value = false

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error || 'Unable to save settings.'
    showToast.value = true
    return
  }

  toastType.value = 'success'
  toastMessage.value = 'Settings saved successfully.'
  showToast.value = true

  setTheme(payload.theme)
}

const initials = computed(() => {
  const source = profile.value?.username || profile.value?.email || 'AD'
  return source.slice(0, 2).toUpperCase()
})

watch(
  () => settings.value,
  () => {
    syncForm()
  },
  { deep: true, immediate: true }
)

onMounted(async () => {
  await fetchSettings()
  syncForm()
  setTheme(settings.value.theme || 'system')
})

useHead({ title: 'Settings - Admin - VYRON' })
</script>

<style scoped>
.settings-page {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr);
  gap: 14px;
}

.panel {
  background: #f0efe6;
  border-radius: 14px;
  border: 1px solid rgba(19, 46, 51, 0.14);
  box-shadow: 0 8px 18px rgba(19, 46, 51, 0.06);
  padding: 18px;
}

.panel header {
  margin-bottom: 14px;
}

.panel h2 {
  font-size: 18px;
  color: #132e33;
}

.panel p {
  color: #617170;
  font-size: 13px;
}

.settings-form {
  display: grid;
  gap: 10px;
}

.settings-form label {
  display: grid;
  gap: 6px;
  color: #132e33;
  font-size: 13px;
}

.settings-form label > input[type='text'],
.settings-form label > input[type='email'],
.settings-form label > select {
  border: 1px solid rgba(19, 46, 51, 0.22);
  border-radius: 10px;
  min-height: 38px;
  padding: 0 10px;
  font: inherit;
  color: #132e33;
  background: #f0efe6;
}

.toggle-list {
  display: grid;
  gap: 8px;
  margin-top: 6px;
}

.toggle-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #132e33;
  font-size: 13px;
}

.toggle-item input[type='checkbox'] {
  width: 18px;
  height: 18px;
  min-height: 0;
  accent-color: #e06d3a;
}

.toggle-item span {
  line-height: 1.4;
}

.toggle-copy {
  display: grid;
  gap: 2px;
}

.toggle-copy small {
  color: #617170;
  font-size: 11px;
}

.save-btn {
  margin-top: 6px;
  min-height: 40px;
  border: none;
  border-radius: 10px;
  background: #e06d3a;
  color: #f0efe6;
  font-weight: 600;
  cursor: pointer;
}

.save-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.profile-card {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid rgba(19, 46, 51, 0.16);
  border-radius: 12px;
  padding: 12px;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #132e33;
  color: #f0efe6;
  font-weight: 700;
}

.name {
  font-size: 14px;
  font-weight: 700;
  color: #132e33;
}

.email,
.role {
  font-size: 12px;
  color: #617170;
}

@media (max-width: 1024px) {
  .settings-page {
    grid-template-columns: 1fr;
  }
}
</style>
