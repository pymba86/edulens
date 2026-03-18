import { ref } from 'vue'

import type { CreateOrganizationDto, OrganizationDetailsDto, OrganizationListItemDto, SelectOptionDto, UpdateOrganizationDto } from '@edulens/shared'

import { organizationApi } from '@/api/organizations'

export const useOrganizations = () => {
  const organizations = ref<OrganizationListItemDto[]>([])
  const organization = ref<OrganizationDetailsDto | null>(null)
  const organizationTypes = ref<SelectOptionDto[]>([])
  const isLoading = ref(false)

  const loadOrganizations = async () => {
    isLoading.value = true

    try {
      organizations.value = await organizationApi.list()
    } finally {
      isLoading.value = false
    }
  }

  const loadOrganization = async (id: string) => {
    isLoading.value = true

    try {
      organization.value = await organizationApi.getById(id)
    } finally {
      isLoading.value = false
    }
  }

  const loadOrganizationTypes = async () => {
    organizationTypes.value = await organizationApi.listTypes()
  }

  const createOrganization = async (payload: CreateOrganizationDto) => {
    organization.value = await organizationApi.create(payload)
    return organization.value
  }

  const updateOrganization = async (id: string, payload: UpdateOrganizationDto) => {
    organization.value = await organizationApi.update(id, payload)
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

