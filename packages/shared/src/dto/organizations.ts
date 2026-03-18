export interface OrganizationListItemDto {
  id: string
  name: string
  shortName: string | null
  typeName: string
  locality: string | null
  isActive: boolean
}

export interface OrganizationDetailsDto extends OrganizationListItemDto {
  organizationTypeId: string
  address: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateOrganizationDto {
  name: string
  shortName?: string | null
  organizationTypeId: string
  locality?: string | null
  address?: string | null
  isActive?: boolean
}

export type UpdateOrganizationDto = Partial<CreateOrganizationDto>
