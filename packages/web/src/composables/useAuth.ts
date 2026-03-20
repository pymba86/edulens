import { computed, ref } from 'vue'

import type {
  AllPermissionCode,
  CurrentUserDto,
  LoginRequestDto,
  OrganizationPermissionCode,
} from '@edulens/shared'

import { authApi } from '@/api/auth'

const currentUser = ref<CurrentUserDto | null>(null)
const isLoading = ref(false)
const errorMessage = ref('')
const initialized = ref(false)

const setSession = (user: CurrentUserDto) => {
  currentUser.value = user
}

const clearSession = () => {
  currentUser.value = null
}

const normalizeOrganizationRequirement = (
  requirement: OrganizationPermissionCode | OrganizationPermissionCode[],
) => (Array.isArray(requirement) ? requirement : [requirement])

export const useAuth = () => {
  const hasAllPermission = (permissionCode: AllPermissionCode) =>
    Boolean(currentUser.value && currentUser.value.allPermissionCodes.includes(permissionCode))

  const hasAnyAllPermission = (permissionCodes: AllPermissionCode[]) =>
    Boolean(currentUser.value && permissionCodes.some((permissionCode) =>
      currentUser.value?.allPermissionCodes.includes(permissionCode)))

  const hasCurrentOrganizationPermission = (organizationId: string, permissionCode: OrganizationPermissionCode) =>
    Boolean(
      currentUser.value
      && currentUser.value.activeOrganizationId === organizationId
      && currentUser.value.activeOrganizationPermissionCodes.includes(permissionCode),
    )

  const hasAnyCurrentOrganizationPermission = (permissionCodes: OrganizationPermissionCode[]) =>
    Boolean(currentUser.value && permissionCodes.some((permissionCode) =>
      currentUser.value?.activeOrganizationPermissionCodes.includes(permissionCode)))

  const hasCurrentOrganizationAccess = (
    organizationId: string,
    requirement: OrganizationPermissionCode | OrganizationPermissionCode[],
  ) => {
    if (!currentUser.value) {
      return false
    }

    const permissionCodes = normalizeOrganizationRequirement(requirement)

    return currentUser.value.activeOrganizationId === organizationId
      && permissionCodes.some((permissionCode) =>
        currentUser.value?.activeOrganizationPermissionCodes.includes(permissionCode))
  }

  const needsOrganizationContext = (params: {
    organizationPermissions?: OrganizationPermissionCode[]
  }) =>
    Boolean(
      currentUser.value
      && currentUser.value?.organizations.length
      && Boolean(params.organizationPermissions?.length)
      && !currentUser.value?.activeOrganizationId
    )

  const login = async (payload: LoginRequestDto) => {
    isLoading.value = true
    errorMessage.value = ''

    try {
      const authResult = await authApi.login(payload)
      setSession(authResult.user)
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
      setSession(authResult.user)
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
      await authApi.logout()
    } finally {
      clearSession()
    }
  }

  return {
    currentUser,
    isLoading,
    errorMessage,
    initialized,
    isAuthenticated: computed(() => Boolean(currentUser.value)),
    hasAllPermission,
    hasAnyAllPermission,
    hasCurrentOrganizationPermission,
    hasAnyCurrentOrganizationPermission,
    hasCurrentOrganizationAccess,
    needsOrganizationContext,
    canSelectOrganizations: computed(() => (currentUser.value?.organizations.length ?? 0) > 0),
    initialize,
    login,
    logout,
    switchOrganization,
  }
}
