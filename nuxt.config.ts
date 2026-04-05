import { defineNuxtConfig } from 'nuxt/config'

export default defineNuxtConfig({
  ssr: true,
  modules: ['@nuxt/image'],
  runtimeConfig: {
    public: {
      supabaseUrl: process.env.NUXT_PUBLIC_SUPABASE_URL || '',
      supabaseAnonKey: process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || ''
    }
  },
  image: {
    quality: 90,
    format: ['webp'],
    domains: ['cdn.cloudflare.steamstatic.com', 'images4.alphacoders.com', 'images6.alphacoders.com']
  },
  nitro: {
    preset: process.env.NITRO_PRESET || 'netlify'
  },
  app: {
    head: {
      title: 'VYRON - Next Gen Play',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'VYRON - The premium gaming platform. Discover and play the best games.' },
        { name: 'theme-color', content: '#0B0B0F' }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Sora:wght@500;600;700;800&display=swap' }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  css: ['~/assets/css/main.css'],
  compatibilityDate: '2024-01-01'
})
