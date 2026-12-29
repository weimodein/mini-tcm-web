"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getComponent, getTestCases, updateTestCaseStatus } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { TestCase, TestCaseStatus } from "@/types/test-case";
import { NewTestCaseDialog } from "@/components/new-test-case-dialog";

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
  const [status, setStatus] = useState("all");

  // The component, for the top card
  const {
    data: component,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["components", id],
    queryFn: () => getComponent(id),
  });

  // Its test cases, for the table
  const { data: testCases, isError: testCasesError } = useQuery({
    queryKey: ["test-cases", id, status],
    queryFn: () => getTestCases(id, status),
  });

  const queryClient = useQueryClient();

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

  if (isPending) return <p className="p-6">Loading...</p>;
  if (isError) return <p className="p-6">Couldn't load this component</p>;

  return (
    <div className="space-y-6 p-6">
      <Link href="/components" className="inline-block text-sm hover:underline">
        ← All components
      </Link>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">{component.name}</CardTitle>
          <CardDescription className="font-mono">
            {component.route}
          </CardDescription>
        </CardHeader>
        <CardContent>{component.description}</CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Test cases</CardTitle>
          <CardAction className="flex gap-2">
            <Select
              items={statusOptions}
              value={status}
              onValueChange={(value) => setStatus(value ?? "all")}
            >
              <SelectTrigger className="w-32">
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
            <NewTestCaseDialog componentId={id} />
          </CardAction>
        </CardHeader>
        <CardContent>
          {testCasesError && <p>Couldn't load the test cases.</p>}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50%]">Title</TableHead>
                <TableHead className="w-[20%]">Status</TableHead>
                <TableHead className="w-[30%] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {testCases?.map((testCase) => (
                <TableRow key={testCase.id}>
                  <TableCell className="font-medium">
                    {testCase.title}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`capitalize ${statusStyles[testCase.status]}`}
                    >
                      {testCase.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        statusMutation.mutate({
                          id: testCase.id,
                          status: "approved",
                        })
                      }
                      className="text-green-700"
                    >
                      Approve
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        statusMutation.mutate({
                          id: testCase.id,
                          status: "rejected",
                        })
                      }
                      className="text-red-700"
                    >
                      Reject
                    </Button>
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
    </div>
  );
}
