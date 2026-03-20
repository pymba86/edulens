export const permissionGroupCodes = [
  'rbac',
  'users',
  'references',
  'organizations',
  'employees',
  'staffing',
  'monitoring',
  'reports',
  'reporting_periods',
  'audit',
] as const

export type PermissionGroupCode = (typeof permissionGroupCodes)[number]

export const allPermissionCodes = [
  'roles_read_all',
  'roles_manage_all',
  'users_read_all',
  'users_manage_all',
  'references_read_all',
  'references_manage_all',
  'organizations_read_all',
  'organizations_manage_all',
  'employees_read_all',
  'employees_manage_all',
  'staffing_read_all',
  'staffing_manage_all',
  'monitoring_read_all',
  'reports_read_all',
  'reports_export_all',
  'reporting_periods_read_all',
  'reporting_periods_manage_all',
  'reporting_periods_review_all',
  'audit_read_all',
] as const

export type AllPermissionCode = (typeof allPermissionCodes)[number]

export const organizationPermissionCodes = [
  'references_read_current',
  'organizations_read_current',
  'organizations_manage_current',
  'employees_read_current',
  'employees_manage_current',
  'staffing_read_current',
  'staffing_manage_current',
  'monitoring_read_current',
  'reports_read_current',
  'reports_export_current',
  'reporting_periods_read_current',
  'reporting_periods_submit_current',
  'audit_read_current',
] as const

export type OrganizationPermissionCode = (typeof organizationPermissionCodes)[number]

export const permissionCodes = [
  ...allPermissionCodes,
  ...organizationPermissionCodes,
] as const

export type PermissionCode = (typeof permissionCodes)[number]

const expandPermissionCodes = <T extends string>(
  permissionCodes: readonly T[],
  implications: Partial<Record<T, readonly T[]>>,
) => {
  const resolved = new Set<T>(permissionCodes)
  const queue = [...permissionCodes]

  while (queue.length) {
    const permissionCode = queue.pop()

    if (!permissionCode) {
      continue
    }

    for (const impliedPermissionCode of implications[permissionCode] ?? []) {
      if (resolved.has(impliedPermissionCode)) {
        continue
      }

      resolved.add(impliedPermissionCode)
      queue.push(impliedPermissionCode)
    }
  }

  return Array.from(resolved).sort((left, right) => left.localeCompare(right)) as T[]
}

export const allPermissionImplications: Partial<Record<AllPermissionCode, readonly AllPermissionCode[]>> = {
  roles_manage_all: ['roles_read_all'],
  users_manage_all: ['users_read_all'],
  references_manage_all: ['references_read_all'],
  organizations_manage_all: ['organizations_read_all', 'references_read_all'],
  employees_manage_all: ['employees_read_all', 'references_read_all'],
  staffing_manage_all: ['staffing_read_all', 'references_read_all'],
  reporting_periods_manage_all: ['reporting_periods_read_all'],
  reporting_periods_review_all: ['reporting_periods_read_all'],
}

export const organizationPermissionImplications: Partial<
  Record<OrganizationPermissionCode, readonly OrganizationPermissionCode[]>
> = {
  organizations_manage_current: ['organizations_read_current', 'references_read_current'],
  employees_manage_current: ['employees_read_current', 'references_read_current'],
  staffing_manage_current: ['staffing_read_current', 'references_read_current'],
  reporting_periods_submit_current: ['reporting_periods_read_current'],
}

export const resolveAllPermissionCodes = (permissionCodes: readonly AllPermissionCode[]) =>
  expandPermissionCodes(permissionCodes, allPermissionImplications)

export const resolveOrganizationPermissionCodes = (
  permissionCodes: readonly OrganizationPermissionCode[],
) => expandPermissionCodes(permissionCodes, organizationPermissionImplications)

export interface PermissionDefinition {
  code: PermissionCode
  group: PermissionGroupCode
  name: string
  description: string
}

export const permissionGroupLabels: Record<PermissionGroupCode, string> = {
  rbac: 'Роли и разрешения',
  users: 'Пользователи',
  references: 'Справочники',
  organizations: 'Организации',
  employees: 'Сотрудники',
  staffing: 'Штатные единицы',
  monitoring: 'Мониторинг',
  reports: 'Отчеты',
  reporting_periods: 'Отчетные периоды',
  audit: 'Аудит',
}

const allPermissionCodeSet = new Set<string>(allPermissionCodes)
const organizationPermissionCodeSet = new Set<string>(organizationPermissionCodes)

export const isAllPermissionCode = (code: string): code is AllPermissionCode =>
  allPermissionCodeSet.has(code)

export const isOrganizationPermissionCode = (code: string): code is OrganizationPermissionCode =>
  organizationPermissionCodeSet.has(code)

