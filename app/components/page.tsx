"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getComponents } from "@/lib/api";
import { LoadError } from "@/components/load-error";
import { Skeleton } from "@/components/ui/skeleton";
import { NewComponentDialog } from "@/components/new-component-dialog";
import Link from "next/link";

export default function ComponentsPage() {
  const {
    data: components,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["components"],
    queryFn: getComponents,
  });

  if (isError) {
    return (
      <LoadError title="Couldn't load components" onRetry={() => refetch()} />
    );
  }

  return (
    <>
      <div className="flex item-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Components</h1>
          <p className="text-sm text-muted-foreground">
            The parts of your app that have test cases.
          </p>
        </div>
        <NewComponentDialog></NewComponentDialog>
      </div>

      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="w-[36%] sm:w-[38%]">Route</TableHead>
              <TableHead className="w-28 text-right sm:w-[20%]">
                Test cases
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending
              ? Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="my-0.5 h-4 w-24 max-w-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="my-0.5 h-4 w-24 max-w-full" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="my-0.5 ml-auto h-4 w-6" />
                    </TableCell>
                  </TableRow>
                ))
              : components.map((component) => (
                  <TableRow key={component.id}>
                    <TableCell className="font-medium">
                      {component.name}
                    </TableCell>
                    <TableCell className="font-mono text-muted-foreground">
                      <Link
                        href={`/components/${component.id}`}
                        className="hover:underline"
                      >
                        {component.route}
                      </Link>
                    </TableCell>
                    <TableCell className="text-right">
                      {component.test_cases_count ?? 0}
                    </TableCell>
                  </TableRow>
                ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
