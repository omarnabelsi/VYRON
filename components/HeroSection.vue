<template>
  <section ref="heroRef" class="hero" @mousemove="onMouseMove" @mouseleave="onMouseLeave">
    <TransitionGroup name="hero-fade" tag="div" class="hero-bg-stack">
      <div :key="currentGame.id" class="hero-bg" :style="parallaxBackgroundStyle">
        <NuxtImg
          :src="currentGame.image"
          :alt="currentGame.title"
          format="webp"
          quality="90"
          placeholder="blur"
          loading="lazy"
          class="hero-image"
        />
      </div>
    </TransitionGroup>

    <div class="hero-layer overlay"></div>
    <div class="hero-layer depth"></div>
    <div class="hero-layer vignette"></div>

    <div class="particles" aria-hidden="true">
      <span v-for="particle in particles" :key="particle.id" class="particle" :style="particle.style"></span>
    </div>

    <div class="hero-sweep" aria-hidden="true"></div>

    <div class="container hero-content" :style="parallaxContentStyle">
      <span class="hero-chip">AAA Spotlight</span>

      <h1 class="hero-title" :key="`${currentGame.id}-${cycleKey}`">
        {{ currentGame.title }}
      </h1>

      <p class="hero-description" :key="`${currentGame.id}-desc-${cycleKey}`">
        {{ currentGame.description }}
      </p>

      <div class="hero-meta">
        <span>⭐ {{ currentGame.rating.toFixed(1) }}</span>
        <span class="dot"></span>
        <span>{{ currentGame.genre }}</span>
        <span class="dot"></span>
        <span :class="{ free: currentGame.price === 'Free' }">{{ currentGame.price }}</span>
      </div>

      <div class="hero-actions">
        <button class="btn btn-primary pulse" @click="playNow">Install Now</button>
        <NuxtLink class="btn btn-secondary" :to="`/game/${currentGame.id}`">View Details</NuxtLink>
      </div>

      <div class="slide-progress" aria-label="Hero progress">
        <button
          v-for="(game, index) in featuredGames"
          :key="game.id"
          class="progress-item"
          :class="{ active: index === currentIndex }"
          @click="jumpTo(index)"
        >
          <NuxtImg
            :src="game.cardImage || game.image"
            :alt="game.title"
            format="webp"
            quality="90"
            placeholder="blur"
            loading="lazy"
            class="thumb"
          />
          <span class="label">{{ game.title }}</span>
          <span class="track">
            <span
              v-if="index === currentIndex"
              :key="`${cycleKey}-${currentGame.id}`"
              class="fill"
            ></span>
          </span>
        </button>
      </div>
    </div>

    <InstallModal :show="showInstall" :game="currentGame" @close="showInstall = false" @complete="completeInstall" />

    <Toast v-if="toastMessage" :message="toastMessage" :type="toastType" @close="toastMessage = ''" />
  </section>
</template>

<script setup>
import { games } from '~/data/games'

const heroRef = ref(null)
const currentIndex = ref(0)
const cycleKey = ref(0)
const showInstall = ref(false)
const toastMessage = ref('')
const toastType = ref('success')
const pointer = reactive({ x: 0, y: 0 })

const { addToLibrary, isInLibrary } = useLibrary()

const featuredGames = games.slice(0, 7)
const currentGame = computed(() => featuredGames[currentIndex.value])

const seededValue = (index, salt) => {
  const value = Math.sin((index + 1) * 97.13 + salt * 19.71) * 10000
  return value - Math.floor(value)
}

const particles = Array.from({ length: 20 }, (_, index) => {
  const size = (seededValue(index, 1) * 3 + 2).toFixed(2)
  const duration = (seededValue(index, 2) * 8 + 9).toFixed(2)
  const delay = (seededValue(index, 3) * 4).toFixed(2)
  const left = (seededValue(index, 4) * 100).toFixed(2)

  return {
    id: index,
    style: {
      left: `${left}%`,
      width: `${size}px`,
      height: `${size}px`,
      animationDuration: `${duration}s`,
      animationDelay: `${delay}s`
    }
  }
})

const parallaxBackgroundStyle = computed(() => ({
  transform: `translate3d(${pointer.x * 18}px, ${pointer.y * 12}px, 0) scale(1.12)`
}))

const parallaxContentStyle = computed(() => ({
  transform: `translate3d(${pointer.x * -8}px, ${pointer.y * -7}px, 0)`
}))

const onMouseMove = (event) => {
  if (!heroRef.value) return

  const bounds = heroRef.value.getBoundingClientRect()
  pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2
  pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2
}

const onMouseLeave = () => {
  pointer.x = 0
  pointer.y = 0
}

const jumpTo = (index) => {
  currentIndex.value = index
  restartRotation()
}

const playNow = () => {
  if (isInLibrary(currentGame.value.id)) {
    toastType.value = 'info'
    toastMessage.value = `${currentGame.value.title} is already in your library.`
    return
  }

  showInstall.value = true
}

const completeInstall = async () => {
  const result = await addToLibrary(currentGame.value)

  if (!result.success) {
    toastType.value = 'error'
    toastMessage.value = result.error
    showInstall.value = false
    return
  }

  showInstall.value = false
  toastType.value = 'success'
  toastMessage.value = `${currentGame.value.title} added to your library.`
}

