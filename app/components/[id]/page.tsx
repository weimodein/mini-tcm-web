"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/confirm-delete";
import { EditComponentDialog } from "@/components/edit-component-dialog";
import { TestCaseActions } from "@/components/test-case-actions";
import { NewTestCaseDialog } from "@/components/new-test-case-dialog";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import {
  ComponentDetailSkeleton,
  TestCaseRowsSkeleton,
} from "@/components/component-detail-skeleton";
import { TestCasesTableHeader } from "@/components/detail-table-headers";
import { LoadError } from "@/components/load-error";
import {
  deleteComponent,
  deleteTestCase,
  getComponent,
  getTestCases,
  updateTestCaseStatus,
} from "@/lib/api";
import type { TestCase, TestCaseStatus } from "@/types/test-case";
import { TestRuns } from "@/components/test-runs";

const statusStyles = {
  draft: "bg-gray-100 text-gray-700",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const statusOptions = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export default function ComponentDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const router = useRouter();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("all");

  // The component, for the top card
  const {
    data: component,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["components", id],
    queryFn: () => getComponent(id),
  });

  // Its test cases, for the table
  const {
    data: testCases,
    isPending: testCasesPending,
    isError: testCasesError,
  } = useQuery({
    queryKey: ["test-cases", id, status],
    queryFn: () => getTestCases(id, status),
  });

  // Approve or reject, shown instantly
  const statusMutation = useMutation({
    mutationFn: (values: { id: number; status: TestCaseStatus }) =>
      updateTestCaseStatus(values.id, values.status),

    onMutate: async (values) => {
      const queryKey = ["test-cases", id, status];

      await queryClient.cancelQueries({ queryKey });

      const previous = queryClient.getQueryData<TestCase[]>(queryKey);

      queryClient.setQueryData<TestCase[]>(queryKey, (old) =>
        old?.map((testCase) =>
          testCase.id === values.id
            ? { ...testCase, status: values.status }
            : testCase,
        ),
      );

      return { queryKey, previous };
    },

    onError: (_error, _values, context) => {
      if (context) {
        queryClient.setQueryData(context.queryKey, context.previous);
      }
      toast.error("Couldn't update the status. Try again.");
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["test-cases", id] });
    },
  });

  // Delete one test case
  const deleteTestCaseMutation = useMutation({
    mutationFn: deleteTestCase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["test-cases", id] });
      queryClient.invalidateQueries({ queryKey: ["components"] });
      toast.success("Test case deleted");
    },
    onError: () => {
      toast.error("Couldn't delete the test case. Try again.");
    },
  });

  // Delete the whole component, then go back to the list
  const deleteComponentMutation = useMutation({
    mutationFn: deleteComponent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["components"], exact: true });
      toast.success("Component deleted");
      router.push("/components");
    },
    onError: () => {
      toast.error("Couldn't delete the component. Try again.");
    },
  });

  // Needs no data, so it shows while loading and on errors too
  const backLink = (
    <Link href="/components" className="inline-block text-sm hover:underline">
      ← All components
    </Link>
  );

  if (isPending) {
    return (
      <>
        {backLink}
        <ComponentDetailSkeleton />
      </>
    );
  }

  if (isError) {
    return (
      <>
        {backLink}
        <LoadError
          title="Couldn't load this component"
          onRetry={() => refetch()}
        />
      </>
    );
  }

  return (
    <>
      {backLink}

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <CardTitle className="text-2xl font-bold">
              {component.name}
            </CardTitle>
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-sm wrap-anywhere text-muted-foreground">
              {component.route}
            </span>
          </div>
          <CardAction className="flex gap-2">
            <EditComponentDialog component={component} />
            <ConfirmDelete
              title="Delete this component?"
              description={`"${component.name}" and all of its test cases will be deleted. You can't undo this.`}
              onConfirm={() => deleteComponentMutation.mutate(id)}
            />
          </CardAction>
        </CardHeader>
        <CardContent>{component.description}</CardContent>
      </Card>

      <Card className="pb-0">
        {/* Wraps the controls onto a new line when they don't fit */}
        <CardHeader className="flex flex-wrap items-center justify-between">
          <CardTitle>Test cases</CardTitle>
          <CardAction className="flex flex-wrap justify-end gap-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="status-filter"
                className="text-sm text-muted-foreground"
              >
                Status
              </label>
              <Select
                items={statusOptions}
                value={status}
                onValueChange={(value) => setStatus(value ?? "all")}
              >
                <SelectTrigger id="status-filter" className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <NewTestCaseDialog componentId={id} />
          </CardAction>
        </CardHeader>
        <CardContent className="border-t px-0">
          {testCasesError && (
            <p className="px-(--card-spacing) py-4">
              Couldn&apos;t load the test cases.
            </p>
          )}

          <Table className="min-w-[36rem]">
            <TestCasesTableHeader />
            <TableBody>
              {testCasesPending && <TestCaseRowsSkeleton />}
              {testCases?.map((testCase) => (
                <TableRow key={testCase.id}>
                  <TableCell>
                    <p className="font-medium">{testCase.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {testCase.steps.length}{" "}
                      {testCase.steps.length === 1 ? "step" : "steps"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`capitalize ${statusStyles[testCase.status]}`}
                    >
                      {testCase.status}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-green-700 data-disabled:pointer-events-none data-disabled:opacity-40"
                        disabled={testCase.status === "approved"}
                        // Keeps keyboard focus on it after it becomes disabled
                        focusableWhenDisabled
                        onClick={() =>
                          statusMutation.mutate({
                            id: testCase.id,
                            status: "approved",
                          })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-700 data-disabled:pointer-events-none data-disabled:opacity-40"
                        disabled={testCase.status === "rejected"}
                        // Keeps keyboard focus on it after it becomes disabled
                        focusableWhenDisabled
                        onClick={() =>
                          statusMutation.mutate({
                            id: testCase.id,
                            status: "rejected",
                          })
                        }
                      >
                        Reject
                      </Button>
                      <TestCaseActions
                        testCase={testCase}
                        onDelete={() =>
                          deleteTestCaseMutation.mutate(testCase.id)
                        }
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {testCases?.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No test cases found.
            </p>
          )}
        </CardContent>
      </Card>
      <TestRuns componentId={id} />
    </>
  );
}
