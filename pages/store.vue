<template>
  <div class="store-page">
    <HeroSection />

    <div class="store-content container">
      <section v-if="isLoading" class="loading-grid">
        <LoadingSkeleton v-for="index in 6" :key="index" />
      </section>

      <section v-else>
        <FeaturedSlider title="Trending" :games="trendingGames" />
        <FeaturedSlider title="Top Sellers" :games="topSellerGames" />
        <FeaturedSlider title="New Releases" :games="newReleaseGames" />
        <RecommendationSection />
      </section>
    </div>
  </div>
</template>

<script setup>
import { trendingGames, topSellerGames, newReleaseGames } from '~/data/games'

const isLoading = ref(true)

onMounted(() => {
  setTimeout(() => {
    isLoading.value = false
  }, 700)
})

useHead({
  title: 'VYRON Store - Premium Game Discovery'
})
</script>

<style scoped>
.store-page {
  min-height: 100vh;
}

.store-content {
  padding: 82px 0 60px;
  margin-top: -100px;
  position: relative;
  z-index: 10;
}

.loading-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

@media (max-width: 768px) {
  .store-content {
    margin-top: -60px;
  }
}
</style>
