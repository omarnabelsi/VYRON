<template>
  <div class="library-page">
    <section class="library-header">
      <div class="header-bg"></div>
      <div class="container header-content">
        <div class="header-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
          </svg>
        </div>
        <h1 class="header-title">Your Library</h1>
        <p class="header-subtitle">
          <span class="count">{{ library.length }}</span>
          {{ library.length === 1 ? 'game' : 'games' }} in your collection
        </p>

        <div v-if="library.length > 0" class="header-stats">
          <div class="stat-item">
            <span class="stat-value">{{ totalValue }}</span>
            <span class="stat-label">Total Value</span>
          </div>
          <div class="stat-divider"></div>
          <div class="stat-item">
            <span class="stat-value">{{ uniqueCategories }}</span>
            <span class="stat-label">Categories</span>
          </div>
        </div>
      </div>
    </section>

    <section class="library-content container">
      <div v-if="library.length > 0" class="library-controls">
        <div class="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input type="text" v-model="searchQuery" placeholder="Search your library..." />
        </div>
        <div class="view-options">
          <button class="view-btn" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </button>
          <button class="view-btn" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/>
              <line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
        </div>
      </div>

      <TransitionGroup
        v-if="filteredLibrary.length > 0"
        name="library"
        tag="div"
        class="library-grid"
        :class="{ 'list-view': viewMode === 'list' }"
      >
        <div
          v-for="(game, index) in filteredLibrary"
          :key="game.id"
          class="library-item"
          :style="{ animationDelay: `${index * 0.05}s` }"
        >
          <NuxtLink :to="`/game/${game.id}`" class="library-card">
            <div class="card-image-wrapper">
              <NuxtImg
                :src="game.image"
                :alt="game.title"
                class="card-image"
                format="webp"
                quality="90"
                placeholder="blur"
                loading="lazy"
              />
              <div class="card-shine"></div>
            </div>
            <div class="card-overlay">
              <button class="play-btn">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              </button>
              <span class="play-text">Play Now</span>
            </div>
            <div class="card-gradient"></div>
          </NuxtLink>

          <div class="card-info">
            <div class="info-main">
              <h3 class="card-title">{{ game.title }}</h3>
              <div class="card-meta">
                <span class="card-category">{{ game.category }}</span>
                <span class="card-rating">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {{ game.rating }}
                </span>
              </div>
            </div>
            <button class="remove-btn" @click.prevent="handleRemove(game.id)" title="Remove from library">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
            </button>
          </div>
        </div>
      </TransitionGroup>

      <div v-else-if="library.length > 0 && filteredLibrary.length === 0" class="no-results">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        <h3>No games found</h3>
        <p>Try a different search term</p>
      </div>

      <div v-else class="empty-state">
        <div class="empty-illustration">
          <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div class="empty-glow"></div>
        </div>
        <h2 class="empty-title">Your Library is Empty</h2>
        <p class="empty-text">Start building your collection by adding games from the store.</p>
        <NuxtLink to="/store" class="btn btn-primary">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          Browse Store
        </NuxtLink>
      </div>
    </section>

    <Toast
      v-if="showToast"
      :message="toastMessage"
      type="success"
      @close="showToast = false"
    />
  </div>
</template>

<script setup>
const { library, removeFromLibrary } = useLibrary()

const searchQuery = ref('')
const viewMode = ref('grid')
const showToast = ref(false)
const toastMessage = ref('')

const filteredLibrary = computed(() => {
  if (!searchQuery.value) return library.value
  const query = searchQuery.value.toLowerCase()
  return library.value.filter(game =>
    game.title.toLowerCase().includes(query) ||
    game.category.toLowerCase().includes(query)
  )
})

const totalValue = computed(() => {
  const total = library.value.reduce((sum, game) => {
    if (game.price === 'Free') return sum
    const price = parseFloat(game.price.replace('$', ''))
    return sum + (isNaN(price) ? 0 : price)
  }, 0)
  return `$${total.toFixed(2)}`
})

const uniqueCategories = computed(() => {
  const categories = new Set(library.value.map(g => g.category))
  return categories.size
})

const handleRemove = async (gameId) => {
  const game = library.value.find(g => g.id === gameId)
  await removeFromLibrary(gameId)
  toastMessage.value = `${game?.title || 'Game'} removed from library`
  showToast.value = true
}

useHead({
  title: 'Your Library - VYRON'
})
</script>

<style scoped>
.library-page {
  min-height: 100vh;
  padding-bottom: 100px;
}

.library-header {
  position: relative;
  padding: 160px 0 80px;
  text-align: center;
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
  width: 600px;
  height: 400px;
  background: var(--accent);
  filter: blur(150px);
  opacity: 0.15;
}

.header-content {
  position: relative;
  z-index: 1;
}

.header-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--gradient);
  border-radius: 20px;
  box-shadow: var(--shadow-glow-lg);
  animation: float 4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.header-icon svg {
  width: 36px;
  height: 36px;
  color: white;
}

