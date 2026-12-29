"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { getRun, startRun } from "@/lib/api";

const runStyles = {
  queued: "bg-gray-100 text-gray-700",
  running: "bg-blue-100 text-blue-800",
  passed: "bg-green-100 text-green-800",
  failed: "bg-red-100 text-red-800",
};

export function TestRuns({ componentId }: { componentId: number }) {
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

  const isActive = run?.status === "queued" || run?.status === "running";

  return (
    <Card>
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
      <CardContent>
        {run ? (
          <div className="flex flex-wrap items-center gap-3">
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
        ) : (
          <p className="text-sm text-muted-foreground">
            Click Run tests to test this component&apos;s approved test cases.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
