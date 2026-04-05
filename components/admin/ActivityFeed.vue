<template>
  <section class="activity-card">
    <header class="card-header">
      <h3>Recent Activity</h3>
      <span class="count">{{ activities.length }}</span>
    </header>

    <ul v-if="activities.length" class="activity-list">
      <li v-for="item in activities" :key="item.id" class="activity-item">
        <span class="dot" :class="item.type"></span>
        <div class="copy">
          <p class="title">{{ item.title }}</p>
          <p class="description">{{ item.description }}</p>
        </div>
        <time class="time">{{ formatTime(item.created_at) }}</time>
      </li>
    </ul>

    <p v-else class="empty">No recent activity yet.</p>
  </section>
</template>

<script setup>
defineProps({
  activities: {
    type: Array,
    default: () => []
  }
})

const formatTime = (value) => {
  if (!value) return 'just now'

  const date = new Date(value)
  const diff = Math.floor((Date.now() - date.getTime()) / 1000)

  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
</script>

<style scoped>
.activity-card {
  background: #f0efe6;
  border-radius: 14px;
  border: 1px solid rgba(19, 46, 51, 0.14);
  padding: 18px;
  box-shadow: 0 8px 18px rgba(19, 46, 51, 0.06);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.card-header h3 {
  font-size: 16px;
  font-weight: 700;
  color: #132e33;
}

.count {
  min-width: 30px;
  height: 24px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  font-size: 12px;
  color: #132e33;
  border: 1px solid rgba(19, 46, 51, 0.18);
}

.activity-list {
  list-style: none;
  display: grid;
  gap: 12px;
}

.activity-item {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: flex-start;
  gap: 10px;
  border-bottom: 1px solid rgba(19, 46, 51, 0.08);
  padding-bottom: 12px;
}

.activity-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-top: 7px;
  background: #b8c2c0;
}

.dot.user {
  background: #1f8d64;
}

.dot.install {
  background: #e06d3a;
}

.dot.game {
  background: #2f6f7a;
}

.copy {
  min-width: 0;
}

.title {
  font-size: 13px;
  font-weight: 600;
  color: #132e33;
  margin-bottom: 2px;
}

.description {
  font-size: 12px;
  color: #617170;
}

.time {
  font-size: 11px;
  color: #7f8e8d;
}

.empty {
  color: #617170;
  font-size: 13px;
}
</style>
