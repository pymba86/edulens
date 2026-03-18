export interface OrganizationTypeReferenceDto {
  id: string
  code: string
  name: string
}

export interface PositionReferenceDto {
  id: string
  code: string
  name: string
  isPedagogical: boolean
}

export interface SpecialtyReferenceDto {
  id: string
  code: string
  name: string
}

export interface CreateOrganizationTypeDto {
  code: string
  name: string
}

export type UpdateOrganizationTypeDto = Partial<CreateOrganizationTypeDto>

export interface CreatePositionDto {
  code: string
  name: string
  isPedagogical?: boolean
}

export type UpdatePositionDto = Partial<CreatePositionDto>

export interface CreateSpecialtyDto {
  code: string
  name: string
}

export type UpdateSpecialtyDto = Partial<CreateSpecialtyDto>
