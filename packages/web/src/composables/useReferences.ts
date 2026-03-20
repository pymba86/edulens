import { ref } from 'vue'

import type {
  CreateEducationTypeDto,
  CreateOrganizationTypeDto,
  CreatePositionDto,
  CreateQualificationCategoryDto,
  CreateRiskRuleDto,
  CreateSpecialtyDto,
  EducationTypeReferenceDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  QualificationCategoryReferenceDto,
  RiskRuleReferenceDto,
  SpecialtyReferenceDto,
  UpdateEducationTypeDto,
  UpdateOrganizationTypeDto,
  UpdatePositionDto,
  UpdateQualificationCategoryDto,
  UpdateRiskRuleDto,
  UpdateSpecialtyDto,
} from '@edulens/shared'

import { globalReferenceApi } from '@/api/references'

const sortByName = <T extends { name: string }>(items: T[]) =>
  [...items].sort((left, right) => left.name.localeCompare(right.name, 'ru'))

export const useReferences = () => {
  const organizationTypes = ref<OrganizationTypeReferenceDto[]>([])
  const positions = ref<PositionReferenceDto[]>([])
  const specialties = ref<SpecialtyReferenceDto[]>([])
  const qualificationCategories = ref<QualificationCategoryReferenceDto[]>([])
  const educationTypes = ref<EducationTypeReferenceDto[]>([])
  const riskRules = ref<RiskRuleReferenceDto[]>([])
  const isLoading = ref(false)

  const loadAll = async () => {
    isLoading.value = true

    try {
      const [
        loadedOrganizationTypes,
        loadedPositions,
        loadedSpecialties,
        loadedQualificationCategories,
        loadedEducationTypes,
        loadedRiskRules,
      ] = await Promise.all([
        globalReferenceApi.listOrganizationTypes(),
        globalReferenceApi.listPositions(),
        globalReferenceApi.listSpecialties(),
        globalReferenceApi.listQualificationCategories(),
        globalReferenceApi.listEducationTypes(),
        globalReferenceApi.listRiskRules(),
      ])

      organizationTypes.value = sortByName(loadedOrganizationTypes)
      positions.value = sortByName(loadedPositions)
      specialties.value = sortByName(loadedSpecialties)
      qualificationCategories.value = sortByName(loadedQualificationCategories)
      educationTypes.value = sortByName(loadedEducationTypes)
      riskRules.value = sortByName(loadedRiskRules)
    } finally {
      isLoading.value = false
    }
  }

  const createOrganizationType = async (payload: CreateOrganizationTypeDto) => {
    const created = await globalReferenceApi.createOrganizationType(payload)
    organizationTypes.value = sortByName([...organizationTypes.value, created])
    return created
  }

  const updateOrganizationType = async (id: string, payload: UpdateOrganizationTypeDto) => {
    const updated = await globalReferenceApi.updateOrganizationType(id, payload)
    organizationTypes.value = sortByName(
      organizationTypes.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteOrganizationType = async (id: string) => {
    await globalReferenceApi.deleteOrganizationType(id)
    organizationTypes.value = organizationTypes.value.filter((item) => item.id !== id)
  }

  const createPosition = async (payload: CreatePositionDto) => {
    const created = await globalReferenceApi.createPosition(payload)
    positions.value = sortByName([...positions.value, created])
    return created
  }

  const updatePosition = async (id: string, payload: UpdatePositionDto) => {
    const updated = await globalReferenceApi.updatePosition(id, payload)
    positions.value = sortByName(
      positions.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deletePosition = async (id: string) => {
    await globalReferenceApi.deletePosition(id)
    positions.value = positions.value.filter((item) => item.id !== id)
  }

  const createSpecialty = async (payload: CreateSpecialtyDto) => {
    const created = await globalReferenceApi.createSpecialty(payload)
    specialties.value = sortByName([...specialties.value, created])
    return created
  }

  const updateSpecialty = async (id: string, payload: UpdateSpecialtyDto) => {
    const updated = await globalReferenceApi.updateSpecialty(id, payload)
    specialties.value = sortByName(
      specialties.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteSpecialty = async (id: string) => {
    await globalReferenceApi.deleteSpecialty(id)
    specialties.value = specialties.value.filter((item) => item.id !== id)
  }

  const createQualificationCategory = async (payload: CreateQualificationCategoryDto) => {
    const created = await globalReferenceApi.createQualificationCategory(payload)
    qualificationCategories.value = sortByName([...qualificationCategories.value, created])
    return created
  }

  const updateQualificationCategory = async (id: string, payload: UpdateQualificationCategoryDto) => {
    const updated = await globalReferenceApi.updateQualificationCategory(id, payload)
    qualificationCategories.value = sortByName(
      qualificationCategories.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteQualificationCategory = async (id: string) => {
    await globalReferenceApi.deleteQualificationCategory(id)
    qualificationCategories.value = qualificationCategories.value.filter((item) => item.id !== id)
  }

  const createEducationType = async (payload: CreateEducationTypeDto) => {
    const created = await globalReferenceApi.createEducationType(payload)
    educationTypes.value = sortByName([...educationTypes.value, created])
    return created
  }

  const updateEducationType = async (id: string, payload: UpdateEducationTypeDto) => {
    const updated = await globalReferenceApi.updateEducationType(id, payload)
    educationTypes.value = sortByName(
      educationTypes.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteEducationType = async (id: string) => {
    await globalReferenceApi.deleteEducationType(id)
    educationTypes.value = educationTypes.value.filter((item) => item.id !== id)
  }

  const createRiskRule = async (payload: CreateRiskRuleDto) => {
    const created = await globalReferenceApi.createRiskRule(payload)
    riskRules.value = sortByName([...riskRules.value, created])
    return created
  }

  const updateRiskRule = async (id: string, payload: UpdateRiskRuleDto) => {
    const updated = await globalReferenceApi.updateRiskRule(id, payload)
    riskRules.value = sortByName(
      riskRules.value.map((item) => (item.id === id ? updated : item)),
    )
    return updated
  }

  const deleteRiskRule = async (id: string) => {
    await globalReferenceApi.deleteRiskRule(id)
    riskRules.value = riskRules.value.filter((item) => item.id !== id)
  }

  return {
    organizationTypes,
    positions,
    specialties,
    qualificationCategories,
    educationTypes,
    riskRules,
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
    createQualificationCategory,
    updateQualificationCategory,
    deleteQualificationCategory,
    createEducationType,
    updateEducationType,
    deleteEducationType,
    createRiskRule,
    updateRiskRule,
    deleteRiskRule,
  }
}
