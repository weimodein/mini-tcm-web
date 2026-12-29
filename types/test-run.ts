export type TestRunStatus = "queued" | "running" | "passed" | "failed";

export type TestRun = {
  id: number;
  component_id: number;
  status: TestRunStatus;
  passed_count: number;
  failed_count: number;
  started_at: string | null;
  finished_at: string | null;
};