let rotationTimer = null
const restartRotation = () => {
  cycleKey.value += 1

  if (rotationTimer) clearInterval(rotationTimer)

  rotationTimer = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % featuredGames.length
    cycleKey.value += 1
  }, 4000)
}

onMounted(() => {
  restartRotation()
})

onUnmounted(() => {
  if (rotationTimer) clearInterval(rotationTimer)
})
</script>

<style scoped>
.hero {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-bg-stack,
.hero-bg {
  position: absolute;
  inset: -40px;
}

.hero-bg {
  transition: transform 0.2s linear;
  will-change: transform;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  filter: saturate(1.1) contrast(1.04);
  animation: cinematic-zoom 4s linear forwards;
}

@keyframes cinematic-zoom {
  from { transform: scale(1); }
  to { transform: scale(1.08); }
}

.hero-fade-enter-active,
.hero-fade-leave-active {
  transition: opacity 0.8s ease;
}

.hero-fade-enter-from,
.hero-fade-leave-to {
  opacity: 0;
}

.hero-layer {
  position: absolute;
  inset: 0;
}

.overlay {
  background: linear-gradient(97deg, rgba(8, 29, 31, 0.76), rgba(8, 29, 31, 0.28) 55%, rgba(8, 29, 31, 0.6));
}

.depth {
  background:
    radial-gradient(circle at 78% 28%, color-mix(in srgb, var(--accent) 45%, transparent), transparent 42%),
    linear-gradient(180deg, transparent 45%, var(--bg-primary) 100%);
}

.vignette {
  box-shadow: inset 0 0 140px rgba(0, 0, 0, 0.55);
}

.hero-content {
  position: relative;
  z-index: 4;
  margin-left: 4%;
  max-width: 840px;
  display: grid;
  gap: 14px;
  transition: transform 0.15s ease;
}

.hero-chip {
  justify-self: start;
  border-radius: 999px;
  padding: 9px 15px;
  font-size: 11px;
  letter-spacing: 1.4px;
  text-transform: uppercase;
  color: #fff;
  background: color-mix(in srgb, var(--accent) 85%, transparent);
  border: 1px solid color-mix(in srgb, var(--accent) 55%, #fff 10%);
}

.hero-title {
  font-size: clamp(2.75rem, 6.8vw, 4.4rem);
  line-height: 0.98;
  max-width: 10ch;
  letter-spacing: -0.03em;
  color: var(--text-primary);
  animation: title-in 0.75s ease both;
}

@keyframes title-in {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-description {
  max-width: 54ch;
  color: color-mix(in srgb, var(--text-secondary) 92%, white 8%);
  font-size: clamp(0.875rem, 1.2vw, 0.95rem);
  animation: description-in 0.8s ease both;
}

@keyframes description-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  color: color-mix(in srgb, var(--text-secondary) 90%, white 10%);
  font-size: 0.85rem;
}

.hero-meta .dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: rgba(240, 239, 230, 0.45);
}

.hero-meta .free {
  color: #4ade80;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-actions .btn {
  min-width: 152px;
  min-height: 52px;
}

.pulse {
  animation: pulse-glow 2.2s ease-in-out infinite;
}

.slide-progress {
  margin-top: 8px;
  display: flex;
  gap: 10px;
  overflow-x: auto;
  padding: 2px 2px 12px;
}

.progress-item {
  flex: 0 0 170px;
  border: 1px solid var(--glass-border);
  background: color-mix(in srgb, var(--bg-secondary) 88%, transparent);
  border-radius: 12px;
  color: var(--text-primary);
  padding: 7px;
  text-align: left;
}

.progress-item.active {
  border-color: color-mix(in srgb, var(--accent) 66%, white 6%);
  box-shadow: var(--shadow-glow);
}

.thumb {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: center;
  border-radius: 8px;
}

.label {
  display: block;
  margin-top: 8px;
  font-size: 10px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.track {
  margin-top: 8px;
  height: 4px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-tertiary) 70%, transparent);
  display: block;
  overflow: hidden;
}

.fill {
  height: 100%;
  border-radius: inherit;
  background: var(--gradient);
  animation: slide-fill 4s linear forwards;
  display: block;
}

@keyframes slide-fill {
  from { width: 0%; }
  to { width: 100%; }
}

.hero-sweep {
  position: absolute;
  top: -30%;
  left: -25%;
  width: 25%;
  height: 180%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.17), transparent);
  transform: rotate(18deg);
  mix-blend-mode: soft-light;
  animation: sweep 7s ease-in-out infinite;
}

@keyframes sweep {
  0% { transform: translateX(-120%) rotate(18deg); }
  45%, 100% { transform: translateX(540%) rotate(18deg); }
}

.particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.particle {
  position: absolute;
  bottom: -14px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent-light) 80%, #fff 20%);
  opacity: 0.65;
  animation: float-particle linear infinite;
}

@keyframes float-particle {
  0% {
    transform: translateY(0) translateX(0);
    opacity: 0;
  }
  10% {
    opacity: 0.7;
  }
  100% {
    transform: translateY(-420px) translateX(22px);
    opacity: 0;
  }
}

@media (max-width: 768px) {
  .hero-content {
    margin: 0;
    max-width: 100%;
  }

  .hero {
    min-height: 92vh;
  }

  .hero-title {
    font-size: clamp(2.35rem, 9.4vw, 3.1rem);
  }

  .progress-item {
    flex-basis: 150px;
  }
}
</style>
