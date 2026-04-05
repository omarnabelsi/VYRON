import { games } from '~/data/games'

export const useLibrary = () => {
	const { $supabase } = useNuxtApp()
	const { user } = useAuth()

	const library = useState('library', () => [])
	const isLibraryLoading = useState('library-loading', () => false)
	const libraryWatcherBound = useState('library-watcher-bound', () => false)

	const gameMap = computed(() => {
		return new Map(games.map((game) => [game.id, game]))
	})

	const fetchLibrary = async () => {
		if (!import.meta.client) return

		if (!$supabase || !user.value?.id) {
			library.value = []
			return
		}

		isLibraryLoading.value = true

		const { data, error } = await $supabase
			.from('user_library')
			.select('game_id, created_at')
			.eq('user_id', user.value.id)
			.order('created_at', { ascending: false })

		if (error) {
			isLibraryLoading.value = false
			return
		}

		library.value = (data || [])
			.map((entry) => gameMap.value.get(entry.game_id))
			.filter(Boolean)

		isLibraryLoading.value = false
	}

	const initLibrary = async () => {
		if (!import.meta.client || libraryWatcherBound.value) return

		watch(
			() => user.value?.id,
			async () => {
				await fetchLibrary()
			},
			{ immediate: true }
		)

		libraryWatcherBound.value = true
	}

	const isInLibrary = (gameId) => library.value.some((game) => game.id === gameId)

	const addToLibrary = async (game) => {
		if (!$supabase) {
			return { success: false, error: 'Supabase is not configured.' }
		}

		if (!user.value?.id) {
			return { success: false, error: 'Sign in to add games to your library.' }
		}

		if (isInLibrary(game.id)) {
			return { success: false, error: 'Game is already in your library.' }
		}

		const { error } = await $supabase.from('user_library').insert({
			user_id: user.value.id,
			game_id: game.id
		})

		if (error) {
			if (error.code === '23505') {
				return { success: false, error: 'Game is already in your library.' }
			}

			return { success: false, error: error.message || 'Unable to add game to library.' }
		}

		library.value = [game, ...library.value]
		return { success: true }
	}

	const removeFromLibrary = async (gameId) => {
		if (!$supabase || !user.value?.id) return

		await $supabase
			.from('user_library')
			.delete()
			.eq('user_id', user.value.id)
			.eq('game_id', gameId)

		library.value = library.value.filter((game) => game.id !== gameId)
	}

	const libraryCount = computed(() => library.value.length)

	return {
		library,
		isLibraryLoading,
		libraryCount,
		initLibrary,
		fetchLibrary,
		addToLibrary,
		removeFromLibrary,
		isInLibrary
	}
}
