# Аудит повторов в вебе

Проверил `packages/web/src/pages`. Основной повтор здесь не в мелких кнопках, а в целых view-страницах и одинаковых секциях внутри них.

Самая дорогая зона дублирования: 4 зеркальные пары страниц занимают 2944 строки:

- `EmployeeFormPage.vue` + `AdminEmployeeFormPage.vue`
- `EmployeeDetailsPage.vue` + `AdminEmployeeDetailsPage.vue`
- `EmployeesPage.vue` + `AdminEmployeesPage.vue`
- `OrganizationPage.vue` + `AdminOrganizationPage.vue`

У этих пар отличаются в основном:

- источник данных (`useEmployees` / `useAdminEmployees`, `useAudit` / `useAdminAudit`)
- проверки прав
- базовые маршруты
- отдельные кнопки навигации в header

Шаблоны и стили у них почти одинаковые. Это лучший первый кандидат на вынос.

## Что выносить в компоненты

### 1. Feature-view для зеркальных страниц

Здесь лучше не делать один гигантский универсальный компонент на все случаи, а оставить route-page тонким контейнером и вынести общий template в shared view.

#### `EmployeeEditorView.vue`

Покрывает:

- `packages/web/src/pages/EmployeeFormPage.vue`
- `packages/web/src/pages/AdminEmployeeFormPage.vue`

Что совпадает:

- основная форма сотрудника
- секция аттестаций
- секция повышения квалификации
- секция аудита
- почти весь CSS

Что оставить снаружи, в route wrapper:

- загрузку composable
- выбор API справочников
- вычисление прав
- `backTo` / `editTo`
- подстановку названия организации в header

Внутри этого view уже можно выделить:

- `EmployeeMainForm.vue`
- `EmployeeAttestationsSection.vue`
- `EmployeeTrainingsSection.vue`
- `AuditLogList.vue`

#### `EmployeeDetailsView.vue`

Покрывает:

- `packages/web/src/pages/EmployeeDetailsPage.vue`
- `packages/web/src/pages/AdminEmployeeDetailsPage.vue`

Что совпадает:

- header
- блок основных данных
- списки аттестаций и ПК
- аудит

Разница снова только в route links, правах и источнике данных.

#### `EmployeesListView.vue`

Покрывает:

- `packages/web/src/pages/EmployeesPage.vue`
- `packages/web/src/pages/AdminEmployeesPage.vue`

Фактически это один и тот же список карточек сотрудников. Различия только в:

- заголовке
- secondary action в header
- базовом route prefix

#### `OrganizationOverviewView.vue`

Покрывает:

- `packages/web/src/pages/OrganizationPage.vue`
- `packages/web/src/pages/AdminOrganizationPage.vue`

Совпадающие секции:

- header
- карточка организации
- форма редактирования
- блок отчетного периода
- превью сотрудников
- штатные единицы
- аудит

Различия снова инфраструктурные: права, routes, источники справочников и несколько дополнительных action-кнопок.

### 2. Доменные секции, которые уже повторяются

#### `AuditLogList.vue`

Повторяется в:

- `EmployeeFormPage.vue`
- `AdminEmployeeFormPage.vue`
- `EmployeeDetailsPage.vue`
- `AdminEmployeeDetailsPage.vue`
- `OrganizationPage.vue`
- `AdminOrganizationPage.vue`

Это почти одинаковый список карточек:

- `log.action`
- `log.userName`
- `formatDateTime(log.createdAt)`
- `log.entityType`

#### `EmployeeSummaryCard.vue`

Повторяется как минимум в:

- `EmployeesPage.vue`
- `AdminEmployeesPage.vue`
- превью сотрудников внутри `OrganizationPage.vue`
- превью сотрудников внутри `AdminOrganizationPage.vue`

Можно вынести одну карточку и один список:

- `EmployeeSummaryCard.vue`
- `EmployeeSummaryList.vue`

#### `StaffingUnitsSection.vue`

Практически одинакова в:

- `OrganizationPage.vue`
- `AdminOrganizationPage.vue`

Содержит:

- форму добавления штатной единицы
- список единиц
- delete action
- empty state

#### `ReportingPeriodStatusCard.vue`

Повторяется в:

- `OrganizationPage.vue`
- `AdminOrganizationPage.vue`
- частично по структуре похож на карточки отправок из `ReportingPeriodsPage.vue`

Можно вынести карточку статуса и использовать ее в нескольких местах.

### 3. Секции справочников

`ReferencesPage.vue` содержит 6 почти одинаковых panel-секций:

