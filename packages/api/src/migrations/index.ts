import * as migration0001Initial from './0001_initial.js'
import * as migration0002ReferenceCatalogs from './0002_reference_catalogs.js'
import * as migration0003UserOrganizations from './0003_user_organizations.js'

export const migrations = {
  '0001_initial': migration0001Initial,
  '0002_reference_catalogs': migration0002ReferenceCatalogs,
  '0003_user_organizations': migration0003UserOrganizations,
}
