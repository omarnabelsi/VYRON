export const useTheme = () => {
  const theme = useState('theme', () => 'dark')
  const themeMode = useState('theme-mode', () => 'dark')
  const mediaWatcherBound = useState('theme-media-watcher-bound', () => false)

  const isDark = computed(() => theme.value === 'dark')

  const resolveSystemTheme = () => {
    if (!import.meta.client) return 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }

  const applyTheme = () => {
    if (!import.meta.client) return

    const nextTheme = themeMode.value === 'system' ? resolveSystemTheme() : themeMode.value
    theme.value = nextTheme
    document.documentElement.setAttribute('data-theme', nextTheme)
  }

  const initTheme = () => {
    if (import.meta.client) {
      const savedMode = localStorage.getItem('vyron-theme-mode')
      const legacyTheme = localStorage.getItem('vyron-theme')

      if (savedMode) {
        themeMode.value = savedMode
      } else if (legacyTheme) {
        themeMode.value = legacyTheme
      }

      applyTheme()

      if (!mediaWatcherBound.value) {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
        mediaQuery.addEventListener('change', () => {
          if (themeMode.value === 'system') {
            applyTheme()
          }
        })
        mediaWatcherBound.value = true
      }
    }
  }

  const setTheme = (mode) => {
    const nextMode = ['light', 'dark', 'system'].includes(mode) ? mode : 'dark'
    themeMode.value = nextMode

    if (import.meta.client) {
      localStorage.setItem('vyron-theme-mode', nextMode)
      if (nextMode !== 'system') {
        localStorage.setItem('vyron-theme', nextMode)
      }
      applyTheme()
    }
  }

  const toggleTheme = () => {
    const next = theme.value === 'dark' ? 'light' : 'dark'
    setTheme(next)
  }

  return {
    theme,
    themeMode,
    isDark,
    initTheme,
    setTheme,
    toggleTheme
  }
}