- типы организаций
- должности
- специальности
- квалификационные категории
- типы образования
- правила расчета рисков

`OrganizationReferencesPage.vue` повторяет ту же композицию в read-only варианте.

Здесь стоит вынести как минимум:

- `ReferenceSection.vue`
- `ReferenceCard.vue`

У `ReferenceSection.vue` должны быть slots/props для:

- `title`
- `description`
- `emptyText`
- `items`
- `form` slot
- `item` slot
- `actions` slot

Важно: `RiskRule` сложнее остальных. Для него нужен тот же shell, но отдельный item/body template. Не стоит пытаться загнать все типы справочников в один полностью универсальный form-компонент.

### 4. Повторяющиеся UI-shell компоненты

Во многих страницах повторяются одни и те же markup + scoped styles:

- `PageHeader.vue`
- `PanelCard.vue`
- `FeedbackAlert.vue`
- `EmptyState.vue`
- `ActionButtons.vue`
- `FormGrid.vue` или хотя бы общий layout wrapper

Это особенно видно в:

- `UsersPage.vue`
- `RolesPage.vue`
- `OrganizationsPage.vue`
- `ReportingPeriodsPage.vue`
- `ReferencesPage.vue`
- `OrganizationPage.vue`
- `AdminOrganizationPage.vue`

Сейчас в страницах много копий одинаковых классов:

- `.page`
- `.page__header`
- `.panel`
- `.panel__header`
- `.feedback`
- `.form-grid`
- `.field`
- `.checkbox`
- `.actions`
- `.button`

Даже если не выносить это сразу в полноценные Vue-компоненты, это уже просится в shared UI-слой.

### 5. Повторяющиеся CRUD-паттерны

Страницы `UsersPage.vue`, `RolesPage.vue`, `OrganizationsPage.vue`, `ReportingPeriodsPage.vue` собираются из одного и того же конструктора:

- header
- feedback
- form panel
- list panel
- карточки элементов
- actions справа

Что можно вынести:

- `EntityFormPanel.vue`
- `EntityListPanel.vue`
- `SelectionCardGrid.vue`
- `StatusPill.vue`
- `MetaList.vue`

Но здесь нужно быть осторожным: лучше выносить shell и item-card, а не строить один универсальный CRUD-компонент с десятками пропсов.

## Что выносить первым

### Приоритет 1

Зеркальные пары:

- `EmployeeFormPage.vue` / `AdminEmployeeFormPage.vue`
- `EmployeeDetailsPage.vue` / `AdminEmployeeDetailsPage.vue`
- `EmployeesPage.vue` / `AdminEmployeesPage.vue`
- `OrganizationPage.vue` / `AdminOrganizationPage.vue`

Это даст максимальное сокращение дублирования и снизит риск расхождения поведения между admin и organization сценариями.

### Приоритет 2

`ReferenceSection.vue` и `ReferenceCard.vue`.

Справочники сейчас разрастаются быстрее всего, и каждая новая сущность будет копировать тот же шаблон.

### Приоритет 3

`AuditLogList.vue`, `EmployeeSummaryCard.vue`, `StaffingUnitsSection.vue`.

Это точечные выносы с низким риском.

### Приоритет 4

UI-shell слой:

- `PageHeader.vue`
- `PanelCard.vue`
- `FeedbackAlert.vue`
- `EmptyState.vue`

## Как выносить безопасно

- Оставить route pages контейнерами для загрузки данных, прав и маршрутов.
- Вынести в компоненты только presentation и повторяющийся template.
- Не делать один универсальный CRUD для всего приложения.
- Сначала вынести зеркальные пары, потом общие секции, потом UI primitives.

## Рекомендуемая структура

Примерно так:

- `src/components/ui/PageHeader.vue`
- `src/components/ui/PanelCard.vue`
- `src/components/ui/FeedbackAlert.vue`
- `src/components/common/AuditLogList.vue`
- `src/components/employees/EmployeeSummaryCard.vue`
- `src/components/references/ReferenceSection.vue`
- `src/features/employees/EmployeeEditorView.vue`
- `src/features/employees/EmployeeDetailsView.vue`
- `src/features/organizations/OrganizationOverviewView.vue`

## Короткий вывод

Если выбирать только несколько выносов с максимальной отдачей, я бы начал так:

1. `EmployeeEditorView.vue`
2. `EmployeeDetailsView.vue`
3. `OrganizationOverviewView.vue`
4. `ReferenceSection.vue`
5. `PageHeader.vue` + `PanelCard.vue` + `FeedbackAlert.vue`
