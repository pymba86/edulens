# Аудит повторов в вебе

Проверка велась по `packages/web/src/pages`. Основной повтор был не в отдельных кнопках или полях, а в целых view-страницах и повторяющихся section-shell блоках.

Документ обновлен по текущему состоянию после рефакторинга.

## Статус

Уже вынесены общие presentation-компоненты для самых дорогих повторов:

- `packages/web/src/components/employees/EmployeeEditorView.vue`
- `packages/web/src/components/employees/EmployeeDetailsView.vue`
- `packages/web/src/components/employees/EmployeesListView.vue`
- `packages/web/src/components/organizations/OrganizationOverviewView.vue`
- `packages/web/src/components/references/ReferenceSection.vue`
- `packages/web/src/components/references/ReferenceCard.vue`

Это закрыло:

- зеркальную пару `EmployeeFormPage.vue` + `AdminEmployeeFormPage.vue`
- зеркальную пару `EmployeeDetailsPage.vue` + `AdminEmployeeDetailsPage.vue`
- зеркальную пару `EmployeesPage.vue` + `AdminEmployeesPage.vue`
- зеркальную пару `OrganizationPage.vue` + `AdminOrganizationPage.vue`
- повторяющийся panel-shell у `ReferencesPage.vue` и `OrganizationReferencesPage.vue`

## Что уже вынесено

### 1. Зеркальные employee/admin view

#### `EmployeeEditorView.vue`

Покрывает:

- `packages/web/src/pages/EmployeeFormPage.vue`
- `packages/web/src/pages/AdminEmployeeFormPage.vue`

Что вынесено:

- header
- форма сотрудника
- секция аттестаций
- секция повышения квалификации
- секция аудита
- общий CSS блока

Что осталось в route-page:

- загрузка composable
- выбор API справочников
- вычисление прав
- маршруты возврата
- подстановка названия организации

#### `EmployeeDetailsView.vue`

Покрывает:

- `packages/web/src/pages/EmployeeDetailsPage.vue`
- `packages/web/src/pages/AdminEmployeeDetailsPage.vue`

Что вынесено:

- header
- блок основных данных
- списки аттестаций и ПК
- аудит

#### `EmployeesListView.vue`

Покрывает:

- `packages/web/src/pages/EmployeesPage.vue`
- `packages/web/src/pages/AdminEmployeesPage.vue`

Что вынесено:

- header
- action-кнопки
- список карточек сотрудников

### 2. Зеркальный organization/admin view

#### `OrganizationOverviewView.vue`

Покрывает:

- `packages/web/src/pages/OrganizationPage.vue`
- `packages/web/src/pages/AdminOrganizationPage.vue`

Что вынесено:

- header
- карточка организации
- форма редактирования
- блок отчетного периода
- превью сотрудников
- блок штатных единиц
- аудит

Различия остались в route-page и это правильно:

- права
- источники данных
- доступность submit/review действий
- набор action-ссылок

### 3. Справочники

#### `ReferenceSection.vue`

Закрывает общий shell секции:

- panel
- header
- optional description
- empty state
- список items
- form slot

#### `ReferenceCard.vue`

Закрывает общую карточку элемента справочника:

- body
- optional actions
- split/stacked layout

На них уже переведены:

- `packages/web/src/pages/ReferencesPage.vue`
- `packages/web/src/pages/OrganizationReferencesPage.vue`

## Что еще осталось вынести

После закрытия самых больших повторов остался второй слой дубликатов: повторяющиеся доменные блоки внутри уже созданных общих view.

### Приоритет 1

#### `AuditLogList.vue`

Все еще повторяется по смыслу и markup внутри:

- `EmployeeEditorView.vue`
- `EmployeeDetailsView.vue`
- `OrganizationOverviewView.vue`

Кандидат на пропсы:

- `logs`
- `emptyText`
- возможно `title` оставить снаружи

#### `EmployeeSummaryCard.vue`

Сейчас одинаковые карточки сотрудников используются:

- в `EmployeesListView.vue`
- в превью сотрудников внутри `OrganizationOverviewView.vue`

Здесь логично вынести:

- `EmployeeSummaryCard.vue`
- при необходимости `EmployeeSummaryList.vue`

### Приоритет 2

#### `StaffingUnitsSection.vue`

Сейчас внутри `OrganizationOverviewView.vue` блок штатных единиц остается крупным и самостоятельным. Его уже не надо выносить ради двух страниц, но его имеет смысл вынести ради читаемости и локализации логики presentation.

Что туда войдет:

- panel header
- форма добавления штатной единицы
- список единиц
- delete action
- empty state

#### `ReportingPeriodStatusCard.vue`

Отдельный кандидат на вынос из `OrganizationOverviewView.vue`.

Польза:

- сократит размер `OrganizationOverviewView.vue`
- позволит переиспользовать карточку в `ReportingPeriodsPage.vue`, если понадобится унификация

### Приоритет 3

#### UI-shell слой

Во многих страницах все еще повторяются одинаковые паттерны:

- `PageHeader.vue`
- `PanelCard.vue`
- `FeedbackAlert.vue`
- `EmptyState.vue`

Это особенно видно в:

- `UsersPage.vue`
- `RolesPage.vue`
- `OrganizationsPage.vue`
- `ReportingPeriodsPage.vue`
- частично в `ReferencesPage.vue`

Сейчас уже есть смысл выносить UI primitives, потому что самые большие feature-view стабилизированы.

### Приоритет 4

#### CRUD-shell для админских страниц

Страницы:

- `UsersPage.vue`
- `RolesPage.vue`
- `OrganizationsPage.vue`
- `ReportingPeriodsPage.vue`

все еще собираются из похожего конструктора:

- header
- feedback
- form panel
- list panel
- actions

Но здесь важно не строить один “универсальный CRUD”. Безопаснее выносить только оболочки:

- `EntityFormPanel.vue`
- `EntityListPanel.vue`
- `SelectionCardGrid.vue`
- `StatusPill.vue`
- `MetaList.vue`

## Обновленный порядок работ

### Уже выполнено

1. `EmployeeEditorView.vue`
2. `EmployeeDetailsView.vue`
3. `EmployeesListView.vue`
4. `OrganizationOverviewView.vue`
5. `ReferenceSection.vue`
6. `ReferenceCard.vue`

### Следующий логичный порядок

1. `AuditLogList.vue`
2. `EmployeeSummaryCard.vue`
3. `StaffingUnitsSection.vue`
4. `ReportingPeriodStatusCard.vue`
5. `PageHeader.vue` / `PanelCard.vue` / `FeedbackAlert.vue`

## Принципы, которые подтвердились в работе

- Route pages лучше оставлять контейнерами для загрузки данных, прав и маршрутов.
- В общие компоненты стоит выносить presentation и повторяющийся template.
- Не нужно строить один универсальный CRUD-компонент на все приложение.
- Сначала выгоднее выносить большие зеркальные пары, потом доменные секции, потом UI primitives.

## Короткий вывод

Самый дорогой слой дублирования уже снят: employee/admin и organization/admin пары переведены на общие view, а справочники получили общий section-shell.

Оставшийся рефактор теперь более локальный:

1. доменные повторяющиеся секции
2. UI-shell primitives
3. аккуратные CRUD-shell компоненты без переобобщения
