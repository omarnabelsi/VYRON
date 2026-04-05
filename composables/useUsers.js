import { mockUsers } from '~/data/users'

export const useUsers = () => {
  const { $supabase } = useNuxtApp()
  const { logActivity } = useAdmin()

  const users = useState('admin-users', () => [])
  const totalCount = useState('admin-users-total', () => 0)
  const isLoading = useState('admin-users-loading', () => false)
  const page = useState('admin-users-page', () => 1)
  const pageSize = useState('admin-users-page-size', () => 10)
  const search = useState('admin-users-search', () => '')
  const searchInput = useState('admin-users-search-input', () => '')
  const sortBy = useState('admin-users-sort-by', () => 'created_at')
  const sortDirection = useState('admin-users-sort-direction', () => 'desc')
  const mockUsersState = useState('admin-mock-users', () => mockUsers.map((item) => ({ ...item })))

  let searchTimer = null

  const fetchUsers = async () => {
    isLoading.value = true

    if (!$supabase) {
      const searchTerm = search.value.trim().toLowerCase()
      let filtered = [...mockUsersState.value]

      if (searchTerm) {
        filtered = filtered.filter((item) => {
          const username = (item.username || '').toLowerCase()
          const email = (item.email || '').toLowerCase()
          return username.includes(searchTerm) || email.includes(searchTerm)
        })
      }

      const sorted = filtered.sort((a, b) => {
        const field = sortBy.value
        const direction = sortDirection.value === 'asc' ? 1 : -1

        if (field === 'created_at') {
          return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * direction
        }

        if (field === 'games_owned') {
          return (Number(a.games_owned || 0) - Number(b.games_owned || 0)) * direction
        }

        const first = String(a[field] || '').toLowerCase()
        const second = String(b[field] || '').toLowerCase()

        if (first === second) return 0
        return first > second ? direction : -direction
      })

      const from = (page.value - 1) * pageSize.value
      const to = from + pageSize.value

      users.value = sorted.slice(from, to)
      totalCount.value = sorted.length
      isLoading.value = false
      return { success: true }
    }

    let query = $supabase
      .from('profiles')
      .select('id, username, email, role, disabled, created_at', { count: 'exact' })

    if (search.value.trim()) {
      const escaped = search.value.trim().replace(/[%_]/g, '')
      query = query.or(`username.ilike.%${escaped}%,email.ilike.%${escaped}%`)
    }

    const from = (page.value - 1) * pageSize.value
    const to = from + pageSize.value - 1

    query = query
      .order(sortBy.value, { ascending: sortDirection.value === 'asc' })
      .range(from, to)

    const { data, count, error } = await query

    if (error) {
      isLoading.value = false
      return { success: false, error: error.message || 'Unable to fetch users.' }
    }

    const ids = (data || []).map((item) => item.id)

    let libraryRows = []
    if (ids.length > 0) {
      const result = await $supabase
        .from('user_library')
        .select('user_id')
        .in('user_id', ids)

      libraryRows = result.data || []
    }

    const gameCountMap = new Map()
    for (const row of libraryRows) {
      const key = row.user_id
      gameCountMap.set(key, (gameCountMap.get(key) || 0) + 1)
    }

    users.value = (data || []).map((user) => ({
      ...user,
      games_owned: gameCountMap.get(user.id) || 0
    }))

    totalCount.value = count || 0
    isLoading.value = false

    return { success: true }
  }

  const toggleRole = async (targetUser) => {
    if (!$supabase) {
      const nextRole = targetUser.role === 'admin' ? 'user' : 'admin'
      mockUsersState.value = mockUsersState.value.map((item) => {
        if (item.id !== targetUser.id) return item
        return {
          ...item,
          role: nextRole
        }
      })

      await fetchUsers()
      return { success: true }
    }

    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin'

    const { error } = await $supabase
      .from('profiles')
      .update({ role: nextRole, updated_at: new Date().toISOString() })
      .eq('id', targetUser.id)

    if (error) {
      return { success: false, error: error.message || 'Unable to update user role.' }
    }

    await logActivity({
      type: 'user',
      title: 'Role changed',
      description: `${targetUser.username || targetUser.email} is now ${nextRole}.`
    })

    await fetchUsers()
    return { success: true }
  }

  const toggleDisabled = async (targetUser) => {
    if (!$supabase) {
      const nextDisabled = !targetUser.disabled
      mockUsersState.value = mockUsersState.value.map((item) => {
        if (item.id !== targetUser.id) return item
        return {
          ...item,
          disabled: nextDisabled
        }
      })

      await fetchUsers()
      return { success: true }
    }

    const nextDisabled = !targetUser.disabled

    const { error } = await $supabase
      .from('profiles')
      .update({ disabled: nextDisabled, updated_at: new Date().toISOString() })
      .eq('id', targetUser.id)

    if (error) {
      return { success: false, error: error.message || 'Unable to update user status.' }
    }

    await logActivity({
      type: 'user',
      title: nextDisabled ? 'User disabled' : 'User enabled',
      description: `${targetUser.username || targetUser.email} account state was changed.`
    })

    await fetchUsers()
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
      await fetchUsers()
    }, 350)
  }

  const setSort = async (key) => {
    if (sortBy.value === key) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortBy.value = key
      sortDirection.value = 'asc'
    }

    await fetchUsers()
  }

  const setPage = async (value) => {
    page.value = value
    await fetchUsers()
  }

  const totalPages = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize.value)))

  return {
    users,
    totalCount,
    isLoading,
    page,
    pageSize,
    search,
    searchInput,
    sortBy,
    sortDirection,
    totalPages,
    fetchUsers,
    toggleRole,
    toggleDisabled,
    setSearch,
    setSort,
    setPage
  }
}
