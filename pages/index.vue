<template>
	<div class="landing-page">
		<section class="landing-hero">
			<div class="hero-lights"></div>
			<div class="container hero-grid reveal">
				<div class="hero-copy">
					<span class="kicker">STARTUP EDITION</span>
					<h1>The Future of Gaming Platforms</h1>
					<p>
						VYRON combines premium game discovery, smart recommendations, and cloud-scale architecture into one modern product.
					</p>
					<div class="hero-actions">
						<NuxtLink to="/signup" class="btn btn-primary">Get Started</NuxtLink>
						<NuxtLink to="/store" class="btn btn-secondary">Explore Games</NuxtLink>
					</div>
					<div class="hero-metrics">
						<article>
							<strong>1.2M+</strong>
							<span>Monthly sessions</span>
						</article>
						<article>
							<strong>99.98%</strong>
							<span>Platform uptime</span>
						</article>
						<article>
							<strong>60ms</strong>
							<span>Average response</span>
						</article>
					</div>
				</div>

				<div class="hero-showcase">
					<div class="floating-card card-a">
						<NuxtImg :src="showcaseGames[0].image" :alt="showcaseGames[0].title" format="webp" quality="90" placeholder="blur" loading="lazy" />
					</div>
					<div class="floating-card card-b">
						<NuxtImg :src="showcaseGames[1].image" :alt="showcaseGames[1].title" format="webp" quality="90" placeholder="blur" loading="lazy" />
					</div>
					<div class="floating-card card-c">
						<NuxtImg :src="showcaseGames[2].image" :alt="showcaseGames[2].title" format="webp" quality="90" placeholder="blur" loading="lazy" />
					</div>
				</div>
			</div>
		</section>

		<section class="features container reveal">
			<div class="section-head">
				<h2>Built to scale like a real gaming startup</h2>
				<p>Every layer is designed to feel premium for users and practical for production teams.</p>
			</div>
			<div class="feature-grid">
				<article class="feature-card glass-card">
					<h3>Fast Performance</h3>
					<p>Optimized image delivery, lazy loading, and smooth transitions across desktop and mobile.</p>
				</article>
				<article class="feature-card glass-card">
					<h3>Smart Recommendations</h3>
					<p>AI-inspired game suggestions based on your library profile and genre affinity.</p>
				</article>
				<article class="feature-card glass-card">
					<h3>Huge Library</h3>
					<p>Curated titles with modern storefront UX and install-first journeys inspired by top platforms.</p>
				</article>
			</div>
		</section>

		<section class="showcase reveal">
			<div class="container">
				<div class="section-head">
					<h2>Product Showcase</h2>
					<p>Designed with cinematic visuals and SaaS-level structure.</p>
				</div>
				<div class="showcase-grid">
					<NuxtLink to="/store" class="shot glass-card" v-for="game in showcaseGames" :key="game.id">
						<NuxtImg :src="game.image" :alt="game.title" format="webp" quality="90" placeholder="blur" loading="lazy" />
						<div class="shot-overlay">
							<span>{{ game.title }}</span>
						</div>
					</NuxtLink>
				</div>
			</div>
		</section>

		<section class="testimonials container reveal">
			<div class="section-head">
				<h2>What Early Users Say</h2>
			</div>
			<div class="testimonial-grid">
				<article class="glass-card testimonial" v-for="item in testimonials" :key="item.name">
					<p>"{{ item.quote }}"</p>
					<strong>{{ item.name }}</strong>
					<span>{{ item.role }}</span>
				</article>
			</div>
		</section>

		<section class="pricing container reveal">
			<div class="section-head">
				<h2>Pricing</h2>
			</div>
			<div class="pricing-grid">
				<article class="glass-card plan">
					<h3>Free</h3>
					<p class="price">$0<span>/month</span></p>
					<ul>
						<li>Core store access</li>
						<li>Basic recommendations</li>
						<li>Community support</li>
					</ul>
				</article>
				<article class="glass-card plan featured">
					<h3>Pro Gamer</h3>
					<p class="price">$12<span>/month</span></p>
					<ul>
						<li>Priority recommendations</li>
						<li>Advanced profile insights</li>
						<li>Premium support</li>
					</ul>
				</article>
			</div>
		</section>

		<footer class="landing-footer">
			<div class="container footer-wrap">
				<div>
					<h4>VYRON</h4>
					<p>Modern gaming platform architecture for the next generation.</p>
				</div>
				<nav>
					<NuxtLink to="/store">Store</NuxtLink>
					<NuxtLink to="/signup">Sign Up</NuxtLink>
					<NuxtLink to="/login">Login</NuxtLink>
				</nav>
				<div class="socials">
					<a href="#" aria-label="Discord">Discord</a>
					<a href="#" aria-label="X">X</a>
					<a href="#" aria-label="GitHub">GitHub</a>
				</div>
			</div>
		</footer>
	</div>
