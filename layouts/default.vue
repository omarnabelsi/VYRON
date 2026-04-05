<template>
	<div class="app-layout" :class="{ 'theme-transitioning': isThemeTransitioning }">
		<div class="background-effects">
			<div class="gradient-orb orb-1"></div>
			<div class="gradient-orb orb-2"></div>
			<div class="gradient-orb orb-3"></div>
			<div class="grid-overlay"></div>
		</div>

		<Navbar />

		<main class="main-content">
			<section v-if="showMaintenance" class="maintenance-wrap container">
				<div class="maintenance-card">
					<p class="maintenance-label">Maintenance Mode</p>
					<h1>We are improving VYRON right now</h1>
					<p>
						The platform is temporarily unavailable while updates are being applied.
						Please check back shortly.
					</p>
				</div>
			</section>
			<slot v-else />
		</main>
	</div>
</template>

<script setup>
const route = useRoute()
const { initTheme } = useTheme()
const { initLibrary } = useLibrary()
const { initAuth, isAdmin } = useAuth()
const { settings, fetchSettings } = useAdmin()

const isThemeTransitioning = ref(false)

const canBypassMaintenance = computed(() => {
	return route.path.startsWith('/login') || route.path.startsWith('/signup')
})

const showMaintenance = computed(() => {
	const maintenanceEnabled = Boolean(settings.value?.feature_flags?.maintenance_mode)
	if (!maintenanceEnabled) return false
	if (canBypassMaintenance.value) return false
	if (isAdmin.value) return false
	return true
})

onMounted(() => {
	initTheme()
	initAuth().then(async () => {
		initLibrary()
		await fetchSettings()
	})
})
</script>

<style scoped>
.app-layout {
	min-height: 100vh;
	position: relative;
	display: flex;
	flex-direction: column;
}

.theme-transitioning * {
	transition-duration: 0.5s !important;
}

.background-effects {
	position: fixed;
	inset: 0;
	pointer-events: none;
	z-index: -1;
	overflow: hidden;
}

.gradient-orb {
	position: absolute;
	border-radius: 50%;
	filter: blur(140px);
	opacity: 0.28;
	animation: float-orb 28s ease-in-out infinite;
	will-change: transform;
}

.orb-1 {
	width: 700px;
	height: 700px;
	background: var(--accent);
	top: -250px;
	right: -250px;
}

.orb-2 {
	width: 600px;
	height: 600px;
	background: var(--accent-light);
	bottom: 15%;
	left: -200px;
	animation-delay: -8s;
}

.orb-3 {
	width: 500px;
	height: 500px;
	background: var(--accent);
	bottom: -120px;
	right: 25%;
	animation-delay: -16s;
}

@keyframes float-orb {
	0%, 100% {
		transform: translate(0, 0) scale(1);
	}
	25% {
		transform: translate(60px, -50px) scale(1.15);
	}
	50% {
		transform: translate(-30px, 40px) scale(0.95);
	}
	75% {
		transform: translate(40px, 30px) scale(1.08);
	}
}

.grid-overlay {
	position: absolute;
	inset: 0;
	background-image:
		linear-gradient(var(--glass-border) 1px, transparent 1px),
		linear-gradient(90deg, var(--glass-border) 1px, transparent 1px);
	background-size: 60px 60px;
	opacity: 0.35;
	mask-image: radial-gradient(ellipse at center, black 0%, transparent 75%);
	-webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 75%);
}

.main-content {
	flex: 1;
}

.maintenance-wrap {
	min-height: calc(100vh - 120px);
	display: grid;
	place-items: center;
	padding: 100px 0;
}

.maintenance-card {
	width: min(680px, 100%);
	border-radius: 20px;
	padding: 28px;
	background: var(--glass-bg);
	border: 1px solid var(--glass-border);
	box-shadow: var(--shadow-card);
	text-align: center;
}

.maintenance-label {
	font-size: 12px;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--accent);
	font-weight: 700;
	margin-bottom: 8px;
}

.maintenance-card h1 {
	font-size: clamp(28px, 4vw, 38px);
	margin-bottom: 10px;
}

.maintenance-card p {
	color: var(--text-secondary);
}

@media (max-width: 768px) {
	.gradient-orb {
		opacity: 0.15;
	}
}
</style>
