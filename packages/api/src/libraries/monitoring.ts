import type {
  DashboardMetricDto,
  DashboardSummaryDto,
  MonitoringSummaryRowDto,
  RiskLevel,
  RiskRuleOperator,
  RiskEventDto,
} from "@edulens/shared";

import { roundMetric, safePercent } from "../utils/dates.js";
import { Queries } from "../deps.js";

type ActiveRiskRule = Awaited<ReturnType<Queries['references']['listRiskRules']>>[number]

const metricValueByCode = (row: MonitoringSummaryRowDto, metricCode: string) => {
  switch (metricCode) {
    case 'staffing_rate':
      return row.staffingRate
    case 'vacancy_rate':
      return row.vacancyRate
    case 'young_teachers_rate':
      return row.youngTeachersRate
    case 'senior_teachers_rate':
      return row.seniorTeachersRate
    case 'overdue_attestations':
      return row.overdueAttestations
    case 'overdue_trainings':
      return row.overdueTrainings
    case 'total_employees':
      return row.totalEmployees
    case 'pedagogical_employees':
      return row.pedagogicalEmployees
    default:
      return null
  }
}

const matchesRule = (value: number, operator: RiskRuleOperator, threshold: number) => {
  switch (operator) {
    case '<':
      return value < threshold
    case '<=':
      return value <= threshold
    case '>':
      return value > threshold
    case '>=':
      return value >= threshold
    case '=':
      return value === threshold
    case '!=':
      return value !== threshold
    default:
      return false
  }
}

const createRiskEvents = (row: MonitoringSummaryRowDto, riskRules: ActiveRiskRule[]): RiskEventDto[] =>
  riskRules.flatMap((rule) => {
    const metricValue = metricValueByCode(row, rule.metricCode)

    if (metricValue === null) {
      return []
    }

    if (rule.metricCode === 'young_teachers_rate' && row.pedagogicalEmployees === 0) {
      return []
    }

    if (!matchesRule(metricValue, rule.operator as RiskRuleOperator, rule.threshold)) {
      return []
    }

    return [{
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: rule.code,
      title: rule.name,
      level: rule.severity as RiskLevel,
      message: rule.description ?? `Показатель ${rule.metricCode} ${rule.operator} ${rule.threshold}`,
      metricValue,
    }]
  })

export type MonitoringLibrary = ReturnType<typeof createMonitoringLibrary>;

export const createMonitoringLibrary = (options: { queries: Queries }) => {
  const filterRows = (
    rows: MonitoringSummaryRowDto[],
    organizationId?: string,
  ) => rows.filter((row) => !organizationId || row.organizationId === organizationId)

  const getSummary = async (
    reportingPeriodId?: string,
    organizationId?: string,
  ): Promise<MonitoringSummaryRowDto[]> => {
    const [
      organizations,
      employeeStats,
      staffingStats,
      attestationStats,
      trainingStats,
    ] = await Promise.all([
      options.queries.organizations.list(),
      options.queries.monitoring.getEmployeeStatsByOrganization(),
      options.queries.monitoring.getStaffingStatsByOrganization(
        reportingPeriodId,
      ),
      options.queries.monitoring.getOverdueAttestationStatsByOrganization(),
      options.queries.monitoring.getOverdueTrainingStatsByOrganization(),
    ]);

    const employeeMap = new Map(
      employeeStats.map((item) => [item.organizationId, item]),
    );
    const staffingMap = new Map(
      staffingStats.map((item) => [item.organizationId, item]),
    );
    const attestationMap = new Map(
      attestationStats.map((item) => [item.organizationId, item]),
    );
    const trainingMap = new Map(
      trainingStats.map((item) => [item.organizationId, item]),
    );

    return filterRows(organizations.map((organization) => {
      const employeeStat = employeeMap.get(organization.id);
      const staffingStat = staffingMap.get(organization.id);
      const attestationStat = attestationMap.get(organization.id);
      const trainingStat = trainingMap.get(organization.id);

      const totalEmployees = Number(employeeStat?.totalEmployees ?? 0);
      const pedagogicalEmployees = Number(
        employeeStat?.pedagogicalEmployees ?? 0,
      );
      const youngTeachers = Number(employeeStat?.youngTeachers ?? 0);
      const seniorTeachers = Number(employeeStat?.seniorTeachers ?? 0);
      const plannedUnits = Number(staffingStat?.plannedUnits ?? 0);
      const occupiedUnits = Number(staffingStat?.occupiedUnits ?? 0);
      const vacancyUnits = Number(staffingStat?.vacancyUnits ?? 0);

      return {
        organizationId: organization.id,
        organizationName: organization.name,
        totalEmployees,
        pedagogicalEmployees,
        staffingRate: roundMetric(safePercent(occupiedUnits, plannedUnits)),
        vacancyRate: roundMetric(safePercent(vacancyUnits, plannedUnits)),
        youngTeachersRate: roundMetric(
          safePercent(youngTeachers, pedagogicalEmployees),
        ),
        seniorTeachersRate: roundMetric(
          safePercent(seniorTeachers, pedagogicalEmployees),
        ),
        overdueAttestations: Number(attestationStat?.overdueAttestations ?? 0),
        overdueTrainings: Number(trainingStat?.overdueTrainings ?? 0),
      };
    }), organizationId);
  };

  const getRisks = async (reportingPeriodId?: string, organizationId?: string) => {
    const rows = await getSummary(reportingPeriodId, organizationId);
    const riskRules = (await options.queries.references.listRiskRules()).filter((rule) => rule.isActive)
    return rows.flatMap((row) => createRiskEvents(row, riskRules));
  };

  const getDashboard = async (
    reportingPeriodId?: string,
    organizationId?: string,
  ): Promise<DashboardSummaryDto> => {
    const rows = await getSummary(reportingPeriodId, organizationId);
    const riskRules = (await options.queries.references.listRiskRules()).filter((rule) => rule.isActive)
    const risks = rows.flatMap((row) => createRiskEvents(row, riskRules));

    const organizationsCount = rows.length;
    const employeesCount = rows.reduce(
      (sum, row) => sum + row.totalEmployees,
      0,
    );
    const averageStaffingRate = rows.length
      ? roundMetric(
          rows.reduce((sum, row) => sum + row.staffingRate, 0) / rows.length,
        )
      : 0;
    const averageVacancyRate = rows.length
      ? roundMetric(
          rows.reduce((sum, row) => sum + row.vacancyRate, 0) / rows.length,
        )
      : 0;
    const overdueAttestations = rows.reduce(
      (sum, row) => sum + row.overdueAttestations,
      0,
    );
    const overdueTrainings = rows.reduce(
      (sum, row) => sum + row.overdueTrainings,
      0,
    );

    const metrics: DashboardMetricDto[] = [
      {
        code: "average_staffing_rate",
        label: "Средняя укомплектованность",
        value: averageStaffingRate,
        unit: "%",
      },
      {
        code: "average_vacancy_rate",
        label: "Средняя доля вакансий",
        value: averageVacancyRate,
        unit: "%",
      },
      {
        code: "overdue_attestations",
        label: "Просроченные аттестации",
        value: overdueAttestations,
        unit: "шт.",
      },
      {
        code: "overdue_trainings",
        label: "Просроченное ПК",
        value: overdueTrainings,
        unit: "шт.",
      },
    ];

    return {
      metrics,
      organizationsCount,
      employeesCount,
      risksCount: risks.length,
    };
  };

  const getDynamics = (organizationId?: string) => options.queries.monitoring.getDynamics(organizationId);

  return {
    getSummary,
    getRisks,
    getDashboard,
    getDynamics,
  };
};
