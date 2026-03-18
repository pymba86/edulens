import { randomUUID } from 'node:crypto'

import type { CreateOrganizationDto, OrganizationDetailsDto, OrganizationListItemDto, UpdateOrganizationDto } from '@edulens/shared'
import { Queries } from "../deps.js";

type OrganizationListItem = Awaited<ReturnType<Queries['organizations']['list']>>[number]
type OrganizationDetails = Awaited<ReturnType<Queries['organizations']['findById']>>

const mapOrganizationListItem = (item: OrganizationListItem): OrganizationListItemDto => ({
  id: item.id,
  name: item.name,
  shortName: item.shortName,
  typeName: item.typeName,
  locality: item.locality,
  isActive: item.isActive,
})

const mapOrganizationDetails = (item: OrganizationDetails): OrganizationDetailsDto | null => {
  if (!item) {
    return null
  }

  return {
    id: item.id,
    name: item.name,
    shortName: item.shortName,
    typeName: item.typeName,
    locality: item.locality,
    address: item.address,
    isActive: item.isActive,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  }
}

export const createOrganizationLibrary = (options: { queries: Queries }) => {
  const listOrganizations = async () => {
    const items = await options.queries.organizations.list()
    return items.map(mapOrganizationListItem)
  }

  const getOrganizationById = async (id: string) =>
    mapOrganizationDetails(await options.queries.organizations.findById(id))

  const createOrganization = async (payload: CreateOrganizationDto) => {
    const createdOrganization = await options.queries.organizations.create({
      id: randomUUID(),
      name: payload.name,
      short_name: payload.shortName ?? null,
      organization_type_id: payload.organizationTypeId,
      locality: payload.locality ?? null,
      address: payload.address ?? null,
      is_active: payload.isActive ?? true,
    })

    return getOrganizationById(createdOrganization.id)
  }

  const updateOrganization = async (id: string, payload: UpdateOrganizationDto) => {
    await options.queries.organizations.update(id, {
      name: payload.name,
      short_name: payload.shortName ?? undefined,
      organization_type_id: payload.organizationTypeId,
      locality: payload.locality ?? undefined,
      address: payload.address ?? undefined,
      is_active: payload.isActive,
      updated_at: new Date(),
    })

    return getOrganizationById(id)
  }

  const listOrganizationTypes = () => options.queries.organizations.listTypes()

  return {
    listOrganizations,
    getOrganizationById,
    createOrganization,
    updateOrganization,
    listOrganizationTypes,
  }
}
