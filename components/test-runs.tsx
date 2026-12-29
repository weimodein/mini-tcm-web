"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { RunRowsSkeleton } from "@/components/component-detail-skeleton";
import { RunsTableHeader } from "@/components/detail-table-headers";
import { RunProgress } from "@/components/run-progress";
import { getRun, getRuns, startRun } from "@/lib/api";

const runStyles = {
  queued: "bg-gray-100 text-gray-700",
  running: "bg-blue-100 text-blue-800",
  passed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

export function TestRuns({ componentId }: { componentId: number }) {
  const queryClient = useQueryClient();

  // Which run are we watching? None at first.
  const [runId, setRunId] = useState<number | null>(null);

  // Start a run, and remember its id
  const startMutation = useMutation({
    mutationFn: () => startRun(componentId),
    onSuccess: (newRun) => setRunId(newRun.id),
    onError: () => toast.error("Couldn't start the test run. Try again."),
  });

  // Check on it every 2 seconds, until it's finished
  const { data: run } = useQuery({
    queryKey: ["run", runId],
    queryFn: () => getRun(runId!),
    enabled: runId !== null,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "passed" || status === "failed" ? false : 2000;
    },
  });

  // All of this component's runs, for the history table
  const { data: runs, isPending: runsPending } = useQuery({
    queryKey: ["runs", componentId],
    queryFn: () => getRuns(componentId),
  });

  const isActive = run?.status === "queued" || run?.status === "running";
  const isFinished = run?.status === "passed" || run?.status === "failed";

  // When a run finishes, refresh the history
  useEffect(() => {
    if (isFinished) {
      queryClient.invalidateQueries({ queryKey: ["runs", componentId] });
    }
  }, [isFinished, runId, componentId, queryClient]);

  return (
    <Card className="pb-0">
      <CardHeader>
        <CardTitle>Test runs</CardTitle>
        <CardAction>
          <Button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending || isActive}
          >
            {isActive ? "Running..." : "Run tests"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        {/* The run you just started */}
        {run ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 px-(--card-spacing)">
              <span className="font-medium">Run #{run.id}</span>
              <Badge className={`capitalize ${runStyles[run.status]}`}>
                {run.status}
              </Badge>
              {!isActive && (
                <span className="text-sm text-muted-foreground">
                  {run.passed_count} passed, {run.failed_count} failed
                </span>
              )}
            </div>
            <div className="px-(--card-spacing)">
              <RunProgress status={run.status} />
            </div>
          </div>
        ) : (
          <p className="px-(--card-spacing) text-sm text-muted-foreground">
            Click Run tests to test this component&apos;s approved test cases.
          </p>
        )}

        {/* The run history */}
        <div className="mt-5 border-t">
          <Table className="min-w-[36rem]">
            <RunsTableHeader />
            <TableBody>
              {runsPending && <RunRowsSkeleton />}
              {runs?.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">#{item.id}</TableCell>
                  <TableCell>
                    <Badge className={`capitalize ${runStyles[item.status]}`}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{item.passed_count}</TableCell>
                  <TableCell>{item.failed_count}</TableCell>
                  <TableCell>
                    {item.finished_at
                      ? new Date(item.finished_at).toLocaleString()
                      : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {runs?.length === 0 && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No test runs yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