.header-title {
  font-size: clamp(32px, 5vw, 44px);
  font-weight: 800;
  margin-bottom: 12px;
  background: linear-gradient(135deg, var(--text-primary), var(--accent-light));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-subtitle {
  font-size: 16px;
  color: var(--text-secondary);
  margin-bottom: 32px;
}

.header-subtitle .count {
  font-family: 'Sora', sans-serif;
  font-weight: 700;
  color: var(--accent);
}

.header-stats {
  display: inline-flex;
  align-items: center;
  gap: 32px;
  padding: 20px 40px;
  background: var(--glass-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-value {
  font-family: 'Sora', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: var(--accent);
}

.stat-label {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
}

.stat-divider {
  width: 1px;
  height: 40px;
  background: var(--glass-border);
}

.library-content {
  margin-top: -30px;
  position: relative;
  z-index: 10;
}

.library-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  gap: 20px;
}

.search-box {
  position: relative;
  flex: 1;
  max-width: 400px;
}

.search-box svg {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  width: 20px;
  height: 20px;
  color: var(--text-muted);
}

.search-box input {
  width: 100%;
  padding: 14px 16px 14px 48px;
  background: var(--bg-secondary);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  font-size: 14px;
  color: var(--text-primary);
  transition: all 0.3s ease;
}

.search-box input::placeholder {
  color: var(--text-muted);
}

.search-box input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.view-options {
  display: flex;
  gap: 8px;
}

.view-btn {
  width: 44px;
  height: 44px;
  background: var(--bg-secondary);
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.view-btn svg {
  width: 18px;
  height: 18px;
  color: var(--text-muted);
}

.view-btn:hover {
  border-color: var(--accent);
}

.view-btn.active {
  background: var(--gradient);
  border-color: transparent;
}

.view-btn.active svg {
  color: white;
}

.library-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 28px;
}

.library-grid.list-view {
  grid-template-columns: 1fr;
  gap: 16px;
}

.library-grid.list-view .library-item {
  display: grid;
  grid-template-columns: 200px 1fr;
  background: var(--bg-secondary);
  border-radius: var(--radius-lg);
  border: 1px solid var(--glass-border);
  overflow: hidden;
}

.library-grid.list-view .library-card {
  border-radius: 0;
}

.library-grid.list-view .card-info {
  padding: 20px 24px;
  display: flex;
  align-items: center;
}

.library-item {
  position: relative;
  animation: fade-in-up 0.5s ease both;
}

@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.library-card {
  display: block;
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.card-image-wrapper {
  position: relative;
  overflow: hidden;
}

.card-image {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: center;
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1);
}

.library-card:hover .card-image {
  transform: scale(1.1);
}

.card-shine {
  position: absolute;
  inset: -100%;
  background: linear-gradient(115deg, transparent 40%, rgba(255, 255, 255, 0.15) 50%, transparent 60%);
  transform: translateX(-100%);
  transition: transform 0.6s ease;
}

.library-card:hover .card-shine {
  transform: translateX(100%);
}

.card-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.library-card:hover .card-overlay {
  opacity: 1;
}

.play-btn {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: none;
  background: var(--gradient);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transform: scale(0.8);
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow: var(--shadow-glow);
}

.library-card:hover .play-btn {
  transform: scale(1);
}

.play-btn:hover {
  transform: scale(1.1);
}

.play-btn svg {
  width: 26px;
  height: 26px;
  margin-left: 4px;
}

.play-text {
  font-size: 13px;
  font-weight: 600;
  color: white;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.card-gradient {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.5));
  pointer-events: none;
}

.card-info {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 18px 4px;
}

.info-main {
  flex: 1;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
  transition: color 0.3s ease;
}

.library-item:hover .card-title {
  color: var(--accent-light);
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-category {
  font-size: 12px;
  color: var(--text-muted);
  padding: 4px 10px;
  background: var(--bg-tertiary);
  border-radius: 6px;
}

.card-rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.card-rating svg {
  width: 14px;
  height: 14px;
  color: #FFC107;
}

.remove-btn {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  border: none;
  background: var(--bg-tertiary);
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  flex-shrink: 0;
}

.remove-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #EF4444;
}

.remove-btn svg {
  width: 18px;
  height: 18px;
}

.no-results {
  text-align: center;
  padding: 80px 20px;
  color: var(--text-muted);
}

.no-results svg {
  width: 60px;
  height: 60px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.no-results h3 {
  font-size: 20px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.empty-state {
  text-align: center;
  padding: 100px 20px;
}

.empty-illustration {
  position: relative;
  width: 140px;
  height: 140px;
  margin: 0 auto 32px;
}

.empty-icon {
  position: relative;
  width: 100%;
  height: 100%;
  color: var(--text-muted);
  opacity: 0.4;
  z-index: 1;
}

.empty-icon svg {
  width: 100%;
  height: 100%;
}

.empty-glow {
  position: absolute;
  inset: -20px;
  background: var(--accent);
  filter: blur(60px);
  opacity: 0.15;
  border-radius: 50%;
}

.empty-title {
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 14px;
}

.empty-text {
  color: var(--text-secondary);
  margin-bottom: 32px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.empty-state .btn svg {
  width: 18px;
  height: 18px;
}

.library-enter-active,
.library-leave-active {
  transition: all 0.4s ease;
}

.library-enter-from {
  opacity: 0;
  transform: scale(0.9);
}

.library-leave-to {
  opacity: 0;
  transform: scale(0.9);
}

@media (max-width: 768px) {
  .library-header {
    padding: 130px 0 60px;
  }

  .header-stats {
    flex-direction: column;
    gap: 16px;
    padding: 20px 32px;
  }

  .stat-divider {
    width: 60px;
    height: 1px;
  }

  .library-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .search-box {
    max-width: none;
  }

  .view-options {
    justify-content: flex-end;
  }

  .library-grid {
    grid-template-columns: 1fr;
  }

  .library-grid.list-view .library-item {
    grid-template-columns: 1fr;
  }
}
</style>
