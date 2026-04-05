import { games as fallbackGames } from '~/data/games'

const MOCK_GAMES_KEY = 'vyron_mock_games'

const normalizeFallbackGame = (item) => {
  const parsedPrice = item.price === 'Free' ? 0 : Number(item.price.replace('$', ''))

  return {
    id: item.id,
    title: item.title,
    image_url: item.cardImage || item.image,
    price: Number.isFinite(parsedPrice) ? parsedPrice : 0,
    description: item.description,
    category: item.category,
    status: 'active',
    downloads: 0,
    created_at: new Date(2026, 0, 1 + Number(item.id || 0)).toISOString()
  }
}

export const useGames = () => {
  const { $supabase } = useNuxtApp()
  const { logActivity } = useAdmin()

  const games = useState('admin-games', () => [])
  const totalCount = useState('admin-games-total', () => 0)
  const isLoading = useState('admin-games-loading', () => false)
  const page = useState('admin-games-page', () => 1)
  const pageSize = useState('admin-games-page-size', () => 8)

  const search = useState('admin-games-search', () => '')
  const selectedCategory = useState('admin-games-category', () => 'all')
  const selectedPrice = useState('admin-games-price', () => 'all')
  const sortBy = useState('admin-games-sort-by', () => 'created_at')
  const sortDirection = useState('admin-games-sort-direction', () => 'desc')

  const searchInput = useState('admin-games-search-input', () => '')
  const mockGamesHydrated = useState('admin-mock-games-hydrated', () => false)
  const mockGamesState = useState('admin-mock-games', () => fallbackGames.map(normalizeFallbackGame))
  let searchTimer = null

  const hydrateMockGames = () => {
    if (!import.meta.client || mockGamesHydrated.value) return

    const raw = localStorage.getItem(MOCK_GAMES_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
          mockGamesState.value = parsed
        }
      } catch {
        localStorage.removeItem(MOCK_GAMES_KEY)
      }
    }

    mockGamesHydrated.value = true
  }

  const persistMockGames = () => {
    if (!import.meta.client) return
    localStorage.setItem(MOCK_GAMES_KEY, JSON.stringify(mockGamesState.value))
  }

  const loadFallbackGames = () => {
    hydrateMockGames()

    const searchTerm = search.value.trim().toLowerCase()
    let items = [...mockGamesState.value]

    if (searchTerm) {
      items = items.filter((item) => {
        const title = String(item.title || '').toLowerCase()
        const description = String(item.description || '').toLowerCase()
        return title.includes(searchTerm) || description.includes(searchTerm)
      })
    }

    if (selectedCategory.value !== 'all') {
      items = items.filter((item) => item.category === selectedCategory.value)
    }

    if (selectedPrice.value === 'free') {
      items = items.filter((item) => Number(item.price || 0) === 0)
    }

    if (selectedPrice.value === 'paid') {
      items = items.filter((item) => Number(item.price || 0) > 0)
    }

    if (selectedPrice.value === 'under20') {
      items = items.filter((item) => Number(item.price || 0) < 20)
    }

    if (selectedPrice.value === '20plus') {
      items = items.filter((item) => Number(item.price || 0) >= 20)
    }

    const sorted = [...items].sort((a, b) => {
      const direction = sortDirection.value === 'asc' ? 1 : -1

      if (sortBy.value === 'price' || sortBy.value === 'downloads') {
        return (Number(a[sortBy.value] || 0) - Number(b[sortBy.value] || 0)) * direction
      }

      if (sortBy.value === 'created_at') {
        return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * direction
      }

      const first = String(a[sortBy.value] || '').toLowerCase()
      const second = String(b[sortBy.value] || '').toLowerCase()
      if (first === second) return 0
      return first > second ? direction : -direction
    })

    const start = (page.value - 1) * pageSize.value
    const end = start + pageSize.value

    games.value = sorted.slice(start, end)
    totalCount.value = sorted.length
  }

  const fetchGames = async () => {
    isLoading.value = true

    if (!$supabase) {
      loadFallbackGames()
      isLoading.value = false
      return
    }

    let query = $supabase.from('games').select('*', { count: 'exact' })

    if (search.value.trim()) {
      const escaped = search.value.trim().replace(/[%_]/g, '')
      query = query.or(`title.ilike.%${escaped}%,description.ilike.%${escaped}%`)
    }

    if (selectedCategory.value !== 'all') {
      query = query.eq('category', selectedCategory.value)
    }

    if (selectedPrice.value === 'free') {
      query = query.eq('price', 0)
    }

    if (selectedPrice.value === 'paid') {
      query = query.gt('price', 0)
    }

    if (selectedPrice.value === 'under20') {
      query = query.lt('price', 20)
    }

    if (selectedPrice.value === '20plus') {
      query = query.gte('price', 20)
    }

    const from = (page.value - 1) * pageSize.value
    const to = from + pageSize.value - 1

    query = query
      .order(sortBy.value, { ascending: sortDirection.value === 'asc' })
      .range(from, to)

    const { data, count, error } = await query

    if (error) {
      isLoading.value = false
      return { success: false, error: error.message || 'Unable to load games.' }
    }

    games.value = data || []
    totalCount.value = count || 0
    isLoading.value = false

    return { success: true }
  }

  const createGame = async (payload) => {
    if (!$supabase) {
      hydrateMockGames()

      const nextId = (mockGamesState.value.reduce((maxId, item) => {
        return Math.max(maxId, Number(item.id) || 0)
      }, 0) + 1)

      const nextGame = {
        id: nextId,
        title: payload.title,
        image_url: payload.image_url,
        price: Number(payload.price || 0),
        description: payload.description,
        category: payload.category,
        status: payload.status || 'active',
        downloads: 0,
        created_at: new Date().toISOString()
      }

      mockGamesState.value = [nextGame, ...mockGamesState.value]
      persistMockGames()

      await logActivity({
        type: 'game',
        title: 'Game added',
        description: `${nextGame.title} was added to the catalog.`
      })

      await fetchGames()
      return { success: true, data: nextGame }
    }

    const { data, error } = await $supabase
      .from('games')
      .insert({
        title: payload.title,
        image_url: payload.image_url,
        price: Number(payload.price || 0),
        description: payload.description,
        category: payload.category,
        status: payload.status || 'active'
      })
      .select('*')
      .single()

    if (error) {
      return { success: false, error: error.message || 'Unable to create game.' }
    }

    await logActivity({
      type: 'game',
      title: 'Game added',
      description: `${data.title} was added to the catalog.`
    })

    await fetchGames()
    return { success: true, data }
  }

  const updateGame = async (id, payload) => {
    if (!$supabase) {
      hydrateMockGames()

      let updatedGame = null
      mockGamesState.value = mockGamesState.value.map((item) => {
        if (Number(item.id) !== Number(id)) return item

        updatedGame = {
          ...item,
          title: payload.title,
          image_url: payload.image_url,
          price: Number(payload.price || 0),
          description: payload.description,
          category: payload.category,
          status: payload.status,
          updated_at: new Date().toISOString()
        }

        return updatedGame
      })

      if (!updatedGame) {
        return { success: false, error: 'Game not found.' }
      }

      persistMockGames()

      await logActivity({
        type: 'game',
        title: 'Game updated',
        description: `${updatedGame.title} was updated.`
      })

      await fetchGames()
      return { success: true, data: updatedGame }
    }

    const { data, error } = await $supabase
      .from('games')
      .update({
        title: payload.title,
        image_url: payload.image_url,
        price: Number(payload.price || 0),
        description: payload.description,
        category: payload.category,
        status: payload.status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      return { success: false, error: error.message || 'Unable to update game.' }
    }

    await logActivity({
      type: 'game',
      title: 'Game updated',
      description: `${data.title} was updated.`
    })

    await fetchGames()
    return { success: true, data }
  }

  const deleteGame = async (id) => {
    if (!$supabase) {
      hydrateMockGames()

      const target = mockGamesState.value.find((item) => Number(item.id) === Number(id))
      mockGamesState.value = mockGamesState.value.filter((item) => Number(item.id) !== Number(id))
      persistMockGames()

      await logActivity({
        type: 'game',
        title: 'Game deleted',
        description: `${target?.title || 'A game'} was removed from the catalog.`
      })

      await fetchGames()
      return { success: true }
    }

    const target = games.value.find((item) => Number(item.id) === Number(id))

    const { error } = await $supabase
      .from('games')
      .delete()
      .eq('id', id)

    if (error) {
      return { success: false, error: error.message || 'Unable to delete game.' }
    }

    await logActivity({
      type: 'game',
      title: 'Game deleted',
      description: `${target?.title || 'A game'} was removed from the catalog.`
    })

    await fetchGames()
    return { success: true }
  }

  const setSearch = (value) => {
    searchInput.value = value

    if (searchTimer) {
      clearTimeout(searchTimer)
    }

    searchTimer = setTimeout(async () => {
      search.value = value
      page.value = 1
      await fetchGames()
    }, 350)
  }

  const setCategory = async (value) => {
    selectedCategory.value = value
    page.value = 1
    await fetchGames()
  }

  const setPrice = async (value) => {
    selectedPrice.value = value
    page.value = 1
    await fetchGames()
  }

  const setSort = async (key) => {
    if (sortBy.value === key) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortBy.value = key
      sortDirection.value = 'asc'
    }

    await fetchGames()
  }

  const setPage = async (value) => {
    page.value = value
    await fetchGames()
  }

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize.value)))

  const categories = computed(() => {
    const source = !$supabase
      ? (mockGamesState.value.length
        ? mockGamesState.value.map((item) => item.category)
        : fallbackGames.map((item) => item.category))
      : (games.value.length
        ? games.value.map((item) => item.category)
        : fallbackGames.map((item) => item.category))

    const unique = Array.from(new Set(source.filter(Boolean)))
    return ['all', ...unique]
  })

  const resetFilters = async () => {
    search.value = ''
    searchInput.value = ''
    selectedCategory.value = 'all'
    selectedPrice.value = 'all'
    sortBy.value = 'created_at'
    sortDirection.value = 'desc'
    page.value = 1
    await fetchGames()
  }

  return {
    games,
    totalCount,
    isLoading,
    page,
    pageSize,
    search,
    searchInput,
    selectedCategory,
    selectedPrice,
    sortBy,
    sortDirection,
    categories,
    totalPages,
    fetchGames,
    createGame,
    updateGame,
    deleteGame,
    setSearch,
    setCategory,
    setPrice,
    setSort,
    setPage,
    resetFilters
  }
}
