const defaultSettings = {
  site_name: 'VYRON',
  feature_flags: {
    maintenance_mode: false,
    beta_checkout: true,
    recommendations_enabled: true
  },
  theme: 'system',
  admin_email: ''
}

const MOCK_SETTINGS_KEY = 'vyron_admin_settings'

const monthKey = (dateValue) => {
  const date = new Date(dateValue)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

const monthLabel = (key) => {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleString('en-US', {
    month: 'short'
  })
}

const createMonthsWindow = (length = 6) => {
  const now = new Date()
  const items = []

  for (let i = length - 1; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
    items.push(monthKey(date))
  }

  return items
}

export const useAdmin = () => {
  const { $supabase } = useNuxtApp()

  const stats = useState('admin-stats', () => ({
    totalUsers: 0,
    totalGames: 0,
    totalDownloads: 0,
    revenue: 0
  }))

  const activities = useState('admin-activities', () => [])
  const notifications = useState('admin-notifications', () => [])
  const growthSeries = useState('admin-growth-series', () => [])
  const installSeries = useState('admin-install-series', () => [])
  const topGames = useState('admin-top-games', () => [])
  const categorySplit = useState('admin-category-split', () => [])
  const settings = useState('admin-settings', () => ({ ...defaultSettings }))

  const isLoading = useState('admin-loading', () => false)

  const loadMockSettings = () => {
    if (!import.meta.client) {
      return { ...defaultSettings }
    }

    const raw = localStorage.getItem(MOCK_SETTINGS_KEY)
    if (!raw) {
      return { ...defaultSettings }
    }

    try {
      const parsed = JSON.parse(raw)
      return {
        ...defaultSettings,
        ...parsed,
        feature_flags: {
          ...defaultSettings.feature_flags,
          ...(parsed.feature_flags || {})
        }
      }
    } catch {
      localStorage.removeItem(MOCK_SETTINGS_KEY)
      return { ...defaultSettings }
    }
  }

  const persistMockSettings = (value) => {
    if (!import.meta.client) return
    localStorage.setItem(MOCK_SETTINGS_KEY, JSON.stringify(value))
  }

  const fetchDashboardStats = async () => {
    if (!$supabase) return

    const [profilesResult, gamesResult, libraryResult] = await Promise.all([
      $supabase.from('profiles').select('id', { count: 'exact', head: true }),
      $supabase.from('games').select('id, downloads, price', { count: 'exact' }),
      $supabase.from('user_library').select('game_id')
    ])

    const totalUsers = profilesResult.count || 0
    const gameRows = gamesResult.data || []
    const totalGames = gamesResult.count || gameRows.length

    const priceMap = new Map(gameRows.map((item) => [Number(item.id), Number(item.price || 0)]))
    const purchases = libraryResult.data || []

    let revenue = 0
    for (const item of purchases) {
      revenue += priceMap.get(Number(item.game_id)) || 0
    }

    const manualDownloads = gameRows.reduce((sum, item) => sum + Number(item.downloads || 0), 0)
    const totalDownloads = manualDownloads + purchases.length

    stats.value = {
      totalUsers,
      totalGames,
      totalDownloads,
      revenue
    }
  }

  const fetchActivities = async (limit = 10) => {
    if (!$supabase) {
      activities.value = []
      return
    }

    const [adminResult, profilesResult, installsResult, gamesResult] = await Promise.all([
      $supabase
        .from('admin_activity')
        .select('id, type, title, description, created_at, metadata')
        .order('created_at', { ascending: false })
        .limit(limit),
      $supabase
        .from('profiles')
        .select('id, username, email, created_at')
        .order('created_at', { ascending: false })
        .limit(limit),
      $supabase
        .from('user_library')
        .select('user_id, game_id, created_at')
        .order('created_at', { ascending: false })
        .limit(limit),
      $supabase.from('games').select('id, title')
    ])

    const gameMap = new Map((gamesResult.data || []).map((game) => [Number(game.id), game.title]))
    const profileMap = new Map((profilesResult.data || []).map((user) => [user.id, user]))

    const adminEntries = (adminResult.data || []).map((entry) => ({
      ...entry,
      id: `admin-${entry.id}`
    }))

    const userEntries = (profilesResult.data || []).map((entry) => ({
      id: `user-${entry.id}`,
      type: 'user',
      title: 'New user joined',
      description: `${entry.username || entry.email || 'A user'} created an account.`,
      created_at: entry.created_at,
      metadata: {
        user_id: entry.id
      }
    }))

    const installEntries = (installsResult.data || []).map((entry, index) => {
      const actor = profileMap.get(entry.user_id)
      const actorName = actor?.username || actor?.email || 'A user'
      const gameTitle = gameMap.get(Number(entry.game_id)) || `Game #${entry.game_id}`

      return {
        id: `install-${entry.user_id}-${entry.game_id}-${index}`,
        type: 'install',
        title: 'Game installed',
        description: `${actorName} installed ${gameTitle}.`,
        created_at: entry.created_at,
        metadata: {
          user_id: entry.user_id,
          game_id: entry.game_id
        }
      }
    })

    activities.value = [...adminEntries, ...userEntries, ...installEntries]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit)
  }

  const refreshNotifications = async () => {
    await fetchActivities(6)
    notifications.value = (activities.value || []).map((item, index) => ({
      ...item,
      read: index > 1
    }))
  }

  const logActivity = async ({ type = 'game', title = 'Activity', description = '', metadata = {} }) => {
    const payload = {
      type,
      title,
      description,
      metadata
    }

    const localEntry = {
      id: `local-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString()
    }

    activities.value = [localEntry, ...activities.value].slice(0, 20)
    notifications.value = [{ ...localEntry, read: false }, ...notifications.value].slice(0, 10)

    if (!$supabase) return

    await $supabase.from('admin_activity').insert(payload)
  }

  const fetchGrowthSeries = async () => {
    if (!$supabase) {
      growthSeries.value = []
      return
    }

    const { data } = await $supabase.from('profiles').select('created_at')
    const buckets = new Map()
    const months = createMonthsWindow(6)

    months.forEach((month) => buckets.set(month, 0))

    for (const item of data || []) {
      const key = monthKey(item.created_at)
      if (!buckets.has(key)) continue
      buckets.set(key, (buckets.get(key) || 0) + 1)
    }

    growthSeries.value = months.map((key) => ({
      label: monthLabel(key),
      value: buckets.get(key) || 0
    }))
  }

  const fetchInstallSeries = async () => {
    if (!$supabase) {
      installSeries.value = []
      return
    }

    const { data } = await $supabase.from('user_library').select('created_at')
    const buckets = new Map()
    const months = createMonthsWindow(6)

    months.forEach((month) => buckets.set(month, 0))

    for (const item of data || []) {
      const key = monthKey(item.created_at)
      if (!buckets.has(key)) continue
      buckets.set(key, (buckets.get(key) || 0) + 1)
    }

    installSeries.value = months.map((key) => ({
      label: monthLabel(key),
      value: buckets.get(key) || 0
    }))
  }

  const fetchTopGames = async () => {
    if (!$supabase) {
      topGames.value = []
      return
    }

    const [gamesResult, installsResult] = await Promise.all([
      $supabase.from('games').select('id, title, category'),
      $supabase.from('user_library').select('game_id')
    ])

    const installsMap = new Map()
    for (const item of installsResult.data || []) {
      const key = Number(item.game_id)
      installsMap.set(key, (installsMap.get(key) || 0) + 1)
    }

    topGames.value = (gamesResult.data || [])
      .map((game) => ({
        id: game.id,
        label: game.title,
        category: game.category,
        value: installsMap.get(Number(game.id)) || 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }

  const fetchCategorySplit = async () => {
    if (!$supabase) {
      categorySplit.value = []
      return
    }

    const { data } = await $supabase.from('games').select('category')
    const categoryMap = new Map()

    for (const game of data || []) {
      const name = game.category || 'Other'
      categoryMap.set(name, (categoryMap.get(name) || 0) + 1)
    }

    categorySplit.value = Array.from(categoryMap.entries()).map(([label, value]) => ({ label, value }))
  }

  const fetchSettings = async () => {
    if (!$supabase) {
      settings.value = loadMockSettings()
      return
    }

    const { data, error } = await $supabase
      .from('platform_settings')
      .select('site_name, feature_flags, theme, admin_email')
      .eq('id', 1)
      .maybeSingle()

    if (error || !data) {
      settings.value = { ...defaultSettings }
      return
    }

    settings.value = {
      ...defaultSettings,
      ...data,
      feature_flags: {
        ...defaultSettings.feature_flags,
        ...(data.feature_flags || {})
      }
    }
  }

  const saveSettings = async (payload) => {
    if (!$supabase) {
      settings.value = {
        ...settings.value,
        ...payload,
        feature_flags: {
          ...(settings.value.feature_flags || defaultSettings.feature_flags),
          ...(payload.feature_flags || {})
        }
      }

      persistMockSettings(settings.value)

      await logActivity({
        type: 'game',
        title: 'Settings updated',
        description: 'Platform settings were changed by an administrator.'
      })

      return { success: true }
    }

    const upsertPayload = {
      id: 1,
      ...payload,
      updated_at: new Date().toISOString()
    }

    const { error } = await $supabase.from('platform_settings').upsert(upsertPayload)

    if (error) {
      return { success: false, error: error.message || 'Unable to update settings.' }
    }

    settings.value = {
      ...settings.value,
      ...payload
    }

    await logActivity({
      type: 'game',
      title: 'Settings updated',
      description: 'Platform settings were changed by an administrator.'
    })

    return { success: true }
  }

  const refreshDashboard = async () => {
    isLoading.value = true

    await Promise.all([
      fetchDashboardStats(),
      fetchActivities(),
      refreshNotifications(),
      fetchGrowthSeries(),
      fetchInstallSeries(),
      fetchTopGames(),
      fetchCategorySplit(),
      fetchSettings()
    ])

    isLoading.value = false
  }

  const revenueFormatted = computed(() => `$${Number(stats.value.revenue || 0).toFixed(2)}`)

  return {
    stats,
    activities,
    notifications,
    growthSeries,
    installSeries,
    topGames,
    categorySplit,
    settings,
    isLoading,
    revenueFormatted,
    fetchDashboardStats,
    fetchActivities,
    refreshNotifications,
    fetchGrowthSeries,
    fetchInstallSeries,
    fetchTopGames,
    fetchCategorySplit,
    fetchSettings,
    saveSettings,
    logActivity,
    refreshDashboard
  }
}
