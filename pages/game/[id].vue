<template>
  <div class="game-page" v-if="game">
    <section class="game-hero" @mousemove="handleMouse" @mouseleave="resetParallax">
      <div class="hero-bg" :style="parallaxStyle">
        <NuxtImg
          :src="game.image"
          :alt="game.title"
          class="hero-image"
          format="webp"
          quality="90"
          placeholder="blur"
          loading="lazy"
        />
      </div>
      <div class="hero-overlay"></div>
      <div class="hero-vignette"></div>
      <div class="hero-gradient"></div>

      <div class="hero-particles">
        <div v-for="n in 10" :key="n" class="particle" :style="particleStyle(n)"></div>
      </div>
    </section>

    <div class="game-content container">
      <div class="content-grid">
        <div class="game-main">
          <div class="breadcrumb">
            <NuxtLink to="/store">Store</NuxtLink>
            <span class="sep">/</span>
            <span>{{ game.category }}</span>
            <span class="sep">/</span>
            <span class="current">{{ game.title }}</span>
          </div>

          <span class="game-category">{{ game.category }}</span>
          <h1 class="game-title">{{ game.title }}</h1>

          <div class="game-meta">
            <div class="meta-item rating">
              <div class="stars">
                <svg v-for="n in 5" :key="n" viewBox="0 0 24 24" :fill="n <= Math.floor(game.rating) ? 'currentColor' : 'none'" :stroke="n <= Math.floor(game.rating) ? 'none' : 'currentColor'" stroke-width="2">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                </svg>
              </div>
              <span class="rating-value">{{ game.rating }}</span>
              <span class="rating-count">(1.2K reviews)</span>
            </div>
          </div>

          <div class="game-section">
            <h2>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 16v-4M12 8h.01"/>
              </svg>
              About This Game
            </h2>
            <p class="game-description">{{ game.description }}</p>
            <p class="game-description">
              Experience an immersive open world with stunning graphics and engaging gameplay.
              Explore vast landscapes, complete challenging quests, and forge your own path.
            </p>
          </div>

          <div class="game-section features">
            <h2>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12"/>
              </svg>
              Features
            </h2>
            <ul class="feature-list">
              <li>Stunning next-gen graphics</li>
              <li>Open world exploration</li>
              <li>Multiplayer support</li>
              <li>Regular content updates</li>
            </ul>
          </div>
        </div>

        <aside class="game-sidebar">
          <div class="sidebar-card">
            <div class="card-image-wrapper">
              <NuxtImg
                :src="game.image"
                :alt="game.title"
                class="sidebar-image"
                format="webp"
                quality="90"
                placeholder="blur"
                loading="lazy"
              />
              <div class="image-badge" v-if="inLibrary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                Owned
              </div>
            </div>

            <div class="sidebar-content">
              <div class="sidebar-price">
                <span class="price-label">Price</span>
                <span class="price" :class="{ free: game.price === 'Free' }">
                  {{ game.price }}
                </span>
              </div>

              <div class="sidebar-actions">
                <button
                  v-if="!inLibrary"
                  class="btn btn-primary btn-lg"
                  @click="handleInstall"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" stroke-width="2" fill="none"/>
                  </svg>
                  Install Game
                </button>
                <button v-else class="btn btn-owned btn-lg">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="5 3 19 12 5 21 5 3"/>
                  </svg>
                  Play Now
                </button>

                <button class="btn btn-secondary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  Add to Wishlist
                </button>
              </div>

              <div class="sidebar-info">
                <div class="info-row">
                  <span class="info-label">Release Date</span>
                  <span class="info-value">Dec 10, 2023</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Developer</span>
                  <span class="info-value">Game Studio</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Platform</span>
                  <span class="info-value">PC, Console</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <InstallModal
      :show="showInstall"
      :game="game"
      @close="showInstall = false"
      @complete="onInstallComplete"
    />

    <Toast
      v-if="showToast"
      :message="toastMessage"
      @close="showToast = false"
    />
  </div>

  <div v-else class="not-found container">
    <div class="not-found-icon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="12" cy="12" r="10"/>
        <path d="M16 16s-1.5-2-4-2-4 2-4 2M9 9h.01M15 9h.01"/>
      </svg>
    </div>
    <h1>Game Not Found</h1>
    <p>The game you're looking for doesn't exist or has been removed.</p>
    <NuxtLink to="/store" class="btn btn-primary">Back to Store</NuxtLink>
  </div>
</template>

<script setup>
import { games } from '~/data/games.js'

const route = useRoute()
const { addToLibrary, isInLibrary } = useLibrary()

const showInstall = ref(false)
const showToast = ref(false)
const toastMessage = ref('')
const parallax = reactive({ x: 0, y: 0 })

const gameId = computed(() => Number(route.params.id))
const game = computed(() => games.find(g => g.id === gameId.value))
const inLibrary = computed(() => isInLibrary(gameId.value))

const parallaxStyle = computed(() => ({
  transform: `translate(${parallax.x * 0.3}px, ${parallax.y * 0.3}px) scale(1.1)`
}))

const particleStyle = (n) => ({
  left: `${Math.random() * 100}%`,
  animationDelay: `${Math.random() * 5}s`,
  animationDuration: `${Math.random() * 10 + 10}s`
})

const handleMouse = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()
  parallax.x = ((e.clientX - rect.left) - rect.width / 2) / rect.width * 30
  parallax.y = ((e.clientY - rect.top) - rect.height / 2) / rect.height * 20
}

