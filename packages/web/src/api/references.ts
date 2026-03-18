import type { SelectOptionDto } from '@edulens/shared'

import { httpClient } from './http'

export const createReferenceApi = () => {
  const listPositions = () => httpClient.get<SelectOptionDto[]>('/references/positions')
  const listSpecialties = () => httpClient.get<SelectOptionDto[]>('/references/specialties')

  return {
    listPositions,
    listSpecialties,
  }
}

export const referenceApi = createReferenceApi()

