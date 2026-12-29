export type Stats = {
  components: number;
  test_cases: {
    total: number;
    draft: number;
    approved: number;
    rejected: number;
  };
  test_runs: {
    total: number;
    passed: number;
    failed: number;
  };
};
