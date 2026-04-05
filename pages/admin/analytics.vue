<template>
  <section class="analytics-page">
    <div class="analytics-grid">
      <article class="panel">
        <header>
          <h2>Growth Trend</h2>
          <p>Monthly signups</p>
        </header>

        <svg viewBox="0 0 520 200" preserveAspectRatio="none" class="line-svg" v-if="growthSeries.length">
          <polyline :points="growthLinePoints" class="line" />
          <g>
            <circle
              v-for="(point, index) in growthPoints"
              :key="`trend-dot-${index}`"
              :cx="point.x"
              :cy="point.y"
              r="4"
              class="dot"
            />
          </g>
        </svg>

        <p v-else class="empty">No growth data available.</p>
      </article>

      <article class="panel">
        <header>
          <h2>Top Games</h2>
          <p>Install counts</p>
        </header>

        <div class="bars" v-if="topGames.length">
          <div v-for="item in topGames" :key="item.id" class="bar-row">
            <div class="bar-meta">
              <p>{{ item.label }}</p>
              <span>{{ item.value }}</span>
            </div>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: `${barWidth(item.value, maxTopGameValue)}%` }"></div>
            </div>
          </div>
        </div>

        <p v-else class="empty">No top game data available.</p>
      </article>

      <article class="panel pie-panel">
        <header>
          <h2>Category Split</h2>
          <p>Catalog mix</p>
        </header>

        <div v-if="categorySplit.length" class="pie-wrap">
          <div class="pie" :style="{ background: pieGradient }"></div>

          <ul class="legend">
            <li v-for="(item, index) in categorySplit" :key="item.label">
              <span class="swatch" :style="{ background: pieColors[index % pieColors.length] }"></span>
              <span>{{ item.label }}</span>
              <strong>{{ categoryPercent(item.value) }}%</strong>
            </li>
          </ul>
        </div>

        <p v-else class="empty">No category data available.</p>
      </article>
    </div>
  </section>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'admin-client'
})

const {
  growthSeries,
  topGames,
  categorySplit,
  fetchGrowthSeries,
  fetchTopGames,
  fetchCategorySplit
} = useAdmin()

const pieColors = ['#132E33', '#E06D3A', '#6B8B8C', '#B8C2C0', '#2F5E66', '#C85A2D']

const maxGrowthValue = computed(() => {
  if (!growthSeries.value.length) return 1
  return Math.max(...growthSeries.value.map((item) => item.value), 1)
})

const growthPoints = computed(() => {
  if (!growthSeries.value.length) return []

  return growthSeries.value.map((item, index) => {
    const denominator = Math.max(growthSeries.value.length - 1, 1)
    const x = 24 + (472 / denominator) * index
    const y = 180 - ((item.value / maxGrowthValue.value) * 150)

    return { x, y }
  })
})

const growthLinePoints = computed(() => growthPoints.value.map((item) => `${item.x},${item.y}`).join(' '))

const maxTopGameValue = computed(() => {
  if (!topGames.value.length) return 1
  return Math.max(...topGames.value.map((item) => item.value), 1)
})

const barWidth = (value, maxValue) => {
  if (!maxValue) return 0
  return Math.max(6, (value / maxValue) * 100)
}

const pieTotal = computed(() => categorySplit.value.reduce((sum, item) => sum + item.value, 0) || 1)

const categoryPercent = (value) => Math.round((value / pieTotal.value) * 100)

const pieGradient = computed(() => {
  if (!categorySplit.value.length) return '#B8C2C0'

  let current = 0
  const slices = categorySplit.value.map((item, index) => {
    const start = current
    const size = (item.value / pieTotal.value) * 100
    current += size
    return `${pieColors[index % pieColors.length]} ${start}% ${current}%`
  })

  return `conic-gradient(${slices.join(',')})`
})

onMounted(async () => {
  await Promise.all([
    fetchGrowthSeries(),
    fetchTopGames(),
    fetchCategorySplit()
  ])
})

useHead({ title: 'Analytics - Admin - VYRON' })
</script>

<style scoped>
.analytics-page {
  display: grid;
}

.analytics-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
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
  color: #132e33;
  font-size: 16px;
}

.panel p {
  color: #617170;
  font-size: 12px;
}

.line-svg {
  width: 100%;
  height: 220px;
}

.line {
  fill: none;
  stroke: #e06d3a;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.dot {
  fill: #132e33;
  stroke: #f0efe6;
  stroke-width: 2;
}

.bars {
  display: grid;
  gap: 12px;
}

.bar-row {
  display: grid;
  gap: 6px;
}

.bar-meta {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #132e33;
  font-size: 13px;
}

.bar-meta span {
  color: #617170;
}

.bar-track {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: rgba(19, 46, 51, 0.14);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #132e33, #e06d3a);
}

.pie-panel {
  grid-column: span 2;
}

.pie-wrap {
  display: grid;
  grid-template-columns: 180px 1fr;
  gap: 24px;
  align-items: center;
}

.pie {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  border: 8px solid rgba(19, 46, 51, 0.1);
}

.legend {
  list-style: none;
  display: grid;
  gap: 10px;
}

.legend li {
  display: grid;
  grid-template-columns: 14px 1fr auto;
  align-items: center;
  gap: 8px;
  color: #132e33;
  font-size: 13px;
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.legend strong {
  color: #617170;
}

.empty {
  min-height: 180px;
  display: grid;
  place-items: center;
}

@media (max-width: 1024px) {
  .analytics-grid {
    grid-template-columns: 1fr;
  }

  .pie-panel {
    grid-column: auto;
  }

  .pie-wrap {
    grid-template-columns: 1fr;
    justify-items: center;
  }

  .legend {
    width: 100%;
  }
}
</style>
