<template>
  <NuxtLink :to="`/game/${game.id}`" class="game-card">
    <article class="card-shell glass-card">
      <div class="thumb-wrap">
        <NuxtImg
          :src="game.cardImage || game.image"
          :alt="game.title"
          format="webp"
          quality="90"
          placeholder="blur"
          loading="lazy"
          class="card-image"
        />

        <div class="overlay">
          <div class="overlay-inner">
            <h3>{{ game.title }}</h3>
            <p :class="{ free: game.price === 'Free' }">{{ game.price }}</p>
            <span class="overlay-btn">View Details</span>
          </div>
        </div>

        <span v-if="inLibrary" class="owned">Owned</span>
      </div>

      <div class="meta">
        <p class="title">{{ game.title }}</p>
        <div class="meta-row">
          <span>{{ game.genre }}</span>
          <strong :class="{ free: game.price === 'Free' }">{{ game.price }}</strong>
        </div>
      </div>
    </article>
  </NuxtLink>
</template>

<script setup>
const props = defineProps({
  game: {
    type: Object,
    required: true
  }
})

const { isInLibrary } = useLibrary()
const inLibrary = computed(() => isInLibrary(props.game.id))
</script>

<style scoped>
.game-card {
  display: block;
}

.card-shell {
  border-radius: 18px;
  overflow: hidden;
  transform-origin: center;
  transition:
    transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease,
    border-color 0.35s ease;
}

.thumb-wrap {
  position: relative;
  overflow: hidden;
}

.card-image {
  width: 100%;
  aspect-ratio: 16/9;
  object-fit: cover;
  object-position: center;
  display: block;
  transition: transform 0.45s ease;
}

.meta {
  padding: 14px;
}

.title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: color 0.35s ease;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 13px;
  color: var(--text-secondary);
}

.meta-row strong {
  color: var(--accent-light);
}

.meta-row strong.free {
  color: #4ade80;
}

.overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(10, 28, 30, 0.16), rgba(10, 28, 30, 0.86));
  opacity: 0;
  display: grid;
  align-items: end;
  transition: opacity 0.3s ease;
}

.overlay-inner {
  padding: 14px;
  transform: translateY(10px);
  transition: transform 0.3s ease;
}

.overlay-inner h3 {
  color: var(--text-primary);
  font-size: 15px;
  margin-bottom: 4px;
}

.overlay-inner p {
  color: var(--accent-light);
  margin-bottom: 10px;
  font-weight: 700;
}

.overlay-inner p.free {
  color: #4ade80;
}

.overlay-btn {
  display: inline-block;
  padding: 8px 12px;
  border-radius: 10px;
  background: var(--gradient);
  color: white;
  font-size: 12px;
}

.owned {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(34, 197, 94, 0.92);
  color: white;
  font-size: 11px;
  font-weight: 600;
}

.game-card:hover .card-shell {
  transform: scale(1.05) translateY(-8px);
  box-shadow:
    0 16px 32px rgba(0, 0, 0, 0.28),
    0 0 18px color-mix(in srgb, var(--accent) 34%, transparent);
  border-color: color-mix(in srgb, var(--accent) 75%, var(--glass-border));
}

.game-card:hover .title {
  color: var(--accent);
}

.game-card:hover .card-image {
  transform: scale(1.12);
}

.game-card:hover .overlay {
  opacity: 1;
}

.game-card:hover .overlay-inner {
  transform: translateY(0);
}
</style>
