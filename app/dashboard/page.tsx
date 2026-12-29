"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { CHART_ROW_HEIGHT, StatsChart } from "@/components/stats-chart";
import { LoadError } from "@/components/load-error";
import { getStats } from "@/lib/api";

const cardGrid = "grid grid-cols-2 gap-4 lg:grid-cols-4";
const chartGrid = "grid gap-4 lg:grid-cols-2";

const statCards = [
  { title: "Components", caption: "In the test suite" },
  { title: "Test cases", caption: "Across all components" },
  { title: "Approved", caption: "Ready to run" },
  { title: "Test runs", caption: "Finished so far" },
];

const charts = [
  {
    title: "Test cases by status",
    description: "How many are ready to run",
    rows: 3,
  },
  { title: "Runs by result", description: "Finished test runs", rows: 2 },
];

function StatCard({
  title,
  caption,
  value,
}: {
  title: string;
  caption: string;
  value: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="text-3xl font-bold">{value}</div>
        <p className="text-sm text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const {
    data: stats,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["stats"],
    queryFn: getStats,
    // Forget the numbers on leaving, so old ones never show on the next visit
    gcTime: 0,
  });

  const heading = (
    <div>
      <h1 className="text-2xl font-bold">Overview</h1>
      <p className="text-sm text-muted-foreground">
        Test cases and runs across all components.
      </p>
    </div>
  );

  if (isError) {
    return (
      <>
        {heading}
        <LoadError
          title="Couldn't load the dashboard"
          onRetry={() => refetch()}
        />
      </>
    );
  }

  if (isPending) {
    return (
      <>
        {heading}
        <div className={cardGrid}>
          {statCards.map((card) => (
            <StatCard
              key={card.title}
              {...card}
              value={<Skeleton className="h-lh w-12" />}
            />
          ))}
        </div>
        <div className={chartGrid}>
          {charts.map((chart) => (
            <Card key={chart.title}>
              <CardHeader>
                <CardTitle className="font-semibold">{chart.title}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {chart.description}
                </p>
              </CardHeader>
              <CardContent>
                {Array.from({ length: chart.rows }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center"
                    style={{ height: CHART_ROW_HEIGHT }}
                  >
                    <Skeleton className="h-6 w-full" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </>
    );
  }

  const values = [
    stats.components,
    stats.test_cases.total,
    stats.test_cases.approved,
    stats.test_runs.total,
  ];
  const [testCaseChart, testRunChart] = charts;

  return (
    <>
      {heading}
      <div className={cardGrid}>
        {statCards.map((card, index) => (
          <StatCard key={card.title} {...card} value={values[index]} />
        ))}
      </div>
      {/* The bar colors are the same color families as the status badges */}
      <div className={chartGrid}>
        <StatsChart
          title={testCaseChart.title}
          description={testCaseChart.description}
          emptyMessage="No test cases yet. Add one from a component's page."
          data={[
            {
              name: "Draft",
              count: stats.test_cases.draft,
              fill: "var(--color-gray-400)",
            },
            {
              name: "Approved",
              count: stats.test_cases.approved,
              fill: "var(--color-green-700)",
            },
            {
              name: "Rejected",
              count: stats.test_cases.rejected,
              fill: "var(--color-red-400)",
            },
          ]}
        />
        <StatsChart
          title={testRunChart.title}
          description={testRunChart.description}
          emptyMessage="No finished runs yet. Start one from a component's page."
          data={[
            {
              name: "Passed",
              count: stats.test_runs.passed,
              fill: "var(--color-green-700)",
            },
            {
              name: "Failed",
              count: stats.test_runs.failed,
              fill: "var(--color-red-400)",
            },
          ]}
        />
      </div>
    </>
  );
}
