import { ref } from 'vue'

import type {
  EducationTypeReferenceDto,
  OrganizationTypeReferenceDto,
  PositionReferenceDto,
  QualificationCategoryReferenceDto,
  RiskRuleReferenceDto,
  SpecialtyReferenceDto,
} from '@edulens/shared'

import { organizationReferenceApi } from '@/api/references'

const sortByName = <T extends { name: string }>(items: T[]) =>
  [...items].sort((left, right) => left.name.localeCompare(right.name, 'ru'))

export const useOrganizationReferences = () => {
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
        organizationReferenceApi.listOrganizationTypes(),
        organizationReferenceApi.listPositions(),
        organizationReferenceApi.listSpecialties(),
        organizationReferenceApi.listQualificationCategories(),
        organizationReferenceApi.listEducationTypes(),
        organizationReferenceApi.listRiskRules(),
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

  return {
    organizationTypes,
    positions,
    specialties,
    qualificationCategories,
    educationTypes,
    riskRules,
    isLoading,
    loadAll,
  }
}
