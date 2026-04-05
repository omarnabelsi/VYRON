<template>
  <section class="dashboard-page">
    <div class="stats-grid">
      <AdminStatCard label="Total Users" :value="stats.totalUsers" hint="All registered users" tone="neutral">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
          </svg>
        </template>
      </AdminStatCard>

      <AdminStatCard label="Total Games" :value="stats.totalGames" hint="Live catalog size" tone="neutral">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="8" width="18" height="11" rx="4" />
            <path d="M8 13H6m1-1v2m8-1h.01M18 12h.01" />
          </svg>
        </template>
      </AdminStatCard>

      <AdminStatCard label="Total Downloads" :value="stats.totalDownloads" hint="Library installs + manual" tone="success">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <path d="M7 10l5 5 5-5" />
            <path d="M12 15V3" />
          </svg>
        </template>
      </AdminStatCard>

      <AdminStatCard label="Revenue" :value="revenueFormatted" hint="Estimated from installs" tone="warning">
        <template #icon>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="1" x2="12" y2="23" />
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7H14.5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
        </template>
      </AdminStatCard>
    </div>

    <div class="chart-grid">
      <article class="panel line-panel">
        <header>
          <h2>User Growth</h2>
          <p>Last 6 months</p>
        </header>

        <svg viewBox="0 0 520 200" preserveAspectRatio="none" class="line-svg" v-if="growthSeries.length">
          <polyline :points="growthLinePoints" class="line" />
          <g>
            <circle
              v-for="(point, index) in growthPoints"
              :key="`growth-${index}`"
              :cx="point.x"
              :cy="point.y"
              r="4"
              class="dot"
            />
          </g>
        </svg>

        <div class="axis" v-if="growthSeries.length">
          <span v-for="item in growthSeries" :key="item.label">{{ item.label }}</span>
        </div>

        <p v-else class="empty">No growth data yet.</p>
      </article>

      <article class="panel bar-panel">
        <header>
          <h2>Game Installs</h2>
          <p>Monthly distribution</p>
        </header>

        <div class="bars" v-if="installSeries.length">
          <div v-for="item in installSeries" :key="item.label" class="bar-item">
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: `${barHeight(item.value, maxInstallValue)}%` }"></div>
            </div>
            <span class="bar-label">{{ item.label }}</span>
            <span class="bar-value">{{ item.value }}</span>
          </div>
        </div>

        <p v-else class="empty">No install data yet.</p>
      </article>

      <AdminActivityFeed class="activity-panel" :activities="activities" />
    </div>
  </section>
</template>

<script setup>
definePageMeta({
  layout: 'admin',
  middleware: 'admin-client'
})

const {
  stats,
  activities,
  growthSeries,
  installSeries,
  revenueFormatted,
  refreshDashboard
} = useAdmin()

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

const maxInstallValue = computed(() => {
  if (!installSeries.value.length) return 1
  return Math.max(...installSeries.value.map((item) => item.value), 1)
})

const barHeight = (value, maxValue) => {
  if (!maxValue) return 0
  return Math.max(8, (value / maxValue) * 100)
}

onMounted(async () => {
  await refreshDashboard()
})

useHead({ title: 'Admin Dashboard - VYRON' })
</script>

<style scoped>
.dashboard-page {
  display: grid;
  gap: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.chart-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 340px;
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
  margin-bottom: 16px;
}

.panel h2 {
  font-size: 16px;
  color: #132e33;
}

.panel p {
  font-size: 12px;
  color: #617170;
}

.line-svg {
  width: 100%;
  height: 200px;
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

.axis {
  margin-top: 8px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 4px;
}

.axis span {
  font-size: 11px;
  color: #617170;
  text-align: center;
}

.bars {
  min-height: 220px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
  align-items: end;
}

.bar-item {
  display: grid;
  gap: 6px;
  justify-items: center;
}

.bar-track {
  height: 160px;
  width: 28px;
  border-radius: 10px;
  background: rgba(19, 46, 51, 0.12);
  display: flex;
  align-items: flex-end;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, #e06d3a 0%, #b65229 100%);
  border-radius: 10px 10px 0 0;
  transition: height 0.2s ease;
}

.bar-label,
.bar-value {
  font-size: 11px;
  color: #617170;
}

.bar-value {
  color: #132e33;
  font-weight: 600;
}

.empty {
  min-height: 180px;
  display: grid;
  place-items: center;
}

@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .chart-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .bars {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>