const resetParallax = () => {
  parallax.x = 0
  parallax.y = 0
}

const handleInstall = () => {
  showInstall.value = true
}

const onInstallComplete = async () => {
  const result = await addToLibrary(game.value)
  showInstall.value = false

  if (!result.success) {
    toastMessage.value = result.error
    showToast.value = true
    return
  }

  toastMessage.value = `${game.value.title} added to library!`
  showToast.value = true
}

useHead(() => ({
  title: game.value ? `${game.value.title} - VYRON` : 'Game Not Found - VYRON'
}))
</script>

<style scoped>
.game-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.game-hero {
  position: relative;
  height: 500px;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: -30px;
  transition: transform 0.1s ease-out;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, rgba(11, 11, 15, 0.3) 0%, rgba(11, 11, 15, 0.7) 100%);
}

.hero-vignette {
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 150px 50px rgba(0, 0, 0, 0.5);
}

.hero-gradient {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 40%, var(--bg-primary) 100%);
}

.hero-particles {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.particle {
  position: absolute;
  bottom: 0;
  width: 4px;
  height: 4px;
  background: var(--accent);
  border-radius: 50%;
  animation: float-up linear infinite;
  opacity: 0;
}

@keyframes float-up {
  0% { transform: translateY(0); opacity: 0; }
  10% { opacity: 0.8; }
  90% { opacity: 0.4; }
  100% { transform: translateY(-500px); opacity: 0; }
}

.game-content {
  margin-top: -180px;
  position: relative;
  z-index: 10;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 50px;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
  color: var(--text-muted);
  margin-bottom: 24px;
}

.breadcrumb a {
  color: var(--text-secondary);
  transition: color 0.3s ease;
}

.breadcrumb a:hover {
  color: var(--accent);
}

.breadcrumb .sep {
  color: var(--text-muted);
}

.breadcrumb .current {
  color: var(--text-primary);
}

.game-category {
  display: inline-flex;
  align-items: center;
  padding: 8px 18px;
  background: var(--gradient-subtle);
  color: var(--accent);
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-radius: 30px;
  border: 1px solid var(--glass-border);
  margin-bottom: 20px;
}

.game-title {
  font-size: clamp(36px, 5vw, 52px);
  font-weight: 800;
  margin-bottom: 20px;
  line-height: 1.1;
  background: linear-gradient(135deg, var(--text-primary), var(--accent-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.game-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 40px;
}

.meta-item.rating {
  display: flex;
  align-items: center;
  gap: 10px;
}

.stars {
  display: flex;
  gap: 4px;
}

.stars svg {
  width: 18px;
  height: 18px;
  color: #FFC107;
}

.rating-value {
  font-family: 'Sora', sans-serif;
  font-weight: 700;
  font-size: 16px;
}

.rating-count {
  font-size: 14px;
  color: var(--text-muted);
}

.game-section {
  margin-bottom: 40px;
}

.game-section h2 {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 20px;
}

.game-section h2 svg {
  width: 24px;
  height: 24px;
  color: var(--accent);
}

.game-description {
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-secondary);
  margin-bottom: 16px;
}

.feature-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.feature-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  color: var(--text-secondary);
}

.feature-list li::before {
  content: '';
  width: 8px;
  height: 8px;
  background: var(--gradient);
  border-radius: 50%;
}

.sidebar-card {
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: var(--radius-lg);
  border: 1px solid var(--glass-border);
  overflow: hidden;
  position: sticky;
  top: 100px;
}

.card-image-wrapper {
  position: relative;
}

.sidebar-image {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: center;
}

.image-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background: rgba(34, 197, 94, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  color: white;
}

.image-badge svg {
  width: 14px;
  height: 14px;
}

.sidebar-content {
  padding: 24px;
}

.sidebar-price {
  text-align: center;
  padding-bottom: 24px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--glass-border);
}

.price-label {
  display: block;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
  margin-bottom: 8px;
}

.price {
  font-family: 'Sora', sans-serif;
  font-size: 36px;
  font-weight: 800;
  color: var(--accent);
}

.price.free {
  color: #22C55E;
}

.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}

.btn-lg {
  padding: 18px 24px;
  font-size: 15px;
}

.btn-lg svg {
  width: 20px;
  height: 20px;
}

.btn-owned {
  background: linear-gradient(135deg, #22C55E, #16A34A);
  color: white;
  box-shadow: 0 0 30px rgba(34, 197, 94, 0.3);
}

.btn-owned:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 50px rgba(34, 197, 94, 0.4);
}

.sidebar-info {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.info-label {
  color: var(--text-muted);
}

.info-value {
  color: var(--text-primary);
  font-weight: 500;
}

.not-found {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  text-align: center;
  padding: 120px 24px;
}

.not-found-icon {
  width: 100px;
  height: 100px;
  color: var(--text-muted);
  opacity: 0.5;
}

.not-found-icon svg {
  width: 100%;
  height: 100%;
}

.not-found h1 {
  font-size: 32px;
}

.not-found p {
  color: var(--text-secondary);
  margin-bottom: 12px;
}

@media (max-width: 1024px) {
  .content-grid {
    grid-template-columns: 1fr;
    gap: 30px;
  }

  .game-sidebar {
    order: -1;
  }

  .sidebar-card {
    position: static;
  }
}

@media (max-width: 768px) {
  .game-hero {
    height: 300px;
  }

  .game-content {
    margin-top: -100px;
  }

  .feature-list {
    grid-template-columns: 1fr;
  }

  .hero-particles {
    display: none;
  }
}
</style>
