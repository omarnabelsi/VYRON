<template>
	<section class="slider-section">
		<div class="container">
			<div class="head">
				<h2>{{ title }}</h2>
				<div class="controls">
					<button @click="scroll(-1)" aria-label="Scroll left">‹</button>
					<button @click="scroll(1)" aria-label="Scroll right">›</button>
				</div>
			</div>

			<div ref="trackRef" class="track">
				<div v-for="game in games" :key="game.id" class="item">
					<GameCard :game="game" />
				</div>
			</div>
		</div>
	</section>
</template>

<script setup>
const props = defineProps({
	title: {
		type: String,
		required: true
	},
	games: {
		type: Array,
		default: () => []
	}
})

const trackRef = ref(null)

const scroll = (direction) => {
	if (!trackRef.value) return

	const distance = trackRef.value.clientWidth * 0.8
	trackRef.value.scrollBy({
		left: distance * direction,
		behavior: 'smooth'
	})
}
</script>

<style scoped>
.slider-section {
	margin-bottom: 52px;
}

.head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 16px;
}

.head h2 {
	font-size: clamp(1.25rem, 2.6vw, 1.55rem);
	color: var(--text-primary);
}

.controls {
	display: flex;
	gap: 8px;
}

.controls button {
	width: 44px;
	height: 44px;
	border: 1px solid var(--glass-border);
	border-radius: 12px;
	color: var(--text-primary);
	background: var(--glass-bg);
	backdrop-filter: blur(12px);
	cursor: pointer;
	transition: all 0.3s ease;
	font-size: 20px;
	font-weight: bold;
}

.controls button:hover {
	border-color: var(--accent);
	box-shadow: var(--shadow-glow);
	background: color-mix(in srgb, var(--accent) 16%, transparent);
	transform: scale(1.08);
}

.track {
	display: flex;
	gap: 20px;
	overflow-x: auto;
	scroll-behavior: smooth;
	padding: 8px 2px 20px;
	scrollbar-width: thin;
	scrollbar-color: var(--accent) var(--bg-secondary);
}

.track::-webkit-scrollbar {
	height: 8px;
}

.track::-webkit-scrollbar-thumb {
	background: var(--accent);
	border-radius: 999px;
}

.item {
	flex: 0 0 min(320px, 88vw);
	transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.item:hover {
	filter: brightness(1.1);
}
</style>
