import { mockUsers } from '~/data/users'

const MOCK_SESSION_KEY = 'vyron_mock_session'
const MOCK_USERS_KEY = 'vyron_mock_users'

export const useAuth = () => {
  const { $supabase } = useNuxtApp()

  const user = useState('user', () => null)
  const profile = useState('profile', () => null)
  const authReady = useState('auth-ready', () => false)
  const authListenerBound = useState('auth-listener-bound', () => false)
  const mockUsersHydrated = useState('mock-users-hydrated', () => false)
  const mockUsersState = useState('admin-mock-users', () => mockUsers.map((item) => ({ ...item })))

  const isLoggedIn = computed(() => user.value !== null)
  const isAdmin = computed(() => profile.value?.role === 'admin' && !profile.value?.disabled)

  const hydrateMockUsers = () => {
    if (!import.meta.client || mockUsersHydrated.value) return

    const raw = localStorage.getItem(MOCK_USERS_KEY)
    if (raw) {
      try {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed) && parsed.length > 0) {
          mockUsersState.value = parsed
        }
      } catch {
        localStorage.removeItem(MOCK_USERS_KEY)
      }
    }

    mockUsersHydrated.value = true
  }

  const persistMockUsers = () => {
    if (!import.meta.client) return
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(mockUsersState.value))
  }

  const createMockUser = (account) => {
    if (!account) return null

    return {
      id: account.id,
      email: account.email,
      user_metadata: {
        username: account.username
      }
    }
  }

  const createMockProfile = (account) => {
    if (!account) return null

    return {
      id: account.id,
      username: account.username,
      email: account.email,
      role: account.role || 'user',
      disabled: Boolean(account.disabled),
      created_at: account.created_at
    }
  }

  const setMockSession = (account) => {
    user.value = createMockUser(account)
    profile.value = createMockProfile(account)

    if (!import.meta.client) return

    if (account?.id) {
      localStorage.setItem(MOCK_SESSION_KEY, account.id)
    } else {
      localStorage.removeItem(MOCK_SESSION_KEY)
    }
  }

  const findMockUserByEmail = (email) => {
    const targetEmail = String(email || '').trim().toLowerCase()
    return mockUsersState.value.find((item) => String(item.email || '').toLowerCase() === targetEmail)
  }

  const syncProfile = async (activeUser) => {
    if (!$supabase || !activeUser) {
      profile.value = null
      return
    }

    const { data: existingProfile, error: fetchError } = await $supabase
      .from('profiles')
      .select('id, username, email, role, disabled, created_at')
      .eq('id', activeUser.id)
      .maybeSingle()

    if (fetchError) {
      profile.value = null
      return
    }

    if (existingProfile) {
      profile.value = existingProfile
      return
    }

    const fallbackUsername = activeUser.user_metadata?.username || activeUser.email?.split('@')[0] || 'Player'
    const profilePayload = {
      id: activeUser.id,
      username: fallbackUsername,
      email: activeUser.email,
      role: 'user',
      disabled: false
    }

    await $supabase.from('profiles').upsert(profilePayload)
    profile.value = profilePayload
  }

  const initAuth = async () => {
    if (!import.meta.client || authReady.value) return

    if (!$supabase) {
      hydrateMockUsers()

      const sessionUserId = localStorage.getItem(MOCK_SESSION_KEY)
      if (sessionUserId) {
        const account = mockUsersState.value.find((item) => item.id === sessionUserId)
        if (account && !account.disabled) {
          setMockSession(account)
        } else {
          setMockSession(null)
        }
      }

      authReady.value = true
      return
    }

    const { data } = await $supabase.auth.getSession()
    user.value = data.session?.user || null
    await syncProfile(user.value)

    if (!authListenerBound.value) {
      $supabase.auth.onAuthStateChange(async (_event, session) => {
        user.value = session?.user || null
        await syncProfile(user.value)
      })
      authListenerBound.value = true
    }

    authReady.value = true
  }

  const login = async (email, password) => {
    if (!$supabase) {
      hydrateMockUsers()

      const account = findMockUserByEmail(email)
      if (!account || account.password !== password) {
        return { success: false, error: 'Invalid email or password' }
      }

      if (account.disabled) {
        return { success: false, error: 'This account has been disabled. Contact an administrator.' }
      }

      setMockSession(account)
      authReady.value = true
      return { success: true }
    }

    const { data, error } = await $supabase.auth.signInWithPassword({ email, password })

    if (error) {
      return { success: false, error: error.message || 'Invalid email or password' }
    }

    user.value = data.user || null
    await syncProfile(user.value)

    if (profile.value?.disabled) {
      await logout()
      return { success: false, error: 'This account has been disabled. Contact an administrator.' }
    }

    return { success: true }
  }

  const signup = async (username, email, password) => {
    if (!$supabase) {
      hydrateMockUsers()

      const existingUser = findMockUserByEmail(email)
      if (existingUser) {
        return { success: false, error: 'Email already exists' }
      }

      const newAccount = {
        id: crypto.randomUUID ? crypto.randomUUID() : `mock-${Date.now()}`,
        username,
        email,
        password,
        role: 'user',
        disabled: false,
        games_owned: 0,
        created_at: new Date().toISOString()
      }

      mockUsersState.value = [newAccount, ...mockUsersState.value]
      persistMockUsers()
      setMockSession(newAccount)
      authReady.value = true

      return { success: true }
    }

    const { data, error } = await $supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username }
      }
    })

    if (error) {
      return { success: false, error: error.message || 'Unable to create account' }
    }

    if (data.user) {
      await $supabase.from('profiles').upsert({
        id: data.user.id,
        username,
        email,
        role: 'user',
        disabled: false
      })
    }

    user.value = data.session?.user || null
    await syncProfile(user.value)

    if (!data.session) {
      return { success: true, requiresEmailConfirmation: true }
    }

    return { success: true }
  }

  const logout = async () => {
    if ($supabase) {
      await $supabase.auth.signOut()
    } else if (import.meta.client) {
      localStorage.removeItem(MOCK_SESSION_KEY)
    }

    user.value = null
    profile.value = null
  }

  const updateProfile = async (updates) => {
    if (!user.value) return { success: false, error: 'Not logged in' }

    if (!$supabase) {
      const activeId = user.value.id
      const nextEmail = updates.email || profile.value?.email

      const emailTakenByOther = mockUsersState.value.some((item) => {
        if (item.id === activeId) return false
        return String(item.email || '').toLowerCase() === String(nextEmail || '').toLowerCase()
      })

      if (emailTakenByOther) {
        return { success: false, error: 'Email already exists' }
      }

      mockUsersState.value = mockUsersState.value.map((item) => {
        if (item.id !== activeId) return item

        return {
          ...item,
          username: updates.username,
          email: nextEmail
        }
      })

      persistMockUsers()

      const activeUser = mockUsersState.value.find((item) => item.id === activeId)
      setMockSession(activeUser)
      return { success: true }
    }

    const payload = {
      id: user.value.id,
      username: updates.username,
      email: updates.email
    }

    const { error } = await $supabase.from('profiles').upsert(payload)

    if (error) {
      return { success: false, error: error.message || 'Unable to update profile' }
    }

    if (updates.email && updates.email !== user.value.email) {
      await $supabase.auth.updateUser({ email: updates.email })
    }

    await syncProfile(user.value)
    return { success: true }
  }

  return {
    user,
    profile,
    authReady,
    isLoggedIn,
    isAdmin,
    initAuth,
    login,
    signup,
    logout,
    updateProfile
  }
}
