import type { ReportExportRequestDto, SummaryReportDto } from "@edulens/shared";
import { MonitoringLibrary } from "./monitoring.js";

export const createReportLibrary = (options: {
  monitoring: MonitoringLibrary;
}) => {
  const getSummaryReport = async (
    reportingPeriodId?: string,
  ): Promise<SummaryReportDto> => ({
    generatedAt: new Date().toISOString(),
    rows: await options.monitoring.getSummary(reportingPeriodId),
  });

  const exportReport = async (payload: ReportExportRequestDto) => {
    const report = await getSummaryReport(payload.reportingPeriodId);

    return {
      fileName: `edulens-summary-${new Date().toISOString().slice(0, 10)}.${payload.format === "xlsx" ? "json" : "json"}`,
      format: payload.format,
      contentType:
        payload.format === "xlsx" ? "application/json" : "application/json",
      content: JSON.stringify(report, null, 2),
    };
  };

  return {
    getSummaryReport,
    exportReport,
  };
};
