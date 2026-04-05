<template>
  <div class="auth-page">
    <div class="auth-bg">
      <div class="bg-gradient"></div>
      <div class="bg-grid"></div>
    </div>

    <div class="auth-container">
      <NuxtLink to="/" class="auth-logo">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <polygon points="12 2 22 12 12 22 2 12"/>
          </svg>
        </div>
        <span class="logo-text">VYRON</span>
      </NuxtLink>

      <div class="auth-card">
        <div class="card-header">
          <h1 class="card-title">Create Account</h1>
          <p class="card-subtitle">Join VYRON and start your gaming journey</p>
        </div>

        <form @submit.prevent="handleSignup" class="auth-form">
          <div class="form-group" :class="{ error: errors.username }">
            <label for="username">Username</label>
            <div class="input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              <input
                id="username"
                v-model="form.username"
                type="text"
                placeholder="Choose a username"
                @focus="clearError('username')"
              />
            </div>
            <span v-if="errors.username" class="error-msg">{{ errors.username }}</span>
          </div>

          <div class="form-group" :class="{ error: errors.email }">
            <label for="email">Email Address</label>
            <div class="input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                <polyline points="22,6 12,13 2,6"/>
              </svg>
              <input
                id="email"
                v-model="form.email"
                type="email"
                placeholder="you@example.com"
                @focus="clearError('email')"
              />
            </div>
            <span v-if="errors.email" class="error-msg">{{ errors.email }}</span>
          </div>

          <div class="form-group" :class="{ error: errors.password }">
            <label for="password">Password</label>
            <div class="input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                id="password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="Create a password"
                @focus="clearError('password')"
              />
              <button type="button" class="toggle-password" @click="showPassword = !showPassword">
                <svg v-if="showPassword" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                  <circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>
            <span v-if="errors.password" class="error-msg">{{ errors.password }}</span>
            <div v-else class="password-strength">
              <div class="strength-bars">
                <div class="bar" :class="{ active: passwordStrength >= 1 }"></div>
                <div class="bar" :class="{ active: passwordStrength >= 2 }"></div>
                <div class="bar" :class="{ active: passwordStrength >= 3 }"></div>
                <div class="bar" :class="{ active: passwordStrength >= 4 }"></div>
              </div>
              <span class="strength-text">{{ strengthText }}</span>
            </div>
          </div>

          <div class="form-group" :class="{ error: errors.confirmPassword }">
            <label for="confirmPassword">Confirm Password</label>
            <div class="input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              <input
                id="confirmPassword"
                v-model="form.confirmPassword"
                type="password"
                placeholder="Confirm your password"
                @focus="clearError('confirmPassword')"
              />
            </div>
            <span v-if="errors.confirmPassword" class="error-msg">{{ errors.confirmPassword }}</span>
          </div>

          <label class="checkbox-wrapper">
            <input type="checkbox" v-model="acceptTerms" />
            <span class="checkmark"></span>
            <span>I agree to the <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a></span>
          </label>

          <button type="submit" class="btn btn-primary btn-full" :disabled="isLoading || !acceptTerms">
            <span v-if="isLoading" class="spinner"></span>
            <span v-else>Create Account</span>
          </button>

          <Transition name="fade">
            <div v-if="errors.general" class="general-error">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              {{ errors.general }}
            </div>
          </Transition>
        </form>

        <div class="card-footer">
          <p>Already have an account? <NuxtLink to="/login">Sign in</NuxtLink></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const router = useRouter()
const { signup, isLoggedIn, authReady } = useAuth()

const form = reactive({ username: '', email: '', password: '', confirmPassword: '' })
const errors = reactive({ username: '', email: '', password: '', confirmPassword: '', general: '' })
const showPassword = ref(false)
const acceptTerms = ref(false)
const isLoading = ref(false)

const passwordStrength = computed(() => {
  let strength = 0
  if (form.password.length >= 6) strength++
  if (form.password.length >= 10) strength++
  if (/[A-Z]/.test(form.password) && /[a-z]/.test(form.password)) strength++
  if (/[0-9]/.test(form.password) || /[^A-Za-z0-9]/.test(form.password)) strength++
  return strength
})

const strengthText = computed(() => {
  const labels = ['Too weak', 'Weak', 'Fair', 'Good', 'Strong']
  return form.password ? labels[passwordStrength.value] : ''
})

const clearError = (field) => {
  errors[field] = ''
  errors.general = ''
}

const validate = () => {
  let valid = true

  if (!form.username || form.username.length < 3) {
    errors.username = 'Username must be at least 3 characters'
    valid = false
  }

  if (!form.email) {
    errors.email = 'Email is required'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email'
    valid = false
  }

  if (!form.password || form.password.length < 6) {
    errors.password = 'Password must be at least 6 characters'
    valid = false
  }

  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match'
    valid = false
  }

  return valid
}

