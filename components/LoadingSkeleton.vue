<template>
  <div class="skeleton-card">
    <div class="skeleton-image skeleton"></div>
    <div class="skeleton-info">
      <div class="skeleton-title skeleton"></div>
      <div class="skeleton-row">
        <div class="skeleton-rating skeleton"></div>
        <div class="skeleton-price skeleton"></div>
      </div>
      <div class="skeleton-tags">
        <div class="skeleton-tag skeleton"></div>
        <div class="skeleton-tag skeleton"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-card {
  background: var(--bg-secondary);
  border-radius: 16px;
  overflow: hidden;
}

.skeleton-image {
  aspect-ratio: 3/4;
}

.skeleton-info {
  padding: 16px;
}

.skeleton-title {
  height: 20px;
  margin-bottom: 12px;
  border-radius: 6px;
}

.skeleton-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
}

.skeleton-rating {
  width: 50px;
  height: 16px;
  border-radius: 4px;
}

.skeleton-price {
  width: 60px;
  height: 16px;
  border-radius: 4px;
}

.skeleton-tags {
  display: flex;
  gap: 6px;
}

.skeleton-tag {
  width: 50px;
  height: 20px;
  border-radius: 4px;
}
</style>
