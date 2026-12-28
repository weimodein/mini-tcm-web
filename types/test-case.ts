export type TestCaseStatus = "draft" | "approved" | "rejected";

export type TestCase = {
  id: number;
  component_id: number;
  title: string;
  steps: string[];
  expected_result: string;
  status: TestCaseStatus;
  created_at: string;
  updated_at: string;
};
