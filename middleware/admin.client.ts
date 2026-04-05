export default defineNuxtRouteMiddleware(async () => {
  const { initAuth, isLoggedIn, profile } = useAuth()

  await initAuth()

  if (!isLoggedIn.value) {
    return navigateTo('/login')
  }

  if (profile.value?.disabled) {
    return navigateTo('/login?disabled=1')
  }

  if (profile.value?.role !== 'admin') {
    return navigateTo('/')
  }
})
