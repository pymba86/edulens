import { ref } from 'vue'

import type {
  AssignRolePermissionsDto,
  CreateRoleDto,
  PermissionDefinitionDto,
  RoleDto,
  UpdateRoleDto,
} from '@edulens/shared'

import { rbacApi } from '@/api/rbac'

export const useRbac = () => {
  const roles = ref<RoleDto[]>([])
  const role = ref<RoleDto | null>(null)
  const permissions = ref<PermissionDefinitionDto[]>([])
  const isLoading = ref(false)

  const loadRoles = async () => {
    isLoading.value = true

    try {
      roles.value = await rbacApi.listRoles()
      return roles.value
    } finally {
      isLoading.value = false
    }
  }

  const loadRole = async (id: string) => {
    isLoading.value = true

    try {
      role.value = await rbacApi.getRoleById(id)
      return role.value
    } finally {
      isLoading.value = false
    }
  }

  const loadPermissions = async () => {
    permissions.value = await rbacApi.listPermissions()
    return permissions.value
  }

  const createRole = async (payload: CreateRoleDto) => {
    const nextRole = await rbacApi.createRole(payload)
    role.value = nextRole
    return nextRole
  }

  const updateRole = async (id: string, payload: UpdateRoleDto) => {
    const nextRole = await rbacApi.updateRole(id, payload)
    role.value = nextRole
    return nextRole
  }

  const assignRolePermissions = async (id: string, payload: AssignRolePermissionsDto) => {
    const nextRole = await rbacApi.assignRolePermissions(id, payload)
    role.value = nextRole
    return nextRole
  }

  const deleteRole = async (id: string) => {
    await rbacApi.deleteRole(id)
    if (role.value?.id === id) {
      role.value = null
    }
  }

  return {
    roles,
    role,
    permissions,
    isLoading,
    loadRoles,
    loadRole,
    loadPermissions,
    createRole,
    updateRole,
    assignRolePermissions,
    deleteRole,
  }
}
