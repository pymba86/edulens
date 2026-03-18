import { ref } from 'vue'

import type {
  CreateUserAccountDto,
  SelectOptionDto,
  UpdateUserAccountDto,
  UserAccountDto,
} from '@edulens/shared'

import { userApi } from '@/api/users'

export const useUsers = () => {
  const users = ref<UserAccountDto[]>([])
  const user = ref<UserAccountDto | null>(null)
  const roles = ref<SelectOptionDto[]>([])
  const isLoading = ref(false)

  const loadUsers = async () => {
    isLoading.value = true

    try {
      users.value = await userApi.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadUser = async (id: string) => {
    isLoading.value = true

    try {
      user.value = await userApi.getById(id)
      return user.value
    } finally {
      isLoading.value = false
    }
  }

  const loadRoles = async () => {
    roles.value = await userApi.listRoles()
  }

  const createUser = async (payload: CreateUserAccountDto) => {
    user.value = await userApi.create(payload)
    return user.value
  }

  const updateUser = async (id: string, payload: UpdateUserAccountDto) => {
    user.value = await userApi.update(id, payload)
    return user.value
  }

  return {
    users,
    user,
    roles,
    isLoading,
    loadUsers,
    loadUser,
    loadRoles,
    createUser,
    updateUser,
  }
}
