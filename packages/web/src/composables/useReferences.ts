import { ref } from 'vue'

import type {
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateSpecialtyDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  SpecialtyReferenceDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
  UpdateSpecialtyDto,
} from '@edulens/shared'

import { referenceApi } from '@/api/references'

const sortByName = <T extends { name: string }>(items: T[]) =>
  [...items].sort((left, right) => left.name.localeCompare(right.name, 'ru'))

export const useReferences = () => {
  const organizationTypes = ref<OrganizationTypeReferenceDto[]>([])
  const positions = ref<PositionReferenceDto[]>([])
  const specialties = ref<SpecialtyReferenceDto[]>([])
  const isLoading = ref(false)

  const loadAll = async () => {
    isLoading.value = true

    try {
      const [loadedOrganizationTypes, loadedPositions, loadedSpecialties] = await Promise.all([
        referenceApi.listOrganizationTypes(),
        referenceApi.listPositions(),
        referenceApi.listSpecialties(),
      ])

      organizationTypes.value = sortByName(loadedOrganizationTypes)
      positions.value = sortByName(loadedPositions)
      specialties.value = sortByName(loadedSpecialties)
    } finally {
      isLoading.value = false
    }
  }

  const createOrganizationType = async (payload: CreateOrganizationTypeDto) => {
    const created = await referenceApi.createOrganizationType(payload)
    organizationTypes.value = sortByName([...organizationTypes.value, created])
    return created
  }

  const updateOrganizationType = async (id: string, payload: UpdateOrganizationTypeDto) => {
    const updated = await referenceApi.updateOrganizationType(id, payload)
    organizationTypes.value = sortByName(
      organizationTypes.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteOrganizationType = async (id: string) => {
    await referenceApi.deleteOrganizationType(id)
    organizationTypes.value = organizationTypes.value.filter((item) => item.id !== id)
  }

  const createPosition = async (payload: CreatePositionDto) => {
    const created = await referenceApi.createPosition(payload)
    positions.value = sortByName([...positions.value, created])
    return created
  }

  const updatePosition = async (id: string, payload: UpdatePositionDto) => {
    const updated = await referenceApi.updatePosition(id, payload)
    positions.value = sortByName(
      positions.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deletePosition = async (id: string) => {
    await referenceApi.deletePosition(id)
    positions.value = positions.value.filter((item) => item.id !== id)
  }

  const createSpecialty = async (payload: CreateSpecialtyDto) => {
    const created = await referenceApi.createSpecialty(payload)
    specialties.value = sortByName([...specialties.value, created])
    return created
  }

  const updateSpecialty = async (id: string, payload: UpdateSpecialtyDto) => {
    const updated = await referenceApi.updateSpecialty(id, payload)
    specialties.value = sortByName(
      specialties.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteSpecialty = async (id: string) => {
    await referenceApi.deleteSpecialty(id)
    specialties.value = specialties.value.filter((item) => item.id !== id)
  }

  return {
    organizationTypes,
    positions,
    specialties,
    isLoading,
    loadAll,
    createOrganizationType,
    updateOrganizationType,
    deleteOrganizationType,
    createPosition,
    updatePosition,
    deletePosition,
    createSpecialty,
    updateSpecialty,
    deleteSpecialty,
  }
}