</template>

<script setup>
import { games } from '~/data/games'

const showcaseGames = games.slice(0, 3)

const testimonials = [
	{
		name: 'Lena Ortiz',
		role: 'Indie Studio Founder',
		quote: 'VYRON feels like a premium product from day one. The browsing experience is unbelievably smooth.'
	},
	{
		name: 'Marcus Reed',
		role: 'Esports Coach',
		quote: 'The recommendation layer is the closest thing to a personal gaming curator I have used.'
	},
	{
		name: 'Yuna Park',
		role: 'Product Designer',
		quote: 'The UI quality looks fundable. This is portfolio work that actually feels market-ready.'
	}
]

const observeReveal = () => {
	const nodes = Array.from(document.querySelectorAll('.reveal'))
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible')
					observer.unobserve(entry.target)
				}
			})
		},
		{ threshold: 0.16 }
	)

	nodes.forEach((node) => observer.observe(node))
}

onMounted(() => {
	observeReveal()
})

useHead({
	title: 'VYRON - The Future of Gaming Platforms'
})
</script>

<style scoped>
.landing-page {
	min-height: 100vh;
	padding-bottom: 40px;
}

.landing-hero {
	position: relative;
	min-height: 100vh;
	display: grid;
	place-items: center;
	overflow: hidden;
}

.hero-lights {
	position: absolute;
	inset: 0;
	background:
		radial-gradient(circle at 12% 18%, var(--accent-glow-strong), transparent 26%),
		radial-gradient(circle at 82% 8%, color-mix(in srgb, var(--accent) 50%, transparent), transparent 34%),
		radial-gradient(circle at 80% 82%, rgba(255, 255, 255, 0.08), transparent 30%);
	filter: saturate(1.1);
}

.hero-grid {
	position: relative;
	z-index: 2;
	display: grid;
	gap: 34px;
	align-items: center;
	grid-template-columns: 1.1fr 1fr;
}

.kicker {
	display: inline-block;
	padding: 8px 14px;
	border: 1px solid var(--glass-border);
	border-radius: 999px;
	font-size: 11px;
	letter-spacing: 1.4px;
	margin-bottom: 16px;
}

.hero-copy h1 {
	font-size: clamp(2.35rem, 6.4vw, 4rem);
	line-height: 0.96;
	color: var(--text-primary);
	margin-bottom: 16px;
}

.hero-copy p {
	max-width: 56ch;
	color: var(--text-secondary);
	font-size: 14px;
	margin-bottom: 22px;
}

.hero-actions {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	margin-bottom: 24px;
}

.hero-metrics {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
}

.hero-metrics article {
	min-width: 120px;
	padding: 12px;
	border-radius: 14px;
	border: 1px solid var(--glass-border);
	background: var(--glass-bg);
}

.hero-metrics strong {
	display: block;
	font-family: 'Sora', sans-serif;
}