export const permissionDefinitions: PermissionDefinition[] = [
  {
    code: 'roles_read_all',
    group: 'rbac',
    name: 'Просмотр ролей',
    description: 'Просмотр глобальных и организационных ролей',
  },
  {
    code: 'roles_manage_all',
    group: 'rbac',
    name: 'Управление ролями',
    description: 'Создание, изменение и удаление ролей',
  },
  {
    code: 'users_read_all',
    group: 'users',
    name: 'Просмотр пользователей',
    description: 'Просмотр учетных записей пользователей',
  },
  {
    code: 'users_manage_all',
    group: 'users',
    name: 'Управление пользователями',
    description: 'Создание, изменение и отключение пользователей',
  },
  {
    code: 'references_read_all',
    group: 'references',
    name: 'Просмотр справочников района',
    description: 'Просмотр справочников в административном разделе',
  },
  {
    code: 'references_manage_all',
    group: 'references',
    name: 'Управление справочниками',
    description: 'Создание, изменение и удаление справочников',
  },
  {
    code: 'organizations_read_all',
    group: 'organizations',
    name: 'Просмотр всех организаций',
    description: 'Просмотр списка и карточек всех организаций района',
  },
  {
    code: 'organizations_manage_all',
    group: 'organizations',
    name: 'Управление организациями района',
    description: 'Создание и изменение любых организаций',
  },
  {
    code: 'employees_read_all',
    group: 'employees',
    name: 'Просмотр всех сотрудников',
    description: 'Просмотр сотрудников по всем организациям района',
  },
  {
    code: 'employees_manage_all',
    group: 'employees',
    name: 'Управление всеми сотрудниками',
    description: 'Создание и изменение сотрудников по всем организациям района',
  },
  {
    code: 'staffing_read_all',
    group: 'staffing',
    name: 'Просмотр всех штатных единиц',
    description: 'Просмотр штатных единиц по всем организациям района',
  },
  {
    code: 'staffing_manage_all',
    group: 'staffing',
    name: 'Управление всеми штатными единицами',
    description: 'Создание, изменение и удаление штатных единиц по всем организациям района',
  },
  {
    code: 'monitoring_read_all',
    group: 'monitoring',
    name: 'Просмотр районного мониторинга',
    description: 'Просмотр мониторинга и аналитики на уровне района',
  },
  {
    code: 'reports_read_all',
    group: 'reports',
    name: 'Просмотр районных отчетов',
    description: 'Просмотр отчетов по всем организациям района',
  },
  {
    code: 'reports_export_all',
    group: 'reports',
    name: 'Экспорт районных отчетов',
    description: 'Экспорт отчетов по всем организациям района',
  },
  {
    code: 'reporting_periods_read_all',
    group: 'reporting_periods',
    name: 'Просмотр всех периодов и отправок',
    description: 'Просмотр отчетных периодов и отправок по району',
  },
  {
    code: 'reporting_periods_manage_all',
    group: 'reporting_periods',
    name: 'Управление отчетными периодами',
    description: 'Создание и изменение отчетных периодов',
  },
  {
    code: 'reporting_periods_review_all',
    group: 'reporting_periods',
    name: 'Проверка отправок',
    description: 'Проверка и утверждение отправок организаций',
  },
  {
    code: 'audit_read_all',
    group: 'audit',
    name: 'Просмотр аудита района',
    description: 'Просмотр журнала действий по любым сущностям',
  },
  {
    code: 'references_read_current',
    group: 'references',
    name: 'Просмотр справочников организации',
    description: 'Просмотр справочников, используемых в текущей организации',
  },
  {
    code: 'organizations_read_current',
    group: 'organizations',
    name: 'Просмотр своей организации',
    description: 'Просмотр карточки текущей организации',
  },
  {
    code: 'organizations_manage_current',
    group: 'organizations',
    name: 'Управление своей организацией',
    description: 'Изменение карточки текущей организации',
  },
  {
    code: 'employees_read_current',
    group: 'employees',
    name: 'Просмотр сотрудников организации',
    description: 'Просмотр сотрудников только в текущей организации',
  },
  {
    code: 'employees_manage_current',
    group: 'employees',
    name: 'Управление сотрудниками организации',
    description: 'Создание и изменение сотрудников только в текущей организации',
  },
  {
    code: 'staffing_read_current',
    group: 'staffing',
    name: 'Просмотр штатных единиц организации',
    description: 'Просмотр штатных единиц только в текущей организации',
  },
  {
    code: 'staffing_manage_current',
    group: 'staffing',
    name: 'Управление штатными единицами организации',
    description: 'Изменение штатных единиц только в текущей организации',
  },
  {
    code: 'monitoring_read_current',
    group: 'monitoring',
    name: 'Просмотр мониторинга организации',
    description: 'Просмотр мониторинга только в текущей организации',
  },
  {
    code: 'reports_read_current',
    group: 'reports',
    name: 'Просмотр отчетов организации',
    description: 'Просмотр отчетов только в текущей организации',
  },
  {
    code: 'reports_export_current',
    group: 'reports',
    name: 'Экспорт отчетов организации',
    description: 'Экспорт отчетов только в текущей организации',
  },
  {
    code: 'reporting_periods_read_current',
    group: 'reporting_periods',
    name: 'Просмотр периодов организации',
    description: 'Просмотр отчетных периодов и отправок только в текущей организации',
  },
  {
    code: 'reporting_periods_submit_current',
    group: 'reporting_periods',
    name: 'Отправка данных организации',
    description: 'Отправка данных текущей организации на проверку',
  },
  {
    code: 'audit_read_current',
    group: 'audit',
    name: 'Просмотр аудита организации',
    description: 'Просмотр журнала действий только по текущей организации',
  },
]
