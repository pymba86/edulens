import { ref } from 'vue'

import type { CreateOrganizationDto, OrganizationDetailsDto, OrganizationListItemDto, SelectOptionDto, UpdateOrganizationDto } from '@edulens/shared'

import { organizationApi, organizationContextApi } from '@/api/organizations'

type OrganizationScope = 'admin' | 'organization'

export const useOrganizations = (scope: OrganizationScope) => {
  const api = scope === 'admin' ? organizationApi : organizationContextApi
  const organizations = ref<OrganizationListItemDto[]>([])
  const organization = ref<OrganizationDetailsDto | null>(null)
  const organizationTypes = ref<SelectOptionDto[]>([])
  const isLoading = ref(false)

  const loadOrganizations = async () => {
    isLoading.value = true

    try {
      organizations.value = await api.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadOrganization = async (id: string) => {
    isLoading.value = true

    try {
      organization.value = await api.getById(id)
    } finally {
      isLoading.value = false
    }
  }

  const loadOrganizationTypes = async () => {
    organizationTypes.value = await api.listTypes()
  }

  const createOrganization = async (payload: CreateOrganizationDto) => {
    organization.value = await api.create(payload)
    return organization.value
  }

  const updateOrganization = async (id: string, payload: UpdateOrganizationDto) => {
    organization.value = await api.update(id, payload)
    return organization.value
  }

  return {
    organizations,
    organization,
    organizationTypes,
    isLoading,
    loadOrganizations,
    loadOrganization,
    loadOrganizationTypes,
    createOrganization,
    updateOrganization,
  }
}