const handleSignup = async () => {
  if (!validate()) return

  isLoading.value = true
  const result = await signup(form.username, form.email, form.password)
  isLoading.value = false

  if (result.success) {
    if (result.requiresEmailConfirmation) {
      errors.general = 'Account created. Please confirm your email, then sign in.'
      setTimeout(() => {
        router.push('/login')
      }, 1800)
      return
    }

    router.push('/store')
  } else {
    errors.general = result.error
  }
}

watch(
  () => [authReady.value, isLoggedIn.value],
  ([ready, logged]) => {
    if (ready && logged) {
      router.push('/store')
    }
  },
  { immediate: true }
)

useHead({ title: 'Sign Up - VYRON' })
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  position: relative;
}

.auth-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
}

.bg-gradient {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at top, var(--bg-secondary), var(--bg-primary));
}

.bg-gradient::before {
  content: '';
  position: absolute;
  top: -50%;
  left: 50%;
  transform: translateX(-50%);
  width: 800px;
  height: 800px;
  background: var(--accent);
  filter: blur(200px);
  opacity: 0.15;
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--glass-border) 1px, transparent 1px),
    linear-gradient(90deg, var(--glass-border) 1px, transparent 1px);
  background-size: 60px 60px;
  opacity: 0.3;
  mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
}

.auth-container {
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.auth-logo {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 40px;
}

.logo-icon {
  width: 48px;
  height: 48px;
  background: var(--gradient);
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-glow);
}

.logo-icon svg {
  width: 24px;
  height: 24px;
  color: white;
}

.logo-text {
  font-family: 'Sora', sans-serif;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: 3px;
  background: var(--gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.auth-card {
  width: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-xl);
  padding: 40px;
  box-shadow: 0 25px 100px rgba(0, 0, 0, 0.3);
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
}

.card-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 8px;
}

.card-subtitle {
  color: var(--text-secondary);
  font-size: 14px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper svg {
  position: absolute;
  left: 16px;
  width: 18px;
  height: 18px;
  color: var(--text-muted);
  pointer-events: none;
}

.input-wrapper input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  background: var(--bg-tertiary);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  font-size: 14px;
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.input-wrapper input::placeholder {
  color: var(--text-muted);
}

.input-wrapper input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.form-group.error .input-wrapper input {
  border-color: #EF4444;
}

.toggle-password {
  position: absolute;
  right: 14px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.toggle-password svg {
  position: static;
  width: 18px;
  height: 18px;
  color: var(--text-muted);
  pointer-events: auto;
}

.error-msg {
  font-size: 12px;
  color: #EF4444;
}

.password-strength {
  display: flex;
  align-items: center;
  gap: 12px;
}

.strength-bars {
  display: flex;
  gap: 4px;
}

.strength-bars .bar {
  width: 40px;
  height: 4px;
  background: var(--bg-tertiary);
  border-radius: 2px;
  transition: background 0.3s ease;
}

.strength-bars .bar.active:nth-child(1) { background: #EF4444; }
.strength-bars .bar.active:nth-child(2) { background: #F59E0B; }
.strength-bars .bar.active:nth-child(3) { background: #10B981; }
.strength-bars .bar.active:nth-child(4) { background: #22C55E; }

.strength-text {
  font-size: 12px;
  color: var(--text-muted);
}

.checkbox-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  color: var(--text-secondary);
  cursor: pointer;
  line-height: 1.5;
}

.checkbox-wrapper input {
  display: none;
}

.checkbox-wrapper a {
  color: var(--accent);
}

.checkmark {
  width: 18px;
  height: 18px;
  border: 2px solid var(--glass-border);
  border-radius: 4px;
  transition: all 0.2s ease;
  position: relative;
  flex-shrink: 0;
  margin-top: 2px;
}

.checkbox-wrapper input:checked + .checkmark {
  background: var(--gradient);
  border-color: transparent;
}

.checkbox-wrapper input:checked + .checkmark::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 2px;
  width: 4px;
  height: 8px;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.btn-full {
  width: 100%;
  padding: 16px;
  font-size: 15px;
  margin-top: 8px;
}

.btn-full:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.general-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  color: #EF4444;
  font-size: 13px;
}

.general-error svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.card-footer {
  margin-top: 28px;
  padding-top: 28px;
  border-top: 1px solid var(--glass-border);
  text-align: center;
}

.card-footer p {
  font-size: 14px;
  color: var(--text-secondary);
}

.card-footer a {
  color: var(--accent);
  font-weight: 500;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 480px) {
  .auth-card {
    padding: 28px 20px;
  }

  .card-title {
    font-size: 24px;
  }
}
</style>