.hero-metrics span {
	font-size: 12px;
	color: var(--text-muted);
}

.hero-showcase {
	position: relative;
	height: min(68vh, 640px);
}

.floating-card {
	position: absolute;
	width: min(340px, 74%);
	border-radius: 18px;
	overflow: hidden;
	border: 1px solid var(--glass-border);
	box-shadow: var(--shadow-card-hover);
	animation: float-card 6s ease-in-out infinite;
}

.floating-card :deep(img) {
	width: 100%;
	height: 100%;
	object-fit: cover;
	object-position: center;
}

.card-a {
	top: 3%;
	left: 10%;
	z-index: 3;
}

.card-b {
	top: 30%;
	right: 2%;
	animation-delay: -1.5s;
}

.card-c {
	bottom: 2%;
	left: 22%;
	animation-delay: -3s;
}

@keyframes float-card {
	0%, 100% { transform: translateY(0px) rotate(0deg); }
	50% { transform: translateY(-12px) rotate(1deg); }
}

.section-head {
	text-align: center;
	max-width: 720px;
	margin: 0 auto 28px;
}

.section-head h2 {
	font-size: clamp(1.45rem, 3vw, 2rem);
	margin-bottom: 8px;
}

.section-head p {
	color: var(--text-secondary);
	font-size: 14px;
}

.features,
.testimonials,
.pricing {
	margin-top: 84px;
}

.feature-grid,
.testimonial-grid,
.pricing-grid {
	display: grid;
	gap: 18px;
	grid-template-columns: repeat(3, minmax(0, 1fr));
}

.feature-card,
.testimonial,
.plan {
	padding: 22px;
}

.feature-card p,
.testimonial span,
.plan li {
	color: var(--text-secondary);
}

.showcase {
	margin-top: 80px;
}

.showcase-grid {
	display: grid;
	gap: 18px;
	grid-template-columns: repeat(3, minmax(0, 1fr));
}

.shot {
	position: relative;
	overflow: hidden;
}

.shot :deep(img) {
	width: 100%;
	aspect-ratio: 16/9;
	object-fit: cover;
	object-position: center;
	transition: transform 0.45s ease;
}

.shot-overlay {
	position: absolute;
	inset: 0;
	display: grid;
	place-items: end start;
	padding: 16px;
	background: linear-gradient(180deg, transparent 35%, rgba(0, 0, 0, 0.75));
}

.shot:hover :deep(img) {
	transform: scale(1.08);
}

.plan .price {
	font-size: 38px;
	font-family: 'Sora', sans-serif;
	margin: 8px 0 12px;
}

.plan .price span {
	font-size: 14px;
	color: var(--text-muted);
}

.plan ul {
	list-style: none;
	display: grid;
	gap: 8px;
}

.featured {
	border-color: var(--accent);
	box-shadow: var(--shadow-glow);
}

.landing-footer {
	margin-top: 90px;
	border-top: 1px solid var(--glass-border);
}

.footer-wrap {
	padding: 24px 0;
	display: flex;
	flex-wrap: wrap;
	justify-content: space-between;
	gap: 20px;
}

.footer-wrap h4 {
	margin-bottom: 6px;
}

.footer-wrap p,
.footer-wrap a {
	color: var(--text-secondary);
}

.footer-wrap nav,
.socials {
	display: flex;
	gap: 14px;
	align-items: center;
}

.reveal {
	opacity: 0;
	transform: translateY(24px);
	transition: opacity 0.7s ease, transform 0.7s ease;
}

.reveal.is-visible {
	opacity: 1;
	transform: translateY(0);
}

@media (max-width: 1024px) {
	.hero-grid,
	.feature-grid,
	.testimonial-grid,
	.pricing-grid,
	.showcase-grid {
		grid-template-columns: 1fr;
	}

	.hero-showcase {
		height: 380px;
	}

	.floating-card {
		width: min(300px, 80%);
	}
}
</style>
