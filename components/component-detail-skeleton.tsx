import {
  RunsTableHeader,
  TestCasesTableHeader,
} from "@/components/detail-table-headers";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";

export function TestCaseRowsSkeleton() {
  return Array.from({ length: 4 }).map((_, index) => (
    <TableRow key={index}>
      <TableCell>
        {/* Same height as a title (20px) over a step count (16px) */}
        <div className="flex flex-col">
          <Skeleton className="my-0.5 h-4 w-3/4" />
          <Skeleton className="my-0.5 h-3 w-12" />
        </div>
      </TableCell>
      <TableCell>
        <Skeleton className="h-5 w-16" />
      </TableCell>
      <TableCell>
        <Skeleton className="ml-auto h-4 w-40 max-w-full" />
      </TableCell>
    </TableRow>
  ));
}

export function RunRowsSkeleton() {
  return Array.from({ length: 3 }).map((_, index) => (
    <TableRow key={index}>
      {["w-6", "w-14", "w-4", "w-4", "w-32"].map((width, cell) => (
        <TableCell key={cell}>
          <Skeleton className={`my-0.5 h-4 max-w-full ${width}`} />
        </TableCell>
      ))}
    </TableRow>
  ));
}

// The whole component page, while the component itself is loading
export function ComponentDetailSkeleton() {
  return (
    <>
      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CardTitle className="text-2xl">
              <Skeleton className="h-lh w-32" />
            </CardTitle>
            <Skeleton className="h-6 w-20" />
          </div>
          <CardAction className="flex gap-2">
            <Skeleton className="h-8 w-12" />
            <Skeleton className="h-8 w-16" />
          </CardAction>
        </CardHeader>
        {/* A description is about 1 line on wide screens, 3 on phones */}
        {/* flex stops the bars' margins from collapsing into each other */}
        <CardContent className="flex flex-col">
          <Skeleton className="my-0.5 h-4 w-full max-w-2xl" />
          <Skeleton className="my-0.5 h-4 w-full sm:hidden" />
          <Skeleton className="my-0.5 h-4 w-1/2 sm:hidden" />
        </CardContent>
      </Card>

      <Card className="pb-0">
        <CardHeader className="flex flex-wrap items-center justify-between">
          <CardTitle>Test cases</CardTitle>
          <CardAction className="flex flex-wrap justify-end gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Status</span>
              <Skeleton className="h-8 w-32" />
            </div>
            <Skeleton className="h-8 w-32" />
          </CardAction>
        </CardHeader>
        <CardContent className="border-t px-0">
          <Table className="min-w-[36rem]">
            <TestCasesTableHeader />
            <TableBody>
              <TestCaseRowsSkeleton />
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card className="pb-0">
        <CardHeader>
          <CardTitle>Test runs</CardTitle>
          <CardAction>
            <Skeleton className="h-8 w-20" />
          </CardAction>
        </CardHeader>
        <CardContent className="px-0">
          <p className="px-(--card-spacing) text-sm text-muted-foreground">
            Click Run tests to test this component&apos;s approved test cases.
          </p>
          <div className="mt-5 border-t">
            <Table className="min-w-[36rem]">
              <RunsTableHeader />
              <TableBody>
                <RunRowsSkeleton />
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </>
  );
}
