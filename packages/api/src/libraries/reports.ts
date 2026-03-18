import type {
  ReportExportFileDto,
  ReportExportRequestDto,
  SummaryReportDto,
} from "@edulens/shared";
import { MonitoringLibrary } from "./monitoring.js";
import { buildSummaryWorkbookBuffer } from "../utils/report-export.js";

export const createReportLibrary = (options: {
  monitoring: MonitoringLibrary;
}) => {
  const getSummaryReport = async (
    reportingPeriodId?: string,
    organizationId?: string,
  ): Promise<SummaryReportDto> => ({
    generatedAt: new Date().toISOString(),
    rows: await options.monitoring.getSummary(reportingPeriodId, organizationId),
  });

  const exportReport = async (
    payload: ReportExportRequestDto,
    organizationId?: string,
  ): Promise<ReportExportFileDto> => {
    const report = await getSummaryReport(payload.reportingPeriodId, organizationId);
    const content = buildSummaryWorkbookBuffer(report.rows);

    return {
      fileName: `edulens-summary-${new Date().toISOString().slice(0, 10)}.${payload.format}`,
      format: payload.format,
      contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      contentBase64: content.toString("base64"),
    };
  };

  return {
    getSummaryReport,
    exportReport,
  };
};
