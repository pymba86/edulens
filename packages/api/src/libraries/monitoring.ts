import type {
  DashboardMetricDto,
  DashboardSummaryDto,
  MonitoringSummaryRowDto,
  RiskEventDto,
} from "@edulens/shared";

import { roundMetric, safePercent } from "../utils/dates.js";
import { Queries } from "../deps.js";

const createRiskEvents = (row: MonitoringSummaryRowDto): RiskEventDto[] => {
  const risks: RiskEventDto[] = [];

  if (row.staffingRate < 80) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "low_staffing",
      title: "Низкая укомплектованность",
      level: "critical",
      message: "Укомплектованность ниже 80%",
      metricValue: row.staffingRate,
    });
  }

  if (row.vacancyRate > 20) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "high_vacancy",
      title: "Высокая доля вакансий",
      level: "warning",
      message: "Доля вакансий превышает 20%",
      metricValue: row.vacancyRate,
    });
  }

  if (row.pedagogicalEmployees > 0 && row.youngTeachersRate === 0) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "no_young_teachers",
      title: "Нет молодых педагогов",
      level: "warning",
      message: "В организации нет педагогов младше порогового возраста",
      metricValue: row.youngTeachersRate,
    });
  }

  if (row.seniorTeachersRate > 40) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "aging_staff",
      title: "Высокая доля сотрудников старшей возрастной группы",
      level: "warning",
      message: "Доля педагогов старшей возрастной группы превышает 40%",
      metricValue: row.seniorTeachersRate,
    });
  }

  if (row.overdueAttestations > 0) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "overdue_attestations",
      title: "Есть просроченные аттестации",
      level: "warning",
      message: "Требуется актуализация аттестации сотрудников",
      metricValue: row.overdueAttestations,
    });
  }

  if (row.overdueTrainings > 0) {
    risks.push({
      organizationId: row.organizationId,
      organizationName: row.organizationName,
      code: "overdue_trainings",
      title: "Есть просроченное повышение квалификации",
      level: "warning",
      message: "Требуется планирование обучения сотрудников",
      metricValue: row.overdueTrainings,
    });
  }

  return risks;
};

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
    return rows.flatMap(createRiskEvents);
  };

  const getDashboard = async (
    reportingPeriodId?: string,
    organizationId?: string,
  ): Promise<DashboardSummaryDto> => {
    const rows = await getSummary(reportingPeriodId, organizationId);
    const risks = rows.flatMap(createRiskEvents);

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
