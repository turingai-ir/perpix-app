import type { components } from "@/services/api/api";

export type AdminSort = "-created_at" | "created_at";

export type FilesRow = components["schemas"]["FileRow"];
export type AdminPageFilesRow = components["schemas"]["AdminPageFileRow"];

export type FileManagerAdminFileResponse =
  components["schemas"]["AdminFileBody"];
export type FileManagerAdminUpdateFileRequest =
  components["schemas"]["DescribeBody"];
export type FileManagerAdminDeleteBulkRequest =
  components["schemas"]["DeleteInputBody"];
export type FileManagerAdminDeleteBulkResponse =
  components["schemas"]["AdminFilesAnswerBody"];
export type FileManagerPresignedUrlsResponse =
  components["schemas"]["LinksBody"];

export type AdminReportBucket = components["schemas"]["ReportBucket"];
export type AdminPageAdminReportBucket =
  components["schemas"]["AdminPageReportBucket"];
