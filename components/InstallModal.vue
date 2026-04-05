<template>
	<Teleport to="body">
		<Transition name="modal">
			<div v-if="show" class="modal-overlay" @click.self="closeIfComplete">
				<div class="modal">
					<div class="modal-glow"></div>

					<button class="modal-close" @click="closeIfComplete" :disabled="!isComplete">
						<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
							<line x1="18" y1="6" x2="6" y2="18"/>
							<line x1="6" y1="6" x2="18" y2="18"/>
						</svg>
					</button>

					<div class="modal-header">
						<div class="image-wrapper">
							<NuxtImg
								:src="game.image"
								:alt="game.title"
								class="modal-image"
								format="webp"
								quality="90"
								placeholder="blur"
								loading="lazy"
							/>
							<div class="image-overlay"></div>
							<div class="status-icon" :class="statusClass">
								<svg v-if="isComplete" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
									<polyline points="20 6 9 17 4 12"/>
								</svg>
								<div v-else class="spinner"></div>
							</div>
						</div>
					</div>

					<div class="modal-content">
						<span class="game-category">{{ game.category }}</span>
						<h3 class="modal-title">{{ game.title }}</h3>
						<p class="modal-status">{{ statusText }}</p>

						<div class="progress-section">
							<div class="progress-bar">
								<div class="progress-fill" :style="{ width: progress + '%' }">
									<div class="progress-glow"></div>
								</div>
							</div>

							<div class="progress-stats">
								<div class="stat">
									<span class="stat-value">{{ progress }}%</span>
									<span class="stat-label">Progress</span>
								</div>
								<div class="stat">
									<span class="stat-value">{{ speed }}</span>
									<span class="stat-label">MB/s</span>
								</div>
								<div class="stat">
									<span class="stat-value">{{ downloadedSize }}</span>
									<span class="stat-label">Downloaded</span>
								</div>
							</div>
						</div>

						<Transition name="fade">
							<div v-if="isComplete" class="complete-section">
								<div class="complete-icon">
									<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
										<polyline points="20 6 9 17 4 12"/>
									</svg>
								</div>
								<div class="complete-text">
									<span class="complete-title">Installation Complete!</span>
									<span class="complete-subtitle">Added to your library</span>
								</div>
							</div>
						</Transition>
					</div>

					<div class="modal-footer">
						<button
							v-if="isComplete"
							class="btn btn-primary btn-full"
							@click="close"
						>
							<svg viewBox="0 0 24 24" fill="currentColor">
								<polygon points="5 3 19 12 5 21 5 3"/>
							</svg>
							Launch Game
						</button>
						<div v-else class="loading-actions">
							<span class="loading-text">
								<span class="loading-dot"></span>
								{{ statusText }}
							</span>
						</div>
					</div>
				</div>
			</div>
		</Transition>
	</Teleport>
</template>

<script setup>
const props = defineProps({
	show: Boolean,
	game: Object
})

const emit = defineEmits(['close', 'complete'])

const progress = ref(0)
const speed = ref(0)
const statusText = ref('Preparing')
const isComplete = ref(false)
const downloadedSize = ref('0 MB')
let startDelayTimer = null
let downloadInterval = null

const statusClass = computed(() => ({
	loading: !isComplete.value,
	complete: isComplete.value
}))

watch(() => props.show, (newVal) => {
	if (newVal) {
		startDownload()
	} else {
		clearTimers()
		resetState()
	}
})

const startDownload = () => {
	clearTimers()
	progress.value = 0
	isComplete.value = false
	statusText.value = 'Preparing'
	downloadedSize.value = '0 MB'
	speed.value = 0

	const totalDurationMs = 3500 + Math.floor(Math.random() * 1500)
	const tickMs = 120
	const totalTicks = Math.ceil(totalDurationMs / tickMs)
	let ticks = 0
	const totalSizeGb = (35 + Math.random() * 45)

	startDelayTimer = setTimeout(() => {
		statusText.value = 'Downloading'

		downloadInterval = setInterval(() => {
			ticks += 1
			progress.value = Math.min(100, Math.round((ticks / totalTicks) * 100))
			speed.value = (55 + Math.random() * 90).toFixed(1)

			const downloaded = (totalSizeGb * progress.value / 100).toFixed(1)
			downloadedSize.value = `${downloaded} GB`

			if (progress.value >= 35 && progress.value < 75) {
				statusText.value = 'Installing'
			} else if (progress.value >= 75 && progress.value < 96) {
				statusText.value = 'Verifying'
			} else if (progress.value >= 96 && progress.value < 100) {
				statusText.value = 'Finalizing'
			}

			if (progress.value >= 100) {
				clearTimers()
				isComplete.value = true
				statusText.value = 'Complete'
				speed.value = 0
				emit('complete')
			}
		}, tickMs)
	}, 250)
}

const clearTimers = () => {
	if (startDelayTimer) {
		clearTimeout(startDelayTimer)
		startDelayTimer = null
	}

	if (downloadInterval) {
		clearInterval(downloadInterval)
		downloadInterval = null
	}
}

const resetState = () => {
	progress.value = 0
	speed.value = 0
	statusText.value = 'Preparing'
	isComplete.value = false
	downloadedSize.value = '0 MB'
}

const close = () => {
	emit('close')
}

const closeIfComplete = () => {
	if (isComplete.value) {
		close()
	}
}

onUnmounted(() => {
	clearTimers()
})
</script>

<style scoped>
.modal-overlay {
	position: fixed;
	inset: 0;
	background: rgba(0, 0, 0, 0.85);
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 200;
	backdrop-filter: blur(10px);
	-webkit-backdrop-filter: blur(10px);
}

