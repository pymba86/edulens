import { computed, ref } from 'vue'

import type { AuthResponseDto, CurrentUserDto, LoginRequestDto, RoleCode } from '@edulens/shared'

import { authApi } from '@/api/auth'
import { authTokenStorageKey } from '@/api/http'

const currentUser = ref<CurrentUserDto | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')
const initialized = ref(false)

const getStoredToken = () => localStorage.getItem(authTokenStorageKey)

const setSession = (authResult: AuthResponseDto) => {
  localStorage.setItem(authTokenStorageKey, authResult.token)
  currentUser.value = authResult.user
}

const clearSession = () => {
  localStorage.removeItem(authTokenStorageKey)
  currentUser.value = null
}

export const useAuth = () => {
  const hasRole = (roles: RoleCode[]) =>
    Boolean(currentUser.value && roles.includes(currentUser.value.roleCode))

  const login = async (payload: LoginRequestDto) => {
    isLoading.value = true
    errorMessage.value = ''

    try {
      const authResult = await authApi.login(payload)
      setSession(authResult)
      return authResult.user
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Login failed'
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const switchOrganization = async (organizationId: string) => {
    isLoading.value = true
    errorMessage.value = ''

    try {
      const authResult = await authApi.switchOrganization({
        organizationId,
      })
      setSession(authResult)
      return authResult.user
    } catch (error) {
      errorMessage.value = error instanceof Error ? error.message : 'Organization switch failed'
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const initialize = async () => {
    if (initialized.value) {
      return
    }

    const token = getStoredToken()

    if (!token) {
      initialized.value = true
      return
    }

    try {
      currentUser.value = await authApi.me()
    } catch {
      clearSession()
    } finally {
      initialized.value = true
    }
  }

  const logout = async () => {
    try {
      if (getStoredToken()) {
        await authApi.logout()
      }
    } finally {
      clearSession()
    }
  }

  return {
    currentUser,
    isLoading,
    errorMessage,
    initialized,
    isAuthenticated: computed(() => Boolean(currentUser.value && getStoredToken())),
    hasRole,
    initialize,
    login,
    logout,
    switchOrganization,
  }
}
