<template>
  <section class="recommendations">
    <div class="container">
      <div class="recommendation-shell glass-card">
        <header class="section-header">
          <span class="badge">AI Powered</span>
          <h2>Recommended For You</h2>
          <p>
            {{ isLoggedIn ? subtitle : 'Sign in to unlock personalized recommendations based on your library.' }}
          </p>
        </header>

        <div v-if="recommendedGames.length > 0" class="recommendations-grid">
          <article class="grid-item" v-for="(entry, index) in recommendedGames" :key="entry.game.id" :style="{ animationDelay: `${index * 0.08}s` }">
            <GameCard :game="entry.game" />
            <div class="match-chip">
              <strong>{{ entry.score }}%</strong>
              <span>Match</span>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <h3>No recommendations yet</h3>
          <p>Add games to your library and VYRON will suggest your next favorites.</p>
          <NuxtLink to="/store" class="btn btn-primary">Browse Store</NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { games } from '~/data/games'

const { library } = useLibrary()
const { isLoggedIn } = useAuth()

const subtitle = computed(() => {
  if (library.value.length === 0) return 'Popular picks curated from top-rated titles in VYRON.'
  return 'Smart suggestions based on your owned genres and play preference.'
})

const libraryGenreScores = computed(() => {
  return library.value.reduce((scores, game) => {
    scores[game.genre] = (scores[game.genre] || 0) + 1
    return scores
  }, {})
})

const recommendedGames = computed(() => {
  const ownedIds = new Set(library.value.map((game) => game.id))

  return games
    .filter((game) => !ownedIds.has(game.id))
    .map((game) => {
      const genreAffinity = libraryGenreScores.value[game.genre] || 0
      const raw = 70 + genreAffinity * 8 + game.rating * 4
      return {
        game,
        score: Math.min(99, Math.round(raw))
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
})
</script>

<style scoped>
.recommendations {
  padding: 90px 0;
}

.recommendation-shell {
  padding: 28px;
  border-color: color-mix(in srgb, var(--accent) 40%, var(--glass-border));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 15%, transparent), var(--shadow-card);
  position: relative;
  overflow: hidden;
}

.recommendation-shell::before {
  content: '';
  position: absolute;
  inset: -40% -20% auto;
  height: 200px;
  background: radial-gradient(circle at center, color-mix(in srgb, var(--accent) 20%, transparent), transparent 70%);
  pointer-events: none;
}

.section-header {
  margin-bottom: 24px;
  position: relative;
}

.badge {
  display: inline-flex;
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  font-size: 11px;
  letter-spacing: 1.1px;
  text-transform: uppercase;
  margin-bottom: 10px;
}

.section-header h2 {
  font-size: clamp(1.45rem, 3vw, 2rem);
  margin-bottom: 8px;
}

.section-header p {
  color: var(--text-secondary);
  font-size: 14px;
}

.recommendations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
}

.grid-item {
  position: relative;
  animation: rise-in 0.6s ease both;
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.match-chip {
  position: absolute;
  top: 12px;
  left: 12px;
  background: color-mix(in srgb, var(--bg-primary) 86%, transparent);
  backdrop-filter: blur(14px);
  border: 1px solid var(--glass-border);
  border-radius: 11px;
  padding: 8px 10px;
  display: grid;
  text-align: center;
  z-index: 2;
}

.match-chip strong {
  font-family: 'Sora', sans-serif;
  color: var(--accent);
  line-height: 1;
}

.match-chip span {
  font-size: 10px;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.empty-state {
  text-align: center;
  padding: 24px 12px 4px;
}

.empty-state p {
  color: var(--text-secondary);
  margin-bottom: 14px;
}
</style>