.modal {
	position: relative;
	background: var(--bg-secondary);
	border-radius: 28px;
	border: 1px solid var(--glass-border);
	width: 90%;
	max-width: 440px;
	overflow: hidden;
	box-shadow: 0 24px 70px rgba(0, 0, 0, 0.45), 0 0 24px color-mix(in srgb, var(--accent) 24%, transparent);
}

.modal-glow {
	position: absolute;
	top: 0;
	left: 50%;
	transform: translateX(-50%);
	width: 200px;
	height: 200px;
	background: var(--accent);
	filter: blur(100px);
	opacity: 0.3;
	pointer-events: none;
}

.modal-close {
	position: absolute;
	top: 16px;
	right: 16px;
	width: 36px;
	height: 36px;
	background: rgba(255, 255, 255, 0.1);
	border: none;
	border-radius: 10px;
	display: flex;
	align-items: center;
	justify-content: center;
	cursor: pointer;
	z-index: 10;
	transition: all 0.3s ease;
}

.modal-close:disabled {
	opacity: 0.3;
	cursor: not-allowed;
}

.modal-close:not(:disabled):hover {
	background: rgba(255, 255, 255, 0.2);
}

.modal-close svg {
	width: 18px;
	height: 18px;
	color: var(--text-secondary);
}

.modal-header {
	position: relative;
}

.image-wrapper {
	position: relative;
	aspect-ratio: 16/9;
	overflow: hidden;
}

.modal-image {
	width: 100%;
	height: 100%;
	object-fit: cover;
	object-position: center;
}

.image-overlay {
	position: absolute;
	inset: 0;
	background: linear-gradient(180deg, transparent 50%, var(--bg-secondary) 100%);
}

.status-icon {
	position: absolute;
	bottom: -28px;
	left: 50%;
	transform: translateX(-50%);
	width: 56px;
	height: 56px;
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	z-index: 5;
}

.status-icon.loading {
	background: var(--bg-tertiary);
	border: 3px solid var(--accent);
}

.status-icon.complete {
	background: #22C55E;
	border: none;
	animation: pop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes pop {
	0% { transform: translateX(-50%) scale(0); }
	100% { transform: translateX(-50%) scale(1); }
}

.status-icon svg {
	width: 28px;
	height: 28px;
	color: white;
}

.spinner {
	width: 24px;
	height: 24px;
	border: 3px solid transparent;
	border-top-color: var(--accent);
	border-radius: 50%;
	animation: spin 1s linear infinite;
}

@keyframes spin {
	to { transform: rotate(360deg); }
}

.modal-content {
	padding: 40px 24px 24px;
	text-align: center;
}

.game-category {
	display: inline-block;
	padding: 4px 12px;
	background: var(--gradient-subtle);
	border: 1px solid var(--glass-border);
	border-radius: 20px;
	font-size: 11px;
	font-weight: 600;
	text-transform: uppercase;
	letter-spacing: 1px;
	color: var(--accent);
	margin-bottom: 12px;
}

.modal-title {
	font-size: 22px;
	font-weight: 700;
	margin-bottom: 6px;
}

.modal-status {
	font-size: 14px;
	color: var(--accent);
	margin-bottom: 24px;
}

.progress-section {
	margin-bottom: 24px;
}

.progress-bar {
	height: 12px;
	background: var(--bg-tertiary);
	border-radius: 6px;
	overflow: hidden;
	margin-bottom: 18px;
	box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.4);
}

.progress-fill {
	height: 100%;
	background: var(--gradient);
	position: relative;
	transition: width 0.2s ease;
	box-shadow: 0 0 12px color-mix(in srgb, var(--accent) 40%, transparent);
}

.progress-glow {
	position: absolute;
	inset: 0;
	background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.35), transparent);
	animation: shimmer 1.2s linear infinite;
}

@keyframes shimmer {
	from { transform: translateX(-100%); }
	to { transform: translateX(100%); }
}

.progress-stats {
	display: grid;
	grid-template-columns: repeat(3, 1fr);
	gap: 10px;
}

.stat {
	display: flex;
	flex-direction: column;
	gap: 2px;
}

.stat-value {
	font-size: 14px;
	font-weight: 700;
}

.stat-label {
	font-size: 11px;
	color: var(--text-muted);
	text-transform: uppercase;
	letter-spacing: 0.6px;
}

.complete-section {
	margin-top: 4px;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 12px;
}

.complete-icon {
	width: 34px;
	height: 34px;
	border-radius: 50%;
	background: rgba(34, 197, 94, 0.2);
	display: grid;
	place-items: center;
	color: #22C55E;
}

.complete-icon svg {
	width: 18px;
	height: 18px;
}

.complete-text {
	display: flex;
	flex-direction: column;
	align-items: flex-start;
}

.complete-title {
	font-size: 14px;
	font-weight: 700;
}

.complete-subtitle {
	font-size: 12px;
	color: var(--text-secondary);
}

.modal-footer {
	padding: 0 24px 24px;
}

.btn-full {
	width: 100%;
}

.loading-actions {
	text-align: center;
}

.loading-text {
	font-size: 13px;
	color: var(--text-secondary);
	display: inline-flex;
	align-items: center;
	gap: 8px;
}

.loading-dot {
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background: var(--accent);
	animation: blink 1s ease-in-out infinite;
}

@keyframes blink {
	0%, 100% { opacity: 0.3; }
	50% { opacity: 1; }
}
</style>
