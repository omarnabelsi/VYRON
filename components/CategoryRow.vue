<template>
	<section class="category-row">
		<div class="container">
			<div class="row-header">
				<div class="row-title-container">
					<h2 class="row-title">{{ title }}</h2>
					<span class="row-count">{{ games.length }} games</span>
				</div>
				<div class="row-nav">
					<button class="nav-btn" :disabled="!canScrollLeft" @click="scrollLeft" aria-label="Scroll left">‹</button>
					<button class="nav-btn" :disabled="!canScrollRight" @click="scrollRight" aria-label="Scroll right">›</button>
				</div>
			</div>

			<div
				class="row-scroll-container"
				ref="scrollContainer"
				@scroll="updateScrollState"
				@mousedown="startDrag"
				@mousemove="onDrag"
				@mouseup="endDrag"
				@mouseleave="endDrag"
			>
				<div class="row-content">
					<GameCard v-for="game in games" :key="game.id" :game="game" class="row-item" />
				</div>
			</div>

			<div class="scroll-gradient left" :class="{ visible: canScrollLeft }"></div>
			<div class="scroll-gradient right" :class="{ visible: canScrollRight }"></div>
		</div>
	</section>
</template>

<script setup>
defineProps({
	title: {
		type: String,
		required: true
	},
	games: {
		type: Array,
		default: () => []
	}
})

const scrollContainer = ref(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(true)
const isDragging = ref(false)
const startX = ref(0)
const scrollLeftStart = ref(0)

const updateScrollState = () => {
	if (!scrollContainer.value) return

	const { scrollLeft, scrollWidth, clientWidth } = scrollContainer.value
	canScrollLeft.value = scrollLeft > 10
	canScrollRight.value = scrollLeft < scrollWidth - clientWidth - 10
}

const scrollLeft = () => {
	if (!scrollContainer.value) return
	scrollContainer.value.scrollBy({ left: -400, behavior: 'smooth' })
}

const scrollRight = () => {
	if (!scrollContainer.value) return
	scrollContainer.value.scrollBy({ left: 400, behavior: 'smooth' })
}

const startDrag = (e) => {
	if (!scrollContainer.value) return
	isDragging.value = true
	startX.value = e.pageX - scrollContainer.value.offsetLeft
	scrollLeftStart.value = scrollContainer.value.scrollLeft
	scrollContainer.value.style.cursor = 'grabbing'
}

const onDrag = (e) => {
	if (!isDragging.value || !scrollContainer.value) return
	e.preventDefault()
	const x = e.pageX - scrollContainer.value.offsetLeft
	const walk = (x - startX.value) * 1.5
	scrollContainer.value.scrollLeft = scrollLeftStart.value - walk
}

const endDrag = () => {
	isDragging.value = false
	if (scrollContainer.value) {
		scrollContainer.value.style.cursor = 'grab'
	}
}

onMounted(() => {
	updateScrollState()
})
</script>

<style scoped>
.category-row {
	margin-bottom: 60px;
	position: relative;
}

.row-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 24px;
}

.row-title-container {
	display: flex;
	align-items: baseline;
	gap: 16px;
}

.row-title {
	font-size: 28px;
	font-weight: 700;
}

.row-count {
	font-size: 14px;
	color: var(--text-muted);
}

.row-nav {
	display: flex;
	gap: 8px;
}

.nav-btn {
	width: 40px;
	height: 40px;
	border-radius: 10px;
	border: 1px solid var(--glass-border);
	background: var(--bg-secondary);
	color: var(--text-primary);
	cursor: pointer;
	transition: all 0.2s ease;
}

.nav-btn:hover:not(:disabled) {
	background: var(--accent);
}

.nav-btn:disabled {
	opacity: 0.3;
	cursor: not-allowed;
}

.row-scroll-container {
	overflow-x: auto;
	overflow-y: visible;
	cursor: grab;
	padding: 8px 0 16px;
	margin: -8px 0 -16px;
	scrollbar-width: none;
}

.row-scroll-container::-webkit-scrollbar {
	display: none;
}

.row-content {
	display: flex;
	gap: 20px;
	padding: 8px 4px;
}

.row-item {
	flex: 0 0 220px;
	min-width: 220px;
}

.scroll-gradient {
	position: absolute;
	top: 80px;
	bottom: 0;
	width: 100px;
	pointer-events: none;
	opacity: 0;
	transition: opacity 0.2s ease;
}

.scroll-gradient.visible {
	opacity: 1;
}

.scroll-gradient.left {
	left: 0;
	background: linear-gradient(90deg, var(--bg-primary) 0%, transparent 100%);
}

.scroll-gradient.right {
	right: 0;
	background: linear-gradient(-90deg, var(--bg-primary) 0%, transparent 100%);
}
</style>
